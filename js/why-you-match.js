/* ==========================================================================
   Scholarly — Why You Match Script (why-you-match.js)
   ========================================================================== */

var wymList = [];
var wymProfile = null;

document.addEventListener('DOMContentLoaded', function () {
  Scholarly.renderWorkspaceSidebar('why-you-match');
  wymProfile = Scholarly.getProfile();
  var initialId = Scholarly.getQueryParam('id');

  Scholarly.loadAppData(function (data) {
    wymList = data.scholarships;
    var select = document.getElementById('wym-selector');
    select.innerHTML = '';

    for (var i = 0; i < wymList.length; i++) {
      var opt = document.createElement('option');
      opt.value = wymList[i].id;
      opt.textContent = wymList[i].name.replace(' (Sample)', '');
      select.appendChild(opt);
    }

    var target = Scholarly.findScholarshipById(wymList, initialId);
    if (target) {
      select.value = target.id;
      renderBreakdown(target);
    }

    select.addEventListener('change', function () {
      var chosen = Scholarly.findScholarshipById(wymList, this.value);
      if (chosen) renderBreakdown(chosen);
    });
  });
});

function renderBreakdown(sch) {
  var ev = Scholarly.evaluateScholarship(sch, wymProfile);

  var metaEl = document.getElementById('wym-meta');
  metaEl.innerHTML = '';
  var a = document.createElement('span');
  a.textContent = sch.type;
  var sep = document.createElement('span');
  sep.className = 'meta-sep';
  sep.textContent = '·';
  var b = document.createElement('span');
  b.textContent = sch.amountLabel;
  var sep2 = document.createElement('span');
  sep2.className = 'meta-sep';
  sep2.textContent = '·';
  var c = document.createElement('span');
  c.textContent = 'Deadline ' + Scholarly.formatDate(sch.deadline);
  metaEl.appendChild(a);
  metaEl.appendChild(sep);
  metaEl.appendChild(b);
  metaEl.appendChild(sep2);
  metaEl.appendChild(c);

  document.getElementById('wym-title').textContent = sch.name;

  var stEl = document.getElementById('wym-overall-status');
  stEl.innerHTML = '';
  stEl.appendChild(Scholarly.createStatusElement(ev.overallKey, ev.overallLabel));

  document.getElementById('wym-cnt-met').textContent = String(ev.metCount);
  document.getElementById('wym-cnt-verify').textContent = String(ev.verifyCount);
  document.getElementById('wym-cnt-fail').textContent = String(ev.failCount);
  document.getElementById('wym-cnt-missing').textContent = String(ev.missingCount);

  document.getElementById('wym-details-link').href = 'scholarship-details.html?id=' + encodeURIComponent(sch.id);
  document.getElementById('wym-readiness-top').href = 'readiness.html?id=' + encodeURIComponent(sch.id);

  var tbody = document.getElementById('wym-table-body');
  tbody.innerHTML = '';

  for (var i = 0; i < ev.conditions.length; i++) {
    var cond = ev.conditions[i];
    var tr = document.createElement('tr');

    var tdCond = document.createElement('td');
    tdCond.className = 'col-cond';
    tdCond.textContent = cond.label;

    var tdReq = document.createElement('td');
    tdReq.textContent = cond.required;

    var tdYours = document.createElement('td');
    tdYours.className = 'col-yours num';
    tdYours.textContent = cond.yours;

    var tdStat = document.createElement('td');
    tdStat.appendChild(Scholarly.createStatusElement(cond.status, cond.statusText));

    var tdNote = document.createElement('td');
    tdNote.className = 'col-note';
    tdNote.textContent = cond.note;

    tr.appendChild(tdCond);
    tr.appendChild(tdReq);
    tr.appendChild(tdYours);
    tr.appendChild(tdStat);
    tr.appendChild(tdNote);
    tbody.appendChild(tr);
  }
}
