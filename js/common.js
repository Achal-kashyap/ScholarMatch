var Scholarly = {};

/* ---- Storage Keys ---- */
Scholarly.KEYS = {
  PROFILE: 'scholarly_profile_v1',
  SAVED: 'scholarly_saved_v1',
  COMPARE: 'scholarly_compare_v1',
  DOCS: 'scholarly_docs_v1',
  READINESS: 'scholarly_readiness_v1',
  APPLICATIONS: 'scholarly_applications_v1',
  NOTIFICATIONS: 'scholarly_notifications_v1',
  REMINDERS: 'scholarly_reminders_v1',
  AUTH: 'scholarly_auth_v1',
  SETTINGS: 'scholarly_settings_v1'
};

/* ---- Cached JSON Datasets ---- */
Scholarly.cache = {
  scholarships: null,
  documents: null,
  notifications: null
};

/* ---- Default Starter Student State (Demo Profile stored in LocalStorage) ---- */
Scholarly.DEFAULT_PROFILE = {
  fullName: 'Aarav Mehta',
  email: 'aarav.mehta@student.demo',
  state: 'Maharashtra',
  gender: 'Male',
  course: 'B.Tech',
  stream: 'Computer Science',
  year: '2nd Year',
  marks10: 88,
  marks12: 86,
  collegeName: 'Government College of Engineering, Pune',
  collegeType: 'Government',
  income: 420000,
  category: 'General',
  hasIncomeCert: 'needs-check',
  hasDomicileCert: 'yes',
  hasCasteCert: 'not-applicable',
  hasIdentityDoc: 'yes',
  hasBankAccount: 'yes',
  isDemoProfile: true
};

Scholarly.DEFAULT_SAVED = [
  'sch-national-merit-stem',
  'sch-state-post-matric-mh',
  'sch-verve-tech-fellows',
  'sch-northstar-research-stipend'
];

Scholarly.DEFAULT_COMPARE = [
  'sch-national-merit-stem',
  'sch-state-post-matric-mh',
  'sch-verve-tech-fellows'
];

Scholarly.DEFAULT_DOCS = {
  'doc-10th-marksheet': true,
  'doc-12th-marksheet': true,
  'doc-prev-marksheet': true,
  'doc-income-cert': false,
  'doc-domicile-cert': true,
  'doc-caste-cert': false,
  'doc-identity': true,
  'doc-bonafide': true,
  'doc-bank-passbook': true,
  'doc-fee-receipt': true,
  'doc-sop': false
};

Scholarly.DEFAULT_READINESS = {
  'sch-national-merit-stem': {
    incomeValid: false,
    bankStudentName: true,
    bankDbtConfirmed: false,
    nameConsistent: true,
    certVerified: true
  },
  'sch-state-post-matric-mh': {
    incomeValid: false,
    bankStudentName: true,
    bankDbtConfirmed: false,
    nameConsistent: true,
    certVerified: true
  },
  'sch-verve-tech-fellows': {
    incomeValid: true,
    bankStudentName: true,
    bankDbtConfirmed: false,
    nameConsistent: true,
    certVerified: true
  },
  'sch-campus-excellence-grant': {
    incomeValid: true,
    bankStudentName: true,
    bankDbtConfirmed: false,
    nameConsistent: true,
    certVerified: true
  },
  'sch-northstar-research-stipend': {
    incomeValid: true,
    bankStudentName: true,
    bankDbtConfirmed: false,
    nameConsistent: true,
    certVerified: true
  }
};

Scholarly.DEFAULT_APPLICATIONS = [
  {
    scholarshipId: 'sch-national-merit-stem',
    status: 'Preparing',
    updatedAt: '2026-12-02',
    note: 'Waiting for renewed annual family income certificate.'
  },
  {
    scholarshipId: 'sch-state-post-matric-mh',
    status: 'Submitted',
    updatedAt: '2026-11-29',
    note: 'Submitted draft checklist verification on demo record.'
  },
  {
    scholarshipId: 'sch-verve-tech-fellows',
    status: 'Under Verification',
    updatedAt: '2026-11-24',
    note: 'Institute verification pending confirmation.'
  },
  {
    scholarshipId: 'sch-campus-excellence-grant',
    status: 'Approved',
    updatedAt: '2026-11-18',
    note: 'Sample tuition waiver approved for semester review.'
  },
  {
    scholarshipId: 'sch-alumni-autumn-cycle',
    status: 'Rejected',
    updatedAt: '2026-11-11',
    note: 'Closed autumn hostel batch cycle.'
  },
  {
    scholarshipId: 'sch-northstar-research-stipend',
    status: 'Ready to Apply',
    updatedAt: '2026-12-03',
    note: 'Review short essay before 19 Dec 2026.'
  }
];

Scholarly.DEFAULT_REMINDERS = {
  daysBefore: 14,
  browserBanner: true,
  weeklySummary: true,
  readinessAlerts: true
};

Scholarly.DEFAULT_SETTINGS = {
  storeLocalOnly: true,
  showSampleBadge: true,
  deadlineAlerts: true,
  newMatchAlerts: true,
  readinessTips: true
};

/* ---- Relative Base Path Helper ---- */
Scholarly.getBasePath = function () {
  if (typeof ROOT !== 'undefined') {
    return ROOT;
  }
  var path = window.location.pathname;
  if (path.indexOf('/pages/admin/') !== -1) {
    return '../../';
  }
  if (path.indexOf('/pages/') !== -1) {
    return '../';
  }
  return '';
};

Scholarly.pageHref = function (pageFile) {
  var base = Scholarly.getBasePath();
  if (pageFile === 'index.html') {
    return base + 'index.html';
  }
  if (pageFile.indexOf('pages/') === 0) {
    return base + pageFile;
  }
  return base + 'pages/' + pageFile;
};

/* ---- Safe LocalStorage Helpers ---- */
Scholarly.getStorage = function (key, fallbackValue) {
  try {
    var raw = localStorage.getItem(key);
    if (raw === null) {
      var cloned = JSON.parse(JSON.stringify(fallbackValue));
      localStorage.setItem(key, JSON.stringify(cloned));
      return cloned;
    }
    return JSON.parse(raw);
  } catch (err) {
    return JSON.parse(JSON.stringify(fallbackValue));
  }
};

Scholarly.setStorage = function (key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Ignore storage quota errors cleanly
  }
};

Scholarly.getProfile = function () {
  return Scholarly.getStorage(Scholarly.KEYS.PROFILE, Scholarly.DEFAULT_PROFILE);
};

Scholarly.saveProfile = function (profile) {
  Scholarly.setStorage(Scholarly.KEYS.PROFILE, profile);
};

Scholarly.getSavedIds = function () {
  return Scholarly.getStorage(Scholarly.KEYS.SAVED, Scholarly.DEFAULT_SAVED);
};

Scholarly.isSaved = function (id) {
  var saved = Scholarly.getSavedIds();
  for (var i = 0; i < saved.length; i++) {
    if (saved[i] === id) {
      return true;
    }
  }
  return false;
};

Scholarly.toggleSaved = function (id) {
  var saved = Scholarly.getSavedIds();
  var foundIndex = -1;
  for (var i = 0; i < saved.length; i++) {
    if (saved[i] === id) {
      foundIndex = i;
      break;
    }
  }
  if (foundIndex !== -1) {
    saved.splice(foundIndex, 1);
    Scholarly.setStorage(Scholarly.KEYS.SAVED, saved);
    Scholarly.updateSidebarCounts();
    return false;
  } else {
    saved.push(id);
    Scholarly.setStorage(Scholarly.KEYS.SAVED, saved);
    Scholarly.updateSidebarCounts();
    return true;
  }
};

Scholarly.getCompareIds = function () {
  return Scholarly.getStorage(Scholarly.KEYS.COMPARE, Scholarly.DEFAULT_COMPARE);
};

