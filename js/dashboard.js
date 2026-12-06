/* ==========================================================================
   Scholarly — Dashboard Script (dashboard.js)
   Renders KPI metrics and 4 pure-SVG charts from JSON + LocalStorage
   ========================================================================== */

var SVG_NS = 'http://www.w3.org/2000/svg';

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('dashboard');

  Scholarly.loadAppData(function (data) {
    var scholarships = data.scholarships;
    var documents = data.documents;
    var profile = Scholarly.getProfile();
    var savedIds = Scholarly.getSavedIds();
    var docsState = Scholarly.getDocsState();
    var readinessState = Scholarly.getReadinessState();
    var applications = Scholarly.getApplications();

    renderGreeting(profile);
    renderKPIs(scholarships, documents, profile, savedIds, docsState, readinessState);
    renderCategoryPieChart(scholarships);
    renderApplicationDonutChart(applications);
    renderEligibilityBarChart(scholarships, profile);
    renderProgressChart(scholarships, documents, savedIds, docsState, readinessState);
    renderUpcomingDeadlines(scholarships);
    renderRecentScholarships(scholarships, profile);
  });
});

function renderGreeting(profile) {
  var greetEl = document.getElementById('dash-greeting');
  var subEl = document.getElementById('dash-subtitle');
  var firstName = 'Student';
  if (profile.fullName) {
    firstName = profile.fullName.trim().split(' ')[0];
  }
  if (greetEl) greetEl.textContent = 'Welcome back, ' + firstName + '.';
  if (subEl) {
    var detail = [];
    if (profile.course) detail.push(profile.course);
    if (profile.year) detail.push(profile.year);
    if (profile.state) detail.push(profile.state);
    if (detail.length > 0) {
      subEl.textContent = detail.join(' · ');
    }
  }
}

function renderKPIs(scholarships, documents, profile, savedIds, docsState, readinessState) {
  // 1. Profile completion
  var comp = Scholarly.getProfileCompletion(profile);
  setText('kpi-profile', comp.percent + '%');
  var bar = document.getElementById('kpi-profile-bar');
  if (bar) bar.style.width = comp.percent + '%';

  // 2. Potential matches & needs verification
  var matches = 0;
  var verify = 0;
  var upcoming = [];
  for (var i = 0; i < scholarships.length; i++) {
    var sch = scholarships[i];
    var ev = Scholarly.evaluateScholarship(sch, profile);
    if (ev.overallKey === 'match') matches++;
    else if (ev.overallKey === 'verify') verify++;

    var days = Scholarly.getDaysRemaining(sch.deadline);
    if (days >= 0) {
      upcoming.push({ sch: sch, days: days });
    }
  }
  setText('kpi-matches', String(matches));
  setText('kpi-matches-sub', verify + ' more need verification');

  // 3. Upcoming deadlines
  upcoming.sort(function (a, b) {
    return a.days - b.days;
  });
  setText('kpi-deadlines', String(upcoming.length));
  if (upcoming.length > 0) {
    setText('kpi-deadlines-sub', 'Next in ' + upcoming[0].days + ' days (' + Scholarly.formatDate(upcoming[0].sch.deadline) + ')');
  } else {
    setText('kpi-deadlines-sub', 'No active deadlines');
  }

  // 4. Average readiness across saved scholarships
  var totalPct = 0;
  var count = 0;
  for (var s = 0; s < savedIds.length; s++) {
    var item = Scholarly.findScholarshipById(scholarships, savedIds[s]);
    if (item) {
      var r = Scholarly.evaluateReadiness(item, documents, docsState, readinessState);
      totalPct += r.percent;
      count++;
    }
  }
  if (count === 0 && scholarships.length > 0) {
    var fallback = Scholarly.evaluateReadiness(scholarships[0], documents, docsState, readinessState);
    setText('kpi-readiness', fallback.percent + '%');
    setText('kpi-readiness-sub', 'Based on sample scheme');
  } else {
    var avg = count > 0 ? Math.round(totalPct / count) : 0;
    setText('kpi-readiness', avg + '%');
    setText('kpi-readiness-sub', 'Across ' + count + ' saved ' + (count === 1 ? 'scheme' : 'schemes'));
  }
}

