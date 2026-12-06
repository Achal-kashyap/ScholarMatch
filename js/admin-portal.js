/* ==========================================================================
   ScholarMatch — Admin Portal Script (admin-portal.js)
   ========================================================================== */

var admApps = [];
var admStudents = [];

document.addEventListener('DOMContentLoaded', function () {
  var session = typeof getSession === 'function' ? getSession() : null;
  if (!session || session.role !== 'admin' || !session.token) {
    window.location.replace('/pages/admin/admin-login.html');
    return;
  }

  var nameEl = document.getElementById('admin-user-name');
  if (nameEl) nameEl.textContent = session.name || 'Admin';

  document.getElementById('admin-logout-btn').addEventListener('click', function () {
    if (typeof logout === 'function') logout();
    window.location.replace('/pages/admin/admin-login.html');
  });

  var tabs = document.querySelectorAll('.admin-tab');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove('active');
      this.classList.add('active');
      var target = this.getAttribute('data-tab');
      document.getElementById('tab-overview').hidden = target !== 'overview';
      document.getElementById('tab-applications').hidden = target !== 'applications';
      document.getElementById('tab-students').hidden = target !== 'students';
    });
  }

  document.getElementById('adm-app-search').addEventListener('input', renderApplicationsTable);
  document.getElementById('adm-app-status-filter').addEventListener('change', renderApplicationsTable);
  document.getElementById('adm-app-date-filter').addEventListener('change', renderApplicationsTable);
  document.getElementById('adm-stu-search').addEventListener('input', renderStudentsTable);
  document.getElementById('adm-modal-close').addEventListener('click', closeModal);

  loadAllAdminData();
});

function admHeaders() {
  var session = getSession();
  return {
    'Content-Type': 'application/json',
    Authorization: 'Bearer ' + (session ? session.token : '')
  };
}

async function loadAllAdminData() {
  await Promise.all([loadStats(), loadApplications(), loadStudents()]);
}

async function loadStats() {
  var res = await fetch('/api/admin?resource=stats', { headers: admHeaders() });
  if (!res.ok) return;
  var data = await res.json();
  var s = data.stats || {};
  var grid = document.getElementById('admin-stats-grid');
  var cards = [
    { label: 'Registered Students', val: s.totalStudents || 0 },
    { label: 'Total Applications', val: s.totalApplications || 0 },
    { label: 'Submitted', val: s.submitted || 0 },
    { label: 'Under Review', val: s.underReview || 0 },
    { label: 'Documents Verification', val: s.documentsVerification || 0 },
    { label: 'Approved', val: s.approved || 0 },
    { label: 'Rejected', val: s.rejected || 0 },
    { label: 'Additional Info Required', val: s.additionalInfo || 0 }
  ];
  grid.innerHTML = cards
    .map(function (c) {
      return '<div class="surface adm-stat-card"><span>' + c.label + '</span><strong>' + c.val + '</strong></div>';
    })
    .join('');
}

async function loadApplications() {
  var res = await fetch('/api/applications', { headers: admHeaders() });
  if (!res.ok) return;
  var data = await res.json();
  admApps = data.applications || [];
  renderApplicationsTable();
}

async function loadStudents() {
  var res = await fetch('/api/admin?resource=students', { headers: admHeaders() });
  if (!res.ok) return;
  var data = await res.json();
  admStudents = data.students || [];
  renderStudentsTable();
}

