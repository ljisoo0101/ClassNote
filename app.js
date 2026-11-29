require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./config/db');
const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const q = async (sql, params=[]) => { const [rows] = await db.execute(sql, params); return rows; };
app.get('/', async (req,res,next) => { try {
 const [courses, assignments, notes] = await Promise.all([
 q('SELECT * FROM courses ORDER BY course_name'),
 q("SELECT a.*, c.course_name FROM assignments a JOIN courses c ON a.course_id=c.course_id WHERE a.status <> '완료' ORDER BY a.deadline ASC LIMIT 6"),
 q('SELECT n.*, c.course_name FROM notes n JOIN courses c ON n.course_id=c.course_id ORDER BY n.updated_at DESC LIMIT 5')]);
 const [stats] = await q('SELECT (SELECT COUNT(*) FROM courses) courses, (SELECT COUNT(*) FROM assignments WHERE status<>'완료') pending, (SELECT COUNT(*) FROM notes) notes');
 res.render('dashboard',{courses,assignments,notes,stats,active:'dashboard'});
 } catch(e){next(e)} });
app.get('/courses', async(req,res,next)=>{try{const courses=await q('SELECT c.*, (SELECT COUNT(*) FROM notes n WHERE n.course_id=c.course_id) note_count, (SELECT COUNT(*) FROM assignments a WHERE a.course_id=c.course_id) assignment_count FROM courses c ORDER BY course_name');res.render('courses/index',{courses,active:'courses'});}catch(e){next(e)}});
app.get('/courses/new',(req,res)=>res.render('courses/form',{course:null,active:'courses'}));
app.post('/courses',async(req,res,next)=>{try{const {course_name,professor,location,color}=req.body;await q('INSERT INTO courses(course_name,professor,location,color) VALUES(?,?,?,?)',[course_name,professor||'',location||'',color||'#7c8f77']);res.redirect('/courses')}catch(e){next(e)}});
app.get('/courses/:id',async(req,res,next)=>{try{const id=req.params.id;const [course]=await q('SELECT * FROM courses WHERE course_id=?',[id]);if(!course)return res.status(404).send('수업을 찾을 수 없습니다.');const [notes,assignments,events]=await Promise.all([q('SELECT * FROM notes WHERE course_id=? ORDER BY lecture_date DESC',[id]),q('SELECT * FROM assignments WHERE course_id=? ORDER BY deadline',[id]),q('SELECT * FROM class_events WHERE course_id=? ORDER BY event_date DESC',[id])]);res.render('courses/detail',{course,notes,assignments,events,active:'courses'});}catch(e){next(e)}});
app.post('/courses/:id/delete',async(req,res,next)=>{try{await q('DELETE FROM courses WHERE course_id=?',[req.params.id]);res.redirect('/courses')}catch(e){next(e)}});
app.get('/notes',async(req,res,next)=>{try{const search=(req.query.q||'').trim();const courses=await q('SELECT course_id,course_name FROM courses ORDER BY course_name');let notes;if(search){notes=await q('SELECT n.*,c.course_name FROM notes n JOIN courses c ON n.course_id=c.course_id WHERE n.title LIKE ? OR n.content LIKE ? OR c.course_name LIKE ? ORDER BY n.lecture_date DESC',['%'+search+'%','%'+search+'%','%'+search+'%']);}else notes=await q('SELECT n.*,c.course_name FROM notes n JOIN courses c ON n.course_id=c.course_id ORDER BY n.lecture_date DESC');res.render('notes/index',{notes,courses,search,active:'notes'});}catch(e){next(e)}});
app.get('/notes/new',async(req,res,next)=>{try{const courses=await q('SELECT * FROM courses ORDER BY course_name');res.render('notes/form',{note:null,courses,courseId:req.query.course_id||'',active:'notes'});}catch(e){next(e)}});
app.post('/notes',async(req,res,next)=>{try{const {course_id,title,content,lecture_date,is_important}=req.body;await q('INSERT INTO notes(course_id,title,content,lecture_date,is_important) VALUES(?,?,?,?,?)',[course_id,title,content||'',lecture_date||new Date().toISOString().slice(0,10),is_important?1:0]);res.redirect('/courses/'+course_id)}catch(e){next(e)}});
app.get('/notes/:id/edit',async(req,res,next)=>{try{const [note]=await q('SELECT * FROM notes WHERE note_id=?',[req.params.id]);if(!note)return res.status(404).send('노트를 찾을 수 없습니다.');const courses=await q('SELECT * FROM courses ORDER BY course_name');res.render('notes/form',{note,courses,courseId:note.course_id,active:'notes'});}catch(e){next(e)}});
app.post('/notes/:id/edit',async(req,res,next)=>{try{const {course_id,title,content,lecture_date,is_important}=req.body;await q('UPDATE notes SET course_id=?,title=?,content=?,lecture_date=?,is_important=? WHERE note_id=?',[course_id,title,content||'',lecture_date||null,is_important?1:0,req.params.id]);res.redirect('/notes')}catch(e){next(e)}});
app.post('/notes/:id/delete',async(req,res,next)=>{try{await q('DELETE FROM notes WHERE note_id=?',[req.params.id]);res.redirect('/notes')}catch(e){next(e)}});
app.get('/assignments',async(req,res,next)=>{try{const assignments=await q('SELECT a.*,c.course_name FROM assignments a JOIN courses c ON a.course_id=c.course_id ORDER BY a.deadline');res.render('assignments/index',{assignments,active:'assignments'});}catch(e){next(e)}});
app.get('/assignments/new',async(req,res,next)=>{try{const courses=await q('SELECT * FROM courses ORDER BY course_name');res.render('assignments/form',{assignment:null,courses,active:'assignments'});}catch(e){next(e)}});
app.post('/assignments',async(req,res,next)=>{try{const {course_id,title,description,deadline,status}=req.body;await q('INSERT INTO assignments(course_id,title,description,deadline,status) VALUES(?,?,?,?,?)',[course_id,title,description||'',deadline||null,status||'미제출']);res.redirect('/assignments')}catch(e){next(e)}});
app.post('/assignments/:id/status',async(req,res,next)=>{try{await q('UPDATE assignments SET status=? WHERE assignment_id=?',[req.body.status,req.params.id]);res.redirect('/assignments')}catch(e){next(e)}});
app.post('/assignments/:id/delete',async(req,res,next)=>{try{await q('DELETE FROM assignments WHERE assignment_id=?',[req.params.id]);res.redirect('/assignments')}catch(e){next(e)}});
app.post('/events',async(req,res,next)=>{try{const {course_id,title,content,event_date}=req.body;await q('INSERT INTO class_events(course_id,title,content,event_date) VALUES(?,?,?,?)',[course_id,title,content||'',event_date||null]);res.redirect('/courses/'+course_id)}catch(e){next(e)}});
app.use((err,req,res,next)=>{console.error(err);res.status(500).render('error',{message:'요청을 처리하는 중 오류가 발생했습니다. DB 설정과 서버 로그를 확인해 주세요.',active:''});});
const port=process.env.PORT||3000; app.listen(port,'0.0.0.0',()=>console.log(`ClassNote running on http://localhost:${port}`));
