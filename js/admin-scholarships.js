/* ==========================================================================
   ScholarMatch — Admin Scholarships Script (admin-scholarships.js)
   Edits are stored in sf_admin_scholarships and joined to data/scholarships.js.
   ========================================================================== */

var resetSchArmed = false;

// Split comma-separated text into a clean non-empty string array.
function parseCsvList(text) {
  var parts = text.split(',');
  var out = [];
  var i;
  for (i = 0; i < parts.length; i++) {
    var trimmed = parts[i].trim();
    if (trimmed) {
      out.push(trimmed);
    }
  }
  return out;
}

// Clear all validation error messages on the scholarship form.
function clearScholarshipFormErrors() {
  var ids = [
    'sch-name', 'sch-provider', 'sch-type', 'sch-amount',
    'sch-deadline', 'sch-min-marks', 'sch-max-income', 'sch-courses',
    'sch-categories', 'sch-states', 'sch-verified', 'sch-documents',
    'sch-bank-note', 'sch-url'
  ];
  var i;
  for (i = 0; i < ids.length; i++) {
    var inputEl = document.getElementById(ids[i]);
    var errEl = document.getElementById('err-' + ids[i]);
    if (inputEl) { inputEl.classList.remove('has-error'); }
    if (errEl) { errEl.textContent = ''; }
  }
}

// Mark one field invalid with an error message next to the field.
function setScholarshipFieldError(fieldId, message) {
  var inputEl = document.getElementById(fieldId);
  var errEl = document.getElementById('err-' + fieldId);
  if (inputEl) { inputEl.classList.add('has-error'); }
  if (errEl) { errEl.textContent = message; }
}

