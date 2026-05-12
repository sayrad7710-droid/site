// Hospital & Admin Logic

const allCities = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "أسيوط", "طنطا", "الشرقية", "الغربية", "الدقهلية", "كفر الشيخ", "البحيرة", "سوهاج", "قنا", "الأقصر", "أسوان", "بورسعيد", "السويس", "شمال سيناء", "جنوب سيناء", "مطروح", "الفيوم", "بني سويف", "المنيا", "قليوبية", "دمياط", "الإسماعيلية"];

function isAdminLoggedIn() {
    return sessionStorage.getItem(DATA_KEYS.adminLoggedIn) === 'true';
}
function setAdminLoggedIn(val) {
    sessionStorage.setItem(DATA_KEYS.adminLoggedIn, val ? 'true' : 'false');
}

function handleAdminLogin(event) {
    event.preventDefault();
    const email = document.getElementById('adminEmail') ? document.getElementById('adminEmail').value.trim() : '';
    const pass = document.getElementById('adminPass').value;
    const validEmail = 'admin@bloodbank.eg';
    const validPass = 'admin123';

    if (email && email !== validEmail) {
        showToast('البريد الإلكتروني غير صحيح!', 'error');
        return;
    }
    if (pass === validPass) {
        setAdminLoggedIn(true);
        showToast('مرحباً أيها المدير!');
        window.location.href = 'admin-dashboard.html';
    } else {
        showToast('كلمة المرور خاطئة!', 'error');
    }
}

function logoutAdmin() {
    setAdminLoggedIn(false);
    showToast('تم تسجيل الخروج من وضع الإدارة');
    window.location.href = 'index.html';
}

// ===== Hospital Registration (Pending Approval) =====
function handleHospitalRegistration(event) {
    event.preventDefault();
    const name = document.getElementById('regHosName').value.trim();
    const license = document.getElementById('regHosLicense').value.trim();
    const contact = document.getElementById('regHosContact').value.trim();
    const phone = document.getElementById('regHosPhone') ? document.getElementById('regHosPhone').value.trim() : '';
    const email = document.getElementById('regHosEmail') ? document.getElementById('regHosEmail').value.trim() : '';
    const location = document.getElementById('regHosLocation') ? document.getElementById('regHosLocation').value.trim() : '';
    const password = document.getElementById('regHosPassword') ? document.getElementById('regHosPassword').value : '';

    if (!name || !license || !contact || !password) {
        showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
        return;
    }

    const hospital = { id: Date.now(), name, license, contactPerson: contact, phone, email, location, password, status: 'pending', date: new Date().toLocaleDateString('ar-EG') };
    savePendingHospital(hospital);
    showPendingReviewModal();
}

function showPendingReviewModal() {
    const modal = document.getElementById('pendingReviewModal');
    if (modal) modal.classList.remove('hidden');
}
function closePendingReviewModal() {
    const modal = document.getElementById('pendingReviewModal');
    if (modal) modal.classList.add('hidden');
    window.location.href = 'index.html';
}

