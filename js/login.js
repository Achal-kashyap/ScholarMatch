/* ==========================================================================
   ScholarMatch — Login Page Script (login.js)
   Demo only: validates against demoUsers and LocalStorage sf_users.
   ========================================================================== */

var selectedLoginRole = 'student';

// Show any redirect message saved when a protected page sent the user here.
function showLoginBanner() {
  var banner = document.getElementById('login-auth-msg');
  var msg = localStorage.getItem(SF_AUTH_MSG_KEY);
  if (!banner) {
    return;
  }
  if (msg) {
    banner.textContent = msg;
    banner.hidden = false;
    localStorage.removeItem(SF_AUTH_MSG_KEY);
  } else {
    banner.textContent = '';
    banner.hidden = true;
  }
}

// Clear all validation error states on the login form.
function clearLoginErrors() {
  var emailInput = document.getElementById('login-email');
  var pwInput = document.getElementById('login-password');
  var errEmail = document.getElementById('login-err-email');
  var errPw = document.getElementById('login-err-pw');

  if (errEmail) { errEmail.textContent = ''; }
  if (errPw) { errPw.textContent = ''; }
  if (emailInput) { emailInput.classList.remove('has-error'); }
  if (pwInput) { pwInput.classList.remove('has-error'); }
}

// Display an error message next to the given field.
function setLoginError(inputEl, errEl, message) {
  if (errEl) { errEl.textContent = message; }
  if (inputEl) { inputEl.classList.add('has-error'); }
}

// Switch between the Student and Admin login tabs.
function setLoginRoleTab(role) {
  selectedLoginRole = role === 'admin' ? 'admin' : 'student';

  var studentTab = document.getElementById('tab-student');
  var adminTab = document.getElementById('tab-admin');
  var studentDemoBtn = document.getElementById('fill-demo-login');
  var adminDemoBtn = document.getElementById('fill-demo-admin');
  var signupSwitch = document.getElementById('login-signup-switch');
  var emailInput = document.getElementById('login-email');

  if (studentTab && adminTab) {
    var isStudent = selectedLoginRole === 'student';
    studentTab.classList.toggle('active', isStudent);
    adminTab.classList.toggle('active', !isStudent);
    studentTab.setAttribute('aria-selected', isStudent ? 'true' : 'false');
    adminTab.setAttribute('aria-selected', !isStudent ? 'true' : 'false');
  }

  if (studentDemoBtn) { studentDemoBtn.hidden = selectedLoginRole !== 'student'; }
  if (adminDemoBtn) { adminDemoBtn.hidden = selectedLoginRole !== 'admin'; }
  if (signupSwitch) { signupSwitch.hidden = selectedLoginRole === 'admin'; }
  if (emailInput) {
    emailInput.placeholder = selectedLoginRole === 'admin'
      ? 'admin@scholarmatch.demo'
      : 'student@scholarmatch.demo';
  }

  clearLoginErrors();
}

// Toggle password input visibility between hidden and plain text.
function bindLoginPasswordToggle() {
  var pwInput = document.getElementById('login-password');
  var toggleBtn = document.getElementById('toggle-login-pw');
  if (!toggleBtn || !pwInput) {
    return;
  }
  toggleBtn.addEventListener('click', function () {
    var isHidden = pwInput.type === 'password';
    pwInput.type = isHidden ? 'text' : 'password';
    toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
    toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
  });
}

// Keep the student profile in LocalStorage aligned with the signed-in student.
function syncProfileForStudent(user) {
  if (user.role !== 'student' || typeof Scholarly === 'undefined') {
    return;
  }
  if (user.email.toLowerCase() === 'student@scholarmatch.demo') {
    Scholarly.saveProfile({
      fullName: 'Ravi Patel',
      email: 'student@scholarmatch.demo',
      state: 'Gujarat',
      gender: 'Male',
      course: 'B.Tech',
      stream: 'Computer Engineering',
      year: '2nd Year',
      marks10: 82,
      marks12: 82,
      collegeName: 'Government Engineering College, Gujarat',
      collegeType: 'Government',
      income: 350000,
      category: 'OBC',
      hasIncomeCert: 'needs-check',
      hasDomicileCert: 'yes',
      hasCasteCert: 'yes',
      hasIdentityDoc: 'yes',
      hasBankAccount: 'yes',
      isDemoProfile: true
    });
    return;
  }
  var profile = Scholarly.getProfile();
  if (!profile.email || profile.email.toLowerCase() !== user.email.toLowerCase()) {
    profile.fullName = user.name;
    profile.email = user.email;
    profile.isDemoProfile = false;
    Scholarly.saveProfile(profile);
  }
}

