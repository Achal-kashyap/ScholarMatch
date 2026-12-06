/* ==========================================================================
   Scholarly — Scholarship Details Script (scholarship-details.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('explore');
  var reqId = Scholarly.getQueryParam('id');

  Scholarly.loadAppData(function (data) {
    var sch = Scholarly.findScholarshipById(data.scholarships, reqId);
    if (!sch) return;

    var profile = Scholarly.getProfile();
    var docsState = Scholarly.getDocsState();
    var readinessState = Scholarly.getReadinessState();
    var ev = Scholarly.evaluateScholarship(sch, profile);
    var ready = Scholarly.evaluateReadiness(sch, data.documents, docsState, readinessState);

    document.title = sch.name + ' — Scholarly';
    document.getElementById('sd-crumb').textContent = sch.name.replace(' (Sample)', '');

    var metaEl = document.getElementById('sd-meta');
    metaEl.innerHTML = '';
    var tSpan = document.createElement('span');
    tSpan.textContent = sch.type;
    var sep = document.createElement('span');
    sep.className = 'meta-sep';
    sep.textContent = '·';
    var pSpan = document.createElement('span');
    pSpan.textContent = sch.provider;
    metaEl.appendChild(tSpan);
    metaEl.appendChild(sep);
    metaEl.appendChild(pSpan);

    document.getElementById('sd-title').textContent = sch.name;
    document.getElementById('sd-summary').textContent = sch.summary;
    document.getElementById('sd-amount').textContent = sch.amountLabel;
    document.getElementById('sd-deadline').textContent = Scholarly.formatDate(sch.deadline) + ' (' + Scholarly.getDeadlineLabel(sch.deadline) + ')';

    var stWrap = document.getElementById('sd-status-wrap');
    stWrap.innerHTML = '';
    stWrap.appendChild(Scholarly.createStatusElement(ev.overallKey, ev.overallLabel));

    document.getElementById('sd-why-link').href = 'why-you-match.html?id=' + encodeURIComponent(sch.id);
    document.getElementById('sd-docs-link').href = 'readiness.html?id=' + encodeURIComponent(sch.id);
    document.getElementById('sd-readiness-link').href = 'readiness.html?id=' + encodeURIComponent(sch.id);

    // Rules list
    var rulesMount = document.getElementById('sd-rules-list');
    rulesMount.innerHTML = '';
    for (var i = 0; i < ev.conditions.length; i++) {
      var c = ev.conditions[i];
      var row = document.createElement('div');
      row.className = 'sd-rule-row';

      var lbl = document.createElement('span');
      lbl.className = 'sd-rule-label';
      lbl.textContent = c.label;

      var req = document.createElement('span');
      req.className = 'sd-rule-req';
      req.textContent = c.required;

      row.appendChild(lbl);
      row.appendChild(req);
      row.appendChild(Scholarly.createStatusElement(c.status, c.statusText));
      rulesMount.appendChild(row);
    }

    // Documents list
    var docsMount = document.getElementById('sd-docs-list');
    docsMount.innerHTML = '';
    for (var d = 0; d < sch.documents.length; d++) {
      var docId = sch.documents[d];
      var docObj = Scholarly.findDocumentById(data.documents, docId);
      var hasIt = !!docsState[docId];
      var li = document.createElement('li');
      li.className = 'sd-doc-row';

      var left = document.createElement('div');
      var nm = document.createElement('div');
      nm.className = 'sd-doc-name';
      nm.textContent = docObj ? docObj.name : docId;
      var cat = document.createElement('div');
      cat.className = 'sd-doc-cat';
      cat.textContent = docObj ? docObj.category + ' · ' + docObj.validity : '';
      left.appendChild(nm);
      left.appendChild(cat);

      li.appendChild(left);
      li.appendChild(Scholarly.createStatusElement(hasIt ? 'meets' : 'needs-verification', hasIt ? 'Ready' : 'Pending'));
      docsMount.appendChild(li);
    }

    document.getElementById('sd-renewal').textContent = sch.renewal;

    // Right rail links & readiness
    document.getElementById('sd-apply-link').href = sch.applyUrl;
    var srcLink = document.getElementById('sd-source-url');
    srcLink.href = sch.officialSource;
    srcLink.textContent = sch.officialSource;
    document.getElementById('sd-verified').textContent = Scholarly.formatDate(sch.lastVerified);

    document.getElementById('sd-ready-pct').textContent = ready.percent + '% · ' + ready.overallLabel;
    var bar = document.getElementById('sd-ready-bar');
    bar.style.width = ready.percent + '%';
    if (ready.overallKey === 'almost') bar.className = 'progress-fill is-warning';
    else if (ready.overallKey === 'action') bar.className = 'progress-fill is-error';

    // Topbar Save button
    var saveBtn = document.getElementById('sd-save-btn');
    var syncSave = function () {
      var s = Scholarly.isSaved(sch.id);
      saveBtn.textContent = s ? 'Saved' : 'Save';
    };
    syncSave();
    saveBtn.addEventListener('click', function () {
      var now = Scholarly.toggleSaved(sch.id);
      syncSave();
      Scholarly.showToast(now ? 'Saved to your shortlist.' : 'Removed from saved.');
    });

    // Topbar Compare button
    var compBtn = document.getElementById('sd-compare-btn');
    var syncComp = function () {
      var c = Scholarly.isCompared(sch.id);
      compBtn.textContent = c ? 'In Compare' : 'Compare';
    };
    syncComp();
    compBtn.addEventListener('click', function () {
      var res = Scholarly.toggleCompare(sch.id);
      if (!res.limit) {
        syncComp();
        Scholarly.showToast(res.added ? 'Added to comparison.' : 'Removed from comparison.');
      }
    });

    // Track application button
    var trackBtn = document.getElementById('sd-track-btn');
    var checkTracked = function () {
      var apps = Scholarly.getApplications();
      for (var a = 0; a < apps.length; a++) {
        if (apps[a].scholarshipId === sch.id) return apps[a];
      }
      return null;
    };
    var existingApp = checkTracked();
    if (existingApp) {
      trackBtn.textContent = 'Tracked (' + existingApp.status + ')';
    }
    trackBtn.addEventListener('click', function () {
      var found = checkTracked();
      if (found) {
        window.location.href = 'applications.html';
        return;
      }
      var apps = Scholarly.getApplications();
      var todayStr = new Date().toISOString().slice(0, 10);
      apps.unshift({
        scholarshipId: sch.id,
        status: 'Preparing',
        updatedAt: todayStr,
        note: 'Added from scholarship details.'
      });
      Scholarly.saveApplications(apps);
      trackBtn.textContent = 'Tracked (Preparing)';
      Scholarly.showToast('Added to Application Tracker.');
    });
  });
});