// ===== Admin Dashboard Rendering =====
function renderAdminPendingTable() {
    const tableBody = document.getElementById('adminPendingTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';
    const pending = getPendingHospitals();
    if (pending.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-500">لا توجد طلبات قيد الانتظار.</td></tr>`;
        return;
    }
    pending.forEach((h, index) => {
        tableBody.insertAdjacentHTML('beforeend', `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-600">${h.phone || '-'}</td>
                <td class="p-4 text-slate-600">${h.location || '-'}</td>
                <td class="p-4 text-center">
                    <button onclick="adminApproveHospital(${h.id})" class="text-emerald-600 hover:text-emerald-800 mx-1 transition p-2" title="موافقة"><i class="fa-solid fa-check"></i></button>
                    <button onclick="adminRejectHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-1 transition p-2" title="رفض"><i class="fa-solid fa-xmark"></i></button>
                </td>
            </tr>`);
    });
}

function renderAdminApprovedTable() {
    const tableBody = document.getElementById('adminApprovedTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';
    const hospitals = getHospitals();
    if (hospitals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">لا توجد مستشفيات معتمدة.</td></tr>`;
        return;
    }
    hospitals.forEach((h, index) => {
        tableBody.insertAdjacentHTML('beforeend', `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-600">${h.phone || '-'}</td>
                <td class="p-4 text-center">
                    <button onclick="adminDeleteApprovedHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-1 transition p-2" title="حذف"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`);
    });
}

function renderAdminDonorsTable() {
    const tableBody = document.getElementById('adminDonorsTableBody');
    if (!tableBody) return;
    const donors = getDonors();
    if (donors.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" class="p-8 text-center text-slate-500">لا يوجد متبرعون مسجلون.</td></tr>`;
        return;
    }
    const hospitals = getHospitals();
    tableBody.innerHTML = donors.map((d, i) => {
        const h = hospitals.find(ho => String(ho.id) === String(d.hospitalId));
        const statusMap = { approved: 'معتمد', pending: 'قيد المراجعة' };
        const statusColor = { approved: 'bg-emerald-100 text-emerald-700', pending: 'bg-amber-100 text-amber-700' };
        const st = d.adminStatus || 'pending';
        return `<tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-400">${i + 1}</td>
            <td class="p-4 font-bold text-slate-800">${d.fullName}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${d.bloodType}</span></td>
            <td class="p-4 text-slate-600">${d.phone || '-'}</td>
            <td class="p-4 text-slate-500 text-xs">${d.email || '-'}</td>
            <td class="p-4 text-slate-600">${d.city || d.governorate || '-'}</td>
            <td class="p-4 text-slate-600">${h ? h.name : '-'}</td>
            <td class="p-4"><span class="${statusColor[st] || 'bg-slate-100 text-slate-600'} px-3 py-1 rounded-full text-xs font-bold">${statusMap[st] || st}</span></td>
            <td class="p-4 text-center">
                ${st !== 'approved' ? `<button onclick="adminApproveDonor(${d.id})" class="text-emerald-600 hover:text-emerald-800 transition p-1" title="موافقة"><i class="fa-solid fa-check"></i></button>` : ''}
                <button onclick="adminRejectDonor(${d.id})" class="text-red-500 hover:text-red-700 transition p-1" title="حذف"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function renderAdminPatientsTable() {
    const tableBody = document.getElementById('adminPatientsTableBody');
    if (!tableBody) return;
    const patients = getPatients();
    if (patients.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" class="p-8 text-center text-slate-500">لا يوجد مرضى مسجلون.</td></tr>`;
        return;
    }
    tableBody.innerHTML = patients.map((p, i) => {
        const statusMap = { pending: 'قيد الانتظار', approved: 'تمت الموافقة', rejected: 'مرفوض' };
        const statusColor = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
        return `<tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-400">${i + 1}</td>
            <td class="p-4 font-bold text-slate-800">${p.fullName}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${p.bloodType}</span></td>
            <td class="p-4 text-slate-600">${p.phone || '-'}</td>
            <td class="p-4 text-slate-500 text-xs">${p.requesterEmail || '-'}</td>
            <td class="p-4 text-slate-600">${p.quantity || '-'} وحدات</td>
            <td class="p-4 text-slate-600 text-sm">${p.targetHospitalName || '-'}</td>
            <td class="p-4"><span class="${statusColor[p.status] || 'bg-slate-100 text-slate-600'} px-3 py-1 rounded-full text-xs font-bold">${statusMap[p.status] || p.status}</span></td>
            <td class="p-4 text-center">
                ${p.status === 'pending' ? `
                <button onclick="adminApprovePatientGlobal(${p.id})" class="text-emerald-600 hover:text-emerald-800 transition p-1" title="موافقة"><i class="fa-solid fa-check"></i></button>
                <button onclick="adminRejectPatientGlobal(${p.id})" class="text-red-500 hover:text-red-700 transition p-1" title="رفض"><i class="fa-solid fa-xmark"></i></button>` : '<span class="text-slate-400 text-xs">تمت المعالجة</span>'}
            </td>
        </tr>`;
    }).join('');
}

function renderAdminBloodRequestsTable() {
    const tableBody = document.getElementById('adminBloodRequestsTableBody');
    if (!tableBody) return;
    const reqs = getBloodRequests();
    const hospitals = getHospitals();
    if (reqs.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" class="p-8 text-center text-slate-500">لا توجد طلبات دم.</td></tr>`;
        return;
    }
    tableBody.innerHTML = reqs.map((r, i) => {
        const h = hospitals.find(ho => String(ho.id) === String(r.hospitalId));
        const statusMap = { pending: 'قيد الانتظار', approved: 'تمت الموافقة', rejected: 'مرفوض', cancelled_approved_elsewhere: 'ملغي' };
        const statusColor = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700', cancelled_approved_elsewhere: 'bg-slate-100 text-slate-500' };
        const apptBadge = r.appointmentDate ? `<p class="text-xs text-emerald-600 font-bold mt-1"><i class="fa-solid fa-calendar-check ml-1"></i>${r.appointmentDate}</p>` : '';
        return `<tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-400">${i + 1}</td>
            <td class="p-4 font-bold text-slate-800">${r.requesterName || '-'}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${r.bloodType}</span></td>
            <td class="p-4 text-slate-600">${r.requesterPhone || '-'}</td>
            <td class="p-4 text-slate-600">${r.quantity || '-'}</td>
            <td class="p-4 font-bold text-blue-700">${h ? h.name : (r.hospitalName || '-')}</td>
            <td class="p-4 text-slate-500 text-sm">${r.date || '-'}</td>
            <td class="p-4"><span class="${statusColor[r.status] || 'bg-slate-100 text-slate-600'} px-3 py-1 rounded-full text-xs font-bold">${statusMap[r.status] || r.status}</span>${apptBadge}</td>
            <td class="p-4">
                ${r.status === 'pending' ? `
                <div class="flex flex-col gap-1">
                    <input type="date" id="adminReqDate_${r.id}" class="text-xs border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-emerald-500" min="${new Date().toISOString().split('T')[0]}">
                    <div class="flex gap-1">
                        <button onclick="adminApproveBloodRequestGlobal(${r.id})" class="text-emerald-600 hover:text-emerald-800 transition p-1 text-xs font-bold" title="موافقة"><i class="fa-solid fa-check"></i> قبول</button>
                        <button onclick="adminRejectBloodRequestGlobal(${r.id})" class="text-red-500 hover:text-red-700 transition p-1 text-xs font-bold" title="رفض"><i class="fa-solid fa-xmark"></i> رفض</button>
                    </div>
                </div>` : '<span class="text-slate-400 text-xs">تمت المعالجة</span>'}
            </td>
        </tr>`;
    }).join('');
}

function adminApproveHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    const hospital = approveHospital(id);
    if (hospital) {
        showToast(`تمت موافقة المستشفى: ${hospital.name}`);
        renderAdminPendingTable(); renderAdminApprovedTable();
        const sp = document.getElementById('statPending'), sa = document.getElementById('statApproved');
        if (sp) sp.textContent = getPendingHospitals().length;
        if (sa) sa.textContent = getHospitals().length;
    }
}
function adminRejectHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    if (confirm('هل أنت متأكد من رفض هذا الطلب؟')) {
        rejectHospital(id); showToast('تم رفض الطلب'); renderAdminPendingTable();
        const sp = document.getElementById('statPending'); if (sp) sp.textContent = getPendingHospitals().length;
    }
}
function adminDeleteApprovedHospital(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    if (confirm('هل أنت متأكد من حذف هذه المنشأة؟')) {
        let hospitals = getHospitals();
        hospitals = hospitals.filter(h => h.id !== id);
        setData(DATA_KEYS.hospitals, hospitals);
        showToast('تم الحذف بنجاح'); renderAdminApprovedTable();
        const sa = document.getElementById('statApproved'); if (sa) sa.textContent = getHospitals().length;
    }
}

// ===== Admin: Approve/Reject Donors =====
function adminApproveDonor(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    const donors = getDonors();
    const d = donors.find(x => x.id === id);
    if (d) {
        d.adminStatus = 'approved';
        setData(DATA_KEYS.donors, donors);
        showToast(`تمت الموافقة على المتبرع: ${d.fullName}`);
        renderAdminDonorsTable();
        const sd = document.getElementById('statDonors'); if (sd) sd.textContent = getDonors().length;
    }
}
function adminRejectDonor(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    if (!confirm('هل أنت متأكد من رفض هذا المتبرع؟')) return;
    let donors = getDonors();
    donors = donors.filter(d => d.id !== id);
    setData(DATA_KEYS.donors, donors);
    showToast('تم رفض المتبرع وحذفه');
    renderAdminDonorsTable();
    const sd = document.getElementById('statDonors'); if (sd) sd.textContent = getDonors().length;
}

// ===== Admin: Approve/Reject Patients =====
function adminApprovePatientGlobal(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    updatePatientStatus(id, 'approved');
    logActivity('patient_approved', `تمت الموافقة على طلب مريض`, 'fa-check-circle', 'bg-emerald-500');
    showToast('تمت الموافقة على طلب المريض');
    renderAdminPatientsTable();
}
function adminRejectPatientGlobal(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    updatePatientStatus(id, 'rejected');
    showToast('تم رفض طلب المريض');
    renderAdminPatientsTable();
}

// ===== Admin: Approve/Reject Blood Requests =====
function adminApproveBloodRequestGlobal(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    const dateInput = document.getElementById(`adminReqDate_${id}`);
    const appointmentDate = dateInput ? dateInput.value : '';
    if (!appointmentDate) { showToast('يرجى تحديد موعد التبرع أولاً', 'error'); return; }
    updateBloodRequestStatus(id, 'approved', appointmentDate);
    logActivity('blood_approved', `تمت الموافقة على طلب دم وتحديد موعد`, 'fa-calendar-check', 'bg-emerald-500');
    showToast('تمت الموافقة وتحديد الموعد بنجاح');
    renderAdminBloodRequestsTable();
}
function adminRejectBloodRequestGlobal(id) {
    if (!isAdminLoggedIn()) { showToast('عذراً، هذه الصلاحية للأدمن فقط', 'error'); return; }
    updateBloodRequestStatus(id, 'rejected');
    showToast('تم رفض طلب الدم');
    renderAdminBloodRequestsTable();
}

// ===== Admin: Activity Feed =====
function renderAdminActivityFeed() {
    const container = document.getElementById('adminActivityFeed');
    if (!container) return;
    const log = getActivityLog();
    const badge = document.getElementById('activityBadge');
    if (badge) {
        badge.textContent = log.length;
        badge.classList.toggle('hidden', log.length === 0);
    }
    if (log.length === 0) {
        container.innerHTML = '<p class="text-slate-500 text-center py-8 text-sm">لا توجد أنشطة مسجلة بعد. ستظهر هنا كل التحديثات فور حدوثها.</p>';
        return;
    }
    container.innerHTML = log.slice(0, 30).map(a => `
        <div class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-white transition">
            <div class="w-9 h-9 ${a.colorClass || 'bg-slate-500'} rounded-full flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                <i class="fa-solid ${a.icon || 'fa-bell'} text-xs"></i>
            </div>
            <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 text-sm leading-snug">${a.description}</p>
                <p class="text-xs text-slate-400 mt-0.5"><i class="fa-regular fa-clock ml-1"></i>${a.date || ''} ${a.time || ''}</p>
            </div>
        </div>`).join('');
}

// ===== Hospital Dashboard Rendering =====
function renderHospitalDashboard() {
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') return;
    const hospitalId = auth.user.id;
    renderHospitalInventory(hospitalId);
    renderHospitalEmergencyRequests(hospitalId);
    renderHospitalBloodRequests(hospitalId);
    renderHospitalDonors(hospitalId);
    renderHospitalWaitingList(hospitalId);
    renderHospitalWaitingArchive(hospitalId);
    renderHospitalNotifications(hospitalId);
    renderHospitalPatients(hospitalId);
    renderHospitalPatientsArchive(hospitalId);
}

function renderHospitalInventory(hospitalId) {
    const container = document.getElementById('inventoryGrid');
    if (!container) return;
    const inv = getHospitalInventory(hospitalId);
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    container.innerHTML = bloodTypes.map(bt => `
        <div class="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
            <div class="text-red-600 font-black text-2xl mb-2">${bt}</div>
            <input type="number" min="0" value="${inv[bt]}" data-bt="${bt}"
                onchange="updateHospitalInventory(${hospitalId}, '${bt}', this.value)"
                class="w-full text-center font-bold text-slate-700 bg-slate-50 rounded-xl py-2 outline-none border border-slate-200 focus:border-red-500">
            <p class="text-xs text-slate-400 mt-1">وحدة (كيس)</p>
        </div>`).join('');
}

function renderHospitalEmergencyRequests(hospitalId) {
    const tbody = document.getElementById('emergencyRequestsBody');
    if (!tbody) return;
    const reqs = getEmergencyRequests().filter(r => r.hospitalId === hospitalId);
    if (reqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-500">لا توجد طلبات استغاثة حالياً.</td></tr>`;
        return;
    }
    tbody.innerHTML = reqs.map(r => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-red-600">${r.bloodType}</td>
            <td class="p-4">${r.quantity} وحدات</td>
            <td class="p-4"><span class="${r.urgency === 'urgent' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'} px-3 py-1 rounded-full text-xs font-bold">${r.urgency === 'urgent' ? 'عاجل' : 'عادي'}</span></td>
            <td class="p-4 text-slate-500 text-sm">${r.date}</td>
            <td class="p-4 text-center">
                <button onclick="deleteEmergencyRequest(${r.id})" class="text-red-600 hover:text-red-800 mx-1 transition p-1" title="حذف"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`).join('');
}

function deleteEmergencyRequest(id) {
    if (!confirm('هل أنت متأكد من حذف طلب الاستغاثة هذا؟')) return;
    let reqs = getEmergencyRequests();
    reqs = reqs.filter(r => r.id !== id);
    setData(DATA_KEYS.emergencyRequests, reqs);
    showToast('تم حذف طلب الاستغاثة بنجاح');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalEmergencyRequests(auth.user.id);
}

function renderHospitalBloodRequests(hospitalId) {
    const container = document.getElementById('bloodRequestsBody');
    const badge = document.getElementById('bloodReqBadge');
    if (!container) return;
    const allReqs = getHospitalBloodRequests(hospitalId);
    const pendingReqs = allReqs.filter(r => r.status === 'pending');
    if (badge) {
        badge.textContent = pendingReqs.length;
        badge.classList.toggle('hidden', pendingReqs.length === 0);
    }
    if (pendingReqs.length === 0) {
        container.innerHTML = `<p class="text-slate-400 text-sm text-center py-4">لا توجد طلبات دم قيد الانتظار.</p>`;
    } else {
        container.innerHTML = pendingReqs.map(r => `
        <div class="border border-slate-100 rounded-2xl p-3 bg-slate-50 hover:bg-white transition">
            <div class="flex justify-between items-start mb-2">
                <p class="font-bold text-slate-800 text-sm">${r.requesterName || '-'}</p>
                <span class="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-bold">${r.bloodType}</span>
            </div>
            <p class="text-xs text-slate-500 mb-1"><i class="fa-solid fa-phone ml-1 text-emerald-500"></i>${r.requesterPhone || '-'} &nbsp;|&nbsp; ${r.quantity || '-'} وحدات</p>
            <p class="text-xs text-slate-400 mb-2">${r.requesterAddress || r.currentHospital || ''}</p>
            <input type="date" id="apptDate_${r.id}" class="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 outline-none focus:border-emerald-500 mb-2" min="${new Date().toISOString().split('T')[0]}">
            <div class="flex gap-2">
                <button onclick="approveBloodRequest(${r.id})" class="flex-1 bg-emerald-500 text-white rounded-xl py-1.5 text-xs font-bold hover:bg-emerald-600 transition"><i class="fa-solid fa-check ml-1"></i>قبول</button>
                <button onclick="rejectBloodRequest(${r.id})" class="flex-1 bg-red-100 text-red-600 rounded-xl py-1.5 text-xs font-bold hover:bg-red-200 transition"><i class="fa-solid fa-xmark ml-1"></i>رفض</button>
            </div>
        </div>`).join('');
    }
    renderHospitalBloodRequestsArchive(hospitalId);
}

function renderHospitalBloodRequestsArchive(hospitalId) {
    const container = document.getElementById('bloodRequestsArchiveBody');
    if (!container) return;
    const archived = getHospitalBloodRequests(hospitalId).filter(r => r.status === 'approved' || r.status === 'rejected');
    if (archived.length === 0) {
        container.innerHTML = `<p class="text-slate-400 text-xs text-center py-2">لا توجد طلبات في الأرشيف بعد.</p>`;
        return;
    }
    const statusColor = { approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
    const statusText = { approved: 'موافق ✓', rejected: 'مرفوض' };
    container.innerHTML = archived.map(r => {
        const appt = r.appointmentDate ? `<span class="text-emerald-600"><i class="fa-solid fa-calendar-check ml-1"></i>${r.appointmentDate}</span>` : '';
        return `
        <div class="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 border border-slate-100">
            <div>
                <p class="text-xs font-bold text-slate-800">${r.requesterName || '-'}</p>
                <p class="text-[10px] text-slate-400">${r.bloodType} • ${r.quantity || '-'} وحدات ${appt}</p>
            </div>
            <span class="${statusColor[r.status] || 'bg-slate-100 text-slate-500'} px-2 py-0.5 rounded-full text-[10px] font-bold">${statusText[r.status] || r.status}</span>
        </div>`;
    }).join('');
}

function approveBloodRequest(id) {
    const dateInput = document.getElementById(`apptDate_${id}`);
    const appointmentDate = dateInput ? dateInput.value : '';
    if (!appointmentDate) {
        showToast('يرجى تحديد موعد التبرع أولاً', 'error');
        return;
    }
    updateBloodRequestStatus(id, 'approved', appointmentDate);
    showToast('تمت الموافقة على طلب الدم وتم تحديد الموعد، وتم تحديث المخزون تلقائياً');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') {
        renderHospitalBloodRequests(auth.user.id);
        renderHospitalDonors(auth.user.id);
        renderHospitalInventory(auth.user.id);
    }
}
function rejectBloodRequest(id) {
    updateBloodRequestStatus(id, 'rejected');
    showToast('تم رفض طلب الدم');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalBloodRequests(auth.user.id);
}
function deleteBloodRequest(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
    let reqs = getBloodRequests();
    reqs = reqs.filter(r => r.id !== id);
    setData(DATA_KEYS.bloodRequests, reqs);
    showToast('تم حذف الطلب بنجاح');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalBloodRequests(auth.user.id);
}

function renderHospitalDonors(hospitalId) {
    const tbody = document.getElementById('hospitalDonorsBody');
    if (!tbody) return;
    // Show donors registered to this hospital + donors with approved blood requests from this hospital
    const registeredDonors = getDonors().filter(d => String(d.hospitalId) === String(hospitalId));
    const approvedRequests = getBloodRequests().filter(r => String(r.hospitalId) === String(hospitalId) && r.status === 'approved');

    const allDonorIds = new Set(registeredDonors.map(d => d.id));
    const approvedDonorsFromRequests = approvedRequests.map(r => ({
        id: r.requesterId || r.id,
        fullName: r.requesterName,
        bloodType: r.bloodType,
        phone: r.requesterPhone || '-',
        city: r.requesterAddress || '-',
        appointmentDate: r.appointmentDate,
        fromRequest: true
    })).filter(d => !allDonorIds.has(d.id));

    const allDonors = [...registeredDonors.map(d => ({ ...d, appointmentDate: approvedRequests.find(r => String(r.requesterId) === String(d.id))?.appointmentDate })), ...approvedDonorsFromRequests];

    if (allDonors.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-500">لا يوجد متبرعون مسجلون حالياً.</td></tr>`;
        return;
    }
    const today = new Date().toLocaleDateString('ar-EG');
    tbody.innerHTML = allDonors.map(d => {
        const isNew = d.createdAt === today;
        const apptBadge = d.appointmentDate ? `<span class="mr-1 inline-block bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold"><i class="fa-solid fa-calendar ml-1"></i>${d.appointmentDate}</span>` : '';
        return `
        <tr class="hover:bg-slate-50 transition ${isNew ? 'bg-emerald-50/50' : ''}">
            <td class="p-4 font-bold text-slate-800">
                ${d.fullName}
                ${isNew ? '<span class="mr-2 inline-block bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">جديد</span>' : ''}
                ${d.fromRequest ? '<span class="mr-1 inline-block bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-full font-bold">معتمد</span>' : ''}
            </td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${d.bloodType}</span></td>
            <td class="p-4 text-slate-600">${d.phone}</td>
            <td class="p-4 text-slate-600">${d.city || d.governorate || '-'}</td>
            <td class="p-4">${apptBadge}</td>
            <td class="p-4 text-center">
                ${!d.fromRequest ? `<button onclick="deleteDonor(${d.id})" class="text-red-600 hover:text-red-800 mx-1 transition p-1" title="حذف"><i class="fa-solid fa-trash"></i></button>` : ''}
            </td>
        </tr>`;
    }).join('');
}

function deleteDonor(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المتبرع؟')) return;
    let donors = getDonors();
    donors = donors.filter(d => d.id !== id);
    setData(DATA_KEYS.donors, donors);
    showToast('تم حذف المتبرع بنجاح');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalDonors(auth.user.id);
}

function renderHospitalNotifications(hospitalId) {
    const container = document.getElementById('hospitalNotifications');
    const badge = document.getElementById('notifBadge');
    const donors = getDonors().filter(d => String(d.hospitalId) === String(hospitalId));
    const patients = getPatientsByHospital(hospitalId);
    const today = new Date().toLocaleDateString('ar-EG');
    const newDonors = donors.filter(d => d.createdAt === today);
    const newPatients = patients.filter(p => p.date === today);
    const totalNew = newDonors.length + newPatients.length;

    if (badge) {
        badge.textContent = totalNew;
        badge.classList.toggle('hidden', totalNew === 0);
    }
    if (!container) return;
    if (totalNew === 0) {
        container.innerHTML = `<p class="text-slate-500 text-center py-4 text-sm">لا يوجد تسجيلات جديدة اليوم.</p>`;
        return;
    }
    const donorItems = newDonors.map(d => `
        <div class="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
            <div class="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0"><i class="fa-solid fa-user-plus"></i></div>
            <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 text-sm truncate">${d.fullName}</p>
                <p class="text-xs text-slate-500">متبرع جديد • فصيلة ${d.bloodType}</p>
            </div>
            <span class="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0">جديد</span>
        </div>`).join('');
    const patientItems = newPatients.map(p => `
        <div class="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <div class="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0"><i class="fa-solid fa-bed-pulse"></i></div>
            <div class="flex-1 min-w-0">
                <p class="font-bold text-slate-800 text-sm truncate">${p.fullName}</p>
                <p class="text-xs text-slate-500">مريض جديد • فصيلة ${p.bloodType}</p>
            </div>
            <span class="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0">جديد</span>
        </div>`).join('');
    container.innerHTML = donorItems + patientItems;
}

function renderHospitalWaitingList(hospitalId) {
    const tbody = document.getElementById('hospitalWaitingBody');
    if (!tbody) return;
    const list = getWaitingList().filter(p => String(p.hospitalId) === String(hospitalId) && p.status !== 'archived');
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-500">لا يوجد مرضى في قائمة الانتظار.</td></tr>`;
        return;
    }
    tbody.innerHTML = list.map((p, idx) => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-400">${idx + 1}</td>
            <td class="p-4 font-bold text-slate-800">${p.name}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${p.bloodType}</span></td>
            <td class="p-4 text-slate-600">${p.quantity} وحدات</td>
            <td class="p-4 text-slate-500 text-sm">${p.date}</td>
            <td class="p-4 text-center">
                <button onclick="archiveWaitingPatient(${p.id})" class="text-emerald-600 hover:text-emerald-800 mx-1 transition p-1" title="نقل للأرشيف"><i class="fa-solid fa-box-archive"></i></button>
                <button onclick="deleteWaitingPatient(${p.id})" class="text-red-600 hover:text-red-800 mx-1 transition p-1" title="حذف"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`).join('');
}

function archiveWaitingPatient(id) {
    const list = getWaitingList();
    const p = list.find(x => x.id === id);
    if (p) {
        p.status = 'archived';
        setData(DATA_KEYS.waitingList, list);
        showToast('تم نقل المريض للأرشيف بنجاح');
        const auth = getAuth();
        if (auth && auth.role === 'hospital') {
            renderHospitalWaitingList(auth.user.id);
            renderHospitalWaitingArchive(auth.user.id);
        }
    }
}

function renderHospitalWaitingArchive(hospitalId) {
    const tbody = document.getElementById('hospitalWaitingArchiveBody');
    if (!tbody) return;
    const list = getWaitingList().filter(p => String(p.hospitalId) === String(hospitalId) && p.status === 'archived');
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-500">لا يوجد مرضى في الأرشيف بعد.</td></tr>`;
        return;
    }
    tbody.innerHTML = list.map((p, idx) => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-2 font-bold text-slate-800 text-sm">${p.name}</td>
            <td class="p-2"><span class="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-bold">${p.bloodType}</span></td>
            <td class="p-2 text-slate-400 text-xs">${p.date}</td>
        </tr>`).join('');
}

function deleteWaitingPatient(id) {
    if (!confirm('هل أنت متأكد من حذف هذا المريض من قائمة الانتظار؟')) return;
    let list = getWaitingList();
    list = list.filter(p => p.id !== id);
    setData(DATA_KEYS.waitingList, list);
    showToast('تم حذف المريض من قائمة الانتظار');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalWaitingList(auth.user.id);
}

// ===== Patient Records in Hospital Dashboard =====
function renderHospitalPatients(hospitalId) {
    const tbody = document.getElementById('hospitalPatientsBody');
    if (!tbody) return;
    const patients = getPatientsByHospital(hospitalId);
    const badge = document.getElementById('patientsBadge');
    const pending = patients.filter(p => p.status === 'pending');
    if (badge) {
        badge.textContent = pending.length;
        badge.classList.toggle('hidden', pending.length === 0);
    }
    if (patients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-slate-500">لا يوجد مرضى مسجلون من صفحة الطلبات.</td></tr>`;
        return;
    }
    tbody.innerHTML = patients.map((p, idx) => {
        const statusMap = { pending: 'قيد الانتظار', approved: 'تمت الموافقة', rejected: 'مرفوض' };
        const statusColor = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
        return `<tr class="hover:bg-slate-50 transition">
            <td class="p-3 font-bold text-slate-400 text-sm">${idx + 1}</td>
            <td class="p-3 font-bold text-slate-800 text-sm">${p.fullName}</td>
            <td class="p-3"><span class="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-bold">${p.bloodType}</span></td>
            <td class="p-3 text-slate-600 text-sm">${p.phone || '-'}</td>
            <td class="p-3 text-slate-600 text-sm">${p.quantity || '-'} وحدات</td>
            <td class="p-3"><span class="${statusColor[p.status] || 'bg-slate-100 text-slate-600'} px-2 py-0.5 rounded-full text-xs font-bold">${statusMap[p.status] || p.status}</span></td>
            <td class="p-3 text-center">
                <button onclick="showPatientDetails(${p.id})" class="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition flex items-center gap-1 mx-auto mb-1">
                    <i class="fa-solid fa-eye"></i>عرض المزيد
                </button>
                ${p.status === 'pending' ? `
                <div class="mt-1 space-y-1">
                    <input type="date" id="patApptDate_${p.id}" class="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-emerald-500" min="${new Date().toISOString().split('T')[0]}">
                    <div class="flex gap-1 justify-center">
                        <button onclick="approvePatient(${p.id})" class="flex-1 bg-emerald-500 text-white py-1 rounded-lg text-xs font-bold hover:bg-emerald-600 transition"><i class="fa-solid fa-check ml-1"></i>قبول</button>
                        <button onclick="rejectPatient(${p.id})" class="flex-1 bg-red-100 text-red-600 py-1 rounded-lg text-xs font-bold hover:bg-red-200 transition"><i class="fa-solid fa-xmark ml-1"></i>رفض</button>
                    </div>
                </div>` : (p.appointmentDate ? `<p class="text-[10px] text-emerald-600 font-bold mt-1"><i class="fa-solid fa-calendar-check ml-1"></i>${p.appointmentDate}</p>` : '')}
            </td>
        </tr>`;
    }).join('');
}

