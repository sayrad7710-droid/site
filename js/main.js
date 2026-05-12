// Shared Utilities for Blood Bank App

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}

function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const div = document.createElement('div');
    const icon = type === 'success' ? 'fa-check-circle' : (type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info');
    const color = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-red-600' : 'bg-blue-600');
    div.className = `${color} text-white px-6 py-4 rounded-2xl shadow-xl animate__animated animate__fadeInUp pointer-events-auto flex items-center gap-3`;
    div.innerHTML = `<i class="fa-solid ${icon} text-xl"></i> <span class="font-bold">${msg}</span>`;
    container.appendChild(div);
    setTimeout(() => {
        div.style.opacity = '0';
        div.style.transition = 'opacity 0.5s';
        setTimeout(() => div.remove(), 500);
    }, 3500);
}

function closeModal() {
    const modal = document.getElementById('order-modal');
    if (modal) modal.remove();
}

function openRequestModal(donorName) {
    const overlay = document.createElement('div');
    overlay.id = 'requestModalOverlay';
    overlay.className = 'fixed inset-0 bg-slate-900 bg-opacity-50 flex justify-center items-center z-50 transition-opacity';
    overlay.innerHTML = `
        <div class="bg-white rounded-3xl p-8 max-w-md w-full mx-4 text-center shadow-2xl">
            <h3 class="text-2xl font-bold mb-4 text-slate-800">طلب تبرع عاجل</h3>
            <p class="text-slate-600 mb-8 font-medium leading-relaxed">
                هل أنت متأكد من رغبتك في إرسال طلب تبرع للمتبرع <span class="text-red-600 font-bold">${donorName}</span>؟
            </p>
            <div class="flex gap-4 justify-center">
                <button onclick="closeRequestModal()" class="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition w-1/2">إلغاء</button>
                <button onclick="confirmFakeRequest()" class="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition w-1/2">نعم، أرسل الطلب</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

function closeRequestModal() {
    const overlay = document.getElementById('requestModalOverlay');
    if (overlay) overlay.remove();
}

function confirmFakeRequest() {
    closeRequestModal();
    showToast('تم إرسال طلبك بنجاح للمتبرع.', 'success');
}

// ===== Role-Based Authentication System =====

const AUTH_KEY = 'bloodBank_auth';

function getAuth() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY)) || null; } catch { return null; }
}
function setAuth(data) { localStorage.setItem(AUTH_KEY, JSON.stringify(data)); }
function clearAuth() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem('isAdminLoggedIn');
}
function login(role, userData) { setAuth({ role, user: userData, loginTime: Date.now() }); }
function logout() {
    clearAuth();
    showToast('تم تسجيل الخروج بنجاح');
    setTimeout(() => window.location.href = 'index.html', 1000);
}
function getCurrentUser() { const auth = getAuth(); return auth ? auth.user : null; }
function getCurrentRole() { const auth = getAuth(); return auth ? auth.role : null; }
function isLoggedIn() { return !!getAuth(); }
function requireRole(roles, redirectTo = 'login.html') {
    const auth = getAuth();
    if (!auth || !roles.includes(auth.role)) { window.location.href = redirectTo; return false; }
    return true;
}

// ===== Data Management Helpers =====

const DATA_KEYS = {
    donors: 'bloodBank_donors',
    hospitals: 'bloodBank_hospitals',
    pendingHospitals: 'bloodBank_pendingHospitals',
    inventory: 'bloodBank_inventory',
    emergencyRequests: 'bloodBank_emergencyRequests',
    waitingList: 'bloodBank_waitingList',
    appointments: 'bloodBank_appointments',
    bloodRequests: 'bloodBank_bloodRequests',
    patients: 'bloodBank_patients',
    contactMessages: 'bloodBank_contactMessages',
    adminLoggedIn: 'isAdminLoggedIn',
    activityLog: 'bloodBank_activityLog',
    donorQuestionnaires: 'bloodBank_donorQuestionnaires'
};

function getActivityLog() { return getData(DATA_KEYS.activityLog); }
function logActivity(type, description, icon, colorClass) {
    try {
        const log = getActivityLog();
        log.unshift({
            id: Date.now(),
            type,
            description,
            icon: icon || 'fa-bell',
            colorClass: colorClass || 'bg-slate-500',
            timestamp: Date.now(),
            date: new Date().toLocaleDateString('ar-EG'),
            time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
        });
        setData(DATA_KEYS.activityLog, log.slice(0, 100));
    } catch(e) {}
}

function getData(key, defaultVal = []) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : defaultVal; } catch { return defaultVal; }
}
function setData(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

// Donors
function getDonors() { return getData(DATA_KEYS.donors); }
function saveDonor(donor) {
    const donors = getDonors();
    donor.id = donor.id || Date.now();
    donor.adminStatus = donor.adminStatus || 'pending';
    donors.push(donor);
    setData(DATA_KEYS.donors, donors);
    logActivity('donor', `تسجيل متبرع جديد: ${donor.fullName} (${donor.bloodType})`, 'fa-heart-pulse', 'bg-emerald-500');
}

// Approved Hospitals
function getHospitals() { return getData(DATA_KEYS.hospitals); }
function saveHospital(hospital) {
    const hospitals = getHospitals();
    hospital.id = hospital.id || Date.now();
    hospitals.push(hospital);
    setData(DATA_KEYS.hospitals, hospitals);
}

// Pending Hospitals
function getPendingHospitals() { return getData(DATA_KEYS.pendingHospitals); }
function savePendingHospital(hospital) {
    const pending = getPendingHospitals();
    hospital.id = hospital.id || Date.now();
    hospital.status = 'pending';
    hospital.date = new Date().toLocaleDateString('ar-EG');
    pending.push(hospital);
    setData(DATA_KEYS.pendingHospitals, pending);
    logActivity('hospital', `طلب تسجيل مستشفى جديد: ${hospital.name}`, 'fa-hospital', 'bg-amber-500');
}
function approveHospital(id) {
    const pending = getPendingHospitals();
    const idx = pending.findIndex(h => h.id === id);
    if (idx === -1) return null;
    const hospital = { ...pending[idx], status: 'approved' };
    pending.splice(idx, 1);
    setData(DATA_KEYS.pendingHospitals, pending);
    saveHospital(hospital);
    return hospital;
}
function rejectHospital(id) {
    const pending = getPendingHospitals();
    const idx = pending.findIndex(h => h.id === id);
    if (idx === -1) return false;
    pending.splice(idx, 1);
    setData(DATA_KEYS.pendingHospitals, pending);
    return true;
}

// Inventory
function getInventory() { return getData(DATA_KEYS.inventory, {}); }
function setInventory(inv) { setData(DATA_KEYS.inventory, inv); }
function updateHospitalInventory(hospitalId, bloodType, quantity) {
    const inv = getInventory();
    if (!inv[hospitalId]) inv[hospitalId] = {};
    inv[hospitalId][bloodType] = Math.max(0, parseInt(quantity) || 0);
    setInventory(inv);
}
function getHospitalInventory(hospitalId) {
    const inv = getInventory();
    const defaults = { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 };
    return { ...defaults, ...(inv[hospitalId] || {}) };
}

// Emergency Requests
function getEmergencyRequests() { return getData(DATA_KEYS.emergencyRequests); }
function addEmergencyRequest(req) {
    const reqs = getEmergencyRequests();
    req.id = req.id || Date.now();
    req.date = new Date().toLocaleDateString('ar-EG');
    req.status = 'active';
    reqs.push(req);
    setData(DATA_KEYS.emergencyRequests, reqs);
}

// Waiting List
function getWaitingList() { return getData(DATA_KEYS.waitingList); }
function addToWaitingList(patient) {
    const list = getWaitingList();
    patient.id = patient.id || Date.now();
    patient.date = new Date().toLocaleDateString('ar-EG');
    list.push(patient);
    setData(DATA_KEYS.waitingList, list);
}

// Appointments
function getAppointments() { return getData(DATA_KEYS.appointments); }
function addAppointment(app) {
    const apps = getAppointments();
    app.id = app.id || Date.now();
    apps.push(app);
    setData(DATA_KEYS.appointments, apps);
}

// Blood Requests (User requesting blood from hospital)
function getBloodRequests() { return getData(DATA_KEYS.bloodRequests); }
function addBloodRequest(req) {
    const reqs = getBloodRequests();
    req.id = req.id || Date.now();
    req.date = new Date().toLocaleDateString('ar-EG');
    req.status = 'pending';
    reqs.push(req);
    setData(DATA_KEYS.bloodRequests, reqs);
    logActivity('bloodRequest', `طلب دم جديد من: ${req.requesterName || 'مجهول'} (${req.bloodType})`, 'fa-droplet', 'bg-red-500');
}
function getHospitalBloodRequests(hospitalId) {
    return getBloodRequests().filter(r => String(r.hospitalId) === String(hospitalId));
}
function updateBloodRequestStatus(id, status, appointmentDate) {
    const reqs = getBloodRequests();
    const req = reqs.find(r => r.id === id);
    if (req) {
        req.status = status;
        if (appointmentDate) req.appointmentDate = appointmentDate;
        if (status === 'approved') {
            req.approvedAt = Date.now();
            if (req.hospitalId && req.bloodType) {
                const inv = getInventory();
                if (!inv[req.hospitalId]) inv[req.hospitalId] = {};
                const qty = parseInt(req.quantity) || 1;
                inv[req.hospitalId][req.bloodType] = (inv[req.hospitalId][req.bloodType] || 0) + qty;
                setInventory(inv);
            }
        }
        setData(DATA_KEYS.bloodRequests, reqs);
        if (status === 'approved' && req.requesterId) {
            const updated = getBloodRequests().map(r => {
                if (String(r.requesterId) === String(req.requesterId) && r.id !== id && r.status === 'pending') {
                    return { ...r, status: 'cancelled_approved_elsewhere' };
                }
                return r;
            });
            setData(DATA_KEYS.bloodRequests, updated);
        }
    }
}

// Patients (from Patient_page.html)
function getPatients() { return getData(DATA_KEYS.patients); }
function savePatient(patient) {
    const patients = getPatients();
    patient.id = patient.id || Date.now();
    patient.date = new Date().toLocaleDateString('ar-EG');
    patient.status = 'pending';
    patients.push(patient);
    setData(DATA_KEYS.patients, patients);
    logActivity('patient', `طلب دم من مريض: ${patient.fullName} (${patient.bloodType})`, 'fa-bed-pulse', 'bg-purple-500');
    return patient.id;
}
function getPatientsByHospital(hospitalId) {
    return getPatients().filter(p => String(p.targetHospitalId) === String(hospitalId));
}
function updatePatientStatus(id, status, appointmentDate) {
    const patients = getPatients();
    const p = patients.find(pt => pt.id === id);
    if (p) {
        p.status = status;
        if (appointmentDate) p.appointmentDate = appointmentDate;
        if (status === 'approved') p.approvedAt = Date.now();
        setData(DATA_KEYS.patients, patients);
    }
}

// Contact Messages
function getContactMessages() { return getData(DATA_KEYS.contactMessages); }
function saveContactMessage(msg) {
    const msgs = getContactMessages();
    msg.id = msg.id || Date.now();
    msg.date = new Date().toLocaleDateString('ar-EG');
    msgs.push(msg);
    setData(DATA_KEYS.contactMessages, msgs);
}

// ===== Donor Questionnaires (استمارات التبرع) =====
function getDonorQuestionnaires() { return getData(DATA_KEYS.donorQuestionnaires); }
function saveDonorQuestionnaire(q) {
    const qs = getDonorQuestionnaires();
    q.id = q.id || Date.now();
    q.date = new Date().toLocaleDateString('ar-EG');
    q.status = 'pending';
    qs.push(q);
    setData(DATA_KEYS.donorQuestionnaires, qs);
    logActivity('questionnaire', `استمارة تبرع جديدة من: ${q.donorName} (${q.donorBloodType})`, 'fa-clipboard-list', 'bg-blue-500');
}
function getHospitalQuestionnaires(hospitalId) {
    return getDonorQuestionnaires().filter(q => String(q.hospitalId) === String(hospitalId));
}
function updateQuestionnaireStatus(id, status, appointmentDate) {
    const qs = getDonorQuestionnaires();
    const q = qs.find(x => x.id === id);
    if (q) {
        q.status = status;
        if (appointmentDate) q.appointmentDate = appointmentDate;
        if (status === 'approved') q.approvedAt = Date.now();
        setData(DATA_KEYS.donorQuestionnaires, qs);
    }
}

// ===== Clear Results Data =====
function clearAllResultsData() {
    setData(DATA_KEYS.emergencyRequests, []);
    setData(DATA_KEYS.waitingList, []);
    setData(DATA_KEYS.bloodRequests, []);
    setData(DATA_KEYS.inventory, {});
    showToast('تم مسح جميع النتائج والبيانات بنجاح', 'success');
    setTimeout(() => window.location.reload(), 1000);
}

// ===== Navbar Updater =====
function updateNavbarAuth() {
    const auth = getAuth();

    let dashboardLink = '', dashboardLabel = '';
    if (auth) {
        if (auth.role === 'admin') { dashboardLink = 'admin-dashboard.html'; dashboardLabel = 'لوحة الأدمن'; }
        else if (auth.role === 'hospital') { dashboardLink = 'hospital-dashboard.html'; dashboardLabel = 'لوحة المستشفى'; }
        else if (auth.role === 'donor') { dashboardLink = 'user-dashboard.html'; dashboardLabel = 'حسابي'; }
    }

    // ---- Desktop auth area ----
    // Support both id="desktop-auth" (old pages) and class="nav-auth" (public pages)
    const desktopAuth = document.getElementById('desktop-auth') || document.querySelector('.nav-auth');
    if (desktopAuth) {
        if (auth) {
            desktopAuth.innerHTML =
                `<a href="${dashboardLink}" class="font-bold text-red-600 hover:text-red-700 transition text-sm px-3 flex items-center gap-1"><i class="fa-solid fa-circle-user"></i> ${dashboardLabel}</a>
                 <button onclick="logout()" class="bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 font-bold text-sm px-4 py-2 rounded-full transition flex items-center gap-1"><i class="fa-solid fa-right-from-bracket"></i> خروج</button>`;
        } else {
            desktopAuth.innerHTML =
                `<a href="login.html" class="font-bold text-slate-600 hover:text-red-600 transition text-sm px-3">دخول</a>
                 <a href="register.html" class="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-full font-bold shadow-lg transition text-sm">سجل الآن</a>`;
        }
    }

    // ---- Mobile auth area ----
    // Support id="mobile-auth" (old pages) OR replace links after <hr> inside #mobile-menu (public pages)
    const mobileAuth = document.getElementById('mobile-auth');
    if (mobileAuth) {
        if (auth) {
            mobileAuth.innerHTML =
                `<a href="${dashboardLink}" class="p-3 font-bold text-red-600 rounded-xl flex items-center gap-2"><i class="fa-solid fa-circle-user"></i>${dashboardLabel}</a>
                 <button onclick="logout()" class="p-3 font-bold text-slate-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition text-right w-full flex items-center gap-2"><i class="fa-solid fa-right-from-bracket"></i>خروج</button>`;
        } else {
            mobileAuth.innerHTML =
                `<a href="login.html" class="p-3 font-bold text-slate-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition text-center"><i class="fa-solid fa-right-to-bracket ml-2"></i>تسجيل الدخول</a>
                 <a href="register.html" class="p-3 bg-red-600 text-white text-center rounded-xl font-bold hover:bg-red-700 transition shadow-md"><i class="fa-solid fa-user-plus ml-2"></i>سجل كمتبرع</a>`;
        }
    } else {
        // Public pages: find <hr> inside #mobile-menu and replace the siblings after it
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu) {
            const hr = mobileMenu.querySelector('hr');
            if (hr) {
                // Remove all elements after the <hr>
                let next = hr.nextElementSibling;
                while (next) { const tmp = next.nextElementSibling; next.remove(); next = tmp; }
                // Inject auth links
                if (auth) {
                    hr.insertAdjacentHTML('afterend',
                        `<a href="${dashboardLink}" class="p-3 font-bold text-red-600 rounded-xl flex items-center gap-2"><i class="fa-solid fa-circle-user"></i> ${dashboardLabel}</a>
                         <button onclick="logout()" class="p-3 font-bold text-slate-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition text-right w-full flex items-center gap-2"><i class="fa-solid fa-right-from-bracket"></i> خروج</button>`);
                } else {
                    hr.insertAdjacentHTML('afterend',
                        `<a href="login.html" class="p-3 font-bold text-slate-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition text-center"><i class="fa-solid fa-right-to-bracket ml-2"></i>تسجيل الدخول</a>
                         <a href="register.html" class="p-3 bg-red-600 text-white text-center rounded-xl font-bold hover:bg-red-700 transition shadow-md"><i class="fa-solid fa-user-plus ml-2"></i>سجل كمتبرع</a>`);
                }
            }
        }
    }
}

// ===== First Visit Welcome Modal =====
function checkFirstVisit() {
    if (isLoggedIn()) return;
    const hasVisited = localStorage.getItem('bloodBank_hasVisited');
    if (!hasVisited) {
        setTimeout(() => { const modal = document.getElementById('firstVisitModal'); if (modal) modal.classList.remove('hidden'); }, 1500);
    }
}
function closeFirstVisitModal() {
    const modal = document.getElementById('firstVisitModal');
    if (modal) modal.classList.add('hidden');
    localStorage.setItem('bloodBank_hasVisited', 'true');
}

function setActiveNavLink() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navbarLinks = document.querySelectorAll('#navbar a[href]');
    navbarLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) { link.classList.add('nav-link-active'); } else { link.classList.remove('nav-link-active'); }
        const parentNavItem = link.closest('.nav-item, .nav-item-mobile');
        if (parentNavItem) {
            if (href === currentPath) { parentNavItem.classList.add('nav-item-active'); } else { parentNavItem.classList.remove('nav-item-active'); }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    updateNavbarAuth();
    checkFirstVisit();
    setActiveNavLink();
});