Scholarly.isCompared = function (id) {
  var list = Scholarly.getCompareIds();
  for (var i = 0; i < list.length; i++) {
    if (list[i] === id) {
      return true;
    }
  }
  return false;
};

Scholarly.toggleCompare = function (id) {
  var list = Scholarly.getCompareIds();
  var foundIndex = -1;
  for (var i = 0; i < list.length; i++) {
    if (list[i] === id) {
      foundIndex = i;
      break;
    }
  }
  if (foundIndex !== -1) {
    list.splice(foundIndex, 1);
    Scholarly.setStorage(Scholarly.KEYS.COMPARE, list);
    Scholarly.updateSidebarCounts();
    return { added: false, list: list };
  }
  if (list.length >= 3) {
    Scholarly.showToast('You can compare up to 3 scholarships at a time.');
    return { added: false, limit: true, list: list };
  }
  list.push(id);
  Scholarly.setStorage(Scholarly.KEYS.COMPARE, list);
  Scholarly.updateSidebarCounts();
  return { added: true, list: list };
};

Scholarly.getDocsState = function () {
  return Scholarly.getStorage(Scholarly.KEYS.DOCS, Scholarly.DEFAULT_DOCS);
};

Scholarly.saveDocsState = function (docsMap) {
  Scholarly.setStorage(Scholarly.KEYS.DOCS, docsMap);
};

Scholarly.getReadinessState = function () {
  return Scholarly.getStorage(Scholarly.KEYS.READINESS, Scholarly.DEFAULT_READINESS);
};

Scholarly.saveReadinessState = function (readinessMap) {
  Scholarly.setStorage(Scholarly.KEYS.READINESS, readinessMap);
};

Scholarly.getApplications = function () {
  return Scholarly.getStorage(Scholarly.KEYS.APPLICATIONS, Scholarly.DEFAULT_APPLICATIONS);
};

Scholarly.saveApplications = function (apps) {
  Scholarly.setStorage(Scholarly.KEYS.APPLICATIONS, apps);
  Scholarly.updateSidebarCounts();
};

Scholarly.getAuth = function () {
  var profile = Scholarly.getProfile();
  return Scholarly.getStorage(Scholarly.KEYS.AUTH, {
    loggedIn: true,
    name: profile.fullName || 'Student',
    email: profile.email || 'student@demo.local',
    isDemo: true
  });
};

Scholarly.saveAuth = function (authObj) {
  Scholarly.setStorage(Scholarly.KEYS.AUTH, authObj);
};

Scholarly.getReminders = function () {
  return Scholarly.getStorage(Scholarly.KEYS.REMINDERS, Scholarly.DEFAULT_REMINDERS);
};

Scholarly.saveReminders = function (rem) {
  Scholarly.setStorage(Scholarly.KEYS.REMINDERS, rem);
};

Scholarly.getSettings = function () {
  return Scholarly.getStorage(Scholarly.KEYS.SETTINGS, Scholarly.DEFAULT_SETTINGS);
};

Scholarly.saveSettings = function (settings) {
  Scholarly.setStorage(Scholarly.KEYS.SETTINGS, settings);
};

Scholarly.resetAllDemoData = function () {
  localStorage.removeItem(Scholarly.KEYS.PROFILE);
  localStorage.removeItem(Scholarly.KEYS.SAVED);
  localStorage.removeItem(Scholarly.KEYS.COMPARE);
  localStorage.removeItem(Scholarly.KEYS.DOCS);
  localStorage.removeItem(Scholarly.KEYS.READINESS);
  localStorage.removeItem(Scholarly.KEYS.APPLICATIONS);
  localStorage.removeItem(Scholarly.KEYS.NOTIFICATIONS);
  localStorage.removeItem(Scholarly.KEYS.REMINDERS);
  localStorage.removeItem(Scholarly.KEYS.SETTINGS);
};

/* ---- Admin Scholarship Edits & Joined Dataset (No XHR/fetch) ---- */
Scholarly.getAdminScholarships = function () {
  var raw = localStorage.getItem('sf_admin_scholarships');
  if (raw === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(raw);
    if (parsed && typeof parsed.length === 'number') {
      return parsed;
    }
    return [];
  } catch (err) {
    return [];
  }
};

Scholarly.saveAdminScholarships = function (list) {
  Scholarly.setStorage('sf_admin_scholarships', list);
};

// Join sf_admin_scholarships to sampleScholarships by id with a for loop.
Scholarly.getJoinedScholarships = function (includeArchived) {
  var baseList = typeof sampleScholarships !== 'undefined'
    ? sampleScholarships
    : (Scholarly.cache.scholarships || []);
  var edits = Scholarly.getAdminScholarships();
  var result = [];
  var i;
  var j;

  for (i = 0; i < baseList.length; i++) {
    var baseItem = JSON.parse(JSON.stringify(baseList[i]));
    var override = null;
    for (j = 0; j < edits.length; j++) {
      if (edits[j].id === baseItem.id) {
        override = edits[j];
        break;
      }
    }
    var chosen = override ? JSON.parse(JSON.stringify(override)) : baseItem;
    if (includeArchived || !chosen.archived) {
      result.push(chosen);
    }
  }

  for (j = 0; j < edits.length; j++) {
    var inBase = false;
    for (i = 0; i < baseList.length; i++) {
      if (baseList[i].id === edits[j].id) {
        inBase = true;
        break;
      }
    }
    if (!inBase && (includeArchived || !edits[j].archived)) {
      result.push(JSON.parse(JSON.stringify(edits[j])));
    }
  }

  return result;
};

Scholarly.loadAppData = function (callback) {
  var scholarships = Scholarly.getJoinedScholarships(false);
  var documents = typeof sampleDocuments !== 'undefined'
    ? JSON.parse(JSON.stringify(sampleDocuments))
    : (Scholarly.cache.documents || []);
  Scholarly.cache.scholarships = scholarships;
  Scholarly.cache.documents = documents;

  callback({
    scholarships: scholarships,
    documents: documents,
    notifications: Scholarly.getNotifications([])
  });
};

Scholarly.getNotifications = function (seedList) {
  var fallback = seedList || Scholarly.cache.notifications || [];
  try {
    var raw = localStorage.getItem(Scholarly.KEYS.NOTIFICATIONS);
    if (raw === null) {
      if (fallback.length > 0) {
        localStorage.setItem(Scholarly.KEYS.NOTIFICATIONS, JSON.stringify(fallback));
      }
      return JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
};

Scholarly.saveNotifications = function (list) {
  Scholarly.setStorage(Scholarly.KEYS.NOTIFICATIONS, list);
  Scholarly.updateSidebarCounts();
};

/* ---- Reference Lookup ---- */
Scholarly.findScholarshipById = function (list, id) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i];
    }
  }
  return list.length > 0 ? list[0] : null;
};

Scholarly.findDocumentById = function (docsList, id) {
  for (var i = 0; i < docsList.length; i++) {
    if (docsList[i].id === id) {
      return docsList[i];
    }
  }
  return null;
};

Scholarly.getQueryParam = function (paramName) {
  var search = window.location.search;
  if (!search || search.length < 2) {
    return '';
  }
  var pairs = search.substring(1).split('&');
  for (var i = 0; i < pairs.length; i++) {
    var parts = pairs[i].split('=');
    if (decodeURIComponent(parts[0]) === paramName) {
      return parts.length > 1 ? decodeURIComponent(parts[1]) : '';
    }
  }
  return '';
};

/* ---- Formatting & Date Helpers ---- */
Scholarly.formatCurrency = function (amount) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '₹0';
  }
  return '₹' + amount.toLocaleString('en-IN');
};

Scholarly.formatDate = function (dateStr) {
  if (!dateStr) return '—';
  var parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var year = parts[0];
  var monthIndex = parseInt(parts[1], 10) - 1;
  var day = parseInt(parts[2], 10);
  if (monthIndex < 0 || monthIndex > 11) return dateStr;
  return day + ' ' + months[monthIndex] + ' ' + year;
};