function approvePatient(id) {
    const dateInput = document.getElementById(`patApptDate_${id}`);
    const appointmentDate = dateInput ? dateInput.value : '';
    if (!appointmentDate) {
        showToast('يرجى تحديد موعد للمريض أولاً', 'error');
        return;
    }
    updatePatientStatus(id, 'approved', appointmentDate);
    showToast('تمت الموافقة على طلب المريض وتحديد الموعد بنجاح');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') {
        renderHospitalPatients(auth.user.id);
        renderHospitalPatientsArchive(auth.user.id);
    }
}
function rejectPatient(id) {
    updatePatientStatus(id, 'rejected');
    showToast('تم رفض طلب المريض');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') {
        renderHospitalPatients(auth.user.id);
        renderHospitalPatientsArchive(auth.user.id);
    }
}
function renderHospitalPatientsArchive(hospitalId) {
    const tbody = document.getElementById('hospitalPatientsArchiveBody');
    if (!tbody) return;
    const patients = getPatientsByHospital(hospitalId).filter(p => p.status === 'approved' || p.status === 'rejected');
    if (patients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-500">لا توجد طلبات في الأرشيف بعد.</td></tr>`;
        return;
    }
    const statusColor = { approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
    const statusText = { approved: 'تمت الموافقة ✓', rejected: 'مرفوض' };
    tbody.innerHTML = patients.map(p => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-4 font-bold text-slate-800">${p.fullName}</td>
            <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${p.bloodType}</span></td>
            <td class="p-4 text-slate-600">${p.phone || '-'}</td>
            <td class="p-4 text-slate-600">${p.quantity || '-'} وحدات</td>
            <td class="p-4"><span class="${statusColor[p.status]} px-3 py-1 rounded-full text-xs font-bold">${statusText[p.status]}</span></td>
        </tr>`).join('');
}
// ===== Admin Archive =====
function renderAdminArchive() {
    const reqsTbody = document.getElementById('adminArchiveReqsBody');
    if (reqsTbody) {
        const approvedReqs = getBloodRequests().filter(r => r.status === 'approved');
        const hospitals = getHospitals();
        if (approvedReqs.length === 0) {
            reqsTbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-500">لا توجد طلبات دم معتمدة بعد.</td></tr>`;
        } else {
            reqsTbody.innerHTML = approvedReqs.map((r, i) => {
                const h = hospitals.find(ho => String(ho.id) === String(r.hospitalId));
                return `<tr class="hover:bg-slate-50 transition">
                    <td class="p-4 font-bold text-slate-400">${i+1}</td>
                    <td class="p-4 font-bold text-slate-800">${r.requesterName || '-'}</td>
                    <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${r.bloodType}</span></td>
                    <td class="p-4 text-slate-600 font-bold">${h ? h.name : '-'}</td>
                    <td class="p-4 text-emerald-600 font-bold text-sm"><i class="fa-solid fa-calendar-check ml-1"></i>${r.appointmentDate || '-'}</td>
                    <td class="p-4 text-slate-400 text-sm">${r.approvedAt || r.date || '-'}</td>
                </tr>`;
            }).join('');
        }
    }
    const patsTbody = document.getElementById('adminArchivePatientsBody');
    if (patsTbody) {
        const approvedPats = getPatients().filter(p => p.status === 'approved');
        if (approvedPats.length === 0) {
            patsTbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-500">لا توجد طلبات مرضى معتمدة بعد.</td></tr>`;
        } else {
            patsTbody.innerHTML = approvedPats.map((p, i) => `
                <tr class="hover:bg-slate-50 transition">
                    <td class="p-4 font-bold text-slate-400">${i+1}</td>
                    <td class="p-4 font-bold text-slate-800">${p.fullName}</td>
                    <td class="p-4"><span class="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm font-bold">${p.bloodType}</span></td>
                    <td class="p-4 text-slate-600">${p.targetHospitalName || '-'}</td>
                    <td class="p-4 text-slate-400 text-sm">${p.date || '-'}</td>
                </tr>`).join('');
        }
    }
}

