// ==================== PASSWORD HASHING (SAFE STORAGE) ====================
// Never store plain-text passwords! We hash passwords using SHA-256.
async function hashPassword(password) {
  if (window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Simple fallback if crypto.subtle is unavailable in an older browser
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return "fb_" + Math.abs(hash).toString(16);
}

// ==================== DATA STORE (localStorage) ====================
const STORAGE_KEY = "hallbook_db_v1";

let db = {
  users: [],
  halls: [],
  packages: [],
  bookings: [],
  payments: [],
};

let currentUser = null;

async function initDatabase() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    db = JSON.parse(saved);
    return;
  }

  // Seed initial demo data with hashed passwords
  const managerHash = await hashPassword("Manager@123");
  const customerHash = await hashPassword("Customer@123");

  db = {
    users: [
      { id: "U-1", name: "Admin Manager", email: "manager@hallbook.com", phone: "555-0100", role: "manager", passwordHash: managerHash },
      { id: "U-2", name: "Ayesha Khan", email: "customer@hallbook.com", phone: "555-0199", role: "customer", passwordHash: customerHash },
    ],
    halls: [
      { id: "H-1", name: "Grand Royal Hall", location: "Downtown", capacity: 350, price: 1200 },
      { id: "H-2", name: "Garden View Pavilion", location: "Westside", capacity: 180, price: 800 },
      { id: "H-3", name: "Crystal Banquet", location: "City Center", capacity: 250, price: 950 },
    ],
    packages: [
      { id: "P-1", name: "Basic Decor", includes: "Stage, Lighting, Chairs & Tables", price: 300 },
      { id: "P-2", name: "Gold Wedding", includes: "Floral Decor, Sound System, Buffet Setup", price: 750 },
      { id: "P-3", name: "Corporate Event", includes: "Projector, Mic, Coffee & Snacks", price: 450 },
    ],
    bookings: [
      {
        id: "B-1",
        customerId: "U-2",
        customerName: "Ayesha Khan",
        hallId: "H-1",
        packageId: "P-2",
        date: new Date().toISOString().split("T")[0],
        slot: "Evening (7PM-11PM)",
        totalAmount: 1950,
        status: "Confirmed",
      },
    ],
    payments: [
      {
        id: "PAY-1",
        bookingId: "B-1",
        customerName: "Ayesha Khan",
        type: "Advance",
        amount: 800,
        method: "Card",
        date: new Date().toISOString().split("T")[0],
      },
    ],
  };
  saveDatabase();
}

