/* ==========================================================================
   Scholarly — Student Profile Wizard Script (profile.js)
   ========================================================================== */

var currentStep = 1;
var allScholarships = [];

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('profile');

  var profile = Scholarly.getProfile();
  fillForm(profile);

  Scholarly.loadAppData(function (data) {
    allScholarships = data.scholarships;
    updateLiveSummary();
  });

  bindWizardControls();
  bindLiveInputs();
});

function fillForm(p) {
  setVal('pf-name', p.fullName || '');
  setVal('pf-state', p.state || '');
  setVal('pf-gender', p.gender || 'Prefer not to say');
  setVal('pf-course', p.course || '');
  setVal('pf-stream', p.stream || '');
  setVal('pf-year', p.year || '');
  setVal('pf-college-type', p.collegeType || '');
  setVal('pf-marks10', p.marks10 !== undefined && p.marks10 !== null ? p.marks10 : '');
  setVal('pf-marks12', p.marks12 !== undefined && p.marks12 !== null ? p.marks12 : '');
  setVal('pf-college-name', p.collegeName || '');
  setVal('pf-income', p.income !== undefined && p.income !== null ? p.income : '');
  setVal('pf-category', p.category || '');
  setVal('pf-cert-income', p.hasIncomeCert || 'needs-check');
  setVal('pf-cert-domicile', p.hasDomicileCert || 'no');
  setVal('pf-cert-caste', p.hasCasteCert || 'not-applicable');
  setVal('pf-cert-id', p.hasIdentityDoc || 'yes');
}

function readForm() {
  var existing = Scholarly.getProfile();
  var m10 = getVal('pf-marks10');
  var m12 = getVal('pf-marks12');
  var inc = getVal('pf-income');

  return {
    fullName: getVal('pf-name'),
    email: existing.email || 'student@demo.local',
    state: getVal('pf-state'),
    gender: getVal('pf-gender'),
    course: getVal('pf-course'),
    stream: getVal('pf-stream'),
    year: getVal('pf-year'),
    collegeType: getVal('pf-college-type'),
    marks10: m10 === '' ? '' : Number(m10),
    marks12: m12 === '' ? '' : Number(m12),
    collegeName: getVal('pf-college-name'),
    income: inc === '' ? '' : Number(inc),
    category: getVal('pf-category'),
    hasIncomeCert: getVal('pf-cert-income'),
    hasDomicileCert: getVal('pf-cert-domicile'),
    hasCasteCert: getVal('pf-cert-caste'),
    hasIdentityDoc: getVal('pf-cert-id'),
    hasBankAccount: existing.hasBankAccount || 'yes',
    isDemoProfile: false
  };
}

function setVal(id, value) {
  var el = document.getElementById(id);
  if (el) el.value = value;
}

function getVal(id) {
  var el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function showStep(stepNum) {
  currentStep = stepNum;
  var panels = document.querySelectorAll('.step-panel');
  var tabs = document.querySelectorAll('.wizard-step');

  for (var i = 0; i < panels.length; i++) {
    panels[i].classList.remove('active');
  }
  var activePanel = document.getElementById('step-panel-' + stepNum);
  if (activePanel) activePanel.classList.add('active');

  for (var j = 0; j < tabs.length; j++) {
    var tStep = parseInt(tabs[j].getAttribute('data-step'), 10);
    tabs[j].classList.remove('active');
    tabs[j].classList.remove('is-done');
    tabs[j].setAttribute('aria-selected', tStep === stepNum ? 'true' : 'false');
    if (tStep === stepNum) {
      tabs[j].classList.add('active');
    } else if (tStep < stepNum) {
      tabs[j].classList.add('is-done');
    }
  }

  var prevBtn = document.getElementById('prev-step-btn');
  var nextBtn = document.getElementById('next-step-btn');
  var saveBtn = document.getElementById('save-profile-btn');

  if (prevBtn) prevBtn.hidden = stepNum === 1;
  if (nextBtn) nextBtn.hidden = stepNum === 3;
  if (saveBtn) saveBtn.hidden = stepNum !== 3;
}

function bindWizardControls() {
  var tabs = document.querySelectorAll('.wizard-step');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      var target = parseInt(this.getAttribute('data-step'), 10);
      showStep(target);
    });
  }

  var prevBtn = document.getElementById('prev-step-btn');
  var nextBtn = document.getElementById('next-step-btn');
  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      if (currentStep > 1) showStep(currentStep - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      if (currentStep < 3) showStep(currentStep + 1);
    });
  }

  var form = document.getElementById('profile-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var draft = readForm();
      if (!draft.fullName) {
        showStep(1);
        Scholarly.showToast('Please enter your full name first.');
        return;
      }
      Scholarly.saveProfile(draft);
      // Keep document checklist in sync with certificate selections
      var docs = Scholarly.getDocsState();
      docs['doc-income-cert'] = draft.hasIncomeCert === 'yes';
      docs['doc-domicile-cert'] = draft.hasDomicileCert === 'yes';
      docs['doc-caste-cert'] = draft.hasCasteCert === 'yes';
      docs['doc-identity'] = draft.hasIdentityDoc === 'yes';
      Scholarly.saveDocsState(docs);

      Scholarly.showToast('Profile saved locally. Opening your matches…');
      setTimeout(function () {
        window.location.href = 'matches.html';
      }, 650);
    });
  }

  var restoreBtn = document.getElementById('load-sample-profile');
  if (restoreBtn) {
    restoreBtn.addEventListener('click', function () {
      var sample = JSON.parse(JSON.stringify(Scholarly.DEFAULT_PROFILE));
      Scholarly.saveProfile(sample);
      fillForm(sample);
      updateLiveSummary();
      Scholarly.renderWorkspaceSidebar('profile');
      Scholarly.showToast('Sample student profile restored.');
    });
  }
}

function bindLiveInputs() {
  var form = document.getElementById('profile-form');
  if (!form) return;
  var inputs = form.querySelectorAll('input, select');
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener('input', updateLiveSummary);
    inputs[i].addEventListener('change', updateLiveSummary);
  }
}

function updateLiveSummary() {
  var draft = readForm();
  var comp = Scholarly.getProfileCompletion(draft);

  var pctEl = document.getElementById('ps-percent');
  var fieldsEl = document.getElementById('ps-fields');
  var barEl = document.getElementById('ps-bar');

  if (pctEl) pctEl.textContent = comp.percent + '%';
  if (fieldsEl) fieldsEl.textContent = comp.filled + ' / ' + comp.total + ' fields';
  if (barEl) barEl.style.width = comp.percent + '%';

  var matchCnt = 0;
  var verifyCnt = 0;
  var failCnt = 0;

  for (var i = 0; i < allScholarships.length; i++) {
    var ev = Scholarly.evaluateScholarship(allScholarships[i], draft);
    if (ev.overallKey === 'match') matchCnt++;
    else if (ev.overallKey === 'verify') verifyCnt++;
    else failCnt++;
  }

  var mEl = document.getElementById('ps-match-cnt');
  var vEl = document.getElementById('ps-verify-cnt');
  var fEl = document.getElementById('ps-fail-cnt');
  if (mEl) mEl.textContent = String(matchCnt);
  if (vEl) vEl.textContent = String(verifyCnt);
  if (fEl) fEl.textContent = String(failCnt);
}