/* ---- Tooltip Helpers ---- */
function showTooltip(event, text) {
  var tip = document.getElementById('chart-tooltip');
  if (!tip) return;
  tip.textContent = text;
  tip.hidden = false;
  var x = event.clientX + 12;
  var y = event.clientY - 34;
  if (y < 8) y = event.clientY + 14;
  if (x + tip.offsetWidth > window.innerWidth - 12) {
    x = window.innerWidth - tip.offsetWidth - 12;
  }
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
}

function hideTooltip() {
  var tip = document.getElementById('chart-tooltip');
  if (tip) tip.hidden = true;
}

/* ---- Helper: Polar to Cartesian for SVG Arcs ---- */
function polarToCartesian(cx, cy, r, angleDeg) {
  var rad = (angleDeg - 90) * Math.PI / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function describePieSlice(cx, cy, r, startAngle, endAngle) {
  if (endAngle - startAngle >= 359.9) {
    return 'M ' + cx + ' ' + (cy - r) + ' A ' + r + ' ' + r + ' 0 1 1 ' + (cx - 0.01) + ' ' + (cy - r) + ' Z';
  }
  var start = polarToCartesian(cx, cy, r, endAngle);
  var end = polarToCartesian(cx, cy, r, startAngle);
  var largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return 'M ' + cx + ' ' + cy + ' L ' + start.x + ' ' + start.y + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 0 ' + end.x + ' ' + end.y + ' Z';
}

/* ---- Chart A: Scholarship Distribution — Pie Chart ---- */
function renderCategoryPieChart(scholarships) {
  var svg = document.getElementById('chart-pie-svg');
  var legend = document.getElementById('chart-pie-legend');
  if (!svg || !legend) return;
  svg.innerHTML = '';
  legend.innerHTML = '';

  var counts = { Government: 0, Private: 0, Institutional: 0 };
  for (var i = 0; i < scholarships.length; i++) {
    var t = scholarships[i].type;
    if (counts[t] !== undefined) counts[t]++;
    else counts[t] = 1;
  }

  var total = scholarships.length;
  setText('chart-dist-total', total + ' total');

  var series = [
    { label: 'Government', value: counts.Government, color: '#299C68' },
    { label: 'Private', value: counts.Private, color: '#151A18' },
    { label: 'Institutional', value: counts.Institutional, color: '#84D9B4' }
  ];

  var currentAngle = 0;
  for (var s = 0; s < series.length; s++) {
    var item = series[s];
    if (item.value <= 0) continue;
    var pct = Math.round((item.value / total) * 100);
    var sliceAngle = (item.value / total) * 360;
    var path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', describePieSlice(90, 90, 74, currentAngle, currentAngle + sliceAngle));
    path.setAttribute('fill', item.color);
    path.setAttribute('stroke', '#FFFFFF');
    path.setAttribute('stroke-width', '2.5');
    path.setAttribute('class', 'svg-slice');

    (function (lbl, val, p) {
      path.addEventListener('mousemove', function (e) {
        showTooltip(e, lbl + ': ' + val + ' scholarships (' + p + '%)');
      });
      path.addEventListener('mouseleave', hideTooltip);
    })(item.label, item.value, pct);

    svg.appendChild(path);
    currentAngle += sliceAngle;
  }

  for (var l = 0; l < series.length; l++) {
    var seg = series[l];
    var pVal = total > 0 ? Math.round((seg.value / total) * 100) : 0;
    legend.appendChild(buildLegendRow(seg.label, seg.value + ' (' + pVal + '%)', seg.color));
  }
}

/* ---- Chart B: Application Status — Donut Chart ---- */
function renderApplicationDonutChart(applications) {
  var svg = document.getElementById('chart-donut-svg');
  var legend = document.getElementById('chart-donut-legend');
  if (!svg || !legend) return;
  svg.innerHTML = '';
  legend.innerHTML = '';

  var statuses = [
    { key: 'Preparing', label: 'Preparing', color: '#84D9B4', count: 0 },
    { key: 'Ready to Apply', label: 'Ready to Apply', color: '#47B987', count: 0 },
    { key: 'Submitted', label: 'Submitted', color: '#151A18', count: 0 },
    { key: 'Under Verification', label: 'Under Verification', color: '#D99B35', count: 0 },
    { key: 'Approved', label: 'Approved', color: '#299C68', count: 0 },
    { key: 'Rejected', label: 'Rejected', color: '#D65C5C', count: 0 }
  ];

  for (var i = 0; i < applications.length; i++) {
    for (var k = 0; k < statuses.length; k++) {
      if (statuses[k].key === applications[i].status) {
        statuses[k].count++;
        break;
      }
    }
  }

  var total = applications.length;
  setText('donut-center-num', String(total));

  var radius = 62;
  var circumference = 2 * Math.PI * radius;

  // Base track
  var bgCircle = document.createElementNS(SVG_NS, 'circle');
  bgCircle.setAttribute('cx', '90');
  bgCircle.setAttribute('cy', '90');
  bgCircle.setAttribute('r', String(radius));
  bgCircle.setAttribute('fill', 'none');
  bgCircle.setAttribute('stroke', '#E4EBE6');
  bgCircle.setAttribute('stroke-width', '22');
  svg.appendChild(bgCircle);

  if (total > 0) {
    var accumulated = 0;
    for (var s = 0; s < statuses.length; s++) {
      var st = statuses[s];
      if (st.count <= 0) continue;
      var segLen = (st.count / total) * circumference;
      var gap = Math.min(2.5, segLen * 0.2);
      var circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('cx', '90');
      circle.setAttribute('cy', '90');
      circle.setAttribute('r', String(radius));
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', st.color);
      circle.setAttribute('stroke-width', '22');
      circle.setAttribute('stroke-dasharray', Math.max(1, segLen - gap).toFixed(2) + ' ' + circumference.toFixed(2));
      circle.setAttribute('stroke-dashoffset', (-accumulated).toFixed(2));
      circle.setAttribute('transform', 'rotate(-90 90 90)');
      circle.setAttribute('class', 'svg-slice');

      (function (lbl, cnt) {
        circle.addEventListener('mousemove', function (e) {
          showTooltip(e, lbl + ': ' + cnt + (cnt === 1 ? ' application' : ' applications'));
        });
        circle.addEventListener('mouseleave', hideTooltip);
      })(st.label, st.count);

      svg.appendChild(circle);
      accumulated += segLen;
    }
  }

  for (var l = 0; l < statuses.length; l++) {
    var row = statuses[l];
    legend.appendChild(buildLegendRow(row.label, String(row.count), row.color));
  }
}

/* ---- Chart C: Eligibility Overview — Bar Chart ---- */
function renderEligibilityBarChart(scholarships, profile) {
  var svg = document.getElementById('chart-bar-svg');
  if (!svg) return;
  svg.innerHTML = '';

  var matchCnt = 0;
  var verifyCnt = 0;
  var failCnt = 0;
  for (var i = 0; i < scholarships.length; i++) {
    var ev = Scholarly.evaluateScholarship(scholarships[i], profile);
    if (ev.overallKey === 'match') matchCnt++;
    else if (ev.overallKey === 'verify') verifyCnt++;
    else failCnt++;
  }

  var bars = [
    { label: 'Potential Match', value: matchCnt, color: '#299C68' },
    { label: 'Needs Verification', value: verifyCnt, color: '#D99B35' },
    { label: 'Not Eligible', value: failCnt, color: '#D65C5C' }
  ];

  var maxVal = Math.max(matchCnt, verifyCnt, failCnt, 4);
  var chartTop = 26;
  var chartBottom = 144;
  var chartHeight = chartBottom - chartTop;

  // Horizontal subtle grid lines
  for (var g = 0; g <= 2; g++) {
    var yLine = chartBottom - (g / 2) * chartHeight;
    var line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '20');
    line.setAttribute('x2', '400');
    line.setAttribute('y1', String(yLine));
    line.setAttribute('y2', String(yLine));
    line.setAttribute('stroke', '#E4EBE6');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
  }

  var barWidth = 68;
  var centers = [88, 210, 332];

  for (var b = 0; b < bars.length; b++) {
    var item = bars[b];
    var h = maxVal > 0 ? Math.max(4, Math.round((item.value / maxVal) * chartHeight)) : 4;
    var x = centers[b] - barWidth / 2;
    var y = chartBottom - h;

    var rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', String(barWidth));
    rect.setAttribute('height', String(h));
    rect.setAttribute('rx', '8');
    rect.setAttribute('fill', item.color);
    rect.setAttribute('class', 'svg-bar');

    (function (lbl, val, tot) {
      rect.addEventListener('mousemove', function (e) {
        var pct = tot > 0 ? Math.round((val / tot) * 100) : 0;
        showTooltip(e, lbl + ': ' + val + ' of ' + tot + ' (' + pct + '%)');
      });
      rect.addEventListener('mouseleave', hideTooltip);
    })(item.label, item.value, scholarships.length);

    svg.appendChild(rect);

    var valText = document.createElementNS(SVG_NS, 'text');
    valText.setAttribute('x', String(centers[b]));
    valText.setAttribute('y', String(y - 8));
    valText.setAttribute('text-anchor', 'middle');
    valText.setAttribute('fill', '#151A18');
    valText.setAttribute('font-family', 'Sora, sans-serif');
    valText.setAttribute('font-size', '14');
    valText.setAttribute('font-weight', '600');
    valText.textContent = String(item.value);
    svg.appendChild(valText);

    var lblText = document.createElementNS(SVG_NS, 'text');
    lblText.setAttribute('x', String(centers[b]));
    lblText.setAttribute('y', String(chartBottom + 24));
    lblText.setAttribute('text-anchor', 'middle');
    lblText.setAttribute('fill', '#56605B');
    lblText.setAttribute('font-family', 'Manrope, sans-serif');
    lblText.setAttribute('font-size', '12');
    lblText.setAttribute('font-weight', '600');
    lblText.textContent = item.label;
    svg.appendChild(lblText);
  }
}

