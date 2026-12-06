/* ==========================================================================
   Scholarly — Scholarship Readiness Center Script (readiness.js)
   ========================================================================== */

var rdScholarships = [];
var rdDocuments = [];
var rdCurrent = null;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('readiness');
  var initialId = Scholarly.getQueryParam('id');

  Scholarly.loadAppData(function (data) {
    rdScholarships = data.scholarships;
    rdDocuments = data.documents;

    var select = document.getElementById('rd-selector');
    select.innerHTML = '';
    for (var i = 0; i < rdScholarships.length; i++) {
      var opt = document.createElement('option');
      opt.value = rdScholarships[i].id;
      opt.textContent = rdScholarships[i].name.replace(' (Sample)', '');
      select.appendChild(opt);
    }

    rdCurrent = Scholarly.findScholarshipById(rdScholarships, initialId);
    if (rdCurrent) {
      select.value = rdCurrent.id;
      renderReadinessPage();
    }

    select.addEventListener('change', function () {
      rdCurrent = Scholarly.findScholarshipById(rdScholarships, this.value);
      if (rdCurrent) renderReadinessPage();
    });
  });
});

function getSchemeChecks(schId) {
  var map = Scholarly.getReadinessState();
  if (!map[schId]) {
    map[schId] = {
      incomeValid: false,
      bankStudentName: false,
      bankDbtConfirmed: false,
      nameConsistent: false,
      certVerified: false
    };
  }
  return map;
}

