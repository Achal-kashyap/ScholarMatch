/* ==========================================================================
   ScholarMatch — Notification Bell & Role Alerts (notify.js)
   Stores notifications in sf_notifications and read IDs in sf_notifications_read.
   ========================================================================== */

var SF_NOTIF_KEY = 'sf_notifications';
var SF_NOTIF_READ_KEY = 'sf_notifications_read';
var SF_ANNOUNCEMENTS_KEY = 'sf_announcements';

// Read all notifications from LocalStorage.
function getStoredNotifications() {
  var text = localStorage.getItem(SF_NOTIF_KEY);
  if (text === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(text);
    return parsed && typeof parsed.length === 'number' ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Save notifications array to LocalStorage.
function saveStoredNotifications(list) {
  localStorage.setItem(SF_NOTIF_KEY, JSON.stringify(list));
}

// Read the list of notification IDs already marked as read.
function getReadNotificationIds() {
  var text = localStorage.getItem(SF_NOTIF_READ_KEY);
  if (text === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(text);
    return parsed && typeof parsed.length === 'number' ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Save the list of read notification IDs.
function saveReadNotificationIds(ids) {
  localStorage.setItem(SF_NOTIF_READ_KEY, JSON.stringify(ids));
}

// Check if a notification ID is in the read list.
function isNotificationRead(id, readIds) {
  var i;
  for (i = 0; i < readIds.length; i++) {
    if (readIds[i] === id) {
      return true;
    }
  }
  return false;
}

// Add a notification only if its ID does not already exist.
function addUniqueNotification(item) {
  var list = getStoredNotifications();
  var i;
  for (i = 0; i < list.length; i++) {
    if (list[i].id === item.id) {
      return false;
    }
  }
  list.unshift(item);
  saveStoredNotifications(list);
  return true;
}

// Remove a stale notification by ID if it no longer applies.
function removeNotificationById(id) {
  var list = getStoredNotifications();
  var next = [];
  var i;
  var changed = false;
  for (i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      changed = true;
    } else {
      next.push(list[i]);
    }
  }
  if (changed) {
    saveStoredNotifications(next);
  }
}

// Mark a single notification ID as read.
function markNotificationRead(id) {
  var readIds = getReadNotificationIds();
  if (!isNotificationRead(id, readIds)) {
    readIds.push(id);
    saveReadNotificationIds(readIds);
  }
}

// Mark a single notification ID as unread.
function markNotificationUnread(id) {
  var readIds = getReadNotificationIds();
  var next = [];
  var i;
  for (i = 0; i < readIds.length; i++) {
    if (readIds[i] !== id) {
      next.push(readIds[i]);
    }
  }
  saveReadNotificationIds(next);
}

// Mark every notification for the given audience as read.
function markAllNotificationsRead(audience) {
  var list = getNotificationsForAudience(audience);
  var readIds = getReadNotificationIds();
  var i;
  for (i = 0; i < list.length; i++) {
    if (!isNotificationRead(list[i].id, readIds)) {
      readIds.push(list[i].id);
    }
  }
  saveReadNotificationIds(readIds);
}

// Return notifications belonging to the given role audience.
function getNotificationsForAudience(audience) {
  var all = getStoredNotifications();
  var readIds = getReadNotificationIds();
  var result = [];
  var i;
  for (i = 0; i < all.length; i++) {
    if (all[i].audience === audience) {
      result.push({
        id: all[i].id,
        type: all[i].type,
        title: all[i].title,
        detail: all[i].detail,
        link: all[i].link,
        audience: all[i].audience,
        time: all[i].time,
        read: isNotificationRead(all[i].id, readIds)
      });
    }
  }
  return result;
}

// Count unread notifications for a given role audience.
function getUnreadCountForAudience(audience) {
  var list = getNotificationsForAudience(audience);
  var count = 0;
  var i;
  for (i = 0; i < list.length; i++) {
    if (!list[i].read) {
      count = count + 1;
    }
  }
  return count;
}

// Read saved admin announcements from LocalStorage.
function getStoredAnnouncements() {
  var text = localStorage.getItem(SF_ANNOUNCEMENTS_KEY);
  if (text === null) {
    return [];
  }
  try {
    var parsed = JSON.parse(text);
    return parsed && typeof parsed.length === 'number' ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Calculate days elapsed since a YYYY-MM-DD date string.
function getDaysSinceDate(dateStr) {
  if (!dateStr) {
    return 0;
  }
  var parts = dateStr.split('-');
  if (parts.length !== 3) {
    return 0;
  }
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  var past = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  past.setHours(0, 0, 0, 0);
  var diffMs = today.getTime() - past.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// Find a scholarship object by ID from a list.
function findScholarshipInList(list, id) {
  var i;
  for (i = 0; i < list.length; i++) {
    if (list[i].id === id) {
      return list[i];
    }
  }
  return null;
}

// Generate student alerts on login and page load without duplicates.
function generateStudentNotifications() {
  if (typeof Scholarly === 'undefined') {
    return;
  }
  var scholarships = Scholarly.getJoinedScholarships(false);
  var savedIds = Scholarly.getSavedIds();
  var profile = Scholarly.getProfile();
  var docsState = Scholarly.getDocsState();
  var comp = Scholarly.getProfileCompletion(profile);
  var i;
  var j;

  // 1. Profile not complete
  if (comp.percent < 100) {
    addUniqueNotification({
      id: 'stu-profile-incomplete',
      type: 'profile',
      title: 'Profile not complete (' + comp.percent + '%)',
      detail: 'Finish your profile details to check every eligibility rule.',
      link: 'pages/profile.html',
      audience: 'student',
      time: 'Profile check'
    });
  } else {
    removeNotificationById('stu-profile-incomplete');
  }

  // 2. Saved scholarship closing within 7 days & missing documents
  for (i = 0; i < savedIds.length; i++) {
    var sch = findScholarshipInList(scholarships, savedIds[i]);
    if (sch === null) {
      continue;
    }
    var daysLeft = Scholarly.getDaysRemaining(sch.deadline);
    if (daysLeft >= 0 && daysLeft <= 7) {
      addUniqueNotification({
        id: 'stu-closing-' + sch.id,
        type: 'deadline',
        title: 'Closing soon: ' + sch.name,
        detail: daysLeft === 0 ? 'Deadline is today.' : 'Closes in ' + daysLeft + ' day(s) on ' + Scholarly.formatDate(sch.deadline) + '.',
        link: 'pages/scholarship-details.html?id=' + encodeURIComponent(sch.id),
        audience: 'student',
        time: 'Deadline alert'
      });
    }

    var reqDocs = sch.documents || [];
    var missingCount = 0;
    for (j = 0; j < reqDocs.length; j++) {
      if (!docsState[reqDocs[j]]) {
        missingCount = missingCount + 1;
      }
    }
    if (missingCount > 0) {
      addUniqueNotification({
        id: 'stu-docs-' + sch.id,
        type: 'readiness',
        title: 'Documents missing: ' + sch.name,
        detail: missingCount + ' required document(s) still marked missing in your checklist.',
        link: 'pages/readiness.html?id=' + encodeURIComponent(sch.id),
        audience: 'student',
        time: 'Readiness check'
      });
    }
  }

  // 3. Admin announcements
  var announcements = getStoredAnnouncements();
  for (i = 0; i < announcements.length; i++) {
    var ann = announcements[i];
    addUniqueNotification({
      id: 'ann-' + ann.id,
      type: 'announcement',
      title: ann.title,
      detail: ann.message,
      link: 'pages/notifications.html',
      audience: 'student',
      time: ann.time || 'Announcement'
    });
  }
}

// Generate admin alerts for unverified (30+ days) and expired scholarships.
function generateAdminNotifications() {
  if (typeof Scholarly === 'undefined') {
    return;
  }
  var scholarships = Scholarly.getJoinedScholarships(false);
  var i;
  for (i = 0; i < scholarships.length; i++) {
    var sch = scholarships[i];
    var daysSinceVerified = getDaysSinceDate(sch.lastVerified);
    if (daysSinceVerified > 30) {
      addUniqueNotification({
        id: 'adm-unverified-' + sch.id,
        type: 'verify',
        title: 'Unverified for ' + daysSinceVerified + ' days: ' + sch.name,
        detail: 'Last verified on ' + Scholarly.formatDate(sch.lastVerified) + '. Review and update record.',
        link: 'pages/admin/admin-scholarships.html?edit=' + encodeURIComponent(sch.id),
        audience: 'admin',
        time: 'Verification due'
      });
    }
    var daysLeft = Scholarly.getDaysRemaining(sch.deadline);
    if (daysLeft < 0) {
      addUniqueNotification({
        id: 'adm-expired-' + sch.id,
        type: 'expired',
        title: 'Past deadline: ' + sch.name,
        detail: 'Closed on ' + Scholarly.formatDate(sch.deadline) + '. Archive or update deadline.',
        link: 'pages/admin/admin-scholarships.html?edit=' + encodeURIComponent(sch.id),
        audience: 'admin',
        time: 'Expired'
      });
    }
  }
}

// Ensure notifications exist for the active user role.
function syncNotificationsForSession(session) {
  if (!session) {
    return;
  }
  if (session.role === 'admin') {
    generateAdminNotifications();
  } else if (session.role === 'student') {
    generateStudentNotifications();
  }
}

// Format badge count: hide at 0, cap at "9+".
function formatBellCount(unread) {
  if (unread <= 0) {
    return '';
  }
  if (unread > 9) {
    return '9+';
  }
  return String(unread);
}

// Build and mount the notification bell and dropdown inside #nav-bell-mount.
function renderNotificationBell() {
  var mount = document.getElementById('nav-bell-mount');
  if (!mount || typeof getSession !== 'function') {
    return;
  }
  var session = getSession();
  if (session === null) {
    mount.innerHTML = '';
    return;
  }

  syncNotificationsForSession(session);

  var base = typeof ROOT !== 'undefined' ? ROOT : '';
  var audience = session.role === 'admin' ? 'admin' : 'student';
  var items = getNotificationsForAudience(audience);
  var unread = getUnreadCountForAudience(audience);

  mount.innerHTML = '';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-bell-btn';
  btn.id = 'nav-bell-btn';
  btn.setAttribute('aria-label', 'Notifications, ' + unread + ' unread');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-haspopup', 'true');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';

  var badge = document.createElement('span');
  badge.className = 'nav-bell-badge';
  badge.id = 'nav-bell-badge';
  badge.textContent = formatBellCount(unread);
  badge.hidden = unread === 0;
  btn.appendChild(badge);

  var dropdown = document.createElement('div');
  dropdown.className = 'nav-bell-dropdown';
  dropdown.id = 'nav-bell-dropdown';
  dropdown.setAttribute('role', 'region');
  dropdown.setAttribute('aria-label', 'Notifications');
  dropdown.hidden = true;

  var head = document.createElement('div');
  head.className = 'bell-drop-head';
  var headTitle = document.createElement('strong');
  headTitle.textContent = 'Notifications';
  var markAllBtn = document.createElement('button');
  markAllBtn.type = 'button';
  markAllBtn.className = 'bell-mark-all';
  markAllBtn.textContent = 'Mark all as read';
  markAllBtn.addEventListener('click', function () {
    markAllNotificationsRead(audience);
    renderNotificationBell();
    if (typeof Scholarly !== 'undefined' && typeof Scholarly.updateSidebarCounts === 'function') {
      Scholarly.updateSidebarCounts();
    }
    if (typeof renderNotifications === 'function') {
      renderNotifications();
    }
  });
  head.appendChild(headTitle);
  head.appendChild(markAllBtn);
  dropdown.appendChild(head);

  if (items.length === 0) {
    var empty = document.createElement('div');
    empty.className = 'bell-drop-empty';
    empty.textContent = 'You are all caught up.';
    dropdown.appendChild(empty);
  } else {
    var listEl = document.createElement('div');
    listEl.className = 'bell-drop-list';
    var i;
    var limit = items.length < 8 ? items.length : 8;
    for (i = 0; i < limit; i++) {
      (function (notif) {
        var row = document.createElement('button');
        row.type = 'button';
        row.className = 'bell-drop-item' + (notif.read ? '' : ' is-unread');

        var dot = document.createElement('span');
        dot.className = 'bell-item-dot';
        dot.setAttribute('aria-hidden', 'true');

        var body = document.createElement('span');
        body.className = 'bell-item-body';

        var titleEl = document.createElement('span');
        titleEl.className = 'bell-item-title';
        titleEl.textContent = notif.title;

        var detailEl = document.createElement('span');
        detailEl.className = 'bell-item-detail';
        detailEl.textContent = notif.detail;

        var timeEl = document.createElement('span');
        timeEl.className = 'bell-item-time';
        timeEl.textContent = notif.time || 'Alert';

        body.appendChild(titleEl);
        body.appendChild(detailEl);
        body.appendChild(timeEl);
        row.appendChild(dot);
        row.appendChild(body);

        row.addEventListener('click', function () {
          markNotificationRead(notif.id);
          window.location.href = base + notif.link;
        });

        listEl.appendChild(row);
      })(items[i]);
    }
    dropdown.appendChild(listEl);
  }

  var foot = document.createElement('div');
  foot.className = 'bell-drop-foot';
  var viewAll = document.createElement('a');
  viewAll.className = 'bell-view-all';
  viewAll.href = audience === 'admin'
    ? base + 'pages/admin/admin-announcements.html'
    : base + 'pages/notifications.html';
  viewAll.textContent = 'View all';
  foot.appendChild(viewAll);
  dropdown.appendChild(foot);

  btn.addEventListener('click', function (event) {
    event.stopPropagation();
    var isOpen = !dropdown.hidden;
    dropdown.hidden = isOpen;
    btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });

  mount.appendChild(btn);
  mount.appendChild(dropdown);
}

// Bind document-wide outside click and Escape handlers once.
var bellListenersBound = false;
function bindBellGlobalClose() {
  if (bellListenersBound) {
    return;
  }
  bellListenersBound = true;

  document.addEventListener('click', function (event) {
    var mount = document.getElementById('nav-bell-mount');
    var dropdown = document.getElementById('nav-bell-dropdown');
    var btn = document.getElementById('nav-bell-btn');
    if (mount && dropdown && !dropdown.hidden && !mount.contains(event.target)) {
      dropdown.hidden = true;
      if (btn) { btn.setAttribute('aria-expanded', 'false'); }
    }
  });

  document.addEventListener('keydown', function (event) {
    var dropdown = document.getElementById('nav-bell-dropdown');
    var btn = document.getElementById('nav-bell-btn');
    if (event.key === 'Escape' && dropdown && !dropdown.hidden) {
      dropdown.hidden = true;
      if (btn) { btn.setAttribute('aria-expanded', 'false'); }
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  bindBellGlobalClose();
  renderNotificationBell();
  if (typeof Scholarly !== 'undefined' && typeof Scholarly.updateSidebarCounts === 'function') {
    Scholarly.updateSidebarCounts();
  }
});
