(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function pluralForm(n, forms) {
    var last2 = Math.abs(n) % 100;
    if (n === 0) return forms.few;
    if (n === 1) return forms.one;
    if (n === 2) return forms.two;
    if (last2 >= 3 && last2 <= 10) return forms.few;
    return forms.many;
  }
  var rows = [];
  var lastBuffer = null;
  var note = $('note');
  function showNote(msg) { note.textContent = msg; note.hidden = !msg; }
  function decode(buffer) {
    var bytes = new Uint8Array(buffer);
    var enc = $('enc').value;
    if (enc === 'windows-1256') return new TextDecoder('windows-1256').decode(bytes);
    if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) return new TextDecoder('utf-8').decode(bytes.subarray(3));
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch (e) {
      showNote('الملف مش UTF-8 — اتقرأ بترميز Windows-1256. لو ظهر مشوّه اختار الترميز يدويًا.');
      return new TextDecoder('windows-1256').decode(bytes);
    }
  }
  function parse(text) {
    var d = $('delim').value;
    var cfg = { skipEmptyLines: true };
    if (d !== 'auto') cfg.delimiter = d === '\\t' ? '\t' : d;
    var out = Papa.parse(text, cfg);
    return (out.data || []).filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
  }
  function render() {
    var header = $('header').checked;
    var body = rows.slice(header ? 1 : 0);
    var cols = rows.length ? Math.max.apply(null, rows.map(function (r) { return r.length; })) : 0;
    function stat(id, n, forms) {
      var b = $(id), sp = document.querySelector('#' + id + ' + span');
      if (!n) { b.textContent = '—'; sp.textContent = forms.few; return; }
      if (n === 2) { b.textContent = forms.two; sp.textContent = ''; return; }
      b.textContent = AR(n);
      sp.textContent = pluralForm(n, forms);
    }
    stat('rows', rows.length ? body.length : 0, { one: 'صف', two: 'صفّان', few: 'صفوف', many: 'صفًا' });
    stat('cols', cols, { one: 'عمود', two: 'عمودان', few: 'أعمدة', many: 'عمودًا' });
    var wrap = $('tableWrap');
    if (!rows.length) {
      wrap.hidden = true;
      $('hint').textContent = 'مفيش صفوف في الملف. اتأكد إن الملف فيه بيانات، أو جرّب فاصل تاني.';
      return;
    }
    $('hint').textContent = 'الملف بيتقرأ على جهازك بس. مفيش رفع لأي سيرفر ومفيش إنترنت مطلوب.';
    var t = $('table');
    t.textContent = '';
    if (header) {
      var thead = document.createElement('thead'), tr = document.createElement('tr');
      for (var c = 0; c < cols; c++) { var th = document.createElement('th'); th.textContent = rows[0][c] != null ? rows[0][c] : ''; tr.appendChild(th); }
      thead.appendChild(tr); t.appendChild(thead);
    }
    var tb = document.createElement('tbody');
    body.forEach(function (r) {
      var tr2 = document.createElement('tr');
      for (var c2 = 0; c2 < cols; c2++) { var td = document.createElement('td'); td.textContent = r[c2] != null ? r[c2] : ''; tr2.appendChild(td); }
      tb.appendChild(tr2);
    });
    t.appendChild(tb);
    wrap.hidden = false;
  }
  var suspicious = false;
  var csvAck = false;
  function colCount(rs) { return rs.length ? Math.max.apply(null, rs.map(function (r) { return r.length; })) : 0; }
  function delimsOutsideQuotes(line) {
    var inQ = false, n = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (ch === '"') inQ = !inQ;
      else if (!inQ && (ch === ',' || ch === ';' || ch === '\t')) n++;
    }
    return n;
  }
  function setText(text) {
    rows = text.trim() ? parse(text) : [];
    var first = (text.split(/\r?\n/)[0] || '');
    csvAck = false;
    suspicious = rows.length > 0 && colCount(rows) === 1 && delimsOutsideQuotes(first) > 0;
    render();
    if (suspicious) showNote('البيانات اتقرأت كعمود واحد. الفاصل غالبًا مختلف — جرّب تختار الفاصل يدويًا.');
  }
  $('fileBtn').addEventListener('click', function () { $('file').click(); });
  $('file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    $('fileName').textContent = f.name;
    showNote('');
    var reader = new FileReader();
    reader.onload = function () { lastBuffer = reader.result; setText(decode(lastBuffer)); };
    reader.readAsArrayBuffer(f);
  });
  var timer = null;
  $('paste').addEventListener('input', function () {
    var v = this.value;
    clearTimeout(timer);
    timer = setTimeout(function () { setText(v); }, 200);
  });
  $('delim').addEventListener('change', function () {
    if ($('paste').value.trim()) { setText($('paste').value); return; }
    if (lastBuffer) { showNote(''); setText(decode(lastBuffer)); return; }
    setText('');
  });
  $('enc').addEventListener('change', function () {
    if (lastBuffer) { showNote(''); setText(decode(lastBuffer)); }
  });
  $('header').addEventListener('change', render);
  function objects() {
    if (!rows.length) return [];
    var header = $('header').checked;
    var cols = colCount(rows);
    var body = header ? rows.slice(1) : rows;
    var keys = [];
    for (var j = 0; j < cols; j++) {
      var k = header && rows[0][j] != null ? String(rows[0][j]).trim() : '';
      keys.push(k || ('عمود' + (j + 1)));
    }
    return body.map(function (r) {
      var o = {};
      keys.forEach(function (key, idx) { o[key] = r[idx] != null ? r[idx] : ''; });
      return o;
    });
  }
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  $('dlJson').addEventListener('click', function () {
    var o = objects();
    if (!o.length) { showNote('مفيش بيانات تتنزّل.'); return; }
    download('jadwal.json', JSON.stringify(o, null, 2), 'application/json');
  });
  $('dlCsv').addEventListener('click', function () {
    if (!rows.length) { showNote('مفيش بيانات تتنزّل.'); return; }
    if (suspicious && !csvAck) {
      csvAck = true;
      showNote('الفاصل مش متأكد منه، والملف ممكن يطلع تالف. لو متأكد إن الملف عمود واحد، اضغط «تنزيل CSV» تاني.');
      return;
    }
    var d = $('delim').value;
    var delim = d === 'auto' ? ',' : (d === '\\t' ? '\t' : d);
    download('jadwal.csv', Papa.unparse(rows, { delimiter: delim }), 'text/csv;charset=utf-8');
  });
  $('copyJson').addEventListener('click', function () {
    var o = objects();
    if (!o.length) { showNote('مفيش بيانات تتنسخ.'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(JSON.stringify(o, null, 2)).then(function () {
        if (window.Nawa) Nawa.toast('اتنسخ JSON');
      }).catch(function () { showNote('المتصفح رفض النسخ. استخدم تنزيل JSON.'); });
    } else showNote('المتصفح مش بيدعم النسخ. استخدم تنزيل JSON.');
  });
  render();
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
})();
