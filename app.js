/* ==========================================================================
   نظام الحارس الذكي - المنطق البرمجي وإدارة الحالة (app.js)
   ========================================================================== */
// مسجل الأخطاء العام لضمان عدم تجمد الصفحة وتشخيص أي مشكلة فوراً
window.onerror = function(message, source, lineno, colno, error) {
    alert("حدث خطأ في تشغيل البرنامج:\n" + message + "\nالملف: " + source + "\nالسطر: " + lineno);
    return false;
};


// 1. تعريف المتغيرات الافتراضية للبكالوريا
const STANDARD_SUBJECTS = [
    "الرياضيات",
    "العلوم الفيزيائية",
    "علوم الطبيعة والحياة",
    "اللغة العربية",
    "الفلسفة",
    "التاريخ والجغرافيا",
    "اللغة الإنجليزية",
    "اللغة الفرنسية",
    "العلوم الإسلامية",
    "التكنولوجيا"
];

const DEFAULT_PERIODS = [
    { id: 1, day: "اليوم 1", time: "صباحية", subject: "اللغة العربية", isEnabled: true },
    { id: 2, day: "اليوم 1", time: "مسائية", subject: "العلوم الإسلامية", isEnabled: true },
    { id: 3, day: "اليوم 2", time: "صباحية", subject: "الرياضيات", isEnabled: true },
    { id: 4, day: "اليوم 2", time: "مسائية", subject: "اللغة الإنجليزية", isEnabled: true },
    { id: 5, day: "اليوم 3", time: "صباحية", subject: "علوم الطبيعة والحياة", isEnabled: true },
    { id: 6, day: "اليوم 3", time: "مسائية", subject: "اللغة الفرنسية", isEnabled: true },
    { id: 7, day: "اليوم 4", time: "صباحية", subject: "العلوم الفيزيائية", isEnabled: true },
    { id: 8, day: "اليوم 4", time: "مسائية", subject: "التاريخ والجغرافيا", isEnabled: true },
    { id: 9, day: "اليوم 5", time: "صباحية", subject: "الفلسفة", isEnabled: true }
];

const FIRST_NAMES = [
    "محمد", "أحمد", "عمر", "علي", "يوسف", "مصطفى", "عبد القادر", "خالد", "سليم", "رشيد",
    "سعيد", "كمال", "جمال", "فؤاد", "حمزة", "أمين", "ياسين", "بلال", "عادل", "رياض",
    "فاطمة", "مريم", "عائشة", "زينب", "خديجة", "أمينة", "ياسمين", "سارة", "ليلى", "حنان",
    "سهام", "نادية", "حبيبة", "منية", "هدى", "وفاء", "أسماء", "كريمة", "صوفيا", "نوال"
];

const LAST_NAMES = [
    "بلعيد", "رحماني", "سليماني", "بن علي", "عثماني", "مباركي", "بوقرة", "سعداوي", "منصور", "بلحاج",
    "علوي", "حداد", "براهيمي", "قاسمي", "بوعزيز", "رزقي", "عباس", "حمادي", "طهراوي", "سالمي",
    "بوزيد", "مرابط", "خليفي", "دراجي", "معلم", "دريد", "حساني", "زيدان", "مسعودي", "عربي",
    "غانم", "سعيداني", "فرحات", "لازار", "بشيخي", "طالبي", "عمارة", "بوسعيد", "براهيمي", "جلولي"
];

// شعار وزارة التربية الوطنية والديوان الوطني الافتراضي SVG
const DEFAULT_LOGO_SVG = `<svg viewBox="0 0 100 100" class="onec-logo-svg" style="width: 100%; height: 100%;" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="47" fill="#ffffff" stroke="#10b981" stroke-width="3"/>
  <circle cx="50" cy="50" r="43" fill="none" stroke="#f59e0b" stroke-width="1"/>
  <path d="M 50,22 A 18,18 0 1,0 68,48 A 14,14 0 1,1 54,24" fill="#ef4444"/>
  <polygon points="63,28 66,35 73,34 68,39 70,46 64,41 58,45 61,38 56,33 63,33" fill="#ef4444"/>
  <path d="M 32,58 L 50,50 L 68,58 L 50,66 Z" fill="#1e3a8a"/>
  <path d="M 38,62 L 38,72 C 38,76 62,76 62,72 L 62,62" fill="none" stroke="#1e3a8a" stroke-width="2" stroke-linecap="round"/>
  <line x1="68" y1="58" x2="68" y2="70" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="68" cy="71" r="2.5" fill="#f59e0b"/>
  <path d="M 25,82 Q 50,76 75,82" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/>
  <text x="50" y="91" font-family="Cairo" font-size="6" font-weight="bold" fill="#1e3a8a" text-anchor="middle">وزارة التربية الوطنية</text>
</svg>`;

// 2. إعداد الحالة (State Management)
let state = {
    teachers: [],
    students: [],
    secretariat: [],
    settings: {
        roomCount: 15,
        proctorsPerRoom: 3,
        reserveMode: "auto",
        fixedReserveCount: 10,
        candidatesPerRoom: 20,
        examName: "امتحان شهادة البكالوريا",
        examYear: "2026",
        onecBranch: "فرع الجزائر",
        wilaya: "ولاية الجزائر",
        centerName: "مركز ثانوية لطفي",
        centerCode: "160123",
        logoBase64: ""
    },
    periods: JSON.parse(JSON.stringify(DEFAULT_PERIODS)),
    assignments: {}, // periodId -> { main: [ { roomNum, proctors: [] } ], reserves: [], absentLog: {}, absentReplacements: {} }
    isGenerated: false,
    users: [
        { id: "U001", name: "لطفي", role: "رئيس مركز الامتحان", accessLevel: "admin", isOwner: true }
    ]
};

// عناصر واجهة المستخدم والتحكم والصفحات
let workloadChartInstance = null;
let currentPaginationPage = 1;
const paginationLimit = 10;
let studentPaginationPage = 1;
const studentPaginationLimit = 10;
let activePeriodTabId = 1;
let activePeriodTabIdReport = 1;

// 3. دالة التهيئة والتشغيل عند التحميل
function lucideOfflineFallback() {
    if (typeof lucide !== 'undefined') return; // Lucide loaded successfully, no fallback needed
    
    console.log("Lucide not found. Applying premium native Unicode/Emoji fallbacks...");
    
    const iconMap = {
        "shield-check": "🛡️",
        "layout-dashboard": "📊",
        "users": "👥",
        "graduation-cap": "🎓",
        "contact": "📇",
        "sliders": "⚙️",
        "git-merge": "🔀",
        "printer": "🖨️",
        "sun": "☀️",
        "moon": "🌙",
        "search": "🔍",
        "download": "📥",
        "upload-cloud": "📤",
        "user-plus": "➕",
        "trash-2": "🗑️",
        "tags": "🏷️",
        "layout-grid": "🎛️",
        "building-2": "🏢",
        "calendar": "📅",
        "map-pin": "📍",
        "map": "🗺️",
        "school": "🏫",
        "hash": "🔢",
        "image": "🖼️",
        "check-square": "☑️",
        "save": "💾",
        "calendar-days": "📆",
        "user-check": "👤",
        "play-circle": "▶️",
        "alert-circle": "⚠️",
        "pie-chart": "📊",
        "user-x": "❌",
        "bar-chart-3": "📈",
        "info": "ℹ️",
        "edit-3": "📝",
        "chevron-right": "▶",
        "chevron-left": "◀",
        "x": "✖",
        "refresh-cw": "🔄",
        "sparkles": "✨",
        "users-round": "👥",
        "door-open": "🚪",
        "shield": "🛡️",
        "calendar-check": "📆"
    };
    
    document.querySelectorAll("i[data-lucide]").forEach(el => {
        const iconName = el.getAttribute("data-lucide");
        if (iconMap[iconName]) {
            el.innerHTML = iconMap[iconName];
            el.style.fontStyle = "normal";
            el.style.marginRight = "6px";
            el.style.display = "inline-block";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    try {
        // تحميل المظهر المفضل
        const savedTheme = localStorage.getItem("theme");
        const isLight = savedTheme === "light";
        if (isLight) {
            document.body.classList.add("light-theme");
        } else {
            document.body.classList.remove("light-theme");
        }
        
        try {
            loadStateFromLocalStorage();
        } catch (storageErr) {
            console.error("خطأ في تحميل البيانات المخزنة:", storageErr);
        }
        
        try {
            initializeUI();
        } catch (uiErr) {
            console.error("خطأ في تهيئة عناصر واجهة المستخدم:", uiErr);
            alert("تنبيه: حدث خطأ أثناء تهيئة أزرار واجهة المستخدم: " + uiErr.message);
        }
        
        try {
            updateThemeIcons(isLight);
        } catch (themeErr) {
            console.error("خطأ في تحديث أيقونات المظهر:", themeErr);
        }
        
        try {
            renderAll();
        } catch (renderErr) {
            console.error("خطأ في رندرة البيانات:", renderErr);
        }
        
        try {
            updateDynamicLayout();
        } catch (layoutErr) {
            console.error("خطأ في تحديث المخطط الديناميكي:", layoutErr);
        }
        
        try {
            if (typeof lucide !== "undefined") {
                lucide.createIcons();
            } else {
                lucideOfflineFallback();
            }
        } catch (iconErr) {
            console.error("خطأ في توليد أيقونات Lucide:", iconErr);
            lucideOfflineFallback();
        }
    } catch (err) {
        console.error("خطأ عام في تشغيل الصفحة:", err);
        alert("حدث خطأ عام أثناء تشغيل برنامج الحراسة: " + err.message);
    }
});

// حفظ واسترجاع الحالة من المتصفح محلياً
function saveStateToLocalStorage() {
    localStorage.setItem("invigilator_app_state", JSON.stringify(state));
}

function loadStateFromLocalStorage() {
    const saved = localStorage.getItem("invigilator_app_state");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            state = { ...state, ...parsed };
            
            // دمج الإعدادات الافتراضية الجديدة للتأكد من عدم ضياعها في حال وجود تخزين سابق
            state.settings = {
                roomCount: 15,
                proctorsPerRoom: 3,
                reserveMode: "auto",
                fixedReserveCount: 10,
                candidatesPerRoom: 20,
                examName: "امتحان شهادة البكالوريا",
                examYear: "2026",
                onecBranch: "فرع الجزائر",
                wilaya: "ولاية الجزائر",
                centerName: "مركز ثانوية لطفي",
                centerCode: "160123",
                logoBase64: "",
                ...state.settings
            };

            if (!state.students) {
                state.students = [];
            }

            if (!state.secretariat) {
                state.secretariat = [];
            }

            // إسناد أرقام خاصة للحراس القدامى إن غابت
            if (state.teachers) {
                state.teachers.forEach((t, index) => {
                    if (!t.specialCode) {
                        t.specialCode = String(index + 1).padStart(3, '0');
                    }
                });
            }

            if (!state.users || state.users.length === 0) {
                state.users = [
                    { id: "U001", name: "لطفي", role: "رئيس مركز الامتحان", accessLevel: "admin", isOwner: true }
                ];
            }

            // تهيئة حالة حضور التلاميذ بشكل آمن لكل الفترات المخزنة
            if (state.assignments) {
                for (let pId in state.assignments) {
                    if (state.assignments[pId] && !state.assignments[pId].studentStatus) {
                        state.assignments[pId].studentStatus = {};
                    }
                }
            }
        } catch (e) {
            console.error("خطأ في قراءة البيانات المحفوظة:", e);
        }
    }
}

// 4. تهيئة واجهة المستخدم وإعداد الأحداث (Event Listeners)
function initializeUI() {
    // الانتقال بين التبويبات (Sidebar Tabs Navigation)
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const tabId = item.getAttribute("data-tab");
            switchTab(tabId);
        });
    });

    // تبويبات النتائج الفرعية (الأساسيون ضد الاحتياط)
    const subNavItems = document.querySelectorAll(".sub-nav-item");
    subNavItems.forEach(item => {
        item.addEventListener("click", () => {
            const subTabId = item.getAttribute("data-sub-tab");
            document.querySelectorAll(".sub-nav-item").forEach(i => i.classList.remove("active"));
            document.querySelectorAll(".sub-tab-panel").forEach(p => p.classList.remove("active"));
            item.classList.add("active");
            document.getElementById(`sub-panel-${subTabId}`).classList.add("active");
        });
    });

    // أحداث صفحة لوحة التحكم
    document.getElementById("btn-goto-distribution").addEventListener("click", () => switchTab("distribution"));
    const btnGotoDistAbs = document.getElementById("btn-goto-distribution-abs");
    if (btnGotoDistAbs) {
        btnGotoDistAbs.addEventListener("click", () => switchTab("distribution"));
    }

    // أحداث قاعدة الأساتذة
    document.getElementById("btn-load-demo-header").addEventListener("click", loadDemoDataAction);
    document.getElementById("btn-load-demo-inline").addEventListener("click", loadDemoDataAction);
    document.getElementById("btn-clear-database").addEventListener("click", clearDatabaseAction);
    document.getElementById("btn-add-teacher").addEventListener("click", openAddTeacherModal);
    document.getElementById("btn-close-teacher-modal").addEventListener("click", closeTeacherModal);
    document.getElementById("btn-cancel-teacher-modal").addEventListener("click", closeTeacherModal);
    document.getElementById("teacher-form").addEventListener("submit", handleTeacherFormSubmit);
    
    // أحداث البحث والفلترة لقاعدة الأساتذة
    document.getElementById("search-teacher").addEventListener("input", () => { currentPaginationPage = 1; renderTeachersTable(); });
    document.getElementById("filter-level").addEventListener("change", () => { currentPaginationPage = 1; renderTeachersTable(); });
    document.getElementById("filter-subject").addEventListener("change", () => { currentPaginationPage = 1; renderTeachersTable(); });
    
    // الترقيم (Pagination)
    document.getElementById("prev-page").addEventListener("click", () => { if (currentPaginationPage > 1) { currentPaginationPage--; renderTeachersTable(); } });
    document.getElementById("next-page").addEventListener("click", () => { currentPaginationPage++; renderTeachersTable(); });

    // تحميل وتنزيل قالب Excel
    document.getElementById("btn-download-template").addEventListener("click", downloadExcelTemplate);
    document.getElementById("btn-import-excel").addEventListener("click", () => document.getElementById("excel-file-input").click());
    document.getElementById("excel-file-input").addEventListener("change", handleExcelImport);

    // أحداث إعدادات سير الامتحان
    document.getElementById("settings-form").addEventListener("submit", handleSettingsSubmit);
    document.getElementById("reserve-rate-mode").addEventListener("change", (e) => {
        const fixedGroup = document.getElementById("fixed-reserve-group");
        fixedGroup.style.display = e.target.value === "fixed" ? "block" : "none";
    });

    // حدث تبديل المظهر النهارى/الليلي
    const btnToggleTheme = document.getElementById("btn-toggle-theme");
    if (btnToggleTheme) {
        btnToggleTheme.addEventListener("click", () => {
            const isLight = document.body.classList.toggle("light-theme");
            localStorage.setItem("theme", isLight ? "light" : "dark");
            updateThemeIcons(isLight);
        });
    }

    // أحداث طباعة الشارات الجديدة
    const btnPrintTeacherBadges = document.getElementById("btn-print-teacher-badges");
    if (btnPrintTeacherBadges) {
        btnPrintTeacherBadges.addEventListener("click", printTeacherBadgesAction);
    }
    const btnPrintSecBadges = document.getElementById("btn-print-secretariat-badges");
    if (btnPrintSecBadges) {
        btnPrintSecBadges.addEventListener("click", printSecretariatBadgesAction);
    }

    // أحداث التقرير الوجيز وحضور المترشحين
    const btnPrintSummaryTab = document.getElementById("btn-print-summary-report-tab");
    if (btnPrintSummaryTab) {
        btnPrintSummaryTab.addEventListener("click", printSummaryReportAction);
    }
    const btnGotoDistReport = document.getElementById("btn-goto-distribution-report");
    if (btnGotoDistReport) {
        btnGotoDistReport.addEventListener("click", () => switchTab("distribution"));
    }
    const btnCloseCandModal = document.getElementById("btn-close-cand-modal");
    if (btnCloseCandModal) {
        btnCloseCandModal.addEventListener("click", closeCandidateModal);
    }
    const btnCloseCandModalFooter = document.getElementById("btn-close-cand-modal-footer");
    if (btnCloseCandModalFooter) {
        btnCloseCandModalFooter.addEventListener("click", closeCandidateModal);
    }

    // أحداث خوارزمية التوزيع
    document.getElementById("btn-run-distribution").addEventListener("click", runDistributionAction);
    document.getElementById("btn-print-current").addEventListener("click", () => printPeriodAction(activePeriodTabId));
    document.getElementById("btn-export-current-pdf").addEventListener("click", () => exportPeriodPDF(activePeriodTabId));
    document.getElementById("btn-export-all-pdf").addEventListener("click", exportAllPDFs);

    // أحداث نافذة التعويض البديل
    document.getElementById("btn-close-replace-modal").addEventListener("click", closeReplaceModal);
    document.getElementById("btn-cancel-replace-modal").addEventListener("click", closeReplaceModal);

    // أحداث إدارة مستخدمي برنامج لطفي
    document.getElementById("btn-add-user-modal").addEventListener("click", openAddUserModal);
    document.getElementById("btn-close-user-modal").addEventListener("click", closeUserModal);
    document.getElementById("btn-cancel-user-modal").addEventListener("click", closeUserModal);
    document.getElementById("user-form").addEventListener("submit", handleUserFormSubmit);

    // أحداث استمارة الهوية العامة والشعار المخصص
    const identityForm = document.getElementById("identity-form");
    if (identityForm) {
        identityForm.addEventListener("submit", handleIdentityFormSubmit);
    }
    
    const btnUploadLogo = document.getElementById("btn-upload-logo");
    const logoFileInput = document.getElementById("center-logo-file");
    if (btnUploadLogo && logoFileInput) {
        btnUploadLogo.addEventListener("click", () => logoFileInput.click());
        logoFileInput.addEventListener("change", handleLogoUpload);
    }
    
    const btnResetLogo = document.getElementById("btn-reset-logo");
    if (btnResetLogo) {
        btnResetLogo.addEventListener("click", handleLogoReset);
    }

    // أحداث تبويب التلاميذ المترشحين
    document.getElementById("btn-add-student").addEventListener("click", openAddStudentModal);
    document.getElementById("btn-close-student-modal").addEventListener("click", closeStudentModal);
    document.getElementById("btn-cancel-student-modal").addEventListener("click", closeStudentModal);
    document.getElementById("student-form").addEventListener("submit", handleStudentFormSubmit);
    
    document.getElementById("btn-load-demo-students").addEventListener("click", loadDemoStudentsAction);
    document.getElementById("btn-clear-students").addEventListener("click", clearStudentsAction);
    
    document.getElementById("search-student").addEventListener("input", () => { studentPaginationPage = 1; renderStudentsTable(); });
    document.getElementById("filter-student-room").addEventListener("change", () => { studentPaginationPage = 1; renderStudentsTable(); });
    
    document.getElementById("student-prev-page").addEventListener("click", () => { if (studentPaginationPage > 1) { studentPaginationPage--; renderStudentsTable(); } });
    document.getElementById("student-next-page").addEventListener("click", () => { studentPaginationPage++; renderStudentsTable(); });
    
    document.getElementById("btn-download-student-template").addEventListener("click", downloadStudentTemplate);
    document.getElementById("btn-import-students").addEventListener("click", () => document.getElementById("student-file-input").click());
    document.getElementById("student-file-input").addEventListener("change", handleStudentImport);
    document.getElementById("btn-print-student-lists").addEventListener("click", printStudentListsAction);
    document.getElementById("btn-print-student-labels").addEventListener("click", printStudentLabelsAction);
    document.getElementById("btn-print-seating-map").addEventListener("click", printSeatingMapAction);

    // أحداث تبويب أعضاء الأمانة
    const btnAddSec = document.getElementById("btn-add-secretariat");
    if (btnAddSec) btnAddSec.addEventListener("click", openAddSecretariatModal);
    
    const btnCloseSec = document.getElementById("btn-close-secretariat-modal");
    if (btnCloseSec) btnCloseSec.addEventListener("click", closeSecretariatModal);
    
    const btnCancelSec = document.getElementById("btn-cancel-secretariat-modal");
    if (btnCancelSec) btnCancelSec.addEventListener("click", closeSecretariatModal);
    
    const secForm = document.getElementById("secretariat-form");
    if (secForm) secForm.addEventListener("submit", handleSecretariatFormSubmit);
    
    const btnLoadSecDemo = document.getElementById("btn-load-demo-secretariat");
    if (btnLoadSecDemo) btnLoadSecDemo.addEventListener("click", loadDemoSecretariatData);
    
    const btnUploadSecPhoto = document.getElementById("btn-upload-secretariat-photo");
    const secPhotoFile = document.getElementById("secretariat-photo-file");
    if (btnUploadSecPhoto && secPhotoFile) {
        btnUploadSecPhoto.addEventListener("click", () => secPhotoFile.click());
        secPhotoFile.addEventListener("change", handleSecretariatPhotoUpload);
    }
    
    const btnResetSecPhoto = document.getElementById("btn-reset-secretariat-photo");
    if (btnResetSecPhoto) btnResetSecPhoto.addEventListener("click", handleSecretariatPhotoReset);
}

// دالة تغيير التبويب النشط
function switchTab(tabId) {
    document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    
    // تنشيط العنصر في الشريط الجانبي
    const navItem = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
    if (navItem) navItem.classList.add("active");
    
    // تنشيط لوحة التبويب
    const panel = document.getElementById(`tab-${tabId}`);
    if (panel) panel.classList.add("active");

    // تحديث عنوان الصفحة
    const titles = {
        dashboard: "لوحة التحكم الرئيسية",
        teachers: "الأساتذة الحراس",
        students: "المترشحين",
        secretariat: "أعضاء الأمانة",
        settings: "إعدادات المركز وسير الامتحانات",
        distribution: "مخطط التوزيع الآلي لحراس القاعات",
        "summary-report": "التقرير الوجيز لسير الاختبارات في القاعات"
    };
    document.getElementById("page-title").textContent = titles[tabId] || "نظام الحارس الذكي";
    
    // مهام تحديثية فرعية عند فتح تبويب معين
    if (tabId === "dashboard") {
        renderDashboardStats();
        renderWorkloadChart();
    } else if (tabId === "teachers") {
        populateSubjectFilters();
        renderTeachersTable();
    } else if (tabId === "students") {
        populateStudentRoomFilter();
        renderStudentsTable();
    } else if (tabId === "secretariat") {
        renderSecretariatTable();
    } else if (tabId === "summary-report") {
        renderSummaryReportTab();
    } else if (tabId === "distribution") {
        renderDistributionTab();
    }
    
    lucide.createIcons();
}

