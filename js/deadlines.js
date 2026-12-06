/* ==========================================================================
   ScholarMatch — Interactive Deadline Calendar (deadlines.js)
   ========================================================================== */

var dlScholarships = [];
var viewYear = 2026;
var viewMonth = 11;
var selectedDateKey = null;
var MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('deadlines');

  var now = new Date();
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();

  Scholarly.loadAppData(function (data) {
    dlScholarships = data.scholarships || [];
    renderCalendar();
    renderAllDeadlineLists();
  });

  document.getElementById('cal-prev').addEventListener('click', function () {
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    selectedDateKey = null;
    renderCalendar();
  });

  document.getElementById('cal-next').addEventListener('click', function () {
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    selectedDateKey = null;
    renderCalendar();
  });

  document.getElementById('cal-today-btn').addEventListener('click', function () {
    var t = new Date();
    viewYear = t.getFullYear();
    viewMonth = t.getMonth();
    selectedDateKey = null;
    renderCalendar();
  });
});

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function getDeadlineStatus(deadlineStr) {
  var days = Scholarly.getDaysRemaining(deadlineStr);
  if (days > 7) {
    return { key: 'upcoming', label: 'Upcoming', icon: '✓', days: days };
  }
  if (days >= 1) {
    return { key: 'approaching', label: 'Approaching', icon: '!', days: days };
  }
  if (days === 0) {
    return { key: 'due', label: 'Due today', icon: '●', days: 0 };
  }
  return { key: 'due', label: 'Expired', icon: '●', days: days };
}

function getWorstStatus(items) {
  var hasDue = false;
  var hasApproaching = false;
  for (var i = 0; i < items.length; i++) {
    var st = getDeadlineStatus(items[i].deadline);
    if (st.key === 'due') hasDue = true;
    else if (st.key === 'approaching') hasApproaching = true;
  }
  if (hasDue) return { key: 'due', icon: '●' };
  if (hasApproaching) return { key: 'approaching', icon: '!' };
  return { key: 'upcoming', icon: '✓' };
}

