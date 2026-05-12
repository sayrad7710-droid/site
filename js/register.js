// Donor Registration Logic

function populateHospitalDropdown() {
    const select = document.getElementById('regHospital');
    if (!select) return;
    const hospitals = getHospitals();
    select.innerHTML = '<option value="">-- اختر المستشفى --</option>' +
        hospitals.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
}

// Governorate to Centers mapping (Egyptian governorates with their centers)
const governorateCenters = {
    'القاهرة': ['مصر الجديدة', 'الزيتون', 'شبرا', 'الوايلي', 'القطاوي', 'عابدين', 'السيدة زينب', 'طرة', 'البساتين', 'دار السلام', 'المقطم', '15 مايو'],
    'الجيزة': ['الشيخ زايد', '6 أكتوبر', 'الحوامدية', 'البدرشين', 'كرداسة', 'أطفيح', 'الصف', 'أوسيم', 'منشأة القناطر', 'بيت الدين'],
    'الإسكندرية': ['الإسكندري', 'برج العرب', 'العامرية', 'كرموز', 'مينا البسيط', 'القباري', 'سيدي جابر', 'محطة الرمل', 'العجمي', 'النخيل'],
    'المنصورة': ['المنصورة', 'طلخا', 'منية النصر', 'شربين', 'السنبلاوين', 'أجا', 'الكردس', 'بيل', 'الجمالية', 'دكرنس'],
    'أسيوط': ['أسيوط', 'ديروط', 'منفلوط', 'القوصية', 'ابنوب', 'الغنايم', 'ساحل', 'أبو تريش', 'الكوم', 'صدفا'],
    'طنطا': ['طنطا', 'المحلة', 'كفر الشيخ', 'السنطة', 'المقابر', 'أخرة', 'ربي', 'بلا', 'قلين', 'دسوق'],
    'الشرقية': ['الزقازيق', 'العاشر من رمضان', 'بلبيس', 'مشتول السوق', 'أبو حماد', 'السعديين', 'الابراهيمية', '泓', 'كفر صقر', 'صالحية'],
    'الغربية': ['المحلة الكبرى', 'طنطا', 'السنطة', 'القيروان', 'ديرب', 'زفتى', 'برباخ', 'كفر أجد', 'النقمية', 'المقاولون'],
    'الدقهلية': ['المنصورة', 'شربين', 'طلخا', 'منية', 'السنبلاوين', 'أجا', 'كفر الشيخ', 'دكرنس', 'بيلو', 'المنزلة'],
    'كفر الشيخ': ['كفر الشيخ', 'السنطة', 'مطوبس', 'بيلا', 'قلين', 'دسوق', 'سيدي سالم', 'الحامول', 'بلحات', 'برو'],
    'البحيرة': ['دمنهور', 'الإسكندري', 'رشيد', 'كفر الدوار', 'الدحي', 'المعد', 'الحوي', 'النخلة', 'الشريف'],
    'سوهاج': ['سوهاج', 'جرجا', 'طما', 'طه', 'الكوامل', 'المنشأة', 'جهينة', 'أبو تشري', 'نجع حمادي', 'دار الالة'],
    'قنا': ['قنا', 'نجع حمادي', 'قفط', 'أبو', 'الوقف', 'دشنس', 'النيل', 'أرمنت', 'الكويمة', 'فرشوط'],
    'الأقصر': ['الأقصر', 'إسنا', 'الزيني', 'الطود', '芹', 'راس', 'المطاع', 'إدفو', 'البياضية', 'الخن'],
    'أسوان': ['أسوان', 'كوم إمبو', 'أبو سماش', 'دراو', 'نجع', 'العامرية', 'سبيل', 'بنجر', '户的', 'التك'],
    'بورسعيد': ['بورسعيد', 'الزهور', 'الجنوب', 'أبو', 'بور فؤاد', 'الإضاف', 'الرصافة', 'حي الزهور'],
    'السويس': ['السويس', 'حلايب', 'شلاتين', 'أبو رديس', 'الزعفرانة', 'المرير', 'النصر', 'الساعدية', 'الحسنة'],
    'شمالسيناء': ['العريش', 'نخل', 'رمان', 'الشيخ زوود', 'الحجارة', 'بئر العبد', 'نجع', 'الميدان'],
    '��نوبسيناء': ['رفح', 'السخنة', 'طور', 'سانتا كاترينا', 'أبو ربيع'],
    'مطروح': ['مطروح', 'مرسى مطروح', 'العلمين', 'الساحل الشمالي', 'الحكمة', 'الضباطية', 'السودة', 'النقاء'],
    'الفيوم': ['الفيوم', 'السناترة', 'الطرود', 'ابورماض', 'سنورا', 'مصر القديمة', 'دير السنطور', 'اطسا'],
    'بني سويف': ['بني سويف', 'الواسطي', 'سمسطا', 'الفشن', 'اهناسيا', 'ناصر', 'ببا', 'دلنا', 'ابوتيج'],
    'المنيا': ['المنيا', 'ملوي', 'دير مواس', 'أبوقرقاص', 'المنيا الجديدة', 'العدوة', 'مغاغة', 'الطواحونة'],
    'قليوبية': ['بنها', 'شبرا الخيمة', 'القناطر', 'كفر شكر', 'وادة', 'شبين القناطر', 'خليفة', 'أن passion', 'البنينية'],
    'دمياط': ['دمياط', 'الزقازيق', 'فارسكور', 'كفر البطيخ', 'الوسطية', 'السروى', 'العاشر', 'البراشيمة'],
    'الإسماعيلية': ['الإسماعيلية', 'فايد', 'التل الكبير', 'أبو صوير', 'القنطرة', 'شمال الإسماعيلية', 'جنوب الاسماعيلية']
};