// 5. إدارة المظاهر والبيانات التجريبية
function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let iconName = "check-circle";
    if (type === "error") iconName = "x-circle";
    else if (type === "warning") iconName = "alert-triangle";
    else if (type === "info") iconName = "info";

    toast.innerHTML = `
        <i data-lucide="${iconName}"></i>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons();
    
    // إخفاء وحذف التنبيه بعد 4 ثوانٍ
    setTimeout(() => {
        toast.classList.add("fade-out");
        toast.addEventListener("animationend", () => toast.remove());
    }, 4000);
}

// توليد البيانات التجريبية
function loadDemoDataAction() {
    // مسح البيانات الحالية
    state.teachers = [];
    
    const levels = ["ابتدائي", "متوسط", "ثانوي"];
    let idCounter = 1;
    
    // توليد 120 أستاذ
    for (let i = 0; i < 120; i++) {
        const level = levels[Math.floor(Math.random() * levels.length)];
        // أساتذة الابتدائي يحرسون أي مادة وليس لديهم تعارض تخصص، لكن نضع لهم مادة "عام"
        const subject = level === "ابتدائي" ? "ابتدائي (عام)" : STANDARD_SUBJECTS[Math.floor(Math.random() * STANDARD_SUBJECTS.length)];
        
        const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
        const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        
        const currentId = `T${String(idCounter).padStart(3, '0')}`;
        state.teachers.push({
            id: currentId,
            specialCode: String(idCounter).padStart(3, '0'),
            firstName: firstName,
            lastName: lastName,
            level: level,
            subject: subject,
            assignedCount: 0,
            isActive: true
        });
        idCounter++;
    }
    
    // تهيئة حالة التوزيع لتجنب الخلط
    state.isGenerated = false;
    state.assignments = {};
    
    // توليد أعضاء الأمانة التجريبيين أيضاً
    if (typeof generateDemoSecretariat === "function") {
        generateDemoSecretariat(true);
    }
    
    saveStateToLocalStorage();
    showToast("تم توليد 120 أستاذ حارس تجريبي بنجاح وتوزيعهم على الأطوار المختلفة!", "success");
    
    // تحديث الواجهات
    renderAll();
    switchTab("teachers");
}

function clearDatabaseAction() {
    if (confirm("هل أنت متأكد من مسح الأساتذة الحراس بالكامل؟ سيتم مسح جدول التوزيع الحالي أيضاً.")) {
        state.teachers = [];
        state.isGenerated = false;
        state.assignments = {};
        saveStateToLocalStorage();
        showToast("تم مسح الأساتذة الحراس والتوزيع بالكامل.", "info");
        renderAll();
    }
}

// 6. التحكم بنموذج الأساتذة (CRUD Teachers)
function getNextTeacherSpecialCode() {
    let maxVal = 0;
    if (state.teachers) {
        state.teachers.forEach(t => {
            if (t.specialCode) {
                const num = parseInt(t.specialCode, 10);
                if (!isNaN(num) && num > maxVal) {
                    maxVal = num;
                }
            }
        });
    }
    return String(maxVal + 1).padStart(3, '0');
}

function openAddTeacherModal() {
    document.getElementById("modal-teacher-title").textContent = "إضافة أستاذ حارس جديد";
    document.getElementById("teacher-edit-id").value = "";
    document.getElementById("teacher-special-code").value = getNextTeacherSpecialCode();
    document.getElementById("teacher-firstname").value = "";
    document.getElementById("teacher-lastname").value = "";
    document.getElementById("teacher-level").value = "ابتدائي";
    
    populateModalSubjectOptions();
    document.getElementById("teacher-active").value = "true";
    document.getElementById("modal-teacher").classList.add("active");
}

function openEditTeacherModal(id) {
    const teacher = state.teachers.find(t => t.id === id);
    if (!teacher) return;
    
    document.getElementById("modal-teacher-title").textContent = "تعديل بيانات أستاذ";
    document.getElementById("teacher-edit-id").value = teacher.id;
    document.getElementById("teacher-special-code").value = teacher.specialCode || "";
    document.getElementById("teacher-firstname").value = teacher.firstName;
    document.getElementById("teacher-lastname").value = teacher.lastName;
    document.getElementById("teacher-level").value = teacher.level;
    
    populateModalSubjectOptions(teacher.level);
    document.getElementById("teacher-subject").value = teacher.subject;
    document.getElementById("teacher-active").value = teacher.isActive !== false ? "true" : "false";
    
    document.getElementById("modal-teacher").classList.add("active");
}

function closeTeacherModal() {
    document.getElementById("modal-teacher").classList.remove("active");
}

// ملء قائمة المواد داخل النافذة المنبثقة ديناميكياً لتتوافق مع الطور المحدد
document.getElementById("teacher-level").addEventListener("change", (e) => {
    populateModalSubjectOptions(e.target.value);
});

function populateModalSubjectOptions(level = "ابتدائي") {
    const subjectSelect = document.getElementById("teacher-subject");
    subjectSelect.innerHTML = "";
    
    if (level === "ابتدائي") {
        const option = document.createElement("option");
        option.value = "ابتدائي (عام)";
        option.textContent = "ابتدائي (عام) - معفي من التعارض";
        subjectSelect.appendChild(option);
    } else {
        STANDARD_SUBJECTS.forEach(sub => {
            const option = document.createElement("option");
            option.value = sub;
            option.textContent = sub;
            subjectSelect.appendChild(option);
        });
    }
}

function handleTeacherFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("teacher-edit-id").value;
    const specialCode = document.getElementById("teacher-special-code").value.trim();
    const firstName = document.getElementById("teacher-firstname").value.trim();
    const lastName = document.getElementById("teacher-lastname").value.trim();
    const level = document.getElementById("teacher-level").value;
    const subject = document.getElementById("teacher-subject").value;
    const isActive = document.getElementById("teacher-active").value === "true";
    
    if (!firstName || !lastName || !specialCode) {
        showToast("يرجى ملء الاسم واللقب والرقم الخاص للأستاذ.", "error");
        return;
    }
    
    // التحقق من تكرار الرقم الخاص
    const duplicate = state.teachers.find(t => t.specialCode === specialCode && t.id !== id);
    if (duplicate) {
        showToast(`خطأ! الرقم الخاص ${specialCode} مستخدم بالفعل للحارس ${duplicate.firstName} ${duplicate.lastName}.`, "error");
        return;
    }
    
    if (id) {
        // تعديل أستاذ
        const index = state.teachers.findIndex(t => t.id === id);
        if (index !== -1) {
            state.teachers[index].specialCode = specialCode;
            state.teachers[index].firstName = firstName;
            state.teachers[index].lastName = lastName;
            state.teachers[index].level = level;
            state.teachers[index].subject = subject;
            state.teachers[index].isActive = isActive;
            showToast("تم تعديل بيانات الأستاذ بنجاح.");
        }
    } else {
        // إضافة أستاذ جديد
        const newId = `T${String(state.teachers.length + 1).padStart(3, '0')}`;
        state.teachers.push({
            id: newId,
            specialCode: specialCode,
            firstName: firstName,
            lastName: lastName,
            level: level,
            subject: subject,
            assignedCount: 0,
            isActive: isActive
        });
        showToast("تمت إضافة الأستاذ الجديد لقاعدة البيانات.");
    }
    
    state.isGenerated = false; // يلغي التوزيع الحالي بسبب تغير البيانات
    state.assignments = {};
    
    saveStateToLocalStorage();
    closeTeacherModal();
    renderAll();
}

function deleteTeacherAction(id) {
    if (confirm("هل أنت متأكد من حذف هذا الأستاذ من قاعدة البيانات؟ سيتم إلغاء التوزيع الحالي.")) {
        state.teachers = state.teachers.filter(t => t.id !== id);
        state.isGenerated = false;
        state.assignments = {};
        saveStateToLocalStorage();
        showToast("تم حذف الأستاذ بنجاح وتحديث القاعدة.", "info");
        renderAll();
    }
}

// 7. استيراد وتنزيل ملفات Excel وتنزيل القوالب (SheetJS Integration)
function downloadExcelTemplate() {
    const headers = [["الاسم", "اللقب", "الطور التعليمي", "المادة المُدرّسة"]];
    const samples = [
        ["أحمد", "رحماني", "ثانوي", "الرياضيات"],
        ["فاطمة", "بلعيد", "متوسط", "العلوم الفيزيائية"],
        ["عمر", "سليماني", "ابتدائي", "ابتدائي (عام)"],
        ["مريم", "بن علي", "ثانوي", "علوم الطبيعة والحياة"],
        ["عبد القادر", "بوقرة", "متوسط", "اللغة العربية"]
    ];
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([...headers, ...samples]);
    XLSX.utils.book_append_sheet(wb, ws, "الأساتذة");
    
    XLSX.writeFile(wb, "قالب_استيراد_الأساتذة.xlsx");
    showToast("تم تحميل قالب Excel بنجاح. يرجى ملء بيانات الأساتذة ورفع الملف.");
}

function handleExcelImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const data = evt.target.result;
            const workbook = XLSX.read(data, { type: "binary" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (rows.length < 2) {
                showToast("الملف المرفوع فارغ أو لا يحتوي على كشوف بيانات صحيحة.", "error");
                return;
            }
            
            // قراءة رأس الجدول وتحديد الأعمدة
            const headers = rows[0].map(h => String(h).trim());
            const colIdx = {
                firstName: headers.indexOf("الاسم"),
                lastName: headers.indexOf("اللقب"),
                level: headers.indexOf("الطور التعليمي"),
                subject: headers.indexOf("المادة المُدرّسة"),
                specialCode: headers.findIndex(h => h.includes("الرقم") || h.includes("رقم الحارس") || h.toLowerCase().includes("special") || h.toLowerCase().includes("code"))
            };
            
            // في حالة عدم العثور على الأعمدة بالعربية نقوم بتجربة بعض المرادفات أو الإنجليزية
            if (colIdx.firstName === -1) colIdx.firstName = headers.findIndex(h => h.toLowerCase().includes("name") || h.includes("first"));
            if (colIdx.lastName === -1) colIdx.lastName = headers.findIndex(h => h.toLowerCase().includes("family") || h.includes("last") || h.includes("اللقب"));
            if (colIdx.level === -1) colIdx.level = headers.findIndex(h => h.includes("الطور") || h.toLowerCase().includes("level"));
            if (colIdx.subject === -1) colIdx.subject = headers.findIndex(h => h.includes("المادة") || h.toLowerCase().includes("subject"));
            
            if (colIdx.firstName === -1 || colIdx.lastName === -1 || colIdx.level === -1) {
                showToast("رؤوس أعمدة ملف Excel غير مطابقة للقالب المعتمد! يرجى تحميل وتعبئة القالب.", "error");
                return;
            }
            
            const importedTeachers = [];
            let idCounter = state.teachers.length + 1;
            
            for (let r = 1; r < rows.length; r++) {
                const row = rows[r];
                if (!row || row.length === 0) continue;
                
                const firstName = String(row[colIdx.firstName] || "").trim();
                const lastName = String(row[colIdx.lastName] || "").trim();
                let level = String(row[colIdx.level] || "").trim();
                let subject = colIdx.subject !== -1 ? String(row[colIdx.subject] || "").trim() : "";
                
                if (!firstName || !lastName || !level) continue;
                
                // توحيد مسميات الأطوار
                if (level.includes("ابتدا") || level.includes("prim")) level = "ابتدائي";
                else if (level.includes("متوسط") || level.includes("mid")) level = "متوسط";
                else if (level.includes("ثانو") || level.includes("sec")) level = "ثانوي";
                else level = "ابتدائي"; // افتراضي
                
                if (level === "ابتدائي") {
                    subject = "ابتدائي (عام)";
                } else if (!subject) {
                    subject = STANDARD_SUBJECTS[0]; // افتراضي
                }
                
                let specialCode = colIdx.specialCode !== -1 ? String(row[colIdx.specialCode] || "").trim() : "";
                if (!specialCode) {
                    specialCode = String(state.teachers.length + importedTeachers.length + 1).padStart(3, '0');
                }
                
                // التأكد من عدم تكرار الرقم الخاص المولد أو المستورد
                let uniqueCode = specialCode;
                let dupCounter = 1;
                while (
                    state.teachers.some(t => t.specialCode === uniqueCode) || 
                    importedTeachers.some(t => t.specialCode === uniqueCode)
                ) {
                    uniqueCode = `${specialCode}-${dupCounter++}`;
                }
                
                importedTeachers.push({
                    id: `T${String(idCounter++).padStart(3, '0')}`,
                    specialCode: uniqueCode,
                    firstName: firstName,
                    lastName: lastName,
                    level: level,
                    subject: subject,
                    assignedCount: 0,
                    isActive: true
                });
            }
            
            if (importedTeachers.length > 0) {
                state.teachers = [...state.teachers, ...importedTeachers];
                state.isGenerated = false;
                state.assignments = {};
                saveStateToLocalStorage();
                showToast(`تم استيراد ${importedTeachers.length} أستاذ بنجاح من الملف المرفوع!`, "success");
                renderAll();
            } else {
                showToast("لم يتم العثور على بيانات صالحة للاستيراد في الملف.", "warning");
            }
        } catch (error) {
            console.error(error);
            showToast("حدث خطأ أثناء قراءة ملف Excel. يرجى التأكد من الصيغة المعتمدة.", "error");
        }
        
        // تفريغ المدخل لإعادة الاختيار لاحقاً
        e.target.value = "";
    };
    
    reader.readAsBinaryString(file);
}

// ملء الفلتر الديناميكي للمواد
function populateSubjectFilters() {
    const filterSub = document.getElementById("filter-subject");
    const currentVal = filterSub.value;
    filterSub.innerHTML = '<option value="">جميع المواد المُدرّسة</option>';
    
    // جمع المواد الموجودة فعلياً في قاعدة البيانات
    const subjects = [...new Set(state.teachers.map(t => t.subject))].filter(Boolean);
    subjects.forEach(sub => {
        const option = document.createElement("option");
        option.value = sub;
        option.textContent = sub;
        filterSub.appendChild(option);
    });
    
    filterSub.value = currentVal;
}

// 8. عرض جداول الأساتذة والفلترة (Teachers Views)
function renderTabPeriodSelector(tabId) {
    if (tabId === "teachers") {
        const container = document.getElementById("teacher-attendance-period-container");
        if (!container) return;
        if (!state.isGenerated) {
            container.style.display = "none";
            return;
        }
        container.style.display = "flex";
        
        const pillsContainer = document.getElementById("teacher-attendance-period-pills");
        pillsContainer.innerHTML = "";
        
        state.periods.forEach(period => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = `btn btn-sm ${period.id === activePeriodTabId ? 'btn-primary' : 'btn-secondary-outline'}`;
            pill.style.padding = "6px 14px";
            pill.style.borderRadius = "20px";
            pill.style.fontSize = "0.78rem";
            pill.style.fontWeight = "bold";
            pill.style.transition = "all 0.2s ease";
            
            pill.innerHTML = `الفترة ${period.id} (${period.subject || 'مادة غير محددة'})`;
            
            pill.addEventListener("click", () => {
                activePeriodTabId = period.id;
                renderTabPeriodSelector("teachers");
                renderTeachersTable();
            });
            pillsContainer.appendChild(pill);
        });
    } else if (tabId === "students") {
        const container = document.getElementById("student-attendance-period-container");
        if (!container) return;
        if (!state.isGenerated) {
            container.style.display = "none";
            return;
        }
        container.style.display = "flex";
        
        const pillsContainer = document.getElementById("student-attendance-period-pills");
        pillsContainer.innerHTML = "";
        
        state.periods.forEach(period => {
            const pill = document.createElement("button");
            pill.type = "button";
            pill.className = `btn btn-sm ${period.id === activePeriodTabId ? 'btn-primary' : 'btn-secondary-outline'}`;
            pill.style.padding = "6px 14px";
            pill.style.borderRadius = "20px";
            pill.style.fontSize = "0.78rem";
            pill.style.fontWeight = "bold";
            pill.style.transition = "all 0.2s ease";
            
            pill.innerHTML = `الفترة ${period.id} (${period.subject || 'مادة غير محددة'})`;
            
            pill.addEventListener("click", () => {
                activePeriodTabId = period.id;
                renderTabPeriodSelector("students");
                renderStudentsTable();
            });
            pillsContainer.appendChild(pill);
        });
    }
}

function toggleTeacherAttendanceFromTable(teacherId, isPresent, roomNum) {
    toggleAttendanceCheckbox(teacherId, isPresent, roomNum);
    renderTeachersTable();
}

function toggleStudentAttendanceFromTable(studentId, status) {
    if (!state.isGenerated) return;
    
    const assign = state.assignments[activePeriodTabId];
    if (!assign) return;
    
    if (!assign.studentStatus) {
        assign.studentStatus = {};
    }
    
    if (status === "present") {
        delete assign.studentStatus[studentId];
    } else {
        assign.studentStatus[studentId] = status;
    }
    
    saveStateToLocalStorage();
    renderStudentsTable();
    renderDashboardStats();
}

function renderTeachersTable() {
    const tbody = document.getElementById("teachers-list-body");
    tbody.innerHTML = "";
    
    // رندرة شريط الفترات التفاعلي عند عرض الجدول
    renderTabPeriodSelector("teachers");
    
    const searchVal = document.getElementById("search-teacher").value.toLowerCase().trim();
    const filterLvl = document.getElementById("filter-level").value;
    const filterSub = document.getElementById("filter-subject").value;
    
    // فلترة القائمة
    const filtered = state.teachers.filter(teacher => {
        const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
        const matchesSearch = fullName.includes(searchVal) || teacher.subject.toLowerCase().includes(searchVal);
        const matchesLevel = !filterLvl || teacher.level === filterLvl;
        const matchesSub = !filterSub || teacher.subject === filterSub;
        return matchesSearch && matchesLevel && matchesSub;
    });
    
    // حسابات الترقيم (Pagination)
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / paginationLimit) || 1;
    
    if (currentPaginationPage > totalPages) currentPaginationPage = totalPages;
    if (currentPaginationPage < 1) currentPaginationPage = 1;
    
    const startIdx = (currentPaginationPage - 1) * paginationLimit;
    const endIdx = Math.min(startIdx + paginationLimit, totalCount);
    
    const paginatedData = filtered.slice(startIdx, endIdx);
    
    // تحديث أزرار ونصوص الترقيم
    document.getElementById("pagination-info").textContent = `عرض ${totalCount > 0 ? startIdx + 1 : 0} إلى ${endIdx} من إجمالي ${totalCount} أستاذ`;
    document.getElementById("current-page").textContent = currentPaginationPage;
    document.getElementById("prev-page").disabled = currentPaginationPage === 1;
    document.getElementById("next-page").disabled = currentPaginationPage === totalPages;
    
    if (paginatedData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="table-empty-state">
                    <i data-lucide="database-backup"></i>
                    <p>لا توجد نتائج مطابقة لبحثك أو أن قاعدة البيانات فارغة.</p>
                </td>
            </tr>
        `;
        lucide.createIcons();
        return;
    }
    
    paginatedData.forEach(teacher => {
        const tr = document.createElement("tr");
        
        let levelBadgeClass = "badge-level-primary";
        if (teacher.level === "متوسط") levelBadgeClass = "badge-level-middle";
        else if (teacher.level === "ثانوي") levelBadgeClass = "badge-level-high";
        
        let statusBadge = "";
        if (state.isGenerated) {
            const assign = state.assignments[activePeriodTabId];
            const isAbsent = assign && assign.absentLog && assign.absentLog[teacher.id];
            
            let assignedRoomNum = null;
            if (assign) {
                const roomAssign = assign.main.find(r => r.proctors.includes(teacher.id));
                if (roomAssign) assignedRoomNum = roomAssign.roomNum;
            }
            
            statusBadge = `
                <div class="status-group" style="display:inline-flex; gap:4px; padding:2px; background:rgba(255,255,255,0.02); border-radius:4px;">
                    <button type="button" class="status-btn ${!isAbsent ? 'active' : ''}" data-status="present" style="padding: 2px 8px; font-size: 0.72rem;" onclick="toggleTeacherAttendanceFromTable('${teacher.id}', true, ${assignedRoomNum})">حاضر</button>
                    <button type="button" class="status-btn ${isAbsent ? 'active' : ''}" data-status="absent" style="padding: 2px 8px; font-size: 0.72rem;" onclick="toggleTeacherAttendanceFromTable('${teacher.id}', false, ${assignedRoomNum})">غائب ❌</button>
                </div>
            `;
        } else {
            statusBadge = teacher.isActive !== false
                ? `<span class="badge-status badge-status-present" style="cursor:pointer;" onclick="toggleTeacherStatus('${teacher.id}')">نشط (حاضر)</span>`
                : `<span class="badge-status badge-status-absent" style="cursor:pointer;" onclick="toggleTeacherStatus('${teacher.id}')">مستبعد (غائب)</span>`;
        }
        
        const specialBadge = `<span class="badge-special-code" style="background: rgba(168, 85, 247, 0.12); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.25); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 0.82rem; margin-right: 8px; font-weight: bold; display: inline-block;">[رقم: ${teacher.specialCode || ''}]</span>`;
        tr.innerHTML = `
            <td style="text-align: right; font-weight: 600;">${teacher.firstName} ${teacher.lastName} ${specialBadge}</td>
            <td style="text-align: right;"><span class="badge-level ${levelBadgeClass}">${teacher.level}</span></td>
            <td style="text-align: right;"><span class="badge-subject">${teacher.subject}</span></td>
            <td style="text-align: right;">${statusBadge}</td>
            <td style="text-align: left; font-weight: 700; font-family: monospace; font-size: 1rem;">${teacher.assignedCount} فترات</td>
            <td style="text-align: left;">
                <button class="btn btn-sm btn-secondary" onclick="openEditTeacherModal('${teacher.id}')">
                    <i data-lucide="edit-3"></i>
                </button>
                <button class="btn btn-sm btn-text-danger" onclick="deleteTeacherAction('${teacher.id}')">
                    <i data-lucide="trash-2"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    lucide.createIcons();
}

function toggleTeacherStatus(id) {
    const teacher = state.teachers.find(t => t.id === id);
    if (teacher) {
        teacher.isActive = teacher.isActive === false ? true : false;
        state.isGenerated = false; // يلغي التوزيع الحالي بسبب تغير البيانات
        state.assignments = {};
        saveStateToLocalStorage();
        renderAll();
        showToast(`تم تغيير حالة الأستاذ ${teacher.firstName} ${teacher.lastName} إلى: ${teacher.isActive !== false ? 'نشط (حاضر)' : 'مستبعد (غائب)'}.`, "info");
    }
}

// 9. عرض وإدارة إعدادات الامتحان (Exam Settings Page)
function renderExamSettingsTab() {
    // رندرة الهوية العامة واللوغو المخصص أولاً
    renderIdentitySettings();

    // ملء الإعدادات الرقمية
    document.getElementById("room-count").value = state.settings.roomCount;
    document.getElementById("proctors-per-room").value = state.settings.proctorsPerRoom;
    document.getElementById("reserve-rate-mode").value = state.settings.reserveMode;
    document.getElementById("fixed-reserve-count").value = state.settings.fixedReserveCount;
    
    document.getElementById("fixed-reserve-group").style.display = state.settings.reserveMode === "fixed" ? "block" : "none";
    
    // بناء جدول فترات سير الامتحان والمواد ديناميكياً
    const container = document.getElementById("schedule-settings-list");
    container.innerHTML = "";
    
    state.periods.forEach(period => {
        const div = document.createElement("div");
        div.className = "schedule-period-item";
        
        // بناء قائمة المواد من القائمة الافتراضية
        let selectHtml = `<select class="period-subject-select" data-period-id="${period.id}">`;
        STANDARD_SUBJECTS.forEach(sub => {
            const selected = period.subject === sub ? "selected" : "";
            selectHtml += `<option value="${sub}" ${selected}>${sub}</option>`;
        });
        selectHtml += "</select>";
        
        div.innerHTML = `
            <div class="period-info-label">
                <span class="period-name">الفترة ${period.id}: ${period.day} (${period.time})</span>
                <span class="period-time">جدولة حراسة البكالوريا</span>
            </div>
            <div>
                ${selectHtml}
            </div>
        `;
        container.appendChild(div);
    });
    
    // رندرة جدول المستخدمين والمستفيدين أيضاً
    renderUsersTable();
}

function handleSettingsSubmit(e) {
    e.preventDefault();
    
    const roomCount = parseInt(document.getElementById("room-count").value);
    const proctorsPerRoom = parseInt(document.getElementById("proctors-per-room").value);
    const reserveMode = document.getElementById("reserve-rate-mode").value;
    const fixedReserveCount = parseInt(document.getElementById("fixed-reserve-count").value);
    
    state.settings = {
        ...state.settings,
        roomCount: roomCount,
        proctorsPerRoom: proctorsPerRoom,
        reserveMode: reserveMode,
        fixedReserveCount: fixedReserveCount
    };
    
    // تحديث المواد الممتحنة في الفترات من القوائم
    const selects = document.querySelectorAll(".period-subject-select");
    selects.forEach(select => {
        const periodId = parseInt(select.getAttribute("data-period-id"));
        const periodIndex = state.periods.findIndex(p => p.id === periodId);
        if (periodIndex !== -1) {
            state.periods[periodIndex].subject = select.value;
        }
    });
    
    state.isGenerated = false; // يلغي التوزيع الحالي بسبب تغير الإعدادات
    state.assignments = {};
    
    saveStateToLocalStorage();
    showToast("تم حفظ الإعدادات بنجاح! يرجى إعادة تشغيل التوزيع الآلي لتطبيقها.");
    renderAll();
}

// 10. خوارزمية التوزيع الذكي الفعالة (The Invigilator Smart Solver)
function runDistributionAction() {
    const activeTeachers = state.teachers.filter(t => t.isActive !== false);
    const N = activeTeachers.length;
    const R = state.settings.roomCount;
    const K = state.settings.settings?.proctorsPerRoom || state.settings.proctorsPerRoom; // توافق للمتغير
    const M = R * K; // الاحتياج الكلي للفترة
    
    if (state.teachers.length === 0) {
        showToast("لا يمكن إجراء التوزيع! قاعدة بيانات الأساتذة فارغة.", "error");
        switchTab("teachers");
        return;
    }
    
    if (M > N) {
        showToast(`عجز حاد! عدد الأساتذة المتاحين والنشطين (${N}) أقل من إجمالي الاحتياج للقاعات في الفترة الواحدة (${M}). يرجى زيادة الأساتذة أو تنشيط المستبعدين.`, "error");
        return;
    }
    
    // تشغيل الخوارزمية الذكية مع المحاكاة المتكررة للحصول على أفضل توازن عادل
    const success = solveInvigilationDistribution();
    
    if (success) {
        state.isGenerated = true;
        
        // حساب الأنصبة الفردية وتحديث عدادات الأساتذة
        calculateAssignedCounts();
        
        saveStateToLocalStorage();
        showToast("تم توليد جدول توزيع الحراس والاحتياط بنجاح وبأقصى درجات العدالة الممكنة!", "success");
        renderAll();
    } else {
        showToast("فشلت الخوارزمية في إيجاد توزيع متوافق بسبب تداخل شديد للتخصصات أو قيود ضيقة جداً. حاول زيادة عدد الأساتذة أو تعديل المواد.", "error");
    }
}

// الخوارزمية: محاكمة 200 حل عشوائي واختيار الأفضل ذو التباين الأقل (العدالة القصوى)
function solveInvigilationDistribution() {
    const activeTeachers = state.teachers.filter(t => t.isActive !== false);
    const N = activeTeachers.length;
    const R = state.settings.roomCount;
    const K = state.settings.proctorsPerRoom;
    const M = R * K;
    
    let bestAssignments = null;
    let bestScore = Infinity;
    
    // عدد محاولات المحاكاة
    const trials = 200;
    
    for (let t = 0; t < trials; t++) {
        const trialAssignments = {};
        const teacherWorkloads = {};
        activeTeachers.forEach(teacher => { teacherWorkloads[teacher.id] = 0; });
        
        let trialFailed = false;
        
        // تشكيل التوزيع لكل فترة من الفترات التسعة
        for (let p = 1; p <= 9; p++) {
            const period = state.periods.find(pe => pe.id === p);
            const S_p = period.subject;
            
            // تصفية الأساتذة المؤهلين لهذه الفترة (لا يوجد تعارض تخصص)
            const eligibleTeachers = activeTeachers.filter(teacher => {
                // الأساتذة الابتدائي معفيون من تعارض التخصص
                if (teacher.level === "ابتدائي") return true;
                // يمنع حراسة مادة تخصص المتوسط والثانوي
                return teacher.subject !== S_p;
            });
            
            if (eligibleTeachers.length < M) {
                trialFailed = true;
                break; // فشل في التغطية
            }
            
            // فرز الأساتذة المؤهلين حسب عبء العمل الحالي (تصاعدياً) لتحقيق العدالة وتكافؤ الفرص
            // عند تكافؤ العبء، يتم خلط الأساتذة عشوائياً لتوفير تدوير مثالي في الاحتياط وفي الفترات
            eligibleTeachers.sort((a, b) => {
                const wa = teacherWorkloads[a.id];
                const wb = teacherWorkloads[b.id];
                if (wa !== wb) return wa - wb;
                return Math.random() - 0.5; // خلط عشوائي عند التساوي
            });
            
            // اختيار الحراس الأساسيين
            const mainProctors = eligibleTeachers.slice(0, M);
            // الباقي يوضع في الاحتياط
            const reserveProctors = eligibleTeachers.slice(M);
            
            // تحديث أعباء العمل للأساسيين المختارين في هذه المحاكاة
            mainProctors.forEach(pProc => {
                teacherWorkloads[pProc.id]++;
            });
            
            // تخصيص القاعات
            const mainRooms = [];
            for (let roomIdx = 0; roomIdx < R; roomIdx++) {
                const roomProctors = mainProctors.slice(roomIdx * K, (roomIdx + 1) * K).map(p => p.id);
                mainRooms.push({
                    roomNum: roomIdx + 1,
                    proctors: roomProctors
                });
            }
            
            trialAssignments[p] = {
                main: mainRooms,
                reserves: reserveProctors.map(p => p.id),
                absentLog: {},
                absentReplacements: {}
            };
        }
        
        if (trialFailed) continue;
        
        // تقييم جودة المحاكاة (حساب درجة التفاوت والعدالة)
        // نريد أن تكون الأنصبة متقاربة جداً (3-4 فترات)، والهدف تقليص التباين (Variance)
        const workloads = Object.values(teacherWorkloads);
        const avg = workloads.reduce((sum, val) => sum + val, 0) / N;
        
        let score = 0;
        let quotaExceeded = false;
        
        workloads.forEach(w => {
            score += Math.pow(w - avg, 2); // مجموع مربعات التفاوت
            
            // فرض عقوبة شديدة على الحلول التي تتجاوز فيها الأنصبة 4 فترات (إذا كان العدد متوفراً)
            // النصاب المستهدف 3-4، لكن إذا كان N كبيراً فقد يكون النصاب أقل، لذلك نقيد الحد الأقصى
            if (w > 4) {
                score += 1000; // عقوبة تجاوز الحد المستهدف
                quotaExceeded = true;
            }
            if (w < 2 && avg >= 2.5) {
                score += 500; // عقوبة خمول لبعض الأساتذة بينما الآخرون يرهقون
            }
        });
        
        if (score < bestScore) {
            bestScore = score;
            bestAssignments = trialAssignments;
        }
    }
    
    if (bestAssignments) {
        state.assignments = bestAssignments;
        return true;
    }
    
    return false;
}

// دالة حساب الأنصبة وتحديثها بالأساتذة
function calculateAssignedCounts() {
    // تصفير العدادات أولاً
    state.teachers.forEach(t => t.assignedCount = 0);
    
    if (!state.isGenerated) return;
    
    for (let pId in state.assignments) {
        const periodAssign = state.assignments[pId];
        if (!periodAssign) continue;
        
        // 1. حساب الحراس الأساسيين والبدلاء
        periodAssign.main.forEach(room => {
            room.proctors.forEach(pId => {
                const isAbsent = periodAssign.absentLog[pId];
                const replacementId = periodAssign.absentReplacements[pId];
                
                if (isAbsent) {
                    // الأستاذ الغائب لا يحصل على فترة حراسة
                    // الأستاذ البديل (إذا وجد) يحصل على فترة حراسة
                    if (replacementId) {
                        const repTeacher = state.teachers.find(t => t.id === replacementId);
                        if (repTeacher) repTeacher.assignedCount++;
                    }
                } else {
                    // الأستاذ الحاضر والنشط يحصل على فترة حراسة
                    const teacher = state.teachers.find(t => t.id === pId);
                    if (teacher) teacher.assignedCount++;
                }
            });
        });
        
        // 2. حساب الأساتذة الاحتياطيين الحاضرين (الذين لم يسجلوا كغائبين ولم يعينوا كبدلاء)
        periodAssign.reserves.forEach(rId => {
            const isAbsent = periodAssign.absentLog[rId];
            if (!isAbsent) {
                const teacher = state.teachers.find(t => t.id === rId);
                if (teacher) teacher.assignedCount++;
            }
        });
    }
}

// 11. لوحة التحكم والتحليل البياني (Dashboard Stats & Charts)
function renderDashboardStats() {
    const N = state.teachers.length;
    const R = state.settings.roomCount;
    const K = state.settings.proctorsPerRoom;
    const M = R * K;
    
    document.getElementById("stat-total-teachers").textContent = N;
    document.getElementById("stat-total-rooms").textContent = R;
    
    // ط­ط³ط§ط¨ ط§ظ„ط؛ظٹط§ط¨ط§طھ ط§ظ„ط¥ط¬ظ…ط§ظ„ظٹط© (ط§ظ„ط£ط³ط§طھط°ط© ظˆط§ظ„ط·ظ„ط§ط¨)
    let totalAbsences = 0;
    if (state.isGenerated) {
        for (let pId in state.assignments) {
            totalAbsences += Object.keys(state.assignments[pId].absentLog || {}).length;
            const studentStatus = state.assignments[pId].studentStatus || {};
            for (let sId in studentStatus) {
                if (studentStatus[sId] === "absent") {
                    totalAbsences++;
                }
            }
        }
    }
    document.getElementById("stat-total-absences").textContent = totalAbsences;
    
    // حساب التغطية والأنصبة
    if (state.isGenerated) {
        document.getElementById("stat-coverage-rate").textContent = "100%";
        document.getElementById("stat-coverage-rate").className = "metric-number text-success";
        
        document.getElementById("dist-status-box").className = "distribution-status-box border-success bg-success-glow";
        document.getElementById("dist-status-indicator").className = "status-indicator text-success";
        document.getElementById("dist-status-indicator").innerHTML = '<i data-lucide="check-circle"></i><span>جدول الحراسة نشط وجاهز.</span>';
        document.getElementById("dist-status-desc").textContent = "تم إعداد وتأكيد توزيع الحراس بالكامل للفترات التسعة. يمكنك طباعة وتصدير الكشوف أو تعويض الغيابات الفترية.";
        
        // تعبئة البيانات السريعة
        document.getElementById("qs-required-main").textContent = M;
        
        let avgReserves = 0;
        for (let pId in state.assignments) {
            avgReserves += state.assignments[pId].reserves.length;
        }
        avgReserves = Math.round(avgReserves / 9);
        document.getElementById("qs-average-reserves").textContent = avgReserves;
        
        const fairAvg = ((9 * M) / N).toFixed(1);
        document.getElementById("qs-fair-quota").textContent = `${fairAvg} فترات حراسة`;
    } else {
        document.getElementById("stat-coverage-rate").textContent = "0%";
        document.getElementById("stat-coverage-rate").className = "metric-number text-danger";
        
        document.getElementById("dist-status-box").className = "distribution-status-box border-warning bg-warning-glow";
        document.getElementById("dist-status-indicator").className = "status-indicator text-warning";
        document.getElementById("dist-status-indicator").innerHTML = '<i data-lucide="alert-circle"></i><span>التوزيع الآلي غير نشط!</span>';
        document.getElementById("dist-status-desc").textContent = "يرجى الضغط على زر التوزيع الآلي الذكي لبناء جدول الحراسة.";
        
        document.getElementById("qs-required-main").textContent = M;
        document.getElementById("qs-average-reserves").textContent = Math.max(0, N - M);
        document.getElementById("qs-fair-quota").textContent = N > 0 ? `${((9 * M) / N).toFixed(1)} فترات` : "0 فترات";
    }
}

// رسم الرسم البياني المخصص لتوزيع الأنصبة باستخدام Chart.js
function renderWorkloadChart() {
    const ctx = document.getElementById("workloadChart").getContext("2d");
    
    // حساب توزيع الأعباء (كم أستاذ لديه 0 فترات، 1 فترة، 2، 3، 4، إلخ)
    const distribution = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, "5+": 0 };
    
    state.teachers.forEach(teacher => {
        const count = teacher.assignedCount;
        if (count >= 5) distribution["5+"]++;
        else distribution[count]++;
    });
    
    const labels = ["0 فترات", "فترة واحدة", "فترتان", "3 فترات", "4 فترات", "+5 فترات"];
    const datasetData = [
        distribution[0],
        distribution[1],
        distribution[2],
        distribution[3],
        distribution[4],
        distribution["5+"]
    ];
    
    if (workloadChartInstance) {
        workloadChartInstance.destroy();
    }
    
    // تصميم ألوان ورسومات بيانية فاخرة متناسقة مع الواجهة الداكنة
    workloadChartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "عدد الأساتذة الحراس",
                data: datasetData,
                backgroundColor: [
                    "rgba(107, 114, 128, 0.4)", // 0 فترات (رمادي)
                    "rgba(6, 182, 212, 0.5)",  // 1 فترات (سيان)
                    "rgba(59, 130, 246, 0.5)",  // 2 فترات (أزرق)
                    "rgba(16, 185, 129, 0.7)",  // 3 فترات (أخضر مستهدف)
                    "rgba(124, 58, 237, 0.7)",  // 4 فترات (بنفسجي مستهدف)
                    "rgba(239, 68, 68, 0.6)"   // 5 فترات (أحمر)
                ],
                borderColor: [
                    "rgba(107, 114, 128, 0.8)",
                    "rgba(6, 182, 212, 0.9)",
                    "rgba(59, 130, 246, 0.9)",
                    "rgba(16, 185, 129, 0.9)",
                    "rgba(124, 58, 237, 0.9)",
                    "rgba(239, 68, 68, 0.9)"
                ],
                borderWidth: 1.5,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    rtl: true,
                    titleFont: { family: "Cairo" },
                    bodyFont: { family: "Cairo" }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: "rgba(255, 255, 255, 0.05)"
                    },
                    ticks: {
                        color: "#9ca3af",
                        font: { family: "Cairo", size: 10 }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: "#f3f4f6",
                        font: { family: "Cairo", size: 11, weight: "bold" }
                    }
                }
            }
        }
    });
}

// 12. عرض صفحة توزيع الحراسة (Distribution Results Page)
function renderDistributionTab() {
    if (!state.isGenerated) {
        document.getElementById("distribution-results-area").style.display = "none";
        return;
    }
    
    document.getElementById("distribution-results-area").style.display = "block";
    
    // بناء قائمة التصفح للفترات التسعة على اليمين
    const periodList = document.getElementById("period-nav-list");
    periodList.innerHTML = "";
    
    state.periods.forEach(period => {
        const li = document.createElement("li");
        li.className = `period-nav-item ${period.id === activePeriodTabId ? "active" : ""}`;
        li.setAttribute("data-period-id", period.id);
        
        li.innerHTML = `
            <div class="p-nav-title">الفترة ${period.id} (${period.time})</div>
            <div class="p-nav-subject">${period.subject}</div>
        `;
        
        li.addEventListener("click", () => {
            activePeriodTabId = period.id;
            renderDistributionTab();
        });
        
        periodList.appendChild(li);
    });
    
    // جلب معلومات الفترة المحددة وعرضها
    const selectedPeriod = state.periods.find(p => p.id === activePeriodTabId);
    const assign = state.assignments[activePeriodTabId];
    
    document.getElementById("res-period-subject").textContent = selectedPeriod.subject;
    
    const K = state.settings.proctorsPerRoom;
    const R = state.settings.roomCount;
    const mainCount = assign.main.reduce((sum, room) => sum + room.proctors.length, 0);
    
    document.getElementById("res-period-main-count").textContent = `${mainCount} حارس (${R} قاعات)`;
    document.getElementById("res-period-reserve-count").textContent = `${assign.reserves.length} حراس بالاحتياط`;
    
    document.getElementById("badge-main-proctors-count").textContent = mainCount;
    document.getElementById("badge-reserve-proctors-count").textContent = assign.reserves.length;
    
    // ملء الأساتذة الأساسيين في شبكة القاعات الموزعة
    const roomsGrid = document.getElementById("rooms-distribution-grid");
    roomsGrid.innerHTML = "";
    
    assign.main.forEach(room => {
        const div = document.createElement("div");
        div.className = "room-card";
        
        let proctorsHtml = "";
        room.proctors.forEach(pId => {
            const teacher = state.teachers.find(t => t.id === pId);
            if (!teacher) return;
            
            // مؤشر الطور التعليمي
            let pliClass = "pli-primary";
            if (teacher.level === "متوسط") pliClass = "pli-middle";
            else if (teacher.level === "ثانوي") pliClass = "pli-high";
            
            // شارة الغياب والتعويض
            const isAbsent = assign.absentLog[pId];
            const replacementId = assign.absentReplacements[pId];
            
            let statusBadge = "";
            let itemStyle = "";
            let teacherDisplay = `${teacher.firstName} ${teacher.lastName} <strong style="color: #a855f7; font-family: monospace; font-size: 1.05rem; margin-right: 6px;">[${teacher.specialCode || ''}]</strong>`;
            let subjectDisplay = teacher.subject;
            
            // الكوشاج التفاعلي المدمج
            const checkedAttr = !isAbsent ? "checked" : "";
            const checkboxHtml = `
                <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; user-select:none; font-size: 0.8rem; color: ${!isAbsent ? '#10b981' : '#ef4444'}; font-weight: ${!isAbsent ? 'bold' : 'normal'};">
                    <input type="checkbox" ${checkedAttr} onchange="toggleAttendanceCheckbox('${pId}', this.checked, ${room.roomNum})" style="width:14px; height:14px; cursor:pointer; accent-color:#10b981;">
                    <span>${!isAbsent ? 'حاضر ✔️' : 'غائب ❌'}</span>
                </label>
            `;
            
            let replacementHtml = "";
            if (isAbsent) {
                itemStyle = "border-right-color: var(--danger); opacity: 0.85;";
                if (replacementId) {
                    const repTeacher = state.teachers.find(t => t.id === replacementId);
                    const repName = repTeacher ? `${repTeacher.firstName} ${repTeacher.lastName} [${repTeacher.specialCode || ''}]` : "البديل";
                    replacementHtml = `
                        <div style="font-size: 0.72rem; color: #3b82f6; display: flex; justify-content: space-between; align-items: center; margin-top: 4px; padding: 2px 6px; background: rgba(59, 130, 246, 0.1); border-radius: 4px; border: 1px solid rgba(59, 130, 246, 0.15);">
                            <span>البديل: <strong>${repName}</strong></span>
                            <button type="button" class="btn btn-xs btn-text-danger" onclick="cancelReplacementAction('${pId}')" style="padding: 0 4px; font-size: 10px; min-height: 18px;">إلغاء</button>
                        </div>
                    `;
                } else {
                    replacementHtml = `
                        <div style="margin-top: 6px;">
                            <button type="button" class="btn btn-xs btn-success" onclick="suggestReplacementModal('${pId}', ${room.roomNum})" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 4px; font-size: 0.7rem; padding: 4px;">
                                <i data-lucide="user-check" style="width: 12px; height: 12px;"></i>
                                <span>تعيين بديل</span>
                            </button>
                        </div>
                    `;
                }
            }
            
            proctorsHtml += `
                <div class="proctor-item" style="${itemStyle} padding: 8px; margin-bottom: 6px; background: rgba(255,255,255,0.015); border: 1px solid rgba(255,255,255,0.05); border-radius: 4px; border-right: 3px solid ${isAbsent ? 'var(--danger)' : 'var(--color-primary)'};">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="proctor-name" style="font-weight: 600;">${teacherDisplay}</span>
                        <span class="proctor-subject" style="font-size: 0.75rem; color: var(--text-muted);">${subjectDisplay}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                        ${checkboxHtml}
                    </div>
                    ${replacementHtml}
                </div>
            `;
        });
        
        div.innerHTML = `
            <div class="room-card-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 6px;">
                <h4 style="margin: 0; color: #fff;">القاعة ${String(room.roomNum).padStart(2, '0')}</h4>
                <button class="btn btn-xs btn-secondary-outline" onclick="openRoomCandidatesModal(${room.roomNum})">المترشحين</button>
            </div>
            <div class="room-proctors">
                ${proctorsHtml}
            </div>
        `;
        roomsGrid.appendChild(div);
    });
    // 2. رندرة الأساتذة الاحتياطيين
    assign.reserves.forEach((rId, idx) => {
        const teacher = state.teachers.find(t => t.id === rId);
        if (!teacher) return;
        
        const isAbsent = assign.absentLog[rId];
        
        const tr = document.createElement("tr");
        tr.style.borderBottom = "1px solid rgba(255,255,255,0.05)";
        
        // الاسم والدور
        let roleBadge = `<span class="badge-level badge-level-middle" style="font-size:0.75rem; padding: 2px 6px; background: rgba(167,139,250,0.1); color:#a78bfa; border:1px solid rgba(167,139,250,0.2);">احتياط #${idx+1}</span>`;
        let nameHtml = `<div style="display:flex; flex-direction:column; gap:4px;">
            <span style="font-weight:600; color:#fff;">${teacher.firstName} ${teacher.lastName}</span>
            <div>${roleBadge}</div>
        </div>`;
        
        // الطور والتخصص
        let levelHtml = `<span style="font-size:0.85rem; color:var(--text-muted);">${teacher.level} | ${teacher.subject}</span>`;
        
        // مربع الاختيار لتوقيع الحضور
        const checkedAttr = !isAbsent ? "checked" : "";
        let checkboxHtml = `
            <label style="display:inline-flex; align-items:center; gap:8px; cursor:pointer; user-select:none; color: ${!isAbsent ? '#10b981' : '#9ca3af'}; font-weight: ${!isAbsent ? 'bold' : 'normal'};">
                <input type="checkbox" ${checkedAttr} onchange="toggleAttendanceCheckbox('${rId}', this.checked)" style="width:18px; height:18px; cursor:pointer; accent-color:#10b981;">
                <span>${!isAbsent ? 'حاضر ✔️' : 'غائب ❌'}</span>
            </label>
        `;
        
        // حالة الاحتياط
        let coverageHtml = "";
        if (!isAbsent) {
            coverageHtml = `<span class="badge-status badge-status-present" style="background: rgba(167,139,250,0.15); color:#a78bfa; border:1px solid rgba(167,139,250,0.2);">متاح في الاحتياط</span>`;
        } else {
            coverageHtml = `<span class="badge-status badge-status-absent" style="background: rgba(107,114,128,0.15); color:#9ca3af; border:1px solid rgba(107,114,128,0.2);">غائب بالاحتياط</span>`;
        }
        
        let actionHtml = `<span style="font-size:0.8rem; color:var(--text-muted);">رصيد الفترات: ${teacher.assignedCount}</span>`;
        
        tr.innerHTML = `
            <td style="text-align: right; padding: 12px 8px;">${nameHtml}</td>
            <td style="text-align: right; padding: 12px 8px;">${levelHtml}</td>
            <td style="text-align: right; padding: 12px 8px;">${checkboxHtml}</td>
            <td style="text-align: right; padding: 12px 8px;">${coverageHtml}</td>
            <td style="text-align: left; padding: 12px 8px;">${actionHtml}</td>
        `;
        tbody.appendChild(tr);
    });
    
    // تهيئة قائمة اختيار قاعة التلاميذ ورندرة جدولهم للفترة
    populateAbsRoomSelect();
    renderAbsenceStudentsTable();
    
    lucide.createIcons();
}

