// ---------- Data contoh (ganti dengan data dari backend/API) ----------
const collections = {
  upcoming: [
    { waste: "Anorganik", status: "pending",   loc: "Jl. Melati 8", qty: "12kg", date: "10/12/2026" },
    { waste: "Organik",   status: "pending",   loc: "Jl. Melati 8", qty: "20kg", date: "12/12/2026" },
    { waste: "Residu",    status: "pending",   loc: "Jl. Melati 8", qty: "16kg", date: "15/12/2026" }
  ],
  history: [
    { waste: "Anorganik", status: "collected", loc: "Jl. Melati 8", qty: "12kg", date: "01/12/2026" },
    { waste: "Organik",   status: "collected", loc: "Jl. Melati 8", qty: "20kg", date: "24/11/2026" },
    { waste: "Organik",   status: "collected", loc: "Jl. Melati 8", qty: "16kg", date: "17/11/2026" },
    { waste: "Residu",    status: "cancelled", loc: "Jl. Melati 8", qty: "39kg", date: "10/11/2026" }
  ]
};

const statusMap = {
  pending:   { label: "Menunggu",   cls: "st-pending",   dot: "#d97706" },
  collected: { label: "Terangkut",  cls: "st-collected", dot: "#16a34a" },
  cancelled: { label: "Dibatalkan", cls: "st-cancelled", dot: "#dc2626" }
};

const feed = [
  { name: "Budi Santoso",  text: "menjadwalkan angkut sampah besok.",    time: "2 menit lalu",  color: "#db2777" },
  { name: "Natasya Putri", text: "ikut kegiatan bank sampah.",           time: "5 menit lalu",  color: "#0e7490" },
  { name: "Dewi Lestari",  text: "menjadwalkan angkut sampah besok.",    time: "10 menit lalu", color: "#dc2626" },
  { name: "Rizky Pratama", text: "bergabung di kerja bakti kebersihan.", time: "10 menit lalu", color: "#7c3aed" }
];

// ---------- Nama pengunjung (tanpa akun) ----------
const visitorNameKey = "pilahnusantara-visitor-name";
const nameForm = document.getElementById("nameForm");
const visitorNameInput = document.getElementById("visitorName");
const nameError = document.getElementById("nameError");
const nameStorageNotice = document.getElementById("nameStorageNotice");
const changeNameModal = new bootstrap.Modal(document.getElementById("changeNameModal"));
let visitorName = "";

function renderVisitorName(name) {
  visitorName = name;
  document.getElementById("welcomeName").textContent = name;
  document.getElementById("sidebarVisitorName").textContent = name;
  document.getElementById("visitorAvatar").textContent = [...name][0].toLocaleUpperCase("id-ID");
}

function loadVisitorName() {
  try {
    return localStorage.getItem(visitorNameKey) || "";
  } catch (error) {
    console.error("Nama pengunjung tidak dapat dibaca dari penyimpanan browser:", error);
    nameStorageNotice.hidden = false;
    return "";
  }
}

function saveVisitorName(name) {
  try {
    localStorage.setItem(visitorNameKey, name);
  } catch (error) {
    console.error("Nama pengunjung tidak dapat disimpan di browser:", error);
    nameStorageNotice.hidden = false;
  }
  renderVisitorName(name);
  document.body.classList.remove("name-gate-active");
}

const storedVisitorName = loadVisitorName();
if (storedVisitorName) {
  renderVisitorName(storedVisitorName);
  document.body.classList.remove("name-gate-active");
} else {
  visitorNameInput.focus();
}

nameForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = visitorNameInput.value.trim();
  if (!name || name.length > 40) {
    nameError.textContent = "Isi nama panggilan maksimal 40 karakter.";
    nameError.hidden = false;
    return;
  }
  nameError.hidden = true;
  saveVisitorName(name);
});

function openNameEditor() {
  document.getElementById("updatedVisitorName").value = visitorName;
  changeNameModal.show();
}
document.getElementById("changeNameBtn").addEventListener("click", openNameEditor);
document.getElementById("changeNameSidebar").addEventListener("click", openNameEditor);
document.getElementById("changeNameForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("updatedVisitorName");
  const name = input.value.trim();
  if (!name || name.length > 40) {
    input.setCustomValidity("Isi nama panggilan maksimal 40 karakter.");
    input.reportValidity();
    return;
  }
  input.setCustomValidity("");
  saveVisitorName(name);
  changeNameModal.hide();
});

// ---------- Tabel pengangkutan ----------
let activeTab = "upcoming";

function renderTable() {
  const body = document.getElementById("colBody");
  body.innerHTML = collections[activeTab].map(r => {
    const s = statusMap[r.status];
    return `<tr>
      <td class="fw-semibold">${r.waste}</td>
      <td><span class="badge-status ${s.cls}"><span class="dot me-1" style="width:6px;height:6px;background:${s.dot}"></span>${s.label}</span></td>
      <td>${r.loc}</td><td>${r.qty}</td><td>${r.date}</td></tr>`;
  }).join("") || `<tr><td colspan="5" class="text-center text-secondary py-4">Belum ada data</td></tr>`;
}