function renderReadinessPage() {
  if (!rdCurrent) return;
  var docsState = Scholarly.getDocsState();
  var readyState = Scholarly.getReadinessState();
  var res = Scholarly.evaluateReadiness(rdCurrent, rdDocuments, docsState, readyState);
  var reqs = rdCurrent.requirements || {};

  document.getElementById('rd-why-top').href = 'why-you-match.html?id=' + encodeURIComponent(rdCurrent.id);

  document.getElementById('rd-scheme-meta').textContent =
    rdCurrent.type + ' · ' + rdCurrent.amountLabel + ' · Closes ' + Scholarly.formatDate(rdCurrent.deadline);
  document.getElementById('rd-scheme-title').textContent = rdCurrent.name;
  document.getElementById('rd-pct').textContent = res.percent + '%';
  document.getElementById('rd-steps-caption').textContent =
    res.completedUnits + ' / ' + res.totalUnits + ' checks confirmed';

  var stWrap = document.getElementById('rd-overall-status');
  stWrap.innerHTML = '';
  stWrap.appendChild(Scholarly.createStatusElement(res.overallKey, res.overallLabel));

  // Circular SVG Ring
  var arc = document.getElementById('rd-ring-arc');
  var circ = 2 * Math.PI * 58;
  var offset = circ - (res.percent / 100) * circ;
  arc.setAttribute('stroke-dasharray', circ.toFixed(2));
  arc.setAttribute('stroke-dashoffset', offset.toFixed(2));
  if (res.overallKey === 'ready') arc.setAttribute('stroke', '#299C68');
  else if (res.overallKey === 'almost') arc.setAttribute('stroke', '#D99B35');
  else arc.setAttribute('stroke', '#D65C5C');

  // Mini bars
  var dPct = res.docsTotal > 0 ? Math.round((res.docsReady / res.docsTotal) * 100) : 100;
  updateMiniBar('rd-bar-docs-lbl', 'rd-bar-docs', res.docsReady + ' / ' + res.docsTotal, dPct, dPct === 100 ? '' : (dPct >= 60 ? 'is-warning' : 'is-error'));

  var incPct = res.incomeStatus === 'ready' ? 100 : (res.incomeStatus === 'almost' ? 50 : 12);
  var incShort = !reqs.incomeCertificate ? 'Not required' : (res.incomeStatus === 'ready' ? 'Ready' : (res.incomeStatus === 'almost' ? 'Check validity' : 'Action required'));
  updateMiniBar('rd-bar-inc-lbl', 'rd-bar-inc', incShort, incPct, res.incomeStatus === 'ready' ? '' : (res.incomeStatus === 'almost' ? 'is-warning' : 'is-error'));

  var bPct = res.bankChecksTotal > 0 ? Math.round((res.bankChecksDone / res.bankChecksTotal) * 100) : 100;
  updateMiniBar('rd-bar-bank-lbl', 'rd-bar-bank', res.bankChecksDone + ' / ' + res.bankChecksTotal, bPct, bPct === 100 ? '' : (bPct > 0 ? 'is-warning' : 'is-error'));

  var iPct = res.idTotal > 0 ? Math.round((res.idDone / res.idTotal) * 100) : 100;
  updateMiniBar('rd-bar-id-lbl', 'rd-bar-id', res.idDone + ' / ' + res.idTotal, iPct, iPct === 100 ? '' : 'is-warning');

  // Pillar 1: Documents
  var pDocsSt = document.getElementById('p-docs-status');
  pDocsSt.innerHTML = '';
  pDocsSt.appendChild(Scholarly.createStatusElement(dPct === 100 ? 'ready' : (dPct >= 60 ? 'almost' : 'action'), res.docsReady + ' / ' + res.docsTotal + ' ready'));

  var docsChecks = document.getElementById('p-docs-checks');
  docsChecks.innerHTML = '';
  for (var d = 0; d < rdCurrent.documents.length; d++) {
    var docId = rdCurrent.documents[d];
    var docObj = Scholarly.findDocumentById(rdDocuments, docId);
    var checked = !!docsState[docId];
    (function (idKey, obj, isCh) {
      docsChecks.appendChild(
        createCheckRow(
          obj ? obj.name : idKey,
          obj ? obj.validity : '',
          isCh,
          function (newVal) {
            var cur = Scholarly.getDocsState();
            cur[idKey] = newVal;
            Scholarly.saveDocsState(cur);
            renderReadinessPage();
          }
        )
      );
    })(docId, docObj, checked);
  }

  // Pillar 2: Income Certificate
  var pIncSt = document.getElementById('p-inc-status');
  pIncSt.innerHTML = '';
  pIncSt.appendChild(Scholarly.createStatusElement(res.incomeStatus, incShort));

  var incChecks = document.getElementById('p-inc-checks');
  incChecks.innerHTML = '';
  if (reqs.incomeCertificate) {
    incChecks.appendChild(
      createCheckRow(
        'Income certificate available',
        'Limit: ' + Scholarly.formatCurrency(rdCurrent.eligibility.maxIncome) + ' / yr',
        !!docsState['doc-income-cert'],
        function (newVal) {
          var cur = Scholarly.getDocsState();
          cur['doc-income-cert'] = newVal;
          Scholarly.saveDocsState(cur);
          renderReadinessPage();
        }
      )
    );
    incChecks.appendChild(
      createCheckRow(
        'Valid for current financial year',
        'Verify issue date',
        !!res.checks.incomeValid,
        function (newVal) {
          var map = getSchemeChecks(rdCurrent.id);
          map[rdCurrent.id].incomeValid = newVal;
          Scholarly.saveReadinessState(map);
          renderReadinessPage();
        }
      )
    );
  } else {
    var noInc = document.createElement('p');
    noInc.className = 'pillar-desc';
    noInc.textContent = 'Not required for this scheme.';
    incChecks.appendChild(noInc);
  }

  // Pillar 3: Bank & DBT
  var pBankSt = document.getElementById('p-bank-status');
  pBankSt.innerHTML = '';
  pBankSt.appendChild(Scholarly.createStatusElement(res.bankStatus, res.bankStatus === 'ready' ? 'Ready' : (res.bankStatus === 'almost' ? 'Almost Ready' : 'Action Required')));

  var bankChecks = document.getElementById('p-bank-checks');
  bankChecks.innerHTML = '';
  if (reqs.bankAccountStudentName) {
    bankChecks.appendChild(
      createCheckRow(
        'Active bank account in student\'s name',
        'Matches enrolled name',
        !!res.checks.bankStudentName,
        function (newVal) {
          var map = getSchemeChecks(rdCurrent.id);
          map[rdCurrent.id].bankStudentName = newVal;
          Scholarly.saveReadinessState(map);
          renderReadinessPage();
        }
      )
    );
  }
  if (reqs.dbtAadhaarSeeding) {
    bankChecks.appendChild(
      createCheckRow(
        'Aadhaar seeding / DBT status verified',
        'Confirm via bank or NPCI portal',
        !!res.checks.bankDbtConfirmed,
        function (newVal) {
          var map = getSchemeChecks(rdCurrent.id);
          map[rdCurrent.id].bankDbtConfirmed = newVal;
          Scholarly.saveReadinessState(map);
          renderReadinessPage();
        }
      )
    );
  }
  if (!reqs.bankAccountStudentName && !reqs.dbtAadhaarSeeding) {
    var noBank = document.createElement('p');
    noBank.className = 'pillar-desc';
    noBank.textContent = 'No special banking step required.';
    bankChecks.appendChild(noBank);
  }

  // Pillar 4: Identity & Verification
  var pIdSt = document.getElementById('p-id-status');
  pIdSt.innerHTML = '';
  pIdSt.appendChild(Scholarly.createStatusElement(res.idStatus, res.idStatus === 'ready' ? 'Ready' : (res.idStatus === 'almost' ? 'Almost Ready' : 'Action Required')));

  var idChecks = document.getElementById('p-id-checks');
  idChecks.innerHTML = '';
  idChecks.appendChild(
    createCheckRow(
      'Name & DOB match across marksheets and ID',
      'Check spelling consistency',
      !!res.checks.nameConsistent,
      function (newVal) {
        var map = getSchemeChecks(rdCurrent.id);
        map[rdCurrent.id].nameConsistent = newVal;
        Scholarly.saveReadinessState(map);
        renderReadinessPage();
      }
    )
  );
  if (reqs.aadhaarVerification || reqs.bonafideRequired) {
    idChecks.appendChild(
      createCheckRow(
        'Clear scanned PDF copies ready',
        'Signed bonafide & valid ID',
        !!res.checks.certVerified,
        function (newVal) {
          var map = getSchemeChecks(rdCurrent.id);
          map[rdCurrent.id].certVerified = newVal;
          Scholarly.saveReadinessState(map);
          renderReadinessPage();
        }
      )
    );
  }

  // Recommended Next Steps
  var stepsList = document.getElementById('rd-next-steps');
  stepsList.innerHTML = '';
  if (res.nextSteps.length === 0) {
    var doneLi = document.createElement('li');
    doneLi.className = 'is-all-done';
    doneLi.textContent = 'All checks complete. Review official portal rules before submitting.';
    stepsList.appendChild(doneLi);
  } else {
    for (var n = 0; n < res.nextSteps.length; n++) {
      var li = document.createElement('li');
      li.textContent = (n + 1) + '. ' + res.nextSteps[n];
      stepsList.appendChild(li);
    }
  }
}

function createCheckRow(title, hint, checked, onChange) {
  var label = document.createElement('label');
  label.className = 'check-row' + (checked ? ' is-checked' : '');

  var input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', function () {
    onChange(this.checked);
  });

  var box = document.createElement('div');
  box.className = 'check-row-text';
  var strong = document.createElement('strong');
  strong.textContent = title;
  var span = document.createElement('span');
  span.textContent = hint;
  box.appendChild(strong);
  if (hint) box.appendChild(span);

  label.appendChild(input);
  label.appendChild(box);
  return label;
}

function updateMiniBar(lblId, barId, text, pct, cls) {
  var l = document.getElementById(lblId);
  var b = document.getElementById(barId);
  if (l) l.textContent = text;
  if (b) {
    b.style.width = pct + '%';
    b.className = 'progress-fill' + (cls ? ' ' + cls : '');
  }
}