// نافذة اقتراح البدلاء الذكية (تصفية الاحتياطيين الحاضرين فقط)
function suggestReplacementModal(absenteeId, roomNum) {
    const teacher = state.teachers.find(t => t.id === absenteeId);
    if (!teacher) return;
    
    document.getElementById("abs-modal-name").textContent = `${teacher.firstName} ${teacher.lastName}`;
    document.getElementById("abs-modal-meta").textContent = `${teacher.level} | ${teacher.subject}`;
    document.getElementById("abs-modal-room").textContent = `القاعة رقم ${roomNum}`;
    
    const assign = state.assignments[activePeriodTabId];
    const period = state.periods.find(p => p.id === activePeriodTabId);
    
    // البحث عن بدلاء من قائمة الاحتياط بشرط حضورهم الفعلي
    const candidates = [];
    
    assign.reserves.forEach(cId => {
        const candidate = state.teachers.find(t => t.id === cId);
        if (!candidate) return;
        
        // 1. يجب أن يكون الأستاذ الاحتياطي حاضراً حالياً (غير مسجل كغائب)
        if (assign.absentLog[cId]) return;
        
        // 2. التحقق من تعارض المادة الممتحنة (أستاذ التخصص لا يحرس مادته في المتوسط/الثانوي)
        if (candidate.level !== "ابتدائي" && candidate.subject === period.subject) return;
        
        candidates.push(candidate);
    });
    
    // فرز المرشحين تصاعدياً حسب عدد فترات الحراسة المنجزة لضمان العدالة
    candidates.sort((a, b) => a.assignedCount - b.assignedCount);
    
    const container = document.getElementById("suggestions-list-container");
    container.innerHTML = "";
    
    if (candidates.length === 0) {
        container.innerHTML = `
            <div class="no-replacements-alert">
                <p>عذراً! لا يوجد أساتذة متاحون حالياً في قائمة الاحتياط الحاضرين خاليين من تعارض التخصص لهذه الفترة.</p>
            </div>
        `;
    } else {
        candidates.forEach(cand => {
            const div = document.createElement("div");
            div.className = "suggestion-item";
            
            div.innerHTML = `
                <div class="sug-proctor-info" style="text-align: right;">
                    <span class="sug-proctor-name">${cand.firstName} ${cand.lastName}</span>
                    <span class="sug-proctor-meta">${cand.level} | تخصص: ${cand.subject}</span>
                </div>
                <div class="sug-action-area">
                    <span class="sug-quota-info">${cand.assignedCount} فترات حراسة</span>
                    <button class="sug-btn-select" onclick="confirmReplacementAction('${absenteeId}', '${cand.id}', ${roomNum})">
                        تأكيد التعيين
                    </button>
                </div>
            `;
            container.appendChild(div);
        });
    }
    
    document.getElementById("modal-replace-proctor").classList.add("active");
}