function renderCalendar() {
  var label = document.getElementById('cal-month-label');
  var grid = document.getElementById('cal-days');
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
    if (sch.deadline && sch.deadline.indexOf(prefix) === 0) {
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

  for (var d = 1; d <= daysInMonth; d++) {
    var dateKey = prefix + pad2(d);
    var items = monthEvents[dateKey] || [];

    var cell = document.createElement('div');
    cell.className = 'cal-cell';
    if (dateKey === todayKey) cell.classList.add('is-today');
    if (dateKey === selectedDateKey) cell.classList.add('is-selected');

    var num = document.createElement('span');
    num.className = 'cal-day-num';
    num.textContent = String(d);
    cell.appendChild(num);

    if (items.length > 0) {
      var worst = getWorstStatus(items);
      var badge = document.createElement('span');
      badge.className = 'cal-badge is-' + worst.key;
      badge.textContent = worst.icon + ' ' + items.length + (items.length === 1 ? ' due' : ' due');
      cell.appendChild(badge);

      (function (dk, list, el) {
        el.addEventListener('mouseenter', function (ev) {
          showTooltip(ev, list);
        });
        el.addEventListener('mousemove', function (ev) {
          positionTooltip(ev);
        });
        el.addEventListener('mouseleave', hideTooltip);
        el.addEventListener('click', function () {
          selectedDateKey = dk;
          renderCalendar();
          renderSelectedPanel(Scholarly.formatDate(dk), list);
        });
      })(dateKey, items, cell);
    } else {
      (function (dk, el) {
        el.addEventListener('click', function () {
          selectedDateKey = dk;
          renderCalendar();
          renderSelectedPanel(Scholarly.formatDate(dk), []);
        });
      })(dateKey, cell);
    }

    grid.appendChild(cell);
  }

  if (selectedDateKey && selectedDateKey.indexOf(prefix) === 0) {
    renderSelectedPanel(Scholarly.formatDate(selectedDateKey), monthEvents[selectedDateKey] || []);
  } else {
    renderSelectedPanel(MONTHS[viewMonth] + ' Deadlines', allMonthItems);
  }
}

function renderSelectedPanel(title, items) {
  var titleEl = document.getElementById('cal-sel-title');
  var countEl = document.getElementById('cal-sel-count');
  var listEl = document.getElementById('cal-sel-list');

  titleEl.textContent = title;
  countEl.textContent = String(items.length);
  listEl.innerHTML = '';

  if (items.length === 0) {
    var empty = document.createElement('p');
    empty.className = 'cal-sch-desc';
    empty.textContent = 'No scholarship deadlines on this date.';
    listEl.appendChild(empty);
    return;
  }

  for (var i = 0; i < items.length; i++) {
    var sch = items[i];
    var st = getDeadlineStatus(sch.deadline);

    var card = document.createElement('div');
    card.className = 'cal-sch-item';

    var top = document.createElement('div');
    top.className = 'cal-sch-top';

    var link = document.createElement('a');
    link.className = 'cal-sch-name';
    link.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    link.textContent = sch.name.replace(' (Sample)', '');

    var badge = document.createElement('span');
    badge.className = 'cal-badge is-' + st.key;
    badge.textContent = st.icon + ' ' + st.label;

    top.appendChild(link);
    top.appendChild(badge);

    var meta = document.createElement('div');
    meta.className = 'cal-sch-meta';
    meta.textContent = (sch.provider || sch.type || 'Scholarship') + ' · Due ' + Scholarly.formatDate(sch.deadline);

    var desc = document.createElement('p');
    desc.className = 'cal-sch-desc';
    desc.textContent = sch.summary || sch.description || 'Check official portal for full eligibility and submission details.';

    card.appendChild(top);
    card.appendChild(meta);
    card.appendChild(desc);
    listEl.appendChild(card);
  }
}

function showTooltip(ev, items) {
  var tip = document.getElementById('cal-tooltip');
  if (!tip) return;
  tip.innerHTML = '';

  for (var i = 0; i < items.length; i++) {
    var sch = items[i];
    var st = getDeadlineStatus(sch.deadline);

    var wrap = document.createElement('div');
    wrap.className = 'cal-tip-item';

    var title = document.createElement('div');
    title.className = 'cal-tip-title';
    title.textContent = sch.name.replace(' (Sample)', '');

    var meta = document.createElement('div');
    meta.className = 'cal-tip-meta';
    meta.textContent = (sch.provider || sch.type || 'Provider') + ' · ' + Scholarly.formatDate(sch.deadline) + ' · ' + st.label;

    var desc = document.createElement('div');
    desc.textContent = (sch.summary || sch.description || '').slice(0, 120);

    wrap.appendChild(title);
    wrap.appendChild(meta);
    if (desc.textContent) wrap.appendChild(desc);
    tip.appendChild(wrap);
  }

  tip.hidden = false;
  positionTooltip(ev);
}

function positionTooltip(ev) {
  var tip = document.getElementById('cal-tooltip');
  if (!tip || tip.hidden) return;
  var x = ev.clientX + 14;
  var y = ev.clientY + 14;
  if (x + 330 > window.innerWidth) x = ev.clientX - 330;
  if (y + 180 > window.innerHeight) y = ev.clientY - 180;
  tip.style.left = Math.max(8, x) + 'px';
  tip.style.top = Math.max(8, y) + 'px';
}

function hideTooltip() {
  var tip = document.getElementById('cal-tooltip');
  if (tip) tip.hidden = true;
}

function renderAllDeadlineLists() {
  var upcomingMount = document.getElementById('dl-upcoming-list');
  var expiredMount = document.getElementById('dl-expired-list');
  var upCount = document.getElementById('dl-upcoming-count');
  var expCount = document.getElementById('dl-expired-count');
  if (!upcomingMount || !expiredMount) return;

  var upcoming = [];
  var expired = [];

  for (var i = 0; i < dlScholarships.length; i++) {
    var sch = dlScholarships[i];
    if (!sch.deadline) continue;
    var days = Scholarly.getDaysRemaining(sch.deadline);
    if (days >= 0) {
      upcoming.push({ sch: sch, days: days });
    } else {
      expired.push({ sch: sch, days: days });
    }
  }

  upcoming.sort(function (a, b) { return a.days - b.days; });
  expired.sort(function (a, b) { return b.days - a.days; });

  if (upCount) upCount.textContent = String(upcoming.length);
  if (expCount) expCount.textContent = String(expired.length);

  renderDeadlineCards(upcomingMount, upcoming.map(function (x) { return x.sch; }), 'No upcoming deadlines.');
  renderDeadlineCards(expiredMount, expired.map(function (x) { return x.sch; }), 'No expired deadlines.');
}

function renderDeadlineCards(mount, items, emptyText) {
  mount.innerHTML = '';
  if (items.length === 0) {
    var p = document.createElement('p');
    p.className = 'cal-sch-desc';
    p.textContent = emptyText;
    mount.appendChild(p);
    return;
  }
  for (var i = 0; i < items.length; i++) {
    var sch = items[i];
    var st = getDeadlineStatus(sch.deadline);
    var card = document.createElement('div');
    card.className = 'cal-sch-item';
    card.innerHTML =
      '<div class="cal-sch-top">' +
        '<a class="cal-sch-name" href="scholarship-details.html?id=' + encodeURIComponent(sch.id) + '">' + sch.name.replace(' (Sample)', '') + '</a>' +
        '<span class="cal-badge is-' + st.key + '">' + st.icon + ' ' + st.label + '</span>' +
      '</div>' +
      '<div class="cal-sch-meta">' + (sch.provider || sch.type || 'Scholarship') + ' · Due ' + Scholarly.formatDate(sch.deadline) + '</div>';
    mount.appendChild(card);
  }
}