/* ---- Chart D: Preparation Progress — Horizontal Progress Chart ---- */
function renderProgressChart(scholarships, documents, savedIds, docsState, readinessState) {
  var list = document.getElementById('chart-progress-list');
  if (!list) return;
  list.innerHTML = '';

  var idsToShow = savedIds.slice(0, 4);
  if (idsToShow.length === 0) {
    for (var i = 0; i < scholarships.length && i < 3; i++) {
      idsToShow.push(scholarships[i].id);
    }
  }

  for (var j = 0; j < idsToShow.length; j++) {
    var sch = Scholarly.findScholarshipById(scholarships, idsToShow[j]);
    if (!sch) continue;
    var r = Scholarly.evaluateReadiness(sch, documents, docsState, readinessState);

    var item = document.createElement('div');
    item.className = 'pc-item';

    var top = document.createElement('div');
    top.className = 'pc-top';

    var link = document.createElement('a');
    link.href = 'readiness.html?id=' + encodeURIComponent(sch.id);
    link.className = 'pc-name';
    link.textContent = sch.name.replace(' (Sample)', '');

    var pct = document.createElement('span');
    pct.className = 'pc-pct num';
    pct.textContent = r.percent + '%';

    top.appendChild(link);
    top.appendChild(pct);

    var track = document.createElement('div');
    track.className = 'progress-track';
    var fill = document.createElement('div');
    fill.className = 'progress-fill' + (r.overallKey === 'almost' ? ' is-warning' : (r.overallKey === 'action' ? ' is-error' : ''));
    fill.style.width = r.percent + '%';
    track.appendChild(fill);

    var meta = document.createElement('div');
    meta.className = 'pc-meta num';
    meta.textContent = r.docsReady + '/' + r.docsTotal + ' documents ready · ' + r.overallLabel;

    item.appendChild(top);
    item.appendChild(track);
    item.appendChild(meta);
    list.appendChild(item);
  }
}