function saveDatabase() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function nextId(prefix, list) {
  const nums = list.map((item) => parseInt(item.id.split("-")[1], 10) || 0);
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${max + 1}`;
}

// ==================== AUTHENTICATION ====================
const authScreen = document.getElementById("auth-screen");
const appShell = document.getElementById("app-shell");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");

tabLogin.addEventListener("click", () => {
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  loginForm.hidden = false;
  registerForm.hidden = true;
});

tabRegister.addEventListener("click", () => {
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  registerForm.hidden = false;
  loginForm.hidden = true;
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const role = document.getElementById("login-role").value;
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;
  const errorEl = document.getElementById("login-error");

  const hash = await hashPassword(password);
  const user = db.users.find((u) => u.email.toLowerCase() === email && u.role === role && u.passwordHash === hash);

  if (!user) {
    errorEl.textContent = "Invalid email, password, or role.";
    errorEl.hidden = false;
    return;
  }

  errorEl.hidden = true;
  currentUser = user;
  enterApp();
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const phone = document.getElementById("reg-phone").value.trim();
  const password = document.getElementById("reg-password").value;
  const errorEl = document.getElementById("reg-error");
  const successEl = document.getElementById("reg-success");

  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    errorEl.textContent = "An account with this email already exists.";
    errorEl.hidden = false;
    successEl.hidden = true;
    return;
  }

  const passwordHash = await hashPassword(password);
  const newUser = {
    id: nextId("U", db.users),
    name,
    email,
    phone,
    role: "customer",
    passwordHash,
  };
  db.users.push(newUser);
  saveDatabase();

  errorEl.hidden = true;
  successEl.textContent = "Account created! You can now log in.";
  successEl.hidden = false;
  registerForm.reset();
});

document.getElementById("logout-btn").addEventListener("click", () => {
  currentUser = null;
  appShell.hidden = true;
  authScreen.hidden = false;
  loginForm.reset();
});

// ==================== NAVIGATION & ROLE ISOLATION ====================
const MANAGER_NAV = [
  { id: "view-manager-dashboard", label: "Dashboard & Report" },
  { id: "view-halls", label: "Halls" },
  { id: "view-packages", label: "Packages" },
  { id: "view-availability", label: "Available Dates" },
  { id: "view-bookings", label: "Bookings" },
  { id: "view-payments", label: "Payments" },
];

const CUSTOMER_NAV = [
  { id: "view-customer-dashboard", label: "My Dashboard" },
  { id: "view-availability", label: "Available Dates" },
  { id: "view-bookings", label: "My Bookings" },
  { id: "view-payments", label: "My Payments" },
];

function enterApp() {
  authScreen.hidden = true;
  appShell.hidden = false;

  document.getElementById("user-badge").textContent = `${currentUser.name} (${currentUser.role})`;
  document.getElementById("sidebar-role-label").textContent = currentUser.role === "manager" ? "Manager Portal" : "Customer Portal";

  const navItems = currentUser.role === "manager" ? MANAGER_NAV : CUSTOMER_NAV;
  const navContainer = document.getElementById("nav-links");
  navContainer.innerHTML = "";

  navItems.forEach((item, index) => {
    const btn = document.createElement("button");
    btn.className = "nav-item" + (index === 0 ? " active" : "");
    btn.textContent = item.label;
    btn.onclick = () => switchView(item.id, btn);
    navContainer.appendChild(btn);
  });

  switchView(navItems[0].id, navContainer.firstChild);
}

function switchView(viewId, activeBtn) {
  document.querySelectorAll(".view-section").forEach((sec) => (sec.hidden = true));
  document.getElementById(viewId).hidden = false;

  document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
  if (activeBtn) activeBtn.classList.add("active");

  // Close mobile sidebar after navigation
  document.getElementById("sidebar").classList.remove("open");

  renderAll();
}

document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// ==================== RENDERING TABLES & DASHBOARDS ====================
function getBookingPaidAmount(bookingId) {
  return db.payments
    .filter((p) => p.bookingId === bookingId)
    .reduce((sum, p) => sum + Number(p.amount), 0);
}

function renderAll() {
  if (!currentUser) return;
  if (currentUser.role === "manager") {
    renderManagerDashboard();
    renderHallsTable();
    renderPackagesTable();
  } else {
    renderCustomerDashboard();
  }
  renderBookingsTable();
  renderPaymentsTable();
}

function renderManagerDashboard() {
  const totalRevenue = db.bookings.reduce((s, b) => s + Number(b.totalAmount), 0);
  const totalPaid = db.payments.reduce((s, p) => s + Number(p.amount), 0);
  const balanceDue = Math.max(0, totalRevenue - totalPaid);

  document.getElementById("stat-halls").textContent = db.halls.length;
  document.getElementById("stat-packages").textContent = db.packages.length;
  document.getElementById("stat-bookings").textContent = db.bookings.length;
  document.getElementById("stat-revenue").textContent = `$${totalRevenue.toLocaleString()}`;
  document.getElementById("stat-advance").textContent = `$${totalPaid.toLocaleString()}`;
  document.getElementById("stat-balance").textContent = `$${balanceDue.toLocaleString()}`;
  document.getElementById("print-date").textContent = `Generated on: ${new Date().toLocaleString()}`;

  const tbody = document.getElementById("report-bookings-body");
  tbody.innerHTML = db.bookings
    .map((b) => {
      const hall = db.halls.find((h) => h.id === b.hallId)?.name || "N/A";
      const pkg = db.packages.find((p) => p.id === b.packageId)?.name || "N/A";
      const paid = getBookingPaidAmount(b.id);
      const bal = Math.max(0, b.totalAmount - paid);
      return `
        <tr>
          <td>${b.id}</td>
          <td>${b.customerName}</td>
          <td>${hall}</td>
          <td>${pkg}</td>
          <td>${b.date} (${b.slot})</td>
          <td>$${b.totalAmount}</td>
          <td>$${paid}</td>
          <td>$${bal}</td>
          <td><span class="badge ${bal === 0 ? "badge-success" : "badge-warning"}">${b.status}</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderCustomerDashboard() {
  document.getElementById("cust-welcome-name").textContent = currentUser.name;
  const myBookings = db.bookings.filter((b) => b.customerId === currentUser.id);
  const myBookingIds = new Set(myBookings.map((b) => b.id));
  const myTotal = myBookings.reduce((s, b) => s + Number(b.totalAmount), 0);
  const myPaid = db.payments
    .filter((p) => myBookingIds.has(p.bookingId))
    .reduce((s, p) => s + Number(p.amount), 0);

  document.getElementById("cust-stat-bookings").textContent = myBookings.length;
  document.getElementById("cust-stat-paid").textContent = `$${myPaid.toLocaleString()}`;
  document.getElementById("cust-stat-balance").textContent = `$${Math.max(0, myTotal - myPaid).toLocaleString()}`;
}

document.getElementById("print-report-btn").addEventListener("click", () => {
  window.print();
});

// ==================== HALLS CRUD ====================
function renderHallsTable() {
  const query = document.getElementById("search-halls").value.toLowerCase();
  const rows = db.halls.filter(
    (h) =>
      h.name.toLowerCase().includes(query) ||
      h.location.toLowerCase().includes(query) ||
      String(h.capacity).includes(query)
  );

  const tbody = document.getElementById("halls-table-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center;">No halls found.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows
    .map(
      (h) => `
      <tr>
        <td>${h.id}</td>
        <td>${h.name}</td>
        <td>${h.location}</td>
        <td>${h.capacity} Guests</td>
        <td>$${h.price}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openHallModal('${h.id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteHall('${h.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}
document.getElementById("search-halls").addEventListener("input", renderHallsTable);

function openHallModal(id = null) {
  const hall = id ? db.halls.find((h) => h.id === id) : null;
  openModal(hall ? "Edit Hall" : "Add Hall", `
    <div class="form-group">
      <label>Hall Name</label>
      <input type="text" id="m-hall-name" value="${hall ? hall.name : ""}" required />
    </div>
    <div class="form-group">
      <label>Location</label>
      <input type="text" id="m-hall-loc" value="${hall ? hall.location : ""}" required />
    </div>
    <div class="form-group">
      <label>Capacity (Guests)</label>
      <input type="number" id="m-hall-cap" min="10" value="${hall ? hall.capacity : 100}" required />
    </div>
    <div class="form-group">
      <label>Price per Slot ($)</label>
      <input type="number" id="m-hall-price" min="1" value="${hall ? hall.price : 500}" required />
    </div>
    <button type="submit" class="btn btn-primary btn-block">${hall ? "Update Hall" : "Save Hall"}</button>
  `, () => {
    const data = {
      name: document.getElementById("m-hall-name").value.trim(),
      location: document.getElementById("m-hall-loc").value.trim(),
      capacity: Number(document.getElementById("m-hall-cap").value),
      price: Number(document.getElementById("m-hall-price").value),
    };
    if (hall) {
      Object.assign(hall, data);
    } else {
      db.halls.push({ id: nextId("H", db.halls), ...data });
    }
    saveDatabase();
    closeModal();
    renderAll();
  });
}

function deleteHall(id) {
  if (!confirm("Delete this hall?")) return;
  db.halls = db.halls.filter((h) => h.id !== id);
  saveDatabase();
  renderAll();
}

// ==================== PACKAGES CRUD ====================
function renderPackagesTable() {
  const query = document.getElementById("search-packages").value.toLowerCase();
  const rows = db.packages.filter(
    (p) => p.name.toLowerCase().includes(query) || p.includes.toLowerCase().includes(query)
  );

  const tbody = document.getElementById("packages-table-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted" style="text-align:center;">No packages found.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.includes}</td>
        <td>$${p.price}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openPackageModal('${p.id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deletePackage('${p.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}
document.getElementById("search-packages").addEventListener("input", renderPackagesTable);

function openPackageModal(id = null) {
  const pkg = id ? db.packages.find((p) => p.id === id) : null;
  openModal(pkg ? "Edit Package" : "Add Package", `
    <div class="form-group">
      <label>Package Name</label>
      <input type="text" id="m-pkg-name" value="${pkg ? pkg.name : ""}" required />
    </div>
    <div class="form-group">
      <label>Includes</label>
      <input type="text" id="m-pkg-inc" value="${pkg ? pkg.includes : ""}" required />
    </div>
    <div class="form-group">
      <label>Price ($)</label>
      <input type="number" id="m-pkg-price" min="0" value="${pkg ? pkg.price : 300}" required />
    </div>
    <button type="submit" class="btn btn-primary btn-block">${pkg ? "Update Package" : "Save Package"}</button>
  `, () => {
    const data = {
      name: document.getElementById("m-pkg-name").value.trim(),
      includes: document.getElementById("m-pkg-inc").value.trim(),
      price: Number(document.getElementById("m-pkg-price").value),
    };
    if (pkg) {
      Object.assign(pkg, data);
    } else {
      db.packages.push({ id: nextId("P", db.packages), ...data });
    }
    saveDatabase();
    closeModal();
    renderAll();
  });
}

function deletePackage(id) {
  if (!confirm("Delete this package?")) return;
  db.packages = db.packages.filter((p) => p.id !== id);
  saveDatabase();
  renderAll();
}

// ==================== DOUBLE-BOOKING PREVENTION & AVAILABILITY ====================
function isHallBooked(hallId, date, slot, excludeBookingId = null) {
  return db.bookings.some((b) => {
    if (b.id === excludeBookingId) return false;
    if (b.status === "Cancelled") return false;
    if (b.hallId !== hallId || b.date !== date) return false;
    // Full Day conflicts with any slot on the same date, and vice versa
    if (b.slot === "Full Day (9AM-11PM)" || slot === "Full Day (9AM-11PM)") return true;
    return b.slot === slot;
  });
}

document.getElementById("avail-date").value = new Date().toISOString().split("T")[0];
document.getElementById("check-avail-btn").addEventListener("click", () => {
  const date = document.getElementById("avail-date").value;
  const slot = document.getElementById("avail-slot").value;
  const container = document.getElementById("availability-results");

  if (!date) {
    alert("Please select a date.");
    return;
  }

  container.innerHTML = db.halls
    .map((h) => {
      const booked = isHallBooked(h.id, date, slot);
      return `
        <div class="card">
          <h3>${h.name}</h3>
          <p class="muted">${h.location} &bull; ${h.capacity} Guests</p>
          <p><strong>$${h.price}</strong> / slot</p>
          <p style="margin: 0.5rem 0;">
            <span class="badge ${booked ? "badge-danger" : "badge-success"}">
              ${booked ? "Booked" : "Available"}
            </span>
          </p>
          ${!booked ? `<button class="btn btn-sm btn-primary" onclick="openBookingModal(null, '${h.id}', '${date}', '${slot}')">Book Now</button>` : ""}
        </div>
      `;
    })
    .join("");
});

// ==================== BOOKINGS CRUD ====================
function renderBookingsTable() {
  const query = document.getElementById("search-bookings").value.toLowerCase();
  const baseList = currentUser.role === "manager"
    ? db.bookings
    : db.bookings.filter((b) => b.customerId === currentUser.id);

  const rows = baseList.filter((b) => {
    const hall = db.halls.find((h) => h.id === b.hallId)?.name || "";
    return (
      b.id.toLowerCase().includes(query) ||
      b.customerName.toLowerCase().includes(query) ||
      hall.toLowerCase().includes(query) ||
      b.date.includes(query) ||
      b.status.toLowerCase().includes(query)
    );
  });

  const tbody = document.getElementById("bookings-table-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="muted" style="text-align:center;">No bookings found.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows
    .map((b) => {
      const hall = db.halls.find((h) => h.id === b.hallId)?.name || "N/A";
      const pkg = db.packages.find((p) => p.id === b.packageId)?.name || "N/A";
      return `
        <tr>
          <td>${b.id}</td>
          <td>${b.customerName}</td>
          <td>${hall}</td>
          <td>${pkg}</td>
          <td>${b.date}</td>
          <td>${b.slot}</td>
          <td>$${b.totalAmount}</td>
          <td><span class="badge ${b.status === "Confirmed" ? "badge-success" : "badge-warning"}">${b.status}</span></td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="openBookingModal('${b.id}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteBooking('${b.id}')">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");
}
document.getElementById("search-bookings").addEventListener("input", renderBookingsTable);

function openBookingModal(id = null, preHall = "", preDate = "", preSlot = "") {
  const booking = id ? db.bookings.find((b) => b.id === id) : null;
  const hallOptions = db.halls
    .map((h) => `<option value="${h.id}" ${(booking?.hallId || preHall) === h.id ? "selected" : ""}>${h.name} ($${h.price})</option>`)
    .join("");
  const pkgOptions = db.packages
    .map((p) => `<option value="${p.id}" ${booking?.packageId === p.id ? "selected" : ""}>${p.name} ($${p.price})</option>`)
    .join("");
  const slots = ["Morning (9AM-1PM)", "Afternoon (2PM-6PM)", "Evening (7PM-11PM)", "Full Day (9AM-11PM)"];
  const slotOptions = slots
    .map((s) => `<option value="${s}" ${(booking?.slot || preSlot) === s ? "selected" : ""}>${s}</option>`)
    .join("");

  openModal(booking ? "Edit Booking" : "New Booking", `
    <div class="form-group">
      <label>Customer Name</label>
      <input type="text" id="m-bk-cust" value="${booking ? booking.customerName : currentUser.name}" ${currentUser.role === "customer" ? "readonly" : ""} required />
    </div>
    <div class="form-group">
      <label>Select Hall</label>
      <select id="m-bk-hall" required>${hallOptions}</select>
    </div>
    <div class="form-group">
      <label>Select Package</label>
      <select id="m-bk-pkg" required>${pkgOptions}</select>
    </div>
    <div class="form-group">
      <label>Event Date</label>
      <input type="date" id="m-bk-date" value="${booking ? booking.date : (preDate || new Date().toISOString().split("T")[0])}" required />
    </div>
    <div class="form-group">
      <label>Time Slot</label>
      <select id="m-bk-slot" required>${slotOptions}</select>
    </div>
    <p id="m-bk-error" class="error-msg" hidden></p>
    <button type="submit" class="btn btn-primary btn-block">${booking ? "Update Booking" : "Confirm Booking"}</button>
  `, () => {
    const hallId = document.getElementById("m-bk-hall").value;
    const packageId = document.getElementById("m-bk-pkg").value;
    const date = document.getElementById("m-bk-date").value;
    const slot = document.getElementById("m-bk-slot").value;
    const customerName = document.getElementById("m-bk-cust").value.trim();

    if (isHallBooked(hallId, date, slot, booking?.id)) {
      const err = document.getElementById("m-bk-error");
      err.textContent = "This hall is already booked on the selected date and time slot!";
      err.hidden = false;
      return;
    }

    const hallPrice = db.halls.find((h) => h.id === hallId)?.price || 0;
    const pkgPrice = db.packages.find((p) => p.id === packageId)?.price || 0;
    const totalAmount = hallPrice + pkgPrice;

    if (booking) {
      Object.assign(booking, { customerName, hallId, packageId, date, slot, totalAmount });
    } else {
      db.bookings.push({
        id: nextId("B", db.bookings),
        customerId: currentUser.id,
        customerName,
        hallId,
        packageId,
        date,
        slot,
        totalAmount,
        status: "Confirmed",
      });
    }
    saveDatabase();
    closeModal();
    renderAll();
  });
}

function deleteBooking(id) {
  if (!confirm("Delete this booking and its related payments?")) return;
  db.bookings = db.bookings.filter((b) => b.id !== id);
  db.payments = db.payments.filter((p) => p.bookingId !== id);
  saveDatabase();
  renderAll();
}

// ==================== PAYMENTS CRUD (ADVANCE & BALANCE) ====================
function renderPaymentsTable() {
  const query = document.getElementById("search-payments").value.toLowerCase();
  const myBookingIds = new Set(db.bookings.filter((b) => b.customerId === currentUser.id).map((b) => b.id));
  const baseList = currentUser.role === "manager"
    ? db.payments
    : db.payments.filter((p) => myBookingIds.has(p.bookingId));

  const rows = baseList.filter(
    (p) =>
      p.id.toLowerCase().includes(query) ||
      p.bookingId.toLowerCase().includes(query) ||
      p.customerName.toLowerCase().includes(query) ||
      p.type.toLowerCase().includes(query)
  );

  const tbody = document.getElementById("payments-table-body");
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted" style="text-align:center;">No payments found.</td></tr>`;
    return;
  }
  tbody.innerHTML = rows
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${p.bookingId}</td>
        <td>${p.customerName}</td>
        <td><span class="badge ${p.type === "Balance" ? "badge-success" : "badge-warning"}">${p.type}</span></td>
        <td>$${p.amount}</td>
        <td>${p.method}</td>
        <td>${p.date}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openPaymentModal('${p.id}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deletePayment('${p.id}')">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");
}
document.getElementById("search-payments").addEventListener("input", renderPaymentsTable);

function openPaymentModal(id = null) {
  const payment = id ? db.payments.find((p) => p.id === id) : null;
  const availableBookings = currentUser.role === "manager"
    ? db.bookings
    : db.bookings.filter((b) => b.customerId === currentUser.id);

  if (!availableBookings.length) {
    openModal("Add Payment", `<p class="muted">No bookings available to record a payment for. Please create a booking first.</p>`, () => closeModal());
    return;
  }

  const bookingOptions = availableBookings
    .map((b) => {
      const due = Math.max(0, b.totalAmount - getBookingPaidAmount(b.id));
      return `<option value="${b.id}" ${payment?.bookingId === b.id ? "selected" : ""}>${b.id} - ${b.customerName} (Due: $${due})</option>`;
    })
    .join("");

  openModal(payment ? "Edit Payment" : "Add Payment", `
    <div class="form-group">
      <label>Booking</label>
      <select id="m-pay-bk" required>${bookingOptions}</select>
    </div>
    <div class="form-group">
      <label>Payment Type</label>
      <select id="m-pay-type" required>
        <option value="Advance" ${payment?.type === "Advance" ? "selected" : ""}>Advance</option>
        <option value="Balance" ${payment?.type === "Balance" ? "selected" : ""}>Balance</option>
      </select>
    </div>
    <div class="form-group">
      <label>Amount ($)</label>
      <input type="number" id="m-pay-amt" min="1" value="${payment ? payment.amount : 200}" required />
    </div>
    <div class="form-group">
      <label>Method</label>
      <select id="m-pay-method" required>
        <option value="Cash" ${payment?.method === "Cash" ? "selected" : ""}>Cash</option>
        <option value="Card" ${payment?.method === "Card" ? "selected" : ""}>Card</option>
        <option value="Bank Transfer" ${payment?.method === "Bank Transfer" ? "selected" : ""}>Bank Transfer</option>
      </select>
    </div>
    <button type="submit" class="btn btn-primary btn-block">${payment ? "Update Payment" : "Record Payment"}</button>
  `, () => {
    const bookingId = document.getElementById("m-pay-bk").value;
    const booking = db.bookings.find((b) => b.id === bookingId);
    const data = {
      bookingId,
      customerName: booking ? booking.customerName : currentUser.name,
      type: document.getElementById("m-pay-type").value,
      amount: Number(document.getElementById("m-pay-amt").value),
      method: document.getElementById("m-pay-method").value,
      date: new Date().toISOString().split("T")[0],
    };
    if (payment) {
      Object.assign(payment, data);
    } else {
      db.payments.push({ id: nextId("PAY", db.payments), ...data });
    }
    saveDatabase();
    closeModal();
    renderAll();
  });
}

function deletePayment(id) {
  if (!confirm("Delete this payment?")) return;
  db.payments = db.payments.filter((p) => p.id !== id);
  saveDatabase();
  renderAll();
}

// ==================== MODAL HELPER ====================
const modalBackdrop = document.getElementById("modal-backdrop");
const modalForm = document.getElementById("modal-form");
let modalSubmitHandler = null;

function openModal(title, bodyHtml, onSubmit) {
  document.getElementById("modal-title").textContent = title;
  modalForm.innerHTML = bodyHtml;
  modalSubmitHandler = onSubmit;
  modalBackdrop.hidden = false;
}

function closeModal() {
  modalBackdrop.hidden = true;
  modalForm.innerHTML = "";
  modalSubmitHandler = null;
}

document.getElementById("modal-close").addEventListener("click", closeModal);
modalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (modalSubmitHandler) modalSubmitHandler();
});

// Start the app
initDatabase();
