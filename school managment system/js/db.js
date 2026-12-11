/* ============================================================
   db.js - a tiny "database" that lives in the browser.
   It stores each table as a JSON array in localStorage.
   Tables: students, classes, attendance, fees, exams, results, users
   ============================================================ */
const DB = (() => {
  const PREFIX = 'cloudi_';

  // Read a whole table
  function all(table) {
    return JSON.parse(localStorage.getItem(PREFIX + table) || '[]');
  }

  // Save a whole table
  function save(table, rows) {
    localStorage.setItem(PREFIX + table, JSON.stringify(rows));
  }

  // Next integer id for a table
  function nextId(table) {
    const rows = all(table);
    return rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
  }

  // Insert a row, returns the new row
  function insert(table, data) {
    const rows = all(table);
    const row = { id: nextId(table), ...data };
    rows.push(row);
    save(table, rows);
    return row;
  }

  // Update a row by id
  function update(table, id, data) {
    const rows = all(table).map(r => (r.id === id ? { ...r, ...data, id } : r));
    save(table, rows);
  }

  // Delete a row by id, and clean up linked rows so no orphans remain.
  //  - deleting a student removes their attendance, fees and results,
  //    and unlinks any login that pointed to them
  //  - deleting a class does NOT delete students: they are just unlinked
  //  - deleting an exam removes its results
  function remove(table, id) {
    save(table, all(table).filter(r => r.id !== id));

    if (table === 'students') {
      ['attendance', 'fees', 'results'].forEach(child => {
        save(child, all(child).filter(r => r.student_id !== id));
      });
      save('users', all('users').map(u => (u.student_id === id ? { ...u, student_id: null } : u)));
    }
    if (table === 'classes') {
      ['students', 'attendance', 'exams', 'users'].forEach(child => {
        save(child, all(child).map(r => (r.class_id === id ? { ...r, class_id: null } : r)));
      });
    }
    if (table === 'exams') {
      save('results', all('results').filter(r => r.exam_id !== id));
    }
  }

  // Find one row by id
  function find(table, id) {
    return all(table).find(r => r.id === id) || null;
  }

  // Demo data. Seeds only when the database is empty, so a user's own
  // changes are never overwritten. Use resetDemo() to start over.
  function seed() {
    if (localStorage.getItem(PREFIX + 'seeded') === '1') return;
    resetDemo();
  }

  // Wipe everything and load the demo data again
  function resetDemo() {
    ['classes', 'students', 'attendance', 'fees', 'exams', 'results', 'users'].forEach(t =>
      localStorage.removeItem(PREFIX + t));

    save('classes', [
      { id: 1, class_name: 'Grade 5', section: 'A', teacher_name: 'Ayesha Khan', room: 'Room 101', capacity: 35 },
      { id: 2, class_name: 'Grade 6', section: 'A', teacher_name: 'Bilal Ahmed', room: 'Room 102', capacity: 35 },
      { id: 3, class_name: 'Grade 7', section: 'B', teacher_name: 'Sara Malik',  room: 'Room 201', capacity: 30 },
    ]);

    save('students', [
      { id: 1, admission_no: 'ADM-2024-001', full_name: 'Hamza Ali', gender: 'Male', date_of_birth: '2014-03-12', class_id: 1, parent_name: 'Imran Ali', parent_phone: '0300-1111111', address: 'House 12, Model Town', admission_date: '2024-04-01', status: 'Active' },
      { id: 2, admission_no: 'ADM-2024-002', full_name: 'Zara Hussain', gender: 'Female', date_of_birth: '2013-07-22', class_id: 2, parent_name: 'Tariq Hussain', parent_phone: '0301-2222222', address: 'Flat 4, Gulberg', admission_date: '2024-04-01', status: 'Active' },
      { id: 3, admission_no: 'ADM-2024-003', full_name: 'Omar Farooq', gender: 'Male', date_of_birth: '2012-11-05', class_id: 3, parent_name: 'Nadia Farooq', parent_phone: '0302-3333333', address: 'Street 9, DHA', admission_date: '2024-04-02', status: 'Active' },
    ]);

    save('attendance', [
      { id: 1, student_id: 1, class_id: 1, attendance_date: '2025-01-06', status: 'Present', remarks: '' },
      { id: 2, student_id: 1, class_id: 1, attendance_date: '2025-01-07', status: 'Absent', remarks: 'Fever' },
      { id: 3, student_id: 1, class_id: 1, attendance_date: '2025-01-08', status: 'Late', remarks: '' },
      { id: 4, student_id: 1, class_id: 1, attendance_date: '2025-01-09', status: 'Present', remarks: '' },
      { id: 5, student_id: 1, class_id: 1, attendance_date: '2025-01-10', status: 'Present', remarks: '' },
      { id: 6, student_id: 2, class_id: 2, attendance_date: '2025-01-06', status: 'Present', remarks: '' },
      { id: 7, student_id: 2, class_id: 2, attendance_date: '2025-01-07', status: 'Present', remarks: '' },
      { id: 8, student_id: 2, class_id: 2, attendance_date: '2025-01-08', status: 'Leave', remarks: 'Family event' },
      { id: 9, student_id: 3, class_id: 3, attendance_date: '2025-01-06', status: 'Present', remarks: '' },
      { id: 10, student_id: 3, class_id: 3, attendance_date: '2025-01-07', status: 'Present', remarks: '' },
    ]);

    save('fees', [
      { id: 1, challan_no: 'CH-1001', student_id: 1, fee_type: 'Tuition Fee - Jan', amount: 5000, paid_amount: 5000, due_date: '2025-01-10' },
      { id: 2, challan_no: 'CH-1002', student_id: 1, fee_type: 'Transport - Jan', amount: 1500, paid_amount: 500, due_date: '2025-01-10' },
      { id: 3, challan_no: 'CH-1003', student_id: 2, fee_type: 'Tuition Fee - Jan', amount: 5500, paid_amount: 0, due_date: '2025-01-10' },
      { id: 4, challan_no: 'CH-1004', student_id: 3, fee_type: 'Lab Fee', amount: 1200, paid_amount: 1200, due_date: '2025-01-15' },
    ]);

    save('exams', [
      { id: 1, exam_name: 'Mid Term', subject: 'Mathematics', class_id: 1, exam_date: '2025-02-10', total_marks: 100, passing_marks: 33 },
      { id: 2, exam_name: 'Mid Term', subject: 'English', class_id: 1, exam_date: '2025-02-11', total_marks: 100, passing_marks: 33 },
      { id: 3, exam_name: 'Mid Term', subject: 'Science', class_id: 2, exam_date: '2025-02-12', total_marks: 100, passing_marks: 33 },
    ]);

    save('results', [
      { id: 1, exam_id: 1, student_id: 1, marks_obtained: 86, remarks: 'Excellent work' },
      { id: 2, exam_id: 2, student_id: 1, marks_obtained: 72, remarks: 'Good' },
      { id: 3, exam_id: 3, student_id: 2, marks_obtained: 28, remarks: 'Needs improvement' },
    ]);

    // Passwords are stored as SHA-256 hashes, never as plain text.
    // Demo password for everyone: password123
    const demoHash = '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090';
    save('users', [
      { id: 1, username: 'admin', password_hash: demoHash, full_name: 'School Admin', role: 'admin', student_id: null, class_id: null },
      { id: 2, username: 'teacher1', password_hash: demoHash, full_name: 'Ayesha Khan', role: 'teacher', student_id: null, class_id: 1 },
      { id: 3, username: 'student1', password_hash: demoHash, full_name: 'Hamza Ali', role: 'student', student_id: 1, class_id: 1 },
      { id: 4, username: 'parent1', password_hash: demoHash, full_name: 'Imran Ali', role: 'parent', student_id: 1, class_id: null },
    ]);

    localStorage.setItem(PREFIX + 'seeded', '1');
  }

  return { all, save, insert, update, remove, find, seed, resetDemo, nextId };
})();

DB.seed();