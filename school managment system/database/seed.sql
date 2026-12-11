-- ============================================================
-- CloudiSchool Lite - demo data (run after schema.sql)
-- All demo users use the password: password123
-- Hash below is SHA-256("password123"), same as the browser app.
-- ============================================================

INSERT INTO classes (id, class_name, section, teacher_name, room, capacity) VALUES
  (1, 'Grade 5', 'A', 'Ayesha Khan', 'Room 101', 35),
  (2, 'Grade 6', 'A', 'Bilal Ahmed',  'Room 102', 35),
  (3, 'Grade 7', 'B', 'Sara Malik',   'Room 201', 30);

INSERT INTO students (id, admission_no, full_name, gender, date_of_birth, class_id, parent_name, parent_phone, address, admission_date, status) VALUES
  (1, 'ADM-2024-001', 'Hamza Ali',     'Male',   '2014-03-12', 1, 'Imran Ali',     '0300-1111111', 'House 12, Model Town', '2024-04-01', 'Active'),
  (2, 'ADM-2024-002', 'Zara Hussain',  'Female', '2013-07-22', 2, 'Tariq Hussain', '0301-2222222', 'Flat 4, Gulberg',      '2024-04-01', 'Active'),
  (3, 'ADM-2024-003', 'Omar Farooq',   'Male',   '2012-11-05', 3, 'Nadia Farooq',  '0302-3333333', 'Street 9, DHA',       '2024-04-02', 'Active');

INSERT INTO users (id, username, password_hash, full_name, role, student_id, class_id) VALUES
  (1, 'admin',    '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090', 'School Admin', 'admin',   NULL, NULL),
  (2, 'teacher1', '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090', 'Ayesha Khan',  'teacher', NULL, 1),
  (3, 'student1', '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090', 'Hamza Ali',    'student', 1,    1),
  (4, 'parent1',  '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090', 'Imran Ali',    'parent',  1,    NULL);

INSERT INTO attendance (id, student_id, class_id, attendance_date, status, remarks) VALUES
  (1, 1, 1, '2025-01-06', 'Present', ''),
  (2, 1, 1, '2025-01-07', 'Absent',  'Fever'),
  (3, 1, 1, '2025-01-08', 'Late',    ''),
  (4, 1, 1, '2025-01-09', 'Present', ''),
  (5, 1, 1, '2025-01-10', 'Present', ''),
  (6, 2, 2, '2025-01-06', 'Present', ''),
  (7, 2, 2, '2025-01-07', 'Present', ''),
  (8, 2, 2, '2025-01-08', 'Leave',   'Family event'),
  (9, 3, 3, '2025-01-06', 'Present', ''),
  (10,3, 3, '2025-01-07', 'Present', '');

INSERT INTO fees (id, challan_no, student_id, fee_type, amount, paid_amount, due_date) VALUES
  (1, 'CH-1001', 1, 'Tuition Fee - Jan', 5000.00, 5000.00, '2025-01-10'),
  (2, 'CH-1002', 1, 'Transport - Jan',   1500.00,  500.00, '2025-01-10'),
  (3, 'CH-1003', 2, 'Tuition Fee - Jan', 5500.00,    0.00, '2025-01-10'),
  (4, 'CH-1004', 3, 'Lab Fee',           1200.00, 1200.00, '2025-01-15');

INSERT INTO exams (id, exam_name, subject, class_id, exam_date, total_marks, passing_marks) VALUES
  (1, 'Mid Term', 'Mathematics', 1, '2025-02-10', 100, 33),
  (2, 'Mid Term', 'English',     1, '2025-02-11', 100, 33),
  (3, 'Mid Term', 'Science',     2, '2025-02-12', 100, 33);

INSERT INTO results (id, exam_id, student_id, marks_obtained, remarks) VALUES
  (1, 1, 1, 86.00, 'Excellent work'),
  (2, 2, 1, 72.00, 'Good'),
  (3, 3, 2, 28.00, 'Needs improvement');