function buildLegendRow(label, valueText, color) {
  var li = document.createElement('li');
  li.className = 'legend-row';
  var left = document.createElement('span');
  left.className = 'legend-left';
  var swatch = document.createElement('span');
  swatch.className = 'legend-swatch';
  swatch.style.backgroundColor = color;
  var lbl = document.createElement('span');
  lbl.className = 'legend-label';
  lbl.textContent = label;
  left.appendChild(swatch);
  left.appendChild(lbl);

  var val = document.createElement('span');
  val.className = 'legend-val';
  val.textContent = valueText;

  li.appendChild(left);
  li.appendChild(val);
  return li;
}

/* ---- Lower Lists ---- */
function renderUpcomingDeadlines(scholarships) {
  var mount = document.getElementById('dash-deadlines-list');
  if (!mount) return;
  mount.innerHTML = '';

  var openList = [];
  for (var i = 0; i < scholarships.length; i++) {
    var d = Scholarly.getDaysRemaining(scholarships[i].deadline);
    if (d >= 0) openList.push({ sch: scholarships[i], days: d });
  }
  openList.sort(function (a, b) { return a.days - b.days; });

  for (var j = 0; j < openList.length && j < 4; j++) {
    var entry = openList[j];
    var a = document.createElement('a');
    a.href = 'scholarship-details.html?id=' + encodeURIComponent(entry.sch.id);
    a.className = 'dash-row';

    var left = document.createElement('div');
    left.className = 'dash-row-main';
    var title = document.createElement('span');
    title.className = 'dash-row-title';
    title.textContent = entry.sch.name.replace(' (Sample)', '');
    var sub = document.createElement('span');
    sub.className = 'dash-row-sub';
    sub.textContent = entry.sch.type + ' · ' + entry.sch.amountLabel;
    left.appendChild(title);
    left.appendChild(sub);

    var right = document.createElement('div');
    right.className = 'dash-row-right';
    var val = document.createElement('span');
    val.className = 'dash-row-val' + (entry.days <= 25 ? ' is-urgent' : '');
    val.textContent = Scholarly.formatDate(entry.sch.deadline);
    var note = document.createElement('span');
    note.className = 'dash-row-note num';
    note.textContent = Scholarly.getDeadlineLabel(entry.sch.deadline);
    right.appendChild(val);
    right.appendChild(note);

    a.appendChild(left);
    a.appendChild(right);
    mount.appendChild(a);
  }
}

