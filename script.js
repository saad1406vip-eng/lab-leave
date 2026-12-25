/* ============================================================
   script.js - Lab Leave System (ملف واحد يجمع script1-4)
   ============================================================ */

/* ============================================================
   script1.js - الجزء الأول: البيانات، الإعدادات، الروتيشن
   ============================================================ */

/* ===== 1. دوال التاريخ ===== */
function formatLocalDate(d) {
  if (!d || isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(str) {
  if (!str) return null;
  str = String(str).trim();
  let match = str.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if (match) {
    const d = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
    if (!isNaN(d.getTime())) return d;
  }
  match = str.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if (match) {
    const d = new Date(parseInt(match[3]), parseInt(match[1]) - 1, parseInt(match[2]));
    if (!isNaN(d.getTime())) return d;
  }
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d;
  return null;
}

function formatArabicDate(str) {
  if (!str) return "";
  const d = parseLocalDate(str);
  if (!d) return str;
  const months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/* ===== 2. البيانات الافتراضية ===== */
const DEFAULT_EMERGENCY = 5;
const DEFAULT_ANNUAL = 30;

const DEFAULT_EMPLOYEES = [
  {id:"0123105", csvId:"0123105", name:"سعد علي سعد القرني", section:"VIRO & REC", role:"رئيس القسم", fixedMorning:true},
  {id:"7670327", csvId:"7670327", name:"بدر محمد ماكن القرني", section:"VIRO & REC", role:"مشرف فنيين", fixedMorning:true},
  {id:"0123124", csvId:"0123124", name:"محمد دخيل الله محمد الغامدي", section:"CHEM & HORM", role:"فني", fixedMorning:true},
  {id:"66540", csvId:"66540", name:"حسام سعيد عبدالله القرني", section:"CHEM & HORM", role:"فني", group:2},
  {id:"7670350", csvId:"7670350", name:"منصور محمد منصور القرني", section:"CHEM & HORM", role:"فني", group:2},
  {id:"7221400", csvId:"7221400", name:"محمد سهلان سعد العلياني", section:"CHEM & HORM", role:"فني", group:2},
  {id:"7219250", csvId:"7219250", name:"مسفر عائض محمد القرني", section:"CHEM & HORM", role:"فني", group:1},
  {id:"7221389", csvId:"7221389", name:"محمد ناصر محمد القرني", section:"CHEM & HORM", role:"فني", group:1},
  {id:"7245417", csvId:"7245417", name:"حاتم خليفة كرار", section:"B/B & HEMA", role:"مرجع طبي + جودة", fixedMorning:true, noLeave:true},
  {id:"46139", csvId:"46139", name:"فهد عبدالله محمد القرني", section:"B/B & HEMA", role:"فني", group:2},
  {id:"0124959", csvId:"0124959", name:"محمد سعد عبدالله القرني", section:"B/B & HEMA", role:"فني", group:3},
  {id:"62526", csvId:"62526", name:"محمد صالح محمد الخثعمي", section:"B/B & HEMA", role:"فني", group:3},
  {id:"7707014", csvId:"7707014", name:"سعد عيد سعيد ال سعد القرني", section:"B/B & HEMA", role:"فني", group:3},
  {id:"0123074", csvId:"0123074", name:"سلطان محمد دخيل القرني", section:"B/B & HEMA", role:"فني", group:1},
  {id:"7241475", csvId:"7241475", name:"نايف عبدالله محبوب القرني", section:"B/B & HEMA", role:"فني", group:1},
  {id:"7669825", csvId:"7669825", name:"عبدالعزيز راشد جديع البريدي", section:"MICRO & PARA", role:"فني", fixedMorning:true},
  {id:"65269", csvId:"65269", name:"محمد خلف أحمد الخثعمي", section:"MICRO & PARA", role:"فني", fixedMorning:true},
  {id:"7670368", csvId:"7670368", name:"نايف محمد عبدالله العلياني", section:"MICRO & PARA", role:"فني", group:3},
  {id:"0131662", csvId:"0131662", name:"عبدالرحمن صالح عبدالرحمن القرني", section:"CHEM & HORM", role:"فني"}
];

/* ===== تحديث بيانات الموظفين (مطابقة ملف الإكسل الرسمي) ===== */
const DATA_VERSION = 4;
const ID_MIGRATIONS = { "01231051": "0123105", "01231243": "0123124" };
const CSVID_MIGRATIONS = { "665540": "66540" };

/* ===== أقسام الإقرار الاختياري ===== */
const DEFAULT_COVER_SECTIONS = [
  { name: "استقبال المختبر", type: "single" },
  { name: "بنك الدم", type: "single" },
  { name: "كيمياء", type: "single" },
  { name: "هرمونات", type: "single" },
  { name: "فيروسات", type: "single" },
  { name: "أحياء دقيقة", type: "single" },
  { name: "طفيليات", type: "single" },
  { name: "سيرولوجي", type: "single" },
  { name: "هيماتولوجي", type: "single" },
  { name: "أنسجة", type: "single" },
  { name: "سموم", type: "single" },
  { name: "استقبال سحب الدم", type: "single" },
  { name: "كيمياء وهرمونات", type: "merged" },
  { name: "هيماتولوجي وبنك دم", type: "merged" },
  { name: "استقبال وفيروسات", type: "merged" },
  { name: "أحياء دقيقة وطفيليات", type: "merged" },
  { name: "استقبال وأنسجة وسموم وطفيليات", type: "merged" },
  { name: "فحص الزواج والإقامات", type: "merged" }
];

const DEFAULT_GROUPS = {
  1: { name: "القروب 1", members: ["مسفر عائض محمد القرني", "سلطان محمد دخيل القرني", "محمد ناصر محمد القرني", "نايف عبدالله محبوب القرني"] },
  2: { name: "القروب 2", members: ["منصور محمد منصور القرني", "حسام سعيد عبدالله القرني", "محمد سهلان سعد العلياني", "فهد عبدالله محمد القرني"] },
  3: { name: "القروب 3", members: ["محمد صالح محمد الخثعمي", "سعد عيد سعيد ال سعد القرني", "محمد سعد عبدالله القرني", "نايف محمد عبدالله العلياني"] }
};

const DEFAULT_SECTIONS = {
  "VIRO & REC": { min: 1 },
  "CHEM & HORM": { min: 3 },
  "B/B & HEMA": { min: 2 },
  "MICRO & PARA": { min: 1 }
};
// أسماء الأقسام القديمة ← الأسماء الرسمية في الجدول
const SECTION_RENAMES = {
  "CHEM/REC": "VIRO & REC",
  "CHEM/VIRO/HERMONE": "CHEM & HORM",
  "BB/HEMA": "B/B & HEMA",
  "MICRO/PARA": "MICRO & PARA",
  // مسميات جدول 2027 ← مجموعة التغطية الصباحية
  "HEAD OF DEPT": "VIRO & REC",
  "SUPV. & REC": "VIRO & REC",
  "VIRO & SERO": "VIRO & REC",
  "HORMONES": "CHEM & HORM",
  "CHEMISTRY": "CHEM & HORM"
};

// الروتيشن للعرض فقط — فحص الإجازات يعتمد على الجدول الشهري المرفوع نفسه
const R_MISFER="مسفر عائض محمد القرني", R_SULTAN="سلطان محمد دخيل القرني", R_NASSER="محمد ناصر محمد القرني", R_NAIFA="نايف عبدالله محبوب القرني";
const R_HOSSAM="حسام سعيد عبدالله القرني", R_MANSOUR="منصور محمد منصور القرني", R_SAHLAN="محمد سهلان سعد العلياني", R_FAHAD="فهد عبدالله محمد القرني";
const R_SALEH="محمد صالح محمد الخثعمي", R_SAADEID="سعد عيد سعيد ال سعد القرني", R_MSAAD="محمد سعد عبدالله القرني", R_NAIFM="نايف محمد عبدالله العلياني";
const R_KHALAF="محمد خلف أحمد الخثعمي";
const DEFAULT_ROTATION = [
  { month: "أكتوبر 2026", year: 2026, monthNum: 10, evening: [R_MISFER, R_SULTAN], night: [R_NASSER, R_NAIFA], weekendMorning: [R_SALEH, R_NAIFM] },
  { month: "نوفمبر 2026", year: 2026, monthNum: 11, evening: [R_HOSSAM, R_MANSOUR], night: [R_SAHLAN, R_FAHAD], weekendMorning: [R_SAADEID, R_KHALAF] },
  { month: "ديسمبر 2026", year: 2026, monthNum: 12, evening: [R_SALEH, R_SAADEID], night: [R_MSAAD, R_NAIFM], weekendMorning: [R_MANSOUR, R_HOSSAM] },
  { month: "يناير 2027", year: 2027, monthNum: 1, evening: [R_MISFER, R_SULTAN], night: [R_NASSER, R_NAIFA], weekendMorning: [R_SAHLAN, R_FAHAD] },
  { month: "فبراير 2027", year: 2027, monthNum: 2, evening: [R_HOSSAM, R_MANSOUR], night: [R_SAHLAN, R_FAHAD], weekendMorning: [R_MISFER, R_NAIFA] },
  { month: "مارس 2027", year: 2027, monthNum: 3, evening: [R_SALEH, R_SAADEID], night: [R_MSAAD, R_NAIFM], weekendMorning: [R_SULTAN, R_NASSER] }
];

const MAX_ON_LEAVE_PER_SECTION = 1;

/* ===== 3. الحالة ===== */
let state = {
  year: 2026,
  usedEmergency: {},
  usedAnnual: {},
  leaveLog: [],
  schedules: {},
  archive: [],
  customRotation: null,
  employees: null,
  groups: null,
  sections: null,
  coverSections: null,
  lastCoverSection: "",
  dataVersion: 1
};

const STORAGE_KEY = "labLeaveState_v10";

function getEmployees() { return state.employees || DEFAULT_EMPLOYEES; }
function getGroups() { return state.groups || DEFAULT_GROUPS; }
function getSections() { return state.sections || DEFAULT_SECTIONS; }
function getActiveRotation() { return state.customRotation || DEFAULT_ROTATION; }
function getCoverSections() { return state.coverSections || DEFAULT_COVER_SECTIONS; }

/* ترحيل البيانات المحفوظة: تصحيح الأرقام الوظيفية والأسماء مع الحفاظ على السجل والأرصدة */
function migrateData() {
  if ((state.dataVersion || 1) >= DATA_VERSION) return;
  if ((state.dataVersion || 1) < 2) migrateToV2();
  if ((state.dataVersion || 1) < 3) migrateToV3();
  migrateToV4();
  state.dataVersion = DATA_VERSION;
}

/* v4: أقسام جدول 2027 (HEAD OF DEPT، CHEMISTRY ...) تُضم لمجموعات التغطية بدل أقسام منفصلة */
function migrateToV4() {
  const ren = n => SECTION_RENAMES[n] || n;
  if (state.sections) Object.keys(SECTION_RENAMES).forEach(k => { if (state.sections[k] && state.sections[ren(k)]) delete state.sections[k]; });
  Object.values(state.schedules || {}).forEach(s => {
    if (!s.empSections) return;
    if (!s.empSecRaw) s.empSecRaw = Object.assign({}, s.empSections);
    Object.keys(s.empSections).forEach(k => { s.empSections[k] = ren(s.empSections[k]); });
    Object.values(s.data || {}).forEach(day => {
      Object.keys(day).forEach(sec => {
        const t = ren(sec);
        if (t !== sec) { day[t] = (day[t] || []).concat(day[sec]); delete day[sec]; }
      });
    });
  });
}

/* v3: أسماء الأقسام الرسمية + صيغة الجداول الجديدة */
function migrateToV3() {
  const ren = n => SECTION_RENAMES[n] || n;
  if (state.sections) {
    const ns = {};
    Object.keys(state.sections).forEach(k => { ns[ren(k)] = state.sections[k]; });
    state.sections = ns;
  }
  (state.employees || []).forEach(e => { e.section = ren(e.section); });
  (state.leaveLog || []).forEach(l => { l.section = ren(l.section); });
  (state.archive || []).forEach(a => (a.leaveLog || []).forEach(l => { l.section = ren(l.section); }));
  // الروتيشن المعدّل سابقاً كان يحفظ الاسم الأول فقط (غير دقيق) → استعادة الافتراضي
  state.customRotation = null;
}

function migrateToV2() {
  const mapId = id => ID_MIGRATIONS[id] || id;
  const remapKeys = obj => {
    const out = {};
    Object.keys(obj || {}).forEach(k => { const nk = mapId(k); out[nk] = (out[nk] || 0) + obj[k]; });
    return out;
  };
  state.usedEmergency = remapKeys(state.usedEmergency);
  state.usedAnnual = remapKeys(state.usedAnnual);
  const fixLog = log => { log.empId = mapId(log.empId); if (log.coverId) log.coverId = mapId(log.coverId); };
  (state.leaveLog || []).forEach(fixLog);
  (state.archive || []).forEach(a => {
    (a.leaveLog || []).forEach(fixLog);
    a.usedEmergency = remapKeys(a.usedEmergency);
    a.usedAnnual = remapKeys(a.usedAnnual);
  });
  // تصحيح الأرقام داخل الجداول المرفوعة
  Object.values(state.schedules || {}).forEach(s => {
    Object.values(s.data || {}).forEach(day => {
      Object.keys(day).forEach(sec => {
        day[sec] = day[sec].map(id => CSVID_MIGRATIONS[id] || id);
      });
    });
  });
  // مزامنة الموظفين مع البيانات الصحيحة (مع الحفاظ على القسم والقروب المعدّلين)
  if (state.employees) {
    DEFAULT_EMPLOYEES.forEach(def => {
      const oldIds = Object.keys(ID_MIGRATIONS).filter(k => ID_MIGRATIONS[k] === def.id);
      const emp = state.employees.find(e => e.id === def.id || oldIds.includes(e.id));
      if (emp) {
        emp.id = def.id;
        emp.csvId = def.csvId;
        emp.name = def.name;
      } else {
        state.employees.push(JSON.parse(JSON.stringify(def)));
      }
    });
    const nameById = {};
    state.employees.forEach(e => nameById[e.id] = e.name);
    const fixNames = log => {
      if (nameById[log.empId]) log.empName = nameById[log.empId];
      if (log.coverId && nameById[log.coverId]) log.coverName = nameById[log.coverId];
    };
    (state.leaveLog || []).forEach(fixNames);
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { console.error("فشل الحفظ:", e); }
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = Object.assign(state, parsed);
    }
  } catch (e) { console.error("فشل التحميل:", e); }
}

function getUsedEmergency(empId) { return state.usedEmergency[empId] || 0; }
function getUsedAnnual(empId) { return state.usedAnnual[empId] || 0; }
function getRemainingEmergency(empId) { return DEFAULT_EMERGENCY - getUsedEmergency(empId); }
function getRemainingAnnual(empId) { return DEFAULT_ANNUAL - getUsedAnnual(empId); }

/* ===== 4. الروتيشن ===== */
function generateRotationTimeline(count = 6) {
  const START_YEAR = 2026;
  const START_MONTH = 10;
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  if (year < START_YEAR || (year === START_YEAR && month < START_MONTH)) {
    year = START_YEAR; month = START_MONTH;
  }
  const monthsSinceStart = (year - START_YEAR) * 12 + (month - START_MONTH);
  const monthNames = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const rot = getActiveRotation();
  const timeline = [];
  for (let i = 0; i < count; i++) {
    const idx = monthsSinceStart + i;
    const cycleIdx = ((idx % rot.length) + rot.length) % rot.length;
    const r = rot[cycleIdx];
    const actualYear = START_YEAR + Math.floor((START_MONTH - 1 + idx) / 12);
    const actualMonth = ((START_MONTH - 1 + idx) % 12) + 1;
    timeline.push({ ...r, year: actualYear, monthNum: actualMonth, displayName: `${monthNames[actualMonth - 1]} ${actualYear}` });
  }
  return timeline;
}

function findRotationForMonth(year, monthNum) {
  const rot = getActiveRotation();
  const START_YEAR = 2026;
  const START_MONTH = 10;
  const monthsSinceStart = (year - START_YEAR) * 12 + (monthNum - START_MONTH);
  const cycleIdx = ((monthsSinceStart % rot.length) + rot.length) % rot.length;
  return rot[cycleIdx];
}

/* ===== 5. الإعدادات ===== */
function openSettings() {
  document.getElementById("settingsModal").classList.add("active");
  renderEmployeesList();
  renderSectionsList();
  renderGroupsList();
  renderSettingsSchedules();
  renderRotationView();
  renderMonthSelector();
}

function closeSettings() {
  document.getElementById("settingsModal").classList.remove("active");
}

function switchTab(tabName) {
  document.querySelectorAll(".settings-tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".settings-tab-content").forEach(t => t.classList.remove("active"));
  const tab = document.querySelector(`.settings-tab[onclick="switchTab('${tabName}')"]`);
  if (tab) tab.classList.add("active");
  const content = document.getElementById(`tab-${tabName}`);
  if (content) content.classList.add("active");
}

/* ===== 6. إدارة الموظفين ===== */
function renderEmployeesList() {
  const container = document.getElementById("employeesList");
  const emps = getEmployees();
  if (emps.length === 0) {
    container.innerHTML = `<p style="color:#999; text-align:center;">لا يوجد موظفون</p>`;
    return;
  }
  let html = "";
  emps.forEach(emp => {
    html += `<div class="emp-mini-row">
      <div class="emp-info">
        <b>${emp.name}</b><br>
        الرقم: ${emp.id} | القسم: ${emp.section}
      </div>
      <div class="emp-actions">
        <button class="small warning" onclick="editEmployee('${emp.id}')">✏️</button>
        <button class="small danger" onclick="deleteEmployee('${emp.id}')">🗑️</button>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

let currentEditEmpId = null;

function openAddEmployee() {
  currentEditEmpId = null;
  document.getElementById("empFormTitle").textContent = "➕ إضافة موظف";
  document.getElementById("empFormName").value = "";
  document.getElementById("empFormId").value = "";
  document.getElementById("empFormId").disabled = false;
  populateSectionDropdown();
  populateGroupDropdown();
  const firstSection = Object.keys(getSections())[0] || "";
  document.getElementById("empFormSection").value = firstSection;
  document.getElementById("empFormStatus").innerHTML = "";
  document.getElementById("empFormModal").classList.add("active");
}

function editEmployee(empId) {
  const emp = getEmployees().find(e => e.id === empId);
  if (!emp) return;
  currentEditEmpId = empId;
  document.getElementById("empFormTitle").textContent = "✏️ تعديل موظف";
  document.getElementById("empFormName").value = emp.name;
  document.getElementById("empFormId").value = emp.id;
  document.getElementById("empFormId").disabled = true;
  populateSectionDropdown();
  populateGroupDropdown();
  document.getElementById("empFormSection").value = emp.section;
  const gSel = document.getElementById("empFormGroup"); if (gSel) gSel.value = emp.group || "";
  document.getElementById("empFormStatus").innerHTML = "";
  document.getElementById("empFormModal").classList.add("active");
}

function populateSectionDropdown() {
  const sel = document.getElementById("empFormSection");
  sel.innerHTML = "";
  Object.keys(getSections()).forEach(secName => {
    const opt = document.createElement("option");
    opt.value = secName;
    opt.textContent = secName;
    sel.appendChild(opt);
  });
}

function populateGroupDropdown() {
  const sel = document.getElementById("empFormGroup");
  if (!sel) return; // القروبات أُزيلت من الواجهة (المناوبات تُقرأ من جدول المختبر)
  sel.innerHTML = `<option value="">بدون قروب</option>`;
  Object.keys(getGroups()).forEach(gId => {
    const opt = document.createElement("option");
    opt.value = gId;
    opt.textContent = getGroups()[gId].name;
    sel.appendChild(opt);
  });
}

function closeEmpForm() {
  document.getElementById("empFormModal").classList.remove("active");
}

function saveEmployee() {
  const name = document.getElementById("empFormName").value.trim();
  const id = document.getElementById("empFormId").value.trim();
  const section = document.getElementById("empFormSection").value;
  const gEl = document.getElementById("empFormGroup");
  const group = gEl ? gEl.value : "";
  const statusDiv = document.getElementById("empFormStatus");
  
  if (!name) { statusDiv.innerHTML = `<div class="alert danger">❌ الاسم مطلوب</div>`; return; }
  if (!id) { statusDiv.innerHTML = `<div class="alert danger">❌ الرقم الوظيفي مطلوب</div>`; return; }
  if (!section) { statusDiv.innerHTML = `<div class="alert danger">❌ القسم مطلوب</div>`; return; }
  
  if (!state.employees) state.employees = JSON.parse(JSON.stringify(getEmployees()));
  
  if (currentEditEmpId) {
    const emp = state.employees.find(e => e.id === currentEditEmpId);
    if (!emp) { statusDiv.innerHTML = `<div class="alert danger">❌ لم يتم العثور على الموظف</div>`; return; }
    emp.name = name;
    emp.section = section;
    if (gEl) emp.group = group ? parseInt(group) : null;
  } else {
    if (state.employees.find(e => e.id === id)) {
      statusDiv.innerHTML = `<div class="alert danger">❌ الرقم الوظيفي موجود مسبقاً</div>`;
      return;
    }
    state.employees.push({
      id: id,
      csvId: id.replace(/^0+/, ""),
      name: name,
      section: section,
      role: "فني",
      group: group ? parseInt(group) : null
    });
  }
  
  if (group) updateGroupMembers(parseInt(group));
  saveState();
  statusDiv.innerHTML = `<div class="alert success">✅ تم الحفظ بنجاح</div>`;
  renderEmployeesList();
  populateLeaveEmpDropdown();
  populateFilterSectionDropdown();
  setTimeout(() => { closeEmpForm(); }, 800);
}

function updateGroupMembers(groupId) {
  if (!state.groups) state.groups = JSON.parse(JSON.stringify(getGroups()));
  const group = state.groups[groupId];
  if (!group) return;
  group.members = state.employees.filter(e => e.group === groupId).map(e => e.name);
}

function deleteEmployee(empId) {
  if (!confirm("هل أنت متأكد من حذف هذا الموظف نهائياً؟")) return;
  if (!state.employees) state.employees = JSON.parse(JSON.stringify(getEmployees()));
  state.employees = state.employees.filter(e => e.id !== empId);
  if (!state.groups) state.groups = JSON.parse(JSON.stringify(getGroups()));
  Object.keys(state.groups).forEach(gId => {
    state.groups[gId].members = state.groups[gId].members.filter(m => {
      return !!state.employees.find(e => e.name === m);
    });
  });
  saveState();
  renderEmployeesList();
  populateLeaveEmpDropdown();
  populateFilterSectionDropdown();
}

/* ===== 7. إدارة الأقسام ===== */
function renderSectionsList() {
  const container = document.getElementById("sectionsList");
  const sections = getSections();
  let html = "";
  Object.keys(sections).forEach(secName => {
    html += `<div class="section-mini-row">
      <div>
        <b>${secName}</b><br>
        <span style="font-size:12px; color:#718096;">الحد الأدنى الآمن: ${sections[secName].min}</span>
      </div>
      <div>
        <button class="small warning" onclick="editSection('${secName}')">✏️</button>
        <button class="small danger" onclick="deleteSection('${secName}')">🗑️</button>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

let currentEditSectionName = null;

function openAddSection() {
  currentEditSectionName = null;
  document.getElementById("sectionFormTitle").textContent = "➕ إضافة قسم";
  document.getElementById("sectionFormName").value = "";
  document.getElementById("sectionFormName").disabled = false;
  document.getElementById("sectionFormMin").value = 1;
  document.getElementById("sectionFormStatus").innerHTML = "";
  document.getElementById("sectionFormModal").classList.add("active");
}

function editSection(secName) {
  currentEditSectionName = secName;
  document.getElementById("sectionFormTitle").textContent = "✏️ تعديل قسم";
  document.getElementById("sectionFormName").value = secName;
  document.getElementById("sectionFormName").disabled = false;
  document.getElementById("sectionFormMin").value = getSections()[secName].min;
  document.getElementById("sectionFormStatus").innerHTML = "";
  document.getElementById("sectionFormModal").classList.add("active");
}

function closeSectionForm() {
  document.getElementById("sectionFormModal").classList.remove("active");
}

function saveSection() {
  const name = document.getElementById("sectionFormName").value.trim();
  const min = parseInt(document.getElementById("sectionFormMin").value);
  const statusDiv = document.getElementById("sectionFormStatus");
  
  if (!name) { statusDiv.innerHTML = `<div class="alert danger">❌ اسم القسم مطلوب</div>`; return; }
  if (!min || min < 1) { statusDiv.innerHTML = `<div class="alert danger">❌ الحد الأدنى يجب أن يكون 1 على الأقل</div>`; return; }
  
  if (!state.sections) state.sections = JSON.parse(JSON.stringify(getSections()));
  
  if (currentEditSectionName) {
    if (name !== currentEditSectionName) {
      state.sections[name] = state.sections[currentEditSectionName];
      delete state.sections[currentEditSectionName];
      if (state.employees) {
        state.employees.forEach(e => {
          if (e.section === currentEditSectionName) e.section = name;
        });
      }
    }
    state.sections[name].min = min;
  } else {
    if (state.sections[name]) {
      statusDiv.innerHTML = `<div class="alert danger">❌ اسم القسم موجود مسبقاً</div>`;
      return;
    }
    state.sections[name] = { min: min };
  }
  
  saveState();
  statusDiv.innerHTML = `<div class="alert success">✅ تم الحفظ بنجاح</div>`;
  renderSectionsList();
  populateFilterSectionDropdown();
  setTimeout(() => { closeSectionForm(); }, 800);
}

function deleteSection(secName) {
  if (!confirm(`هل أنت متأكد من حذف القسم "${secName}"؟`)) return;
  if (!state.sections) state.sections = JSON.parse(JSON.stringify(getSections()));
  delete state.sections[secName];
  saveState();
  renderSectionsList();
  populateFilterSectionDropdown();
}

/* ===== 8. إدارة القروبات ===== */
function renderGroupsList() {
  const container = document.getElementById("groupsList");
  if (!container) return;
  const groups = getGroups();
  let html = "";
  Object.keys(groups).forEach(gId => {
    const g = groups[gId];
    html += `<div class="group-edit-card">
      <div class="group-header">
        <b>${g.name}</b>
        <div>
          <button class="small warning" onclick="editGroup('${gId}')">✏️</button>
          <button class="small danger" onclick="deleteGroup('${gId}')">🗑️</button>
        </div>
      </div>
      <div style="font-size:12px; color:#4a5568;">الأعضاء: ${g.members.join(" • ") || "لا يوجد"}</div>
    </div>`;
  });
  container.innerHTML = html;
}

let currentEditGroupId = null;

function openAddGroup() {
  currentEditGroupId = null;
  document.getElementById("groupFormTitle").textContent = "➕ إضافة قروب";
  document.getElementById("groupFormName").value = "";
  document.getElementById("groupFormStatus").innerHTML = "";
  document.getElementById("groupFormModal").classList.add("active");
}

function editGroup(gId) {
  currentEditGroupId = gId;
  document.getElementById("groupFormTitle").textContent = "✏️ تعديل قروب";
  document.getElementById("groupFormName").value = getGroups()[gId].name;
  document.getElementById("groupFormStatus").innerHTML = "";
  document.getElementById("groupFormModal").classList.add("active");
}

function closeGroupForm() {
  document.getElementById("groupFormModal").classList.remove("active");
}

function saveGroup() {
  const name = document.getElementById("groupFormName").value.trim();
  const statusDiv = document.getElementById("groupFormStatus");
  
  if (!name) { statusDiv.innerHTML = `<div class="alert danger">❌ اسم القروب مطلوب</div>`; return; }
  if (!state.groups) state.groups = JSON.parse(JSON.stringify(getGroups()));
  
  if (currentEditGroupId) {
    state.groups[currentEditGroupId].name = name;
  } else {
    const existingIds = Object.keys(state.groups).map(Number);
    const newId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
    state.groups[newId] = { name: name, members: [] };
  }
  
  saveState();
  statusDiv.innerHTML = `<div class="alert success">✅ تم الحفظ بنجاح</div>`;
  renderGroupsList();
  populateGroupDropdown();
  setTimeout(() => { closeGroupForm(); }, 800);
}

function deleteGroup(gId) {
  if (!confirm(`هل أنت متأكد من حذف القروب؟`)) return;
  if (!state.groups) state.groups = JSON.parse(JSON.stringify(getGroups()));
  delete state.groups[gId];
  if (state.employees) {
    state.employees.forEach(e => {
      if (e.group == gId) e.group = null;
    });
  }
  saveState();
  renderGroupsList();
  populateGroupDropdown();
}

/* ===== 9. عرض الروتيشن ===== */
function shortName(n) { return String(n).split(" ").slice(0, 2).join(" "); }

// يستخرج المناوبين من الجدول المرفوع نفسه (مسائي/ليلي/صباح الويكند/شفتات رمضان)
function rotationFromSchedule(monthKey) {
  const s = state.schedules[monthKey];
  if (!s || !s.codes) return null;
  const sets = { E: new Set(), N: new Set(), WE: new Set(), R2: new Set(), R3: new Set(), R4: new Set() };
  Object.keys(s.codes).forEach(dk => {
    const d = parseLocalDate(dk); const we = d.getDay() === 5 || d.getDay() === 6;
    Object.entries(s.codes[dk]).forEach(([k, c]) => {
      const g = shiftGroup(c, we);
      if (g && sets[g]) sets[g].add(k);
    });
  });
  const nm = set => Array.from(set).map(k => shortName(s.empNames[k] || k));
  return { E: nm(sets.E), N: nm(sets.N), WE: nm(sets.WE), R2: nm(sets.R2), R3: nm(sets.R3), R4: nm(sets.R4) };
}

function renderRotationView() {
  const container = document.getElementById("rotationView");
  const months = generateRotationTimeline(12);
  const pad = n => String(n).padStart(2, "0");
  let html = "";
  months.forEach((r, i) => {
    const fs = rotationFromSchedule(`${r.year}-${pad(r.monthNum)}`);
    const line = (icon, label, list) => list && list.length ? `<div class="shift-line">${icon} ${label}: <b>${list.join(" - ")}</b></div>` : "";
    if (fs) {
      html += `<div class="rotation-view-card ${i === 0 ? 'current' : ''}">
        <div class="month-name">${r.displayName} <small style="color:#27ae60;">✓ من الجدول</small></div>
        ${line("🌙", "مسائي", fs.E)}${line("⭐", "ليلي", fs.N)}${line("📅", "ويكند", fs.WE)}
        ${line("🌇", "رمضان R2", fs.R2)}${line("🌃", "رمضان R3", fs.R3)}${line("🌅", "رمضان R4", fs.R4)}
      </div>`;
    } else if (i < 6) {
      html += `<div class="rotation-view-card ${i === 0 ? 'current' : ''}">
        <div class="month-name">${r.displayName} <small style="color:#e67e22;">تقديري — ارفع جدول الشهر</small></div>
        <div class="shift-line">🌙 مسائي: <b>${r.evening.map(shortName).join(" - ")}</b></div>
        <div class="shift-line">⭐ ليلي: <b>${r.night.map(shortName).join(" - ")}</b></div>
        <div class="shift-line">📅 ويكند: <b>${r.weekendMorning.map(shortName).join(" - ")}</b></div>
      </div>`;
    }
  });
  container.innerHTML = html;
}

let currentEditMonthIdx = 0;

function renderMonthSelector() {
  const rot = getActiveRotation();
  const container = document.getElementById("monthSelector");
  if (!container) return; // تعديل الروتيشن أُزيل: الروتيشن يُقرأ من جدول المختبر
  const monthNames = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  let html = "";
  rot.forEach((r, idx) => {
    const displayName = `${monthNames[r.monthNum - 1]} ${r.year}`;
    html += `<div class="month-btn ${idx === currentEditMonthIdx ? 'active' : ''}" onclick="selectEditMonth(${idx})">${displayName}</div>`;
  });
  container.innerHTML = html;
  renderMonthEditPanels();
}

function selectEditMonth(idx) {
  currentEditMonthIdx = idx;
  renderMonthSelector();
}

function renderMonthEditPanels() {
  const rot = getActiveRotation();
  const container = document.getElementById("monthEditPanels");
  if (!container) return;
  const monthNames = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const candidateEmps = getEmployees().filter(e => !e.noLeave && e.role === "فني");
  const has = (list, e) => list.some(n => n === e.name || e.name.includes(n));
  
  let html = "";
  rot.forEach((r, idx) => {
    const displayName = `${monthNames[r.monthNum - 1]} ${r.year}`;
    html += `<div class="month-edit-panel ${idx === currentEditMonthIdx ? 'active' : ''}" id="monthPanel_${idx}">
      <h4 style="color:#1a3a5c; text-align:center;">📅 ${displayName}</h4>
      
      <div class="shift-edit-box">
        <div class="shift-title" style="color:#e67e22;">🌙 المسائي (اختر 2 بالضبط):</div>
        <div class="checkbox-grid">
          ${candidateEmps.map(e => {
            const checked = has(r.evening, e);
            return `<label><input type="checkbox" class="evening_${idx}" value="${e.name}" ${checked ? 'checked' : ''}> ${e.name}</label>`;
          }).join("")}
        </div>
      </div>
      
      <div class="shift-edit-box">
        <div class="shift-title" style="color:#8e44ad;">⭐ الليلي (اختر 2 بالضبط):</div>
        <div class="checkbox-grid">
          ${candidateEmps.map(e => {
            const checked = has(r.night, e);
            return `<label><input type="checkbox" class="night_${idx}" value="${e.name}" ${checked ? 'checked' : ''}> ${e.name}</label>`;
          }).join("")}
        </div>
      </div>
      
      <div class="shift-edit-box">
        <div class="shift-title" style="color:#27ae60;">📅 صباح الويكند (اختر 2 بالضبط):</div>
        <div class="checkbox-grid">
          ${candidateEmps.map(e => {
            const checked = has(r.weekendMorning, e);
            return `<label><input type="checkbox" class="weekend_${idx}" value="${e.name}" ${checked ? 'checked' : ''}> ${e.name}</label>`;
          }).join("")}
        </div>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

function saveRotationEdits() {
  const rot = getActiveRotation();
  const statusDiv = document.getElementById("rotationEditStatus");
  const newRot = [];
  
  for (let idx = 0; idx < rot.length; idx++) {
    const evening = Array.from(document.querySelectorAll(`.evening_${idx}:checked`)).map(c => c.value);
    const night = Array.from(document.querySelectorAll(`.night_${idx}:checked`)).map(c => c.value);
    const weekend = Array.from(document.querySelectorAll(`.weekend_${idx}:checked`)).map(c => c.value);
    
    if (evening.length !== 2) { statusDiv.innerHTML = `<div class="alert danger">❌ ${rot[idx].month}: يجب اختيار 2 للمسائي</div>`; return; }
    if (night.length !== 2) { statusDiv.innerHTML = `<div class="alert danger">❌ ${rot[idx].month}: يجب اختيار 2 لليلي</div>`; return; }
    if (weekend.length !== 2) { statusDiv.innerHTML = `<div class="alert danger">❌ ${rot[idx].month}: يجب اختيار 2 لصباح الويكند</div>`; return; }
    
    newRot.push({ ...rot[idx], evening, night, weekendMorning: weekend });
  }
  
  state.customRotation = newRot;
  saveState();
  statusDiv.innerHTML = `<div class="alert success">✅ تم الحفظ بنجاح.</div>`;
  renderRotationView();
  renderMonthSelector();
  setTimeout(() => { statusDiv.innerHTML = ""; }, 3000);
}

function resetRotationToDefault() {
  if (!confirm("استعادة الروتيشن الافتراضي؟")) return;
  state.customRotation = null;
  saveState();
  currentEditMonthIdx = 0;
  renderRotationView();
  renderMonthSelector();
  document.getElementById("rotationEditStatus").innerHTML = `<div class="alert success">✅ تم استعادة الروتيشن الافتراضي.</div>`;
  setTimeout(() => { document.getElementById("rotationEditStatus").innerHTML = ""; }, 3000);
}

/* ============================================================
   script2.js - الجزء الثاني: رفع الجداول واكتشاف الجديد
   ============================================================ */

let detectedNewEmployees = [];
let detectedNewSections = [];

const MONTH_NAMES_MAP = {
  "يناير":1,"فبراير":2,"مارس":3,"ابريل":4,"أبريل":4,"مايو":5,"يونيو":6,"يوليو":7,"اغسطس":8,"أغسطس":8,"سبتمبر":9,"اكتوبر":10,"أكتوبر":10,"نوفمبر":11,"ديسمبر":12,
  "jan":1,"feb":2,"mar":3,"apr":4,"may":5,"jun":6,"jul":7,"aug":8,"sep":9,"oct":10,"nov":11,"dec":12
};

function extractMonthFromFilename(filename) {
  const name = filename.replace(/\.(csv|txt|xlsx|xls)$/i, '');
  const yearMatch = name.match(/(20\d{2})/g);
  if (!yearMatch) return null;
  const year = parseInt(yearMatch[yearMatch.length - 1]);
  // 1) رقم الشهر (1-12) قبل السنة أو بعدها، يفصل بينهما أي رموز
  const nums = (name.replace(/20\d{2}/g, " ").match(/\d{1,2}/g) || []).map(Number).filter(n => n >= 1 && n <= 12);
  if (nums.length > 0) return { year, month: nums[nums.length - 1] };
  // 2) اسم الشهر بالعربي أو الإنجليزي
  const lower = name.toLowerCase();
  for (const key of Object.keys(MONTH_NAMES_MAP)) {
    if (lower.includes(key)) return { year, month: MONTH_NAMES_MAP[key] };
  }
  return null;
}

async function handleScheduleUpload(event) {
  const files = Array.from(event.target.files);
  if (files.length === 0) return;
  
  detectedNewEmployees = [];
  detectedNewSections = [];
  let successCount = 0, totalCount = 0;
  let messages = [];
  
  for (const file of files) {
    const results = await processFile(file);
    results.forEach(r => {
      totalCount++;
      const label = r.sheet ? `${file.name} ← ورقة ${r.sheet}` : file.name;
      if (r.success) { successCount++; messages.push(`✅ ${label}: ${r.msg}`); }
      else messages.push(`❌ ${label}: ${r.msg}`);
    });
  }
  
  saveState();
  setStatus(successCount > 0 ? "success" : "danger", `<b>تم رفع ${successCount} من ${totalCount} جدول:</b><br>${messages.join("<br>")}`);
  renderUploadedSchedules();
  renderSettingsSchedules();
  updateSummary();
  updateDateLimits();
  
  if (detectedNewEmployees.length > 0 || detectedNewSections.length > 0) {
    showNewDetected();
  }
  
  event.target.value = "";
}

// يقرأ CSV أو Excel (ورقة واحدة أو عدة أوراق — ورقة لكل شهر) ويرجع نتيجة لكل جدول
function processFile(file) {
  return new Promise((resolve) => {
    const fileName = file.name.toLowerCase();
    const fileMonth = extractMonthFromFilename(file.name);

    if (fileName.endsWith(".csv") || fileName.endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const text = e.target.result.replace(/^﻿/, "");
          const lines = text.split(/\r?\n/);
          const first = lines.find(l => l.trim()) || "";
          let sep = ",";
          if (first.split(";").length > first.split(",").length) sep = ";";
          if (first.split("\t").length > first.split(sep).length) sep = "\t";
          const rows = lines.map(l => parseCSVLine(l, sep));
          const monthInfo = fileMonth || monthFromTitleRows(rows);
          if (!monthInfo) { resolve([{ success: false, msg: "لم يتم التعرف على الشهر (اكتب الشهر والسنة في اسم الملف، مثال: Laboratory_Schedule_11-2026.csv)" }]); return; }
          resolve([parseScheduleRows(rows, monthInfo, file.name)]);
        } catch (err) {
          resolve([{ success: false, msg: "خطأ: " + err.message }]);
        }
      };
      reader.readAsText(file, "UTF-8");
    } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      if (typeof XLSX === "undefined") { resolve([{ success: false, msg: "مكتبة Excel لم تُحمّل (تحقق من الإنترنت)" }]); return; }
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const workbook = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
          const results = [];
          const multi = workbook.SheetNames.length > 1;
          workbook.SheetNames.forEach(sheetName => {
            const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, raw: false, defval: "" })
              .map(r => r.map(c => String(c == null ? "" : c).trim().replace(/^="?|"$/g, "")));
            if (findHeaderRow(rows) === -1) {
              if (!multi) results.push({ success: false, msg: "لم يتم العثور على صف العناوين (الأيام 1، 2، 3 ...)" });
              return; // ورقة بدون جدول (غلاف/ملاحظات) → تجاهل
            }
            const monthInfo = extractMonthFromFilename(sheetName) || monthFromTitleRows(rows) || (!multi ? fileMonth : null);
            if (!monthInfo) { results.push({ success: false, sheet: sheetName, msg: "لم يتم التعرف على الشهر من اسم الورقة أو عنوانها" }); return; }
            const r = parseScheduleRows(rows, monthInfo, multi ? `${file.name} [${sheetName}]` : file.name);
            if (multi) r.sheet = sheetName;
            results.push(r);
          });
          if (results.length === 0) results.push({ success: false, msg: "لا توجد جداول في الملف" });
          resolve(results);
        } catch (err) {
          resolve([{ success: false, msg: "فشل Excel: " + err.message }]);
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      resolve([{ success: false, msg: "صيغة غير مدعومة" }]);
    }
  });
}

// يبحث عن الشهر في أسطر العنوان (مثال: WORK SCHEDULE FOR THE MONTH OF 10-2026)
function monthFromTitleRows(rows) {
  const hdr = findHeaderRow(rows);
  const top = rows.slice(0, hdr === -1 ? 6 : hdr).map(r => r.join(" ")).join(" ");
  return extractMonthFromFilename(top.replace(/\b(19|20)?\d{3,}\b(?!-)/g, m => /^20\d{2}$/.test(m) ? m : " "));
}

// صف العناوين = الصف الذي يحتوي الأيام 1، 2، 3 متتالية
function findHeaderRow(rows) {
  for (let i = 0; i < Math.min(rows.length, 40); i++) {
    const r = rows[i] || [];
    for (let j = 0; j < r.length - 2; j++) {
      if (String(r[j]).trim() === "1" && String(r[j + 1]).trim() === "2" && String(r[j + 2]).trim() === "3") return i;
    }
  }
  return -1;
}

/* ===== أدوات الجدول ===== */
const WORK_CODES = ["M", "E", "N", "R1", "R2", "R3", "R4"];
function normJobNo(x) { return String(x || "").trim().replace(/^0+/, ""); }

function resolveSectionName(raw) {
  const sections = getSections();
  if (!raw) return null;
  if (SECTION_RENAMES[raw] && sections[SECTION_RENAMES[raw]]) return SECTION_RENAMES[raw];
  if (sections[raw]) return raw;
  const norm = t => String(t).toUpperCase().replace(/[^A-Z]/g, "");
  return Object.keys(sections).find(k => norm(k) === norm(raw)) || null;
}

function parseCSVLine(line, sep) {
  const out = []; let cur = ""; let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (ch === sep && !q) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(c => c.trim().replace(/^="?|"$/g, "").trim());
}

function parseScheduleRows(rows, monthInfo, fileName) {
  const year = monthInfo.year;
  const month = monthInfo.month;
  const daysInMonth = new Date(year, month, 0).getDate();

  const hIdx = findHeaderRow(rows);
  if (hIdx === -1) return { success: false, msg: "لم يتم العثور على أعمدة الأيام" };
  const headers = rows[hIdx].map(h => String(h).trim());

  const dayCols = [];
  headers.forEach((h, i) => {
    const n = parseInt(h);
    if (/^\d{1,2}$/.test(h) && n >= 1 && n <= daysInMonth && !dayCols.find(d => d.day === n)) dayCols.push({ index: i, day: n });
  });
  if (dayCols.length === 0) return { success: false, msg: "لم يتم العثور على أعمدة الأيام" };
  const firstDay = dayCols[0].index;

  // أعمدة الاسم / الرقم / القسم: بالعنوان، وإلا الثلاثة التي قبل الأيام
  const findCol = re => headers.findIndex((h, i) => i < firstDay && re.test(h));
  let cName = findCol(/NAME|الاسم/i), cJob = findCol(/JOB|رقم|ID/i), cSec = findCol(/SECTION|القسم|DEPT/i);
  if (cJob === -1) cJob = firstDay - 2;
  if (cName === -1) cName = Math.max(0, cJob - 1);
  if (cSec === -1) cSec = firstDay - 1;

  const pad = n => String(n).padStart(2, '0');
  const monthKey = `${year}-${pad(month)}`;
  const dateKey = d => `${monthKey}-${pad(d)}`;

  const data = {}, codes = {};
  dayCols.forEach(dc => { data[dateKey(dc.day)] = {}; codes[dateKey(dc.day)] = {}; });

  const emps = getEmployees();
  const empSections = {}, empNames = {}, empSecRaw = {};
  let matched = 0, count = 0, newSections = [];

  for (let i = hIdx + 1; i < rows.length; i++) {
    const cols = rows[i] || [];
    const csvJobNo = String(cols[cJob] || "").trim();
    if (!/^\d{3,}$/.test(csvJobNo)) continue; // صف أيام الأسبوع / ملاحظات / توقيعات
    count++;
    const csvName = String(cols[cName] || "").trim();
    const csvSection = String(cols[cSec] || "").trim() || "غير محدد";
    const key = normJobNo(csvJobNo);

    let sectionKey = resolveSectionName(csvSection);
    if (!sectionKey) {
      if (!state.sections) state.sections = JSON.parse(JSON.stringify(getSections()));
      state.sections[csvSection] = { min: 1 };
      sectionKey = csvSection;
      newSections.push(csvSection);
    }

    const emp = emps.find(e => normJobNo(e.csvId) === key || normJobNo(e.id) === key);
    if (emp) matched++;
    else if (!detectedNewEmployees.find(d => normJobNo(d.jobNo) === key)) {
      detectedNewEmployees.push({ name: csvName, jobNo: csvJobNo, section: sectionKey });
    }

    empSections[key] = sectionKey;
    empSecRaw[key] = csvSection;
    empNames[key] = emp ? emp.name : csvName;

    dayCols.forEach(dc => {
      const dk = dateKey(dc.day);
      const val = String(cols[dc.index] || "").toUpperCase().trim() || "O";
      codes[dk][key] = val;
      if (WORK_CODES.includes(val)) {
        if (!data[dk][sectionKey]) data[dk][sectionKey] = [];
        data[dk][sectionKey].push(key);
      }
    });
  }

  if (count === 0) return { success: false, msg: "لا توجد صفوف موظفين" };

  const replaced = !!state.schedules[monthKey];
  state.schedules[monthKey] = {
    data, codes, empSections, empNames, empSecRaw,
    format: 2,
    uploadedAt: new Date().toISOString(),
    fileName: fileName,
    matched: matched,
    total: count
  };

  let msg = `${formatArabicDate(monthKey + "-01").replace(/^1 /, "")} (${count} موظف، ${matched} مطابق، ${dayCols.length} يوم)`;
  if (replaced) msg += " — استُبدل الجدول السابق لهذا الشهر";
  if (dayCols.length < daysInMonth) msg += ` ⚠️ الجدول ناقص: ${daysInMonth - dayCols.length} يوم`;
  if (newSections.length) msg += ` — أُضيف قسم جديد: ${newSections.join("، ")} (الحد الأدنى 1، عدّله من الإعدادات)`;
  return { success: true, msg };
}

// متوافق مع الاستدعاءات القديمة (نص CSV)
function parseAndSaveCSV(text, monthInfo, fileName) {
  const lines = String(text).replace(/^﻿/, "").split(/\r?\n/);
  return parseScheduleRows(lines.map(l => parseCSVLine(l, ",")), monthInfo, fileName);
}

function setStatus(type, msg) {
  const el = document.getElementById("scheduleStatus");
  if (el) el.innerHTML = `<div class="alert ${type}">${msg}</div>`;
}

function loadSampleSchedule() {
  const year = 2026, month = 11;
  const daysInMonth = new Date(year, month, 0).getDate();
  const rot = findRotationForMonth(year, month);
  const inList = (list, e) => (list || []).some(n => n === e.name || e.name.includes(n));
  let csv = "الاسم,رقم الموظف,القسم," + Array.from({ length: daysInMonth }, (_, i) => i + 1).join(",") + "\n";
  getEmployees().forEach(emp => {
    const row = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dow = new Date(year, month - 1, d).getDay();
      const isWeekend = (dow === 5 || dow === 6);
      let val;
      if (inList(rot.evening, emp)) val = isWeekend ? "O" : "E";
      else if (inList(rot.night, emp)) val = isWeekend ? "O" : "N";
      else if (isWeekend) val = inList(rot.weekendMorning, emp) ? "M" : "O";
      else val = "M";
      row.push(val);
    }
    csv += `"${emp.name}",${emp.id},"${emp.section}",${row.join(",")}\n`;
  });
  const res = parseAndSaveCSV(csv, { year, month }, "sample_11-2026");
  detectedNewEmployees = [];
  saveState();
  updateDateLimits();
  setStatus(res.success ? "success" : "danger", res.success ? `✅ تم تحميل الجدول التجريبي (نوفمبر 2026)` : res.msg);
  renderUploadedSchedules();
  renderSettingsSchedules();
  updateSummary();
}

function clearAllSchedules() {
  if (!confirm("مسح كل الجداول المرفوعة؟")) return;
  state.schedules = {};
  saveState();
  setStatus("warning", "🗑️ تم مسح كل الجداول");
  renderUploadedSchedules();
  renderSettingsSchedules();
  updateSummary();
  updateDateLimits();
}

function deleteSchedule(monthKey) {
  if (!confirm(`حذف جدول ${formatArabicDate(monthKey + "-01")}؟`)) return;
  delete state.schedules[monthKey];
  saveState();
  renderUploadedSchedules();
  renderSettingsSchedules();
  updateSummary();
  updateDateLimits();
}

function renderUploadedSchedules() {
  const container = document.getElementById("uploadedSchedulesList");
  if (!container) return;
  const keys = Object.keys(state.schedules).sort();
  if (keys.length === 0) {
    container.innerHTML = `<div class="no-schedules">لا توجد جداول مرفوعة بعد</div>`;
    return;
  }
  let html = "";
  keys.forEach(key => {
    const s = state.schedules[key];
    const daysCount = Object.keys(s.data).length;
    html += `<div class="schedule-item">
      <div class="schedule-info">
        <b>✅ ${formatArabicDate(key + "-01")}</b>
        <div class="meta">${daysCount} يوم | ${s.matched} موظف مطابق${s.codes ? "" : ' | <b style="color:#e74c3c;">⚠️ صيغة قديمة - أعد رفع الجدول</b>'}</div>
      </div>
      <div class="schedule-actions">
        <button class="small danger" onclick="deleteSchedule('${key}')">🗑️</button>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

function renderSettingsSchedules() {
  const container = document.getElementById("settingsSchedulesList");
  if (!container) return;
  const keys = Object.keys(state.schedules).sort();
  if (keys.length === 0) {
    container.innerHTML = `<p style="color:#999; text-align:center;">لا توجد جداول مرفوعة</p>`;
    return;
  }
  let html = "";
  keys.forEach(key => {
    const s = state.schedules[key];
    const daysCount = Object.keys(s.data).length;
    html += `<div class="schedule-item">
      <div class="schedule-info">
        <b>✅ ${formatArabicDate(key + "-01")}</b>
        <div class="meta">${daysCount} يوم | ${s.matched} موظف | ${s.fileName}${s.codes ? "" : ' | <b style="color:#e74c3c;">⚠️ أعد الرفع</b>'}</div>
      </div>
      <div class="schedule-actions">
        <button class="small danger" onclick="deleteSchedule('${key}')">🗑️ حذف</button>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

function updateDateLimits() {
  const keys = Object.keys(state.schedules).sort();
  const fromInput = document.getElementById("leaveFrom");
  const toInput = document.getElementById("leaveTo");
  if (!fromInput || !toInput) return;
  
  if (keys.length === 0) {
    fromInput.min = ""; fromInput.max = "";
    toInput.min = ""; toInput.max = "";
    return;
  }
  
  const firstKey = keys[0];
  const lastKey = keys[keys.length - 1];
  const [fy, fm] = firstKey.split("-").map(Number);
  const [ly, lm] = lastKey.split("-").map(Number);
  
  const firstDay = `${fy}-${String(fm).padStart(2, '0')}-01`;
  const lastDayOfLastMonth = new Date(ly, lm, 0).getDate();
  const lastDay = `${ly}-${String(lm).padStart(2, '0')}-${String(lastDayOfLastMonth).padStart(2, '0')}`;
  
  fromInput.min = firstDay; fromInput.max = lastDay;
  toInput.min = firstDay; toInput.max = lastDay;
}

function showNewDetected() {
  const content = document.getElementById("newDetectedContent");
  let html = "";
  
  if (detectedNewSections.length > 0) {
    html += `<h4 style="color:#1a3a5c;">📂 أقسام جديدة (${detectedNewSections.length}):</h4>`;
    detectedNewSections.forEach(s => {
      html += `<div class="new-emp-item"><b>${s.name}</b> - الحد الأدنى المقترح: ${s.min}</div>`;
    });
  }
  
  if (detectedNewEmployees.length > 0) {
    html += `<h4 style="color:#1a3a5c; margin-top:15px;">👥 موظفون جدد (${detectedNewEmployees.length}):</h4>`;
    detectedNewEmployees.forEach(e => {
      html += `<div class="new-emp-item"><b>${e.name}</b> - الرقم: ${e.jobNo} - القسم: ${e.section}</div>`;
    });
  }
  
  content.innerHTML = html;
  document.getElementById("newDetectedModal").classList.add("active");
}

function closeNewDetected() {
  document.getElementById("newDetectedModal").classList.remove("active");
  detectedNewEmployees = [];
  detectedNewSections = [];
}

function addAllDetected() {
  if (!state.sections) state.sections = JSON.parse(JSON.stringify(getSections()));
  if (!state.employees) state.employees = JSON.parse(JSON.stringify(getEmployees()));
  
  detectedNewSections.forEach(s => {
    state.sections[s.name] = { min: s.min };
  });
  
  detectedNewEmployees.forEach(e => {
    let sectionKey = resolveSectionName(e.section) || e.section;
    if (!state.sections[sectionKey]) state.sections[sectionKey] = { min: 1 };
    
    if (!state.employees.find(emp => normJobNo(emp.id) === normJobNo(e.jobNo))) {
      state.employees.push({
        id: e.jobNo,
        csvId: e.jobNo.replace(/^0+/, ""),
        name: e.name,
        section: sectionKey,
        role: "فني",
        group: null
      });
    }
  });
  
  saveState();
  closeNewDetected();
  
  setStatus("success", "✅ تمت إضافة الموظفين الجدد. يمكنك الآن فحص إجازاتهم مباشرة.");
  populateLeaveEmpDropdown();
  populateFilterSectionDropdown();
  renderEmployeesList();
  renderSectionsList();
}

/* ============================================================
   script3.js - الجزء الثالث: الفحص، الإجازات، السجل، والطباعة
   ============================================================ */

function updateDateSummary() {
  const from = document.getElementById("leaveFrom").value;
  const to = document.getElementById("leaveTo").value;
  const summary = document.getElementById("dateSummary");
  if (!summary) return;
  
  if (from && to) {
    const d1 = parseLocalDate(from);
    const d2 = parseLocalDate(to);
    if (!d1 || !d2) { summary.classList.remove("active"); return; }
    if (d1 > d2) {
      summary.innerHTML = `<b style="color:#e74c3c;">⚠️ تاريخ البداية بعد النهاية</b>`;
      summary.classList.add("active");
      return;
    }
    const days = Math.round((d2 - d1) / (1000*60*60*24)) + 1;
    summary.innerHTML = `📅 <b>${formatArabicDate(from)}</b> → <b>${formatArabicDate(to)}</b> &nbsp;|&nbsp; المدة: <b>${days} يوم</b>`;
    summary.classList.add("active");
  } else {
    summary.classList.remove("active");
  }
}

function getScheduleForDate(dateKey) {
  const monthKey = dateKey.substring(0, 7);
  return state.schedules[monthKey] ? state.schedules[monthKey].data : null;
}

const DAY_NAMES_AR = ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function dayLabel(dateKey) {
  const d = parseLocalDate(dateKey);
  return d ? `${DAY_NAMES_AR[d.getDay()]} ${formatArabicDate(dateKey)}` : dateKey;
}

// مجموعة الشفت: الصباح في أيام الأسبوع يُحسب على مستوى القسم، وباقي الشفتات (والويكند) على مستوى المختبر
function shiftGroup(code, isWeekend) {
  if (code === "M" || code === "R1") return isWeekend ? "WE" : "M";
  if (code === "E") return "E";
  if (code === "N") return "N";
  if (code === "R2" || code === "R3" || code === "R4") return code;
  return null;
}

function empScheduleKey(emp, sched) {
  const a = normJobNo(emp.csvId), b = normJobNo(emp.id);
  if (sched.empSections[a] !== undefined) return a;
  if (sched.empSections[b] !== undefined) return b;
  return null;
}

// الموظفون (بمفاتيح الجدول) الذين لديهم إجازة معتمدة في هذا اليوم
function keysOnLeave(dateKey, sched, exceptEmpId) {
  const d = parseLocalDate(dateKey);
  const set = new Set();
  state.leaveLog.forEach(l => {
    if (l.empId === exceptEmpId) return;
    const lf = parseLocalDate(l.from), lt = parseLocalDate(l.to);
    if (!lf || !lt || d < lf || d > lt) return;
    const e = getEmployees().find(x => x.id === l.empId);
    const k = e ? empScheduleKey(e, sched) : normJobNo(l.empId);
    if (k) set.add(k);
  });
  return set;
}

// قسم الموظف (مجموعة التغطية) حسب جدول الشهر، وإلا القسم المسجل في بياناته
function schedSectionOf(emp, dateKey) {
  const sched = state.schedules[String(dateKey).substring(0, 7)];
  const k = sched && sched.empSections ? empScheduleKey(emp, sched) : null;
  return k ? sched.empSections[k] : emp.section;
}
function schedSectionLabel(emp, dateKey) {
  const sched = state.schedules[String(dateKey).substring(0, 7)];
  const k = sched && sched.empSections ? empScheduleKey(emp, sched) : null;
  return k ? ((sched.empSecRaw && sched.empSecRaw[k]) || sched.empSections[k]) : emp.section;
}

function checkDayForEmp(emp, dateKey) {
  const blocked = reason => ({ allowed: false, reason, requiresCover: false, shiftType: null });
  const monthKey = dateKey.substring(0, 7);
  const sched = state.schedules[monthKey];
  if (!sched) return blocked(`لا يوجد جدول لشهر ${formatArabicDate(monthKey + "-01").replace(/^1 /, "")}`);
  if (!sched.codes) return blocked("جدول هذا الشهر بصيغة قديمة - أعد رفعه");
  const dayCodes = sched.codes[dateKey];
  if (!dayCodes) return blocked("هذا اليوم غير موجود في الجدول");
  const myKey = empScheduleKey(emp, sched);
  if (!myKey) return blocked("الموظف غير موجود في جدول هذا الشهر");

  const d = parseLocalDate(dateKey);
  const isWeekend = (d.getDay() === 5 || d.getDay() === 6);
  const code = dayCodes[myKey] || "O";
  const group = shiftGroup(code, isWeekend);
  if (!group) return { allowed: true, reason: `يوم راحة (${code})`, requiresCover: false, shiftType: null };

  const onLeave = keysOnLeave(dateKey, sched, emp.id);
  const working = Object.keys(dayCodes).filter(k => !onLeave.has(k) && shiftGroup(dayCodes[k], isWeekend) === group);
  const names = keys => keys.filter(k => k !== myKey).map(k => shortName(sched.empNames[k] || k)).join("، ");

  if (group !== "M") {
    const count = working.length; // يشمل الموظف نفسه
    const label = getShiftName(group);
    if (count >= 3) {
      return { allowed: true, reason: `${label} (${code}): يعمل ${count} — سيبقى ${count - 1}`, requiresCover: false, shiftType: group };
    }
    if (count === 2) {
      return { allowed: true, reason: `${label} (${code}): يعمل ${count} — سيبقى ${count - 1} (${names(working)}) - يُسمح مع إقرار`, requiresCover: true, shiftType: group };
    }
    return { allowed: false, reason: `${label} (${code}): الموظف وحده في الشفت - لا يمكن التغطية`, requiresCover: false, shiftType: group };
  }

  const section = sched.empSections[myKey];
  const raw = (sched.empSecRaw && sched.empSecRaw[myKey]) || section;
  const secLabel = raw !== section ? `${raw} ضمن ${section}` : section;
  const min = getSections()[section]?.min || 1;
  const inSection = working.filter(k => sched.empSections[k] === section);
  const remain = inSection.length - 1;
  if (remain < min) {
    return { allowed: false, reason: `صباحي ${secLabel}: سيبقى ${remain} (الحد الأدنى ${min})`, requiresCover: false, shiftType: "M" };
  } else if (remain === min) {
    return { allowed: true, reason: `صباحي ${secLabel}: سيبقى ${remain} = الحد الأدنى - يُسمح مع إقرار`, requiresCover: true, shiftType: "M" };
  }
  return { allowed: true, reason: `صباحي ${secLabel}: سيبقى ${remain} (الحد الأدنى ${min})`, requiresCover: false, shiftType: "M" };
}

function getShiftName(type) {
  if (type === "E") return "المسائي";
  if (type === "N") return "الليلي";
  if (type === "WE") return "صباح الويكند";
  if (type === "R2") return "رمضان R2 (ذروة)";
  if (type === "R1") return "رمضان R1";
  if (type === "R3") return "رمضان R3 (ذروة)";
  if (type === "R4") return "رمضان R4";
  return "الصباحي";
}

function simulateLeave() {
  const result = document.getElementById("leaveResult");
  if (!result) return;
  
  try {
    if (Object.keys(state.schedules).length === 0) {
      result.innerHTML = `<div class="alert danger">⚠️ يجب رفع الجداول أولاً</div>`;
      return;
    }

    const empId = document.getElementById("leaveEmp").value;
    const type = document.getElementById("leaveType").value;
    const from = document.getElementById("leaveFrom").value;
    const to = document.getElementById("leaveTo").value;
    const emp = getEmployees().find(e => e.id === empId);

    if (!emp) { result.innerHTML = `<div class="alert danger">⚠️ الموظف غير موجود</div>`; return; }
    if (emp.noLeave) { result.innerHTML = `<div class="alert danger">⚠️ لا تنطبق عليه إجازات الفنيين</div>`; return; }
    if (!from || !to) { result.innerHTML = `<div class="alert danger">⚠️ حدد الفترة (من وإلى)</div>`; return; }

    const d1 = parseLocalDate(from);
    const d2 = parseLocalDate(to);

    if (!d1 || !d2) { result.innerHTML = `<div class="alert danger">⚠️ صيغة التاريخ غير صحيحة</div>`; return; }
    if (d1 > d2) { result.innerHTML = `<div class="alert danger">⚠️ تاريخ البداية بعد النهاية</div>`; return; }

    const days = Math.round((d2 - d1) / (1000*60*60*24)) + 1;
    const avail = type === "emergency" ? getRemainingEmergency(empId) : getRemainingAnnual(empId);
    
    if (avail < days) {
      result.innerHTML = `<div class="alert danger">❌ رصيد ${type === "emergency" ? "الاضطرارية" : "الاعتيادية"} غير كافٍ.<br>المتاح: <b>${avail}</b> | المطلوب: <b>${days}</b></div>`;
      return;
    }
    if (type === "annual" && days > 15) {
      result.innerHTML = `<div class="alert danger">❌ لا يمكن طلب أكثر من <b>15 يوماً</b> اعتيادياً في الطلب الأول.</div>`;
      return;
    }

    let current = new Date(d1.getTime());
    let dayResults = [];
    let blockedDays = [];
    let safeDays = [];
    let safetyCounter = 0;
    
    while (current <= d2 && safetyCounter < 100) {
      safetyCounter++;
      const key = formatLocalDate(current);
      const check = checkDayForEmp(emp, key);
      dayResults.push({ date: key, ...check });
      if (!check.allowed) blockedDays.push({ date: key, ...check });
      else safeDays.push({ date: key, ...check });
      current.setDate(current.getDate() + 1);
    }

    const ownOverlap = state.leaveLog.find(log => {
      if (log.empId !== emp.id) return false;
      const lf = parseLocalDate(log.from), lt = parseLocalDate(log.to);
      return lf && lt && d1 <= lt && d2 >= lf;
    });
    if (ownOverlap) {
      result.innerHTML = `<div class="alert danger">❌ للموظف إجازة معتمدة متداخلة مع هذه الفترة: <b>${ownOverlap.from} → ${ownOverlap.to}</b></div>`;
      return;
    }

    const mySec = schedSectionOf(emp, from);
    const sameSectionOnLeave = state.leaveLog.filter(log => {
      if (log.empId === emp.id) return false;
      const otherEmp = getEmployees().find(e => e.id === log.empId);
      if (!otherEmp || schedSectionOf(otherEmp, from) !== mySec) return false;
      const lf = parseLocalDate(log.from), lt = parseLocalDate(log.to);
      if (!lf || !lt) return false;
      return (d1 <= lt && d2 >= lf);
    });

    if (sameSectionOnLeave.length >= MAX_ON_LEAVE_PER_SECTION) {
      result.innerHTML = `<div class="alert danger">❌ يوجد موظف من نفس القسم في إجازة:<br><b>${sameSectionOnLeave.map(l => l.empName + " (" + l.from + " → " + l.to + ")").join("<br>")}</b></div>`;
      return;
    }

    const requiresCover = dayResults.some(d => d.requiresCover && d.allowed);
    let html = `<div class="alert ${blockedDays.length > 0 ? 'danger' : (requiresCover ? 'warning' : 'success')}">`;
    
    html += `<b>الموظف:</b> ${emp.name}<br>`;
    html += `<b>القسم:</b> ${schedSectionLabel(emp, from)}<br>`;
    html += `<b>النوع:</b> ${type === "emergency" ? "اضطرارية" : "اعتيادية"}<br>`;
    html += `<b>المدة:</b> ${days} يوم (${formatArabicDate(from)} → ${formatArabicDate(to)})<br><br>`;

    if (blockedDays.length > 0) {
      html += `<b>🔴 أيام ممنوعة (${blockedDays.length}):</b><br>`;
      blockedDays.slice(0, 10).forEach(d => { html += `• ${dayLabel(d.date)} → ${d.reason}<br>`; });
      if (blockedDays.length > 10) html += `<i>... و ${blockedDays.length - 10} يوم</i><br>`;
      html += `<br><b>الحل:</b> اختر تواريخ لا تشمل الأيام الممنوعة.`;
    } else if (requiresCover) {
      html += `<b>🟡 الإجازة ممكنة مع إقرار تعهد.</b><br><b>الأسباب:</b><br>`;
      const coverDays = dayResults.filter(d => d.requiresCover);
      coverDays.slice(0, 10).forEach(d => { html += `• ${dayLabel(d.date)} → ${d.reason}<br>`; });
      if (coverDays.length > 10) html += `<i>... و ${coverDays.length - 10} يوم</i><br>`;
    } else {
      html += `<b>✅ الإجازة آمنة تماماً.</b><br>`;
      dayResults.slice(0, 10).forEach(d => { html += `• ${dayLabel(d.date)} → ${d.reason}<br>`; });
    }
    html += `</div>`;

    if (blockedDays.length > 0 && safeDays.length > 0) {
      html += `<div class="safe-days"><b>📅 الأيام الآمنة في نفس الفترة (${safeDays.length}):</b><br>${safeDays.slice(0, 15).map(d => `<span class="day-tag">${dayLabel(d.date)}</span>`).join("")}</div>`;
    }

    if (blockedDays.length === 0) {
      if (requiresCover) {
        // تغطية الشفتات (مسائي/ليلي/ويكند) من أي موظف، وتغطية الصباح من نفس القسم أولاً
        const needsShiftCover = dayResults.some(d => d.requiresCover && d.shiftType && d.shiftType !== "M");
        const sameSec = getEmployees().filter(e => e.id !== emp.id && !e.noLeave && schedSectionOf(e, from) === mySec);
        const others = getEmployees().filter(e => e.id !== emp.id && !e.noLeave && schedSectionOf(e, from) !== mySec);
        const coverEmps = needsShiftCover ? sameSec.concat(others) : sameSec;
        if (coverEmps.length === 0) {
          html += `<div class="alert danger">⚠️ لا يوجد موظف بديل في نفس القسم.</div>`;
        } else {
          html += `<div class="row">
            <label style="width:100%;">المغطي: <select id="coverEmp">${coverEmps.map(e => `<option value="${e.id}">${e.name}</option>`).join("")}</select></label>
            <button class="warning" onclick="printCoverForm('${emp.id}', document.getElementById('coverEmp').value, '${from}', '${to}')" style="width:100%;">🖨️ طباعة إقرار</button>
            <button class="success" onclick="approveLeave('${emp.id}', '${type}', '${from}', '${to}', ${days}, document.getElementById('coverEmp').value)" style="width:100%;">✅ اعتماد مع الإقرار</button>
          </div>`;
        }
      } else {
        html += `<div class="row"><button class="success" onclick="approveLeave('${emp.id}', '${type}', '${from}', '${to}', ${days}, '')" style="width:100%;">✅ اعتماد الإجازة</button></div>`;
      }
    } else {
      html += `<div class="alert info">💡 يمكنك تعديل التواريخ لتصبح ضمن الأيام الآمنة.</div>`;
    }

    result.innerHTML = html;
  } catch (err) {
    console.error("خطأ:", err);
    result.innerHTML = `<div class="alert danger">❌ خطأ: <b>${err.message}</b></div>`;
  }
}

function approveLeave(empId, type, from, to, days, coverId) {
  const emp = getEmployees().find(e => e.id === empId);
  const cover = coverId ? getEmployees().find(e => e.id === coverId) : null;
  if (type === "emergency") state.usedEmergency[empId] = getUsedEmergency(empId) + days;
  else state.usedAnnual[empId] = getUsedAnnual(empId) + days;
  state.leaveLog.push({
    empId: emp.id, empName: emp.name, section: emp.section,
    type: type === "emergency" ? "اضطرارية" : "اعتيادية",
    from, to, days,
    coverName: cover ? cover.name : "—", coverId: cover ? cover.id : "",
    status: cover ? "معتمد بتعهد" : "معتمد",
    date: new Date().toLocaleDateString("ar-SA"), year: state.year
  });
  saveState();
  renderEmployees();
  renderLog();
  updateSummary();
  document.getElementById("leaveResult").innerHTML = `<div class="alert success">✅ تم اعتماد الإجازة من ${formatArabicDate(from)} إلى ${formatArabicDate(to)}</div>`;
}

function renderLog() {
  const tbody = document.querySelector("#logTable tbody");
  if (!tbody) return;
  tbody.innerHTML = "";
  if (state.leaveLog.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="color:#999; padding:20px;">لا توجد إجازات معتمدة</td></tr>`;
    return;
  }
  state.leaveLog.forEach((log, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i+1}</td>
      <td style="text-align:right;">${log.empName}</td>
      <td><span class="badge ${log.type === 'اضطرارية' ? 'yellow' : 'blue'}">${log.type}</span></td>
      <td>${log.from}</td>
      <td>${log.to}</td>
      <td>${log.days}</td>
      <td>${log.coverName}</td>
      <td><span class="badge green">${log.status}</span></td>
      <td><button class="small danger" onclick="cancelLeave(${i})">إلغاء</button></td>`;
    tbody.appendChild(tr);
  });
}

function cancelLeave(index) {
  const log = state.leaveLog[index];
  if (log.type === "اضطرارية") state.usedEmergency[log.empId] = getUsedEmergency(log.empId) - log.days;
  else state.usedAnnual[log.empId] = getUsedAnnual(log.empId) - log.days;
  state.leaveLog.splice(index, 1);
  saveState();
  renderEmployees();
  renderLog();
  updateSummary();
}

function clearLog() {
  if (!confirm("مسح كل السجل؟")) return;
  state.leaveLog.forEach(log => {
    if (log.type === "اضطرارية") state.usedEmergency[log.empId] = getUsedEmergency(log.empId) - log.days;
    else state.usedAnnual[log.empId] = getUsedAnnual(log.empId) - log.days;
  });
  state.leaveLog = [];
  saveState();
  renderEmployees();
  renderLog();
  updateSummary();
}

function exportAll() {
  let csv = "الاسم,القسم,النوع,من,إلى,الأيام,المغطي,الحالة,السنة\n";
  state.leaveLog.forEach(l => {
    csv += `"${l.empName}","${l.section}","${l.type}","${l.from}","${l.to}",${l.days},"${l.coverName}","${l.status}",${l.year || state.year}\n`;
  });
  csv += "\n\nملخص الأرصدة\n";
  csv += "الاسم,الرقم الوظيفي,القسم,اضطرارية مستهلكة,اضطرارية متبقية,اعتيادية مستهلكة,اعتيادية متبقية\n";
  getEmployees().forEach(e => {
    if (e.noLeave) return;
    csv += `"${e.name}","${e.id}","${e.section}",${getUsedEmergency(e.id)},${getRemainingEmergency(e.id)},${getUsedAnnual(e.id)},${getRemainingAnnual(e.id)}\n`;
  });
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `LabLeave_Report_${state.year}.csv`;
  link.click();
}

function startNewYear() {
  if (!confirm(`بدء سنة جديدة (${state.year + 1})؟`)) return;
  state.archive.push({
    year: state.year,
    leaveLog: JSON.parse(JSON.stringify(state.leaveLog)),
    usedEmergency: JSON.parse(JSON.stringify(state.usedEmergency)),
    usedAnnual: JSON.parse(JSON.stringify(state.usedAnnual))
  });
  state.year++;
  state.usedEmergency = {};
  state.usedAnnual = {};
  state.leaveLog = [];
  saveState();
  renderEmployees();
  renderLog();
  updateSummary();
  alert(`✅ تم بدء سنة ${state.year}`);
}

/* ============================================================
   دوال الإقرار الاختياري والطباعة (مع BG.PNG)
   ============================================================ */
function openManualCover() {
  populateManualDropdowns();
  populateCoverSectionDropdown();
  renderCoverSectionsList();
  const today = formatLocalDate(new Date());
  const mf = document.getElementById("manualFrom");
  const mt = document.getElementById("manualTo");
  if (mf && !mf.value) mf.value = today;
  if (mt && !mt.value) mt.value = today;
  document.getElementById("manualCoverModal").classList.add("active");
}

function closeManualCover() {
  document.getElementById("manualCoverModal").classList.remove("active");
}

function populateManualDropdowns() {
  const empSel = document.getElementById("manualEmp");
  const coverSel = document.getElementById("manualCover");
  if (!empSel || !coverSel) return;
  empSel.innerHTML = "";
  coverSel.innerHTML = "";
  getEmployees().forEach(e => {
    if (e.noLeave) return;
    const o1 = document.createElement("option");
    o1.value = e.id; o1.textContent = `${e.name} (${e.section})`;
    empSel.appendChild(o1);
    const o2 = o1.cloneNode(true);
    coverSel.appendChild(o2);
  });
  if (coverSel.options.length > 1) coverSel.selectedIndex = 1;
}

function printManualCover() {
  const empId = document.getElementById("manualEmp").value;
  const coverId = document.getElementById("manualCover").value;
  const from = document.getElementById("manualFrom").value;
  const to = document.getElementById("manualTo").value;
  const notes = document.getElementById("manualNotes").value;
  const sectionName = document.getElementById("manualSection").value;
  const statusDiv = document.getElementById("manualCoverStatus");
  
  if (!empId || !coverId) { statusDiv.innerHTML = `<div class="alert danger">❌ اختر الموظفين</div>`; return; }
  if (empId === coverId) { statusDiv.innerHTML = `<div class="alert danger">❌ لا يمكن أن يكون نفس الموظف</div>`; return; }
  if (!sectionName) { statusDiv.innerHTML = `<div class="alert danger">❌ اختر القسم</div>`; return; }
  if (!from || !to) { statusDiv.innerHTML = `<div class="alert danger">❌ حدد التواريخ</div>`; return; }
  if (parseLocalDate(from) > parseLocalDate(to)) { statusDiv.innerHTML = `<div class="alert danger">❌ تاريخ البداية بعد النهاية</div>`; return; }
  
  const emp = getEmployees().find(e => e.id === empId);
  const cover = getEmployees().find(e => e.id === coverId);
  
  state.lastCoverSection = sectionName;
  saveState();
  openPrintWindow(emp, cover, from, to, notes, sectionName);
  statusDiv.innerHTML = `<div class="alert success">✅ تم فتح نافذة الطباعة</div>`;
  setTimeout(() => { statusDiv.innerHTML = ""; }, 3000);
}

/* ===== إدارة أقسام الإقرار الاختياري (إضافة / تعديل / حذف) ===== */
let editingCoverSectionIdx = null;

function escHtml(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function ensureCoverSections() {
  if (!state.coverSections) state.coverSections = JSON.parse(JSON.stringify(DEFAULT_COVER_SECTIONS));
}

function populateCoverSectionDropdown() {
  const sel = document.getElementById("manualSection");
  if (!sel) return;
  const current = sel.value || state.lastCoverSection || "";
  const list = getCoverSections();
  const singles = list.filter(x => x.type !== "merged");
  const merged = list.filter(x => x.type === "merged");
  let html = `<option value="">— اختر القسم —</option>`;
  if (singles.length) html += `<optgroup label="الأقسام">${singles.map(x => `<option value="${escHtml(x.name)}">${escHtml(x.name)}</option>`).join("")}</optgroup>`;
  if (merged.length) html += `<optgroup label="أقسام مدموجة">${merged.map(x => `<option value="${escHtml(x.name)}">${escHtml(x.name)}</option>`).join("")}</optgroup>`;
  sel.innerHTML = html;
  if (list.some(x => x.name === current)) sel.value = current;
}

function toggleCoverSectionsManager() {
  const box = document.getElementById("coverSectionsManager");
  box.style.display = box.style.display === "none" ? "block" : "none";
  renderCoverSectionsList();
}

function renderCoverSectionsList() {
  const container = document.getElementById("coverSectionsList");
  if (!container) return;
  const list = getCoverSections();
  if (list.length === 0) {
    container.innerHTML = `<p style="color:#999; text-align:center; font-size:12px;">لا توجد أقسام</p>`;
    return;
  }
  container.innerHTML = list.map((x, i) => `
    <div class="section-mini-row" style="padding:7px 10px;">
      <div style="font-size:13px;">
        <b>${escHtml(x.name)}</b>
        <span class="badge ${x.type === "merged" ? "purple" : "blue"}" style="margin-right:6px;">${x.type === "merged" ? "مدموج" : "مفرد"}</span>
      </div>
      <div style="white-space:nowrap;">
        <button type="button" class="small warning" onclick="editCoverSection(${i})">✏️</button>
        <button type="button" class="small danger" onclick="deleteCoverSection(${i})">🗑️</button>
      </div>
    </div>`).join("");
}

function setCoverSecStatus(type, msg) {
  const el = document.getElementById("coverSecStatus");
  if (!el) return;
  el.innerHTML = msg ? `<div class="alert ${type}" style="padding:8px 12px;">${msg}</div>` : "";
  if (msg) setTimeout(() => { el.innerHTML = ""; }, 2500);
}

function saveCoverSection() {
  const name = document.getElementById("coverSecName").value.trim();
  const type = document.getElementById("coverSecType").value;
  if (!name) { setCoverSecStatus("danger", "❌ اكتب اسم القسم"); return; }
  ensureCoverSections();
  const dup = state.coverSections.findIndex(x => x.name === name);
  if (dup !== -1 && dup !== editingCoverSectionIdx) { setCoverSecStatus("danger", "❌ القسم موجود مسبقاً"); return; }
  if (editingCoverSectionIdx !== null) {
    const oldName = state.coverSections[editingCoverSectionIdx].name;
    state.coverSections[editingCoverSectionIdx] = { name, type };
    if (state.lastCoverSection === oldName) state.lastCoverSection = name;
    setCoverSecStatus("success", "✅ تم التعديل");
  } else {
    state.coverSections.push({ name, type });
    setCoverSecStatus("success", "✅ تمت الإضافة");
  }
  saveState();
  cancelCoverSectionEdit(true);
  populateCoverSectionDropdown();
  renderCoverSectionsList();
}

function editCoverSection(idx) {
  const x = getCoverSections()[idx];
  if (!x) return;
  editingCoverSectionIdx = idx;
  document.getElementById("coverSecName").value = x.name;
  document.getElementById("coverSecType").value = x.type === "merged" ? "merged" : "single";
  document.getElementById("coverSecSaveBtn").textContent = "💾 حفظ التعديل";
  document.getElementById("coverSecName").focus();
}

function cancelCoverSectionEdit(keepStatus) {
  editingCoverSectionIdx = null;
  document.getElementById("coverSecName").value = "";
  document.getElementById("coverSecType").value = "single";
  document.getElementById("coverSecSaveBtn").textContent = "➕ إضافة";
  if (keepStatus !== true) setCoverSecStatus("", "");
}

function deleteCoverSection(idx) {
  const x = getCoverSections()[idx];
  if (!x) return;
  if (!confirm(`حذف القسم "${x.name}"؟`)) return;
  ensureCoverSections();
  state.coverSections.splice(idx, 1);
  if (state.lastCoverSection === x.name) state.lastCoverSection = "";
  saveState();
  cancelCoverSectionEdit(true);
  populateCoverSectionDropdown();
  renderCoverSectionsList();
  setCoverSecStatus("success", "🗑️ تم الحذف");
}

function resetCoverSections() {
  if (!confirm("استعادة قائمة الأقسام الافتراضية؟ ستُحذف أي تعديلات.")) return;
  state.coverSections = null;
  saveState();
  cancelCoverSectionEdit(true);
  populateCoverSectionDropdown();
  renderCoverSectionsList();
  setCoverSecStatus("success", "✅ تمت الاستعادة");
}

function printCoverForm(empId, coverId, from, to) {
  const emp = getEmployees().find(e => e.id === empId);
  const cover = getEmployees().find(e => e.id === coverId);
  if (!cover) { alert("اختر المغطي"); return; }
  openPrintWindow(emp, cover, from, to, "");
}

function openPrintWindow(emp, cover, from, to, notes, sectionName) {
  const sectionLabel = sectionName || emp.section;
  const today = new Date().toLocaleDateString("ar-SA");
  const bgPath = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '') + '/BG.PNG';
  
  const printWindow = window.open("", "_blank", "width=900,height=1100");
  if (!printWindow) { alert("الرجاء السماح بالنوافذ المنبثقة"); return; }
  
  const notesSection = notes ? `<div class="field"><b>ملاحظات:</b> ${notes}</div>` : "";
  
  const content = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>إقرار وتعهد تغطية عمل</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { 
    font-family: 'Segoe UI', Tahoma, sans-serif; 
    margin: 0; 
    padding: 0;
    color: #000; 
    line-height: 2; 
    background-color: #fff;
    background-image: url('${bgPath}');
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: center;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    width: 210mm;
    height: 297mm;
    position: relative;
  }
  .content-box {
    position: absolute;
    top: 80mm;
    right: 25mm;
    left: 25mm;
    bottom: 40mm;
  }
  .form-title { text-align: center; font-size: 24px; margin: 0 0 25px 0; padding-bottom: 8px; border-bottom: 2px solid #000; color: #1a3a5c; }
  .field { margin: 20px 0; font-size: 16px; }
  .line { border-bottom: 1px dotted #000; display: inline-block; min-width: 200px; padding: 0 8px; font-weight: bold; }
  .signatures { display: flex; justify-content: space-between; margin-top: 50px; gap: 15px; }
  .signatures > div { text-align: center; flex: 1; font-size: 14px; }
  .signatures b { display: block; margin-bottom: 25px; font-size: 15px; color: #1a3a5c; }
</style>
</head>
<body>
  <div class="content-box">
    <h1 class="form-title">إقرار وتعهد تغطية عمل</h1>
    
    <div class="field">أقر أنا / <span class="line">${cover.name}</span> (الرقم الوظيفي: ${cover.id})</div>
    <div class="field">بأنني أتعهد بتغطية عمل زميلي / <span class="line">${emp.name}</span> (الرقم الوظيفي: ${emp.id})</div>
    <div class="field">خلال فترة إجازته من <span class="line">${formatArabicDate(from)}</span> إلى <span class="line">${formatArabicDate(to)}</span></div>
    <div class="field">في قسم: <span class="line">${sectionLabel}</span></div>
    ${notesSection}
    <div class="field">على أن أتحمل كامل المسؤولية عن سير العمل في القسم خلال هذه الفترة.</div>
    <div class="field">وهذا إقرار مني بذلك.</div>
    
    <div class="signatures">
      <div><b>الموظف صاحب الإجازة</b>الاسم: ${emp.name}<br><br>التوقيع: ....................</div>
      <div><b>الموظف المغطي</b>الاسم: ${cover.name}<br><br>التوقيع: ....................</div>
      <div><b>مشرف الفنيين</b>الاسم: بدر محمد القرني<br><br>التوقيع: ....................</div>
    </div>
  </div>
  
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 1000);
    };
  <\/script>
</body>
</html>`;
  
  printWindow.document.write(content);
  printWindow.document.close();
}

function openArchive() {
  let html = "";
  if (state.archive.length === 0) html = `<p style="color:#999;">لا يوجد أرشيف.</p>`;
  else {
    state.archive.forEach((arc, i) => {
      html += `<div style="background:#f8fafc; padding:15px; border-radius:10px; margin-bottom:12px;">
        <h4 style="margin:0 0 8px; color:#1a3a5c;">📅 سنة ${arc.year} (${arc.leaveLog.length} إجازة)</h4>
        <button class="small" onclick="exportArchive(${i})">📤 تصدير</button>
        <button class="small danger" onclick="deleteArchive(${i})">🗑️ حذف</button>
      </div>`;
    });
  }
  document.getElementById("archiveContent").innerHTML = html;
  document.getElementById("archiveModal").classList.add("active");
}

function closeArchive() { document.getElementById("archiveModal").classList.remove("active"); }

function exportArchive(index) {
  const arc = state.archive[index];
  let csv = `أرشيف سنة ${arc.year}\n`;
  csv += "الاسم,النوع,من,إلى,الأيام,المغطي,الحالة\n";
  arc.leaveLog.forEach(l => {
    csv += `"${l.empName}","${l.type}","${l.from}","${l.to}",${l.days},"${l.coverName}","${l.status}"\n`;
  });
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `Archive_${arc.year}.csv`;
  link.click();
}

function deleteArchive(index) {
  if (!confirm("حذف هذا الأرشيف؟")) return;
  state.archive.splice(index, 1);
  saveState();
  openArchive();
}

/* ============================================================
   script4.js - الجزء الرابع والأخير: العرض والتهيئة الأولية
   ============================================================ */

function populateLeaveEmpDropdown() {
  const sel = document.getElementById("leaveEmp");
  if (!sel) return;
  sel.innerHTML = "";
  getEmployees().forEach(e => {
    if (e.noLeave) return;
    const o1 = document.createElement("option");
    o1.value = e.id; o1.textContent = `${e.name} (${e.section})`;
    sel.appendChild(o1);
  });
}

function populateFilterSectionDropdown() {
  const sel = document.getElementById("filterSection");
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = `<option value="all">الكل</option>`;
  Object.keys(getSections()).forEach(s => {
    const opt = document.createElement("option");
    opt.value = s; opt.textContent = s;
    sel.appendChild(opt);
  });
  sel.value = current || "all";
}

function getEmpStatus(emp) {
  if (emp.noLeave) return { text: "—", color: "blue" };
  // نوع المناوبات من تطبيق جدول المختبر (إن توفر)، وإلا من بيانات الموظف هنا
  const st = state.scheduleStaff && state.scheduleStaff[String(emp.id).replace(/^0+/, "")];
  if (st) {
    if (st.duty === "none") return { text: "صباحي ثابت", color: "green" };
    if (st.duty === "weekend") return { text: "ويكند فقط", color: "yellow" };
    return { text: "مناوبات حسب الجدول", color: "purple" };
  }
  if (emp.fixedMorning) return { text: "صباحي ثابت", color: "green" };
  return { text: "مناوبات حسب الجدول", color: "purple" };
}

function renderEmployees() {
  const filter = document.getElementById("filterSection").value;
  const tbody = document.querySelector("#empTable tbody");
  if (!tbody) return;
  tbody.innerHTML = "";
  getEmployees().filter(e => filter === "all" || e.section === filter).forEach((emp, i) => {
    const remEm = emp.noLeave ? "—" : getRemainingEmergency(emp.id);
    const remAn = emp.noLeave ? "—" : getRemainingAnnual(emp.id);
    const status = getEmpStatus(emp);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i+1}</td>
      <td style="text-align:right; cursor:pointer; color:#2c5282; font-weight:600;" onclick="showEmpDetails('${emp.id}')">${emp.name} 👁️</td>
      <td>${emp.section}</td>
      <td><span class="badge ${status.color}">${status.text}</span></td>
      <td>${emp.noLeave ? '—' : `<span class="badge ${remEm > 2 ? 'green' : 'yellow'}">${remEm}</span>`}</td>
      <td>${emp.noLeave ? '—' : `<span class="badge ${remAn > 10 ? 'green' : remAn > 5 ? 'yellow' : 'red'}">${remAn}</span>`}</td>
      <td>${emp.noLeave ? '' : `<button class="small" onclick="quickLeave('${emp.id}')">📝 طلب</button>`}</td>`;
    tbody.appendChild(tr);
  });
}

function showEmpDetails(empId) {
  const emp = getEmployees().find(e => e.id === empId);
  if (!emp) return;
  const remEm = getRemainingEmergency(empId);
  const remAn = getRemainingAnnual(empId);
  const usedEm = getUsedEmergency(empId);
  const usedAn = getUsedAnnual(empId);
  const empLeaves = state.leaveLog.filter(l => l.empId === empId);

  let html = `
    <h3>👤 ${emp.name}</h3>
    <p><b>الرقم الوظيفي:</b> ${emp.id} | <b>القسم:</b> ${emp.section} | <b>الدور:</b> ${emp.role}</p>
    <div class="summary-grid">
      <div class="summary-item"><div class="value" style="color:#e67e22;">${remEm}</div><div class="label">اضطرارية متبقية</div></div>
      <div class="summary-item"><div class="value" style="color:#2c5282;">${remAn}</div><div class="label">اعتيادية متبقية</div></div>
      <div class="summary-item"><div class="value" style="color:#e74c3c;">${usedEm}</div><div class="label">اضطرارية مستهلكة</div></div>
      <div class="summary-item"><div class="value" style="color:#c0392b;">${usedAn}</div><div class="label">اعتيادية مستهلكة</div></div>
    </div>
    <h4 style="color:#1a3a5c;">📋 سجل الإجازات (${empLeaves.length})</h4>
  `;
  if (empLeaves.length === 0) {
    html += `<p style="color:#999;">لا توجد إجازات مسجلة</p>`;
  } else {
    html += `<table><thead><tr><th>النوع</th><th>من</th><th>إلى</th><th>الأيام</th><th>المغطي</th></tr></thead><tbody>`;
    empLeaves.forEach(l => {
      html += `<tr><td>${l.type}</td><td>${l.from}</td><td>${l.to}</td><td>${l.days}</td><td>${l.coverName}</td></tr>`;
    });
    html += `</tbody></table>`;
  }
  document.getElementById("modalContent").innerHTML = html;
  document.getElementById("empModal").classList.add("active");
}

function closeModal() { 
  document.getElementById("empModal").classList.remove("active"); 
}

function quickLeave(id) {
  document.getElementById("leaveEmp").value = id;
  document.querySelectorAll(".card")[2].scrollIntoView({behavior:"smooth"});
}

function updateSummary() {
  const empSet = new Set();
  Object.values(state.schedules).forEach(s => {
    Object.values(s.data).forEach(day => {
      Object.values(day).forEach(arr => arr.forEach(id => empSet.add(id)));
    });
  });
  const monthsCount = Object.keys(state.schedules).length;
  const el = document.getElementById("logSummary");
  if (!el) return;
  el.innerHTML = `
    <div class="summary-grid">
      <div class="summary-item"><div class="value">${monthsCount}</div><div class="label">جداول مرفوعة</div></div>
      <div class="summary-item"><div class="value">${empSet.size}</div><div class="label">موظفون في الجداول</div></div>
      <div class="summary-item"><div class="value">${state.leaveLog.length}</div><div class="label">إجازات معتمدة</div></div>
    </div>
  `;
}

/* ===== الربط مع تطبيق جدول المختبر (Lab-Schedule-Pro) =====
   تطبيق الجدول ينشر الأشهر المعتمدة في labScheduleExport (ويُزامنها مع السحابة)،
   وهنا نجلبها تلقائياً: من السحابة إن توفر المفتاح، وإلا من نفس الجهاز */
const SCHED_EXPORT_KEY = "labScheduleExport";
async function fetchScheduleExport() {
  let best = null;
  try { const l = JSON.parse(localStorage.getItem(SCHED_EXPORT_KEY) || "null"); if (l && l.months) best = l; } catch (e) {}
  try {
    const tok = sessionStorage.getItem("labsync.tok");
    let cfg = null;
    try { cfg = JSON.parse(localStorage.getItem("labsync_cfg") || "null") || JSON.parse(localStorage.getItem("haqiba_cfg") || "null"); } catch (e) {}
    if (tok && cfg && cfg.owner) {
      const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/lab-data/contents/apps/schedules.json?t=${Date.now()}`,
        { cache: "no-store", headers: { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json" } });
      if (res.ok) {
        const j = await res.json();
        const txt = new TextDecoder().decode(Uint8Array.from(atob(String(j.content || "").replace(/\s/g, "")), c => c.charCodeAt(0)));
        const doc = JSON.parse(txt);
        const raw = doc && doc.data ? doc.data[SCHED_EXPORT_KEY] : null;
        const ex = raw ? JSON.parse(raw) : null;
        if (ex && ex.months && (!best || (ex.updatedAt || 0) > (best.updatedAt || 0))) best = ex;
      }
    }
  } catch (e) { console.warn("fetchScheduleExport:", e); }
  return best;
}

let scheduleSyncBusy = false;
async function syncFromScheduleApp(manual) {
  if (scheduleSyncBusy) return;
  scheduleSyncBusy = true;
  try {
    const ex = await fetchScheduleExport();
    if (!ex) {
      if (manual) setStatus("warning", "⚠️ لا توجد بيانات منشورة من تطبيق جدول المختبر بعد. افتح تطبيق الجدول مرة واحدة (مع المزامنة) ثم أعد المحاولة.");
      return;
    }
    const link = state.scheduleLink || {};
    if (!manual && (link.updatedAt || 0) >= (ex.updatedAt || 0)) return;
    detectedNewEmployees = []; detectedNewSections = [];
    const keys = Object.keys(ex.months).sort();
    const errs = [];
    keys.forEach(mk => {
      const [y, m] = mk.split("-").map(Number);
      const n = new Date(y, m, 0).getDate();
      const header = ["NAME", "JOB NO.", "SECTION"].concat(Array.from({ length: n }, (_, i) => String(i + 1)));
      const rows = [header].concat((ex.months[mk].rows || []).map(r => r.map(c => String(c == null ? "" : c).trim())));
      const r = parseScheduleRows(rows, { year: y, month: m }, "تطبيق جدول المختبر");
      if (!r.success) errs.push(`❌ ${mk}: ${r.msg}`);
    });
    state.scheduleLink = { updatedAt: ex.updatedAt || Date.now(), months: keys.length, at: Date.now() };
    if (ex.staff) {
      state.scheduleStaff = {};
      Object.entries(ex.staff).forEach(([job, v]) => { state.scheduleStaff[String(job).replace(/^0+/, "")] = v; });
    }
    if (typeof renderEmployees === "function") renderEmployees();
    saveState();
    renderUploadedSchedules(); renderSettingsSchedules(); updateSummary(); updateDateLimits();
    const when = new Date(ex.updatedAt || Date.now()).toLocaleString("ar-SA-u-ca-gregory", { dateStyle: "medium", timeStyle: "short" });
    setStatus(errs.length ? "warning" : "success",
      `🔗 تم جلب ${keys.length - errs.length} شهر من تطبيق جدول المختبر (${formatArabicDate(keys[0] + "-01").replace(/^1 /, "")} → ${formatArabicDate(keys[keys.length - 1] + "-01").replace(/^1 /, "")}) — آخر تعديل في الجدول: ${when}` + (errs.length ? "<br>" + errs.join("<br>") : ""));
    if (detectedNewEmployees.length > 0 || detectedNewSections.length > 0) showNewDetected();
  } finally { scheduleSyncBusy = false; }
}

// ====== التهيئة الأولية عند تحميل الصفحة ======
function init() {
  loadState();
  migrateData();
  
  if (!state.sections) state.sections = JSON.parse(JSON.stringify(DEFAULT_SECTIONS));
  if (!state.employees) state.employees = JSON.parse(JSON.stringify(DEFAULT_EMPLOYEES));
  if (!state.groups) state.groups = JSON.parse(JSON.stringify(DEFAULT_GROUPS));
  if (!state.schedules) state.schedules = {};
  
  saveState();
  
  populateLeaveEmpDropdown();
  populateFilterSectionDropdown();
  renderEmployees();
  renderLog();
  renderUploadedSchedules();
  updateSummary();
  updateDateLimits();
  
  const today = formatLocalDate(new Date());
  const leaveFrom = document.getElementById("leaveFrom");
  const leaveTo = document.getElementById("leaveTo");
  if (leaveFrom && !leaveFrom.value) leaveFrom.value = today;
  if (leaveTo && !leaveTo.value) leaveTo.value = today;

  // جلب تلقائي من تطبيق الجدول: الآن، وبعد فتح القفل، وعند الرجوع للتطبيق
  setTimeout(() => syncFromScheduleApp(false), 600);
  setTimeout(() => syncFromScheduleApp(false), 4000);
  window.addEventListener("labsync:unlocked", () => setTimeout(() => syncFromScheduleApp(false), 800));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncFromScheduleApp(false); });
}

// إغلاق النوافذ عند النقر خارجها
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) e.target.classList.remove("active");
});

// تشغيل التطبيق
window.addEventListener("DOMContentLoaded", init);