function fmtDate(iso) {
  if (!iso) return '—';
  var d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderApplicationsTable() {
  var q = document.getElementById('adm-app-search').value.trim().toLowerCase();
  var st = document.getElementById('adm-app-status-filter').value;
  var dt = document.getElementById('adm-app-date-filter').value;
  var tbody = document.getElementById('adm-apps-tbody');

  var filtered = admApps.filter(function (a) {
    if (st !== 'all' && a.status !== st) return false;
    if (dt && (!a.submittedAt || a.submittedAt.slice(0, 10) !== dt)) return false;
    if (q) {
      var hay = ((a.studentName || '') + ' ' + (a.scholarshipName || '')).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No matching applications found.</td></tr>';
    return;
  }

  for (var i = 0; i < filtered.length; i++) {
    var app = filtered[i];
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><strong>' + escapeHtml(app.studentName) + '</strong><br><small>' + escapeHtml(app.studentEmail) + '</small></td>' +
      '<td>' + escapeHtml(app.scholarshipName) + '</td>' +
      '<td>' + fmtDate(app.submittedAt) + '</td>' +
      '<td><strong>' + escapeHtml(app.status) + '</strong></td>' +
      '<td>' + fmtDate(app.updatedAt) + '</td>' +
      '<td><button type="button" class="btn btn-secondary btn-sm" data-app-id="' + escapeHtml(app.id) + '">Manage</button></td>';
    tbody.appendChild(tr);
  }

  var btns = tbody.querySelectorAll('button[data-app-id]');
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener('click', function () {
      openAppModal(this.getAttribute('data-app-id'));
    });
  }
}

function renderStudentsTable() {
  var q = document.getElementById('adm-stu-search').value.trim().toLowerCase();
  var tbody = document.getElementById('adm-students-tbody');

  var filtered = admStudents.filter(function (s) {
    if (!q) return true;
    var p = s.profile || {};
    var hay = (s.name + ' ' + s.email + ' ' + (p.course || '') + ' ' + (p.state || '')).toLowerCase();
    return hay.indexOf(q) !== -1;
  });

  tbody.innerHTML = '';
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No registered students found.</td></tr>';
    return;
  }

  for (var i = 0; i < filtered.length; i++) {
    var s = filtered[i];
    var p = s.profile || {};
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><strong>' + escapeHtml(s.name) + '</strong></td>' +
      '<td>' + escapeHtml(s.email) + '</td>' +
      '<td>' + escapeHtml((p.course || '—') + ' · ' + (p.state || '—')) + '</td>' +
      '<td>' + (s.applications ? s.applications.length : 0) + '</td>' +
      '<td><button type="button" class="btn btn-secondary btn-sm" data-stu-id="' + escapeHtml(s.id) + '">View</button></td>';
    tbody.appendChild(tr);
  }

  var btns = tbody.querySelectorAll('button[data-stu-id]');
  for (var b = 0; b < btns.length; b++) {
    btns[b].addEventListener('click', function () {
      openStudentModal(this.getAttribute('data-stu-id'));
    });
  }
}

function openAppModal(appId) {
  var app = admApps.find(function (a) { return a.id === appId; });
  if (!app) return;

  var modal = document.getElementById('adm-app-modal');
  var body = document.getElementById('adm-modal-body');
  document.getElementById('adm-modal-title').textContent = app.scholarshipName;

  var statuses = [
    'Submitted',
    'Under Review',
    'Documents Verification',
    'Approved',
    'Rejected',
    'Additional Information Required'
  ];

  var optionsHtml = statuses
    .map(function (st) {
      return '<option value="' + st + '"' + (st === app.status ? ' selected' : '') + '>' + st + '</option>';
    })
    .join('');

  var historyHtml = (app.history || [])
    .map(function (h) {
      return '<li><strong>' + escapeHtml(h.status) + '</strong> (' + fmtDate(h.timestamp) + ' by ' + escapeHtml(h.updatedBy || 'System') + ')' + (h.remarks ? ' — ' + escapeHtml(h.remarks) : '') + '</li>';
    })
    .join('');

  body.innerHTML =
    '<div><strong>Student:</strong> ' + escapeHtml(app.studentName) + ' (' + escapeHtml(app.studentEmail) + ')</div>' +
    '<div class="field"><label for="adm-upd-status">Update Status</label><select id="adm-upd-status" class="select">' + optionsHtml + '</select></div>' +
    '<div class="field"><label for="adm-upd-remarks">Admin Remarks</label><textarea id="adm-upd-remarks" class="input" rows="3">' + escapeHtml(app.adminRemarks || '') + '</textarea></div>' +
    '<button type="button" class="btn btn-primary" id="adm-save-status-btn">Save Status Update</button>' +
    '<div><strong>Status History</strong><ul>' + historyHtml + '</ul></div>';

  modal.hidden = false;

  document.getElementById('adm-save-status-btn').addEventListener('click', async function () {
    var newStatus = document.getElementById('adm-upd-status').value;
    var remarks = document.getElementById('adm-upd-remarks').value;
    var res = await fetch('/api/applications', {
      method: 'PATCH',
      headers: admHeaders(),
      body: JSON.stringify({ id: app.id, status: newStatus, adminRemarks: remarks })
    });
    if (res.ok) {
      closeModal();
      await loadAllAdminData();
    }
  });
}

function openStudentModal(stuId) {
  var stu = admStudents.find(function (s) { return s.id === stuId; });
  if (!stu) return;

  var modal = document.getElementById('adm-app-modal');
  var body = document.getElementById('adm-modal-body');
  document.getElementById('adm-modal-title').textContent = stu.name;
  var p = stu.profile || {};
  var appsHtml = (stu.applications || [])
    .map(function (a) {
      return '<li>' + escapeHtml(a.scholarshipName) + ' — <strong>' + escapeHtml(a.status) + '</strong></li>';
    })
    .join('');

  body.innerHTML =
    '<div><strong>Email:</strong> ' + escapeHtml(stu.email) + '</div>' +
    '<div><strong>Course:</strong> ' + escapeHtml(p.course || '—') + ' · <strong>Year:</strong> ' + escapeHtml(p.year || '—') + '</div>' +
    '<div><strong>State:</strong> ' + escapeHtml(p.state || '—') + ' · <strong>Marks:</strong> ' + escapeHtml(p.marks || '—') + '%</div>' +
    '<div><strong>Applications</strong><ul>' + (appsHtml || '<li>None</li>') + '</ul></div>';

  modal.hidden = false;
}

function closeModal() {
  document.getElementById('adm-app-modal').hidden = true;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