function showPatientDetails(patientId) {
    const patients = getPatients();
    const p = patients.find(pt => pt.id === patientId);
    if (!p) return;

    const imgTag = (base64, label) => base64
        ? `<div class="text-center"><p class="text-xs font-bold text-slate-500 mb-1">${label}</p><img src="${base64}" class="max-h-40 rounded-xl border border-slate-200 mx-auto object-contain" alt="${label}"></div>`
        : `<div class="text-center p-4 bg-slate-50 rounded-xl border border-dashed border-slate-300"><i class="fa-solid fa-image text-slate-300 text-3xl"></i><p class="text-xs text-slate-400 mt-1">${label} - غير مرفق</p></div>`;

    const overlay = document.createElement('div');
    overlay.id = 'patientDetailsOverlay';
    overlay.className = 'fixed inset-0 bg-slate-900 bg-opacity-70 flex justify-center items-start z-[200] overflow-y-auto py-8 px-4';
    overlay.innerHTML = `
        <div class="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-2xl font-bold text-slate-800"><i class="fa-solid fa-file-medical text-blue-600 ml-2"></i>بيانات المريض</h3>
                <button onclick="document.getElementById('patientDetailsOverlay').remove()" class="w-9 h-9 bg-slate-100 hover:bg-red-100 hover:text-red-600 rounded-full flex items-center justify-center transition"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="grid md:grid-cols-2 gap-4 mb-6">
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">الاسم الرباعي</p><p class="font-bold text-slate-800">${p.fullName}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">الرقم القومي</p><p class="font-bold text-slate-800 font-mono">${p.nationalId || '-'}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">فصيلة الدم</p><p class="font-bold text-red-600 text-lg">${p.bloodType}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">الكمية المطلوبة</p><p class="font-bold text-slate-800">${p.quantity || '-'} وحدات</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">رقم الهاتف</p><p class="font-bold text-slate-800"><i class="fa-solid fa-phone text-emerald-500 ml-1 text-xs"></i>${p.phone || '-'}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">البريد الإلكتروني</p><p class="font-bold text-slate-800 text-sm">${p.requesterEmail || '-'}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">المستشفى الحالي</p><p class="font-bold text-slate-800">${p.currentHospital || '-'}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl"><p class="text-xs text-slate-500 font-bold mb-1">تاريخ الطلب</p><p class="font-bold text-slate-800">${p.date || '-'}</p></div>
                <div class="p-4 bg-slate-50 rounded-2xl md:col-span-2"><p class="text-xs text-slate-500 font-bold mb-1">وصف الحالة الطبية</p><p class="text-slate-700 leading-relaxed">${p.medicalCondition || '-'}</p></div>
            </div>
            <h4 class="font-bold text-slate-700 mb-3"><i class="fa-solid fa-paperclip ml-2 text-slate-400"></i>المستندات المرفقة</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                ${imgTag(p.idCardFrontBase64, 'البطاقة - الوجه الأمامي')}
                ${imgTag(p.idCardBackBase64, 'البطاقة - الوجه الخلفي')}
                ${imgTag(p.medicalReportBase64, 'التقرير الطبي / الإشاعة')}
            </div>
        </div>`;
    document.body.appendChild(overlay);
}