function renderRecentScholarships(scholarships, profile) {
  var mount = document.getElementById('dash-recent-list');
  if (!mount) return;
  mount.innerHTML = '';

  var recent = [];
  for (var i = 0; i < scholarships.length; i++) {
    if (scholarships[i].recentlyAdded) recent.push(scholarships[i]);
  }

  for (var j = 0; j < recent.length && j < 4; j++) {
    var sch = recent[j];
    var ev = Scholarly.evaluateScholarship(sch, profile);
    var a = document.createElement('a');
    a.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    a.className = 'dash-row';

    var left = document.createElement('div');
    left.className = 'dash-row-main';
    var title = document.createElement('span');
    title.className = 'dash-row-title';
    title.textContent = sch.name.replace(' (Sample)', '');
    var sub = document.createElement('span');
    sub.className = 'dash-row-sub';
    sub.textContent = 'Verified ' + Scholarly.formatDate(sch.lastVerified) + ' · ' + sch.amountLabel;
    left.appendChild(title);
    left.appendChild(sub);

    var right = document.createElement('div');
    right.className = 'dash-row-right';
    right.appendChild(Scholarly.createStatusElement(ev.overallKey, ev.overallLabel));

    a.appendChild(left);
    a.appendChild(right);
    mount.appendChild(a);
  }
}

function setText(id, val) {
  var el = document.getElementById(id);
  if (el) el.textContent = val;
}