Scholarly.getDaysRemaining = function (dateStr) {
  if (!dateStr) return 0;
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var parts = dateStr.split('-');
  var target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  target.setHours(0, 0, 0, 0);
  var diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
};

Scholarly.getDeadlineLabel = function (dateStr) {
  var days = Scholarly.getDaysRemaining(dateStr);
  if (days < 0) {
    return 'Closed ' + Math.abs(days) + 'd ago';
  }
  if (days === 0) {
    return 'Closes today';
  }
  if (days === 1) {
    return '1 day left';
  }
  return days + ' days left';
};

Scholarly.getInitials = function (name) {
  if (!name) return 'ST';
  var parts = name.trim().split(' ');
  var out = '';
  for (var i = 0; i < parts.length && out.length < 2; i++) {
    if (parts[i].length > 0) {
      out = out + parts[i].charAt(0).toUpperCase();
    }
  }
  return out || 'ST';
};

/* ---- Profile Completion Calculator ---- */
Scholarly.getProfileCompletion = function (profile) {
  var fields = [
    'fullName', 'state', 'course', 'stream', 'year',
    'marks10', 'marks12', 'collegeName', 'collegeType',
    'income', 'category', 'hasIncomeCert', 'hasDomicileCert', 'hasIdentityDoc'
  ];
  var filled = 0;
  for (var i = 0; i < fields.length; i++) {
    var val = profile[fields[i]];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      filled = filled + 1;
    }
  }
  return {
    filled: filled,
    total: fields.length,
    percent: Math.round((filled / fields.length) * 100)
  };
};

/* ---- Array contains helper ---- */
Scholarly.arrayIncludes = function (arr, value) {
  if (!arr || !value) return false;
  for (var i = 0; i < arr.length; i++) {
    if (arr[i] === 'All' || arr[i].toLowerCase() === String(value).toLowerCase()) {
      return true;
    }
  }
  return false;
};

/* ---- Transparent Eligibility Matching Engine (No Fake Match %) ---- */
Scholarly.evaluateScholarship = function (sch, profile) {
  var rules = sch.eligibility;
  var reqs = sch.requirements || {};
  var conditions = [];

  // 1. Class 10th Marks
  if (profile.marks10 === '' || profile.marks10 === null || profile.marks10 === undefined) {
    conditions.push({
      label: 'Class 10th marks',
      required: rules.min10th + '% or above',
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Add your 10th percentage in Student Profile to check this condition.'
    });
  } else if (Number(profile.marks10) >= rules.min10th) {
    conditions.push({
      label: 'Class 10th marks',
      required: rules.min10th + '% or above',
      yours: profile.marks10 + '%',
      status: 'meets',
      statusText: 'Meets requirement',
      note: 'Your recorded score meets the minimum threshold.'
    });
  } else {
    conditions.push({
      label: 'Class 10th marks',
      required: rules.min10th + '% or above',
      yours: profile.marks10 + '%',
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Below the required minimum by ' + (rules.min10th - Number(profile.marks10)) + ' percentage points.'
    });
  }

  // 2. Class 12th Marks
  if (profile.marks12 === '' || profile.marks12 === null || profile.marks12 === undefined) {
    conditions.push({
      label: 'Class 12th marks',
      required: rules.min12th + '% or above',
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Enter your 12th marks to verify higher secondary eligibility.'
    });
  } else if (Number(profile.marks12) >= rules.min12th) {
    conditions.push({
      label: 'Class 12th marks',
      required: rules.min12th + '% or above',
      yours: profile.marks12 + '%',
      status: 'meets',
      statusText: 'Meets requirement',
      note: 'Your higher secondary score meets the scheme threshold.'
    });
  } else {
    conditions.push({
      label: 'Class 12th marks',
      required: rules.min12th + '% or above',
      yours: profile.marks12 + '%',
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Requires at least ' + rules.min12th + '% in Class 12th.'
    });
  }

  // 3. Family Income + Income Certificate Check
  if (profile.income === '' || profile.income === null || profile.income === undefined) {
    conditions.push({
      label: 'Annual family income',
      required: 'Up to ' + Scholarly.formatCurrency(rules.maxIncome),
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Add annual household income to check financial criteria.'
    });
  } else if (Number(profile.income) <= rules.maxIncome) {
    if (reqs.incomeCertificate && profile.hasIncomeCert === 'needs-check') {
      conditions.push({
        label: 'Annual family income',
        required: 'Up to ' + Scholarly.formatCurrency(rules.maxIncome) + ' (certificate required)',
        yours: Scholarly.formatCurrency(Number(profile.income)),
        status: 'needs-verification',
        statusText: 'Needs verification',
        note: 'Income falls within the ceiling, but your income certificate validity is marked as needing confirmation.'
      });
    } else if (reqs.incomeCertificate && profile.hasIncomeCert === 'no') {
      conditions.push({
        label: 'Annual family income',
        required: 'Up to ' + Scholarly.formatCurrency(rules.maxIncome) + ' (certificate required)',
        yours: Scholarly.formatCurrency(Number(profile.income)),
        status: 'needs-verification',
        statusText: 'Needs verification',
        note: 'Income qualifies, but you have not obtained an official income certificate yet.'
      });
    } else {
      conditions.push({
        label: 'Annual family income',
        required: 'Up to ' + Scholarly.formatCurrency(rules.maxIncome),
        yours: Scholarly.formatCurrency(Number(profile.income)),
        status: 'meets',
        statusText: 'Meets requirement',
        note: 'Within the annual family income limit for this sample scheme.'
      });
    }
  } else {
    conditions.push({
      label: 'Annual family income',
      required: 'Up to ' + Scholarly.formatCurrency(rules.maxIncome),
      yours: Scholarly.formatCurrency(Number(profile.income)),
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Exceeds the scheme income limit by ' + Scholarly.formatCurrency(Number(profile.income) - rules.maxIncome) + '.'
    });
  }

  // 4. Course
  if (!profile.course) {
    conditions.push({
      label: 'Enrolled course',
      required: rules.courses.join(', '),
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Select your current degree or diploma in your profile.'
    });
  } else if (Scholarly.arrayIncludes(rules.courses, profile.course)) {
    conditions.push({
      label: 'Enrolled course',
      required: rules.courses.join(', '),
      yours: profile.course,
      status: 'meets',
      statusText: 'Meets requirement',
      note: profile.course + ' is included in the eligible course list.'
    });
  } else {
    conditions.push({
      label: 'Enrolled course',
      required: rules.courses.join(', '),
      yours: profile.course,
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Open only to: ' + rules.courses.join(', ') + '.'
    });
  }

  // 5. Academic Year
  if (!profile.year) {
    conditions.push({
      label: 'Academic year',
      required: rules.years.join(', '),
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Specify your current academic year.'
    });
  } else if (Scholarly.arrayIncludes(rules.years, profile.year)) {
    conditions.push({
      label: 'Academic year',
      required: rules.years.join(', '),
      yours: profile.year,
      status: 'meets',
      statusText: 'Meets requirement',
      note: 'Your current year is covered under this cycle.'
    });
  } else {
    conditions.push({
      label: 'Academic year',
      required: rules.years.join(', '),
      yours: profile.year,
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Eligible years: ' + rules.years.join(', ') + '.'
    });
  }

  // 6. Category
  var catReqLabel = rules.categories[0] === 'All' ? 'Open to all categories' : rules.categories.join(', ');
  if (rules.categories[0] === 'All') {
    conditions.push({
      label: 'Category',
      required: catReqLabel,
      yours: profile.category || 'Any',
      status: 'meets',
      statusText: 'Meets requirement',
      note: 'This scheme does not restrict applications by category.'
    });
  } else if (!profile.category) {
    conditions.push({
      label: 'Category',
      required: catReqLabel,
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Select your category in Student Profile to verify.'
    });
  } else if (Scholarly.arrayIncludes(rules.categories, profile.category)) {
    if (reqs.casteCertificate && profile.hasCasteCert !== 'yes') {
      conditions.push({
        label: 'Category',
        required: catReqLabel + ' (certificate required)',
        yours: profile.category,
        status: 'needs-verification',
        statusText: 'Needs verification',
        note: 'Category matches, but a valid category certificate must be confirmed.'
      });
    } else {
      conditions.push({
        label: 'Category',
        required: catReqLabel,
        yours: profile.category,
        status: 'meets',
        statusText: 'Meets requirement',
        note: 'Your category falls within the eligible groups.'
      });
    }
  } else {
    conditions.push({
      label: 'Category',
      required: catReqLabel,
      yours: profile.category,
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Restricted to ' + catReqLabel + ' candidates.'
    });
  }

  // 7. State / Domicile
  var stateReqLabel = rules.states[0] === 'All' ? 'All states (National)' : rules.states.join(', ');
  if (rules.states[0] === 'All') {
    if (reqs.domicileCertificate && profile.hasDomicileCert === 'no') {
      conditions.push({
        label: 'State / domicile',
        required: 'All states (domicile document required)',
        yours: profile.state || 'Not provided',
        status: 'needs-verification',
        statusText: 'Needs verification',
        note: 'Open nationwide, though proof of domicile is listed in required documents.'
      });
    } else {
      conditions.push({
        label: 'State / domicile',
        required: stateReqLabel,
        yours: profile.state || 'Not provided',
        status: 'meets',
        statusText: 'Meets requirement',
        note: 'Available across all Indian states and union territories.'
      });
    }
  } else if (!profile.state) {
    conditions.push({
      label: 'State / domicile',
      required: stateReqLabel,
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Select your domicile state to check state-level schemes.'
    });
  } else if (Scholarly.arrayIncludes(rules.states, profile.state)) {
    if (reqs.domicileCertificate && profile.hasDomicileCert !== 'yes') {
      conditions.push({
        label: 'State / domicile',
        required: stateReqLabel + ' (certificate required)',
        yours: profile.state,
        status: 'needs-verification',
        statusText: 'Needs verification',
        note: 'Your state matches, but confirm that you have a valid domicile certificate.'
      });
    } else {
      conditions.push({
        label: 'State / domicile',
        required: stateReqLabel,
        yours: profile.state,
        status: 'meets',
        statusText: 'Meets requirement',
        note: 'Your domicile state matches the scheme region.'
      });
    }
  } else {
    conditions.push({
      label: 'State / domicile',
      required: stateReqLabel,
      yours: profile.state,
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Requires domicile in ' + stateReqLabel + '.'
    });
  }

  // 8. College Type
  if (!profile.collegeType) {
    conditions.push({
      label: 'College type',
      required: rules.collegeTypes.join(', '),
      yours: 'Not provided',
      status: 'missing',
      statusText: 'Missing information',
      note: 'Add your institution type in Student Profile.'
    });
  } else if (Scholarly.arrayIncludes(rules.collegeTypes, profile.collegeType)) {
    conditions.push({
      label: 'College type',
      required: rules.collegeTypes.join(', '),
      yours: profile.collegeType,
      status: 'meets',
      statusText: 'Meets requirement',
      note: 'Your institution type is accepted. Verify AISHE/portal listing on official site.'
    });
  } else {
    conditions.push({
      label: 'College type',
      required: rules.collegeTypes.join(', '),
      yours: profile.collegeType,
      status: 'not-met',
      statusText: 'Does not meet requirement',
      note: 'Limited to ' + rules.collegeTypes.join(', ') + ' colleges.'
    });
  }

  // 9. Gender (only added when required by specific scheme)
  if (rules.gender && rules.gender !== 'All') {
    if (!profile.gender || profile.gender === 'Prefer not to say') {
      conditions.push({
        label: 'Gender criterion',
        required: rules.gender + ' students',
        yours: 'Not specified',
        status: 'missing',
        statusText: 'Missing information',
        note: 'This specific scheme lists a gender requirement. Confirm eligibility directly.'
      });
    } else if (profile.gender.toLowerCase() === rules.gender.toLowerCase()) {
      conditions.push({
        label: 'Gender criterion',
        required: rules.gender + ' students',
        yours: profile.gender,
        status: 'meets',
        statusText: 'Meets requirement',
        note: 'Matches the scheme target group.'
      });
    } else {
      conditions.push({
        label: 'Gender criterion',
        required: rules.gender + ' students',
        yours: profile.gender,
        status: 'not-met',
        statusText: 'Does not meet requirement',
        note: 'Designated specifically for ' + rules.gender.toLowerCase() + ' students.'
      });
    }
  }

  var metCount = 0;
  var failCount = 0;
  var verifyCount = 0;
  var missingCount = 0;

  for (var i = 0; i < conditions.length; i++) {
    var st = conditions[i].status;
    if (st === 'meets') metCount++;
    else if (st === 'not-met') failCount++;
    else if (st === 'needs-verification') verifyCount++;
    else if (st === 'missing') missingCount++;
  }

  var overallKey = 'match';
  var overallLabel = 'Potential Match';
  if (failCount > 0) {
    overallKey = 'ineligible';
    overallLabel = 'Not Eligible';
  } else if (verifyCount > 0 || missingCount > 0) {
    overallKey = 'verify';
    overallLabel = 'Needs Verification';
  }

  return {
    overallKey: overallKey,
    overallLabel: overallLabel,
    conditions: conditions,
    metCount: metCount,
    failCount: failCount,
    verifyCount: verifyCount,
    missingCount: missingCount,
    totalCount: conditions.length
  };
};

