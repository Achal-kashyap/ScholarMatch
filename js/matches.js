/* ==========================================================================
   Scholarly — Matching Results Script (matches.js)
   ========================================================================== */

var matchItems = [];
var activeStatusFilter = 'all';
var activeProfile = null;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('matches');
  activeProfile = Scholarly.getProfile();
  updateCompareTopCount();

  var line = document.getElementById('matches-profile-line');
  if (line && activeProfile.fullName) {
    line.textContent =
      'Showing rule-based evaluation for ' +
      activeProfile.fullName +
      ' (' +
      (activeProfile.course || 'Course unset') +
      ' · ' +
      (activeProfile.state || 'State unset') +
      ' · ' +
      (activeProfile.income !== '' ? Scholarly.formatCurrency(Number(activeProfile.income)) : 'Income unset') +
      ').';
  }

  Scholarly.loadAppData(function (data) {
    var mCnt = 0;
    var vCnt = 0;
    var fCnt = 0;
    matchItems = [];

    for (var i = 0; i < data.scholarships.length; i++) {
      var sch = data.scholarships[i];
      var ev = Scholarly.evaluateScholarship(sch, activeProfile);
      matchItems.push({ sch: sch, ev: ev });
      if (ev.overallKey === 'match') mCnt++;
      else if (ev.overallKey === 'verify') vCnt++;
      else fCnt++;
    }

    document.getElementById('ms-match').textContent = String(mCnt);
    document.getElementById('ms-verify').textContent = String(vCnt);
    document.getElementById('ms-fail').textContent = String(fCnt);

    renderMatches();
  });

  var filterButtons = document.querySelectorAll('.segmented button');
  for (var b = 0; b < filterButtons.length; b++) {
    filterButtons[b].addEventListener('click', function () {
      for (var k = 0; k < filterButtons.length; k++) {
        filterButtons[k].classList.remove('active');
      }
      this.classList.add('active');
      activeStatusFilter = this.getAttribute('data-status');
      renderMatches();
    });
  }

  document.getElementById('mt-search').addEventListener('input', renderMatches);
  document.getElementById('mt-sort').addEventListener('change', renderMatches);
});

function updateCompareTopCount() {
  var el = document.getElementById('topbar-compare-cnt');
  if (el) el.textContent = String(Scholarly.getCompareIds().length);
}

function statusOrder(key) {
  if (key === 'match') return 1;
  if (key === 'verify') return 2;
  return 3;
}

function renderMatches() {
  var grid = document.getElementById('matches-grid');
  var emptyEl = document.getElementById('matches-empty');
  var q = document.getElementById('mt-search').value.trim().toLowerCase();
  var sortMode = document.getElementById('mt-sort').value;

  var list = [];
  for (var i = 0; i < matchItems.length; i++) {
    var entry = matchItems[i];
    if (activeStatusFilter !== 'all' && entry.ev.overallKey !== activeStatusFilter) continue;
    if (q) {
      var text = (entry.sch.name + ' ' + entry.sch.provider).toLowerCase();
      if (text.indexOf(q) === -1) continue;
    }
    list.push(entry);
  }

  list.sort(function (a, b) {
    if (sortMode === 'amount') {
      return b.sch.amount - a.sch.amount;
    }
    if (sortMode === 'deadline') {
      var da = Scholarly.getDaysRemaining(a.sch.deadline);
      var db = Scholarly.getDaysRemaining(b.sch.deadline);
      if (da < 0 && db >= 0) return 1;
      if (db < 0 && da >= 0) return -1;
      return da - db;
    }
    var oa = statusOrder(a.ev.overallKey);
    var ob = statusOrder(b.ev.overallKey);
    if (oa !== ob) return oa - ob;
    return b.sch.amount - a.sch.amount;
  });

  grid.innerHTML = '';
  if (list.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (var j = 0; j < list.length; j++) {
    var card = Scholarly.createScholarshipCard(list[j].sch, activeProfile, {
      showCompare: true,
      onCompareChange: updateCompareTopCount
    });
    grid.appendChild(card);
  }
}
