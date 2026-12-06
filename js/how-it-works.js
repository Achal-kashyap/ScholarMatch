/* ==========================================================================
   Scholarly — How It Works Script (how-it-works.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var tabs = document.querySelectorAll('.flow-tab');
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      var stepNum = this.getAttribute('data-step');
      for (var j = 0; j < tabs.length; j++) {
        tabs[j].classList.remove('active');
      }
      this.classList.add('active');
      var target = document.getElementById('step-' + stepNum);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  var statusEl = document.getElementById('hiw-profile-status');
  if (statusEl) {
    var profile = Scholarly.getProfile();
    var comp = Scholarly.getProfileCompletion(profile);
    statusEl.textContent = 'Current browser profile: ' + comp.percent + '% complete (' + comp.filled + ' of ' + comp.total + ' fields).';
  }
});