function closeReplaceModal() {
    document.getElementById("modal-replace-proctor").classList.remove("active");
    renderDistributionTab();
}

// تأكيد تعويض الغائب ببديل
function confirmReplacementAction(absenteeId, replacementId, roomNum) {
    const assign = state.assignments[activePeriodTabId];
    
    // تسجيل التعويض
    assign.absentReplacements[absenteeId] = replacementId;
    
    // إزالة البديل من قائمة الاحتياط لهذه الفترة حتى لا يعين مرتين
    assign.reserves = assign.reserves.filter(id => id !== replacementId);
    
    // زيادة العداد للأستاذ البديل
    const repTeacher = state.teachers.find(t => t.id === replacementId);
    if (repTeacher) {
        repTeacher.assignedCount++;
    }
    
    saveStateToLocalStorage();
    showToast(`تم تعيين الأستاذ ${repTeacher ? repTeacher.firstName + " " + repTeacher.lastName : ""} كبديل عادل بنجاح وتحديث العدادات.`, "success");
    
    closeReplaceModal();
    renderDistributionTab();
}

// 14. تصدير التقارير كـ PDF وتجهيز النماذج الفاخرة للطباعة
// دالة مساعدة لتوليد كود HTML للتوزيع للفترة بشكل منسق وجاهز للطباعة والـ PDF
function generatePrintPeriodHTML(periodId, isPdfMode = false) {
    const selectedPeriod = state.periods.find(p => p.id === periodId);
    const assign = state.assignments[periodId];
    if (!assign) return "";

    const K = state.settings.proctorsPerRoom;
    const R = state.settings.roomCount;

    // بناء ترويسة الجدول ديناميكياً بناءً على عدد الحراس في القاعة K
    let ths = `<th style="padding: 10px; text-align: right; font-weight: bold; border-left: 1px solid #000; width: 15%;">القاعة</th>`;
    for (let i = 1; i <= K; i++) {
        const title = i === 1 ? "الأستاذ الأول (مسؤول القاعة)" : (i === 2 ? "الأستاذ الثاني" : (i === 3 ? "الأستاذ الثالث" : `الأستاذ الحارس ${i}`));
        ths += `<th style="padding: 10px; text-align: right; font-weight: bold; border-left: ${i === K ? 'none' : '1px solid #000'};">${title}</th>`;
    }

    // بناء أسطر الجدول للقاعات
    let roomsRows = "";
    assign.main.forEach(room => {
        let cells = `<td style="padding: 10px; text-align: right; font-weight: bold; border-left: 1px solid #000; font-size: 13px;">القاعة رقم ${room.roomNum}</td>`;
        for (let i = 0; i < K; i++) {
            const pId = room.proctors[i];
            let cellContent = "-";
            if (pId) {
                const isAbsent = assign.absentLog[pId];
                const replacementId = assign.absentReplacements[pId];
                if (isAbsent) {
                    if (replacementId) {
                        const repTeacher = state.teachers.find(t => t.id === replacementId);
                        cellContent = repTeacher ? `${repTeacher.firstName} ${repTeacher.lastName} <strong style="color:#7c3aed; font-family:monospace;">[${repTeacher.specialCode || ''}]</strong> <span style="color:#059669; font-size:11px; font-weight:bold;">(بديل)</span>` : "(غائب)";
                    } else {
                        cellContent = `<span style="color:#ef4444; font-weight:bold;">(غائب - لم يعوض)</span>`;
                    }
                } else {
                    const teacher = state.teachers.find(t => t.id === pId);
                    if (teacher) {
                        cellContent = `${teacher.firstName} ${teacher.lastName} <strong style="color:#7c3aed; font-family:monospace;">[${teacher.specialCode || ''}]</strong> <span style="color:#6b7280; font-size:11px;">(${teacher.level})</span>`;
                    }
                }
            }
            cells += `<td style="padding: 10px; text-align: right; border-left: ${i === K - 1 ? 'none' : '1px solid #000'}; font-size: 13px;">${cellContent}</td>`;
        }
        roomsRows += `<tr style="border-bottom: 1px solid #000;">${cells}</tr>`;
    });

    // بناء جدول الاحتياط
    let reservesRows = "";
    assign.reserves.forEach((pId, index) => {
        const teacher = state.teachers.find(t => t.id === pId);
        if (teacher) {
            reservesRows += `
                <tr style="border-bottom: 1px solid #000;">
                    <td style="padding: 8px; text-align: right; border-left: 1px solid #000;">#${index + 1}</td>
                    <td style="padding: 8px; text-align: right; border-left: 1px solid #000; font-weight: 600;">${teacher.firstName} ${teacher.lastName} <strong style="color:#7c3aed; font-family:monospace;">[${teacher.specialCode || ''}]</strong></td>
                    <td style="padding: 8px; text-align: right; border-left: 1px solid #000;">${teacher.level}</td>
                    <td style="padding: 8px; text-align: right;">${teacher.subject}</td>
                </tr>
            `;
        }
    });

    if (assign.reserves.length === 0) {
        reservesRows = `
            <tr>
                <td colspan="4" style="padding: 15px; text-align: center; color: #6b7280; font-size:13px;">لا يوجد أساتذة في الاحتياط لهذه الفترة.</td>
            </tr>
        `;
    }

    const containerStyle = isPdfMode ? 'padding: 30px; min-height: 1050px; background: #fff; box-sizing: border-box; width: 800px; color:#000; direction:rtl; font-family:\'Cairo\', sans-serif;' : '';
    const pageBreakStyle = isPdfMode ? 'page-break-after: always;' : '';

    // تحديد الشعار المستخدم في الترويسة المطبوعة
    let logoHtml = "";
    if (state.settings.logoBase64) {
        logoHtml = `<img src="${state.settings.logoBase64}" style="width: 55px; height: 55px; object-fit: contain;">`;
    } else {
        logoHtml = DEFAULT_LOGO_SVG;
    }

    return `
        <div class="pdf-page" style="${containerStyle} ${pageBreakStyle}">
            <!-- الترويسة الرسمية المزدوجة المتوافقة مع الإدارة الجزائرية -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 2px solid #000; padding-bottom: 8px;">
                <!-- الجهة اليمنى: وزارة التربية والولاية والمؤسسة -->
                <div style="width: 35%; text-align: right; font-size: 11px; line-height: 1.5; color: #000; font-weight: 600;">
                    وزارة التربية الوطنية<br>
                    مديرية التربية لولاية: ${state.settings.wilaya}<br>
                    مركز الإجراء: ${state.settings.centerName}
                </div>
                
                <!-- الوسط: الشعار الدائري -->
                <div style="width: 25%; text-align: center; display: flex; justify-content: center; align-items: center;">
                    <div style="width: 55px; height: 55px; display: flex; align-items: center; justify-content: center;">
                        ${logoHtml}
                    </div>
                </div>
                
                <!-- الجهة اليسرى: الديوان الوطني ورمز المركز -->
                <div style="width: 35%; text-align: left; font-size: 11px; line-height: 1.5; color: #000; font-weight: 600;">
                    الديوان الوطني للامتحانات والمسابقات<br>
                    ${state.settings.onecBranch}<br>
                    رمز المركز: ${state.settings.centerCode}
                </div>
            </div>
            
            <!-- عنوان الكشف الرئيسي -->
            <div style="text-align: center; margin-bottom: 20px;">
                <h2 style="font-size: 14px; font-weight: bold; margin: 3px 0; color: #000; letter-spacing: 0.5px;">الجمهورية الجزائرية الديمقراطية الشعبية</h2>
                <h3 style="font-size: 15px; color: #1e3a8a; font-weight: bold; margin: 8px 0; border: 1.5px solid #000; display: inline-block; padding: 4px 20px; border-radius: 4px; background-color: #f8fafc;">
                    ${state.settings.examName} - دورة: ${state.settings.examYear}
                </h3>
                <p style="font-size: 12px; margin: 5px 0; font-weight: bold; color: #000;">
                    جدول توزيع الأساتذة الحراس وقائمة الاحتياط للفترة رقم: ${selectedPeriod.id}
                </p>
                <p style="font-size: 11px; margin: 2px 0; color: #4b5563;">
                    اليوم والسير: <strong>${selectedPeriod.day} (${selectedPeriod.time})</strong> | المادة الممتحنة: <strong style="color: #b45309; font-size: 12px;">${selectedPeriod.subject}</strong>
                </p>
            </div>
            
            <h4 style="font-size: 12px; font-weight: bold; margin: 12px 0 6px 0; color: #000; border-right: 3px solid #1e3a8a; padding-right: 6px;">أولاً: توزيع الحراس الأساسيين ومسؤولي القاعات:</h4>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #000;">
                <thead>
                    <tr style="background-color: #f1f5f9; border-bottom: 2px solid #000; font-size: 12px;">
                        ${ths}
                    </tr>
                </thead>
                <tbody>
                    ${roomsRows}
                </tbody>
            </table>
            
            <h4 style="font-size: 12px; font-weight: bold; margin: 15px 0 6px 0; color: #000; border-right: 3px solid #a78bfa; padding-right: 6px;">ثانياً: قائمة الأساتذة الاحتياطيين المعتمدة للفترة:</h4>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #000;">
                <thead>
                    <tr style="background-color: #f1f5f9; border-bottom: 2px solid #000; font-size: 11px;">
                        <th style="padding: 8px; text-align: right; font-weight: bold; border-left: 1px solid #000; width: 10%;">الرقم</th>
                        <th style="padding: 8px; text-align: right; font-weight: bold; border-left: 1px solid #000; width: 40%;">الاسم واللقب</th>
                        <th style="padding: 8px; text-align: right; font-weight: bold; border-left: 1px solid #000; width: 25%;">الطور التعليمي</th>
                        <th style="padding: 8px; text-align: right; font-weight: bold; width: 25%;">المادة المدرّسة</th>
                    </tr>
                </thead>
                <tbody>
                    ${reservesRows}
                </tbody>
            </table>
            
            <div style="margin-top: 35px; display: flex; justify-content: space-between; font-size: 11px; font-weight: 600;">
                <div>تاريخ الطباعة المعتمد: ${new Date().toLocaleDateString('ar-DZ')}</div>
                <div style="text-align: center;">
                    رئيس مركز الإجراء والتنظيم<br><br><br>
                    (الختم والتوقيع الرسمي)
                </div>
            </div>
        </div>
    `;
}

// دالة الطباعة المباشرة لجدول الفترة المحددة
function printPeriodAction(periodId) {
    const selectedPeriod = state.periods.find(p => p.id === periodId);
    const assign = state.assignments[periodId];
    
    if (!assign) {
        showToast("لا توجد بيانات توزيع لهذه الفترة لطباعتها.", "error");
        return;
    }
    
    const printWindow = window.open("", "_blank", "width=900,height=950");
    if (!printWindow) {
        showToast("فشل فتح نافذة الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }
    
    const tableHTML = generatePrintPeriodHTML(periodId, false);
    
    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>طباعة كشف حراسة البكالوريا - الفترة ${periodId}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                padding: 30px;
                color: #000000;
                background-color: #ffffff;
                direction: rtl;
            }
            @media print {
                body { padding: 15px; }
                .no-print { display: none !important; }
            }
        </style>
    </head>
    <body>
        <div style="text-align: center; margin-bottom: 15px; display: flex; justify-content: flex-end; gap: 10px;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #7c3aed; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة المباشرة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer;">إغلاق النافذة</button>
        </div>

        ${tableHTML}
        
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;
    
    printWindow.document.write(content);
    printWindow.document.close();
}

// تصدير جدول الحراسة للفترة المحددة كـ PDF متكامل التنسيق
function exportPeriodPDF(periodId) {
    const selectedPeriod = state.periods.find(p => p.id === periodId);
    const assign = state.assignments[periodId];
    
    if (!assign) {
        showToast("لا توجد بيانات توزيع لهذه الفترة لتصديرها.", "error");
        return;
    }
    
    showToast("جاري إعداد وتوليد كشف التوزيع للفترة بصيغة PDF...", "info");
    
    // إنشاء عنصر مؤقت منسق وجاهز للطباعة لـ HTML
    const printContainer = document.createElement("div");
    printContainer.style.position = "absolute";
    printContainer.style.left = "-9999px";
    printContainer.innerHTML = generatePrintPeriodHTML(periodId, true);
    
    document.body.appendChild(printContainer);
    
    // التقاط الصورة وتصديرها كـ PDF
    html2canvas(printContainer.querySelector(".pdf-page"), { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF("p", "mm", "a4");
        const imgWidth = 210; // A4 width
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
        pdf.save(`توزيع_الحراس_${state.settings.examName}_الفترة_${periodId}.pdf`);
        
        // إزالة الحاوية المؤقتة
        document.body.removeChild(printContainer);
        showToast(`تم تحميل كشف التوزيع للفترة ${periodId} بنجاح!`, "success");
    }).catch(err => {
        console.error(err);
        showToast("فشل تصدير ملف الـ PDF. يرجى المحاولة لاحقاً.", "error");
        document.body.removeChild(printContainer);
    });
}

// دالة تصدير كشوف الامتحان الكاملة (كل الفترات في ملف PDF واحد ذو صفحات متعددة)
function exportAllPDFs() {
    if (!state.isGenerated) {
        showToast("يرجى إنشاء التوزيع أولاً للتصدير.", "error");
        return;
    }
    
    showToast("جاري إعداد ملف كشوف الامتحانات الشامل لجميع الفترات التسعة...", "info");
    
    const printContainer = document.createElement("div");
    printContainer.style.position = "absolute";
    printContainer.style.left = "-9999px";
    printContainer.style.width = "800px";
    
    // بناء صفحات الفترات التسعة كقطع متتالية للالتقاط
    let fullHtml = "";
    state.periods.forEach(period => {
        fullHtml += generatePrintPeriodHTML(period.id, true);
    });
    
    printContainer.innerHTML = fullHtml;
    document.body.appendChild(printContainer);
    
    // التقاط الصفحات وتمريرها لـ PDF
    const pages = printContainer.querySelectorAll(".pdf-page");
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");
    
    let pagePromise = Promise.resolve();
    
    pages.forEach((page, index) => {
        pagePromise = pagePromise.then(() => {
            return html2canvas(page, { scale: 2 }).then(canvas => {
                const imgData = canvas.toDataURL("image/png");
                const imgWidth = 210;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                if (index > 0) {
                    pdf.addPage();
                }
                pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
            });
        });
    });
    
    pagePromise.then(() => {
        pdf.save(`كشف_توزيع_حراس_${state.settings.examName}_الكامل.pdf`);
        document.body.removeChild(printContainer);
        showToast(`تم تحميل كشوف توزيع حراس ${state.settings.examName} الكاملة بنجاح!`, "success");
    }).catch(err => {
        console.error(err);
        showToast("حدث خطأ أثناء تصدير الملف الشامل.", "error");
        document.body.removeChild(printContainer);
    });
}

// إدارة مستخدمي برنامج لطفي والمستفيدين
function renderUsersTable() {
    const tbody = document.getElementById("users-list-body");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    state.users.forEach(user => {
        const tr = document.createElement("tr");
        
        let accessLabel = "";
        let badgeClass = "";
        if (user.accessLevel === "admin") {
            accessLabel = "أدمن (مالك عام)";
            badgeClass = "badge-level-high";
        } else if (user.accessLevel === "assistant") {
            accessLabel = "مساعد مدير (تعديل وطباعة)";
            badgeClass = "badge-level-middle";
        } else {
            accessLabel = "أستاذ مستفيد (عرض فقط)";
            badgeClass = "badge-level-primary";
        }
        
        const statusCell = user.isOwner 
            ? `<span class="badge-status badge-status-present">المالك الأصلي للبرنامج</span>`
            : `<span class="badge-status badge-status-present">مسموح له بالوصول</span>`;
            
        const actionsCell = user.isOwner
            ? `<span class="text-muted" style="font-size:0.85rem; font-weight:bold; color:var(--warning); display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="crown" style="width:0.9rem; height:0.9rem; color:gold;"></i>أدمن محمي</span>`
            : `
                <button class="btn btn-sm btn-secondary" onclick="openEditUserModal('${user.id}')">
                    <i data-lucide="edit-3"></i>
                </button>
                <button class="btn btn-sm btn-text-danger" onclick="deleteUserAction('${user.id}')">
                    <i data-lucide="trash-2"></i>
                </button>
            `;
            
        tr.innerHTML = `
            <td style="text-align: right; font-weight: bold;">
                ${user.name}
            </td>
            <td style="text-align: right;">${user.role}</td>
            <td style="text-align: right;"><span class="badge-level ${badgeClass}">${accessLabel}</span></td>
            <td style="text-align: right;">${statusCell}</td>
            <td style="text-align: left;">${actionsCell}</td>
        `;
        tbody.appendChild(tr);
    });
    
    lucide.createIcons();
}

function openAddUserModal() {
    document.getElementById("modal-user-title").textContent = "إضافة مستخدم مستفيد جديد";
    document.getElementById("user-edit-id").value = "";
    document.getElementById("user-name").value = "";
    document.getElementById("user-role").value = "";
    document.getElementById("user-access").value = "assistant";
    
    document.getElementById("modal-user").classList.add("active");
}

function openEditUserModal(id) {
    const user = state.users.find(u => u.id === id);
    if (!user || user.isOwner) return; // حماية الأدمن لطفي
    
    document.getElementById("modal-user-title").textContent = "تعديل صلاحية مستخدم";
    document.getElementById("user-edit-id").value = user.id;
    document.getElementById("user-name").value = user.name;
    document.getElementById("user-role").value = user.role;
    document.getElementById("user-access").value = user.accessLevel;
    
    document.getElementById("modal-user").classList.add("active");
}

function closeUserModal() {
    document.getElementById("modal-user").classList.remove("active");
}

function handleUserFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("user-edit-id").value;
    const name = document.getElementById("user-name").value.trim();
    const role = document.getElementById("user-role").value.trim();
    const accessLevel = document.getElementById("user-access").value;
    
    if (!name || !role) {
        showToast("يرجى إدخال اسم المستفيد ودوره بالكامل.", "error");
        return;
    }
    
    if (id) {
        const index = state.users.findIndex(u => u.id === id);
        if (index !== -1 && !state.users[index].isOwner) {
            state.users[index].name = name;
            state.users[index].role = role;
            state.users[index].accessLevel = accessLevel;
            showToast("تم تحديث صلاحيات المستخدم بنجاح.");
        }
    } else {
        const newId = `U${String(state.users.length + 1).padStart(3, '0')}`;
        state.users.push({
            id: newId,
            name: name,
            role: role,
            accessLevel: accessLevel,
            isOwner: false
        });
        showToast("تم منح صلاحية الوصول للمستفيد الجديد بنجاح.");
    }
    
    saveStateToLocalStorage();
    closeUserModal();
    renderUsersTable();
}

function deleteUserAction(id) {
    const user = state.users.find(u => u.id === id);
    if (!user || user.isOwner) return; // حماية الأدمن لطفي من الحذف
    
    if (confirm(`هل أنت متأكد من إلغاء صلاحية الوصول للأستاذ ${user.name}؟ لن يتمكن من تصفح البرنامج.`)) {
        state.users = state.users.filter(u => u.id !== id);
        saveStateToLocalStorage();
        showToast("تم إلغاء صلاحية المستخدم المساعد بنجاح.", "info");
        renderUsersTable();
    }
}

// 15. دوال التجميع الشامل للواجهة
function renderAll() {
    renderDashboardStats();
    renderTeachersTable();
    renderExamSettingsTab();
    renderDistributionTab();
    renderAbsencesTab();
    updateDynamicLayout();
}

// دالة تحديث المظهر الديناميكي بناءً على إعدادات هوية المركز والامتحان
function updateDynamicLayout() {
    const s = state.settings;
    
    // 1. تحديث شارة الشريط الجانبي (Sidebar Badge)
    const sidebarBadge = document.querySelector(".badge-app");
    if (sidebarBadge) {
        sidebarBadge.textContent = `${s.examName} (${s.examYear})`;
    }
    
    // 2. تحديث معلومات المركز والرمز في الرأس العلوي
    let headerCenter = document.getElementById("header-center-info");
    if (!headerCenter) {
        const headerSearch = document.querySelector(".header-search");
        if (headerSearch) {
            headerCenter = document.createElement("span");
            headerCenter.id = "header-center-info";
            headerCenter.style.fontSize = "0.85rem";
            headerCenter.style.color = "#a78bfa";
            headerCenter.style.background = "rgba(167, 139, 250, 0.1)";
            headerCenter.style.padding = "4px 12px";
            headerCenter.style.borderRadius = "20px";
            headerCenter.style.marginRight = "15px";
            headerCenter.style.border = "1px solid rgba(167, 139, 250, 0.2)";
            headerCenter.style.display = "inline-flex";
            headerCenter.style.alignItems = "center";
            headerCenter.style.gap = "6px";
            headerCenter.style.fontWeight = "bold";
            headerSearch.appendChild(headerCenter);
        }
    }
    
    if (headerCenter) {
        headerCenter.innerHTML = `<i data-lucide="school" style="width:14px; height:14px;"></i> مركز: ${s.centerName} | رمز: ${s.centerCode}`;
        lucide.createIcons();
    }
}

// دالة رندرة ومعاينة إعدادات الهوية العامة والشعار
function renderIdentitySettings() {
    const s = state.settings;
    const examNameEl = document.getElementById("exam-name");
    const examYearEl = document.getElementById("exam-year");
    const onecBranchEl = document.getElementById("onec-branch");
    const wilayaEl = document.getElementById("center-wilaya");
    const centerNameEl = document.getElementById("center-name");
    const centerCodeEl = document.getElementById("center-code");
    
    if (examNameEl) examNameEl.value = s.examName || "امتحان شهادة البكالوريا";
    if (examYearEl) examYearEl.value = s.examYear || "2026";
    if (onecBranchEl) onecBranchEl.value = s.onecBranch || "فرع الجزائر";
    if (wilayaEl) wilayaEl.value = s.wilaya || "ولاية الجزائر";
    if (centerNameEl) centerNameEl.value = s.centerName || "مركز ثانوية لطفي";
    if (centerCodeEl) centerCodeEl.value = s.centerCode || "160123";
    
    // تحديث الصورة المصغرة للمعاينة
    const thumb = document.getElementById("logo-preview-thumbnail");
    const btnReset = document.getElementById("btn-reset-logo");
    
    if (thumb) {
        if (s.logoBase64) {
            thumb.innerHTML = `<img src="${s.logoBase64}" alt="الشعار المخصص" style="width: 100%; height: 100%; object-fit: contain;">`;
            if (btnReset) btnReset.style.display = "inline-block";
        } else {
            thumb.innerHTML = DEFAULT_LOGO_SVG;
            if (btnReset) btnReset.style.display = "none";
        }
    }
}

// معالجات الأحداث لاستمارة الهوية واللوغو المخصص
function handleIdentityFormSubmit(e) {
    e.preventDefault();
    
    state.settings.examName = document.getElementById("exam-name").value;
    state.settings.examYear = document.getElementById("exam-year").value.trim();
    state.settings.onecBranch = document.getElementById("onec-branch").value.trim();
    state.settings.wilaya = document.getElementById("center-wilaya").value.trim();
    state.settings.centerName = document.getElementById("center-name").value.trim();
    state.settings.centerCode = document.getElementById("center-code").value.trim();
    
    saveStateToLocalStorage();
    showToast("تم تحديث معلومات هوية الامتحان والمركز بنجاح!", "success");
    
    renderAll();
    updateDynamicLayout();
}

