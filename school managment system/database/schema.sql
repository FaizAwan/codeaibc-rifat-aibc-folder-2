-- ============================================================
-- CloudiSchool Lite - MySQL 8 / MariaDB reference schema
-- Matches the browser app's tables and columns exactly.
-- Re-runnable: drops child tables first, then parent tables.
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS results;
DROP TABLE IF EXISTS exams;
DROP TABLE IF EXISTS fees;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS classes;

SET FOREIGN_KEY_CHECKS = 1;

-- Parent table: classes
CREATE TABLE classes (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  class_name    VARCHAR(60)  NOT NULL,
  section       VARCHAR(10)  NOT NULL DEFAULT 'A',
  teacher_name  VARCHAR(100) NOT NULL DEFAULT '',
  room          VARCHAR(30)  NOT NULL DEFAULT '',
  capacity      INT UNSIGNED NOT NULL DEFAULT 35,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_class_section (class_name, section)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Students (admissions)
CREATE TABLE students (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  admission_no   VARCHAR(30)  NOT NULL,
  full_name      VARCHAR(120) NOT NULL,
  gender         ENUM('Male','Female','Other') NOT NULL DEFAULT 'Male',
  date_of_birth  DATE NULL,
  class_id       INT UNSIGNED NULL,
  parent_name    VARCHAR(120) NOT NULL DEFAULT '',
  parent_phone   VARCHAR(20)  NOT NULL DEFAULT '',
  address        VARCHAR(255) NOT NULL DEFAULT '',
  admission_date DATE NOT NULL,
  status         ENUM('Active','Left') NOT NULL DEFAULT 'Active',
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admission_no (admission_no),
  KEY idx_students_class (class_id),
  CONSTRAINT fk_students_class FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Logins: password_hash holds a SHA-256 hash, never plain text
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL,
  password_hash CHAR(64)     NOT NULL,
  full_name     VARCHAR(120) NOT NULL,
  role          ENUM('admin','teacher','student','parent') NOT NULL,
  student_id    INT UNSIGNED NULL,
  class_id      INT UNSIGNED NULL,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_username (username),
  KEY idx_users_student (student_id),
  KEY idx_users_class (class_id),
  CONSTRAINT fk_users_student FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_users_class FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daily attendance: one row per student per day
CREATE TABLE attendance (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id      INT UNSIGNED NOT NULL,
  class_id        INT UNSIGNED NULL,
  attendance_date DATE NOT NULL,
  status          ENUM('Present','Absent','Late','Leave') NOT NULL DEFAULT 'Present',
  remarks         VARCHAR(255) NOT NULL DEFAULT '',
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendance_day (student_id, attendance_date),
  KEY idx_attendance_class (class_id),
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_attendance_class FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fee challans. Balance = amount - paid_amount (calculated, not stored)
CREATE TABLE fees (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  challan_no   VARCHAR(30)  NOT NULL,
  student_id   INT UNSIGNED NOT NULL,
  fee_type     VARCHAR(60)  NOT NULL,
  amount       DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  paid_amount  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  due_date     DATE NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_challan_no (challan_no),
  KEY idx_fees_student (student_id),
  CONSTRAINT fk_fees_student FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_fees_paid CHECK (paid_amount >= 0 AND paid_amount <= amount)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Exams
CREATE TABLE exams (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  exam_name     VARCHAR(100) NOT NULL,
  subject       VARCHAR(60)  NOT NULL,
  class_id      INT UNSIGNED NULL,
  exam_date     DATE NOT NULL,
  total_marks   INT UNSIGNED NOT NULL DEFAULT 100,
  passing_marks INT UNSIGNED NOT NULL DEFAULT 33,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_exams_class (class_id),
  CONSTRAINT fk_exams_class FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_exams_pass CHECK (passing_marks <= total_marks)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Result card rows: one mark per student per exam
CREATE TABLE results (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  exam_id        INT UNSIGNED NOT NULL,
  student_id     INT UNSIGNED NOT NULL,
  marks_obtained DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  remarks        VARCHAR(255) NOT NULL DEFAULT '',
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_result (exam_id, student_id),
  KEY idx_results_student (student_id),
  CONSTRAINT fk_results_exam FOREIGN KEY (exam_id) REFERENCES exams(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_results_student FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_results_marks CHECK (marks_obtained >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;