/* ---- Scholarship Readiness Calculator (Scholarship-Specific) ---- */
Scholarly.evaluateReadiness = function (sch, docsList, docsState, readinessState) {
  var reqDocs = sch.documents || [];
  var reqs = sch.requirements || {};
  var schChecks = readinessState[sch.id] || {
    incomeValid: false,
    bankStudentName: false,
    bankDbtConfirmed: false,
    nameConsistent: false,
    certVerified: false
  };

  var docsReady = 0;
  var missingDocs = [];
  for (var i = 0; i < reqDocs.length; i++) {
    var docId = reqDocs[i];
    if (docsState[docId]) {
      docsReady++;
    } else {
      var found = Scholarly.findDocumentById(docsList, docId);
      missingDocs.push(found ? found.name : docId);
    }
  }

  var checkItems = [];
  var nextSteps = [];

  for (var m = 0; m < missingDocs.length; m++) {
    nextSteps.push('Add ' + missingDocs[m]);
  }

  // Income Certificate Pillar
  var incomeStatus = 'ready';
  var incomeText = 'Not required';
  if (reqs.incomeCertificate) {
    var hasIncDoc = !!docsState['doc-income-cert'];
    checkItems.push({ done: hasIncDoc && !!schChecks.incomeValid });
    if (hasIncDoc && schChecks.incomeValid) {
      incomeStatus = 'ready';
      incomeText = 'Available & valid';
    } else if (hasIncDoc && !schChecks.incomeValid) {
      incomeStatus = 'almost';
      incomeText = 'Confirm validity date';
      nextSteps.push('Confirm income cert validity');
    } else {
      incomeStatus = 'action';
      incomeText = 'Not marked available';
      nextSteps.push('Add family income certificate');
    }
  }

  // Bank Account & DBT Pillar
  var bankChecksTotal = 0;
  var bankChecksDone = 0;
  if (reqs.bankAccountStudentName) {
    bankChecksTotal++;
    if (schChecks.bankStudentName) bankChecksDone++;
    else nextSteps.push('Confirm student bank account');
  }
  if (reqs.dbtAadhaarSeeding) {
    bankChecksTotal++;
    if (schChecks.bankDbtConfirmed) bankChecksDone++;
    else nextSteps.push('Verify DBT status via bank / NPCI');
  }
  var bankStatus = 'ready';
  var bankText = 'No special step required';
  if (bankChecksTotal > 0) {
    if (bankChecksDone === bankChecksTotal) {
      bankStatus = 'ready';
      bankText = 'Bank checks confirmed';
    } else if (bankChecksDone > 0) {
      bankStatus = 'almost';
      bankText = bankChecksDone + ' of ' + bankChecksTotal + ' confirmed';
    } else {
      bankStatus = 'action';
      bankText = 'Pending confirmation';
    }
  }

  // Identity & Name Consistency Pillar
  var idTotal = 1;
  var idDone = schChecks.nameConsistent ? 1 : 0;
  if (!schChecks.nameConsistent) {
    nextSteps.push('Match name & DOB across IDs');
  }
  if (reqs.aadhaarVerification || reqs.bonafideRequired) {
    idTotal++;
    if (schChecks.certVerified) idDone++;
    else nextSteps.push('Prepare clean certificate scans');
  }
  var idStatus = idDone === idTotal ? 'ready' : (idDone > 0 ? 'almost' : 'action');
  var idText = idDone === idTotal
    ? 'Verified'
    : idDone + ' of ' + idTotal + ' confirmed';

  var totalUnits = reqDocs.length + (reqs.incomeCertificate ? 1 : 0) + bankChecksTotal + idTotal;
  var completedUnits = docsReady + (reqs.incomeCertificate && schChecks.incomeValid ? 1 : 0) + bankChecksDone + idDone;
  var percent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 100;

  var overallKey = 'action';
  var overallLabel = 'Action Required';
  if (percent === 100) {
    overallKey = 'ready';
    overallLabel = 'Ready';
  } else if (percent >= 65) {
    overallKey = 'almost';
    overallLabel = 'Almost Ready';
  }

  return {
    percent: percent,
    completedUnits: completedUnits,
    totalUnits: totalUnits,
    docsReady: docsReady,
    docsTotal: reqDocs.length,
    missingDocs: missingDocs,
    incomeStatus: incomeStatus,
    incomeText: incomeText,
    bankStatus: bankStatus,
    bankText: bankText,
    bankChecksDone: bankChecksDone,
    bankChecksTotal: bankChecksTotal,
    idStatus: idStatus,
    idText: idText,
    idDone: idDone,
    idTotal: idTotal,
    overallKey: overallKey,
    overallLabel: overallLabel,
    checks: schChecks,
    nextSteps: nextSteps
  };
};