// Complete sign-in after a short delay so the button state is visible.
function finishLoginWithDelay(user) {
  var submitBtn = document.getElementById('login-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';
  }
  setTimeout(function () {
    saveSession(user);
    syncProfileForStudent(user);
    redirectByRole(user.role, true);
  }, 500);
}

// Fill the email and password fields from the Demo accounts box.
function fillDemoCredentials(role, email, password) {
  setLoginRoleTab(role);
  var emailInput = document.getElementById('login-email');
  var pwInput = document.getElementById('login-password');
  if (emailInput) { emailInput.value = email; }
  if (pwInput) { pwInput.value = password; }
  clearLoginErrors();
}

// Validate the login form against demoUsers and sf_users.
function handleLoginSubmit(event) {
  event.preventDefault();
  clearLoginErrors();

  var emailInput = document.getElementById('login-email');
  var pwInput = document.getElementById('login-password');
  var errEmail = document.getElementById('login-err-email');
  var errPw = document.getElementById('login-err-pw');

  var emailVal = emailInput.value.trim();
  var pwVal = pwInput.value;
  var hasError = false;

  if (!emailVal) {
    setLoginError(emailInput, errEmail, 'Please enter your email.');
    hasError = true;
  } else if (emailVal.indexOf('@') === -1 || emailVal.indexOf('.') === -1) {
    setLoginError(emailInput, errEmail, 'Please enter a valid email address.');
    hasError = true;
  }

  if (!pwVal) {
    setLoginError(pwInput, errPw, 'Please enter your password.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  var user = findUserByEmail(emailVal);
  if (user === null || user.passCode !== makePasswordCode(pwVal)) {
    setLoginError(pwInput, errPw, 'Email or password is not correct.');
    return;
  }

  if (user.role !== selectedLoginRole) {
    if (selectedLoginRole === 'admin') {
      setLoginError(emailInput, errEmail, 'This account is not an admin account.');
    } else {
      setLoginError(emailInput, errEmail, 'This account is not a student account.');
    }
    return;
  }

  finishLoginWithDelay(user);
}

// Log in immediately using one of the built-in sample accounts.
function loginAsSampleRole(role) {
  var targetEmail = role === 'admin' ? 'admin@scholarmatch.demo' : 'student@scholarmatch.demo';
  var user = findUserByEmail(targetEmail);
  if (user === null) {
    return;
  }
  finishLoginWithDelay(user);
}

document.addEventListener('DOMContentLoaded', function () {
  showLoginBanner();
  bindLoginPasswordToggle();

  var studentTab = document.getElementById('tab-student');
  var adminTab = document.getElementById('tab-admin');
  var form = document.getElementById('login-form');
  var sampleStudentBtn = document.getElementById('fill-demo-login');
  var sampleAdminBtn = document.getElementById('fill-demo-admin');
  var fillStudentBtn = document.getElementById('demo-fill-student');
  var fillAdminBtn = document.getElementById('demo-fill-admin');

  if (studentTab) {
    studentTab.addEventListener('click', function () {
      setLoginRoleTab('student');
    });
  }
  if (adminTab) {
    adminTab.addEventListener('click', function () {
      setLoginRoleTab('admin');
    });
  }
  if (form) {
    form.addEventListener('submit', handleLoginSubmit);
  }
  if (sampleStudentBtn) {
    sampleStudentBtn.addEventListener('click', function () {
      loginAsSampleRole('student');
    });
  }
  if (sampleAdminBtn) {
    sampleAdminBtn.addEventListener('click', function () {
      loginAsSampleRole('admin');
    });
  }
  if (fillStudentBtn) {
    fillStudentBtn.addEventListener('click', function () {
      fillDemoCredentials('student', 'student@scholarmatch.demo', 'Student@123');
    });
  }
  if (fillAdminBtn) {
    fillAdminBtn.addEventListener('click', function () {
      fillDemoCredentials('admin', 'admin@scholarmatch.demo', 'Admin@123');
    });
  }
});
