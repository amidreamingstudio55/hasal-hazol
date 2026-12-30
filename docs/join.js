// Tester sign-up for the הסל הזול pilot: nothing is stored or sent by the page;
// it only opens a ready WhatsApp message to Moshe that the person sends themselves.
(function () {
  'use strict';
  var WA = '972506276306';
  var f = document.getElementById('f');
  var err = document.getElementById('err');
  var val = function (id) { return document.getElementById(id).value.trim().replace(/\s+/g, ' '); };

  // "up to two" for the priorities question
  var prio = f.querySelectorAll('fieldset[data-name="הכי חשוב"] input');
  prio.forEach(function (c) {
    c.addEventListener('change', function () {
      var on = [].filter.call(prio, function (x) { return x.checked; });
      if (on.length > 2) { c.checked = false; err.textContent = 'אפשר לבחור עד שני דברים.'; } else err.textContent = '';
    });
  });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var town = val('town');
    if (!town) { err.textContent = 'נשאר למלא את היישוב, בלי זה לא נדע לאילו סופרים להתאים.'; document.getElementById('town').focus(); return; }
    if (!document.getElementById('ok').checked) { err.textContent = 'צריך לסמן את האישור בסוף הטופס.'; document.getElementById('ok').focus(); return; }
    err.textContent = '';
    var lines = ['#הצטרפות לניסוי – הסל הזול'];
    var name = val('name'); if (name) lines.push('שם: ' + name);
    lines.push('יישוב: ' + town);
    f.querySelectorAll('fieldset[data-name]').forEach(function (fs) {
      var picked = [].filter.call(fs.querySelectorAll('input:checked'), function () { return true; }).map(function (x) { return x.value; });
      if (fs.dataset.name === 'רשתות') { var o = val('chain-other'); if (o) picked.push(o); }
      lines.push(fs.dataset.name + ': ' + (picked.length ? picked.join(', ') : '—'));
    });
    var notes = val('notes'); if (notes) lines.push('הערות: ' + notes);
    location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
  });
})();