// Show the form card either for adding a new scholarship or editing one.
function openScholarshipForm(sch) {
  clearScholarshipFormErrors();
  var card = document.getElementById('sch-form-card');
  var titleEl = document.getElementById('sch-form-title');
  var editIdEl = document.getElementById('sch-edit-id');

  if (sch) {
    titleEl.textContent = 'Edit scholarship';
    editIdEl.value = sch.id;
    document.getElementById('sch-name').value = sch.name || '';
    document.getElementById('sch-provider').value = sch.provider || '';
    document.getElementById('sch-type').value = sch.type || '';
    document.getElementById('sch-amount').value = sch.amount || '';
    document.getElementById('sch-deadline').value = sch.deadline || '';
    var minMarks = sch.eligibility ? (sch.eligibility.min12th || sch.eligibility.min10th || '') : '';
    var maxInc = sch.eligibility ? (sch.eligibility.maxIncome || '') : '';
    document.getElementById('sch-min-marks').value = minMarks;
    document.getElementById('sch-max-income').value = maxInc;
    document.getElementById('sch-courses').value = sch.eligibility && sch.eligibility.courses ? sch.eligibility.courses.join(', ') : '';
    document.getElementById('sch-categories').value = sch.eligibility && sch.eligibility.categories ? sch.eligibility.categories.join(', ') : '';
    document.getElementById('sch-states').value = sch.eligibility && sch.eligibility.states ? sch.eligibility.states.join(', ') : '';
    document.getElementById('sch-documents').value = sch.documents ? sch.documents.join(', ') : '';
    document.getElementById('sch-bank-note').value = sch.bankNote || 'Requires active bank account in student name.';
    document.getElementById('sch-url').value = sch.applyUrl || sch.officialSource || '';
    document.getElementById('sch-verified').value = sch.lastVerified || '';
  } else {
    titleEl.textContent = 'Add scholarship';
    editIdEl.value = '';
    document.getElementById('admin-sch-form').reset();
    var today = new Date();
    var yyyy = today.getFullYear();
    var mm = String(today.getMonth() + 1);
    var dd = String(today.getDate());
    if (mm.length < 2) { mm = '0' + mm; }
    if (dd.length < 2) { dd = '0' + dd; }
    document.getElementById('sch-verified').value = yyyy + '-' + mm + '-' + dd;
  }

  card.hidden = false;
  card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Hide the form card and reset edit state.
function closeScholarshipForm() {
  var card = document.getElementById('sch-form-card');
  if (card) {
    card.hidden = true;
  }
  clearScholarshipFormErrors();
}

// Save or update one scholarship record inside sf_admin_scholarships.
function upsertAdminScholarship(record) {
  var edits = Scholarly.getAdminScholarships();
  var found = false;
  var i;
  for (i = 0; i < edits.length; i++) {
    if (edits[i].id === record.id) {
      edits[i] = record;
      found = true;
      break;
    }
  }
  if (!found) {
    edits.push(record);
  }
  Scholarly.saveAdminScholarships(edits);
}

// Toggle the archived flag on an existing scholarship.
function toggleArchiveScholarship(id) {
  var all = Scholarly.getJoinedScholarships(true);
  var target = null;
  var i;
  for (i = 0; i < all.length; i++) {
    if (all[i].id === id) {
      target = all[i];
      break;
    }
  }
  if (target === null) {
    return;
  }
  target.archived = !target.archived;
  upsertAdminScholarship(target);
  renderAdminScholarshipsTable();
  Scholarly.showToast(target.archived ? 'Scholarship archived.' : 'Scholarship restored.');
}

// Validate every scholarship form field and save on success.
function handleScholarshipSubmit(event) {
  event.preventDefault();
  clearScholarshipFormErrors();

  var editId = document.getElementById('sch-edit-id').value.trim();
  var name = document.getElementById('sch-name').value.trim();
  var provider = document.getElementById('sch-provider').value.trim();
  var type = document.getElementById('sch-type').value;
  var amountRaw = document.getElementById('sch-amount').value.trim();
  var deadline = document.getElementById('sch-deadline').value.trim();
  var minMarksRaw = document.getElementById('sch-min-marks').value.trim();
  var maxIncomeRaw = document.getElementById('sch-max-income').value.trim();
  var coursesRaw = document.getElementById('sch-courses').value.trim();
  var categoriesRaw = document.getElementById('sch-categories').value.trim();
  var statesRaw = document.getElementById('sch-states').value.trim();
  var docsRaw = document.getElementById('sch-documents').value.trim();
  var bankNote = document.getElementById('sch-bank-note').value.trim();
  var url = document.getElementById('sch-url').value.trim();
  var verified = document.getElementById('sch-verified').value.trim();

  var hasError = false;
  var amountNum = Number(amountRaw);
  var minMarksNum = Number(minMarksRaw);
  var maxIncomeNum = Number(maxIncomeRaw);

  if (!name) {
    setScholarshipFieldError('sch-name', 'Please enter a scholarship name.');
    hasError = true;
  }
  if (!provider) {
    setScholarshipFieldError('sch-provider', 'Please enter a provider name.');
    hasError = true;
  }
  if (!type) {
    setScholarshipFieldError('sch-type', 'Please select a scholarship type.');
    hasError = true;
  }
  if (!amountRaw || isNaN(amountNum) || amountNum <= 0) {
    setScholarshipFieldError('sch-amount', 'Amount must be greater than zero.');
    hasError = true;
  }
  if (!deadline) {
    setScholarshipFieldError('sch-deadline', 'Please select a deadline date.');
    hasError = true;
  } else if (Scholarly.getDaysRemaining(deadline) <= 0) {
    setScholarshipFieldError('sch-deadline', 'Deadline must be in the future.');
    hasError = true;
  }
  if (!minMarksRaw || isNaN(minMarksNum) || minMarksNum <= 0 || minMarksNum > 100) {
    setScholarshipFieldError('sch-min-marks', 'Minimum marks must be between 1 and 100.');
    hasError = true;
  }
  if (!maxIncomeRaw || isNaN(maxIncomeNum) || maxIncomeNum <= 0) {
    setScholarshipFieldError('sch-max-income', 'Maximum income must be greater than zero.');
    hasError = true;
  }
  if (parseCsvList(coursesRaw).length === 0) {
    setScholarshipFieldError('sch-courses', 'Enter at least one course.');
    hasError = true;
  }
  if (parseCsvList(categoriesRaw).length === 0) {
    setScholarshipFieldError('sch-categories', 'Enter at least one category (e.g. All).');
    hasError = true;
  }
  if (parseCsvList(statesRaw).length === 0) {
    setScholarshipFieldError('sch-states', 'Enter at least one state (e.g. All).');
    hasError = true;
  }
  if (parseCsvList(docsRaw).length === 0) {
    setScholarshipFieldError('sch-documents', 'Enter at least one required document.');
    hasError = true;
  }
  if (!bankNote) {
    setScholarshipFieldError('sch-bank-note', 'Please enter a bank or DBT note.');
    hasError = true;
  }
  if (!url || url.indexOf('https://') !== 0 || url.length <= 8) {
    setScholarshipFieldError('sch-url', 'Official URL must start with https://');
    hasError = true;
  }
  if (!verified) {
    setScholarshipFieldError('sch-verified', 'Please select the last verified date.');
    hasError = true;
  }

  if (hasError) {
    return;
  }

  var existingList = Scholarly.getJoinedScholarships(true);
  var existing = null;
  var i;
  if (editId) {
    for (i = 0; i < existingList.length; i++) {
      if (existingList[i].id === editId) {
        existing = existingList[i];
        break;
      }
    }
  }

  var newId = editId || ('sch-admin-' + Date.now());
  var cats = parseCsvList(categoriesRaw);
  var states = parseCsvList(statesRaw);
  var bankLower = bankNote.toLowerCase();

  var record = {
    id: newId,
    name: name,
    provider: provider,
    type: type,
    amount: amountNum,
    amountLabel: Scholarly.formatCurrency(amountNum) + ' / year',
    deadline: deadline,
    featured: existing ? !!existing.featured : false,
    recentlyAdded: true,
    lastVerified: verified,
    officialSource: url,
    applyUrl: url,
    bankNote: bankNote,
    archived: existing ? !!existing.archived : false,
    summary: existing && existing.summary ? existing.summary : ('Managed scholarship listing from ' + provider + '. ' + bankNote),
    renewal: existing && existing.renewal ? existing.renewal : 'Confirm renewal rules on the official scholarship portal.',
    eligibility: {
      min10th: existing && existing.eligibility ? Math.min(minMarksNum, existing.eligibility.min10th || minMarksNum) : minMarksNum,
      min12th: minMarksNum,
      maxIncome: maxIncomeNum,
      courses: parseCsvList(coursesRaw),
      years: existing && existing.eligibility && existing.eligibility.years ? existing.eligibility.years : ['1st Year', '2nd Year', '3rd Year', '4th Year'],
      categories: cats,
      states: states,
      collegeTypes: existing && existing.eligibility && existing.eligibility.collegeTypes ? existing.eligibility.collegeTypes : ['Government', 'Government-Aided', 'Private Recognized'],
      gender: existing && existing.eligibility && existing.eligibility.gender ? existing.eligibility.gender : 'All'
    },
    requirements: {
      incomeCertificate: true,
      domicileCertificate: states[0] !== 'All',
      casteCertificate: cats[0] !== 'All',
      bankAccountStudentName: true,
      dbtAadhaarSeeding: bankLower.indexOf('dbt') !== -1,
      bonafideRequired: true,
      aadhaarVerification: true
    },
    documents: parseCsvList(docsRaw)
  };

  upsertAdminScholarship(record);
  if (typeof removeNotificationById === 'function') {
    removeNotificationById('adm-unverified-' + newId);
    removeNotificationById('adm-expired-' + newId);
  }
  closeScholarshipForm();
  renderAdminScholarshipsTable();
  if (typeof renderNotificationBell === 'function') {
    renderNotificationBell();
  }
  Scholarly.showToast(editId ? 'Scholarship updated.' : 'Scholarship added.');
}

// Render the filtered scholarships table for admin management.
function renderAdminScholarshipsTable() {
  var list = Scholarly.getJoinedScholarships(true);
  var query = document.getElementById('adm-search').value.trim().toLowerCase();
  var typeVal = document.getElementById('adm-type-filter').value;
  var tbody = document.getElementById('adm-sch-tbody');
  var emptyEl = document.getElementById('adm-sch-empty');
  var countEl = document.getElementById('adm-sch-count');

  var filtered = [];
  var i;
  for (i = 0; i < list.length; i++) {
    var sch = list[i];
    if (typeVal !== 'all' && sch.type !== typeVal) {
      continue;
    }
    if (query) {
      var hay = (sch.name + ' ' + sch.provider).toLowerCase();
      if (hay.indexOf(query) === -1) {
        continue;
      }
    }
    filtered.push(sch);
  }

  countEl.textContent = filtered.length + (filtered.length === 1 ? ' item' : ' items');
  tbody.innerHTML = '';

  if (filtered.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (i = 0; i < filtered.length; i++) {
    (function (sch) {
      var tr = document.createElement('tr');

      var tdName = document.createElement('td');
      var titleSpan = document.createElement('span');
      titleSpan.className = 'adm-row-title';
      titleSpan.textContent = sch.name;
      var provSpan = document.createElement('span');
      provSpan.className = 'adm-row-sub';
      provSpan.textContent = sch.provider;
      tdName.appendChild(titleSpan);
      tdName.appendChild(provSpan);

      var tdType = document.createElement('td');
      tdType.textContent = sch.type;

      var tdAmount = document.createElement('td');
      tdAmount.className = 'num';
      tdAmount.textContent = Scholarly.formatCurrency(sch.amount);

      var tdDead = document.createElement('td');
      tdDead.className = 'num';
      tdDead.textContent = Scholarly.formatDate(sch.deadline);

      var tdVer = document.createElement('td');
      tdVer.className = 'num';
      tdVer.textContent = Scholarly.formatDate(sch.lastVerified);

      var tdStatus = document.createElement('td');
      if (sch.archived) {
        tdStatus.appendChild(Scholarly.createStatusElement('neutral', 'Archived'));
      } else if (Scholarly.getDaysRemaining(sch.deadline) < 0) {
        tdStatus.appendChild(Scholarly.createStatusElement('ineligible', 'Expired'));
      } else {
        tdStatus.appendChild(Scholarly.createStatusElement('match', 'Active'));
      }

      var tdActions = document.createElement('td');
      var actWrap = document.createElement('div');
      actWrap.className = 'adm-row-actions';

      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', function () {
        openScholarshipForm(sch);
      });

      var archBtn = document.createElement('button');
      archBtn.type = 'button';
      archBtn.className = sch.archived ? 'btn btn-mint btn-sm' : 'btn btn-ghost btn-sm';
      archBtn.textContent = sch.archived ? 'Restore' : 'Archive';
      archBtn.addEventListener('click', function () {
        toggleArchiveScholarship(sch.id);
      });

      actWrap.appendChild(editBtn);
      actWrap.appendChild(archBtn);
      tdActions.appendChild(actWrap);

      tr.appendChild(tdName);
      tr.appendChild(tdType);
      tr.appendChild(tdAmount);
      tr.appendChild(tdDead);
      tr.appendChild(tdVer);
      tr.appendChild(tdStatus);
      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    })(filtered[i]);
  }
}

