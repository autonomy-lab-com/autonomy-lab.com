// Shows the code of a game challenge link (/c/CODE). Only letters and digits get through, as plain text.
(function () {
  var code = location.pathname.replace(/^\/c\//, '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12).toUpperCase();
  document.getElementById('code').textContent = code || '—';
})();