// Function to populate center dropdown based on selected governorate
function populateCenters() {
    const governorateSelect = document.getElementById('regGovernorate');
    const centerSelect = document.getElementById('regCenter');
    if (!governorateSelect || !centerSelect) return;

    governorateSelect.addEventListener('change', function() {
        const selectedGovernorate = this.value;
        centerSelect.innerHTML = '<option value="">-- اختر المركز --</option>';
        
        if (selectedGovernorate && governorateCenters[selectedGovernorate]) {
            const centers = governorateCenters[selectedGovernorate];
            centers.forEach(function(center) {
                const option = document.createElement('option');
                option.value = center;
                option.textContent = center;
                centerSelect.appendChild(option);
            });
        }
    });
}

function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    const bloodTypeRaw = document.getElementById('regBlood').value;
    const governorate = document.getElementById('regGovernorate') ? document.getElementById('regGovernorate').value : '';
    const center = document.getElementById('regCenter') ? document.getElementById('regCenter').value : '';
    const village = document.getElementById('regVillage') ? document.getElementById('regVillage').value.trim() : '';
    const hospitalId = document.getElementById('regHospital') ? document.getElementById('regHospital').value : '';

    if (!fullName || !email || !password || !phone || !governorate || !center || !village) {
        showToast('يرجى ملء جميع الحقول الإلزامية', 'error');
        return;
    }

    const bloodTypeMap = {
        'A+': 'A+', 'A-': 'A-',
        'B+': 'B+', 'B-': 'B-',
        'AB+': 'AB+', 'AB-': 'AB-',
        'O+': 'O+', 'O-': 'O-'
    };
    const bloodType = bloodTypeMap[bloodTypeRaw] || bloodTypeRaw;

    const donor = {
        id: Date.now(),
        fullName,
        email,
        password,
        phone,
        bloodType,
        governorate: governorate,
        center: center,
        village: village,
        city: governorate,
        role: 'donor',
        hospitalId: hospitalId ? parseInt(hospitalId) : null,
        createdAt: new Date().toLocaleDateString('ar-EG')
    };

    saveDonor(donor);
    login('donor', donor);

    // حفظ الاستمارة الطبية إذا وُجدت
    const getRadio = (name) => {
        const el = document.querySelector(`input[name="${name}"]:checked`);
        return el ? el.value : '';
    };
    const q1 = getRadio('q1');
    if (q1 && hospitalId) {
        const hospitals = getHospitals();
        const selectedHospital = hospitals.find(h => String(h.id) === String(hospitalId));
        const questionnaire = {
            donorId: donor.id,
            donorName: donor.fullName,
            donorBloodType: donor.bloodType,
            donorPhone: donor.phone,
            donorEmail: donor.email,
            donorCity: donor.governorate,
            hospitalId: hospitalId,
            hospitalName: selectedHospital ? selectedHospital.name : '',
            date: new Date().toLocaleDateString('ar-EG'),
            answers: {
                q1_healthy: getRadio('q1'),
                q2_weight: getRadio('q2'),
                q3_donatedRecently: getRadio('q3'),
                q4_chronicDiseases: getRadio('q4'),
                q4_details: (document.getElementById('q4details') || {}).value || '',
                q5_medications: getRadio('q5'),
                q5_details: (document.getElementById('q5details') || {}).value || '',
                q6_surgery: getRadio('q6'),
                q7_hepatitisAids: getRadio('q7'),
                q8_pregnantBreastfeeding: getRadio('q8'),
                q9_tattoo: getRadio('q9'),
                q10_notes: (document.getElementById('q10notes') || {}).value || ''
            }
        };
        saveDonorQuestionnaire(questionnaire);
    }

    showToast('تم إنشاء الحساب وإرسال الاستمارة بنجاح! جاري التوجيه للداشبورد...');
    setTimeout(() => window.location.href = 'user-dashboard.html', 1500);
}

document.addEventListener('DOMContentLoaded', () => {
    populateHospitalDropdown();
    populateCenters();
});