// Open the edit form automatically if ?edit=<id> is in the URL.
function openRequestedEdit() {
  var editId = Scholarly.getQueryParam('edit');
  if (!editId) {
    return;
  }
  var all = Scholarly.getJoinedScholarships(true);
  var i;
  for (i = 0; i < all.length; i++) {
    if (all[i].id === editId) {
      openScholarshipForm(all[i]);
      return;
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  renderAdminScholarshipsTable();
  openRequestedEdit();

  document.getElementById('adm-search').addEventListener('input', renderAdminScholarshipsTable);
  document.getElementById('adm-type-filter').addEventListener('change', renderAdminScholarshipsTable);
  document.getElementById('btn-open-add').addEventListener('click', function () {
    openScholarshipForm(null);
  });
  document.getElementById('btn-cancel-form').addEventListener('click', closeScholarshipForm);
  document.getElementById('btn-cancel-form-bottom').addEventListener('click', closeScholarshipForm);
  document.getElementById('admin-sch-form').addEventListener('submit', handleScholarshipSubmit);

  var resetBtn = document.getElementById('btn-reset-scholarships');
  resetBtn.addEventListener('click', function () {
    if (!resetSchArmed) {
      resetSchArmed = true;
      resetBtn.textContent = 'Click again to confirm';
      Scholarly.showToast('Click once more to reset scholarship edits.');
      setTimeout(function () {
        resetSchArmed = false;
        resetBtn.textContent = 'Reset demo data';
      }, 4000);
      return;
    }
    localStorage.removeItem('sf_admin_scholarships');
    localStorage.removeItem('sf_notifications');
    localStorage.removeItem('sf_notifications_read');
    resetSchArmed = false;
    resetBtn.textContent = 'Reset demo data';
    closeScholarshipForm();
    renderAdminScholarshipsTable();
    if (typeof renderNotificationBell === 'function') {
      renderNotificationBell();
    }
    Scholarly.showToast('Demo scholarships restored.');
  });
});
