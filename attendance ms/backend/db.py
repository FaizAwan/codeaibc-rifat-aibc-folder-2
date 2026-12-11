"""SQLite database setup, schema initialization, and realistic seed data."""

from __future__ import annotations

import os
import sqlite3
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

SCHOOL_NAME = "Commander Public School"
VALID_STATUSES = ("present", "absent", "late", "excused")

SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    section TEXT NOT NULL DEFAULT 'A',
    class_teacher TEXT NOT NULL DEFAULT '',
    room_number TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE(name, section)
);

CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admission_no TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    roll_no INTEGER NOT NULL,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE RESTRICT,
    guardian_name TEXT NOT NULL DEFAULT '',
    guardian_phone TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    UNIQUE(class_id, roll_no)
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    attendance_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    UNIQUE(student_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_students_class_active
    ON students(class_id, is_active);

CREATE INDEX IF NOT EXISTS idx_attendance_date_class
    ON attendance_records(attendance_date, class_id);

CREATE INDEX IF NOT EXISTS idx_attendance_student_date
    ON attendance_records(student_id, attendance_date);
"""


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def get_connection(db_path: str | Path) -> sqlite3.Connection:
    """Open a SQLite connection configured with row factory and foreign keys."""
    db_file = Path(db_path)
    if str(db_path) != ":memory:":
        db_file.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), timeout=10.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db(db_path: str | Path, seed: bool = True) -> None:
    """Initialize schema and optionally seed sample data if database is empty."""
    with get_connection(db_path) as conn:
        conn.executescript(SCHEMA_SQL)
        if seed:
            count = conn.execute("SELECT COUNT(*) FROM classes").fetchone()[0]
            if count == 0:
                seed_database(conn)
        conn.commit()


def _recent_school_days(reference_day: date, count: int) -> list[date]:
    """Return `count` school days (Mon-Fri) ending before `reference_day`."""
    days: list[date] = []
    cursor = reference_day - timedelta(days=1)
    while len(days) < count:
        if cursor.weekday() < 5:
            days.append(cursor)
        cursor -= timedelta(days=1)
    days.reverse()
    return days


def seed_database(conn: sqlite3.Connection, reference_day: Optional[date] = None) -> None:
    """Populate initial classes, students, and recent attendance history."""
    now_iso = utc_now_iso()
    today = reference_day or date.today()

    seed_classes = [
        ("Grade 6", "A", "Ms. Ayesha Siddiqui", "Room 101"),
        ("Grade 7", "A", "Mr. Tariq Mahmood", "Room 104"),
        ("Grade 8", "A", "Ms. Farah Naz", "Room 201"),
        ("Grade 9", "A", "Mr. Salman Qureshi", "Room 205"),
        ("Grade 10", "A", "Mrs. Nadia Hassan", "Room 302"),
    ]

    class_ids: list[int] = []
    for name, section, teacher, room in seed_classes:
        cur = conn.execute(
            """
            INSERT INTO classes (name, section, class_teacher, room_number, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name, section, teacher, room, now_iso),
        )
        class_ids.append(int(cur.lastrowid))

    students_by_class = [
        # Grade 6-A
        [
            ("CPS-2026-0601", "Zainab Malik", 1, "Kamran Malik", "0300-4112201"),
            ("CPS-2026-0602", "Hamza Tariq", 2, "Tariq Javed", "0301-4112202"),
            ("CPS-2026-0603", "Amina Sheikh", 3, "Sajid Sheikh", "0302-4112203"),
            ("CPS-2026-0604", "Bilal Ahmed", 4, "Nadeem Ahmed", "0303-4112204"),
            ("CPS-2026-0605", "Hira Fatima", 5, "Imran Raza", "0304-4112205"),
            ("CPS-2026-0606", "Usman Ghani", 6, "Ghaniur Rehman", "0305-4112206"),
        ],
        # Grade 7-A
        [
            ("CPS-2026-0701", "Mariam Yousaf", 1, "Yousaf Khan", "0300-5223301"),
            ("CPS-2026-0702", "Saad Abdullah", 2, "Abdullah Baig", "0301-5223302"),
            ("CPS-2026-0703", "Ayesha Noor", 3, "Zahid Noor", "0302-5223303"),
            ("CPS-2026-0704", "Daniyal Mirza", 4, "Asif Mirza", "0303-5223304"),
            ("CPS-2026-0705", "Sanaullah Khan", 5, "Habib Khan", "0304-5223305"),
            ("CPS-2026-0706", "Laiba Aslam", 6, "Muhammad Aslam", "0305-5223306"),
        ],
        # Grade 8-A
        [
            ("CPS-2026-0801", "Omar Farooq", 1, "Farooq Azam", "0300-6334401"),
            ("CPS-2026-0802", "Fatima Zahra", 2, "Syed Ali", "0301-6334402"),
            ("CPS-2026-0803", "Hassan Raza", 3, "Raza Hussain", "0302-6334403"),
            ("CPS-2026-0804", "Mahnoor Iqbal", 4, "Javed Iqbal", "0303-6334404"),
            ("CPS-2026-0805", "Taha Siddiqui", 5, "Waseem Siddiqui", "0304-6334405"),
            ("CPS-2026-0806", "Khadija Anwar", 6, "Anwarul Haq", "0305-6334406"),
        ],
        # Grade 9-A
        [
            ("CPS-2026-0901", "Ali Haider", 1, "Shabir Hussain", "0300-7445501"),
            ("CPS-2026-0902", "Eman Fatima", 2, "Rizwan Akhtar", "0301-7445502"),
            ("CPS-2026-0903", "Zohaib Hassan", 3, "Hassan Nawaz", "0302-7445503"),
            ("CPS-2026-0904", "Noorul Ain", 4, "Saeed Ahmed", "0303-7445504"),
            ("CPS-2026-0905", "Rayyan Butt", 5, "Faisal Butt", "0304-7445505"),
            ("CPS-2026-0906", "Minahil Shah", 6, "Tariq Shah", "0305-7445506"),
        ],
        # Grade 10-A
        [
            ("CPS-2026-1001", "Abdullah Khalid", 1, "Khalid Mehmood", "0300-8556601"),
            ("CPS-2026-1002", "Iqra Aziz", 2, "Abdul Aziz", "0301-8556602"),
            ("CPS-2026-1003", "Shahzaib Malik", 3, "Tariq Malik", "0302-8556603"),
            ("CPS-2026-1004", "Hafsa Jamil", 4, "Jamil Ahmed", "0303-8556604"),
            ("CPS-2026-1005", "Muaz Bin Tariq", 5, "Tariq Saeed", "0304-8556605"),
            ("CPS-2026-1006", "Areesha Nadeem", 6, "Nadeem Akram", "0305-8556606"),
        ],
    ]

    seeded_students: list[tuple[int, int, int]] = []  # (student_id, class_id, roll_no)
    for idx, class_id in enumerate(class_ids):
        for adm_no, full_name, roll_no, guardian, phone in students_by_class[idx]:
            cur = conn.execute(
                """
                INSERT INTO students (
                    admission_no, full_name, roll_no, class_id,
                    guardian_name, guardian_phone, is_active, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, 1, ?)
                """,
                (adm_no, full_name, roll_no, class_id, guardian, phone, now_iso),
            )
            seeded_students.append((int(cur.lastrowid), class_id, roll_no))

    past_days = _recent_school_days(today, 9)
    # Deterministic realistic patterns so some students have occasional absences/lates
    # and a couple of students fall below 75% to demonstrate low-attendance alerts.
    for day_idx, day_obj in enumerate(past_days):
        day_str = day_obj.isoformat()
        for student_idx, (student_id, class_id, roll_no) in enumerate(seeded_students):
            status = "present"
            remarks = ""
            if student_idx in (3, 16) and day_idx % 3 == 1:
                status = "absent"
                remarks = "Uninformed absence"
            elif student_idx in (3, 16) and day_idx % 4 == 0:
                status = "excused"
                remarks = "Medical note submitted"
            elif (student_idx + day_idx) % 17 == 0:
                status = "absent"
                remarks = "Family leave"
            elif (student_idx + day_idx) % 13 == 0:
                status = "late"
                remarks = "Arrived 10 mins late"
            elif (student_idx + day_idx) % 23 == 0:
                status = "excused"
                remarks = "School sports event"

            conn.execute(
                """
                INSERT INTO attendance_records (
                    student_id, class_id, attendance_date, status, remarks, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (student_id, class_id, day_str, status, remarks, now_iso),
            )

    # Mark first 3 classes for today so dashboard shows live activity while leaving
    # Grades 9 & 10 ready to mark today.
    today_str = today.isoformat()
    marked_today_classes = set(class_ids[:3])
    for student_idx, (student_id, class_id, roll_no) in enumerate(seeded_students):
        if class_id not in marked_today_classes:
            continue
        status = "present"
        remarks = ""
        if student_idx == 3:
            status = "absent"
            remarks = "Parent called - fever"
        elif student_idx == 10:
            status = "late"
            remarks = "School bus delayed"
        elif student_idx == 14:
            status = "excused"
            remarks = "Inter-school debate"
        conn.execute(
            """
            INSERT INTO attendance_records (
                student_id, class_id, attendance_date, status, remarks, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (student_id, class_id, today_str, status, remarks, now_iso),
        )


def resolve_default_db_path() -> Path:
    """Resolve database path from environment or workspace data directory."""
    env_path = os.environ.get("CPS_DB_PATH")
    if env_path:
        return Path(env_path)
    root = Path(__file__).resolve().parent.parent
    return root / "data" / "commander_attendance.db"
