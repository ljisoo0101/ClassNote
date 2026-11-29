CREATE DATABASE IF NOT EXISTS classnote CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE classnote;
CREATE TABLE IF NOT EXISTS courses (
 course_id INT AUTO_INCREMENT PRIMARY KEY,
 course_name VARCHAR(100) NOT NULL,
 professor VARCHAR(100) DEFAULT '', location VARCHAR(100) DEFAULT '', color VARCHAR(20) DEFAULT '#7c8f77',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS notes (
 note_id INT AUTO_INCREMENT PRIMARY KEY,
 course_id INT NOT NULL,
 title VARCHAR(180) NOT NULL,
 content TEXT,
 lecture_date DATE,
 is_important BOOLEAN DEFAULT FALSE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_notes_course FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS assignments (
 assignment_id INT AUTO_INCREMENT PRIMARY KEY,
 course_id INT NOT NULL,
 title VARCHAR(180) NOT NULL,
 description TEXT,
 deadline DATE,
 status ENUM('미제출','진행 중','완료') DEFAULT '미제출',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_assignments_course FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS class_events (
 event_id INT AUTO_INCREMENT PRIMARY KEY,
 course_id INT NOT NULL,
 title VARCHAR(180) NOT NULL,
 content TEXT,
 event_date DATE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT fk_events_course FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS class_schedule (
 schedule_id INT AUTO_INCREMENT PRIMARY KEY,
 course_id INT NOT NULL,
 day_of_week TINYINT NOT NULL COMMENT '0=Sunday, 1=Monday ... 6=Saturday',
 start_time TIME NOT NULL,
 end_time TIME NOT NULL,
 CONSTRAINT fk_schedule_course FOREIGN KEY(course_id) REFERENCES courses(course_id) ON DELETE CASCADE
);

-- Optional sample records for a demo screenshot (run only after tables are created)
INSERT INTO courses(course_name,professor,location,color) VALUES
('데이터베이스','김교수','3호관 401호','#8c85ad'),
('네트워크','박교수','2호관 202호','#7a9b88'),
('반도체공정','이교수','공학관 105호','#c2946e');
INSERT INTO notes(course_id,title,content,lecture_date,is_important) VALUES
(1,'SQL 집계 함수 정리','SUM, AVG, COUNT와 GROUP BY 사용 목적을 정리. HAVING은 그룹 결과 조건에 사용.',CURRENT_DATE,1),
(2,'OSI 계층별 역할','각 계층의 데이터 단위와 역할 비교. TCP/IP와 계층 대응 관계 복습.',CURRENT_DATE,0);
INSERT INTO assignments(course_id,title,description,deadline,status) VALUES
(1,'SELECT 쿼리 실습','WHERE, GROUP BY, HAVING 조건 쿼리 작성','2026-12-04','진행 중'),
(2,'네트워크 개념 정리','계층 구조 및 주요 프로토콜 요약','2026-12-07','미제출');
INSERT INTO class_events(course_id,title,content,event_date) VALUES
(3,'시험 범위 공지','공정 흐름 및 식각 파트 중요. 수업 자료 확인하기',CURRENT_DATE);
