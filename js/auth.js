/* ==========================================================================
   ScholarMatch — Session & Role Auth Helper (auth.js)
   Demo only: all checks happen in the browser using LocalStorage.
   Loaded in <head> without defer after <script>var ROOT = "...";</script>.
   ========================================================================== */

var SF_SESSION_KEY = 'sf_session';
var SF_USERS_KEY = 'sf_users';
var SF_NEXT_KEY = 'sf_next';
var SF_AUTH_MSG_KEY = 'sf_auth_msg';
var SF_SESSION_HOURS = 8;
var activeRequiredRole = null;

// Demo only, not real security: turn password characters into a simple number.
function makePasswordCode(text) {
  var total = 7;
  var i;
  for (i = 0; i < text.length; i++) {
    total = (total * 31 + text.charCodeAt(i)) % 1000000007;
  }
  return total;
}

// Read the current session from LocalStorage and clear it if expired.
function getSession() {
  var text = localStorage.getItem(SF_SESSION_KEY);
  if (text === null) {
    return null;
  }
  try {
    var session = JSON.parse(text);
    if (!session || !session.role || !session.expiresAt) {
      localStorage.removeItem(SF_SESSION_KEY);
      return null;
    }
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SF_SESSION_KEY);
      return null;
    }
    return session;
  } catch (err) {
    localStorage.removeItem(SF_SESSION_KEY);
    return null;
  }
}

// Save an 8-hour session object for the logged-in user.
function saveSession(user) {
  var expiresAt = Date.now() + SF_SESSION_HOURS * 60 * 60 * 1000;
  var session = {
    id: user.id || null,
    name: user.name,
    email: user.email,
    role: user.role,
    token: user.token || null,
    expiresAt: expiresAt
  };
  localStorage.setItem(SF_SESSION_KEY, JSON.stringify(session));
  return session;
}

// Read student accounts created through the signup form.
function getStoredUsers() {
  var text = localStorage.getItem(SF_USERS_KEY);
  if (text === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(text);
    if (parsed && typeof parsed.length === 'number') {
      return parsed;
    }
    return [];
  } catch (err) {
    return [];
  }
}

// Save a newly signed-up student account (without storing the plain password).
function saveStoredUser(userRecord) {
  var list = getStoredUsers();
  list.push(userRecord);
  localStorage.setItem(SF_USERS_KEY, JSON.stringify(list));
}

// Find a user by email across demoUsers and signed-up student accounts.
function findUserByEmail(email) {
  var target = email.trim().toLowerCase();
  var i;
  if (typeof demoUsers !== 'undefined') {
    for (i = 0; i < demoUsers.length; i++) {
      if (demoUsers[i].email.toLowerCase() === target) {
        return demoUsers[i];
      }
    }
  }
  var stored = getStoredUsers();
  for (i = 0; i < stored.length; i++) {
    if (stored[i].email.toLowerCase() === target) {
      return stored[i];
    }
  }
  return null;
}

// Return the home page path (relative to ROOT) for a user role.
function getHomePageForRole(role) {
  if (role === 'admin') {
    return 'pages/admin/admin-dashboard.html';
  }
  return 'pages/dashboard.html';
}

// Extract a relative path under ROOT from a saved pathname and query string.
function getRelativeNextPath(rawPath) {
  if (!rawPath) {
    return '';
  }
  var adminIdx = rawPath.indexOf('/pages/admin/');
  if (adminIdx !== -1) {
    return rawPath.substring(adminIdx + 1);
  }
  var pagesIdx = rawPath.indexOf('/pages/');
  if (pagesIdx !== -1) {
    return rawPath.substring(pagesIdx + 1);
  }
  if (rawPath.indexOf('pages/') === 0) {
    return rawPath;
  }
  return '';
}

// Check whether the given role is allowed to open a target path.
function isRoleAllowedForPath(role, relPath) {
  if (!relPath) {
    return false;
  }
  if (relPath.indexOf('pages/admin/') === 0) {
    return role === 'admin';
  }
  var studentPages = [
    'dashboard.html',
    'profile.html',
    'matches.html',
    'scholarship-details.html',
    'why-you-match.html',
    'compare.html',
    'saved.html',
    'deadlines.html',
    'readiness.html',
    'applications.html',
    'ai-assistant.html',
    'notifications.html',
    'settings.html'
  ];
  var i;
  for (i = 0; i < studentPages.length; i++) {
    if (relPath.indexOf('pages/' + studentPages[i]) === 0) {
      return role === 'student';
    }
  }
  return true;
}

// Redirect to sf_next if allowed for the role, or to the role home page.
function redirectByRole(role, useNext) {
  var nextRaw = localStorage.getItem(SF_NEXT_KEY);
  localStorage.removeItem(SF_NEXT_KEY);
  if (useNext && nextRaw) {
    var relNext = getRelativeNextPath(nextRaw);
    if (relNext && isRoleAllowedForPath(role, relNext)) {
      window.location.href = ROOT + relNext;
      return;
    }
  }
  window.location.href = ROOT + getHomePageForRole(role);
}

// Protect a page so only users with the matching role can view it.
function requireRole(role) {
  activeRequiredRole = role;
  var session = getSession();
  if (session === null || session.role !== role) {
    document.documentElement.classList.add('auth-pending');
    localStorage.setItem(SF_NEXT_KEY, window.location.pathname + window.location.search);
    localStorage.setItem(SF_AUTH_MSG_KEY, 'Please log in to open this page');
    window.location.href = ROOT + 'pages/login.html';
    return;
  }
  document.documentElement.classList.remove('auth-pending');
}

// Send already logged-in users away from login and signup pages.
function redirectIfLoggedIn() {
  var session = getSession();
  if (session !== null) {
    document.documentElement.classList.add('auth-pending');
    localStorage.removeItem(SF_AUTH_MSG_KEY);
    window.location.href = ROOT + getHomePageForRole(session.role);
    return;
  }
  document.documentElement.classList.remove('auth-pending');
}

// Clear the session and return to the public home page.
function logout() {
  localStorage.removeItem(SF_SESSION_KEY);
  localStorage.removeItem(SF_NEXT_KEY);
  localStorage.removeItem(SF_AUTH_MSG_KEY);
  window.location.href = ROOT + 'index.html';
}

// Re-check protected pages when returning via browser Back/Forward cache.
window.addEventListener('pageshow', function () {
  if (activeRequiredRole !== null) {
    requireRole(activeRequiredRole);
  }
});
