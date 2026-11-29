# ClassNote — Personal Class Organizer

A personal student dashboard for organizing courses, lecture notes, assignments, and class memos.


## Features
- Dashboard overview (courses, pending assignments, notes)
- Course creation and deletion
- Course-specific notes, assignments, and class memo records
- Search across note titles/content/course names
- Assignment status updates (미제출 / 진행 중 / 완료)
- MySQL persistence using mysql2 prepared queries
- EJS templates and Express routes

## Stack
Node.js · Express · EJS · MySQL · MySQL2 · AWS EC2

## Quick setup (Ubuntu / EC2)
1. Install Node.js, npm, and MySQL.
2. Create DB/user, then import `sql/schema.sql`.
3. Copy `.env.example` to `.env` and set DB credentials.
4. `npm install`
5. `npm start`
6. Open port 3000 in the EC2 security group and browse `http://EC2-PUBLIC-IP:3000`.

Never commit `.env` or credentials. Use `.env.example` for submission.

