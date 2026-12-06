var exploreDataset = [];
var studentProfile = null;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('explore');
  studentProfile = Scholarly.getProfile();

  Scholarly.loadAppData(function (data) {
    exploreDataset = data.scholarships;
    renderExploreResults();
  });
// by abhishek
  var controls = ['ex-search', 'ex-type', 'ex-course', 'ex-state', 'ex-deadline'];
  for (var i = 0; i < controls.length; i++) {
    var el = document.getElementById(controls[i]);
    if (el) {
      el.addEventListener('input', renderExploreResults);
      el.addEventListener('change', renderExploreResults);
    }
  }

  var resetBtn = document.getElementById('ex-reset');
  var emptyReset = document.getElementById('ex-empty-reset');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
  if (emptyReset) emptyReset.addEventListener('click', resetFilters);
});

function resetFilters() {
  document.getElementById('ex-search').value = '';
  document.getElementById('ex-type').value = 'all';
  document.getElementById('ex-course').value = 'all';
  document.getElementById('ex-state').value = 'all';
  document.getElementById('ex-deadline').value = 'all';
  renderExploreResults();
}

function renderExploreResults() {
  var grid = document.getElementById('explore-grid');
  var emptyEl = document.getElementById('explore-empty');
  var countEl = document.getElementById('explore-count');
  if (!grid) return;

  var q = document.getElementById('ex-search').value.trim().toLowerCase();
  var typeVal = document.getElementById('ex-type').value;
  var courseVal = document.getElementById('ex-course').value;
  var stateVal = document.getElementById('ex-state').value;
  var deadVal = document.getElementById('ex-deadline').value;

  var filtered = [];
  for (var i = 0; i < exploreDataset.length; i++) {
    var sch = exploreDataset[i];
    if (q) {
      var hay = (sch.name + ' ' + sch.provider + ' ' + sch.type).toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    if (typeVal !== 'all' && sch.type !== typeVal) continue;
    if (courseVal !== 'all' && !Scholarly.arrayIncludes(sch.eligibility.courses, courseVal)) continue;

    if (stateVal === 'National') {
      if (sch.eligibility.states[0] !== 'All') continue;
    } else if (stateVal !== 'all') {
      if (!Scholarly.arrayIncludes(sch.eligibility.states, stateVal)) continue;
    }

    var days = Scholarly.getDaysRemaining(sch.deadline);
    if (deadVal === 'open' && days < 0) continue;
    if (deadVal === '30' && (days < 0 || days > 30)) continue;
    if (deadVal === '60' && (days < 0 || days > 60)) continue;
    if (deadVal === 'closed' && days >= 0) continue;

    filtered.push(sch);
  }

  grid.innerHTML = '';
  if (countEl) {
    countEl.textContent = filtered.length + (filtered.length === 1 ? ' opportunity' : ' opportunities');
  }

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;
// by abhishek

  for (var j = 0; j < filtered.length; j++) {
    grid.appendChild(Scholarly.createScholarshipCard(filtered[j], studentProfile, { showCompare: false }));
  }
}
