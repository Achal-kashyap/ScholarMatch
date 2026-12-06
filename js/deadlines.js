/* ==========================================================================
   Scholarly — Deadline Calendar Script (deadlines.js)
   ========================================================================== */

var dlScholarships = [];
var viewYear = 2026;
var viewMonth = 11; // December (0-indexed)
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('deadlines');

  var now = new Date();
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();

  loadReminderForm();

  Scholarly.loadAppData(function (data) {
    dlScholarships = data.scholarships;
    renderCalendar();
    renderDeadlineLists();
  });

  document.getElementById('cal-prev').addEventListener('click', function () {
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    renderCalendar();
  });

  document.getElementById('cal-next').addEventListener('click', function () {
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    renderCalendar();
  });

  document.getElementById('rem-save-btn').addEventListener('click', function () {
    var prefs = {
      daysBefore: parseInt(document.getElementById('rem-days').value, 10),
      browserBanner: document.getElementById('rem-banner').checked,
      weeklySummary: document.getElementById('rem-weekly').checked,
      readinessAlerts: document.getElementById('rem-ready').checked
    };
    Scholarly.saveReminders(prefs);
    renderCalendar();
    renderDeadlineLists();
    Scholarly.showToast('Reminder preferences saved locally.');
  });
});

function loadReminderForm() {
  var prefs = Scholarly.getReminders();
  document.getElementById('rem-days').value = String(prefs.daysBefore || 14);
  document.getElementById('rem-banner').checked = !!prefs.browserBanner;
  document.getElementById('rem-weekly').checked = !!prefs.weeklySummary;
  document.getElementById('rem-ready').checked = !!prefs.readinessAlerts;
}

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function renderCalendar() {
  var label = document.getElementById('cal-month-label');
  var grid = document.getElementById('cal-days');
  var prefs = Scholarly.getReminders();
  var alertWindow = prefs.daysBefore || 14;

  label.textContent = MONTHS[viewMonth] + ' ' + viewYear;
  grid.innerHTML = '';

  var firstDay = new Date(viewYear, viewMonth, 1).getDay();
  var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  var today = new Date();
  var todayKey = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());

  var monthEvents = {};
  var allMonthItems = [];
  var prefix = viewYear + '-' + pad2(viewMonth + 1) + '-';

  for (var i = 0; i < dlScholarships.length; i++) {
    var sch = dlScholarships[i];
    if (sch.deadline.indexOf(prefix) === 0) {
      if (!monthEvents[sch.deadline]) monthEvents[sch.deadline] = [];
      monthEvents[sch.deadline].push(sch);
      allMonthItems.push(sch);
    }
  }

  for (var e = 0; e < firstDay; e++) {
    var empty = document.createElement('div');
    empty.className = 'cal-cell is-empty';
    grid.appendChild(empty);
  }

  for (var day = 1; day <= daysInMonth; day++) {
    var dateKey = viewYear + '-' + pad2(viewMonth + 1) + '-' + pad2(day);
    var cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'cal-cell';
    cell.textContent = String(day);

    if (dateKey === todayKey) cell.classList.add('is-today');

    if (monthEvents[dateKey]) {
      cell.classList.add('has-deadline');
      var daysRem = Scholarly.getDaysRemaining(dateKey);
      if (daysRem < 0) cell.classList.add('is-expired');
      else if (prefs.browserBanner && daysRem <= alertWindow) cell.classList.add('is-urgent');

      (function (dk, btnEl) {
        btnEl.addEventListener('click', function () {
          var prev = grid.querySelectorAll('.is-selected');
          for (var p = 0; p < prev.length; p++) prev[p].classList.remove('is-selected');
          btnEl.classList.add('is-selected');
          showSelectedEvents('Deadlines on ' + Scholarly.formatDate(dk), monthEvents[dk]);
        });
      })(dateKey, cell);
    }

    grid.appendChild(cell);
  }

  allMonthItems.sort(function (a, b) {
    return a.deadline.localeCompare(b.deadline);
  });
  showSelectedEvents('Deadlines in ' + MONTHS[viewMonth] + ' ' + viewYear, allMonthItems);
}