/* ---- Inline SVG Icon Strings (Crisp, minimal affordance icons) ---- */
Scholarly.ICONS = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16.5h.01"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  bookmarkFilled: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
  compare: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>'
};

Scholarly.createStatusElement = function (key, labelText) {
  var span = document.createElement('span');
  var cls = 'status-label status-neutral';
  var icon = Scholarly.ICONS.alert;
  if (key === 'match' || key === 'meets' || key === 'ready' || key === 'Approved') {
    cls = 'status-label status-match';
    icon = Scholarly.ICONS.check;
  } else if (key === 'verify' || key === 'needs-verification' || key === 'almost' || key === 'Under Verification' || key === 'Preparing') {
    cls = 'status-label status-verify';
    icon = Scholarly.ICONS.alert;
  } else if (key === 'ineligible' || key === 'not-met' || key === 'action' || key === 'Rejected') {
    cls = 'status-label status-ineligible';
    icon = Scholarly.ICONS.cross;
  }
  span.className = cls;
  span.innerHTML = icon;
  var textNode = document.createElement('span');
  textNode.textContent = labelText;
  span.appendChild(textNode);
  return span;
};

/* ---- Minimal Redesigned Scholarship Card ---- */
Scholarly.createScholarshipCard = function (sch, profile, options) {
  var opts = options || {};
  var evalRes = Scholarly.evaluateScholarship(sch, profile);
  var saved = Scholarly.isSaved(sch.id);
  var compared = Scholarly.isCompared(sch.id);
  var daysLeft = Scholarly.getDaysRemaining(sch.deadline);

  var card = document.createElement('article');
  card.className = 'sch-card';

  var head = document.createElement('div');
  head.className = 'sch-card-head';

  var provider = document.createElement('div');
  provider.className = 'meta-line sch-card-provider';
  var typeSpan = document.createElement('span');
  typeSpan.textContent = sch.type;
  var sep = document.createElement('span');
  sep.className = 'meta-sep';
  sep.setAttribute('aria-hidden', 'true');
  sep.textContent = '·';
  var provSpan = document.createElement('span');
  provSpan.textContent = sch.provider.replace(' (Sample Portal)', '').replace(' (Sample)', '');
  provider.appendChild(typeSpan);
  provider.appendChild(sep);
  provider.appendChild(provSpan);

  var title = document.createElement('h3');
  title.className = 'sch-card-title';
  var titleLink = document.createElement('a');
  titleLink.href = Scholarly.pageHref('scholarship-details.html') + '?id=' + encodeURIComponent(sch.id);
  titleLink.textContent = sch.name;
  title.appendChild(titleLink);

  head.appendChild(provider);
  head.appendChild(title);

  var facts = document.createElement('div');
  facts.className = 'sch-card-facts';

  var amountBox = document.createElement('div');
  var amountLbl = document.createElement('span');
  amountLbl.className = 'sch-fact-label';
  amountLbl.textContent = 'Award';
  var amountVal = document.createElement('span');
  amountVal.className = 'sch-fact-value';
  amountVal.textContent = sch.amountLabel;
  amountBox.appendChild(amountLbl);
  amountBox.appendChild(amountVal);

  var deadBox = document.createElement('div');
  var deadLbl = document.createElement('span');
  deadLbl.className = 'sch-fact-label';
  deadLbl.textContent = 'Deadline';
  var deadVal = document.createElement('span');
  deadVal.className = 'sch-fact-value';
  if (daysLeft < 0) deadVal.className += ' is-expired';
  else if (daysLeft <= 20) deadVal.className += ' is-urgent';
  deadVal.textContent = Scholarly.formatDate(sch.deadline);
  deadBox.appendChild(deadLbl);
  deadBox.appendChild(deadVal);

  facts.appendChild(amountBox);
  facts.appendChild(deadBox);

  var statusRow = document.createElement('div');
  statusRow.className = 'sch-card-status';
  statusRow.appendChild(Scholarly.createStatusElement(evalRes.overallKey, evalRes.overallLabel));

  var daysSpan = document.createElement('span');
  daysSpan.className = 'num';
  daysSpan.style.fontSize = '0.78125rem';
  daysSpan.style.color = daysLeft < 0 ? 'var(--error-text)' : (daysLeft <= 20 ? 'var(--warning-text)' : 'var(--text-muted)');
  daysSpan.textContent = Scholarly.getDeadlineLabel(sch.deadline);
  statusRow.appendChild(daysSpan);

  var actions = document.createElement('div');
  actions.className = 'sch-card-actions';

  var detailsBtn = document.createElement('a');
  detailsBtn.className = 'btn btn-secondary btn-sm btn-details';
  detailsBtn.href = Scholarly.pageHref('scholarship-details.html') + '?id=' + encodeURIComponent(sch.id);
  detailsBtn.textContent = 'View Details';
  actions.appendChild(detailsBtn);

  if (opts.showCompare) {
    var compareBtn = document.createElement('button');
    compareBtn.type = 'button';
    compareBtn.className = 'btn-icon' + (compared ? ' is-saved' : '');
    compareBtn.title = compared ? 'Remove from comparison' : 'Add to comparison';
    compareBtn.setAttribute('aria-label', compared ? 'Remove from comparison' : 'Add to comparison');
    compareBtn.innerHTML = Scholarly.ICONS.compare;
    compareBtn.addEventListener('click', function () {
      var result = Scholarly.toggleCompare(sch.id);
      if (!result.limit) {
        compareBtn.classList.toggle('is-saved', result.added);
        compareBtn.title = result.added ? 'Remove from comparison' : 'Add to comparison';
        Scholarly.showToast(result.added ? 'Added to comparison.' : 'Removed from comparison.');
        if (typeof opts.onCompareChange === 'function') {
          opts.onCompareChange(result.list);
        }
      }
    });
    actions.appendChild(compareBtn);
  }

  var saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'btn btn-ghost btn-sm' + (saved ? ' is-saved' : '');
  saveBtn.style.border = '1px solid ' + (saved ? 'var(--mint-soft)' : 'var(--border)');
  saveBtn.style.backgroundColor = saved ? 'var(--success-bg)' : 'var(--bg-white)';
  saveBtn.style.color = saved ? 'var(--success-text)' : 'var(--text-primary)';
  saveBtn.innerHTML = (saved ? Scholarly.ICONS.bookmarkFilled : Scholarly.ICONS.bookmark) + '<span>' + (saved ? 'Saved' : 'Save') + '</span>';
  saveBtn.addEventListener('click', function () {
    var nowSaved = Scholarly.toggleSaved(sch.id);
    saveBtn.innerHTML = (nowSaved ? Scholarly.ICONS.bookmarkFilled : Scholarly.ICONS.bookmark) + '<span>' + (nowSaved ? 'Saved' : 'Save') + '</span>';
    saveBtn.style.borderColor = nowSaved ? 'var(--mint-soft)' : 'var(--border)';
    saveBtn.style.backgroundColor = nowSaved ? 'var(--success-bg)' : 'var(--bg-white)';
    saveBtn.style.color = nowSaved ? 'var(--success-text)' : 'var(--text-primary)';
    Scholarly.showToast(nowSaved ? 'Saved to your shortlist.' : 'Removed from saved scholarships.');
    if (typeof opts.onSaveChange === 'function') {
      opts.onSaveChange(sch.id, nowSaved);
    }
  });
  actions.appendChild(saveBtn);

  card.appendChild(head);
  card.appendChild(facts);
  card.appendChild(statusRow);
  card.appendChild(actions);

  return card;
};