document.querySelectorAll("#colTabs .nav-link").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#colTabs .nav-link").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeTab = btn.dataset.tab;
    renderTable();
  });
});
renderTable();

// ---------- Feed komunitas ----------
document.getElementById("feed").innerHTML = feed.map(f => {
  const ini = f.name.split(" ").map(w => w[0]).slice(0, 2).join("");
  return `<div class="d-flex gap-2">
    <div class="avatar" style="background:${f.color}">${ini}</div>
    <div class="small lh-sm"><strong>${f.name}</strong> ${f.text}
      <div class="text-secondary mt-1" style="font-size:.7rem">${f.time}</div></div></div>`;
}).join("");

// ---------- Form jadwal ----------
document.getElementById("pickupForm").addEventListener("submit", e => {
  e.preventDefault();
  const [y, m, d] = document.getElementById("fDate").value.split("-");
  collections.upcoming.unshift({
    waste: document.getElementById("fType").value,
    status: "pending",
    loc: document.getElementById("fLoc").value,
    qty: document.getElementById("fQty").value + "kg",
    date: `${d}/${m}/${y}`
  });
  bootstrap.Modal.getInstance(document.getElementById("pickupModal")).hide();
  e.target.reset();
  if (activeTab !== "upcoming") document.querySelector('[data-tab="upcoming"]').click();
  else renderTable();
});

// ---------- Peta lokasi pengangkutan (OpenStreetMap) ----------
const homePosition = [-6.200000, 106.816666];
const wasteMap = L.map("wasteMap", { zoomControl: true }).setView(homePosition, 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(wasteMap);

const truckIcon = L.divIcon({
  className: "",
  html: '<div style="width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#0e7490;color:white;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,.25)"><i class="bi bi-truck" style="font-size:16px"></i></div>',
  iconSize: [38, 38],
  iconAnchor: [19, 38]
});

L.marker(homePosition, { icon: truckIcon }).addTo(wasteMap)
  .bindPopup("<strong>Lokasi pengangkutan</strong><br>Jl. Melati 8");

L.circle(homePosition, {
  radius: 900,
  color: "#16a34a",
  fillColor: "#16a34a",
  fillOpacity: 0.08,
  weight: 1
}).addTo(wasteMap);

const nearbyPoints = [
  [-6.1908, 106.8235, "Titik sampah Anorganik"],
  [-6.2075, 106.8079, "Bank sampah Komunitas"],
  [-6.2132, 106.8281, "Titik pengumpulan B3"]
];
nearbyPoints.forEach(([lat, lng, label]) => {
  L.circleMarker([lat, lng], {
    radius: 7,
    color: "#ffffff",
    weight: 2,
    fillColor: "#16a34a",
    fillOpacity: 1
  }).addTo(wasteMap).bindPopup(label);
});

document.getElementById("locateBtn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    wasteMap.setView(homePosition, 13);
    return;
  }
  navigator.geolocation.getCurrentPosition(position => {
    const current = [position.coords.latitude, position.coords.longitude];
    wasteMap.setView(current, 15);
    L.circleMarker(current, { radius: 9, color: "#fff", weight: 3, fillColor: "#dc2626", fillOpacity: 1 })
      .addTo(wasteMap).bindPopup("Lokasi Anda").openPopup();
  }, () => wasteMap.setView(homePosition, 13));
});

// ---------- Grafik organik vs non-organik (SIPSN 2025) ----------
// Organik = sisa makanan 40,77 + kayu/ranting 13,13 = 53,90
// Non-organik/lainnya = 100 - 53,90 = 46,10
new Chart(document.getElementById("orgChart"), {
  type: "doughnut",
  data: {
    labels: ["Organik", "Non-organik"],
    datasets: [{ data: [53.9, 46.1], backgroundColor: ["#16a34a", "#0e7490"], borderWidth: 0 }]
  },
  options: {
    cutout: "68%",
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: c => ` ${c.label}: ${c.parsed}%` } }
    }
  }
});

// ---------- Mode gelap (Bootstrap 5.3) ----------
document.getElementById("themeBtn").addEventListener("click", () => {
  const html = document.documentElement;
  const dark = html.getAttribute("data-bs-theme") === "dark";
  html.setAttribute("data-bs-theme", dark ? "light" : "dark");
});

const mobileLinks = document.querySelectorAll(".mobile-nav-link");
const sidebarToggle = document.getElementById("sidebarToggle");
sidebarToggle.addEventListener("click", () => {
  const isOpen = document.body.classList.toggle("sidebar-open");
  sidebarToggle.setAttribute("aria-expanded", String(isOpen));
  sidebarToggle.setAttribute("aria-label", isOpen ? "Sembunyikan navigasi" : "Tampilkan navigasi");
  sidebarToggle.querySelector("i").className = isOpen ? "bi bi-chevron-left" : "bi bi-chevron-right";
});

function setActiveMobileNav() {
  const hash = window.location.hash;
  mobileLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === hash));
}
mobileLinks.forEach(link => link.addEventListener("click", () => {
  mobileLinks.forEach(item => item.classList.remove("active"));
  link.classList.add("active");
}));
window.addEventListener("hashchange", setActiveMobileNav);
setActiveMobileNav();
