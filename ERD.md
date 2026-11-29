# ClassNote ERD

```mermaid
erDiagram
  COURSES ||--o{ NOTES : contains
  COURSES ||--o{ ASSIGNMENTS : has
  COURSES ||--o{ CLASS_EVENTS : records
  COURSES ||--o{ CLASS_SCHEDULE : schedules
  COURSES { int course_id PK varchar course_name varchar professor varchar location varchar color }
  NOTES { int note_id PK int course_id FK varchar title text content date lecture_date boolean is_important }
  ASSIGNMENTS { int assignment_id PK int course_id FK varchar title text description date deadline enum status }
  CLASS_EVENTS { int event_id PK int course_id FK varchar title text content date event_date }
  CLASS_SCHEDULE { int schedule_id PK int course_id FK tinyint day_of_week time start_time time end_time }
```

Each course can have multiple notes, assignments, class events, and schedule rows (1:N). Course deletion cascades to its child records.
