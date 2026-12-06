/* ==========================================================================
   Scholarly — Contact Page Script (contact.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contact-form');
  var emailInput = document.getElementById('contact-email');
  var subjectInput = document.getElementById('contact-subject');
  var messageInput = document.getElementById('contact-message');
  var errEmail = document.getElementById('err-email');
  var errSubject = document.getElementById('err-subject');
  var errMessage = document.getElementById('err-message');
  var successBox = document.getElementById('contact-success');
  var summaryEl = document.getElementById('contact-success-summary');
  var resetBtn = document.getElementById('contact-reset-btn');

  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var valid = true;

    errEmail.textContent = '';
    errSubject.textContent = '';
    errMessage.textContent = '';
    emailInput.classList.remove('has-error');
    subjectInput.classList.remove('has-error');
    messageInput.classList.remove('has-error');

    var emailVal = emailInput.value.trim();
    var subjectVal = subjectInput.value.trim();
    var messageVal = messageInput.value.trim();

    if (emailVal === '' || emailVal.indexOf('@') === -1 || emailVal.indexOf('.') === -1) {
      errEmail.textContent = 'Enter a valid email address.';
      emailInput.classList.add('has-error');
      valid = false;
    }

    if (subjectVal.length < 3) {
      errSubject.textContent = 'Enter a short subject (at least 3 characters).';
      subjectInput.classList.add('has-error');
      valid = false;
    }

    if (messageVal.length < 10) {
      errMessage.textContent = 'Please write at least 10 characters.';
      messageInput.classList.add('has-error');
      valid = false;
    }

    if (!valid) return;

    summaryEl.textContent = 'Validated local draft from ' + emailVal + ' with subject "' + subjectVal + '".';
    form.hidden = true;
    successBox.hidden = false;
    Scholarly.showToast('Demo confirmation shown (no email sent).');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      form.hidden = false;
      successBox.hidden = true;
    });
  }
});
