/* ==========================================================================
   Scholarly — Saved Scholarships Script (saved.js)
   ========================================================================== */

var savedDataset = [];

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('saved');

  Scholarly.loadAppData(function (data) {
    savedDataset = data.scholarships;
    renderSavedList();
  });
});

function renderSavedList() {
  var listEl = document.getElementById('saved-list');
  var emptyEl = document.getElementById('saved-empty');
  var countEl = document.getElementById('saved-count-label');
  var ids = Scholarly.getSavedIds();
  var profile = Scholarly.getProfile();

  var items = [];
  for (var i = 0; i < ids.length; i++) {
    var found = Scholarly.findScholarshipById(savedDataset, ids[i]);
    if (found && found.id === ids[i]) {
      items.push(found);
    }
  }

  countEl.textContent = items.length + ' saved';
  listEl.innerHTML = '';

  if (items.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (var j = 0; j < items.length; j++) {
    var sch = items[j];
    var ev = Scholarly.evaluateScholarship(sch, profile);

    var row = document.createElement('article');
    row.className = 'saved-row';

    var main = document.createElement('div');
    main.className = 'saved-main';

    var meta = document.createElement('div');
    meta.className = 'meta-line';
    meta.textContent = sch.type + ' · ' + sch.provider.replace(' (Sample Portal)', '').replace(' (Sample)', '');

    var title = document.createElement('a');
    title.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    title.className = 'saved-title';
    title.textContent = sch.name;

    main.appendChild(meta);
    main.appendChild(title);
    main.appendChild(Scholarly.createStatusElement(ev.overallKey, ev.overallLabel));

    var amt = document.createElement('div');
    amt.innerHTML = '<span class="saved-col-lbl">Award</span>';
    var amtVal = document.createElement('span');
    amtVal.className = 'saved-col-val num';
    amtVal.textContent = sch.amountLabel;
    amt.appendChild(amtVal);

    var dead = document.createElement('div');
    dead.innerHTML = '<span class="saved-col-lbl">Deadline</span>';
    var deadVal = document.createElement('span');
    deadVal.className = 'saved-col-val num';
    deadVal.textContent = Scholarly.formatDate(sch.deadline);
    var deadSub = document.createElement('span');
    deadSub.className = 'saved-col-sub num';
    deadSub.textContent = Scholarly.getDeadlineLabel(sch.deadline);
    dead.appendChild(deadVal);
    dead.appendChild(deadSub);

    var actions = document.createElement('div');
    actions.className = 'saved-actions';

    var readyBtn = document.createElement('a');
    readyBtn.href = 'readiness.html?id=' + encodeURIComponent(sch.id);
    readyBtn.className = 'btn btn-ghost btn-sm';
    readyBtn.textContent = 'Readiness';

    var viewBtn = document.createElement('a');
    viewBtn.href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
    viewBtn.className = 'btn btn-secondary btn-sm';
    viewBtn.textContent = 'View Details';

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn btn-danger-outline btn-sm';
    removeBtn.textContent = 'Remove';
    (function (idToDrop) {
      removeBtn.addEventListener('click', function () {
        Scholarly.toggleSaved(idToDrop);
        Scholarly.showToast('Removed from saved scholarships.');
        renderSavedList();
      });
    })(sch.id);

    actions.appendChild(readyBtn);
    actions.appendChild(viewBtn);
    actions.appendChild(removeBtn);

    row.appendChild(main);
    row.appendChild(amt);
    row.appendChild(dead);
    row.appendChild(actions);
    listEl.appendChild(row);
  }
}