function showSelectedEvents(title, items) {
  var titleEl = document.getElementById('cal-sel-title');
  var listEl = document.getElementById('cal-sel-list');
  titleEl.textContent = title;
  listEl.innerHTML = '';

  if (!items || items.length === 0) {
    var p = document.createElement('p');
    p.style.fontSize = '0.825rem';
    p.style.color = 'var(--text-muted)';
    p.textContent = 'No sample scholarship deadlines scheduled for this month. Use arrows to browse adjacent months.';
    listEl.appendChild(p);
    return;
  }

  for (var i = 0; i < items.length; i++) {
    var sch = items[i];
    var a = document.createElement('a');
    a.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    a.className = 'cal-event-link';

    var strong = document.createElement('strong');
    strong.textContent = sch.name.replace(' (Sample)', '');
    var span = document.createElement('span');
    span.className = 'num';
    span.textContent = Scholarly.formatDate(sch.deadline) + ' · ' + Scholarly.getDeadlineLabel(sch.deadline);

    a.appendChild(strong);
    a.appendChild(span);
    listEl.appendChild(a);
  }
}

function renderDeadlineLists() {
  var upMount = document.getElementById('dl-upcoming-list');
  var expMount = document.getElementById('dl-expired-list');
  var prefs = Scholarly.getReminders();
  var alertWindow = prefs.daysBefore || 14;

  var upcoming = [];
  var expired = [];

  for (var i = 0; i < dlScholarships.length; i++) {
    var sch = dlScholarships[i];
    var days = Scholarly.getDaysRemaining(sch.deadline);
    if (days >= 0) upcoming.push({ sch: sch, days: days });
    else expired.push({ sch: sch, days: days });
  }

  upcoming.sort(function (a, b) { return a.days - b.days; });
  expired.sort(function (a, b) { return b.days - a.days; });

  document.getElementById('dl-up-count').textContent = upcoming.length + ' open';
  document.getElementById('dl-exp-count').textContent = expired.length + ' closed';

  upMount.innerHTML = '';
  for (var u = 0; u < upcoming.length; u++) {
    upMount.appendChild(buildDeadlineRow(upcoming[u].sch, upcoming[u].days, alertWindow));
  }

  expMount.innerHTML = '';
  if (expired.length === 0) {
    var emptyP = document.createElement('p');
    emptyP.style.fontSize = '0.875rem';
    emptyP.textContent = 'No expired opportunities in the sample list.';
    expMount.appendChild(emptyP);
  } else {
    for (var x = 0; x < expired.length; x++) {
      expMount.appendChild(buildDeadlineRow(expired[x].sch, expired[x].days, alertWindow));
    }
  }
}

function buildDeadlineRow(sch, days, alertWindow) {
  var row = document.createElement('div');
  row.className = 'dl-row';

  var info = document.createElement('div');
  var title = document.createElement('a');
  title.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
  title.className = 'dl-row-title';
  title.textContent = sch.name.replace(' (Sample)', '');
  var sub = document.createElement('span');
  sub.className = 'dl-row-sub';
  sub.textContent = sch.type + ' · ' + sch.amountLabel;
  info.appendChild(title);
  info.appendChild(sub);

  var dt = document.createElement('span');
  dt.className = 'dl-date num';
  dt.textContent = Scholarly.formatDate(sch.deadline);

  var rem = document.createElement('span');
  rem.className = 'dl-days num';
  if (days < 0) rem.style.color = 'var(--error-text)';
  else if (days <= alertWindow) rem.style.color = 'var(--warning-text)';
  else rem.style.color = 'var(--success-text)';
  rem.textContent = Scholarly.getDeadlineLabel(sch.deadline);

  var link = document.createElement('a');
  link.href = 'readiness.html?id=' + encodeURIComponent(sch.id);
  link.className = 'btn btn-secondary btn-sm';
  link.textContent = days < 0 ? 'View Details' : 'Check Readiness';
  if (days < 0) link.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);

  row.appendChild(info);
  row.appendChild(dt);
  row.appendChild(rem);
  row.appendChild(link);
  return row;
}
