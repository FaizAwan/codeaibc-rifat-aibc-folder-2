/* ============================================================
   layout.js - draws the sidebar and topbar for every page.
   Each role sees only its own menu items.
   ============================================================ */
const Layout = (() => {
  const MENUS = {
    admin: [
      ['dashboard.html', 'Dashboard'],
      ['students.html', 'Admissions'],
      ['classes.html', 'Classes'],
      ['attendance.html', 'Attendance'],
      ['fees.html', 'Fees & Challans'],
      ['exams.html', 'Exams'],
      ['results.html', 'Results'],
      ['users.html', 'User Logins'],
    ],
    teacher: [
      ['dashboard.html', 'Dashboard'],
      ['students.html', 'Students'],
      ['attendance.html', 'Attendance'],
      ['exams.html', 'Exams'],
      ['results.html', 'Results'],
    ],
    student: [
      ['dashboard.html', 'Dashboard'],
      ['my_attendance.html', 'My Attendance'],
      ['my_fees.html', 'My Fees'],
      ['my_results.html', 'My Result Card'],
    ],
    parent: [
      ['dashboard.html', 'Dashboard'],
      ['my_attendance.html', 'Child Attendance'],
      ['my_fees.html', 'Child Fees'],
      ['my_results.html', 'Child Result Card'],
    ],
  };

  // Escape text so user input can never inject HTML
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Build the page shell. Call with the page title and the page content HTML.
  function render(session, title, contentHtml) {
    const current = location.pathname.split('/').pop() || 'index.html';
    const links = (MENUS[session.role] || []).map(([file, label]) =>
      `<a href="${file}" class="${current === file ? 'active' : ''}">${esc(label)}</a>`
    ).join('');

    document.body.innerHTML = `
      <div class="layout">
        <aside class="sidebar" id="sidebar">
          <div class="brand">CloudiSchool Lite</div>
          <nav>
            ${links}
            <a href="#" id="logoutBtn">Logout</a>
          </nav>
          <div class="who">Signed in as<br><strong>${esc(session.full_name)}</strong><br>${esc(session.role.charAt(0).toUpperCase() + session.role.slice(1))}</div>
        </aside>
        <main class="main">
          <div class="topbar">
            <button class="menu-toggle" id="menuBtn">Menu</button>
            <h2>${esc(title)}</h2>
          </div>
          <div id="flash"></div>
          <div id="pageContent">${contentHtml}</div>
        </main>
      </div>`;

    document.getElementById('menuBtn').onclick = () => document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('logoutBtn').onclick = (e) => { e.preventDefault(); Auth.logout(); };
  }

  // Show a small message at the top of the page
  function flash(type, message) {
    const box = document.getElementById('flash');
    if (!box) return;
    box.innerHTML = `<div class="alert alert-${type}">${esc(message)}</div>`;
    setTimeout(() => { box.innerHTML = ''; }, 3500);
  }

  return { render, flash, esc };
})();