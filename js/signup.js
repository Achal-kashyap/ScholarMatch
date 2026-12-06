/* ==========================================================================
   ScholarMatch — Sign Up Script (signup.js)
   Creates student accounts only. Demo only, not real security.
   ========================================================================== */

// Clear all validation error states on the signup form.
function clearSignupErrors() {
  var ids = ['signup-name', 'signup-email', 'signup-pw', 'signup-confirm'];
  var errIds = ['err-signup-name', 'err-signup-email', 'err-signup-pw', 'err-signup-confirm'];
  var i;
  for (i = 0; i < ids.length; i++) {
    var inputEl = document.getElementById(ids[i]);
    var errEl = document.getElementById(errIds[i]);
    if (inputEl) { inputEl.classList.remove('has-error'); }
    if (errEl) { errEl.textContent = ''; }
  }
}

// Show a field error message next to the given input.
function setSignupError(inputEl, errEl, message) {
  if (errEl) { errEl.textContent = message; }
  if (inputEl) { inputEl.classList.add('has-error'); }
}

// Toggle password visibility on the signup password field.
function bindSignupPasswordToggle() {
  var pwInput = document.getElementById('signup-pw');
  var toggleBtn = document.getElementById('toggle-signup-pw');
  if (!toggleBtn || !pwInput) {
    return;
  }
  toggleBtn.addEventListener('click', function () {
    var show = pwInput.type === 'password';
    pwInput.type = show ? 'text' : 'password';
    toggleBtn.textContent = show ? 'Hide' : 'Show';
    toggleBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
}

// Reset the saved profile to a fresh starter object for a newly registered student.
function createStarterStudentProfile(fullName, email) {
  if (typeof Scholarly === 'undefined') {
    return;
  }
  Scholarly.saveProfile({
    fullName: fullName,
    email: email,
    state: '',
    gender: 'Prefer not to say',
    course: '',
    stream: '',
    year: '',
    marks10: '',
    marks12: '',
    collegeName: '',
    collegeType: '',
    income: '',
    category: '',
    hasIncomeCert: 'no',
    hasDomicileCert: 'no',
    hasCasteCert: 'not-applicable',
    hasIdentityDoc: 'no',
    hasBankAccount: 'yes',
    isDemoProfile: false
  });
}

// Validate signup inputs, reject duplicates, save student, and redirect to profile.
function handleSignupSubmit(event) {
  event.preventDefault();
  clearSignupErrors();

  var nameInput = document.getElementById('signup-name');
  var emailInput = document.getElementById('signup-email');
  var pwInput = document.getElementById('signup-pw');
  var confirmInput = document.getElementById('signup-confirm');

  var errName = document.getElementById('err-signup-name');
  var errEmail = document.getElementById('err-signup-email');
  var errPw = document.getElementById('err-signup-pw');
  var errConfirm = document.getElementById('err-signup-confirm');

  var nameVal = nameInput.value.trim();
  var emailVal = emailInput.value.trim();
  var pwVal = pwInput.value;
  var confirmVal = confirmInput.value;
  var hasError = false;

  if (!nameVal) {
    setSignupError(nameInput, errName, 'Please enter your full name.');
    hasError = true;
  } else if (nameVal.length < 2) {
    setSignupError(nameInput, errName, 'Name must be at least 2 characters.');
    hasError = true;
  }

  if (!emailVal) {
    setSignupError(emailInput, errEmail, 'Please enter your email.');
    hasError = true;
  } else if (emailVal.indexOf('@') === -1 || emailVal.indexOf('.') === -1) {
    setSignupError(emailInput, errEmail, 'Please enter a valid email address.');
    hasError = true;
  }

  if (!pwVal) {
    setSignupError(pwInput, errPw, 'Please enter a password.');
    hasError = true;
  } else if (pwVal.length < 6) {
    setSignupError(pwInput, errPw, 'Use at least 6 characters.');
    hasError = true;
  }

  if (confirmVal !== pwVal) {
    setSignupError(confirmInput, errConfirm, 'Passwords do not match.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  var existing = findUserByEmail(emailVal);
  if (existing !== null) {
    setSignupError(emailInput, errEmail, 'An account with this email already exists.');
    return;
  }

  var emailLower = emailVal.toLowerCase();
  // Demo only, not real security: store only passCode, never the plain password.
  var newStudent = {
    name: nameVal,
    email: emailLower,
    passCode: makePasswordCode(pwVal),
    role: 'student'
  };

  saveStoredUser(newStudent);
  saveSession(newStudent);
  createStarterStudentProfile(nameVal, emailLower);

  window.location.href = ROOT + 'pages/profile.html';
}

document.addEventListener('DOMContentLoaded', function () {
  bindSignupPasswordToggle();
  var form = document.getElementById('signup-form');
  if (form) {
    form.addEventListener('submit', handleSignupSubmit);
  }
});
