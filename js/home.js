/* ==========================================================================
   Scholarly — Homepage Script (home.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.loadAppData(function (data) {
    var scholarships = data.scholarships;
    var documents = data.documents;
    var profile = Scholarly.getProfile();
    var docsState = Scholarly.getDocsState();
    var readinessState = Scholarly.getReadinessState();

    populateHeroRadar(scholarships, documents, profile, docsState, readinessState);
    renderFeaturedScholarships(scholarships, profile);
    renderReadinessPreview(scholarships, documents, docsState, readinessState);
  });
});

function populateHeroRadar(scholarships, documents, profile, docsState, readinessState) {
  var initialsEl = document.getElementById('hero-profile-initials');
  var nameEl = document.getElementById('hero-profile-name');
  var metaEl = document.getElementById('hero-profile-meta');
  var countEl = document.getElementById('hero-match-count');
  var marksEl = document.getElementById('hero-marks-val');
  var incomeEl = document.getElementById('hero-income-status');
  var deadlineEl = document.getElementById('hero-next-deadline');
  var pctEl = document.getElementById('hero-readiness-pct');
  var arcEl = document.getElementById('hero-radar-arc');

  if (initialsEl) initialsEl.textContent = Scholarly.getInitials(profile.fullName);
  if (nameEl) nameEl.textContent = profile.fullName || 'Student Profile';
  if (metaEl) {
    var parts = [];
    if (profile.course) parts.push(profile.course);
    if (profile.year) parts.push(profile.year);
    if (profile.state) parts.push(profile.state);
    metaEl.textContent = parts.join(' · ') || 'Complete your profile';
  }

  var openMatchCount = 0;
  var nextUpcoming = null;
  var minDays = 99999;

  for (var i = 0; i < scholarships.length; i++) {
    var sch = scholarships[i];
    var days = Scholarly.getDaysRemaining(sch.deadline);
    var evalRes = Scholarly.evaluateScholarship(sch, profile);
    if (days >= 0 && (evalRes.overallKey === 'match' || evalRes.overallKey === 'verify')) {
      openMatchCount++;
      if (days < minDays) {
        minDays = days;
        nextUpcoming = sch;
      }
    }
  }

  if (countEl) countEl.textContent = String(openMatchCount);
  if (marksEl) marksEl.textContent = profile.marks12 ? profile.marks12 + '%' : 'Not set';
  if (incomeEl) {
    if (profile.hasIncomeCert === 'yes') {
      incomeEl.textContent = 'Marked ready';
      incomeEl.className = '';
      incomeEl.style.color = 'var(--success-text)';
    } else if (profile.hasIncomeCert === 'needs-check') {
      incomeEl.textContent = 'Check validity';
      incomeEl.className = 'is-warn';
    } else {
      incomeEl.textContent = 'Pending';
      incomeEl.className = 'is-warn';
    }
  }
  if (deadlineEl && nextUpcoming) {
    deadlineEl.textContent = Scholarly.formatDate(nextUpcoming.deadline);
  }

  if (scholarships.length > 0) {
    var readiness = Scholarly.evaluateReadiness(scholarships[0], documents, docsState, readinessState);
    if (pctEl) pctEl.textContent = readiness.percent + '%';
    if (arcEl) {
      var circumference = 2 * Math.PI * 26;
      var offset = circumference - (readiness.percent / 100) * circumference;
      arcEl.setAttribute('stroke-dasharray', circumference.toFixed(2));
      arcEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
      if (readiness.overallKey === 'ready') arcEl.setAttribute('stroke', '#299C68');
      else if (readiness.overallKey === 'almost') arcEl.setAttribute('stroke', '#D99B35');
      else arcEl.setAttribute('stroke', '#D65C5C');
    }
  }
}

function renderFeaturedScholarships(scholarships, profile) {
  var grid = document.getElementById('featured-scholarships-grid');
  if (!grid) return;
  grid.innerHTML = '';

  var featured = [];
  for (var i = 0; i < scholarships.length; i++) {
    if (scholarships[i].featured) {
      featured.push(scholarships[i]);
    }
  }
  if (featured.length === 0) {
    featured = scholarships.slice(0, 3);
  }

  for (var j = 0; j < featured.length && j < 3; j++) {
    var card = Scholarly.createScholarshipCard(featured[j], profile, { showCompare: false });
    grid.appendChild(card);
  }
}

function renderReadinessPreview(scholarships, documents, docsState, readinessState) {
  if (scholarships.length === 0) return;
  var target = scholarships[0];
  var res = Scholarly.evaluateReadiness(target, documents, docsState, readinessState);

  var nameEl = document.getElementById('rw-scheme-name');
  var pctEl = document.getElementById('rw-ring-pct');
  var arcEl = document.getElementById('rw-ring-arc');
  var statusEl = document.getElementById('rw-overall-status');
  var metaEl = document.getElementById('rw-steps-meta');

  if (nameEl) nameEl.textContent = target.name.replace(' (Sample)', '');
  if (pctEl) pctEl.textContent = res.percent + '%';
  if (metaEl) metaEl.textContent = res.completedUnits + ' / ' + res.totalUnits + ' checks';

  if (statusEl) {
    statusEl.innerHTML = '';
    statusEl.appendChild(Scholarly.createStatusElement(res.overallKey, res.overallLabel));
  }

  if (arcEl) {
    var circ = 2 * Math.PI * 36;
    var offset = circ - (res.percent / 100) * circ;
    arcEl.setAttribute('stroke-dasharray', circ.toFixed(2));
    arcEl.setAttribute('stroke-dashoffset', offset.toFixed(2));
    if (res.overallKey === 'ready') arcEl.setAttribute('stroke', '#299C68');
    else if (res.overallKey === 'almost') arcEl.setAttribute('stroke', '#D99B35');
    else arcEl.setAttribute('stroke', '#D65C5C');
  }

  // Sub bars
  var docsPct = res.docsTotal > 0 ? Math.round((res.docsReady / res.docsTotal) * 100) : 100;
  setBar('rw-docs-label', 'rw-docs-bar', res.docsReady + ' / ' + res.docsTotal, docsPct, docsPct === 100 ? '' : 'is-warning');

  var incPct = res.incomeStatus === 'ready' ? 100 : (res.incomeStatus === 'almost' ? 50 : 15);
  var incText = res.incomeStatus === 'ready' ? 'Ready' : (res.incomeStatus === 'almost' ? 'Check validity' : 'Action needed');
  var incCls = res.incomeStatus === 'ready' ? '' : (res.incomeStatus === 'almost' ? 'is-warning' : 'is-error');
  setBar('rw-income-label', 'rw-income-bar', incText, incPct, incCls);

  var bankPct = res.bankChecksTotal > 0 ? Math.round((res.bankChecksDone / res.bankChecksTotal) * 100) : 100;
  var bankCls = bankPct === 100 ? '' : (bankPct > 0 ? 'is-warning' : 'is-error');
  setBar('rw-bank-label', 'rw-bank-bar', res.bankChecksDone + ' / ' + res.bankChecksTotal, bankPct, bankCls);

  var idPct = res.idTotal > 0 ? Math.round((res.idDone / res.idTotal) * 100) : 100;
  var idCls = idPct === 100 ? '' : 'is-warning';
  setBar('rw-id-label', 'rw-id-bar', res.idDone + ' / ' + res.idTotal, idPct, idCls);
}

function setBar(labelId, barId, text, pct, statusClass) {
  var lbl = document.getElementById(labelId);
  var bar = document.getElementById(barId);
  if (lbl) lbl.textContent = text;
  if (bar) {
    bar.style.width = pct + '%';
    bar.className = 'progress-fill' + (statusClass ? ' ' + statusClass : '');
  }
}
