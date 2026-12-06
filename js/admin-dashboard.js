/* ==========================================================================
   ScholarMatch — Admin Dashboard Script (admin-dashboard.js)
   ========================================================================== */

var resetDashArmed = false;

// Read announcements count from LocalStorage.
function getAnnouncementCount() {
  if (typeof getStoredAnnouncements === 'function') {
    return getStoredAnnouncements().length;
  }
  return 0;
}

// Compute days since a YYYY-MM-DD date string.
function daysSinceVerified(dateStr) {
  if (typeof getDaysSinceDate === 'function') {
    return getDaysSinceDate(dateStr);
  }
  return 0;
}

// Render KPI totals and the items needing attention list.
function renderAdminDashboard() {
  var allList = Scholarly.getJoinedScholarships(true);
  var activeList = [];
  var archivedCount = 0;
  var closingSoonCount = 0;
  var expiredCount = 0;
  var attentionItems = [];
  var i;

  for (i = 0; i < allList.length; i++) {
    var sch = allList[i];
    if (sch.archived) {
      archivedCount = archivedCount + 1;
      continue;
    }
    activeList.push(sch);

    var daysLeft = Scholarly.getDaysRemaining(sch.deadline);
    var daysUnverified = daysSinceVerified(sch.lastVerified);
    var issueKey = '';
    var issueText = '';

    if (daysLeft < 0) {
      expiredCount = expiredCount + 1;
      issueKey = 'ineligible';
      issueText = 'Expired ' + Math.abs(daysLeft) + 'd ago';
    } else if (daysLeft <= 14) {
      closingSoonCount = closingSoonCount + 1;
      issueKey = 'verify';
      issueText = Scholarly.getDeadlineLabel(sch.deadline);
    }

    if (daysUnverified > 30) {
      if (!issueText) {
        issueKey = 'verify';
        issueText = 'Unverified ' + daysUnverified + 'd';
      } else {
        issueText = issueText + ' · Unverified ' + daysUnverified + 'd';
      }
    }

    if (issueText) {
      attentionItems.push({
        sch: sch,
        issueKey: issueKey,
        issueText: issueText
      });
    }
  }

  document.getElementById('adm-kpi-total').textContent = String(activeList.length);
  document.getElementById('adm-kpi-archived').textContent = archivedCount + ' archived';
  document.getElementById('adm-kpi-closing').textContent = String(closingSoonCount);
  document.getElementById('adm-kpi-expired').textContent = String(expiredCount);
  document.getElementById('adm-kpi-announcements').textContent = String(getAnnouncementCount());

  var listEl = document.getElementById('adm-attention-list');
  var emptyEl = document.getElementById('adm-attention-empty');
  listEl.innerHTML = '';

  if (attentionItems.length === 0) {
    listEl.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  listEl.hidden = false;
  emptyEl.hidden = true;

  for (i = 0; i < attentionItems.length; i++) {
    var entry = attentionItems[i];
    var row = document.createElement('div');
    row.className = 'attention-row';

    var info = document.createElement('div');
    info.className = 'attention-info';

    var title = document.createElement('div');
    title.className = 'attention-title';
    title.textContent = entry.sch.name;

    var meta = document.createElement('div');
    meta.className = 'attention-meta';
    meta.textContent = entry.sch.provider + ' · Deadline: ' + Scholarly.formatDate(entry.sch.deadline) + ' · Verified: ' + Scholarly.formatDate(entry.sch.lastVerified);

    info.appendChild(title);
    info.appendChild(meta);

    var actions = document.createElement('div');
    actions.className = 'attention-actions';
    actions.appendChild(Scholarly.createStatusElement(entry.issueKey, entry.issueText));

    var editLink = document.createElement('a');
    editLink.className = 'btn btn-secondary btn-sm';
    editLink.href = 'admin-scholarships.html?edit=' + encodeURIComponent(entry.sch.id);
    editLink.textContent = 'Edit';
    actions.appendChild(editLink);

    row.appendChild(info);
    row.appendChild(actions);
    listEl.appendChild(row);
  }
}

// Reset admin scholarship edits and announcements back to demo defaults.
function bindAdminDashboardReset() {
  var resetBtn = document.getElementById('admin-reset-demo');
  if (!resetBtn) {
    return;
  }
  resetBtn.addEventListener('click', function () {
    if (!resetDashArmed) {
      resetDashArmed = true;
      resetBtn.textContent = 'Click again to confirm reset';
      Scholarly.showToast('Click once more to reset demo scholarship edits.');
      setTimeout(function () {
        resetDashArmed = false;
        resetBtn.textContent = 'Reset demo data';
      }, 4000);
      return;
    }
    localStorage.removeItem('sf_admin_scholarships');
    localStorage.removeItem('sf_announcements');
    localStorage.removeItem('sf_notifications');
    localStorage.removeItem('sf_notifications_read');
    resetDashArmed = false;
    resetBtn.textContent = 'Reset demo data';
    renderAdminDashboard();
    if (typeof renderNotificationBell === 'function') {
      renderNotificationBell();
    }
    Scholarly.showToast('Demo data reset to defaults.');
  });
}

document.addEventListener('DOMContentLoaded', function () {
  renderAdminDashboard();
  bindAdminDashboardReset();
});