function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
        showToast("يرجى اختيار ملف صورة صالح (PNG, JPG, SVG).", "error");
        return;
    }
    
    // تحديد الحد الأقصى لحجم اللوغو لتفادي امتلاء التخزين المحلي (1.5 ميغابايت)
    if (file.size > 1.5 * 1024 * 1024) {
        showToast("حجم الشعار كبير جداً (الأقصى 1.5 ميغابايت) لتخزينه في المتصفح.", "error");
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(evt) {
        state.settings.logoBase64 = evt.target.result;
        saveStateToLocalStorage();
        showToast("تم رفع الشعار المخصص وحفظه بنجاح!", "success");
        renderIdentitySettings();
    };
    reader.onerror = function() {
        showToast("حدث خطأ أثناء قراءة ملف الصورة.", "error");
    };
    
    reader.readAsDataURL(file);
}

function handleLogoReset() {
    if (confirm("هل أنت متأكد من حذف الشعار المخصص والعودة للشعار الافتراضي؟")) {
        state.settings.logoBase64 = "";
        saveStateToLocalStorage();
        showToast("تم حذف الشعار المخصص والعودة للوضع الافتراضي.", "info");
        renderIdentitySettings();
    }
}

// دالة تغيير حضور الأساتذة للفترة (الكوشاج التفاعلي)
function toggleAttendanceCheckbox(teacherId, isPresent, roomNum = null) {
    const assign = state.assignments[activePeriodTabId];
    if (!assign) return;
    
    const teacher = state.teachers.find(t => t.id === teacherId);
    if (!teacher) return;
    
    if (isPresent) {
        // وسمه كحاضر
        delete assign.absentLog[teacherId];
        showToast(`تم تسجيل حضور الأستاذ ${teacher.firstName} ${teacher.lastName} للفترة.`, "success");
    } else {
        // وسمه كغائب
        assign.absentLog[teacherId] = true;
        
        // في حال كان هذا الأستاذ معيناً كبديل لشخص آخر في هذه الفترة، يجب إلغاء هذا التعويض
        for (let absId in assign.absentReplacements) {
            if (assign.absentReplacements[absId] === teacherId) {
                // استرجاع الغائب الأصلي كغائب دون بديل
                delete assign.absentReplacements[absId];
                showToast(`تم إلغاء تعيين البديل ${teacher.firstName} ${teacher.lastName} لأنه غائب حالياً.`, "warning");
            }
        }
        showToast(`تم تسجيل غياب الأستاذ ${teacher.firstName} ${teacher.lastName} للفترة.`, "warning");
    }
    
    // إعادة حساب الأنصبة الفردية والكلية وحفظ الحالة
    calculateAssignedCounts();
    saveStateToLocalStorage();
    
    // إعادة رندرة تبويب التوزيع فوراً
    renderDistributionTab();
}

// دالة إلغاء التعويض البديل
function cancelReplacementAction(absenteeId) {
    const assign = state.assignments[activePeriodTabId];
    if (!assign) return;
    
    const replacementId = assign.absentReplacements[absenteeId];
    if (replacementId) {
        // إرجاع البديل إلى قائمة الاحتياط للفترة
        if (!assign.reserves.includes(replacementId)) {
            assign.reserves.push(replacementId);
        }
        // إلغاء وسم التعويض
        delete assign.absentReplacements[absenteeId];
    }
    
    calculateAssignedCounts();
    saveStateToLocalStorage();
    showToast("تم إلغاء التعويض وإعادة الأستاذ البديل إلى قائمة الاحتياط.", "info");
    
    renderDistributionTab();
}

// ==========================================================================
// 16. قسم إدارة وتوزيع التلاميذ المترشحين ترتيبياً وأبجدياً (Students Management)
// ==========================================================================

function openAddStudentModal() {
    document.getElementById("modal-student-title").textContent = "إضافة تلميذ جديد";
    document.getElementById("student-edit-id").value = "";
    document.getElementById("student-reg-num").value = "";
    document.getElementById("student-firstname").value = "";
    document.getElementById("student-lastname").value = "";
    
    // إفراغ حقول القاعة واللجنة الجديدة
    if (document.getElementById("student-room-num")) document.getElementById("student-room-num").value = "";
    if (document.getElementById("student-committee")) document.getElementById("student-committee").value = "";
    if (document.getElementById("student-birth-date")) document.getElementById("student-birth-date").value = "";
    if (document.getElementById("student-birth-place")) document.getElementById("student-birth-place").value = "";
    
    document.getElementById("modal-student").classList.add("active");
}

function openEditStudentModal(id) {
    const student = state.students.find(s => s.id === id);
    if (!student) return;
    
    document.getElementById("modal-student-title").textContent = "تعديل بيانات تلميذ";
    document.getElementById("student-edit-id").value = student.id;
    document.getElementById("student-reg-num").value = student.registrationNum;
    document.getElementById("student-firstname").value = student.firstName;
    document.getElementById("student-lastname").value = student.lastName;
    
    // تحميل حقول القاعة واللجنة الجديدة
    if (document.getElementById("student-room-num")) document.getElementById("student-room-num").value = student.roomNum || "";
    if (document.getElementById("student-committee")) document.getElementById("student-committee").value = student.onecCommittee || "";
    if (document.getElementById("student-birth-date")) document.getElementById("student-birth-date").value = student.birthDate || "";
    if (document.getElementById("student-birth-place")) document.getElementById("student-birth-place").value = student.birthPlace || "";
    
    document.getElementById("modal-student").classList.add("active");
}

function closeStudentModal() {
    document.getElementById("modal-student").classList.remove("active");
}

function handleStudentFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById("student-edit-id").value;
    const regNum = document.getElementById("student-reg-num").value.trim();
    const firstName = document.getElementById("student-firstname").value.trim();
    const lastName = document.getElementById("student-lastname").value.trim();
    
    // استرجاع حقول القاعة واللجنة الجديدة
    const roomVal = document.getElementById("student-room-num") ? document.getElementById("student-room-num").value.trim() : "";
    const committeeVal = document.getElementById("student-committee") ? document.getElementById("student-committee").value.trim() : "";
    const birthDateVal = document.getElementById("student-birth-date") ? document.getElementById("student-birth-date").value.trim() : "";
    const birthPlaceVal = document.getElementById("student-birth-place") ? document.getElementById("student-birth-place").value.trim() : "";
    
    const roomNum = roomVal ? parseInt(roomVal) : null;
    const onecCommittee = committeeVal || "";
    const birthDate = birthDateVal || "";
    const birthPlace = birthPlaceVal || "";
    
    if (!regNum || !firstName || !lastName) {
        showToast("يرجى ملء جميع الحقول بشكل كامل.", "error");
        return;
    }
    
    if (id) {
        const index = state.students.findIndex(s => s.id === id);
        if (index !== -1) {
            state.students[index].registrationNum = regNum;
            state.students[index].firstName = firstName;
            state.students[index].lastName = lastName;
            state.students[index].roomNum = roomNum;
            state.students[index].onecCommittee = onecCommittee;
            state.students[index].birthDate = birthDate;
            state.students[index].birthPlace = birthPlace;
            showToast("تم تعديل بيانات التلميذ بنجاح.");
        }
    } else {
        const newId = `S${String(state.students.length + 1).padStart(4, '0')}`;
        state.students.push({
            id: newId,
            registrationNum: regNum,
            firstName: firstName,
            lastName: lastName,
            roomNum: roomNum,
            onecCommittee: onecCommittee,
            birthDate: birthDate,
            birthPlace: birthPlace,
            deskNum: null
        });
        showToast("تمت إضافة التلميذ الجديد لقاعدة البيانات.");
    }
    
    saveStateToLocalStorage();
    closeStudentModal();
    renderStudentsTable();
    populateStudentRoomFilter();
}

function deleteStudentAction(id) {
    if (confirm("هل أنت متأكد من حذف هذا التلميذ من قاعدة البيانات؟ سيتم مسح توزيعه الحالي أيضاً.")) {
        state.students = state.students.filter(s => s.id !== id);
        saveStateToLocalStorage();
        showToast("تم حذف التلميذ بنجاح من قاعدة البيانات.", "info");
        renderStudentsTable();
        populateStudentRoomFilter();
    }
}

// توليد تلاميذ تجريبيين (120 تلميذ)
function loadDemoStudentsAction() {
    state.students = [];
    
    const arabicCommittees = ["اللجنة الأولى", "اللجنة الثانية", "اللجنة الثالثة", "اللجنة الرابعة", "اللجنة الخامسة", "اللجنة السادسة"];
    
    // توليد أرقام تسجيل فريدة ومبعثرة لإثبات صحة الفرز التصاعدي
    const regNums = [];
    for (let i = 1; i <= 120; i++) {
        regNums.push(`26${String(1000 + i).padStart(4, '0')}`);
    }
    // خلط الأرقام عشوائياً (Fisher-Yates Shuffle)
    for (let i = regNums.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [regNums[i], regNums[j]] = [regNums[j], regNums[i]];
    }
    
    const algerianCities = ["الجزائر العاصمة", "وهران", "قسنطينة", "تيزي وزو", "عنابة", "سطيف", "باتنة", "بجاية", "البليدة", "الشلف"];
    
    // توليد 120 تلميذ مترشح
    for (let i = 1; i <= 120; i++) {
        const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
        const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        const regNum = regNums[i - 1];
        
        // توزيع تجريبي: 20 تلميذ في كل قاعة عبر 6 قاعات
        const roomNum = Math.floor((i - 1) / 20) + 1;
        const onecCommittee = arabicCommittees[roomNum - 1] || `اللجنة ${roomNum}`;
        
        // توليد بيانات ميلاد واقعية للمحاكاة
        const randomDay = Math.floor(Math.random() * 28) + 1;
        const randomMonth = Math.floor(Math.random() * 12) + 1;
        const birthDate = `2008-${String(randomMonth).padStart(2, '0')}-${String(randomDay).padStart(2, '0')}`;
        const birthPlace = algerianCities[Math.floor(Math.random() * algerianCities.length)];
        
        state.students.push({
            id: `S${String(i).padStart(4, '0')}`,
            registrationNum: regNum,
            firstName: firstName,
            lastName: lastName,
            roomNum: roomNum,
            onecCommittee: onecCommittee,
            birthDate: birthDate,
            birthPlace: birthPlace,
            deskNum: null // يتم تحديد المقعد بالترتيب التصاعدي عند تشغيل التوزيع
        });
    }
    
    saveStateToLocalStorage();
    showToast("تم توليد 120 مترشح تجريبي بنجاح بالمركز مع القاعات واللجان وبيانات الميلاد (مبعثرة للاختبار)!", "success");
    renderStudentsTable();
    populateStudentRoomFilter();
}

function clearStudentsAction() {
    if (confirm("هل أنت متأكد من مسح جميع المترشحين بالكامل؟ سيتم إفراغ التوزيع الحالي للمترشحين.")) {
        state.students = [];
        saveStateToLocalStorage();
        showToast("تم مسح المترشحين بالكامل.", "info");
        renderStudentsTable();
        populateStudentRoomFilter();
    }
}

// ملء قائمة الفلترة للقاعات الخاصة بالتلاميذ
function populateStudentRoomFilter() {
    const filterSelect = document.getElementById("filter-student-room");
    if (!filterSelect) return;
    
    const currentVal = filterSelect.value;
    filterSelect.innerHTML = '<option value="">جميع قاعات الامتحانات</option>';
    
    // جمع القاعات المعينة فعلياً
    const rooms = [...new Set(state.students.map(s => s.roomNum))].filter(Boolean);
    rooms.sort((a, b) => a - b);
    
    rooms.forEach(roomNum => {
        const option = document.createElement("option");
        option.value = roomNum;
        option.textContent = `القاعة رقم ${String(roomNum).padStart(2, '0')}`;
        filterSelect.appendChild(option);
    });
    
    filterSelect.value = currentVal;
}

