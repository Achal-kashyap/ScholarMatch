/* ==========================================================================
   Scholarly — Application Tracker Script (applications.js)
   ========================================================================== */

var STATUS_LIST = ['Preparing', 'Ready to Apply', 'Submitted', 'Under Verification', 'Approved', 'Rejected'];
var trackerCatalog = [];
var trackerFilter = 'all';

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('applications');

  Scholarly.loadAppData(function (data) {
    trackerCatalog = data.scholarships;
    populateAddDropdown();
    renderTracker();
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

  document.getElementById('app-add-btn').addEventListener('click', function () {
    var sel = document.getElementById('app-add-select');
    if (!sel.value) return;
    var apps = Scholarly.getApplications();
    for (var i = 0; i < apps.length; i++) {
      if (apps[i].scholarshipId === sel.value) {
        Scholarly.showToast('Already tracked.');
        return;
      }
    }
    apps.unshift({
      scholarshipId: sel.value,
      status: 'Preparing',
      updatedAt: new Date().toISOString().slice(0, 10),
      note: ''
    });
    Scholarly.saveApplications(apps);
    populateAddDropdown();
    renderTracker();
    Scholarly.showToast('Added to application tracker.');
  });
});

function populateAddDropdown() {
  var sel = document.getElementById('app-add-select');
  var apps = Scholarly.getApplications();
  var trackedMap = {};
  for (var a = 0; a < apps.length; a++) {
    trackedMap[apps[a].scholarshipId] = true;
  }

  sel.innerHTML = '';
  var def = document.createElement('option');
  def.value = '';
  def.textContent = 'Add scholarship to tracker…';
  sel.appendChild(def);

  for (var i = 0; i < trackerCatalog.length; i++) {
    if (trackedMap[trackerCatalog[i].id]) continue;
    var opt = document.createElement('option');
    opt.value = trackerCatalog[i].id;
    opt.textContent = trackerCatalog[i].name.replace(' (Sample)', '');
    sel.appendChild(opt);
  }
}

function renderTracker() {
  var apps = Scholarly.getApplications();
  var countsMount = document.getElementById('app-counts-strip');
  var card = document.getElementById('app-table-card');
  var empty = document.getElementById('app-empty');
  var tbody = document.getElementById('app-table-body');

  // Counts
  var countMap = {};
  for (var s = 0; s < STATUS_LIST.length; s++) countMap[STATUS_LIST[s]] = 0;
  for (var i = 0; i < apps.length; i++) {
    if (countMap[apps[i].status] !== undefined) countMap[apps[i].status]++;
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
    if (st === 'Approved') num.style.color = 'var(--success-text)';
    else if (st === 'Rejected') num.style.color = 'var(--error-text)';
    else if (st === 'Under Verification') num.style.color = 'var(--warning-text)';
    box.appendChild(sp);
    box.appendChild(num);
    countsMount.appendChild(box);
  }

  var visible = [];
  for (var v = 0; v < apps.length; v++) {
    if (trackerFilter === 'all' || apps[v].status === trackerFilter) {
      visible.push(apps[v]);
    }
  }

  if (visible.length === 0) {
    card.hidden = true;
    empty.hidden = false;
    return;
  }

  card.hidden = false;
  empty.hidden = true;
  tbody.innerHTML = '';

  for (var r = 0; r < visible.length; r++) {
    var appItem = visible[r];
    var sch = Scholarly.findScholarshipById(trackerCatalog, appItem.scholarshipId);
    if (!sch) continue;

    var tr = document.createElement('tr');

    var tdName = document.createElement('td');
    var link = document.createElement('a');
    link.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    link.className = 'at-title';
    link.textContent = sch.name.replace(' (Sample)', '');
    var sub = document.createElement('span');
    sub.className = 'at-sub';
    sub.textContent = sch.type + ' · ' + sch.amountLabel;
    tdName.appendChild(link);
    tdName.appendChild(sub);

    var tdDead = document.createElement('td');
    tdDead.className = 'num';
    tdDead.textContent = Scholarly.formatDate(sch.deadline);

    var tdStatus = document.createElement('td');
    var stSel = document.createElement('select');
    stSel.className = 'select at-status-select';
    stSel.setAttribute('aria-label', 'Application status for ' + sch.name);
    for (var o = 0; o < STATUS_LIST.length; o++) {
      var opt = document.createElement('option');
      opt.value = STATUS_LIST[o];
      opt.textContent = STATUS_LIST[o];
      if (STATUS_LIST[o] === appItem.status) opt.selected = true;
      stSel.appendChild(opt);
    }
    (function (schId) {
      stSel.addEventListener('change', function () {
        var list = Scholarly.getApplications();
        for (var idx = 0; idx < list.length; idx++) {
          if (list[idx].scholarshipId === schId) {
            list[idx].status = this.value;
            list[idx].updatedAt = new Date().toISOString().slice(0, 10);
            break;
          }
        }
        Scholarly.saveApplications(list);
        renderTracker();
        Scholarly.showToast('Updated status to ' + this.value + '.');
      });
    })(appItem.scholarshipId);
    tdStatus.appendChild(stSel);

    var tdNote = document.createElement('td');
    var noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'input at-note-input';
    noteInput.placeholder = 'Add personal reminder…';
    noteInput.value = appItem.note || '';
    (function (schId) {
      noteInput.addEventListener('change', function () {
        var list = Scholarly.getApplications();
        for (var idx = 0; idx < list.length; idx++) {
          if (list[idx].scholarshipId === schId) {
            list[idx].note = this.value.trim();
            list[idx].updatedAt = new Date().toISOString().slice(0, 10);
            break;
          }
        }
        Scholarly.saveApplications(list);
        Scholarly.showToast('Note saved locally.');
      });
    })(appItem.scholarshipId);
    tdNote.appendChild(noteInput);

    var tdUpd = document.createElement('td');
    tdUpd.className = 'num';
    tdUpd.style.color = 'var(--text-muted)';
    tdUpd.style.whiteSpace = 'nowrap';
    tdUpd.textContent = Scholarly.formatDate(appItem.updatedAt);

    var tdRm = document.createElement('td');
    var rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.className = 'at-remove';
    rmBtn.textContent = 'Remove';
    (function (schId) {
      rmBtn.addEventListener('click', function () {
        var list = Scholarly.getApplications();
        var next = [];
        for (var idx = 0; idx < list.length; idx++) {
          if (list[idx].scholarshipId !== schId) next.push(list[idx]);
        }
        Scholarly.saveApplications(next);
        populateAddDropdown();
        renderTracker();
        Scholarly.showToast('Removed from tracker.');
      });
    })(appItem.scholarshipId);
    tdRm.appendChild(rmBtn);

    tr.appendChild(tdName);
    tr.appendChild(tdDead);
    tr.appendChild(tdStatus);
    tr.appendChild(tdNote);
    tr.appendChild(tdUpd);
    tr.appendChild(tdRm);
    tbody.appendChild(tr);
  }
}
