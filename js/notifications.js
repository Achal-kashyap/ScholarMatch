/* ==========================================================================
   ScholarMatch — Notifications Script (notifications.js)
   Reads student notifications from sf_notifications and sf_notifications_read.
   ========================================================================== */

var notifFilter = 'all';

function typeLabel(type) {
  if (type === 'deadline') { return 'Deadline'; }
  if (type === 'announcement') { return 'Announcement'; }
  if (type === 'readiness') { return 'Readiness'; }
  if (type === 'profile') { return 'Profile'; }
  return 'Update';
}

function renderNotifications() {
  var list = typeof getNotificationsForAudience === 'function'
    ? getNotificationsForAudience('student')
    : [];
  var mount = document.getElementById('notif-list');
  var empty = document.getElementById('notif-empty');
  var summary = document.getElementById('notif-summary');

  var unread = 0;
  var visible = [];
  var i;
  for (i = 0; i < list.length; i++) {
    if (!list[i].read) { unread = unread + 1; }
    if (notifFilter === 'all') {
      visible.push(list[i]);
    } else if (notifFilter === 'unread' && !list[i].read) {
      visible.push(list[i]);
    } else if (list[i].type === notifFilter) {
      visible.push(list[i]);
    }
  }

  if (summary) {
    summary.textContent = unread + ' unread';
  }

  if (!mount || !empty) {
    return;
  }

  if (visible.length === 0) {
    mount.hidden = true;
    empty.hidden = false;
    return;
  }

  mount.hidden = false;
  empty.hidden = true;
  mount.innerHTML = '';

  for (i = 0; i < visible.length; i++) {
    (function (n) {
      var row = document.createElement('article');
      row.className = 'notif-item' + (n.read ? '' : ' is-unread');

      var body = document.createElement('div');
      body.className = 'notif-body';

      var meta = document.createElement('div');
      meta.className = 'notif-meta';
      var stateTag = document.createElement('strong');
      stateTag.textContent = n.read ? 'Read' : 'Unread';
      var sep1 = document.createElement('span');
      sep1.textContent = '·';
      var tp = document.createElement('span');
      tp.textContent = typeLabel(n.type);
      var sep2 = document.createElement('span');
      sep2.textContent = '·';
      var dt = document.createElement('span');
      dt.className = 'num';
      dt.textContent = n.time || 'Alert';
      meta.appendChild(stateTag);
      meta.appendChild(sep1);
      meta.appendChild(tp);
      meta.appendChild(sep2);
      meta.appendChild(dt);

      var title = document.createElement('div');
      title.className = 'notif-title';
      title.textContent = n.title;

      var msg = document.createElement('p');
      msg.className = 'notif-msg';
      msg.textContent = n.detail;

      body.appendChild(meta);
      body.appendChild(title);
      body.appendChild(msg);

      var actions = document.createElement('div');
      actions.className = 'notif-actions';

      if (n.link && n.link !== 'pages/notifications.html') {
        var view = document.createElement('a');
        view.className = 'btn btn-secondary btn-sm';
        view.href = ROOT + n.link;
        view.textContent = 'Open';
        view.addEventListener('click', function () {
          markNotificationRead(n.id);
        });
        actions.appendChild(view);
      }

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-ghost btn-sm';
      toggleBtn.textContent = n.read ? 'Mark unread' : 'Mark read';
      toggleBtn.addEventListener('click', function () {
        if (n.read) {
          markNotificationUnread(n.id);
        } else {
          markNotificationRead(n.id);
        }
        renderNotifications();
        if (typeof renderNotificationBell === 'function') {
          renderNotificationBell();
        }
        Scholarly.updateSidebarCounts();
      });
      actions.appendChild(toggleBtn);

      row.appendChild(body);
      row.appendChild(actions);
      mount.appendChild(row);
    })(visible[i]);
  }
}

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('notifications');
  if (typeof generateStudentNotifications === 'function') {
    generateStudentNotifications();
  }
  renderNotifications();

  var tabs = document.querySelectorAll('#notif-tabs button');
  var i;
  for (i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function () {
      var j;
      for (j = 0; j < tabs.length; j++) {
        tabs[j].classList.remove('active');
      }
      this.classList.add('active');
      notifFilter = this.getAttribute('data-f');
      renderNotifications();
    });
  }

  var markAllBtn = document.getElementById('notif-mark-all');
  if (markAllBtn) {
    markAllBtn.addEventListener('click', function () {
      markAllNotificationsRead('student');
      renderNotifications();
      if (typeof renderNotificationBell === 'function') {
        renderNotificationBell();
      }
      Scholarly.updateSidebarCounts();
      Scholarly.showToast('All notifications marked read.');
    });
  }
});