// رندرة جدول التلاميذ والترقيم (Pagination)
function renderStudentsTable() {
    const tbody = document.getElementById("students-list-body");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    // رندرة شريط اختيار الفترة تلقائياً للمترشحين
    renderTabPeriodSelector("students");
    
    const searchVal = document.getElementById("search-student").value.toLowerCase().trim();
    const filterRoom = document.getElementById("filter-student-room").value;
    
    // فلترة المترشحين
    const filtered = state.students.filter(s => {
        const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
        const matchesSearch = fullName.includes(searchVal) || s.registrationNum.includes(searchVal);
        const matchesRoom = !filterRoom || String(s.roomNum) === filterRoom;
        return matchesSearch && matchesRoom;
    });
    
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / studentPaginationLimit) || 1;
    
    if (studentPaginationPage > totalPages) studentPaginationPage = totalPages;
    if (studentPaginationPage < 1) studentPaginationPage = 1;
    
    const startIdx = (studentPaginationPage - 1) * studentPaginationLimit;
    const endIdx = Math.min(startIdx + studentPaginationLimit, totalCount);
    
    const paginatedData = filtered.slice(startIdx, endIdx);
    
    // تحديث أزرار التصفح
    const pagInfo = document.getElementById("student-pagination-info");
    if (pagInfo) pagInfo.textContent = `عرض ${totalCount > 0 ? startIdx + 1 : 0} إلى ${endIdx} من إجمالي ${totalCount} تلميذ`;
    
    const currPageEl = document.getElementById("student-current-page");
    if (currPageEl) currPageEl.textContent = studentPaginationPage;
    
    const prevBtn = document.getElementById("student-prev-page");
    if (prevBtn) prevBtn.disabled = studentPaginationPage === 1;
    
    const nextBtn = document.getElementById("student-next-page");
    if (nextBtn) nextBtn.disabled = studentPaginationPage === totalPages;
    
    if (paginatedData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="table-empty-state">
                    <i data-lucide="graduation-cap"></i>
                    <p>لا توجد نتائج مطابقة لبحثك أو أن قاعدة التلاميذ فارغة.</p>
                </td>
            </tr>
        `;
        lucide.createIcons();
        return;
    }
    
    paginatedData.forEach(student => {
        const tr = document.createElement("tr");
        
        let roomCell = student.roomNum 
            ? `<span class="badge-level badge-level-middle" style="font-weight:bold; padding:4px 10px;">القاعة ${String(student.roomNum).padStart(2, '0')}</span>`
            : `<span class="text-muted" style="font-size:0.8rem;">غير موزع بعد</span>`;
            
        let committeeCell = student.onecCommittee
            ? `<span class="badge-subject" style="font-weight:bold; padding:4px 10px; background:rgba(6, 182, 212, 0.1); border:1px solid rgba(6, 182, 212, 0.2); color:#22d3ee; box-shadow: 0 0 10px rgba(6, 182, 212, 0.1);">${student.onecCommittee}</span>`
            : `<span class="text-muted" style="font-size:0.8rem;">-</span>`;
            
        let deskCell = student.deskNum 
            ? `<span style="font-family: monospace; font-size:1.05rem; font-weight:700; color:#c084fc;">الطاولة ${String(student.deskNum).padStart(2, '0')}</span>`
            : `<span class="text-muted" style="font-size:0.8rem;">-</span>`;
            
        let statusHtml = "";
        if (state.isGenerated) {
            const assign = state.assignments[activePeriodTabId];
            const status = (assign && assign.studentStatus && assign.studentStatus[student.id]) || 'present';
            
            statusHtml = `
                <div class="status-group" style="display:inline-flex; gap:2px; padding:2px; background:rgba(255,255,255,0.02); border-radius:4px;">
                    <button type="button" class="status-btn ${status === 'present' ? 'active' : ''}" data-status="present" style="padding: 2px 6px; font-size: 0.72rem;" onclick="toggleStudentAttendanceFromTable('${student.id}', 'present')">حاضر</button>
                    <button type="button" class="status-btn ${status === 'absent' ? 'active' : ''}" data-status="absent" style="padding: 2px 6px; font-size: 0.72rem;" onclick="toggleStudentAttendanceFromTable('${student.id}', 'absent')">غائب ❌</button>
                    <button type="button" class="status-btn ${status === 'late' ? 'active' : ''}" data-status="late" style="padding: 2px 6px; font-size: 0.72rem;" onclick="toggleStudentAttendanceFromTable('${student.id}', 'late')">متأخر ⏳</button>
                    <button type="button" class="status-btn ${status === 'excluded' ? 'active' : ''}" data-status="excluded" style="padding: 2px 6px; font-size: 0.72rem;" onclick="toggleStudentAttendanceFromTable('${student.id}', 'excluded')">إقصاء 🚫</button>
                    <button type="button" class="status-btn ${status === 'cheating' ? 'active' : ''}" data-status="cheating" style="padding: 2px 6px; font-size: 0.72rem;" onclick="toggleStudentAttendanceFromTable('${student.id}', 'cheating')">غش ⚠️</button>
                </div>
            `;
        } else {
            statusHtml = `<span class="text-muted" style="font-size:0.85rem; font-style:italic;">يرجى تشغيل التوزيع أولاً</span>`;
        }
            
        tr.innerHTML = `
            <td style="text-align: right; font-weight: 700; font-family: monospace; font-size: 1rem; color:#fff;">${student.registrationNum}</td>
            <td style="text-align: right; font-weight: 600;">${student.lastName || "-"}</td>
            <td style="text-align: right; font-weight: 600;">${student.firstName || "-"}</td>
            <td style="text-align: right;">${roomCell}</td>
            <td style="text-align: right;">${committeeCell}</td>
            <td style="text-align: right;">${deskCell}</td>
            <td style="text-align: left;">${statusHtml}</td>
        `;
        tbody.appendChild(tr);
    });
    
    lucide.createIcons();
}

// استيراد التلاميذ وقوالب Excel (SheetJS)
function downloadStudentTemplate() {
    const headers = [["رقم التسجيل", "الاسم", "اللقب", "رقم القاعة", "رمز اللجنة", "تاريخ الميلاد", "مكان الميلاد"]];
    const samples = [
        ["26100201", "أمين", "حداد", "1", "اللجنة الأولى", "2008-05-12", "الجزائر العاصمة"],
        ["26100202", "سارة", "بلعيد", "1", "اللجنة الأولى", "2008-09-24", "وهران"],
        ["26100203", "ياسين", "سليماني", "2", "اللجنة الثانية", "2008-11-03", "قسنطينة"],
        ["26100204", "ليلى", "منصور", "2", "اللجنة الثانية", "2008-01-15", "سطيف"],
        ["26100205", "كمال", "سعداوي", "3", "اللجنة الثالثة", "2008-07-28", "باتنة"]
    ];
    
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([...headers, ...samples]);
    XLSX.utils.book_append_sheet(wb, ws, "التلاميذ");
    
    XLSX.writeFile(wb, "قالب_استيراد_التلاميذ.xlsx");
    showToast("تم تحميل قالب استيراد التلاميذ بنجاح مع خيارات الميلاد. يرجى تعبئته ورفعه.");
}

function handleStudentImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const data = evt.target.result;
            const workbook = XLSX.read(data, { type: "binary" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (rows.length < 2) {
                showToast("الملف المرفوع فارغ أو لا يحتوي على كشوف صالحة.", "error");
                return;
            }
            
            const headers = rows[0].map(h => String(h).trim());
            const colIdx = {
                regNum: headers.indexOf("رقم التسجيل"),
                firstName: headers.indexOf("الاسم"),
                lastName: headers.indexOf("اللقب"),
                roomNum: headers.indexOf("رقم القاعة"),
                onecCommittee: headers.indexOf("رمز اللجنة"),
                birthDate: headers.indexOf("تاريخ الميلاد"),
                birthPlace: headers.indexOf("مكان الميلاد")
            };
            
            if (colIdx.regNum === -1) colIdx.regNum = headers.findIndex(h => h.toLowerCase().includes("reg") || h.includes("رقم") || h.includes("رقم التسجيل"));
            if (colIdx.firstName === -1) colIdx.firstName = headers.findIndex(h => h.toLowerCase().includes("first") || h.includes("الاسم") || h.includes("name"));
            if (colIdx.lastName === -1) colIdx.lastName = headers.findIndex(h => h.toLowerCase().includes("last") || h.includes("اللقب") || h.includes("الالقب") || h.toLowerCase().includes("family"));
            if (colIdx.roomNum === -1) colIdx.roomNum = headers.findIndex(h => h.includes("القاعة") || h.toLowerCase().includes("room"));
            if (colIdx.onecCommittee === -1) colIdx.onecCommittee = headers.findIndex(h => h.includes("اللجنة") || h.toLowerCase().includes("committee") || h.toLowerCase().includes("jury"));
            if (colIdx.birthDate === -1) colIdx.birthDate = headers.findIndex(h => h.includes("تاريخ الميلاد") || h.includes("تاريخ الولادة") || h.toLowerCase().includes("birthdate") || h.toLowerCase().includes("dob"));
            if (colIdx.birthPlace === -1) colIdx.birthPlace = headers.findIndex(h => h.includes("مكان الميلاد") || h.includes("مكان الولادة") || h.toLowerCase().includes("birthplace") || h.toLowerCase().includes("pob"));
            
            if (colIdx.regNum === -1 || colIdx.firstName === -1 || colIdx.lastName === -1) {
                showToast("رؤوس أعمدة ملف Excel غير مطابقة للقالب! يرجى تحميل قالب المترشحين وتعبئته.", "error");
                return;
            }
            
            const imported = [];
            let idCounter = state.students.length + 1;
            
            for (let r = 1; r < rows.length; r++) {
                const row = rows[r];
                if (!row || row.length === 0) continue;
                
                const regNum = String(row[colIdx.regNum] || "").trim();
                const firstName = String(row[colIdx.firstName] || "").trim();
                const lastName = String(row[colIdx.lastName] || "").trim();
                
                let roomNum = null;
                if (colIdx.roomNum !== -1 && row[colIdx.roomNum] !== undefined && row[colIdx.roomNum] !== null) {
                    const parsedRoom = parseInt(String(row[colIdx.roomNum]).trim());
                    if (!isNaN(parsedRoom)) {
                        roomNum = parsedRoom;
                    }
                }
                
                let onecCommittee = "";
                if (colIdx.onecCommittee !== -1 && row[colIdx.onecCommittee] !== undefined && row[colIdx.onecCommittee] !== null) {
                    onecCommittee = String(row[colIdx.onecCommittee]).trim();
                }
                
                let birthDate = "";
                if (colIdx.birthDate !== -1 && row[colIdx.birthDate] !== undefined && row[colIdx.birthDate] !== null) {
                    birthDate = String(row[colIdx.birthDate]).trim();
                }
                
                let birthPlace = "";
                if (colIdx.birthPlace !== -1 && row[colIdx.birthPlace] !== undefined && row[colIdx.birthPlace] !== null) {
                    birthPlace = String(row[colIdx.birthPlace]).trim();
                }
                
                if (!regNum || !firstName || !lastName) continue;
                
                imported.push({
                    id: `S${String(idCounter++).padStart(4, '0')}`,
                    registrationNum: regNum,
                    firstName: firstName,
                    lastName: lastName,
                    roomNum: roomNum,
                    onecCommittee: onecCommittee,
                    birthDate: birthDate,
                    birthPlace: birthPlace,
                    deskNum: null
                });
            }
            
            if (imported.length > 0) {
                state.students = [...state.students, ...imported];
                saveStateToLocalStorage();
                showToast(`تم استيراد ${imported.length} تلميذ بنجاح من الملف المرفوع!`, "success");
                renderStudentsTable();
                populateStudentRoomFilter();
            } else {
                showToast("لم يتم العثور على بيانات صالحة للاستيراد في الملف.", "warning");
            }
        } catch (error) {
            console.error(error);
            showToast("حدث خطأ أثناء قراءة ملف Excel للتلاميذ. يرجى التأكد من الصيغة.", "error");
        }
        
        e.target.value = "";
    };
    
    reader.readAsBinaryString(file);
}

function getArabicCommitteeName(roomNum) {
    const ordinals = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة", "الحادية عشر", "الثانية عشر", "الثالثة عشر", "الرابعة عشر", "الخامسة عشر", "السادسة عشر", "السابعة عشر", "الثامنة عشر", "التاسعة عشر", "العشرون"];
    if (roomNum <= ordinals.length) {
        return `اللجنة ${ordinals[roomNum - 1]}`;
    }
    return `اللجنة رقم ${roomNum}`;
}

// خوارزمية التوزيع الأبجدي الترتيبي للتلاميذ
function runStudentDistributionAction() {
    if (state.students.length === 0) {
        showToast("لا يمكن إجراء التوزيع! قاعدة بيانات التلاميذ فارغة.", "error");
        return;
    }
    
    const C = parseInt(document.getElementById("candidates-per-room").value) || 20;
    state.settings.candidatesPerRoom = C;
    
    const hasPreassignedRooms = state.students.some(s => s.roomNum !== null && s.roomNum !== undefined && s.roomNum !== "");
    
    let activeRooms = new Set();
    
    if (hasPreassignedRooms) {
        // الوضع أ: قاعات مسبقة التعيين من Excel أو يدوياً
        // نقسم التلاميذ حسب القاعة
        const roomsMap = {};
        state.students.forEach(student => {
            const rNum = parseInt(student.roomNum) || 999; // 999 للتلاميذ دون قاعة
            if (!roomsMap[rNum]) {
                roomsMap[rNum] = [];
            }
            roomsMap[rNum].push(student);
        });
        
        // فرز كل قاعة وتوزيع مقاعدها
        Object.keys(roomsMap).forEach(rKey => {
            const rNum = parseInt(rKey);
            const list = roomsMap[rKey];
            
            // ترتيب تصاعدي حسب رقم التسجيل
            list.sort((a, b) => {
                const regA = parseFloat(a.registrationNum) || 0;
                const regB = parseFloat(b.registrationNum) || 0;
                if (regA !== regB) return regA - regB;
                return String(a.registrationNum).localeCompare(String(b.registrationNum));
            });
            
            list.forEach((student, idx) => {
                const deskNum = idx + 1;
                student.deskNum = deskNum;
                if (rNum !== 999) {
                    activeRooms.add(rNum);
                }
                
                // تحديث العنصر في المصفوفة الأساسية
                const origIndex = state.students.findIndex(s => s.id === student.id);
                if (origIndex !== -1) {
                    state.students[origIndex].deskNum = deskNum;
                }
            });
        });
        
        const roomList = Array.from(activeRooms);
        const maxRoomsNeeded = roomList.length;
        
        showToast(`تم فرز وتوزيع مقاعد المترشحين (1 إلى ${C}) تصاعدياً حسب رقم التسجيل داخل قاعاتهم مسبقة التعيين بنجاح!`, "success");
    } else {
        // الوضع ب: قاعات فارغة، توزيع تصاعدي شامل وتسلسلي
        const sorted = [...state.students];
        // ترتيب تصاعدي حسب رقم التسجيل
        sorted.sort((a, b) => {
            const regA = parseFloat(a.registrationNum) || 0;
            const regB = parseFloat(b.registrationNum) || 0;
            if (regA !== regB) return regA - regB;
            return String(a.registrationNum).localeCompare(String(b.registrationNum));
        });
        
        sorted.forEach((student, index) => {
            const roomNum = Math.floor(index / C) + 1;
            const deskNum = (index % C) + 1;
            
            student.roomNum = roomNum;
            student.deskNum = deskNum;
            
            // تعيين رمز لجنة افتراضي للقاعات الموزعة تلقائياً
            if (!student.onecCommittee) {
                student.onecCommittee = getArabicCommitteeName(roomNum);
            }
            
            activeRooms.add(roomNum);
            
            const origIndex = state.students.findIndex(s => s.id === student.id);
            if (origIndex !== -1) {
                state.students[origIndex].roomNum = roomNum;
                state.students[origIndex].deskNum = deskNum;
                state.students[origIndex].onecCommittee = student.onecCommittee;
            }
        });
        
        const maxRoomsNeeded = activeRooms.size;
        if (maxRoomsNeeded > state.settings.roomCount) {
            showToast(`تنبيه! عدد القاعات اللازمة للتلاميذ (${maxRoomsNeeded}) أكبر من إجمالي قاعات المركز المتاحة (${state.settings.roomCount}). يرجى زيادة القاعات المتاحة في الإعدادات.`, "warning");
        } else {
            showToast(`تم توزيع ${sorted.length} تلميذ بنجاح تصاعدياً برقم التسجيل على ${maxRoomsNeeded} قاعات! (بمعدل ${C} تلميذ لكل قاعة)`, "success");
        }
    }
    
    saveStateToLocalStorage();
    renderStudentsTable();
    populateStudentRoomFilter();
}

// دالة مساعدة لتوليد كود قائمة المناداة للتلاميذ لكل قاعة
function generatePrintStudentsHTML(roomNum) {
    const selectedStudents = state.students.filter(s => s.roomNum === roomNum);
    
    // ترتيب التلاميذ تصاعدياً حسب رقم التسجيل
    selectedStudents.sort((a, b) => {
        const regA = parseFloat(a.registrationNum) || 0;
        const regB = parseFloat(b.registrationNum) || 0;
        if (regA !== regB) return regA - regB;
        return String(a.registrationNum).localeCompare(String(b.registrationNum));
    });
    
    const C = state.settings.candidatesPerRoom || 20;
    
    // بناء أسطر الجدول
    let rowsHTML = "";
    for (let i = 1; i <= C; i++) {
        const student = selectedStudents[i - 1];
        let reg = "-";
        let lastName = "-";
        let firstName = "-";
        let sign = "";
        
        if (student) {
            reg = student.registrationNum;
            lastName = student.lastName || "-";
            firstName = student.firstName || "-";
            sign = `<div style="border-bottom: 1px dotted #ccc; height:15px; width:70px; margin:0 auto;"></div>`;
        }
        
        // التناوب اللوني بين الأخضر (للطاولات الفردية) والبني (للطاولات الزوجية)
        const isGreen = ((i - 1) % 2 === 0);
        const rowBg = isGreen ? "#f0fdf4" : "#fffbeb"; // أخضر فاتح مشبع جداً وبني فاتح مشبع جداً
        const rowBorderColor = isGreen ? "#16a34a" : "#78350f";
        const rowTextColor = isGreen ? "#14532d" : "#7c2d12";
        
        rowsHTML += `
            <tr style="background-color: ${rowBg}; border-bottom: 1.5px solid ${rowBorderColor}; font-size:13px; color: ${rowTextColor};">
                <td style="padding: 6px; text-align: center; border-left: 1.5px solid ${rowBorderColor}; font-weight:bold; font-family: monospace; font-size: 14px;">${String(i).padStart(2, '0')}</td>
                <td style="padding: 6px; text-align: center; border-left: 1.5px solid ${rowBorderColor}; font-weight:bold; font-family: monospace; font-size: 14px;">${reg}</td>
                <td style="padding: 6px; text-align: right; border-left: 1.5px solid ${rowBorderColor}; font-weight: 700; padding-right:15px; font-size: 15px;">${lastName}</td>
                <td style="padding: 6px; text-align: right; border-left: 1.5px solid ${rowBorderColor}; font-weight: 700; padding-right:15px; font-size: 15px;">${firstName}</td>
                <td style="padding: 6px; text-align: center; border-left: 1.5px solid ${rowBorderColor};">${sign}</td>
                <td style="padding: 6px; text-align: center;"></td>
            </tr>
        `;
    }
    
    let logoHtml = "";
    if (state.settings.logoBase64) {
        logoHtml = `<img src="${state.settings.logoBase64}" style="width: 55px; height: 55px; object-fit: contain;">`;
    } else {
        logoHtml = DEFAULT_LOGO_SVG;
    }
    
    // استخراج رمز اللجنة الخاص بالقاعة ديناميكياً
    const firstStudent = selectedStudents[0];
    const committeeName = (firstStudent && firstStudent.onecCommittee) ? firstStudent.onecCommittee : "";
    
    return `
        <div class="pdf-page" style="padding: 30px; min-height: 1050px; background: #fff; box-sizing: border-box; width: 800px; color:#000; direction:rtl; font-family:'Amiri', 'Cairo', serif; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact;">
            <!-- الترويسة الجزائرية المزدوجة الرسمية -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 2px solid #000; padding-bottom: 8px;">
                <div style="width: 35%; text-align: right; font-size: 12px; line-height: 1.5; color: #000; font-weight: 700;">
                    وزارة التربية الوطنية<br>
                    مديرية التربية لولاية: ${state.settings.wilaya}<br>
                    مركز الإجراء: ${state.settings.centerName}
                </div>
                <div style="width: 25%; text-align: center; display: flex; justify-content: center; align-items: center;">
                    <div style="width: 55px; height: 55px; display: flex; align-items: center; justify-content: center;">
                        ${logoHtml}
                    </div>
                </div>
                <div style="width: 35%; text-align: left; font-size: 12px; line-height: 1.5; color: #000; font-weight: 700;">
                    الديوان الوطني للامتحانات والمسابقات<br>
                    ${state.settings.onecBranch}<br>
                    رمز المركز: ${state.settings.centerCode}
                </div>
            </div>
            
            <!-- عنوان الكشف الرئيسي -->
            <div style="text-align: center; margin-bottom: 15px;">
                <h2 style="font-size: 15px; font-weight: bold; margin: 3px 0; color: #000;">الجمهورية الجزائرية الديمقراطية الشعبية</h2>
                <h3 style="font-size: 17px; color: #1a56db; font-weight: bold; margin: 6px 0; border: 1.5px solid #000; display: inline-block; padding: 4px 20px; border-radius: 4px; background-color: #f8fafc;">
                    قائمة مناداة وتوقيع المترشحين وتوزيع الطاولات
                </h3>
                <p style="font-size: 14px; margin: 5px 0; font-weight: bold; color: #000;">
                    ${state.settings.examName} - دورة: ${state.settings.examYear}
                </p>
                <div style="font-size: 15px; margin: 8px 0; color: #000; border: 2px solid #000; display: inline-block; padding: 4px 25px; font-weight:bold; background: #e0f2fe; border-radius: 20px;">
                    القاعة رقم: ${String(roomNum).padStart(2, '0')}${committeeName ? ` (${committeeName})` : ""}
                </div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; border: 2px solid #000;">
                <thead>
                    <tr style="background-color: #f1f5f9; border-bottom: 2.5px solid #000; font-size: 13px; color: #000;">
                        <th style="padding: 8px; text-align: center; border-left: 2px solid #000; width: 12%; font-weight:bold;">رقم الطاولة</th>
                        <th style="padding: 8px; text-align: center; border-left: 2px solid #000; width: 20%; font-weight:bold;">رقم التسجيل</th>
                        <th style="padding: 8px; text-align: right; border-left: 2px solid #000; width: 22%; font-weight:bold; padding-right:15px;">اللقب</th>
                        <th style="padding: 8px; text-align: right; border-left: 2px solid #000; width: 22%; font-weight:bold; padding-right:15px;">الاسم</th>
                        <th style="padding: 8px; text-align: center; border-left: 2px solid #000; width: 12%; font-weight:bold;">توقيع المترشح</th>
                        <th style="padding: 8px; text-align: center; width: 12%; font-weight:bold;">ملاحظات الغياب</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHTML}
                </tbody>
            </table>
            
            <div style="margin-top: 30px; display: flex; justify-content: center; font-size: 13px; font-weight: bold;">
                <div style="width: 50%; text-align: center;">
                    رئيس مركز الإجراء والتنظيم<br><br><br>
                    (الختم والتوقيع الرسمي للمركز)
                </div>
            </div>
        </div>
    `;
}

// دالة طباعة قوائم التلاميذ لجميع القاعات دفعة واحدة
function printStudentListsAction() {
    // جمع كل القاعات النشطة المعينة للتلاميذ
    const rooms = [...new Set(state.students.map(s => s.roomNum))].filter(Boolean);
    rooms.sort((a, b) => a - b);
    
    if (rooms.length === 0) {
        showToast("لا توجد قاعات تلاميذ لتوليدها وطباعتها. يرجى استيراد التلاميذ وتعيين قاعاتهم أولاً.", "error");
        return;
    }
    
    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }
    
    let fullHtml = "";
    rooms.forEach(roomNum => {
        fullHtml += generatePrintStudentsHTML(roomNum);
    });
    
    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>طباعة قوائم مناداة وتوقيع التلاميذ - ${state.settings.examName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Amiri', 'Cairo', serif;
                padding: 30px;
                color: #000000;
                background-color: #ffffff;
                direction: rtl;
            }
            @media print {
                body { padding: 0; }
                .no-print { display: none !important; }
                .pdf-page { page-break-after: always; }
            }
        </style>
    </head>
    <body>
        <div style="text-align: center; margin-bottom: 15px; display: flex; justify-content: flex-end; gap: 10px;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #7c3aed; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة المباشرة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer;">إغلاق النافذة</button>
        </div>

        ${fullHtml}
        
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;
    
    printWindow.document.write(content);
    printWindow.document.close();
}

function printStudentLabelsAction() {
    const rooms = [...new Set(state.students.map(s => s.roomNum))].filter(Boolean);
    rooms.sort((a, b) => a - b);
    
    if (rooms.length === 0) {
        showToast("لا توجد قاعات تلاميذ لتوليدها وطباعتها. يرجى استيراد التلاميذ وتعيين قاعاتهم أولاً.", "error");
        return;
    }
    
    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }
    
    let labelsHtml = "";
    
    rooms.forEach(roomNum => {
        const roomStudents = state.students.filter(s => s.roomNum === roomNum);
        // ترتيب تصاعدي حسب رقم التسجيل
        roomStudents.sort((a, b) => {
            const regA = parseFloat(a.registrationNum) || 0;
            const regB = parseFloat(b.registrationNum) || 0;
            if (regA !== regB) return regA - regB;
            return String(a.registrationNum).localeCompare(String(b.registrationNum));
        });
        
        labelsHtml += `<div class="labels-page">`;
        
        // توليد 21 خلية شبكية (7 صفوف × 3 أعمدة) لتمثيل ترتيب المقاعد الفعلي (7، 7، 6) تصاعدياً من الأسفل (عند الباب) للأعلى
        for (let row = 0; row < 7; row++) {
            for (let col = 0; col < 3; col++) {
                let seatNum;
                if (col === 0) seatNum = (6 - row) + 1; // العمود الأول: الطاولات 1-7 تصاعدياً من الأسفل
                else if (col === 1) seatNum = (6 - row) + 8; // العمود الثاني: الطاولات 8-14 تصاعدياً من الأسفل
                else seatNum = (6 - row) + 15; // العمود الثالث: الطاولات 15-21 تصاعدياً من الأسفل
                
                if (seatNum === 21) {
                    // المقعد رقم 21 فارغ تماماً، نضع خلية غير مرئية للمحافظة على تخطيط الشبكة
                    labelsHtml += `<div class="label-card empty-card" style="visibility: hidden; opacity: 0;"></div>`;
                } else {
                    const student = roomStudents[seatNum - 1];
                    const labelColor = (seatNum % 2 !== 0) ? "green-theme" : "brown-theme";
                    const roomStr = `قاعة ${String(roomNum).padStart(2, '0')}`;
                    
                    if (student) {
                        labelsHtml += `
                            <div class="label-card ${labelColor}">
                                <div class="label-header">
                                    <span class="room-badge">${roomStr}</span>
                                    <span class="seat-badge">طاولة ${String(seatNum).padStart(2, '0')}</span>
                                </div>
                                <div class="label-content">
                                    <div class="field-row">
                                        <span class="field-label">المترشح:</span>
                                        <span class="field-value value-name">${student.lastName} ${student.firstName}</span>
                                    </div>
                                    <div class="field-row">
                                        <span class="field-label">رقم التسجيل:</span>
                                        <span class="field-value value-reg">${student.registrationNum}</span>
                                    </div>
                                </div>
                            </div>
                        `;
                    } else {
                        // طاولة شاغرة (لا يوجد طالب مسجل بها في هذه القاعة)
                        labelsHtml += `
                            <div class="label-card ${labelColor} vacant-card">
                                <div class="label-header">
                                    <span class="room-badge">${roomStr}</span>
                                    <span class="seat-badge">طاولة ${String(seatNum).padStart(2, '0')}</span>
                                </div>
                                <div class="label-content" style="opacity: 0.6; text-align: center;">
                                    <div style="font-size: 10px; font-weight: bold; color: #4b5563; margin-top: 5px;">مقعد شاغر</div>
                                </div>
                            </div>
                        `;
                    }
                }
            }
        }
        
        labelsHtml += `</div>`;
    });
    
    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>طباعة ملصقات طاولات المترشحين - ${state.settings.examName}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                margin: 0;
                padding: 0;
                background-color: #ffffff;
                color: #000000;
                direction: rtl;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .no-print {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 15px;
                background: #f3f4f6;
                border-bottom: 1px solid #ccc;
            }
            .labels-page {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                grid-template-rows: repeat(7, 1fr);
                gap: 6px;
                padding: 10px;
                width: 210mm;
                height: 297mm;
                box-sizing: border-box;
                page-break-after: always;
            }
            @media print {
                .no-print { display: none !important; }
                body { background: #fff; }
                .labels-page {
                    width: 210mm;
                    height: 297mm;
                    padding: 5mm 8mm;
                    page-break-after: always;
                }
            }
            .label-card {
                border-radius: 6px;
                padding: 6px 8px;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background-color: #ffffff;
                position: relative;
                overflow: hidden;
                height: 100%;
                min-height: 32mm;
                max-height: 35mm;
            }
            
            /* Green Theme Styling - Clean white background with vivid solid green header bar and 2px green border */
            .label-card.green-theme {
                border: 2px solid #15803d;
            }
            .label-card.green-theme .label-header {
                background-color: #15803d;
                color: #ffffff;
            }
            .label-card.green-theme .value-reg {
                color: #15803d;
            }
            
            /* Brown Theme Styling - Clean white background with solid brown header bar and 2px brown border */
            .label-card.brown-theme {
                border: 2px solid #78350f;
            }
            .label-card.brown-theme .label-header {
                background-color: #78350f;
                color: #ffffff;
            }
            .label-card.brown-theme .value-reg {
                color: #78350f;
            }
            
            /* Vacant cards have a beautiful dashed border */
            .label-card.vacant-card {
                border-style: dashed !important;
            }
            
            .label-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 4px 8px;
                margin: -6px -8px 4px -8px; /* Negative margin to span full width and touch borders */
                font-weight: bold;
            }
            .room-badge, .seat-badge {
                font-size: 10px;
                font-weight: bold;
                padding: 2px 6px;
                border-radius: 4px;
                background-color: rgba(255, 255, 255, 0.15); /* Glassmorphic badge effect */
                color: #ffffff;
            }
            .label-content {
                display: flex;
                flex-direction: column;
                gap: 2px;
                flex-grow: 1;
                justify-content: center;
            }
            .field-row {
                display: flex;
                flex-direction: column;
                gap: 0px;
            }
            .field-label {
                font-size: 8px;
                color: #4b5563;
                font-weight: bold;
            }
            .field-value {
                font-weight: bold;
                color: #111827;
            }
            .value-name {
                font-size: 11px;
                color: #000;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .value-reg {
                font-size: 12px;
                font-family: monospace;
                letter-spacing: 0.5px;
            }
        </style>
    </head>
    <body>
        <div style="text-align: center; margin-bottom: 15px; display: flex; justify-content: flex-end; gap: 10px;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #7c3aed; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة المباشرة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer;">إغلاق النافذة</button>
        </div>

        ${labelsHtml}
        
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;
    
    printWindow.document.write(content);
    printWindow.document.close();
}

function printSeatingMapAction() {
    const selectedRoomVal = document.getElementById("filter-student-room").value;
    if (!selectedRoomVal) {
        showToast("تنبيه! يرجى اختيار القاعة أولاً من قائمة تصفية القاعات لمشاهدة وتوليد مخطط الجلوس الخاص بها.", "warning");
        return;
    }
    
    const roomNum = parseInt(selectedRoomVal);
    const roomStudents = state.students.filter(s => s.roomNum === roomNum);
    
    if (roomStudents.length === 0) {
        showToast("لا يوجد تلاميذ مسجلين في هذه القاعة لتوليد مخطط الجلوس.", "error");
        return;
    }
    
    // ترتيب تصاعدي حسب رقم التسجيل
    roomStudents.sort((a, b) => {
        const regA = parseFloat(a.registrationNum) || 0;
        const regB = parseFloat(b.registrationNum) || 0;
        if (regA !== regB) return regA - regB;
        return String(a.registrationNum).localeCompare(String(b.registrationNum));
    });
    
    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }
    
    let gridHtml = "";
    
    // توليد 21 خلية شبكية (7 صفوف × 3 أعمدة) لتمثيل ترتيب المقاعد الفعلي (7، 7، 6) تصاعدياً من الأسفل (عند الباب) للأعلى
    for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 3; col++) {
            let seatNum;
            if (col === 0) seatNum = (6 - row) + 1; // العمود الأول: الطاولات 1-7 تصاعدياً من الأسفل
            else if (col === 1) seatNum = (6 - row) + 8; // العمود الثاني: الطاولات 8-14 تصاعدياً من الأسفل
            else seatNum = (6 - row) + 15; // العمود الثالث: الطاولات 15-21 تصاعدياً من الأسفل
            
            if (seatNum === 21) {
                gridHtml += `<div class="desk-card empty-card" style="visibility: hidden; opacity: 0;"></div>`;
            } else {
                const student = roomStudents[seatNum - 1];
                const labelColor = (seatNum % 2 !== 0) ? "green-theme" : "brown-theme";
                const deskStr = `طاولة ${String(seatNum).padStart(2, '0')}`;
                
                if (student) {
                    gridHtml += `
                        <div class="desk-card ${labelColor}">
                            <div class="desk-header">
                                <span>${deskStr}</span>
                            </div>
                            <div class="desk-content">
                                <div class="desk-field">
                                    <span class="desk-label">المترشح:</span>
                                    <span class="desk-value value-name">${student.lastName} ${student.firstName}</span>
                                </div>
                                <div class="desk-field">
                                    <span class="desk-label">رقم التسجيل:</span>
                                    <span class="desk-value value-reg">${student.registrationNum}</span>
                                </div>
                            </div>
                        </div>
                    `;
                } else {
                    gridHtml += `
                        <div class="desk-card ${labelColor} vacant-card">
                            <div class="desk-header">
                                <span>${deskStr}</span>
                            </div>
                            <div class="desk-content" style="text-align: center; justify-content: center; min-height: 25px;">
                                <span style="font-size: 10px; font-weight: bold; color: #64748b;">مقعد شاغر</span>
                            </div>
                        </div>
                    `;
                }
            }
        }
    }
    
    let logoHtml = "";
    if (state.settings.logoBase64) {
        logoHtml = `<img src="${state.settings.logoBase64}" style="width: 55px; height: 55px; object-fit: contain;">`;
    } else {
        logoHtml = DEFAULT_LOGO_SVG;
    }
    
    const firstStudent = roomStudents[0];
    const committeeName = (firstStudent && firstStudent.onecCommittee) ? firstStudent.onecCommittee : "";
    
    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>مخطط جلوس وتوزيع المترشحين - القاعة ${String(roomNum).padStart(2, '0')}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                margin: 0;
                padding: 0;
                background-color: #ffffff;
                color: #000000;
                direction: rtl;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .no-print {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 15px;
                background: #f3f4f6;
                border-bottom: 1px solid #ccc;
            }
            .pdf-page {
                width: 210mm;
                height: 297mm;
                padding: 12mm 15mm;
                box-sizing: border-box;
                background: #fff;
                margin: 0 auto;
                page-break-after: always;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
            }
            @media print {
                .no-print { display: none !important; }
                body { background: #fff; }
                .pdf-page {
                    width: 210mm;
                    height: 297mm;
                    padding: 10mm 12mm;
                    margin: 0;
                    page-break-after: always;
                }
            }
            
            /* ترويسة مخطط الجلوس */
            .header-table {
                width: 100%;
                border-bottom: 2px solid #000;
                padding-bottom: 8px;
                margin-bottom: 10px;
            }
            
            /* مكتب الأستاذ والكرسي بتصميم هندسي */
            .teacher-area {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                margin-top: 5px;
                margin-bottom: 15px;
                gap: 5px;
            }
            .teacher-desk-draw {
                width: 160px;
                height: 32px;
                background-color: #f8fafc;
                border: 2px solid #475569;
                border-radius: 4px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 11px;
                font-weight: bold;
                color: #1e293b;
                box-shadow: inset 0 -2px 0 rgba(0,0,0,0.05);
                position: relative;
            }
            .teacher-chair-draw {
                width: 26px;
                height: 22px;
                background-color: #e2e8f0;
                border: 2px solid #475569;
                border-radius: 4px;
                position: relative;
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
            /* ظهر الكرسي موجه للأعلى، والأستاذ مواجه للأسفل باتجاه التلاميذ */
            .teacher-chair-draw::after {
                content: '';
                position: absolute;
                top: -4px; /* الظهر في الأعلى ليكون وجه الكرسي للأسفل باتجاه المكتب والتلاميذ */
                left: 3px;
                right: 3px;
                height: 5px;
                background-color: #475569;
                border-radius: 2px;
            }
            
            /* شبكة الطاولات */
            .seating-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 6px 18px; /* مسافة أوسع بين الأعمدة ومسافة ضيقة بين الصفوف لتفادي الفيض */
                flex-grow: 1;
                margin-bottom: 12px;
            }
            
            .desk-card {
                border-radius: 6px;
                padding: 4px 8px;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background-color: #ffffff;
                position: relative;
                overflow: hidden;
                height: 100%;
                min-height: 20mm;
                max-height: 23mm;
            }
            
            /* Green Theme Styling - Clean white background with vivid solid green header bar and 2px green border */
            .desk-card.green-theme {
                border: 2px solid #15803d;
            }
            .desk-card.green-theme .desk-header {
                background-color: #15803d;
                color: #ffffff;
            }
            .desk-card.green-theme .value-reg {
                color: #15803d;
            }
            
            /* Brown Theme Styling - Clean white background with solid brown header bar and 2px brown border */
            .desk-card.brown-theme {
                border: 2px solid #78350f;
            }
            .desk-card.brown-theme .desk-header {
                background-color: #78350f;
                color: #ffffff;
            }
            .desk-card.brown-theme .value-reg {
                color: #78350f;
            }
            
            .desk-card.vacant-card {
                border-style: dashed !important;
            }
            
            .desk-header {
                display: flex;
                justify-content: center;
                align-items: center;
                padding: 4px 8px;
                margin: -4px -8px 4px -8px; /* Negative margin to span full width and touch borders */
                font-weight: bold;
                font-size: 10px;
            }
            .room-badge, .seat-badge {
                font-size: 8px;
                font-weight: bold;
                padding: 1px 4px;
                border-radius: 4px;
                background-color: rgba(255, 255, 255, 0.15); /* Glassmorphic badge effect */
                color: #ffffff;
            }
            .desk-content {
                display: flex;
                flex-direction: column;
                gap: 2px;
                flex-grow: 1;
                justify-content: center;
            }
            .desk-field {
                display: flex;
                flex-direction: column;
                gap: 0px;
            }
            .desk-label {
                font-size: 8px;
                color: #4b5563;
                font-weight: bold;
            }
            .desk-value {
                font-weight: bold;
                color: #111827;
            }
            .value-name {
                font-size: 10px;
                color: #000;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .value-reg {
                font-size: 11px;
                font-family: monospace;
                letter-spacing: 0.5px;
            }
            
            .footer-signatures {
                border-top: 1.5px solid #000;
                padding-top: 8px;
                display: flex;
                justify-content: center;
                font-size: 11px;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div style="text-align: center; margin-bottom: 15px; display: flex; justify-content: flex-end; gap: 10px;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #7c3aed; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة المباشرة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer;">إغلاق النافذة</button>
        </div>
        
        <div class="pdf-page">
            <div>
                <!-- الترويسة الجزائرية المزدوجة الرسمية -->
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; border-bottom: 2px solid #000; padding-bottom: 6px;">
                    <div style="width: 35%; text-align: right; font-size: 10px; line-height: 1.4; color: #000; font-weight: 600;">
                        وزارة التربية الوطنية<br>
                        مديرية التربية لولاية: ${state.settings.wilaya}<br>
                        مركز الإجراء: ${state.settings.centerName}
                    </div>
                    <div style="width: 25%; text-align: center; display: flex; justify-content: center; align-items: center;">
                        <div style="width: 45px; height: 45px; display: flex; align-items: center; justify-content: center;">
                            ${logoHtml}
                        </div>
                    </div>
                    <div style="width: 35%; text-align: left; font-size: 10px; line-height: 1.4; color: #000; font-weight: 600;">
                        الديوان الوطني للامتحانات والمسابقات<br>
                        ${state.settings.onecBranch}<br>
                        رمز المركز: ${state.settings.centerCode}
                    </div>
                </div>
                
                <!-- عنوان المخطط الرئيسي -->
                <div style="text-align: center; margin-bottom: 10px;">
                    <h2 style="font-size: 12px; font-weight: bold; margin: 2px 0; color: #000;">الجمهورية الجزائرية الديمقراطية الشعبية</h2>
                    <h3 style="font-size: 13px; color: #059669; font-weight: bold; margin: 4px 0; border: 1.5px solid #000; display: inline-block; padding: 3px 15px; border-radius: 4px; background-color: #ecfdf5;">
                        مخطط جلوس وتوزيع المترشحين داخل القاعة
                    </h3>
                    <p style="font-size: 11px; margin: 3px 0; font-weight: bold; color: #000;">
                        ${state.settings.examName} - دورة: ${state.settings.examYear}
                    </p>
                    <div style="font-size: 12px; margin: 4px 0; color: #000; border: 1.5px solid #000; display: inline-block; padding: 2px 20px; font-weight:bold; background: #e0f2fe; border-radius: 12px;">
                        القاعة رقم: ${String(roomNum).padStart(2, '0')}${committeeName ? ` (${committeeName})` : ""}
                    </div>
                </div>
                
            </div>
            
            <!-- رسم بسيط لمكتب الأستاذ والكرسي (بجانب الحائط المقابل للباب - في الأعلى) -->
            <div class="teacher-area">
                <div class="teacher-chair-draw"></div>
                <div class="teacher-desk-draw">مكتب الأساتذة الحراس (سبورة القاعة)</div>
            </div>
            
            <!-- شبكة الطاولات الفعلية (7 صفوف × 3 أعمدة) -->
            <div class="seating-grid">
                ${gridHtml}
            </div>
            
            <!-- تذييل التوقيعات الرسمي للديوان -->
            <div class="footer-signatures">
                <div style="text-align: center; width: 50%;">
                    رئيس مركز الإجراء والتنظيم<br><br>
                    (الختم والتوقيع الرسمي للمركز)
                </div>
            </div>
        </div>
        
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;
    
    printWindow.document.write(content);
    printWindow.document.close();
}

// جعل الدوال متاحة عالمياً للأزرار المنشأة ديناميكياً داخل جداول المترشحين
window.openEditStudentModal = openEditStudentModal;
window.deleteStudentAction = deleteStudentAction;
window.printStudentLabelsAction = printStudentLabelsAction;
window.printSeatingMapAction = printSeatingMapAction;

// ==========================================================================
// 10. منطق إدارة أعضاء الأمانة والصور الشخصية (Secretariat Management)
// ==========================================================================

function openAddSecretariatModal() {
    document.getElementById("modal-secretariat-title").textContent = "إضافة عضو أمانة جديد";
    document.getElementById("secretariat-edit-id").value = "";
    document.getElementById("secretariat-name").value = "";
    document.getElementById("secretariat-role").value = "";
    
    // إزالة الصورة السابقة وتهيئة الواجهة
    const uploader = document.getElementById("secretariat-photo-uploader");
    uploader.removeAttribute("data-photo");
    
    const previewContainer = document.getElementById("secretariat-photo-preview-container");
    previewContainer.innerHTML = `<i data-lucide="image" class="placeholder-icon"></i>`;
    
    document.getElementById("btn-reset-secretariat-photo").style.display = "none";
    document.getElementById("secretariat-photo-file").value = "";
    
    document.getElementById("modal-secretariat").classList.add("active");
    lucide.createIcons();
}

function closeSecretariatModal() {
    document.getElementById("modal-secretariat").classList.remove("active");
}

function openEditSecretariatModal(id) {
    const member = state.secretariat.find(m => m.id === id);
    if (!member) return;
    
    document.getElementById("modal-secretariat-title").textContent = "تعديل بيانات عضو أمانة";
    document.getElementById("secretariat-edit-id").value = member.id;
    document.getElementById("secretariat-name").value = member.name;
    document.getElementById("secretariat-role").value = member.role;
    
    const uploader = document.getElementById("secretariat-photo-uploader");
    const previewContainer = document.getElementById("secretariat-photo-preview-container");
    
    if (member.photo) {
        uploader.setAttribute("data-photo", member.photo);
        previewContainer.innerHTML = `<img src="${member.photo}" alt="معاينة الصورة" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
        document.getElementById("btn-reset-secretariat-photo").style.display = "flex";
    } else {
        uploader.removeAttribute("data-photo");
        previewContainer.innerHTML = `<i data-lucide="image" class="placeholder-icon"></i>`;
        document.getElementById("btn-reset-secretariat-photo").style.display = "none";
    }
    
    document.getElementById("secretariat-photo-file").value = "";
    document.getElementById("modal-secretariat").classList.add("active");
    lucide.createIcons();
}

function handleSecretariatPhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
        showToast("يرجى اختيار ملف صورة صالح (PNG, JPG, JPEG)", "error");
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // استخدام Canvas لضغط الصورة وتقليص حجمها لتفادي نفاد سعة localStorage
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            
            const maxDim = 200; // أقصى بعد بالبكسل
            let width = img.width;
            let height = img.height;
            
            if (width > height) {
                if (width > maxDim) {
                    height = Math.round((height * maxDim) / width);
                    width = maxDim;
                }
            } else {
                if (height > maxDim) {
                    width = Math.round((width * maxDim) / height);
                    height = maxDim;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            ctx.drawImage(img, 0, 0, width, height);
            
            // ضغط الصورة إلى JPEG بجودة 0.7 للحصول على ملف خفيف جداً (10-20 كيلوبايت)
            const base64 = canvas.toDataURL("image/jpeg", 0.7);
            
            const uploader = document.getElementById("secretariat-photo-uploader");
            uploader.setAttribute("data-photo", base64);
            
            const previewContainer = document.getElementById("secretariat-photo-preview-container");
            previewContainer.innerHTML = `<img src="${base64}" alt="معاينة الصورة" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
            
            document.getElementById("btn-reset-secretariat-photo").style.display = "flex";
            showToast("تم رفع وضغط الصورة الشخصية بنجاح!", "success");
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function handleSecretariatPhotoReset() {
    const uploader = document.getElementById("secretariat-photo-uploader");
    uploader.removeAttribute("data-photo");
    
    const previewContainer = document.getElementById("secretariat-photo-preview-container");
    previewContainer.innerHTML = `<i data-lucide="image" class="placeholder-icon"></i>`;
    
    document.getElementById("btn-reset-secretariat-photo").style.display = "none";
    document.getElementById("secretariat-photo-file").value = "";
    
    lucide.createIcons();
    showToast("تم إلغاء الصورة الشخصية واستعادة الصورة الافتراضية.", "info");
}

function handleSecretariatFormSubmit(e) {
    e.preventDefault();
    
    const editId = document.getElementById("secretariat-edit-id").value;
    const name = document.getElementById("secretariat-name").value.trim();
    const role = document.getElementById("secretariat-role").value.trim();
    const photo = document.getElementById("secretariat-photo-uploader").getAttribute("data-photo") || "";
    
    if (!name || !role) {
        showToast("يرجى ملء جميع الحقول المطلوبة بشكل صحيح.", "error");
        return;
    }
    
    if (editId) {
        // تعديل بيانات عضو حالي
        const index = state.secretariat.findIndex(m => m.id === editId);
        if (index !== -1) {
            state.secretariat[index] = {
                ...state.secretariat[index],
                name: name,
                role: role,
                photo: photo
            };
            showToast("تم تحديث بيانات عضو الأمانة بنجاح!", "success");
        }
    } else {
        // إضافة عضو جديد
        const newMember = {
            id: `SEC${Date.now()}`,
            name: name,
            role: role,
            photo: photo
        };
        state.secretariat.push(newMember);
        showToast("تمت إضافة عضو الأمانة بنجاح!", "success");
    }
    
    saveStateToLocalStorage();
    closeSecretariatModal();
    renderSecretariatTable();
}

function deleteSecretariatAction(id) {
    const member = state.secretariat.find(m => m.id === id);
    if (!member) return;
    
    if (confirm(`هل أنت متأكد من حذف عضو الأمانة: "${member.name}"؟`)) {
        state.secretariat = state.secretariat.filter(m => m.id !== id);
        saveStateToLocalStorage();
        showToast("تم حذف عضو الأمانة بنجاح.", "info");
        renderSecretariatTable();
    }
}

function renderSecretariatTable() {
    const tbody = document.getElementById("secretariat-list-body");
    if (!tbody) return;
    
    if (!state.secretariat || state.secretariat.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="table-empty-state">
                    <i data-lucide="contact" style="width:3.5rem; height:3.5rem; opacity:0.4;"></i>
                    <p>لا يوجد أي أعضاء أمانة مسجلين حالياً بالمركز.</p>
                    <button type="button" class="btn btn-secondary mt-2" id="btn-load-demo-secretariat-inner">
                        <i data-lucide="sparkles"></i>
                        <span>توليد أعضاء أمانة تجريبيين</span>
                    </button>
                </td>
            </tr>
        `;
        const btnInner = document.getElementById("btn-load-demo-secretariat-inner");
        if (btnInner) {
            btnInner.addEventListener("click", loadDemoSecretariatData);
        }
        lucide.createIcons();
        return;
    }
    
    let html = "";
    state.secretariat.forEach(member => {
        let photoHtml = "";
        if (member.photo) {
            photoHtml = `<img src="${member.photo}" class="secretariat-table-avatar" alt="${member.name}">`;
        } else {
            photoHtml = `<div class="secretariat-table-avatar-placeholder"><i data-lucide="user"></i></div>`;
        }
        
        html += `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; justify-content: right;">
                        ${photoHtml}
                    </div>
                </td>
                <td style="font-weight: bold; color: var(--text-primary);">${member.name}</td>
                <td>
                    <span class="badge badge-primary-glow" style="font-size: 11px; font-weight: bold;">${member.role}</span>
                </td>
                <td>
                    <div class="table-actions" style="display: flex; gap: 8px;">
                        <button onclick="openEditSecretariatModal('${member.id}')" class="btn btn-icon btn-secondary-outline btn-xs" title="تعديل">
                            <i data-lucide="edit-3"></i>
                        </button>
                        <button onclick="deleteSecretariatAction('${member.id}')" class="btn btn-icon btn-danger-outline btn-xs" title="حذف">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
    lucide.createIcons();
}

function generateDemoSecretariat(silent = false) {
    state.secretariat = [
        {
            id: "SEC001",
            name: "د. عبد القادر علوي",
            role: "رئيس مركز الإجراء",
            photo: ""
        },
        {
            id: "SEC002",
            name: "أ. سهام رحماني",
            role: "نائبة رئيس المركز والأمينة العامة",
            photo: ""
        },
        {
            id: "SEC003",
            name: "أ. كمال سليماني",
            role: "عضو أمانة مكلف بالمطابقة ورقم الإغفال",
            photo: ""
        },
        {
            id: "SEC004",
            name: "أ. مريم بوزيد",
            role: "عضو أمانة مكلفة بالإحصاء وتوجيه الحراس",
            photo: ""
        },
        {
            id: "SEC005",
            name: "أ. رشيد بوقرة",
            role: "عضو أمانة مكلف بالتجهيز والأوراق الرسمية",
            photo: ""
        }
    ];
    
    saveStateToLocalStorage();
    if (!silent) {
        showToast("تم توليد 5 أعضاء أمانة تجريبيين بنجاح!", "success");
    }
}

function loadDemoSecretariatData() {
    generateDemoSecretariat(false);
    renderSecretariatTable();
}

// جعل دوال أعضاء الأمانة متاحة عالمياً للأحداث من HTML
window.openAddSecretariatModal = openAddSecretariatModal;
window.closeSecretariatModal = closeSecretariatModal;
window.openEditSecretariatModal = openEditSecretariatModal;
window.handleSecretariatPhotoUpload = handleSecretariatPhotoUpload;
window.handleSecretariatPhotoReset = handleSecretariatPhotoReset;
window.handleSecretariatFormSubmit = handleSecretariatFormSubmit;
window.deleteSecretariatAction = deleteSecretariatAction;
window.loadDemoSecretariatData = loadDemoSecretariatData;
window.renderSecretariatTable = renderSecretariatTable;

// دوال إدارة المظهر والطباعة المضافة حديثاً
function updateThemeIcons(isLight) {
    const sunIcon = document.getElementById("theme-icon-sun");
    const moonIcon = document.getElementById("theme-icon-moon");
    if (sunIcon && moonIcon) {
        if (isLight) {
            sunIcon.style.display = "block";
            moonIcon.style.display = "none";
        } else {
            sunIcon.style.display = "none";
            moonIcon.style.display = "block";
        }
    }
}

function printTeacherBadgesAction() {
    const activeTeachers = state.teachers.filter(t => t.isActive !== false);
    if (activeTeachers.length === 0) {
        showToast("قاعدة بيانات الأساتذة فارغة أو لا يوجد أساتذة نشطين لطباعة شاراتهم.", "warning");
        return;
    }

    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }

    let badgesHtml = "";
    activeTeachers.forEach(teacher => {
        badgesHtml += `
            <div class="badge-card">
                <div class="badge-header">
                    وزارة التربية الوطنية
                </div>
                <div class="badge-sub-header">
                    مركز الإجراء: ${state.settings.centerName}
                </div>
                <div class="badge-exam">
                    ${state.settings.examName} (${state.settings.examYear})
                </div>
                <div class="badge-body">
                    <div class="badge-info">
                        <div class="field"><span class="label">الاسم واللقب:</span> <span class="val">${teacher.firstName} ${teacher.lastName}</span></div>
                        <div class="field"><span class="label">الصفة:</span> <span class="val highlight">أستاذ حارس (${teacher.level})</span></div>
                        <div class="field"><span class="label">المادة:</span> <span class="val">${teacher.subject}</span></div>
                    </div>
                    <div class="badge-number-box">
                        <div class="num-title">رقم الحارس</div>
                        <div class="num-val">${teacher.specialCode || '000'}</div>
                    </div>
                </div>
                <div class="badge-footer">
                    * يرجى إبراز الشارة وحفظ الرقم الخاص *
                </div>
            </div>
        `;
    });

    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>طباعة شارات الأساتذة الحراس</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                margin: 0;
                padding: 10px;
                background-color: #ffffff;
                direction: rtl;
            }
            .no-print {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 15px;
                background: #f3f4f6;
                border-bottom: 1px solid #ccc;
                margin-bottom: 20px;
            }
            .badges-container {
                display: grid;
                grid-template-columns: repeat(2, 70mm);
                gap: 15px;
                justify-content: center;
                padding: 10px;
            }
            .badge-card {
                width: 70mm;
                height: 40mm;
                border: 1px dashed #4b5563;
                box-sizing: border-box;
                padding: 3mm 4mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background-color: #ffffff;
                color: #000000;
                position: relative;
                page-break-inside: avoid;
            }
            .badge-header {
                font-size: 8px;
                font-weight: bold;
                text-align: center;
                border-bottom: 1px solid #000;
                padding-bottom: 1px;
                line-height: 1.2;
            }
            .badge-sub-header {
                font-size: 7px;
                text-align: center;
                color: #374151;
                margin-top: 1px;
            }
            .badge-exam {
                font-size: 8px;
                font-weight: bold;
                color: #7c3aed;
                text-align: center;
                background-color: #f3e8ff;
                border-radius: 4px;
                padding: 1px 0;
                margin: 2px 0;
            }
            .badge-body {
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-grow: 1;
                margin: 1.5mm 0;
                gap: 2mm;
            }
            .badge-info {
                display: flex;
                flex-direction: column;
                gap: 0.8mm;
                width: 65%;
            }
            .field {
                font-size: 7.5px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.3;
            }
            .label {
                font-weight: bold;
                color: #1f2937;
            }
            .val {
                color: #000;
            }
            .val.highlight {
                font-weight: bold;
                color: #4f46e5;
            }
            .badge-number-box {
                width: 35%;
                height: 100%;
                border: 1.5px solid #7c3aed;
                background-color: #faf5ff;
                border-radius: 6px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                padding: 1px;
                box-sizing: border-box;
            }
            .num-title {
                font-size: 6.5px;
                font-weight: bold;
                color: #7c3aed;
                text-align: center;
            }
            .num-val {
                font-size: 18px;
                font-weight: 900;
                color: #5b21b6;
                font-family: monospace;
                line-height: 1.1;
            }
            .badge-footer {
                font-size: 6px;
                color: #6b7280;
                text-align: center;
                border-top: 0.5px solid #e5e7eb;
                padding-top: 1px;
            }
            @media print {
                .no-print {
                    display: none !important;
                }
                body {
                    padding: 0;
                    margin: 0;
                }
                .badges-container {
                    grid-template-columns: repeat(2, 70mm);
                    gap: 10px;
                }
            }
        </style>
    </head>
    <body>
        <div style="text-align: center;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #7c3aed; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer; margin-right: 8px;">إغلاق</button>
        </div>
        <div class="badges-container">
            ${badgesHtml}
        </div>
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
}

function printSecretariatBadgesAction() {
    const secretariat = state.secretariat || [];
    if (secretariat.length === 0) {
        showToast("قائمة أعضاء الأمانة فارغة لتوليد وطباعة شاراتهم.", "warning");
        return;
    }

    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }

    const defaultPhotoSvg = `data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="40" r="25" fill="%23d1d5db"/><path d="M10 85 C10 60 90 60 90 85" fill="%23d1d5db"/></svg>`;

    let badgesHtml = "";
    secretariat.forEach(member => {
        const photoUrl = member.photo || defaultPhotoSvg;
        badgesHtml += `
            <div class="badge-card">
                <div class="badge-header">
                    وزارة التربية الوطنية
                </div>
                <div class="badge-sub-header">
                    مركز الإجراء: ${state.settings.centerName}
                </div>
                <div class="badge-exam">
                    ${state.settings.examName} (${state.settings.examYear})
                </div>
                <div class="badge-body">
                    <div class="badge-info">
                        <div class="field"><span class="label">الاسم واللقب:</span> <span class="val font-bold">${member.name}</span></div>
                        <div class="field"><span class="label">الصفة:</span> <span class="val highlight">أعضاء الأمانة</span></div>
                        <div class="field-role" title="${member.role}"><span class="label">الوظيفة:</span> <span class="val-role">${member.role}</span></div>
                    </div>
                    <div class="badge-photo-box">
                        <img src="${photoUrl}" alt="الصورة الشخصية">
                    </div>
                </div>
                <div class="badge-footer">
                    * شارة رسمية خاصة بمركز الإجراء *
                </div>
            </div>
        `;
    });

    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>طباعة شارات أعضاء الأمانة</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                margin: 0;
                padding: 10px;
                background-color: #ffffff;
                direction: rtl;
            }
            .no-print {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 15px;
                background: #f3f4f6;
                border-bottom: 1px solid #ccc;
                margin-bottom: 20px;
            }
            .badges-container {
                display: grid;
                grid-template-columns: repeat(2, 70mm);
                gap: 15px;
                justify-content: center;
                padding: 10px;
            }
            .badge-card {
                width: 70mm;
                height: 40mm;
                border: 1px dashed #3b82f6;
                box-sizing: border-box;
                padding: 3mm 4mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background-color: #ffffff;
                color: #000000;
                position: relative;
                page-break-inside: avoid;
            }
            .badge-header {
                font-size: 8px;
                font-weight: bold;
                text-align: center;
                border-bottom: 1px solid #000;
                padding-bottom: 1px;
                line-height: 1.2;
            }
            .badge-sub-header {
                font-size: 7px;
                text-align: center;
                color: #374151;
                margin-top: 1px;
            }
            .badge-exam {
                font-size: 8px;
                font-weight: bold;
                color: #1d4ed8;
                text-align: center;
                background-color: #dbeafe;
                border-radius: 4px;
                padding: 1px 0;
                margin: 2px 0;
            }
            .badge-body {
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-grow: 1;
                margin: 1.5mm 0;
                gap: 2mm;
            }
            .badge-info {
                display: flex;
                flex-direction: column;
                gap: 0.8mm;
                width: 65%;
            }
            .field {
                font-size: 7.5px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.3;
            }
            .field-role {
                font-size: 7px;
                line-height: 1.2;
            }
            .label {
                font-weight: bold;
                color: #1f2937;
            }
            .val {
                color: #000;
            }
            .val.font-bold {
                font-weight: bold;
            }
            .val.highlight {
                font-weight: bold;
                color: #1d4ed8;
            }
            .val-role {
                color: #374151;
                font-size: 6.5px;
                display: block;
                max-height: 16px;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .badge-photo-box {
                width: 35%;
                display: flex;
                justify-content: center;
                align-items: center;
            }
            .badge-photo-box img {
                width: 18mm;
                height: 18mm;
                border-radius: 50%;
                border: 2px solid #3b82f6;
                object-fit: cover;
                box-shadow: 0 2px 4px rgba(59, 130, 246, 0.15);
            }
            .badge-footer {
                font-size: 6px;
                color: #6b7280;
                text-align: center;
                border-top: 0.5px solid #e5e7eb;
                padding-top: 1px;
            }
            @media print {
                .no-print {
                    display: none !important;
                }
                body {
                    padding: 0;
                    margin: 0;
                }
                .badges-container {
                    grid-template-columns: repeat(2, 70mm);
                    gap: 10px;
                }
            }
        </style>
    </head>
    <body>
        <div style="text-align: center;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #3b82f6; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer;">إجراء الطباعة</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer; margin-right: 8px;">إغلاق</button>
        </div>
        <div class="badges-container">
            ${badgesHtml}
        </div>
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
}

window.printTeacherBadgesAction = printTeacherBadgesAction;
window.printSecretariatBadgesAction = printSecretariatBadgesAction;
window.updateThemeIcons = updateThemeIcons;

// ==========================================================================
// دوال إدارة حضور وحوادث المترشحين والتقرير الوجيز للفترات (مدمجة وتفاعلية)
// ==========================================================================

function openRoomCandidatesModal(roomNum) {
    if (!state.isGenerated) return;
    
    const modal = document.getElementById("modal-room-candidates-attendance");
    if (!modal) return;
    
    document.getElementById("cand-modal-room-num").textContent = String(roomNum).padStart(2, '0');
    
    const selectedPeriod = state.periods.find(p => p.id === activePeriodTabId);
    document.getElementById("cand-modal-day").textContent = selectedPeriod.day;
    document.getElementById("cand-modal-period").textContent = `الفترة ${activePeriodTabId} (${selectedPeriod.time})`;
    document.getElementById("cand-modal-subject").textContent = selectedPeriod.subject;
    
    const roomStudents = state.students.filter(s => s.roomNum === roomNum);
    roomStudents.sort((a, b) => {
        const regA = parseFloat(a.registrationNum) || 0;
        const regB = parseFloat(b.registrationNum) || 0;
        if (regA !== regB) return regA - regB;
        return String(a.registrationNum).localeCompare(String(b.registrationNum));
    });
    
    const assign = state.assignments[activePeriodTabId];
    if (!assign.studentStatus) {
        assign.studentStatus = {};
    }
    
    const tbody = document.getElementById("cand-modal-table-body");
    tbody.innerHTML = "";
    
    if (roomStudents.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center text-muted py-4">لا يوجد تلاميذ مسجلين في هذه القاعة حالياً.</td>
            </tr>
        `;
    } else {
        roomStudents.forEach(student => {
            const status = assign.studentStatus[student.id] || "present";
            
            const tr = document.createElement("tr");
            tr.style.borderBottom = "1px solid rgba(255,255,255,0.05)";
            
            tr.innerHTML = `
                <td style="text-align: right; padding: 10px 8px; font-weight: bold; color: var(--text-primary);">${student.registrationNum || '-'}</td>
                <td style="text-align: right; padding: 10px 8px; font-weight: 600; color: #fff;">${student.lastName} ${student.firstName}</td>
                <td style="text-align: right; padding: 10px 8px; color: var(--text-muted); font-family: monospace;">طاولة ${student.deskNum || '-'}</td>
                <td style="text-align: left; padding: 10px 8px;">
                    <div class="status-group">
                        <button type="button" class="status-btn ${status === 'present' ? 'active' : ''}" data-status="present" onclick="toggleStudentPeriodStatusInline('${student.id}', 'present', ${roomNum})">حاضر</button>
                        <button type="button" class="status-btn ${status === 'absent' ? 'active' : ''}" data-status="absent" onclick="toggleStudentPeriodStatusInline('${student.id}', 'absent', ${roomNum})">غائب ❌</button>
                        <button type="button" class="status-btn ${status === 'late' ? 'active' : ''}" data-status="late" onclick="toggleStudentPeriodStatusInline('${student.id}', 'late', ${roomNum})">متأخر ⏳</button>
                        <button type="button" class="status-btn ${status === 'excluded' ? 'active' : ''}" data-status="excluded" onclick="toggleStudentPeriodStatusInline('${student.id}', 'excluded', ${roomNum})">إقصاء 🚫</button>
                        <button type="button" class="status-btn ${status === 'cheating' ? 'active' : ''}" data-status="cheating" onclick="toggleStudentPeriodStatusInline('${student.id}', 'cheating', ${roomNum})">غش ⚠️</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
    
    modal.classList.add("active");
}

function closeCandidateModal() {
    const modal = document.getElementById("modal-room-candidates-attendance");
    if (modal) modal.classList.remove("active");
    renderDistributionTab();
}

function toggleStudentPeriodStatusInline(studentId, status, roomNum) {
    if (!state.isGenerated) return;
    
    const assign = state.assignments[activePeriodTabId];
    if (!assign) return;
    
    if (!assign.studentStatus) {
        assign.studentStatus = {};
    }
    
    if (status === "present") {
        delete assign.studentStatus[studentId];
    } else {
        assign.studentStatus[studentId] = status;
    }
    
    saveStateToLocalStorage();
    openRoomCandidatesModal(roomNum);
}

function renderSummaryReportTab() {
    if (!state.isGenerated) {
        document.getElementById("report-no-data").style.display = "block";
        document.getElementById("report-dashboard-area").style.display = "none";
        return;
    }
    
    document.getElementById("report-no-data").style.display = "none";
    document.getElementById("report-dashboard-area").style.display = "block";
    
    // بناء قائمة التصفح للفترات
    const periodList = document.getElementById("period-nav-list-report");
    periodList.innerHTML = "";
    
    state.periods.forEach(period => {
        const li = document.createElement("li");
        li.className = `period-nav-item ${period.id === activePeriodTabIdReport ? "active" : ""}`;
        li.setAttribute("data-period-id", period.id);
        
        li.innerHTML = `
            <div class="p-nav-title">الفترة ${period.id} (${period.time})</div>
            <div class="p-nav-subject">${period.subject}</div>
        `;
        
        li.addEventListener("click", () => {
            activePeriodTabIdReport = period.id;
            renderSummaryReportTab();
        });
        
        periodList.appendChild(li);
    });
    
    // جلب معلومات الفترة وعرض التقرير التفاعلي
    const selectedPeriod = state.periods.find(p => p.id === activePeriodTabIdReport);
    const assign = state.assignments[activePeriodTabIdReport];
    if (!assign) return;
    
    const statusMap = assign.studentStatus || {};
    const rooms = [...new Set(state.students.map(s => s.roomNum))].filter(Boolean);
    rooms.sort((a, b) => a - b);
    
    let totalRegistered = 0;
    let totalAbsent = 0;
    let totalPapers = 0;
    
    let rowsHtml = "";
    rooms.forEach(roomNum => {
        const roomStudents = state.students.filter(s => s.roomNum === roomNum);
        const registered = roomStudents.length;
        const committee = roomStudents.length > 0 ? (roomStudents[0].onecCommittee || `اللجنة ${roomNum}`) : `اللجنة ${roomNum}`;
        
        let absent = 0;
        let late = 0;
        let excluded = 0;
        let cheating = 0;
        
        roomStudents.forEach(student => {
            const status = statusMap[student.id];
            if (status === 'absent') absent++;
            else if (status === 'late') late++;
            else if (status === 'excluded') excluded++;
            else if (status === 'cheating') cheating++;
        });
        
        const returnedPapers = registered; 
        totalRegistered += registered;
        totalAbsent += absent;
        totalPapers += returnedPapers;
        
        let obs = [];
        if (late > 0) obs.push(`${late} متأخر`);
        if (excluded > 0) obs.push(`${excluded} إقصاء`);
        if (cheating > 0) obs.push(`${cheating} حالة غش`);
        const obsText = obs.length > 0 ? obs.join('، ') : 'سير طبيعي';
        
        rowsHtml += `
            <tr style="border-bottom: 1px solid #ddd; color: #000000;">
                <td style="padding: 10px; font-weight: bold; border: 1px solid #ccc; text-align: center;">القاعة ${String(roomNum).padStart(2, '0')}</td>
                <td style="padding: 10px; border: 1px solid #ccc; text-align: center;">${committee}</td>
                <td style="padding: 10px; font-weight: bold; border: 1px solid #ccc; text-align: center;">${registered}</td>
                <td style="padding: 10px; color: ${absent > 0 ? '#ef4444' : '#000000'}; font-weight: ${absent > 0 ? 'bold' : 'normal'}; border: 1px solid #ccc; text-align: center;">${absent}</td>
                <td style="padding: 10px; font-weight: bold; border: 1px solid #ccc; text-align: center;">${returnedPapers}</td>
                <td style="padding: 10px; font-size: 11px; text-align: right; border: 1px solid #ccc; padding-right: 15px;">${obsText}</td>
            </tr>
        `;
    });
    
    // رئيس المركز
    const president = state.secretariat ? state.secretariat.find(m => m.role && (m.role.includes("رئيس مركز") || m.role.includes("رئيس المركز"))) : null;
    const presidentName = president ? president.name : "";
    
    const logoUrl = state.settings.logoBase64 || "";
    let logoHtml = "";
    if (logoUrl) {
        logoHtml = `<img src="${logoUrl}" style="max-height: 50px; margin-bottom: 5px;" alt="شعار">`;
    }
    
    const container = document.getElementById("report-live-preview-container");
    if (container) {
        container.innerHTML = `
            <div style="text-align: center; font-weight: bold; font-size: 13px; margin-bottom: 15px; color: #000;">الجمهورية الجزائرية الديمقراطية الشعبية</div>
            <div style="display: flex; justify-content: space-between; font-size: 10px; line-height: 1.5; color: #000; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px;">
                <div style="text-align: right; width: 35%;">
                    وزارة التربية الوطنية<br>
                    ${state.settings.onecBranch || 'فرع الديوان الوطني للامتحانات والمسابقات'}<br>
                    مديرية التربية لـ ${state.settings.wilaya || ''}
                </div>
                <div style="text-align: center; width: 30%;">
                    ${logoHtml}
                </div>
                <div style="text-align: left; width: 35%;">
                    مركز الإجراء: ${state.settings.centerName}<br>
                    رمز المركز: ${state.settings.centerCode || '-'}<br>
                    الامتحان: ${state.settings.examName} (${state.settings.examYear})
                </div>
            </div>
            
            <div style="text-align: center; margin: 15px 0;">
                <div style="font-size: 15px; font-weight: bold; border: 2px solid #000; padding: 6px 20px; display: inline-block; background-color: #f1f5f9; color: #000;">التقرير الوجيز لسير الاختبارات في القاعات</div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 15px; border: 1px solid #000; padding: 8px; font-size: 11px; color: #000;">
                <div><strong>اليوم والتاريخ:</strong> ${selectedPeriod.day}</div>
                <div><strong>الفترة:</strong> الفترة ${activePeriodTabIdReport} (${selectedPeriod.time})</div>
                <div style="grid-column: span 2;"><strong>مادة الاختبار:</strong> <span style="font-weight: bold; font-size: 12px; color: #1d4ed8;">${selectedPeriod.subject}</span></div>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; font-size: 11px; color: #000;">
                <thead>
                    <tr style="background-color: #f1f5f9;">
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">رقم القاعة</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">رمز / اسم اللجنة</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">المترشحين المسجلين</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">الغياب</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">أوراق الإجابة</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center;">ملاحظات وحوادث القاعة</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                    <tr style="font-weight: bold; background-color: #f1f5f9; border-top: 2px double #000;">
                        <td style="border: 1px solid #000; padding: 6px; text-align: center;">المجموع (${rooms.length} قاعة)</td>
                        <td style="border: 1px solid #000; padding: 6px; text-align: center;">-</td>
                        <td style="border: 1px solid #000; padding: 6px; text-align: center;">${totalRegistered}</td>
                        <td style="border: 1px solid #000; padding: 6px; text-align: center;">${totalAbsent}</td>
                        <td style="border: 1px solid #000; padding: 6px; text-align: center;">${totalPapers}</td>
                        <td style="border: 1px solid #000; padding: 6px; text-align: right; padding-right: 10px;">
                            ${totalAbsent > 0 ? `مجموع الغيابات: ${totalAbsent} مترشح` : 'سير طبيعي'}
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <div style="margin-top: 30px; display: flex; justify-content: flex-end; padding-left: 10px; color: #000;">
                <div style="text-align: center; width: 220px; border: 1px solid #000; padding: 10px; border-radius: 4px;">
                    <div style="font-weight: bold; font-size: 11px; margin-bottom: 35px; text-decoration: underline;">رئيس مركز الإجراء</div>
                    <div style="font-weight: bold; font-size: 11px;">${presidentName || 'إمضاء رئيس المركز'}</div>
                </div>
            </div>
        `;
    }
}

function printSummaryReportAction() {
    if (!state.isGenerated) {
        showToast("يرجى إجراء توزيع الحراس والتلاميذ أولاً قبل طباعة التقرير الوجيز.", "warning");
        return;
    }
    
    const selectedPeriod = state.periods.find(p => p.id === activePeriodTabIdReport);
    if (!selectedPeriod) {
        showToast("الفترة المحددة غير صالحة.", "error");
        return;
    }
    
    const printWindow = window.open("", "_blank", "width=920,height=950");
    if (!printWindow) {
        showToast("فشلت الطباعة! يرجى السماح بالنوافذ المنبثقة (Popups) في متصفحك.", "error");
        return;
    }
    
    const rooms = [...new Set(state.students.map(s => s.roomNum))].filter(Boolean);
    rooms.sort((a, b) => a - b);
    
    if (rooms.length === 0) {
        showToast("قائمة القاعات فارغة أو لا يوجد تلاميذ مسجلين بالمركز حالياً.", "warning");
        return;
    }
    
    const assign = state.assignments[activePeriodTabIdReport];
    const statusMap = (assign && assign.studentStatus) ? assign.studentStatus : {};
    
    let totalRegistered = 0;
    let totalAbsent = 0;
    let totalPapers = 0;
    
    let rowsHtml = "";
    rooms.forEach(roomNum => {
        const roomStudents = state.students.filter(s => s.roomNum === roomNum);
        const registered = roomStudents.length;
        const committee = roomStudents.length > 0 ? (roomStudents[0].onecCommittee || `اللجنة ${roomNum}`) : `اللجنة ${roomNum}`;
        
        let absent = 0;
        let late = 0;
        let excluded = 0;
        let cheating = 0;
        
        roomStudents.forEach(student => {
            const status = statusMap[student.id];
            if (status === 'absent') absent++;
            else if (status === 'late') late++;
            else if (status === 'excluded') excluded++;
            else if (status === 'cheating') cheating++;
        });
        
        // الأوراق المعادة دوما تساوي عدد المترشحين المسجلين حتى لو فيه غيابات
        const returnedPapers = registered; 
        
        totalRegistered += registered;
        totalAbsent += absent;
        totalPapers += returnedPapers;
        
        let obs = [];
        if (late > 0) obs.push(`${late} متأخر`);
        if (excluded > 0) obs.push(`${excluded} إقصاء`);
        if (cheating > 0) obs.push(`${cheating} حالة غش`);
        const obsText = obs.length > 0 ? obs.join('، ') : 'سير طبيعي';
        
        rowsHtml += `
            <tr>
                <td style="font-weight: bold;">القاعة ${String(roomNum).padStart(2, '0')}</td>
                <td>${committee}</td>
                <td style="font-weight: bold;">${registered}</td>
                <td style="color: ${absent > 0 ? '#ef4444' : '#000'}; font-weight: ${absent > 0 ? 'bold' : 'normal'};">${absent}</td>
                <td style="font-weight: bold;">${returnedPapers}</td>
                <td style="font-size: 11px; text-align: right; padding-right: 15px;">${obsText}</td>
            </tr>
        `;
    });
    
    // رئيس المركز
    const president = state.secretariat ? state.secretariat.find(m => m.role && (m.role.includes("رئيس مركز") || m.role.includes("رئيس المركز"))) : null;
    const presidentName = president ? president.name : "";
    
    const logoUrl = state.settings.logoBase64 || "";
    let logoHtml = "";
    if (logoUrl) {
        logoHtml = `<img src="${logoUrl}" class="center-logo" alt="شعار المؤسسة">`;
    }
    
    const content = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <title>التقرير الوجيز لسير الاختبارات في القاعات - الفترة ${activePeriodTabIdReport}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
        <style>
            body {
                font-family: 'Cairo', sans-serif;
                margin: 0;
                padding: 15px;
                background-color: #ffffff;
                color: #000000;
                direction: rtl;
            }
            .no-print {
                display: flex;
                justify-content: flex-end;
                gap: 10px;
                padding: 12px 20px;
                background: #f3f4f6;
                border-bottom: 1px solid #ccc;
                margin-bottom: 25px;
            }
            .print-area {
                max-width: 210mm;
                margin: 0 auto;
                background-color: #ffffff;
                padding: 10mm;
                box-sizing: border-box;
            }
            .official-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 20px;
                border-bottom: 2px solid #000;
                padding-bottom: 15px;
            }
            .header-right {
                text-align: right;
                font-size: 11px;
                line-height: 1.6;
                width: 35%;
            }
            .header-left {
                text-align: left;
                font-size: 11px;
                line-height: 1.6;
                width: 35%;
            }
            .header-center {
                text-align: center;
                flex-grow: 1;
                margin-top: 5px;
                width: 30%;
            }
            .republic-title {
                font-weight: bold;
                font-size: 13px;
                margin-bottom: 8px;
                text-align: center;
            }
            .center-logo {
                max-height: 60px;
                margin-bottom: 5px;
            }
            .report-title-container {
                text-align: center;
                margin: 25px 0 20px 0;
            }
            .report-title {
                font-size: 18px;
                font-weight: 700;
                border: 2px solid #000;
                padding: 8px 30px;
                display: inline-block;
                background-color: #f8fafc;
            }
            .metadata-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
                margin-bottom: 25px;
                background-color: #f8fafc;
                border: 1px solid #000;
                padding: 12px;
                border-radius: 4px;
                font-size: 12px;
            }
            .metadata-item {
                display: flex;
                gap: 8px;
            }
            .metadata-label {
                font-weight: bold;
                color: #374151;
            }
            .metadata-val {
                color: #000;
            }
            .report-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 15px;
                font-size: 12px;
            }
            .report-table th, .report-table td {
                border: 1px solid #000;
                padding: 10px 8px;
                text-align: center;
                line-height: 1.4;
            }
            .report-table th {
                background-color: #f1f5f9;
                font-weight: bold;
            }
            .report-table tr.totals-row {
                font-weight: bold;
                background-color: #f8fafc;
            }
            .report-table tr.totals-row td {
                border-top: 2px double #000;
            }
            .signature-section {
                margin-top: 50px;
                display: flex;
                justify-content: flex-end;
                padding-left: 20px;
            }
            .signature-box {
                text-align: center;
                width: 250px;
                border: 1px solid #000;
                padding: 15px;
                border-radius: 4px;
                background-color: #fff;
            }
            .signature-title {
                font-weight: bold;
                font-size: 12px;
                margin-bottom: 50px;
                text-decoration: underline;
            }
            .signature-name {
                font-weight: bold;
                font-size: 12px;
            }
            @media print {
                .no-print {
                    display: none !important;
                }
                body {
                    padding: 0;
                    margin: 0;
                    background-color: #ffffff;
                }
                .print-area {
                    padding: 0;
                    max-width: 100%;
                }
                .report-title {
                    background-color: transparent !important;
                }
                .metadata-grid {
                    background-color: transparent !important;
                    border: 1px solid #000 !important;
                }
                .report-table th {
                    background-color: #f3f4f6 !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .report-table tr.totals-row {
                    background-color: #f3f4f6 !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
            }
        </style>
    </head>
    <body>
        <div style="text-align: center;" class="no-print">
            <button onclick="window.print();" style="padding: 8px 16px; background-color: #10b981; color: white; border: none; border-radius: 6px; font-family: 'Cairo'; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">طباعة التقرير</button>
            <button onclick="window.close();" style="padding: 8px 16px; background-color: #f3f4f6; color: #333; border: 1px solid #ccc; border-radius: 6px; font-family: 'Cairo'; cursor: pointer; margin-right: 8px;">إغلاق</button>
        </div>
        <div class="print-area">
            <div class="republic-title">الجمهورية الجزائرية الديمقراطية الشعبية</div>
            <div class="official-header">
                <div class="header-right">
                    وزارة التربية الوطنية<br>
                    ${state.settings.onecBranch || 'فرع الديوان الوطني للامتحانات والمسابقات'}<br>
                    مديرية التربية لـ ${state.settings.wilaya || ''}
                </div>
                <div class="header-center">
                    ${logoHtml}
                </div>
                <div class="header-left">
                    مركز الإجراء: ${state.settings.centerName}<br>
                    رمز المركز: ${state.settings.centerCode || '-'}<br>
                    الامتحان: ${state.settings.examName} (${state.settings.examYear})
                </div>
            </div>
            
            <div class="report-title-container">
                <div class="report-title">التقرير الوجيز لسير الاختبارات في القاعات</div>
            </div>
            
            <div class="metadata-grid">
                <div class="metadata-item">
                    <span class="metadata-label">اليوم والتاريخ:</span>
                    <span class="metadata-val">${selectedPeriod.day}</span>
                </div>
                <div class="metadata-item">
                    <span class="metadata-label">الفترة:</span>
                    <span class="metadata-val">الفترة ${activePeriodTabIdReport} (${selectedPeriod.time})</span>
                </div>
                <div class="metadata-item" style="grid-column: span 2;">
                    <span class="metadata-label">مادة الاختبار:</span>
                    <span class="metadata-val" style="font-weight: bold; font-size: 13px; color: #1d4ed8;">${selectedPeriod.subject}</span>
                </div>
            </div>
            
            <table class="report-table">
                <thead>
                    <tr>
                        <th style="width: 15%;">رقم القاعة</th>
                        <th style="width: 20%;">رمز / اسم اللجنة</th>
                        <th style="width: 15%;">المترشحين المسجلين</th>
                        <th style="width: 15%;">الغياب</th>
                        <th style="width: 15%;">أوراق الإجابة</th>
                        <th style="width: 20%;">ملاحظات وحوادث القاعة</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                    <tr class="totals-row">
                        <td>المجموع (${rooms.length} قاعة)</td>
                        <td>-</td>
                        <td>${totalRegistered}</td>
                        <td>${totalAbsent}</td>
                        <td>${totalPapers}</td>
                        <td style="text-align: right; padding-right: 15px;">
                            ${totalAbsent > 0 ? `مجموع الغيابات: ${totalAbsent} مترشح` : 'سير طبيعي وخلو تام من الحوادث'}
                        </td>
                    </tr>
                </tbody>
            </table>
            
            <div class="signature-section">
                <div class="signature-box">
                    <div class="signature-title">رئيس مركز الإجراء</div>
                    <div class="signature-name">${presidentName || 'إمضاء رئيس المركز'}</div>
                </div>
            </div>
        </div>
        
        <script>
            window.onload = function() {
                setTimeout(function() {
                    window.print();
                }, 500);
            };
        </script>
    </body>
    </html>
    `;
    
    printWindow.document.write(content);
    printWindow.document.close();
}

window.printTeacherBadgesAction = printTeacherBadgesAction;
window.printSecretariatBadgesAction = printSecretariatBadgesAction;
window.updateThemeIcons = updateThemeIcons;
window.openRoomCandidatesModal = openRoomCandidatesModal;
window.closeCandidateModal = closeCandidateModal;
window.toggleStudentPeriodStatusInline = toggleStudentPeriodStatusInline;
window.renderSummaryReportTab = renderSummaryReportTab;
window.printSummaryReportAction = printSummaryReportAction;

