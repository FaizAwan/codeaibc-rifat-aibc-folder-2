/* ============================================================
   auth.js - login, logout, session and role protection.
   Passwords are hashed with SHA-256 (Web Crypto API) before
   they are compared. The plain password is never stored.
   ============================================================ */
const Auth = (() => {
  const SESSION_KEY = 'cloudi_session';

  // Turn text into a SHA-256 hex string
  async function sha256(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Try to log in. Returns true/false.
  async function login(username, password) {
    const hash = await sha256(password);
    const user = DB.all('users').find(u => u.username === username && u.password_hash === hash);
    if (!user) return false;
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      user_id: user.id,
      role: user.role,
      full_name: user.full_name,
      student_id: user.student_id,
      class_id: user.class_id,
    }));
    return true;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    location.href = 'index.html';
  }

  function current() {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  }

  // Put this at the top of every protected page.
  // If not logged in, or the role is not allowed, send them away.
  function requireRole(allowedRoles) {
    const s = current();
    if (!s) { location.href = 'index.html'; return null; }
    if (!allowedRoles.includes(s.role)) {
      document.body.innerHTML = '<div class="card" style="margin:40px"><h2>Access denied</h2><p>Your role cannot open this page.</p><a href="dashboard.html">Back to dashboard</a></div>';
      return null;
    }
    return s;
  }

  return { login, logout, current, requireRole, sha256 };
})();