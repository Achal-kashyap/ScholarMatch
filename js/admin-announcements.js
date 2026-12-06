/* ==========================================================================
   ScholarMatch — Admin Announcements Script (admin-announcements.js)
   Publishes announcements to sf_announcements and pushes to student bell.
   ========================================================================== */

// Format a readable timestamp for newly published announcements.
function formatNowLabel() {
  var now = new Date();
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var hours = now.getHours();
  var mins = String(now.getMinutes());
  if (mins.length < 2) {
    mins = '0' + mins;
  }
  return now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear() + ', ' + hours + ':' + mins;
}

// Clear announcement form error messages.
function clearAnnouncementErrors() {
  var titleEl = document.getElementById('ann-title');
  var msgEl = document.getElementById('ann-message');
  var errTitle = document.getElementById('err-ann-title');
  var errMsg = document.getElementById('err-ann-message');

  if (titleEl) { titleEl.classList.remove('has-error'); }
  if (msgEl) { msgEl.classList.remove('has-error'); }
  if (errTitle) { errTitle.textContent = ''; }
  if (errMsg) { errMsg.textContent = ''; }
}

// Render the list of previously published announcements.
function renderPastAnnouncements() {
  var list = typeof getStoredAnnouncements === 'function' ? getStoredAnnouncements() : [];
  var mount = document.getElementById('ann-list');
  var empty = document.getElementById('ann-empty');
  var countEl = document.getElementById('ann-count');

  if (countEl) {
    countEl.textContent = list.length + ' published';
  }
  if (!mount || !empty) {
    return;
  }

  mount.innerHTML = '';
  if (list.length === 0) {
    mount.hidden = true;
    empty.hidden = false;
    return;
  }

  mount.hidden = false;
  empty.hidden = true;

  var i;
  for (i = 0; i < list.length; i++) {
    var ann = list[i];
    var card = document.createElement('article');
    card.className = 'ann-item';

    var title = document.createElement('div');
    title.className = 'ann-item-title';
    title.textContent = ann.title;

    var msg = document.createElement('p');
    msg.className = 'ann-item-msg';
    msg.textContent = ann.message;

    var time = document.createElement('div');
    time.className = 'ann-item-time';
    time.textContent = 'Published ' + (ann.time || 'just now');

    card.appendChild(title);
    card.appendChild(msg);
    card.appendChild(time);
    mount.appendChild(card);
  }
}

// Validate and publish a new announcement to both student and admin bells.
function handleAnnouncementSubmit(event) {
  event.preventDefault();
  clearAnnouncementErrors();

  var titleEl = document.getElementById('ann-title');
  var msgEl = document.getElementById('ann-message');
  var errTitle = document.getElementById('err-ann-title');
  var errMsg = document.getElementById('err-ann-message');

  var titleVal = titleEl.value.trim();
  var msgVal = msgEl.value.trim();
  var hasError = false;

  if (!titleVal) {
    errTitle.textContent = 'Please enter an announcement title.';
    titleEl.classList.add('has-error');
    hasError = true;
  }
  if (!msgVal) {
    errMsg.textContent = 'Please enter a message for students.';
    msgEl.classList.add('has-error');
    hasError = true;
  }
  if (hasError) {
    return;
  }

  var annId = String(Date.now());
  var timeLabel = formatNowLabel();
  var announcement = {
    id: annId,
    title: titleVal,
    message: msgVal,
    time: timeLabel
  };

  var existing = typeof getStoredAnnouncements === 'function' ? getStoredAnnouncements() : [];
  existing.unshift(announcement);
  localStorage.setItem('sf_announcements', JSON.stringify(existing));

  if (typeof addUniqueNotification === 'function') {
    addUniqueNotification({
      id: 'ann-' + annId,
      type: 'announcement',
      title: titleVal,
      detail: msgVal,
      link: 'pages/notifications.html',
      audience: 'student',
      time: timeLabel
    });

    addUniqueNotification({
      id: 'adm-ann-sent-' + annId,
      type: 'announcement-sent',
      title: 'Announcement published: ' + titleVal,
      detail: msgVal,
      link: 'pages/admin/admin-announcements.html',
      audience: 'admin',
      time: timeLabel
    });
  }

  document.getElementById('ann-form').reset();
  renderPastAnnouncements();
  if (typeof renderNotificationBell === 'function') {
    renderNotificationBell();
  }
  Scholarly.showToast('Announcement published to student notifications.');
}

document.addEventListener('DOMContentLoaded', function () {
  renderPastAnnouncements();
  var form = document.getElementById('ann-form');
  if (form) {
    form.addEventListener('submit', handleAnnouncementSubmit);
  }
});