/* ---- Toast System ---- */
Scholarly.showToast = function (message) {
  var container = document.getElementById('scholarly-toasts');
  if (!container) {
    container = document.createElement('div');
    container.id = 'scholarly-toasts';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(function () {
    toast.classList.add('is-visible');
  }, 16);

  setTimeout(function () {
    toast.classList.remove('is-visible');
    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 220);
  }, 2600);
};

/* ---- Active Auth Session Helper ---- */
Scholarly.getActiveSession = function () {
  if (typeof getSession === 'function') {
    return getSession();
  }
  return null;
};

Scholarly.triggerLogout = function () {
  if (typeof logout === 'function') {
    logout();
    return;
  }
  localStorage.removeItem('sf_session');
  window.location.href = Scholarly.getBasePath() + 'index.html';
};

Scholarly.createAvatarMenu = function (session) {
  var base = Scholarly.getBasePath();
  var wrap = document.createElement('div');
  wrap.className = 'nav-avatar-wrap';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-avatar-btn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-haspopup', 'true');
  btn.setAttribute('aria-label', 'Account menu');

  var initialsSpan = document.createElement('span');
  initialsSpan.className = 'nav-avatar-initials';
  initialsSpan.textContent = Scholarly.getInitials(session.name);

  var nameSpan = document.createElement('span');
  nameSpan.className = 'nav-avatar-name';
  nameSpan.textContent = session.name || (session.role === 'admin' ? 'Admin Demo' : 'Student');

  var caretWrap = document.createElement('span');
  caretWrap.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  btn.appendChild(initialsSpan);
  btn.appendChild(nameSpan);
  btn.appendChild(caretWrap);

  var menu = document.createElement('div');
  menu.className = 'nav-avatar-menu';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;

  if (session.role === 'student') {
    var profileLink = document.createElement('a');
    profileLink.className = 'nav-avatar-item';
    profileLink.href = base + 'pages/profile.html';
    profileLink.setAttribute('role', 'menuitem');
    profileLink.textContent = 'Profile';

    var settingsLink = document.createElement('a');
    settingsLink.className = 'nav-avatar-item';
    settingsLink.href = base + 'pages/settings.html';
    settingsLink.setAttribute('role', 'menuitem');
    settingsLink.textContent = 'Settings';

    var divider = document.createElement('div');
    divider.className = 'nav-avatar-divider';

    menu.appendChild(profileLink);
    menu.appendChild(settingsLink);
    menu.appendChild(divider);
  }

  var logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'nav-avatar-item is-danger';
  logoutBtn.setAttribute('role', 'menuitem');
  logoutBtn.textContent = 'Logout';
  logoutBtn.addEventListener('click', function () {
    Scholarly.triggerLogout();
  });
  menu.appendChild(logoutBtn);

  btn.addEventListener('click', function (event) {
    event.stopPropagation();
    var isOpen = !menu.hidden;
    menu.hidden = isOpen;
    btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });

  document.addEventListener('click', function (event) {
    if (!menu.hidden && !wrap.contains(event.target)) {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !menu.hidden) {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  wrap.appendChild(btn);
  wrap.appendChild(menu);
  return wrap;
};

Scholarly.getNavConfigForSession = function (session) {
  var base = Scholarly.getBasePath();
  if (session && session.role === 'admin') {
    return {
      isAdmin: true,
      brandHref: base + 'pages/admin/admin-dashboard.html',
      links: [
        { label: 'Dashboard', href: base + 'pages/admin/admin-dashboard.html', match: 'admin-dashboard.html' },
        { label: 'Scholarships', href: base + 'pages/admin/admin-scholarships.html', match: 'admin-scholarships.html' },
        { label: 'Announcements', href: base + 'pages/admin/admin-announcements.html', match: 'admin-announcements.html' }
      ]
    };
  }
  if (session && session.role === 'student') {
    return {
      isAdmin: false,
      brandHref: base + 'index.html',
      links: [
        { label: 'Dashboard', href: base + 'pages/dashboard.html', match: 'dashboard.html' },
        { label: 'Matches', href: base + 'pages/matches.html', match: 'matches.html' },
        { label: 'Saved', href: base + 'pages/saved.html', match: 'saved.html' },
        { label: 'Applications', href: base + 'pages/applications.html', match: 'applications.html' },
        { label: 'Readiness', href: base + 'pages/readiness.html', match: 'readiness.html' }
      ]
    };
  }
  return {
    isAdmin: false,
    brandHref: base + 'index.html',
    links: [
      { label: 'Home', href: base + 'index.html', match: 'index.html' },
      { label: 'Explore', href: base + 'pages/explore.html', match: 'explore.html' },
      { label: 'How It Works', href: base + 'pages/how-it-works.html', match: 'how-it-works.html' },
      { label: 'About', href: base + 'pages/about.html', match: 'about.html' }
    ]
  };
};

Scholarly.isNavLinkActive = function (matchFile) {
  var path = window.location.pathname;
  if (matchFile === 'index.html') {
    return path.indexOf('/pages/') === -1;
  }
  return path.indexOf(matchFile) !== -1;
};

Scholarly.createBrandElement = function (brandHref, isAdmin) {
  var base = Scholarly.getBasePath();
  var brand = document.createElement('a');
  brand.className = 'brand-link';
  brand.href = brandHref;

  var logo = document.createElement('img');
  logo.src = base + 'assets/logos/scholarly-mark.svg';
  logo.alt = 'ScholarMatch logo';

  var name = document.createElement('span');
  name.textContent = 'ScholarMatch';

  brand.appendChild(logo);
  brand.appendChild(name);

  if (isAdmin) {
    var badge = document.createElement('span');
    badge.className = 'nav-role-badge';
    badge.textContent = 'Admin';
    brand.appendChild(badge);
  }
  return brand;
};

Scholarly.renderSessionNavbar = function () {
  var navBar = document.querySelector('.site-header .nav-bar');
  if (!navBar) {
    return;
  }

  var base = Scholarly.getBasePath();
  var session = Scholarly.getActiveSession();
  var config = Scholarly.getNavConfigForSession(session);

  navBar.innerHTML = '';
  navBar.appendChild(Scholarly.createBrandElement(config.brandHref, config.isAdmin));

  var nav = document.createElement('nav');
  nav.className = 'nav-links';
  nav.setAttribute('aria-label', 'Primary');

  var i;
  for (i = 0; i < config.links.length; i++) {
    var item = config.links[i];
    var link = document.createElement('a');
    link.href = item.href;
    link.className = 'nav-link' + (Scholarly.isNavLinkActive(item.match) ? ' active' : '');
    link.textContent = item.label;
    nav.appendChild(link);
  }
  navBar.appendChild(nav);

  var rightWrap = document.createElement('div');
  rightWrap.className = 'nav-right-controls';

  if (session === null) {
    var actions = document.createElement('div');
    actions.className = 'nav-actions';

    var loginLink = document.createElement('a');
    loginLink.href = base + 'pages/login.html';
    loginLink.className = 'nav-text-action';
    loginLink.textContent = 'Login';

    var joinLink = document.createElement('a');
    joinLink.href = base + 'pages/signup.html';
    joinLink.className = 'btn btn-primary btn-sm';
    joinLink.textContent = 'Join Now';

    actions.appendChild(loginLink);
    actions.appendChild(joinLink);
    rightWrap.appendChild(actions);
  } else {
    rightWrap.appendChild(Scholarly.createAvatarMenu(session));
    var bellMount = document.createElement('div');
    bellMount.className = 'nav-bell-mount';
    bellMount.id = 'nav-bell-mount';
    rightWrap.appendChild(bellMount);
  }

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.id = 'nav-toggle';
  toggle.setAttribute('aria-label', 'Open menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>';
  rightWrap.appendChild(toggle);

  navBar.appendChild(rightWrap);
  Scholarly.renderMobileDrawer(session, config);
};

Scholarly.renderMobileDrawer = function (session, config) {
  var drawer = document.getElementById('mobile-drawer');
  if (!drawer) {
    return;
  }
  var base = Scholarly.getBasePath();
  drawer.innerHTML = '';

  var panel = document.createElement('div');
  panel.className = 'mobile-drawer-panel';

  var head = document.createElement('div');
  head.className = 'mobile-drawer-head';
  head.appendChild(Scholarly.createBrandElement(config.brandHref, config.isAdmin));

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn-icon';
  closeBtn.id = 'drawer-close';
  closeBtn.setAttribute('aria-label', 'Close menu');
  closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>';
  head.appendChild(closeBtn);
  panel.appendChild(head);

  var navList = document.createElement('nav');
  navList.className = 'mobile-nav-list';
  navList.setAttribute('aria-label', 'Mobile navigation');
  var i;
  for (i = 0; i < config.links.length; i++) {
    var item = config.links[i];
    var a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    if (Scholarly.isNavLinkActive(item.match)) {
      a.className = 'active';
    }
    navList.appendChild(a);
  }
  if (session && session.role === 'student') {
    var profA = document.createElement('a');
    profA.href = base + 'pages/profile.html';
    profA.textContent = 'Profile';
    navList.appendChild(profA);

    var setA = document.createElement('a');
    setA.href = base + 'pages/settings.html';
    setA.textContent = 'Settings';
    navList.appendChild(setA);
  }
  panel.appendChild(navList);

  var actions = document.createElement('div');
  actions.className = 'mobile-drawer-actions';
  if (session === null) {
    var loginA = document.createElement('a');
    loginA.href = base + 'pages/login.html';
    loginA.className = 'btn btn-secondary';
    loginA.textContent = 'Login';

    var joinA = document.createElement('a');
    joinA.href = base + 'pages/signup.html';
    joinA.className = 'btn btn-primary';
    joinA.textContent = 'Join Now';

    actions.appendChild(loginA);
    actions.appendChild(joinA);
  } else {
    var outBtn = document.createElement('button');
    outBtn.type = 'button';
    outBtn.className = 'btn btn-danger-outline';
    outBtn.textContent = 'Logout';
    outBtn.addEventListener('click', function () {
      Scholarly.triggerLogout();
    });
    actions.appendChild(outBtn);
  }
  panel.appendChild(actions);
  drawer.appendChild(panel);
};

Scholarly.renderTopbarSessionControls = function () {
  var topbarRight = document.querySelector('.app-topbar .topbar-right');
  if (!topbarRight || document.getElementById('topbar-auth-controls')) {
    return;
  }

  var base = Scholarly.getBasePath();
  var session = Scholarly.getActiveSession();

  var holder = document.createElement('div');
  holder.className = 'nav-right-controls';
  holder.id = 'topbar-auth-controls';

  if (session === null) {
    topbarRight.innerHTML = '';
    var loginLink = document.createElement('a');
    loginLink.href = base + 'pages/login.html';
    loginLink.className = 'nav-text-action';
    loginLink.textContent = 'Login';

    var joinLink = document.createElement('a');
    joinLink.href = base + 'pages/signup.html';
    joinLink.className = 'btn btn-primary btn-sm';
    joinLink.textContent = 'Join Now';

    holder.appendChild(loginLink);
    holder.appendChild(joinLink);
    topbarRight.appendChild(holder);
    return;
  }

  holder.appendChild(Scholarly.createAvatarMenu(session));
  var bellMount = document.createElement('div');
  bellMount.className = 'nav-bell-mount';
  bellMount.id = 'nav-bell-mount';
  holder.appendChild(bellMount);
  topbarRight.appendChild(holder);
};

/* ---- Public Mobile Navigation ---- */
Scholarly.initPublicNav = function () {
  var toggle = document.getElementById('nav-toggle');
  var drawer = document.getElementById('mobile-drawer');
  var closeBtn = document.getElementById('drawer-close');
  if (!toggle || !drawer) return;

  var openDrawer = function () {
    drawer.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  };
  var closeDrawer = function () {
    drawer.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', function (e) {
    if (e.target === drawer) closeDrawer();
  });
};

/* ---- Shared Workspace Sidebar Renderer ---- */
Scholarly.renderWorkspaceSidebar = function (activePage) {
  var mount = document.getElementById('workspace-sidebar');
  if (!mount) return;

  var base = Scholarly.getBasePath();
  var session = Scholarly.getActiveSession();
  var profile = Scholarly.getProfile();
  var savedCount = Scholarly.getSavedIds().length;
  var compareCount = Scholarly.getCompareIds().length;
  var appsCount = Scholarly.getApplications().length;
  var notifs = Scholarly.getNotifications();
  var unreadCount = 0;
  for (var n = 0; n < notifs.length; n++) {
    if (!notifs[n].read) unreadCount++;
  }

  var groups = [];
  if (session === null) {
    groups = [
      {
        title: 'Explore',
        items: [
          { key: 'home', label: 'Home', href: base + 'index.html', icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' },
          { key: 'explore', label: 'Explore', href: base + 'pages/explore.html', icon: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>' },
          { key: 'how-it-works', label: 'How It Works', href: base + 'pages/how-it-works.html', icon: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>' },
          { key: 'about', label: 'About', href: base + 'pages/about.html', icon: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' }
        ]
      }
    ];
  } else if (session.role === 'admin') {
    groups = [
      {
        title: 'Admin Console',
        items: [
          { key: 'admin-dashboard', label: 'Dashboard', href: base + 'pages/admin/admin-dashboard.html', icon: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>' },
          { key: 'admin-scholarships', label: 'Scholarships', href: base + 'pages/admin/admin-scholarships.html', icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>' },
          { key: 'admin-announcements', label: 'Announcements', href: base + 'pages/admin/admin-announcements.html', icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
          { key: 'explore', label: 'Explore', href: base + 'pages/explore.html', icon: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>' }
        ]
      }
    ];
  } else {
    groups = [
      {
        title: 'Overview',
        items: [
          { key: 'dashboard', label: 'Dashboard', href: base + 'pages/dashboard.html', icon: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>' },
          { key: 'explore', label: 'Explore', href: base + 'pages/explore.html', icon: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>' },
          { key: 'matches', label: 'Matches', href: base + 'pages/matches.html', icon: '<path d="M12 2l2.9 6.2L22 9.2l-5 4.8 1.2 7L12 17.6 5.8 21 7 14 2 9.2l7.1-1z"/>' }
        ]
      },
      {
        title: 'Preparation',
        items: [
          { key: 'readiness', label: 'Readiness Center', href: base + 'pages/readiness.html', icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>' },
          { key: 'applications', label: 'Applications', href: base + 'pages/applications.html', countId: 'sb-count-apps', count: appsCount, icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
          { key: 'deadlines', label: 'Deadlines', href: base + 'pages/deadlines.html', icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>' }
        ]
      },
      {
        title: 'Shortlist & Tools',
        items: [
          { key: 'saved', label: 'Saved', href: base + 'pages/saved.html', countId: 'sb-count-saved', count: savedCount, icon: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>' },
          { key: 'compare', label: 'Compare', href: base + 'pages/compare.html', countId: 'sb-count-compare', count: compareCount, icon: '<path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>' },
          { key: 'why-you-match', label: 'Why You Match', href: base + 'pages/why-you-match.html', icon: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>' },
          { key: 'ai-assistant', label: 'AI Assistant', href: base + 'pages/ai-assistant.html', icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' }
        ]
      },
      {
        title: 'Account',
        items: [
          { key: 'profile', label: 'My Profile', href: base + 'pages/profile.html', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
          { key: 'notifications', label: 'Notifications', href: base + 'pages/notifications.html', countId: 'sb-count-notifs', count: unreadCount, icon: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
          { key: 'settings', label: 'Settings', href: base + 'pages/settings.html', icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' }
        ]
      }
    ];
  }

  var html = '';
  html += '<div class="sidebar-head">';
  html += '  <a href="' + base + 'index.html" class="brand-link"><img src="' + base + 'assets/logos/scholarly-mark.svg" alt="ScholarMatch logo"><span>ScholarMatch</span>';
  if (session && session.role === 'admin') {
    html += '<span class="nav-role-badge">Admin</span>';
  }
  html += '</a>';
  html += '  <button type="button" class="sidebar-close" id="sidebar-close-btn" aria-label="Close navigation"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg></button>';
  html += '</div>';
  html += '<div class="sidebar-scroll">';
  html += '  <a href="' + base + 'index.html" class="sidebar-home-link">';
  html += '    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';
  html += '    <span>Back to Home</span>';
  html += '  </a>';

  for (var g = 0; g < groups.length; g++) {
    var grp = groups[g];
    html += '<div class="sidebar-group">';
    html += '  <div class="sidebar-group-title">' + grp.title + '</div>';
    for (var i = 0; i < grp.items.length; i++) {
      var item = grp.items[i];
      var isActive = item.key === activePage ? ' active' : '';
      html += '  <a href="' + item.href + '" class="sidebar-link' + isActive + '">';
      html += '    <svg viewBox="0 0 24 24" aria-hidden="true">' + item.icon + '</svg>';
      html += '    <span>' + item.label + '</span>';
      if (item.countId) {
        var displayCount = item.count > 0 ? String(item.count) : '';
        html += '    <span class="sidebar-count" id="' + item.countId + '">' + displayCount + '</span>';
      }
      html += '  </a>';
    }
    html += '</div>';
  }

  html += '</div>';
  html += '<div class="sidebar-foot">';
  if (session === null) {
    html += '  <a href="' + base + 'pages/login.html" class="btn btn-primary btn-sm" style="width:100%;">Login / Join Now</a>';
  } else {
    var userTarget = session.role === 'admin' ? (base + 'pages/admin/admin-dashboard.html') : (base + 'pages/profile.html');
    html += '  <a href="' + userTarget + '" class="sidebar-user">';
    html += '    <span class="user-initials" id="sb-user-initials"></span>';
    html += '    <span class="user-meta">';
    html += '      <span class="user-meta-name" id="sb-user-name"></span>';
    html += '      <span class="user-meta-sub" id="sb-user-sub"></span>';
    html += '    </span>';
    html += '  </a>';
    html += '  <button type="button" class="sidebar-logout-btn" id="sb-logout-btn">Logout</button>';
  }
  html += '</div>';

  mount.innerHTML = html;

  if (session !== null) {
    var displayName = session.name || profile.fullName || 'Student';
    var initialsEl = document.getElementById('sb-user-initials');
    var nameEl = document.getElementById('sb-user-name');
    var subEl = document.getElementById('sb-user-sub');
    if (initialsEl) initialsEl.textContent = Scholarly.getInitials(displayName);
    if (nameEl) nameEl.textContent = displayName;
    if (subEl) {
      if (session.role === 'admin') {
        subEl.textContent = 'Admin account';
      } else {
        subEl.textContent = (profile.course || 'Complete profile') + (profile.year ? ' · ' + profile.year : '');
      }
    }
    var sbLogout = document.getElementById('sb-logout-btn');
    if (sbLogout) {
      sbLogout.addEventListener('click', function () {
        Scholarly.triggerLogout();
      });
    }
  }

  var backdrop = document.getElementById('sidebar-backdrop');
  var menuBtn = document.getElementById('sidebar-menu-btn');
  var closeBtn = document.getElementById('sidebar-close-btn');

  var closeSidebar = function () {
    mount.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  };
  var openSidebar = function () {
    mount.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
  };

  if (menuBtn) menuBtn.addEventListener('click', openSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (backdrop) backdrop.addEventListener('click', closeSidebar);
};

Scholarly.updateSidebarCounts = function () {
  var savedEl = document.getElementById('sb-count-saved');
  var compareEl = document.getElementById('sb-count-compare');
  var appsEl = document.getElementById('sb-count-apps');
  var notifsEl = document.getElementById('sb-count-notifs');

  if (savedEl) {
    var sc = Scholarly.getSavedIds().length;
    savedEl.textContent = sc > 0 ? String(sc) : '';
  }
  if (compareEl) {
    var cc = Scholarly.getCompareIds().length;
    compareEl.textContent = cc > 0 ? String(cc) : '';
  }
  if (appsEl) {
    var ac = Scholarly.getApplications().length;
    appsEl.textContent = ac > 0 ? String(ac) : '';
  }
  if (notifsEl) {
    var unread = 0;
    if (typeof getUnreadCountForAudience === 'function') {
      unread = getUnreadCountForAudience('student');
    } else {
      var list = Scholarly.getNotifications();
      for (var i = 0; i < list.length; i++) {
        if (!list[i].read) unread++;
      }
    }
    notifsEl.textContent = unread > 0 ? String(unread) : '';
  }
};

/* ---- Lightweight Scroll Reveal (Basic DOM + IntersectionObserver) ---- */
Scholarly.initScrollReveal = function () {
  var items = document.querySelectorAll('.reveal');
  if (items.length === 0) return;

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-visible');
          observer.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12 });

    for (var j = 0; j < items.length; j++) {
      observer.observe(items[j]);
    }
  } else {
    for (var k = 0; k < items.length; k++) {
      items[k].classList.add('is-visible');
    }
  }
};

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderSessionNavbar();
  Scholarly.renderTopbarSessionControls();
  Scholarly.initPublicNav();
  Scholarly.initScrollReveal();
});
