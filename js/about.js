document.addEventListener('DOMContentLoaded', function () {
  var metaEl = document.getElementById('about-dataset-meta');
  if (!metaEl) return;

  Scholarly.loadAppData(function (data) {
    var total = data.scholarships.length;
    var docsTotal = data.documents.length;
    metaEl.textContent =
      'Local sample dataset: ' + total + ' scholarship records · ' + docsTotal + ' document templates · Stored in data/*.json';
  });
});