function handleAddEmergencyRequest(event) {
    event.preventDefault();
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') { showToast('يجب تسجيل الدخول كمستشفى', 'error'); return; }
    const bloodType = document.getElementById('reqBloodType').value;
    const quantity = document.getElementById('reqQuantity').value;
    const urgency = document.getElementById('reqUrgency').value;
    addEmergencyRequest({ hospitalId: auth.user.id, bloodType, quantity, urgency });
    showToast('تم رفع طلب الاستغاثة بنجاح!');
    event.target.reset();
    renderHospitalEmergencyRequests(auth.user.id);
}

function handleAddWaitingPatient(event) {
    event.preventDefault();
    const auth = getAuth();
    if (!auth || auth.role !== 'hospital') { showToast('يجب تسجيل الدخول كمستشفى', 'error'); return; }
    const name = document.getElementById('waitName').value;
    const bloodType = document.getElementById('waitBlood').value;
    const quantity = document.getElementById('waitQuantity').value;
    addToWaitingList({ hospitalId: auth.user.id, name, bloodType, quantity });
    showToast('تم إضافة المريض لقائمة الانتظار');
    event.target.reset();
    renderHospitalWaitingList(auth.user.id);
}

// ===== Legacy Dashboard Table =====
function renderDashboardTable() {
    const tableBody = document.getElementById('dashboardTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';
    const hospitals = getHospitals();
    const admin = isAdminLoggedIn();
    if (hospitals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="${admin ? 6 : 5}" class="p-8 text-center text-slate-500">لا توجد منشآت.</td></tr>`;
        return;
    }
    hospitals.forEach((h, index) => {
        tableBody.insertAdjacentHTML('beforeend', `
            <tr class="hover:bg-slate-50 transition">
                <td class="p-4 font-bold text-slate-400">${index + 1}</td>
                <td class="p-4 font-bold text-slate-800">${h.name}</td>
                <td class="p-4"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-mono border border-slate-200">${h.license}</span></td>
                <td class="p-4 text-slate-600">${h.contactPerson}</td>
                <td class="p-4 text-slate-500 text-sm">${h.date}</td>
                ${admin ? `<td class="p-4 text-center"><button onclick="adminDeleteApprovedHospital(${h.id})" class="text-red-500 hover:text-red-700 mx-2 transition p-2"><i class="fa-solid fa-trash"></i></button></td>` : ''}
            </tr>`);
    });
}

// ===== Hospital Questionnaires (استمارات التبرع) =====
function renderHospitalQuestionnaires(hospitalId) {
    const container = document.getElementById('hospitalQuestionnairesBody');
    if (!container) return;
    const qs = getHospitalQuestionnaires(hospitalId);
    const badge = document.getElementById('questionnaireBadge');
    const pending = qs.filter(q => q.status === 'pending');
    if (badge) {
        badge.textContent = pending.length;
        badge.classList.toggle('hidden', pending.length === 0);
    }
    if (qs.length === 0) {
        container.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-500">لا توجد استمارات تبرع واردة بعد.</td></tr>`;
        return;
    }
    const stMap = { pending: 'قيد المراجعة', approved: 'مقبول ✓', rejected: 'مرفوض' };
    const stColor = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
    container.innerHTML = [...qs].reverse().map(q => `
        <tr class="hover:bg-slate-50 transition">
            <td class="p-3 font-bold text-slate-800">${q.donorName}</td>
            <td class="p-3"><span class="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-sm font-bold">${q.donorBloodType}</span></td>
            <td class="p-3 text-slate-600 text-sm">${q.donorPhone}</td>
            <td class="p-3 text-slate-400 text-xs">${q.date}</td>
            <td class="p-3"><span class="${stColor[q.status] || 'bg-slate-100 text-slate-600'} px-2 py-0.5 rounded-full text-xs font-bold">${stMap[q.status] || q.status}</span>${q.appointmentDate ? `<p class="text-[10px] text-emerald-600 font-bold mt-1"><i class="fa-solid fa-calendar-check ml-1"></i>${q.appointmentDate}</p>` : ''}</td>
            <td class="p-3 text-center">
                <button onclick="viewQuestionnaire(${q.id})" class="bg-blue-600 text-white px-2 py-1 rounded-lg text-xs font-bold hover:bg-blue-700 transition ml-1 mb-1"><i class="fa-solid fa-eye ml-1"></i>عرض</button>
                ${q.status === 'pending' ? `
                <div class="mt-1">
                    <input type="date" id="qApptDate_${q.id}" class="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-emerald-500 mb-1" min="${new Date().toISOString().split('T')[0]}" placeholder="حدد الموعد">
                    <div class="flex gap-1 justify-center">
                        <button onclick="approveQuestionnaire(${q.id})" class="bg-emerald-500 text-white px-2 py-1 rounded-lg text-xs font-bold hover:bg-emerald-600 transition flex items-center gap-1"><i class="fa-solid fa-check"></i>قبول</button>
                        <button onclick="rejectQuestionnaire(${q.id})" class="bg-red-100 text-red-600 px-2 py-1 rounded-lg text-xs font-bold hover:bg-red-200 transition flex items-center gap-1"><i class="fa-solid fa-xmark"></i>رفض</button>
                    </div>
                </div>
                ` : ''}
            </td>
        </tr>`).join('');
}

function approveQuestionnaire(id) {
    const dateInput = document.getElementById(`qApptDate_${id}`);
    const appointmentDate = dateInput ? dateInput.value : '';
    if (!appointmentDate) {
        showToast('يرجى تحديد موعد التبرع أولاً', 'error');
        return;
    }
    updateQuestionnaireStatus(id, 'approved', appointmentDate);
    showToast('تم قبول استمارة التبرع وتحديد الموعد بنجاح');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalQuestionnaires(auth.user.id);
}

function rejectQuestionnaire(id) {
    updateQuestionnaireStatus(id, 'rejected');
    showToast('تم رفض الاستمارة');
    const auth = getAuth();
    if (auth && auth.role === 'hospital') renderHospitalQuestionnaires(auth.user.id);
}

function viewQuestionnaire(id) {
    const qs = getDonorQuestionnaires();
    const q = qs.find(x => x.id === id);
    if (!q) return;
    const a = q.answers || {};
    const overlay = document.createElement('div');
    overlay.id = 'qViewOverlay';
    overlay.className = 'fixed inset-0 bg-slate-900/70 flex justify-center items-start z-[200] overflow-y-auto py-8 px-4';
    const stMap = { pending: 'قيد المراجعة', approved: 'مقبول ✓', rejected: 'مرفوض' };
    const stColor = { pending: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-red-100 text-red-700' };
    overlay.innerHTML = `
        <div class="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h3 class="text-xl font-bold"><i class="fa-solid fa-clipboard-list text-blue-600 ml-2"></i>استمارة تبرع طبية</h3>
                    <span class="${stColor[q.status] || 'bg-slate-100 text-slate-600'} px-3 py-1 rounded-full text-xs font-bold mt-2 inline-block">${stMap[q.status] || q.status}</span>
                </div>
                <button onclick="document.getElementById('qViewOverlay').remove()" class="w-9 h-9 bg-slate-100 hover:bg-red-100 hover:text-red-600 rounded-full flex items-center justify-center transition text-lg"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="grid md:grid-cols-2 gap-3 mb-5">
                <div class="bg-slate-50 p-3 rounded-xl"><p class="text-xs text-slate-400 font-bold mb-1">اسم المتبرع</p><p class="font-bold text-slate-800">${q.donorName}</p></div>
                <div class="bg-red-50 p-3 rounded-xl"><p class="text-xs text-slate-400 font-bold mb-1">فصيلة الدم</p><p class="font-black text-red-600 text-xl">${q.donorBloodType}</p></div>
                <div class="bg-slate-50 p-3 rounded-xl"><p class="text-xs text-slate-400 font-bold mb-1">الهاتف</p><p class="font-bold">${q.donorPhone}</p></div>
                <div class="bg-slate-50 p-3 rounded-xl"><p class="text-xs text-slate-400 font-bold mb-1">المدينة</p><p class="font-bold">${q.donorCity || '-'}</p></div>
                <div class="bg-blue-50 p-3 rounded-xl md:col-span-2"><p class="text-xs text-slate-400 font-bold mb-1">المستشفى المختارة</p><p class="font-bold text-blue-700">${q.hospitalName || '-'}</p></div>
            </div>
            <h4 class="font-bold text-slate-700 mb-3 border-b pb-2 flex items-center gap-2"><i class="fa-solid fa-stethoscope text-red-500"></i> إجابات الفحص الطبي</h4>
            <div class="space-y-2 text-sm">
                ${[
                    ['١. هل يشعر بصحة جيدة اليوم؟', a.q1_healthy],
                    ['٢. وزنه أكثر من 50 كجم؟', a.q2_weight],
                    ['٣. تبرع في آخر 3 أشهر؟', a.q3_donatedRecently],
                    ['٤. أمراض مزمنة؟', a.q4_chronicDiseases + (a.q4_details ? ' (' + a.q4_details + ')' : '')],
                    ['٥. يتناول أدوية حالياً؟', a.q5_medications + (a.q5_details ? ' (' + a.q5_details + ')' : '')],
                    ['٦. عملية جراحية في آخر 6 أشهر؟', a.q6_surgery],
                    ['٧. التهاب كبد أو إيدز؟', a.q7_hepatitisAids],
                    ['٨. حامل أو ترضع؟ (للإناث)', a.q8_pregnantBreastfeeding],
                    ['٩. وشم أو ثقب في آخر 6 أشهر؟', a.q9_tattoo],
                ].map(([label, val]) => {
                    const isYes = (val || '').includes('نعم');
                    return `<div class="flex justify-between items-center p-2.5 rounded-xl ${isYes ? 'bg-red-50' : 'bg-emerald-50'}">
                        <span class="text-slate-700 font-bold text-xs">${label}</span>
                        <span class="${isYes ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'} px-3 py-0.5 rounded-full font-bold text-xs">${val || '-'}</span>
                    </div>`;
                }).join('')}
                ${a.q10_notes ? `<div class="p-3 bg-amber-50 border border-amber-200 rounded-xl"><p class="text-xs text-slate-500 font-bold mb-1">ملاحظات المتبرع</p><p class="text-slate-700 text-sm">${a.q10_notes}</p></div>` : ''}
            </div>
            ${q.status === 'pending' ? `
            <div class="mt-6 space-y-3">
                <div class="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                    <label class="block text-sm font-bold mb-2 text-blue-800"><i class="fa-solid fa-calendar-check ml-2"></i>حدد موعد التبرع <span class="text-red-500">*</span></label>
                    <input type="date" id="qApptDate_${q.id}" class="w-full p-3 rounded-xl bg-white border border-blue-200 outline-none focus:border-emerald-500 font-bold" min="${new Date().toISOString().split('T')[0]}">
                </div>
                <div class="flex gap-3">
                    <button onclick="approveQuestionnaire(${q.id}); if(!document.getElementById('qApptDate_${q.id}').value){return;} document.getElementById('qViewOverlay').remove();" class="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition flex items-center justify-center gap-2"><i class="fa-solid fa-check"></i> قبول وتحديد الموعد</button>
                    <button onclick="rejectQuestionnaire(${q.id}); document.getElementById('qViewOverlay').remove();" class="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition flex items-center justify-center gap-2"><i class="fa-solid fa-xmark"></i> رفض الاستمارة</button>
                </div>
            </div>` : (q.appointmentDate ? `<div class="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center"><i class="fa-solid fa-calendar-check text-emerald-600 text-2xl mb-2 block"></i><p class="font-bold text-emerald-700">موعد التبرع المحدد</p><p class="text-emerald-800 font-black text-lg mt-1">${q.appointmentDate}</p></div>` : '')}
        </div>`;
    document.body.appendChild(overlay);
}

// ===== Seed initial data if empty =====
(function seedData() {
    if (getHospitals().length === 0) {
        const hospitals = [
            { id: 1, name: 'مستشفى الأمل', license: 'LIC-1029', contactPerson: 'د. محمد علي', phone: '01012345678', email: 'info@alamal.com', location: 'القاهرة - مدينة نصر', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 2, name: 'مستشفى القصر العيني', license: 'LIC-2041', contactPerson: 'د. سمير حسن', phone: '01098765432', email: 'contact@kasralainy.edu.eg', location: 'القاهرة - شارع القصر العيني', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 3, name: 'مستشفى الشاطبي', license: 'LIC-3056', contactPerson: 'د. نادية سعيد', phone: '01011223344', email: 'info@elshatby.gov.eg', location: 'الإسكندرية - العطارين', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 4, name: 'مستشفى المنصورة العام', license: 'LIC-4078', contactPerson: 'د. أحمد فاروق', phone: '01055667788', email: 'info@mansourah-hosp.gov.eg', location: 'المنصورة - شارع الجمهورية', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 5, name: 'مستشفى أسيوط الجامعي', license: 'LIC-5091', contactPerson: 'د. سهير إبراهيم', phone: '01033445566', email: 'info@assiut-univ-hosp.edu.eg', location: 'أسيوط - شارع الجامعة', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 10, name: 'مستشفى سرطان الأطفال 57357', license: 'LIC-57357', contactPerson: 'د. رندا يوسف', phone: '01099887766', email: 'info@57357.com', location: 'القاهرة - الهرم', status: 'approved', date: '2026-04-26', password: 'hospital123' },
            { id: 18, name: 'المعهد القومي للأورام', license: 'LIC-NCI018', contactPerson: 'د. خالد منصور', phone: '01077665544', email: 'info@nci.cu.edu.eg', location: 'القاهرة - الفم الأول', status: 'approved', date: '2026-04-26', password: 'hospital123' }
        ];
        setData(DATA_KEYS.hospitals, hospitals);
    }
})();
