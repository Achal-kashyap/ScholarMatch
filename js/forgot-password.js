/* ==========================================================================
   Scholarly — Forgot Password Script (forgot-password.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('fp-form');
  var emailInput = document.getElementById('fp-email');
  var errEl = document.getElementById('fp-err-email');
  var doneBox = document.getElementById('fp-done');
  var doneText = document.getElementById('fp-done-text');

  if (!form) return;
// by abhishek
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    errEl.textContent = '';
    emailInput.classList.remove('has-error');

    var val = emailInput.value.trim();
    if (!val || val.indexOf('@') === -1 || val.indexOf('.') === -1) {
      errEl.textContent = 'Enter a valid email address.';
      emailInput.classList.add('has-error');
      return;
    }

    doneText.textContent = 'Reset instruction screen previewed for ' + val + '.';
    form.hidden = true;
    doneBox.hidden = false;
  });
});
