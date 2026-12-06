/* ==========================================================================
   Scholarly — Scholarship Comparison Script (compare.js)
   ========================================================================== */

var cmpAll = [];
var cmpDocs = [];

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('compare');

  Scholarly.loadAppData(function (data) {
    cmpAll = data.scholarships;
    cmpDocs = data.documents;
    populateAddSelector();
    renderComparisonTable();
  });

  var addBtn = document.getElementById('compare-add-btn');
  if (addBtn) {
    addBtn.addEventListener('click', function () {
      var sel = document.getElementById('compare-add-select');
      if (!sel || !sel.value) return;
      var ids = Scholarly.getCompareIds();
      if (ids.indexOf(sel.value) !== -1) {
        Scholarly.showToast('Already in comparison table.');
        return;
      }
      var res = Scholarly.toggleCompare(sel.value);
      if (res.added) {
        Scholarly.showToast('Added to comparison.');
        populateAddSelector();
        renderComparisonTable();
      }
    });
  }
});

function populateAddSelector() {
  var sel = document.getElementById('compare-add-select');
  if (!sel) return;
  var chosen = Scholarly.getCompareIds();
  sel.innerHTML = '';

  var placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = chosen.length >= 3 ? 'Maximum 3 selected' : 'Add scholarship to compare…';
  sel.appendChild(placeholder);

  for (var i = 0; i < cmpAll.length; i++) {
    if (chosen.indexOf(cmpAll[i].id) !== -1) continue;
    var opt = document.createElement('option');
    opt.value = cmpAll[i].id;
    opt.textContent = cmpAll[i].name.replace(' (Sample)', '');
    sel.appendChild(opt);
  }
}

function renderComparisonTable() {
  var wrap = document.getElementById('compare-table-wrap');
  var empty = document.getElementById('compare-empty');
  var table = document.getElementById('compare-table');
  var ids = Scholarly.getCompareIds();
  var profile = Scholarly.getProfile();
  var docsState = Scholarly.getDocsState();
  var readyState = Scholarly.getReadinessState();

  var items = [];
  for (var i = 0; i < ids.length; i++) {
    var found = Scholarly.findScholarshipById(cmpAll, ids[i]);
    if (found && found.id === ids[i]) {
      items.push({
        sch: found,
        ev: Scholarly.evaluateScholarship(found, profile),
        ready: Scholarly.evaluateReadiness(found, cmpDocs, docsState, readyState)
      });
    }
  }

  if (items.length === 0) {
    wrap.hidden = true;
    empty.hidden = false;
    return;
  }

  wrap.hidden = false;
  empty.hidden = true;
  table.innerHTML = '';

  // Header row
  var thead = document.createElement('thead');
  var hRow = document.createElement('tr');
  var corner = document.createElement('th');
  corner.className = 'row-label';
  corner.textContent = 'Criteria';
  hRow.appendChild(corner);

  for (var c = 0; c < items.length; c++) {
    var th = document.createElement('th');
    var box = document.createElement('div');
    box.className = 'col-head-box';

    var tp = document.createElement('span');
    tp.className = 'col-head-type';
    tp.textContent = items[c].sch.type;

    var ttl = document.createElement('a');
    ttl.className = 'col-head-title';
    ttl.href = 'scholarship-details.html?id=' + encodeURIComponent(items[c].sch.id);
    ttl.textContent = items[c].sch.name.replace(' (Sample)', '');

    var rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'col-remove-btn';
    rm.textContent = 'Remove';
    (function (idToRemove) {
      rm.addEventListener('click', function () {
        Scholarly.toggleCompare(idToRemove);
        populateAddSelector();
        renderComparisonTable();
      });
    })(items[c].sch.id);

    box.appendChild(tp);
    box.appendChild(ttl);
    box.appendChild(rm);
    th.appendChild(box);
    hRow.appendChild(th);
  }
  thead.appendChild(hRow);
  table.appendChild(thead);

  var tbody = document.createElement('tbody');

  var rows = [
    {
      label: 'Award amount',
      render: function (it) {
        var span = document.createElement('span');
        span.className = 'val-strong num';
        span.textContent = it.sch.amountLabel;
        return span;
      }
    },
    {
      label: 'Eligibility status',
      render: function (it) {
        return Scholarly.createStatusElement(it.ev.overallKey, it.ev.overallLabel);
      }
    },
    {
      label: 'Deadline',
      render: function (it) {
        var div = document.createElement('div');
        div.className = 'num';
        div.textContent = Scholarly.formatDate(it.sch.deadline) + ' · ' + Scholarly.getDeadlineLabel(it.sch.deadline);
        return div;
      }
    },
    {
      label: 'Income limit',
      render: function (it) {
        var span = document.createElement('span');
        span.className = 'num';
        span.textContent = 'Up to ' + Scholarly.formatCurrency(it.sch.eligibility.maxIncome);
        return span;
      }
    },
    {
      label: 'Minimum marks',
      render: function (it) {
        var span = document.createElement('span');
        span.className = 'num';
        span.textContent = '10th: ' + it.sch.eligibility.min10th + '% · 12th: ' + it.sch.eligibility.min12th + '%';
        return span;
      }
    },
    {
      label: 'Eligible courses',
      render: function (it) {
        var span = document.createElement('span');
        span.textContent = it.sch.eligibility.courses.join(', ');
        return span;
      }
    },
    {
      label: 'Bank / DBT requirement',
      render: function (it) {
        var r = it.sch.requirements;
        var span = document.createElement('span');
        span.textContent = r.dbtAadhaarSeeding
          ? 'Student account + Aadhaar seeding / DBT check required'
          : 'Student bank account required';
        return span;
      }
    },
    {
      label: 'Your readiness',
      render: function (it) {
        var span = document.createElement('span');
        span.className = 'num';
        span.textContent = it.ready.percent + '% (' + it.ready.overallLabel + ')';
        return span;
      }
    },
    {
      label: 'Renewal rules',
      render: function (it) {
        var span = document.createElement('span');
        span.textContent = it.sch.renewal;
        return span;
      }
    },
    {
      label: 'Official link',
      render: function (it) {
        var a = document.createElement('a');
        a.href = it.sch.applyUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'compare-link';
        a.textContent = 'Open official portal ↗';
        return a;
      }
    }
  ];

  for (var r = 0; r < rows.length; r++) {
    var tr = document.createElement('tr');
    var lblTd = document.createElement('td');
    lblTd.className = 'row-label';
    lblTd.textContent = rows[r].label;
    tr.appendChild(lblTd);

    for (var j = 0; j < items.length; j++) {
      var td = document.createElement('td');
      td.appendChild(rows[r].render(items[j]));
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
}
