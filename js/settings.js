/* ==========================================================================
   Scholarly — Profile Settings Script (settings.js)
   ========================================================================== */

var resetArmed = false;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('settings');

  var profile = Scholarly.getProfile();
  var settings = Scholarly.getSettings();

  document.getElementById('st-name').value = profile.fullName || '';
  document.getElementById('st-email').value = profile.email || '';
  document.getElementById('st-course').value = profile.course || 'B.Tech';
  document.getElementById('st-year').value = profile.year || '2nd Year';
  document.getElementById('st-marks12').value = profile.marks12 !== '' ? profile.marks12 : '';
  document.getElementById('st-income').value = profile.income !== '' ? profile.income : '';

  var pDead = document.getElementById('pref-deadlines');
  var pMatch = document.getElementById('pref-matches');
  var pReady = document.getElementById('pref-readiness');

  pDead.checked = !!settings.deadlineAlerts;
  pMatch.checked = !!settings.newMatchAlerts;
  pReady.checked = !!settings.readinessTips;

  var savePrefs = function () {
    Scholarly.saveSettings({
      storeLocalOnly: true,
      showSampleBadge: true,
      deadlineAlerts: pDead.checked,
      newMatchAlerts: pMatch.checked,
      readinessTips: pReady.checked
    });
    Scholarly.showToast('Preferences saved.');
  };

  pDead.addEventListener('change', savePrefs);
  pMatch.addEventListener('change', savePrefs);
  pReady.addEventListener('change', savePrefs);

  document.getElementById('settings-profile-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var p = Scholarly.getProfile();
    var nameVal = document.getElementById('st-name').value.trim();
    var emailVal = document.getElementById('st-email').value.trim();
    if (!nameVal) {
      Scholarly.showToast('Enter your name.');
      return;
    }
    p.fullName = nameVal;
    p.email = emailVal;
    p.course = document.getElementById('st-course').value;
    p.year = document.getElementById('st-year').value;
    var m12 = document.getElementById('st-marks12').value.trim();
    var inc = document.getElementById('st-income').value.trim();
    p.marks12 = m12 === '' ? '' : Number(m12);
    p.income = inc === '' ? '' : Number(inc);
    Scholarly.saveProfile(p);
    Scholarly.renderWorkspaceSidebar('settings');
    Scholarly.showToast('Account settings updated locally.');
  });

  var resetBtn = document.getElementById('btn-reset-demo');
  resetBtn.addEventListener('click', function () {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = 'Click again to confirm reset';
      Scholarly.showToast('Click once more to restore sample data.');
      setTimeout(function () {
        resetArmed = false;
        resetBtn.textContent = 'Reset Demo Data';
      }, 4000);
      return;
    }
    Scholarly.resetAllDemoData();
    Scholarly.showToast('Demo data restored.');
    setTimeout(function () {
      window.location.reload();
    }, 450);
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    if (typeof logout === 'function') {
      logout();
      return;
    }
    localStorage.removeItem('sf_session');
    window.location.href = '../index.html';
  });
});
