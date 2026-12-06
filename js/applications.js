/* ==========================================================================
   ScholarMatch — Student Application Tracker (applications.js)
   Read-only status view. Students CANNOT edit statuses or admin remarks.
   ========================================================================== */

var STATUS_LIST = [
  'Submitted',
  'Under Review',
  'Documents Verification',
  'Approved',
  'Rejected',
  'Additional Information Required'
];
var trackerCatalog = [];
var trackerApps = [];
var trackerFilter = 'all';

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('applications');

  Scholarly.loadAppData(function (data) {
    trackerCatalog = data.scholarships || [];
    fetchApplications();
  });

  var tabs = document.querySelectorAll('#app-filter-tabs button');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove('active');
      this.classList.add('active');
      trackerFilter = this.getAttribute('data-st');
      renderTracker();
    });
  }

  document.getElementById('app-add-btn').addEventListener('click', submitApplication);
});

function getAuthHeaders() {
  var session = typeof getSession === 'function' ? getSession() : null;
  var headers = { 'Content-Type': 'application/json' };
  if (session && session.token) {
    headers['Authorization'] = 'Bearer ' + session.token;
  }
  return headers;
}

async function fetchApplications() {
  try {
    var res = await fetch('/api/applications', {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      var data = await res.json();
      trackerApps = data.applications || [];
    } else {
      trackerApps = [];
    }
  } catch {
    trackerApps = [];
  }
  populateAddDropdown();
  renderTracker();
}

async function submitApplication() {
  var sel = document.getElementById('app-add-select');
  if (!sel || !sel.value) return;

  var sch = Scholarly.findScholarshipById(trackerCatalog, sel.value);
  if (!sch) return;

  try {
    var res = await fetch('/api/applications', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        scholarshipId: sch.id,
        scholarshipName: sch.name.replace(' (Sample)', '')
      })
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      Scholarly.showToast(data.error || 'Could not submit application.');
      return;
    }
    Scholarly.showToast('Application submitted.');
    await fetchApplications();
  } catch {
    Scholarly.showToast('Network error submitting application.');
  }
}

function populateAddDropdown() {
  var sel = document.getElementById('app-add-select');
  if (!sel) return;
  var trackedMap = {};
  for (var a = 0; a < trackerApps.length; a++) {
    trackedMap[trackerApps[a].scholarshipId] = true;
  }

  sel.innerHTML = '';
  var def = document.createElement('option');
  def.value = '';
  def.textContent = 'Select scholarship to apply…';
  sel.appendChild(def);

  for (var i = 0; i < trackerCatalog.length; i++) {
    if (trackedMap[trackerCatalog[i].id]) continue;
    var opt = document.createElement('option');
    opt.value = trackerCatalog[i].id;
    opt.textContent = trackerCatalog[i].name.replace(' (Sample)', '');
    sel.appendChild(opt);
  }
}

function statusClass(st) {
  if (st === 'Approved') return 'is-approved';
  if (st === 'Rejected') return 'is-rejected';
  if (st === 'Additional Information Required') return 'is-action';
  if (st === 'Documents Verification') return 'is-verify';
  if (st === 'Under Review') return 'is-review';
  return 'is-submitted';
}

function formatDateTime(iso) {
  if (!iso) return '—';
  var d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderTracker() {
  var countsMount = document.getElementById('app-counts-strip');
  var listMount = document.getElementById('app-cards-list');
  var empty = document.getElementById('app-empty');

  var countMap = {};
  for (var s = 0; s < STATUS_LIST.length; s++) countMap[STATUS_LIST[s]] = 0;
  for (var i = 0; i < trackerApps.length; i++) {
    if (countMap[trackerApps[i].status] !== undefined) countMap[trackerApps[i].status]++;
  }

  countsMount.innerHTML = '';
  for (var k = 0; k < STATUS_LIST.length; k++) {
    var st = STATUS_LIST[k];
    var box = document.createElement('div');
    box.className = 'ac-box';
    var sp = document.createElement('span');
    sp.textContent = st;
    var num = document.createElement('strong');
    num.className = 'num';
    num.textContent = String(countMap[st]);
    box.appendChild(sp);
    box.appendChild(num);
    countsMount.appendChild(box);
  }

  var filtered = trackerApps.filter(function (a) {
    return trackerFilter === 'all' || a.status === trackerFilter;
  });

  listMount.innerHTML = '';
  if (filtered.length === 0) {
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  for (var idx = 0; idx < filtered.length; idx++) {
    var app = filtered[idx];
    var card = document.createElement('article');
    card.className = 'surface app-ro-card';

    var header = document.createElement('div');
    header.className = 'app-ro-head';

    var titleWrap = document.createElement('div');
    var title = document.createElement('h3');
    title.className = 'app-ro-title';
    title.textContent = app.scholarshipName;
    var meta = document.createElement('p');
    meta.className = 'app-ro-meta';
    meta.textContent = 'Submitted: ' + formatDateTime(app.submittedAt) + ' · Last updated: ' + formatDateTime(app.updatedAt);
    titleWrap.appendChild(title);
    titleWrap.appendChild(meta);

    var badge = document.createElement('span');
    badge.className = 'app-status-pill ' + statusClass(app.status);
    badge.textContent = app.status;

    header.appendChild(titleWrap);
    header.appendChild(badge);
    card.appendChild(header);

    if (app.adminRemarks) {
      var rem = document.createElement('div');
      rem.className = 'app-ro-remarks';
      rem.innerHTML = '<strong>Admin Remarks:</strong> ' + app.adminRemarks.replace(/</g, '&lt;');
      card.appendChild(rem);
    }

    if (Array.isArray(app.history) && app.history.length > 0) {
      var tl = document.createElement('div');
      tl.className = 'app-timeline';
      var tlTitle = document.createElement('div');
      tlTitle.className = 'app-tl-title';
      tlTitle.textContent = 'Application Progress Timeline';
      tl.appendChild(tlTitle);

      for (var h = 0; h < app.history.length; h++) {
        var item = app.history[h];
        var step = document.createElement('div');
        step.className = 'app-tl-step';
        step.innerHTML =
          '<span class="app-tl-dot"></span>' +
          '<div class="app-tl-body">' +
            '<div class="app-tl-row"><strong>' + item.status.replace(/</g, '&lt;') + '</strong><span>' + formatDateTime(item.timestamp) + '</span></div>' +
            (item.remarks ? '<p>' + item.remarks.replace(/</g, '&lt;') + '</p>' : '') +
          '</div>';
        tl.appendChild(step);
      }
      card.appendChild(tl);
    }

    listMount.appendChild(card);
  }
}
