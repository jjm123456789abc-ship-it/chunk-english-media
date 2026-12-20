/* 덩어리 영어 · 앱 v2.1 (24강 · 3단계)
   화면: 홈(오늘의 학습) · 시청하기 · 영상 플레이어 · 연습하기 · 결과 · 북마크 · 검색 · MY · 과정 안내 · 시작 설문
   데이터: d0.js(1~8강) + d1.js(9~24강) 의 LS (강의별 대화 4문장 L, 말하기 6문장 C)
   1~8강은 대화 영상, 9강부터는 장면 사진 + 기기 음성 */
(function () {
'use strict';

var LS = window.LS || [];
var app = document.getElementById('app');
var MEDIA = 'https://cdn.jsdelivr.net/gh/jjm123456789abc-ship-it/chunk-english-media@main/';
var NAMES = ['빛나 선생님', '서우'];
var FACE = ['/img/teacher.webp', '/img/student.webp'];
var FOCUS = [0.28, 0.68];           // 영상 안에서 말하는 사람의 가로 위치
var GOAL = { w: 4, b: 3, p: 6 };     // 하루 목표: 시청 4문장 · 북마크 3개 · 연습 6개
var VID = 8;                         // 대화 영상이 있는 강의 수
var STG = [
  { t: '새 학교 첫 주', k: '생활 기본', d: '전학 온 서우가 빛나 선생님, 새 친구 지호와 보내는 첫 주예요.' },
  { t: '교실 속 하루', k: '학교 생활', d: '수업 준비부터 모둠 활동, 발표까지 교실에서 쓰는 말을 익혀요.' },
  { t: '마음을 전해요', k: '마음 · 생각', d: '좋아하는 것, 필요한 것, 느낌과 생각을 말로 전해요.' }
];
var NS = Math.max(1, Math.min(STG.length, Math.ceil(LS.length / 8)));   // 단계 수
function $(id) { return document.getElementById(id); }

/* ---------- 저장 ---------- */
var S = { r: {}, v: {}, p: {}, bm: {}, days: {}, ob: null, tip: {}, ms: {}, rv: {} };
try {
  var saved = JSON.parse(localStorage.getItem('de'));
  if (saved && typeof saved === 'object') for (var sk in S) if (saved[sk] != null) S[sk] = saved[sk];
} catch (e) {}
function save() { try { localStorage.setItem('de', JSON.stringify(S)); } catch (e) {} }

function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function day() { var k = dkey(); if (!S.days[k]) S.days[k] = { w: {}, b: 0, p: 0 }; return S.days[k]; }
function dayStat(k) { var d = S.days[k]; return d ? { w: Object.keys(d.w || {}).length, b: d.b || 0, p: d.p || 0 } : { w: 0, b: 0, p: 0 }; }
function active(k) { var s = dayStat(k); return s.w + s.p > 0; }
function streak() { var d = new Date(), n = 0; if (!active(dkey(d))) d.setDate(d.getDate() - 1); while (active(dkey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }

function res(n) { var r = S.r[n] || { c: [], t: [] }, ok = 0, tr = 0, ts = 0, tn = 0, i; for (i = 0; i < 6; i++) { if (r.c[i] != null) { tr++; if (r.c[i]) ok++; if (r.t[i]) { ts += r.t[i]; tn++; } } } return { ok: ok, tr: tr, ts: ts, tn: tn, r: r }; }
function st(n) { var x = res(n); return x.tr >= 6 ? 2 : (x.tr || S.v[n] || S.p[n] ? 1 : 0); }
function cur() { for (var n = 1; n <= LS.length; n++) if (st(n) < 2) return n; return LS.length; }
function wp(n) { var x = res(n); return x.tr >= 6 ? 1 : S.v[n] ? .8 : (S.p[n] || 0); }
function sec(x) { return x.tn ? (x.ts / x.tn / 1000).toFixed(1) + '초' : '없음'; }
function valid(n) { return n >= 1 && n <= LS.length ? n : cur(); }
/* 단계: 8강씩 묶음 */
function sof(n) { return Math.min(NS - 1, Math.floor((n - 1) / 8)); }
function sr(s) { var a = []; for (var n = s * 8 + 1; n <= Math.min(LS.length, s * 8 + 8); n++) a.push(n); return a; }
function sdone(s) { return sr(s).filter(function (n) { return st(n) === 2; }).length; }
function verbs(s) { return sr(s).map(function (n) { return LS[n - 1].w; }).join(' · '); }
function pic(n) { return '/img/l' + ((n - 1) % 8 + 1) + '.webp'; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var q = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[q]; a[q] = t; } return a; }
function crs(s) { var d = sdone(s), t = sr(s).length; return '<a class="crs" href="/watch/' + (s + 1) + '"><div class="r">' + (s + 1) + '단계 ' + STG[s].t + '<span>' + d + ' / ' + t + '강 완료</span></div><p>' + verbs(s) + '</p><div class="bar"><i style="width:' + d / t * 100 + '%"></i></div></a>'; }
function hasRecord() { return Object.keys(S.r).length + Object.keys(S.v).length + Object.keys(S.p).length > 0; }

/* ---------- 글자 처리 ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function plain(s) { return s.replace(/<i>\/<\/i>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function nm(t) { t = ' ' + t.toLowerCase().replace(/[^a-z0-9 ]/g, '') + ' '; [['10', 'ten'], ['2', 'two'], ['3', 'three'], ['4', 'four'], ['5', 'five'], ['7', 'seven']].forEach(function (x) { t = t.split(' ' + x[0] + ' ').join(' ' + x[1] + ' '); }); return t; }
function hl(s, c) { var p = s.toLowerCase().indexOf(c.toLowerCase()); return p < 0 ? esc(s) : esc(s.slice(0, p)) + '<b class="ck">' + esc(s.slice(p, p + c.length)) + '</b>' + esc(s.slice(p + c.length)); }

/* ---------- 아이콘 ---------- */
var IC = {
  home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  tv: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/>',
  bm: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1V20l-6.5-4.3L5.5 20V4.5a1 1 0 0 1 1-1z"/>',
  sch: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  usr: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', left: '<path d="M14.5 6l-6 6 6 6"/>', right: '<path d="M9.5 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  more: '<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  ear: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  tr: '<path d="M3.5 6h9M8 4v2M11 6c-.6 3.2-2.8 6-6.5 7.5M6.5 9.5c1 1.8 2.7 3.2 5 4M13 20l4-9 4 9M14.4 17h5.2"/>',
  loop: '<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>',
  note: '<path d="M6 3.5h10a3 3 0 0 1 3 3V20.5H8a3 3 0 0 1-3-3V4.5a1 1 0 0 1 1-1z"/><path d="M5 17.5a3 3 0 0 1 3-3h11M9 8h6"/>',
  play: '<path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor" stroke-linejoin="round"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" fill="currentColor"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  vol: '<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  slow: '<path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 13l-3.5-4"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
  redo: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  cap: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 12v4c1.5 1.5 3.5 2 5.5 2s4-.5 5.5-2v-4"/>'
};
function I(k, s, f) { s = s || 24; return '<svg aria-hidden="true" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="' + (f ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; }

/* ---------- 소리 ---------- */
var tk = 0, AU = null;
function say(t, pitch, cb, rate) {
  var my = ++tk, done = function () { if (my === tk && cb) { var c = cb; cb = null; c(); } };
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setTimeout(done, 2200); return; }
  speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = rate || .9; u.pitch = pitch || 1; u.onend = u.onerror = done; speechSynthesis.speak(u);
}
function hush() { tk++; if (window.speechSynthesis) speechSynthesis.cancel(); if (AU) { try { AU.pause(); } catch (e) {} } }
/* 대화 문장: 영상이 있는 강의는 녹음된 목소리로, 없거나 실패하면 기기 음성으로 */
function voice(n, i, text) {
  hush();
  if (n > VID) { say(text); return; }
  try {
    if (!AU) { AU = document.createElement('video'); AU.playsInline = true; }
    AU.onerror = function () { say(text); };
    AU.src = MEDIA + 'v/r' + n + '_' + i + '.mp4';
    var p = AU.play(); if (p && p.catch) p.catch(function () { say(text); });
  } catch (e) { say(text); }
}

/* ---------- 북마크 ---------- */
function bmItem(key) {
  var a = key.split(':'), n = +a[0], k = +a[2], l = LS[n - 1]; if (!l) return null;
  if (a[1] === 'L') { var x = l.L[k]; return x ? { key: key, n: n, i: k, kind: 'L', chunk: x[4], mean: x[5], en: plain(x[1]), ko: x[2] } : null; }
  var c = l.C[k]; return c ? { key: key, n: n, i: k, kind: 'C', chunk: c[0], mean: '', en: c[1], ko: c[2] } : null;
}
function toggleBm(key) { if (S.bm[key]) delete S.bm[key]; else { S.bm[key] = Date.now(); day().b++; } save(); return !!S.bm[key]; }
function playItem(it) { if (it.kind === 'L') voice(it.n, it.i, it.en); else { hush(); say(it.en); } }

/* ---------- 시트 ---------- */
var sheetEl = null;
function closeSheet() { if (sheetEl) { sheetEl.remove(); sheetEl = null; } }
function openSheet(title, body, mount) {
  closeSheet();
  var d = document.createElement('div'); d.className = 'shw';
  d.innerHTML = '<div class="shbg"></div><section class="sheet" role="dialog" aria-label="' + esc(title) + '"><div class="sh-h"><h2>' + esc(title) + '</h2><button type="button" class="ib" aria-label="닫기">' + I('x') + '</button></div><div class="sh-b">' + body + '</div></section>';
  document.body.appendChild(d); sheetEl = d;
  d.querySelector('.shbg').onclick = closeSheet; d.querySelector('.sh-h .ib').onclick = closeSheet;
  if (mount) mount(d);
}

/* ---------- 공통 조각 ---------- */
function nav(k) {
  return '<nav class="nav" aria-label="주 메뉴"><div>' + [['/', '홈', 'home', 'home'], ['/watch', '강의', 'tv', 'watch'], ['/bookmarks', '북마크', 'bm', 'bookmarks'], ['/search', '검색', 'sch', 'search'], ['/my', 'MY', 'usr', 'my']].map(function (x) {
    return '<a href="' + x[0] + '"' + (x[3] === k ? ' class="on" aria-current="page"' : '') + '>' + I(x[2], 26, x[3] === k && x[2] !== 'sch' && x[2] !== 'tv') + x[1] + '</a>';
  }).join('') + '</div></nav>';
}
function stag(n, today) { var s = st(n); return s === 2 ? '<span class="tag g">' + I('check', 14) + '완료</span>' : s === 1 ? '<span class="tag a">학습 중</span>' : today ? '<span class="tag k">오늘의 수업</span>' : '<span class="tag">' + n + '강</span>'; }
function rt(n) { var x = res(n); return x.tr ? '6개 중 ' + x.ok + '개 성공' : '연습 후 표시'; }
function fc(n) { return n % 2 ? 'ft' : 'fs'; }
function epi(n) { var l = LS[n - 1]; return '<a href="/play/' + n + '" class="ep"><div class="im"><img class="' + fc(n) + '" src="' + pic(n) + '" alt="" loading="lazy"><i style="width:' + wp(n) * 100 + '%"></i></div><div class="m"><b>' + n + '강 ' + esc(l.t) + '</b><span>목표 · ' + esc(l.g) + '</span><span>결과 · ' + rt(n) + '</span>' + stag(n) + '</div></a>'; }
function rings(a, b, c) {
  function ring(r, p, col, bg) { var C = 2 * Math.PI * r; return '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + bg + '" stroke-width="11"/>' + (p > 0 ? '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + (C * Math.min(p, 1)).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 60 60)"/>' : ''); }
  return '<svg viewBox="0 0 120 120" role="img" aria-label="오늘 학습 진행">' + ring(52, a, '#3D5AFE', '#E1E6FF') + ring(39, b, '#FF5C93', '#FFE1EC') + ring(26, c, '#00B894', '#D2F4EC') + '</svg>';
}

var V = {};

/* ================= 홈 · 오늘의 학습 ================= */
V.home = function () {
  var c = cur(), l = LS[c - 1], d = dayStat(dkey()), sk = streak(), doneN = 0, n;
  for (n = 1; n <= LS.length; n++) if (st(n) === 2) doneN++;
  var watched = !!S.v[c], x = res(c);
  app.innerHTML = '<div class="pg nv home">' +
    '<header class="hd"><h1>오늘의 학습</h1><div class="streak' + (sk ? ' on' : '') + '"><i>' + I('flame', 18) + '</i>연속 학습 <b>' + (sk ? sk + '일째' : '1일 도전!') + '</b></div></header>' +
    '<div class="cols">' +
    '<section class="rings">' + rings(d.w / GOAL.w, d.b / GOAL.b, d.p / GOAL.p) +
      '<div class="rs"><div><span>시청</span><b class="c1">' + Math.min(d.w, GOAL.w) + '<small>/' + GOAL.w + ' 문장</small></b></div><div><span>북마크</span><b class="c2">' + d.b + '<small>/' + GOAL.b + ' 개</small></b></div><div><span>연습</span><b class="c3">' + Math.min(d.p, 99) + '<small>/' + GOAL.p + ' 개</small></b></div></div></section>' +
    '<a class="step big" href="/play/' + c + '"><img src="/img/teacher.webp" alt=""><span class="shd"></span>' +
      '<div class="sth"><i class="no">' + (watched ? I('check', 16) : '1') + '</i>시청하기</div>' +
      '<div class="stb"><small>' + c + '강 · ' + esc(l.w) + ' · ' + esc(l.t) + '</small><h2>' + (c > VID ? '장면' : '영상') + ' 속 대화로<br>오늘의 덩어리를 모아요</h2><span class="cta">' + I('play', 20) + (watched ? '다시 보기' : S.p[c] ? '이어서 시청하기' : '시청하기') + '</span></div></a>' +
    '<div class="rest"><div class="steps">' +
      '<a class="step card' + (x.tr >= 6 ? ' done' : '') + '" href="/shadow/' + c + '"><div class="tx"><div class="sth"><i class="no">' + (x.tr >= 6 ? I('check', 16) : '2') + '</i>연습하기</div><p>우리말만 보고 3초 안에 덩어리를 넣어 말해요</p></div><span class="ar">' + I('arrow', 22) + '</span></a>' +
      '<a class="step card" href="/result/' + c + '"><div class="tx"><div class="sth"><i class="no">3</i>결과 확인</div><p>' + (x.tr ? '덩어리 6개 중 ' + x.ok + '개 성공' : '목표 달성 여부와 생활 미션을 확인해요') + '</p></div><span class="ar">' + I('arrow', 22) + '</span></a>' +
    '</div>' +
    crs(sof(c)) +
    '</div></div></div>' + nav('home');
};

/* ================= 시청하기 ================= */
V.watch = function (r) {
  var c = cur(), l = LS[c - 1], f = 'all', cw = [], n, t = new Date(), s = r && r.n >= 1 && r.n <= NS ? r.n - 1 : sof(c);
  for (n = 1; n <= LS.length; n++) if (st(n) === 1) cw.push(n);
  var dt = String(t.getFullYear()).slice(2) + '.' + ('0' + (t.getMonth() + 1)).slice(-2) + '.' + ('0' + t.getDate()).slice(-2);
  app.innerHTML = '<div class="pg nv">' +
    '<header class="top"><a class="ib" href="/" aria-label="홈">' + I('back') + '</a><h1>시청하기</h1><a class="ib" href="/bookmarks" aria-label="북마크">' + I('bm') + '</a><a class="ib" href="/search" aria-label="검색">' + I('sch') + '</a></header>' +
    '<a class="hero" href="/play/' + c + '"><img src="/img/teacher.webp" alt=""><span class="shd"></span><span class="pl-b">' + I('play', 26) + '</span><div class="hb"><div class="dt">' + dt + ' · ' + c + '강</div><h2>오늘의 장면<br>바로 시작하기</h2><p>' + esc(l.sc) + '</p></div></a>' +
    (cw.length ? '<h2 class="h2">이어서 볼까요?</h2><div class="cont">' + cw.map(function (n) { var p = Math.round((S.v[n] ? 1 : (S.p[n] || 0) / .75) * 4); return '<a href="/play/' + n + '"><div class="im"><img class="' + fc(n) + '" src="' + pic(n) + '" alt=""><i style="width:' + wp(n) * 100 + '%"></i></div><b>' + n + '강 ' + esc(LS[n - 1].w) + '</b><span>' + (S.v[n] ? '시청 완료 · 연습 전' : '4문장 중 ' + Math.min(p, 4) + '문장') + '</span></a>'; }).join('') + '</div>' : '') +
    '<div class="seg" id="stg" style="margin-top:30px">' + STG.slice(0, NS).map(function (x, k) { return '<button type="button" data-s="' + k + '"' + (k === s ? ' class="on"' : '') + '>' + (k + 1) + '단계</button>'; }).join('') + '</div>' +
    '<div class="chips" style="margin-top:14px"><button type="button" class="chip on" data-f="all">전체</button><button type="button" class="chip" data-f="todo">남은 강의</button><button type="button" class="chip" data-f="done">완료한 강의</button><a class="chip" id="rvc" href="/review/1">' + I('redo', 20) + '단계 복습</a><a class="chip" href="/course">' + I('cap', 20) + '과정 안내</a></div>' +
    '<h2 class="h2" id="sth" style="margin-top:22px"></h2><p class="sdesc" id="std"></p><div class="vg" id="vg"></div></div>' + nav('watch');
  function grid() {
    var a = sr(s).filter(function (n) { var x = st(n); return f === 'all' || (f === 'todo' && x < 2) || (f === 'done' && x === 2); });
    $('sth').textContent = (s + 1) + '단계 · ' + STG[s].t + ' ' + sr(s).length + '강';
    $('std').textContent = STG[s].d + (s * 8 >= VID ? ' 이 단계는 장면 사진과 기기 음성으로 들어요.' : '');
    $('rvc').setAttribute('href', '/review/' + (s + 1));
    $('vg').innerHTML = a.length ? a.map(function (n) { var l = LS[n - 1]; return '<a class="vc" href="/play/' + n + '"><img class="' + fc(n) + '" src="' + pic(n) + '" alt="" loading="lazy">' + stag(n, n === c) + '<div class="vb"><b>' + esc(l.w) + '</b><em>' + n + '강 · ' + esc(l.t) + '</em><span>' + esc(l.g) + '</span></div><i class="pr" style="width:' + wp(n) * 100 + '%"></i></a>'; }).join('') : '<div class="emp" style="grid-column:1/-1;margin:0 20px"><b>' + (f === 'done' ? '이 단계에서 완료한 강의가 아직 없어요' : '이 단계의 강의를 모두 완료했어요') + '</b>' + (f === 'done' ? '영상을 보고 말하기 6문장을 마치면 여기에 모여요' : '북마크에서 덩어리를 다시 연습해 보세요') + '</div>';
  }
  grid();
  $('stg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; s = +b.dataset.s;[].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); history.replaceState(null, '', '/watch/' + (s + 1)); grid(); };
  app.querySelector('.chips').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; f = b.dataset.f;[].forEach.call(this.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); grid(); };
};

/* ================= 과정 안내 ================= */
V.course = function () {
  app.innerHTML = '<div class="pg bare">' +
    '<header class="top"><a class="ib" href="/watch" aria-label="시청하기">' + I('back') + '</a><h1>과정 안내</h1><span class="sp"></span></header>' +
    '<div class="info col2">' +
    '<div class="bx core"><h3>과정 목표</h3><p>동사 ' + LS.length + '개의 핵심 의미를 익혀, 덩어리 ' + LS.length * 6 + '개를 우리말 제시 후 3초 안에 영어로 말하기</p></div>' +
    '<div class="bx"><h3>수업 5단계</h3><ol><li><em>1</em>장면 보기와 듣기</li><li><em>2</em>덩어리와 핵심 의미 확인</li><li><em>3</em>서우 역할 따라 말하기</li><li><em>4</em>우리말 보고 영어로 바꿔 말하기</li><li><em>5</em>성취 판정과 생활 미션</li></ol></div>' +
    '<div class="bx"><h3>평가 기준</h3><ul><li><em>1</em>정확성 · 덩어리 6개 중 5개 이상 성공</li><li><em>2</em>유창성 · 평균 반응 시간 3초 이내</li><li><em>3</em>적용 · 생활 미션 수행</li></ul></div>' +
    '<div class="bx"><h3>복습 방식</h3><ul><li><em>1</em>매 강 시작 시 지난 강 덩어리 2개 복습</li><li><em>2</em>단계가 끝나면 8문장을 섞어 말하는 단계 복습</li><li><em>3</em>북마크의 다시 연습 목록 반복</li></ul></div>' +
    '</div>' +
    '<h2 class="h2">이야기 구성</h2><div class="bx"><p>전학생 박서우의 새 학교 생활. 첫 주 적응(1단계)에서 교실 수업과 모둠 발표(2단계), 학교 축제 장기 자랑(3단계)까지 빛나 선생님, 친구 지호와 함께 매 강 하나의 장면이 이어져요.</p><div class="crit">1~' + VID + '강은 대화 영상, ' + (VID + 1) + '강부터는 장면 사진과 기기 음성으로 진행해요.</div></div>' +
    STG.slice(0, NS).map(function (x, s) { return '<h2 class="h2">' + (s + 1) + '단계 · ' + x.t + '<a href="/review/' + (s + 1) + '">단계 복습</a></h2><p class="sdesc">' + x.d + '</p><div class="lst col2">' + sr(s).map(epi).join('') + '</div>'; }).join('') + '</div>';
};

/* ================= 영상 플레이어 ================= */
V.play = function (r, auto) {
  var n = valid(r.n), L = LS[n - 1];
  var i = 0, on = false, fin = false, phase = 'idle', loop = false, listen = false, ko = true, peek = false, rate = 1, fit = false, locked = false;
  var hasVid = n <= VID, tm = null, tick = null, gapT0 = 0, spT0 = 0, bad = hasVid ? [] : [true, true, true, true], dur = [], wEls = [], wStart = [], lastCd = -1, lp = null, dimT = null;
  document.title = n + '강 ' + L.t + ' · 덩어리 영어';

  app.innerHTML = '<div class="pl" id="pl">' +
    '<div class="stage" id="stage"><img class="poster on" id="poster" src="' + FACE[0] + '" alt="">' +
      [0, 1, 2, 3].map(function (k) { return '<video data-k="' + k + '" playsinline webkit-playsinline preload="auto"' + (hasVid ? ' src="' + MEDIA + 'v/r' + n + '_' + k + '.mp4"' : '') + '></video>'; }).join('') +
      '<div class="board" id="board"><small>TODAY</small><b></b></div></div>' +
    '<div class="shade"></div>' + (hasVid ? '' : '<span class="tts">' + I('vol', 16) + '장면 사진 · 기기 음성</span>') +
    '<button type="button" class="cplay" id="cplay" aria-label="재생">' + I('play', 44) + '</button>' +
    '<header class="ptop"><a href="/watch" class="ib" aria-label="강의 목록">' + I('back', 28) + '</a><div class="ttl"><b>' + n + '강</b><span>' + esc(L.t) + '</span></div><button type="button" class="ib" id="more" aria-label="설정">' + I('more', 28) + '</button></header>' +
    '<aside class="rail"><div class="who"><span class="av"><img id="av" src="' + FACE[0] + '" alt=""></span><em id="whoN">' + NAMES[0] + '</em></div>' +
      '<a class="rb" href="/shadow/' + n + '">' + I('mic', 30) + '<span>연습</span></a>' +
      '<button type="button" class="rb" id="bListen" aria-pressed="false">' + I('ear', 30) + '<span>리스닝</span></button>' +
      '<button type="button" class="rb" id="bKo" aria-label="우리말 번역 켜고 끄기"></button>' +
      '<button type="button" class="rb" id="bLoop" aria-pressed="false">' + I('loop', 30) + '<span>반복</span></button>' +
      '<button type="button" class="rb" id="bNote">' + I('note', 30) + '<span>노트</span></button></aside>' +
    '<div class="pbot"><div class="subs" id="subs">' +
      '<div class="coach" id="coach" hidden>파란색 덩어리를 누르면 뜻을 보고 북마크할 수 있어요</div>' +
      '<div class="pop" id="pop" hidden></div>' +
      '<div><div class="act" id="act"></div></div>' +
      '<div class="words" id="words" aria-live="polite"></div><div class="ko" id="ko"></div>' +
      '<button type="button" class="peek" id="peek">자막 보기<small>리스닝 모드 · 소리에 집중해 보세요</small></button>' +
      '<button type="button" class="bmk" id="bmk" aria-label="이 덩어리 북마크">' + I('bm', 32) + '</button></div>' +
      '<div class="pline"><i id="pf"></i></div>' +
      '<div class="pctl"><button type="button" class="ib" id="prev" aria-label="이전 문장">' + I('left', 30) + '</button>' +
        '<div class="pill"><span>' + I('clock', 22) + '<b id="tmx">0:00 / 0:00</b></span><span class="mini"><i id="mini"></i></span><span class="sep"></span><span>' + I('bm', 20, 1) + '<b id="bc"></b></span></div>' +
        '<button type="button" class="ib" id="next" aria-label="다음 문장">' + I('right', 30) + '</button></div></div>' +
    '<div class="endc" id="endc" hidden></div>' +
    '<div class="lock" id="lock" hidden><span>' + I('lock', 18) + '화면 잠금 · 길게 눌러 해제</span></div>' +
    '</div>';

  var PL = $('pl'), ST = $('stage'), vids = [].slice.call(ST.querySelectorAll('video')), poster = $('poster'), BD = $('board');

  /* 대사를 낱말 칩으로 */
  function chips(html) {
    var t = document.createElement('div'), out = [], last = null; t.innerHTML = html;
    [].forEach.call(t.childNodes, function (nd) {
      if (nd.nodeType === 3) {
        var s = nd.nodeValue, m = s.match(/^(\S+)/);
        if (m && last) { last.tail = (last.tail || '') + m[1]; s = s.slice(m[1].length); }
        s.split(/\s+/).filter(Boolean).forEach(function (w) { last = { t: esc(w), len: w.length }; out.push(last); });
      } else if (nd.tagName === 'B') { last = { t: nd.innerHTML, ck: 1, len: nd.textContent.length }; out.push(last); }
      else if (nd.tagName === 'I') { out.push({ sl: 1 }); last = null; }
      else { last = { t: nd.outerHTML, len: nd.textContent.length }; out.push(last); }
    });
    return out;
  }
  function drawSubs() {
    var cs = chips(L.L[i][1]), tot = 0, acc = 0;
    $('words').innerHTML = cs.map(function (c) {
      if (c.sl) return '<span class="sl">/</span>';
      var inner = c.t + (c.tail ? esc(c.tail) : '');
      return c.ck ? '<button type="button" class="w ck lit" aria-label="덩어리 뜻 보기">' + inner + '</button>' : '<span class="w lit">' + inner + '</span>';
    }).join('');
    wEls = [].slice.call($('words').querySelectorAll('.w')); wStart = [];
    var ws = cs.filter(function (c) { return !c.sl; });
    ws.forEach(function (c) { tot += c.len + 1; });
    ws.forEach(function (c) { wStart.push(acc / tot * .9); acc += c.len + 1; });
  }
  function karaoke(f) { for (var x = 0; x < wEls.length; x++) wEls[x].classList.toggle('lit', f == null || wStart[x] <= f); }

  /* 말하는 사람이 화면 가운데 오도록 영상 위치 계산 */
  function place() {
    var cw = ST.clientWidth, ch = ST.clientHeight, who = L.L[i][0], sw, sh, left, top, px = 50, py = 50;
    if (!cw || !ch) return;
    if (fit) { sw = Math.min(cw, ch * 1.75); sh = sw / 1.75; left = (cw - sw) / 2; top = (ch - sh) / 2; }
    else {
      sw = Math.max(cw, ch * 1.75); sh = sw / 1.75;
      if (sw > cw + 1) px = Math.max(0, Math.min(100, (cw / 2 - FOCUS[who] * sw) / (cw - sw) * 100));
      if (sh > ch + 1) py = Math.max(0, Math.min(100, (ch / 2 - .4 * sh) / (ch - sh) * 100));
      left = (cw - sw) * px / 100; top = (ch - sh) * py / 100;
    }
    var pos = px.toFixed(1) + '% ' + py.toFixed(1) + '%';
    vids.forEach(function (v) { v.style.objectPosition = pos; }); poster.style.objectPosition = pos;
    /* 칠판 글씨: 선생님 화면이고 칠판이 화면 안에 다 보일 때만 */
    var bl = left + .43 * sw, bt = top + .1 * sh, bw = .5 * sw, bh = .36 * sh;
    var showB = who === 0 && bl >= 0 && bl + bw <= cw + 1 && bt >= 0 && cw / ch > 1.15;
    BD.classList.toggle('on', showB);
    if (showB) { var txt = BD.querySelector('b').textContent, len = txt.length, fs = sh * (len > 16 ? .058 : len > 11 ? .07 : len > 7 ? .084 : .1); BD.style.cssText = 'left:' + bl + 'px;top:' + bt + 'px;width:' + bw + 'px;height:' + bh + 'px;font-size:' + fs + 'px'; }
  }

  function D(k) { return dur[k] || Math.max(1.2, plain(L.L[k][1]).length * .075); }
  function G(k) { return L.L[k][0] ? 3 : .8; }
  function base(k) { var s = 0; for (var j = 0; j < k; j++) s += D(j) + G(j); return s; }
  function fmt(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  function act() {
    var l = L.L[i], a = $('act'), idx = ' <em>' + (i + 1) + '/4</em>';
    if (phase === 'repeat') { a.className = 'act rp'; a.innerHTML = I('mic', 16) + '따라 말하기 <b id="cdn">3</b>' + idx; lastCd = 3; }
    else { a.className = 'act'; a.innerHTML = '<i></i>' + (l[0] ? '서우 · 듣고 따라 말하기' : '빛나 선생님 · 듣기') + idx; }
    ST.classList.toggle('talk', !hasVid && phase === 'speak' && on);
  }
  function modes() {
    PL.classList.toggle('listen', listen); PL.classList.toggle('peek', peek); PL.classList.toggle('noko', !ko); PL.classList.toggle('fit', fit);
    $('bListen').classList.toggle('on', listen); $('bListen').setAttribute('aria-pressed', listen);
    $('bLoop').classList.toggle('on', loop); $('bLoop').setAttribute('aria-pressed', loop);
    $('bKo').classList.toggle('on', !ko); $('bKo').innerHTML = (ko ? I('tr', 30) : '<span class="abc">ABC</span>') + '<span>' + (ko ? '번역' : '영어만') + '</span>';
  }
  function syncBm() {
    var b = !!S.bm[n + ':L:' + i]; $('bmk').classList.toggle('on', b);
    var pk = $('pk'); if (pk) pk.classList.toggle('on', b);
    $('bc').textContent = dayStat(dkey()).b + ' / ' + GOAL.b;
  }
  function closePop() { $('pop').hidden = true; $('pop').innerHTML = ''; }
  function coachOff() { if (!$('coach').hidden) { $('coach').hidden = true; S.tip.ck = 1; save(); } }
  function show() {
    var l = L.L[i], who = l[0];
    vids.forEach(function (v, k) { v.classList.toggle('on', k === i && !bad[k]); if (k !== i) { try { v.pause(); } catch (e) {} } });
    poster.src = FACE[who]; poster.classList.toggle('on', !!bad[i] || vids[i].readyState < 2);
    $('av').src = FACE[who]; $('av').style.setProperty('--fx', who ? '92%' : '1%'); $('whoN').textContent = NAMES[who];
    var tmp = document.createElement('div'); tmp.innerHTML = l[1]; var bb = tmp.querySelector('b');
    BD.querySelector('b').textContent = bb ? bb.textContent : L.w;
    drawSubs(); $('ko').textContent = l[2]; peek = false; closePop(); act(); modes(); syncBm(); place();
  }
  function setOn(x) { on = x; PL.classList.toggle('playing', on); $('cplay').setAttribute('aria-label', on ? '일시 정지' : '재생'); ST.classList.toggle('talk', !hasVid && phase === 'speak' && on); }

  function startLine() {
    clearTimeout(tm); hush(); phase = 'speak'; act(); spT0 = Date.now();
    var l = L.L[i], v = vids[i];
    if (bad[i]) {
      /* 기기 음성: 소리가 바로 끝나거나 끝났다는 신호가 안 와도 문장 길이만큼은 보여 준다 */
      var t0 = Date.now(), need = D(i) / rate * 1000, fired = 0;
      var end1 = function () { if (fired) return; fired = 1; clearTimeout(tm); var w = need - (Date.now() - t0); if (w > 60) tm = setTimeout(lineDone, w); else lineDone(); };
      say(plain(l[1]), l[0] ? 1.25 : 1, end1, .9 * rate);
      tm = setTimeout(end1, need * 2 + 2500);
      return;
    }
    try { v.currentTime = 0; } catch (e) {}
    v.playbackRate = rate; v.muted = false;
    var p = v.play();
    if (p && p.catch) p.catch(function () { if (on && phase === 'speak') { setOn(false); phase = 'idle'; act(); } });
  }
  function lineDone() {
    if (!on) return;
    var l = L.L[i]; day().w[n + ':' + i] = 1; S.p[n] = Math.max(S.p[n] || 0, (i + 1) / 4 * .75); save(); karaoke(null);
    phase = l[0] ? 'repeat' : 'gap'; gapT0 = Date.now(); act();
    tm = setTimeout(function () { if (!on) return; if (loop) startLine(); else if (i < 3) { i++; coachOff(); show(); startLine(); } else finish(); }, G(i) * 1000);
  }
  function finish() {
    setOn(false); fin = true; phase = 'idle'; S.v[n] = 1; S.tip.ck = 1; save(); act();
    var e = $('endc'); e.hidden = false;
    e.innerHTML = '<div class="ec"><span class="okc">' + I('check', 32) + '</span><h2>시청 완료!</h2><p>오늘의 덩어리 4개를 들었어요.<br>이제 우리말만 보고 말해 볼까요?</p><a class="cta" href="/shadow/' + n + '">' + I('mic', 22) + '연습하기</a><div class="r2"><button type="button" class="cta g sm" id="again">다시 보기</button>' + (n < LS.length ? '<a class="cta g sm" href="/play/' + (n + 1) + '">다음 강의</a>' : '') + '</div></div>';
    $('again').onclick = function (ev) { ev.stopPropagation(); play(); };
  }
  function play() {
    if (fin) { fin = false; i = 0; $('endc').hidden = true; phase = 'idle'; show(); }
    closePop(); setOn(true);
    var v = vids[i];
    if (phase === 'speak' && !bad[i] && v.currentTime > 0 && !v.ended) { v.playbackRate = rate; var p = v.play(); if (p && p.catch) p.catch(function () { setOn(false); }); }
    else startLine();
  }
  function pause() {
    setOn(false); clearTimeout(tm);
    if (phase === 'speak') { if (bad[i]) { hush(); phase = 'idle'; } else vids[i].pause(); }
    else { phase = 'idle'; act(); }
  }
  function toggle() { on ? pause() : play(); }
  function jump(k) { fin = false; $('endc').hidden = true; clearTimeout(tm); hush(); i = (k + 4) % 4; phase = 'idle'; coachOff(); show(); if (on) startLine(); else karaoke(null); }

  vids.forEach(function (v, k) {
    v.addEventListener('loadedmetadata', function () { if (isFinite(v.duration)) dur[k] = v.duration; });
    v.addEventListener('loadeddata', function () { if (k === i) poster.classList.remove('on'); });
    v.addEventListener('ended', function () { if (k === i && on && phase === 'speak') lineDone(); });
    v.addEventListener('error', function () { bad[k] = true; if (k === i) { v.classList.remove('on'); poster.classList.add('on'); if (on && phase === 'speak') startLine(); } });
  });

  /* 조작 */
  PL.addEventListener('click', function (e) {
    if (locked || !PL.contains(e.target)) return; /* 누르는 순간 아이콘이 바뀐 단추는 건너뛴다 */
    if (e.target.closest('.w.ck')) { openPop(); return; }
    if (e.target.closest('button,a,.pop,.pill,.ec,.coach')) return;
    if (!$('pop').hidden) { closePop(); return; }
    toggle();
  });
  $('cplay').onclick = function (e) { e.stopPropagation(); toggle(); };
  $('prev').onclick = function () { jump(i - 1); };
  $('next').onclick = function () { jump(i + 1); };
  $('bListen').onclick = function () { listen = !listen; peek = false; modes(); };
  $('peek').onclick = function () { peek = true; modes(); };
  $('bKo').onclick = function () { ko = !ko; modes(); };
  $('bLoop').onclick = function () { loop = !loop; modes(); };
  $('coach').onclick = coachOff;
  $('bmk').onclick = function () { toggleBm(n + ':L:' + i); syncBm(); coachOff(); };

  function openPop() {
    var l = L.L[i], key = n + ':L:' + i; if (on) pause(); coachOff();
    var p = $('pop'); p.hidden = false;
    p.innerHTML = '<div class="pt"><b>' + esc(l[4]) + '</b><span>' + esc(l[5]) + '</span></div><button type="button" class="pd" id="pd">자세히</button><button type="button" class="pk' + (S.bm[key] ? ' on' : '') + '" id="pk" aria-label="북마크">' + I('bm', 24) + '</button>';
    $('pk').onclick = function () { toggleBm(key); syncBm(); };
    $('pd').onclick = openPoint;
  }
  function openPoint() {
    var l = L.L[i], k = i;
    openSheet('핵심 포인트', '<div class="bx core"><h3>' + NAMES[l[0]] + '의 문장</h3><p>' + esc(plain(l[1])) + '</p><div style="opacity:.8;margin-top:6px;font-size:16px">' + esc(l[2]) + '</div></div>' +
      '<h3 style="font-size:20px;font-weight:800;margin-top:6px">' + esc(l[3]) + '</h3>' +
      '<div class="cmp"><div class="d"><b>' + esc(l[4]) + '</b><span>' + esc(l[5]) + '</span></div><div><b>' + esc(l[6]) + '</b><span>' + esc(l[7]) + '</span></div></div>' +
      '<button type="button" class="cta g sm" id="ptl">' + I('vol', 22) + '문장 듣기</button>',
      function (d) { d.querySelector('#ptl').onclick = function () { voice(n, k, plain(l[1])); }; });
  }
  function reviewItems() { var a = []; if (n > 1) { var p = LS[n - 2]; a.push([n - 1, p.C[0]], [n - 1, p.C[2]]); } if (n % 3 === 0 && n > 3) { a.push([n - 3, LS[n - 4].C[1]]); } return a; }
  $('bNote').onclick = function () {
    if (on) pause();
    var rv = reviewItems(), stage = fin || S.v[n] ? 3 : L.L[i][0] ? 2 : i > 0 ? 1 : 0;
    var steps = [['장면 보기와 듣기', '대화 4문장 전체 듣기'], ['덩어리 확인', '파란 바탕 덩어리와 핵심 의미 연결'], ['서우 역할 따라 말하기', '따라 말하기 표시가 나오면 소리 내어 반복'], ['말하기 연습', '우리말 6문장을 영어로 바꿔 말하기'], ['결과 확인과 생활 미션', '성취 기준 판정 후 실생활 적용']];
    openSheet(n + '강 수업 노트',
      '<div class="bx"><h3>오늘의 장면</h3><p>' + esc(L.sc) + '</p>' + (hasVid ? '' : '<div class="crit">이 강의는 장면 사진과 기기 음성으로 들어요.</div>') + '</div>' +
      '<div class="bx core"><h3>핵심 의미</h3><p>' + esc(L.core) + '</p><div class="tags">' + L.br.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div>' +
      '<div class="bx"><h3>수업 후 할 수 있는 것</h3><ul>' + L.cd.map(function (x, k) { return '<li><em>' + (k + 1) + '</em>' + esc(x) + '</li>'; }).join('') + '</ul><div class="crit">성취 기준 · 우리말 제시 후 3초 안에 덩어리를 넣어 말하기, 6개 중 5개 이상</div></div>' +
      '<div class="bx"><h3>수업 순서</h3><ol>' + steps.map(function (x, k) { return '<li' + (k === stage ? ' class="on"' : '') + '><em>' + (k + 1) + '</em><span>' + x[0] + '<small>' + x[1] + '</small></span></li>'; }).join('') + '</ol></div>' +
      '<div class="bx"><h3>자막 읽는 법</h3><ul><li><em>1</em><span><b class="ck">파란 바탕</b> 오늘의 덩어리 · 누르면 뜻 보기</span></li><li><em>2</em><span><u>밑줄</u> 힘주어 말하는 곳</span></li><li><em>3</em><span>빗금( / ) 끊어 읽는 곳</span></li></ul></div>' +
      (rv.length ? '<div class="bx"><h3>지난 강 복습</h3><div class="lst" id="rvl">' + rv.map(function (x, k) { return '<button type="button" class="row" data-i="' + k + '"><span class="m"><b class="ck">' + esc(x[1][0]) + '</b><span>' + esc(x[1][2]) + '</span><small>' + x[0] + '강</small></span><span class="pb">' + I('vol', 22) + '</span></button>'; }).join('') + '</div></div>' : '') +
      '<a class="cta" href="/shadow/' + n + '">' + I('mic', 22) + '말하기 연습</a>',
      function (d) { var r = d.querySelector('#rvl'); if (r) r.onclick = function (e) { var b = e.target.closest('button'); if (b) say(rv[b.dataset.i][1][1]); }; });
  };
  $('more').onclick = function () {
    var fsOk = !!document.documentElement.requestFullscreen;
    function seg(id, items, curv) { return '<div class="seg" id="' + id + '">' + items.map(function (x) { return '<button type="button" data-v="' + x[0] + '"' + (String(x[0]) === String(curv) ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }
    openSheet('설정',
      '<div class="opt"><span>재생 속도</span>' + seg('oR', [[.8, '0.8배'], [1, '1.0배'], [1.2, '1.2배']], rate) + '</div>' +
      '<div class="opt"><span>자막</span>' + seg('oS', [['a', '모두'], ['e', '영어만'], ['n', '숨김']], listen ? 'n' : ko ? 'a' : 'e') + '</div>' +
      '<div class="opt"><span>화면</span>' + seg('oF', [[0, '꽉 채움'], [1, '전체 보기']], fit ? 1 : 0) + '</div>' +
      '<div style="display:flex;gap:10px;margin-top:8px">' + (fsOk ? '<button type="button" class="cta g sm" id="oFs">' + I('fs', 20) + '전체 화면</button>' : '') + '<button type="button" class="cta g sm" id="oLk">' + I('lock', 20) + '화면 잠금</button></div>',
      function (d) {
        function bind(id, fn) { d.querySelector('#' + id).onclick = function (e) { var b = e.target.closest('button'); if (!b) return;[].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); fn(b.dataset.v); }; }
        bind('oR', function (v) { rate = parseFloat(v); vids[i].playbackRate = rate; });
        bind('oS', function (v) { listen = v === 'n'; ko = v === 'a' || (v === 'n' && ko); peek = false; modes(); });
        bind('oF', function (v) { fit = v === '1'; modes(); place(); });
        if (fsOk) d.querySelector('#oFs').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); closeSheet(); };
        d.querySelector('#oLk').onclick = function () { closeSheet(); lockOn(); };
      });
  };
  /* 화면 잠금: 길게 눌러 해제 */
  var LK = $('lock');
  function lockOn() { locked = true; LK.hidden = false; LK.classList.remove('dim'); clearTimeout(dimT); dimT = setTimeout(function () { LK.classList.add('dim'); }, 2500); }
  function lockOff() { locked = false; LK.hidden = true; }
  LK.addEventListener('pointerdown', function () { LK.classList.remove('dim'); clearTimeout(dimT); lp = setTimeout(lockOff, 800); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { LK.addEventListener(t, function () { clearTimeout(lp); if (locked) dimT = setTimeout(function () { LK.classList.add('dim'); }, 1500); }); });
  LK.addEventListener('click', function (e) { e.stopPropagation(); });

  function onKey(e) { if (sheetEl || locked) return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowLeft') jump(i - 1); else if (e.key === 'ArrowRight') jump(i + 1); }
  document.addEventListener('keydown', onKey); window.addEventListener('resize', place);

  tick = setInterval(function () {
    var v = vids[i], c = 0, total = base(4);
    if (phase === 'speak') {
      if (!bad[i] && v.duration) { c = v.currentTime; if (on) karaoke(v.currentTime / v.duration); }
      else { c = Math.min((Date.now() - spT0) / 1000 * rate, D(i)); if (on) karaoke(c / D(i)); }
    } else if (phase === 'repeat' || phase === 'gap') {
      var g = Math.min((Date.now() - gapT0) / 1000, G(i)); c = D(i) + g;
      if (phase === 'repeat') { var left = Math.max(1, Math.ceil(3 - g)); if (left !== lastCd) { lastCd = left; var e = $('cdn'); if (e) e.textContent = left; } }
    }
    var el = fin ? total : base(i) + c, p = total ? Math.min(el / total, 1) : 0;
    $('pf').style.width = p * 100 + '%'; $('mini').style.width = p * 100 + '%'; $('tmx').textContent = fmt(el) + ' / ' + fmt(total);
  }, 100);

  show();
  setTimeout(function () { ST.classList.add('rdy'); }, 60);
  if (!S.tip.ck) $('coach').hidden = false;
  if (auto) play();

  return function () {
    clearInterval(tick); clearTimeout(tm); clearTimeout(lp); clearTimeout(dimT);
    document.removeEventListener('keydown', onKey); window.removeEventListener('resize', place);
    vids.forEach(function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} });
  };
};

/* ================= 말하기 카드 (연습하기 · 단계 복습 공용) =================
   o: { title, back, items:[{n,k}], label(it), onMark(k, v, ms), onDone() } */
function drill(o) {
  var items = o.items, N = items.length, k = 0, t0, busy = 0, lck = 0, slow = 0, rec = null, nextT = null;
  function cur1() { return LS[items[k].n - 1].C[items[k].k]; }
  function key1() { return items[k].n + ':C:' + items[k].k; }
  var R = window.SpeechRecognition || window.webkitSpeechRecognition;
  var D0 = R ? '마이크를 누르고 <b>3초 안에</b> 영어로 말해요' : '소리 내어 말한 뒤 아래에서 결과를 골라요';
  app.innerHTML = '<div class="sd">' +
    '<header class="sdt"><a class="ib" href="' + o.back + '" aria-label="돌아가기">' + I('back', 28) + '</a><h1>' + o.title + '</h1><span class="cnt"></span></header>' +
    '<div class="sdv"><img src="/img/student.webp" alt=""><span class="lb" id="lb"></span><div class="bar"><i id="bar"></i></div></div>' +
    '<section class="sdc"><div class="sdc-h"><b id="no"></b><button type="button" class="ib" id="bm" aria-label="북마크">' + I('bm', 28) + '</button></div>' +
      '<div class="lead">우리말을 보고 영어로</div><div class="q" id="ko"></div><div class="a ph" id="en" aria-live="polite"></div>' +
      '<div class="ctl"><button type="button" class="cb" id="slow" aria-pressed="false">' + I('slow', 30) + '<span>천천히</span></button><button type="button" class="cb main" id="ans" aria-label="정답 듣기">' + I('vol', 30) + '</button><button type="button" class="cb" id="hint">' + I('bulb', 30) + '<span>힌트</span></button></div></section>' +
    '<p class="msg" id="ms"></p>' +
    '<div class="rec">' + (R ? '<button type="button" class="mic" id="mc" aria-label="말하기 시작"><i>' + I('mic', 38) + '</i></button>' : '') +
      '<div class="judge"><button type="button" class="jb ok" id="ok">' + I('check', 20) + '성공</button><button type="button" class="jb" id="no2">' + I('redo', 20) + '한 번 더</button></div>' +
      '<div class="chal">' + (R ? '3초 안에 말하기 <b>ON</b>' : '이 브라우저는 음성 인식을 지원하지 않아 직접 판정해요') + '</div></div></div>';

  function msg(h, c) { var m = $('ms'); m.className = 'msg' + (c ? ' ' + c : ''); m.innerHTML = h; }
  function syncBm() { $('bm').classList.toggle('on', !!S.bm[key1()]); }
  function show() {
    var c = cur1(); $('no').innerHTML = (k + 1) + '<small> / ' + N + '</small>'; $('ko').textContent = c[2]; $('lb').textContent = o.label(items[k]);
    $('en').className = 'a ph'; $('en').textContent = '영어 문장은 말한 뒤에 보여요';
    $('bar').style.width = k / N * 100 + '%'; msg(D0); t0 = Date.now(); busy = 0; lck = 0; syncBm();
  }
  function ans() { var c = cur1(); $('en').className = 'a'; $('en').innerHTML = hl(c[1], c[0]); }
  function mark(v, ms) {
    o.onMark(k, v, ms || Date.now() - t0); day().p++; save();
    if (k < N - 1) { k++; show(); } else o.onDone();
  }
  $('ans').onclick = function () { ans(); hush(); say(cur1()[1], 1, null, slow ? .6 : .9); };
  $('slow').onclick = function () { slow = !slow; this.classList.toggle('on', !!slow); this.setAttribute('aria-pressed', !!slow); };
  $('hint').onclick = function () { if ($('en').classList.contains('ph')) { $('en').className = 'a'; $('en').innerHTML = '<b class="ck">' + esc(cur1()[0]) + '</b>'; } };
  $('bm').onclick = function () { toggleBm(key1()); syncBm(); };
  $('ok').onclick = function () { if (!lck) mark(1); };
  $('no2').onclick = function () { if (!lck) mark(0); };
  if (R) $('mc').onclick = function () {
    if (busy || lck) return; busy = 1; hush();
    var g = new R(), ts = Date.now(), c = cur1(), got = 0, mc = $('mc'); rec = g;
    g.lang = 'en-US'; g.maxAlternatives = 3; msg('듣는 중… 지금 말해요'); mc.classList.add('lv');
    g.onresult = function (e) {
      var a = e.results[0], v = 0, q; for (q = 0; q < a.length; q++) if (nm(a[q].transcript).indexOf(nm(c[0]).trim()) >= 0) v = 1;
      var ms = Date.now() - ts; got = 1; lck = 1; ans();
      msg('“' + esc(a[0].transcript) + '” · ' + (ms / 1000).toFixed(1) + '초<br><b>' + (v ? '성공!' : '한 번 더 연습해요') + '</b>', v ? 'ok' : 'no');
      nextT = setTimeout(function () { mark(v, ms); }, 1800);
    };
    g.onerror = function () { got = 1; busy = 0; msg('음성 인식이 안 됐어요 · 아래 단추로 직접 골라요'); };
    g.onend = function () { mc.classList.remove('lv'); if (!got) { busy = 0; msg('들린 말이 없어요 · 다시 눌러 말해요'); } };
    try { g.start(); } catch (e) { busy = 0; mc.classList.remove('lv'); }
  };
  show();
  return function () { clearTimeout(nextT); if (rec) { try { rec.onresult = rec.onerror = rec.onend = null; rec.abort(); } catch (e) {} } };
}

/* ================= 연습하기 ================= */
V.shadow = function (r) {
  var n = valid(r.n), L = LS[n - 1], fresh = 1;
  document.title = n + '강 연습하기 · 덩어리 영어';
  return drill({
    title: '연습하기', back: '/play/' + n,
    items: [0, 1, 2, 3, 4, 5].map(function (k) { return { n: n, k: k }; }),
    label: function () { return n + '강 · ' + L.w + ' · 서우 역할'; },
    onMark: function (k, v, ms) { if (fresh) { S.r[n] = { c: [], t: [] }; fresh = 0; } S.r[n].c[k] = v; S.r[n].t[k] = ms; },
    onDone: function () { to('/result/' + n); }
  });
};

/* ================= 단계 복습: 강마다 한 문장씩 8문장을 섞어 말하기 ================= */
V.review = function (r) {
  var s = r.n >= 1 && r.n <= NS ? r.n - 1 : sof(cur()), items = [], out = [];
  sr(s).forEach(function (n) {
    var x = res(n).r, all = [0, 1, 2, 3, 4, 5], weak = all.filter(function (k) { return x.c[k] === 0; }), pool = weak.length ? weak : all;   // 틀렸던 덩어리 먼저
    items.push({ n: n, k: pool[Math.floor(Math.random() * pool.length)] });
  });
  shuffle(items);
  document.title = (s + 1) + '단계 복습 · 덩어리 영어';
  function summary() {
    var N = items.length, ok = 0, ts = 0, miss = [], C = 2 * Math.PI * 78, k;
    for (k = 0; k < N; k++) { if (out[k] && out[k].v) ok++; else miss.push(items[k]); ts += out[k] ? out[k].ms : 0; }
    var avg = ts / N / 1000, pass = ok >= Math.ceil(N * .75), p = ok / N;
    S.rv[s] = { ok: ok, n: N, ms: Math.round(ts / N), at: Date.now() }; save();
    document.body.className = 'v-result'; var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = '#FFFFFF'; window.scrollTo(0, 0);
    app.innerHTML = '<div class="pg bare">' +
      '<header class="top"><a class="ib" href="/watch/' + (s + 1) + '" aria-label="강의 목록">' + I('back') + '</a><h1>' + (s + 1) + '단계 복습 결과</h1><span class="sp"></span></header>' +
      '<section class="score"><svg viewBox="0 0 190 190" role="img" aria-label="' + N + '개 중 ' + ok + '개 성공"><circle cx="95" cy="95" r="78" fill="none" stroke="#E1E6FF" stroke-width="18"/>' + (p > 0 ? '<circle cx="95" cy="95" r="78" fill="none" stroke="#3D5AFE" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 95 95)"/>' : '') + '<text x="95" y="104" text-anchor="middle" font-size="48" font-weight="800" fill="#131735">' + ok + '<tspan font-size="24" fill="#8A8FA8"> / ' + N + '</tspan></text><text x="95" y="130" text-anchor="middle" font-size="14" font-weight="700" fill="#8A8FA8">성공한 덩어리</text></svg>' +
        '<h2>' + (pass ? '단계 복습 통과!' : '조금만 더 다지면 돼요') + '</h2><p>' + (s + 1) + '단계 · ' + esc(STG[s].t) + ' · 기준 ' + N + '개 중 ' + Math.ceil(N * .75) + '개 이상</p></section>' +
      '<div class="g3"><div class="stt"><b class="c3">' + ok + '</b><span>성공</span></div><div class="stt"><b class="c1">' + (N - ok) + '</b><span>한 번 더</span></div><div class="stt"><b>' + avg.toFixed(1) + '초</b><span>평균 시간</span></div></div>' +
      '<h2 class="h2">다시 볼 덩어리</h2>' + (miss.length ? '<div class="lst col2" id="ml">' + miss.map(function (it, q) { var c = LS[it.n - 1].C[it.k]; return '<button type="button" class="row" data-i="' + q + '"><span class="m"><b class="ck">' + esc(c[0]) + '</b><span class="en">' + esc(c[1]) + '</span><span>' + esc(c[2]) + '</span><small>' + it.n + '강 · ' + esc(LS[it.n - 1].t) + '</small></span><span class="pb">' + I('vol', 22) + '</span></button>'; }).join('') + '</div>' : '<div class="emp"><b>놓친 덩어리가 없어요</b>이 단계의 덩어리를 모두 말했어요</div>') +
      '<div class="foot"><a href="/review/' + (s + 1) + '" class="cta' + (pass ? ' g' : '') + '">다시 복습</a>' + (s + 1 < NS ? '<a href="/watch/' + (s + 2) + '" class="cta' + (pass ? '' : ' g') + '">' + (s + 2) + '단계 보기</a>' : '<a href="/watch" class="cta' + (pass ? '' : ' g') + '">전체 강의</a>') + '</div></div>';
    if (miss.length) $('ml').onclick = function (e) { var b = e.target.closest('button'); if (b) { var it = miss[b.dataset.i]; hush(); say(LS[it.n - 1].C[it.k][1]); } };
  }
  return drill({
    title: (s + 1) + '단계 복습', back: '/watch/' + (s + 1), items: items,
    label: function (it) { return it.n + '강 · ' + LS[it.n - 1].w + ' · 섞어 말하기'; },
    onMark: function (k, v, ms) { out[k] = { v: v, ms: ms }; },
    onDone: summary
  });
};

/* ================= 결과 ================= */
V.result = function (r) {
  var n = valid(r.n), L = LS[n - 1], x = res(n), avg = x.tn ? x.ts / x.tn / 1000 : null, pass = x.ok >= 5, flu = avg != null && avg <= 3, did = x.tr > 0;
  var C = 2 * Math.PI * 78, p = x.ok / 6;
  document.title = n + '강 결과 · 덩어리 영어';
  app.innerHTML = '<div class="pg bare">' +
    '<header class="top"><a class="ib" href="/watch" aria-label="강의 목록">' + I('back') + '</a><h1>' + n + '강 결과</h1><span class="sp"></span></header>' +
    '<section class="score"><svg viewBox="0 0 190 190" role="img" aria-label="6개 중 ' + x.ok + '개 성공"><circle cx="95" cy="95" r="78" fill="none" stroke="#E1E6FF" stroke-width="18"/>' + (p > 0 ? '<circle cx="95" cy="95" r="78" fill="none" stroke="#3D5AFE" stroke-width="18" stroke-linecap="round" stroke-dasharray="' + (C * p).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 95 95)"/>' : '') + '<text x="95" y="104" text-anchor="middle" font-size="48" font-weight="800" fill="#131735">' + x.ok + '<tspan font-size="24" fill="#8A8FA8"> / 6</tspan></text><text x="95" y="130" text-anchor="middle" font-size="14" font-weight="700" fill="#8A8FA8">성공한 덩어리</text></svg>' +
      '<h2>' + (!did ? '아직 연습 전이에요' : pass ? '목표 달성!' : '조금만 더 하면 돼요') + '</h2><p>목표 · ' + esc(L.g) + '</p></section>' +
    '<div class="g3"><div class="stt"><b class="c3">' + x.ok + '</b><span>성공</span></div><div class="stt"><b class="c1">' + (x.tr - x.ok) + '</b><span>한 번 더</span></div><div class="stt"><b>' + sec(x) + '</b><span>평균 시간</span></div></div>' +
    '<h2 class="h2">성취 판정</h2><div class="info">' +
      (did ? '<div class="bx ' + (pass ? 'ok' : 'ng') + '"><h3>' + (pass ? '목표 달성' : '목표 미달성 · 한 번 더 연습 권장') + '</h3>' +
        '<div class="jr"><b>정확성</b><span>' + x.ok + ' / 6 · 기준 5개 이상 · ' + (pass ? '충족' : '미충족') + '</span></div>' +
        '<div class="jr"><b>유창성</b><span>' + (avg != null ? avg.toFixed(1) + '초' : '기록 없음') + ' · 기준 3초 이내 · ' + (flu ? '충족' : '미충족') + '</span></div>' +
        '<div class="jr"><b>적용</b><span>생활 미션 · ' + (S.ms[n] ? '완료' : '아래에서 표시') + '</span></div></div>' : '<div class="emp"><b>말하기 연습을 마치면 판정이 나와요</b>우리말 6문장을 영어로 바꿔 말해 보세요</div>') +
      '<div class="bx ms"><h3>생활 미션</h3><p>' + esc(L.ms) + '</p><button type="button" class="mchk' + (S.ms[n] ? ' on' : '') + '" id="mchk"><i>' + I('check', 18) + '</i>미션을 해냈어요</button></div></div>' +
    '<h2 class="h2">덩어리별 결과</h2><div class="lst col2" id="rl">' + L.C.map(function (c, k) { var v = x.r.c[k]; return '<button type="button" class="row" data-k="' + k + '"><span class="m"><b class="ck">' + esc(c[0]) + '</b><span>' + esc(c[2]) + '</span></span><span class="tag' + (v == null ? '' : v ? ' g' : ' a') + '">' + (v == null ? '미응시' : v ? '성공' : '한 번 더') + '</span><span class="pb">' + I('vol', 22) + '</span></button>'; }).join('') + '</div>' +
    '<h2 class="h2">이번 강에서 할 수 있게 된 것</h2><div class="bx"><ul>' + L.cd.map(function (c, k) { return '<li class="on"><em>' + (k + 1) + '</em>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
    (n < LS.length ? '<h2 class="h2">다음 강 예고</h2>' + epi(n + 1) : '') +
    '<div class="foot"><a href="/shadow/' + n + '" class="cta' + (pass ? ' g' : '') + '">' + (did ? '한 번 더 연습' : '연습하기') + '</a>' + (n % 8 === 0 || n === LS.length ? '<a href="/review/' + (sof(n) + 1) + '" class="cta' + (pass ? '' : ' g') + '">' + (sof(n) + 1) + '단계 복습</a>' : '<a href="/play/' + (n + 1) + '" class="cta' + (pass ? '' : ' g') + '">다음 ' + (n + 1) + '강</a>') + '</div></div>';
  $('rl').onclick = function (e) { var b = e.target.closest('button'); if (b) { hush(); say(L.C[b.dataset.k][1]); } };
  $('mchk').onclick = function () { if (S.ms[n]) delete S.ms[n]; else S.ms[n] = 1; save(); render(); };
};

/* ================= 북마크 ================= */
V.bookmarks = function () {
  var tab = 0;
  function draw() {
    var bms = Object.keys(S.bm).sort(function (a, b) { return S.bm[b] - S.bm[a]; }).map(bmItem).filter(Boolean), fails = [], n;
    for (n = 1; n <= LS.length; n++) (function (n) { var x = res(n); LS[n - 1].C.forEach(function (c, q) { if (x.r.c[q] === 0) fails.push({ key: n + ':C:' + q, n: n, i: q, kind: 'C', chunk: c[0], en: c[1], ko: c[2], mean: '' }); }); })(n);
    var list = tab ? fails : bms;
    app.innerHTML = '<div class="pg nv"><header class="hd"><h1>북마크</h1><a class="ib" href="/search" aria-label="검색">' + I('sch') + '</a></header>' +
      '<div class="seg" id="sg"><button type="button"' + (tab ? '' : ' class="on"') + '>모은 덩어리 ' + bms.length + '</button><button type="button"' + (tab ? ' class="on"' : '') + '>다시 연습 ' + fails.length + '</button></div>' +
      '<div class="lst col2" id="bl" style="margin-top:16px">' + (list.length ? list.map(function (it, k) {
        return '<div class="row"><button type="button" class="pb" data-p="' + k + '" aria-label="듣기">' + I('vol', 22) + '</button><span class="m"><b class="ck">' + esc(it.chunk) + '</b>' + (it.mean ? '<span>' + esc(it.mean) + '</span>' : '') + '<span class="en">' + esc(it.en) + '</span><span>' + esc(it.ko) + '</span><small>' + it.n + '강 · ' + esc(LS[it.n - 1].t) + '</small></span>' +
          (tab ? '<a class="tag a" href="/shadow/' + it.n + '">연습</a>' : '<button type="button" class="pb on" data-x="' + k + '" aria-label="북마크 해제">' + I('bm', 22, 1) + '</button>') + '</div>';
      }).join('') : '</div><div class="emp">' + (tab ? '<b>다시 연습할 덩어리가 없어요</b>말하기 연습에서 ‘한 번 더’가 나온 덩어리가 여기에 모여요' : '<b>아직 모은 덩어리가 없어요</b>영상에서 파란색 덩어리를 누르고 북마크해 보세요<a class="cta sm" href="/play/' + cur() + '">' + I('play', 18) + '시청하기</a>') + '</div><div>') + '</div></div>' + nav('bookmarks');
    $('sg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tab = b === this.children[1] ? 1 : 0; draw(); };
    $('bl').onclick = function (e) { var p = e.target.closest('[data-p]'), x = e.target.closest('[data-x]'); if (p) playItem(list[p.dataset.p]); else if (x) { toggleBm(list[x.dataset.x].key); draw(); } };
  }
  draw();
};

/* ================= 검색 ================= */
V.search = function (r) {
  var tab = 0, qv = r.q || '', b = [];
  app.innerHTML = '<div class="pg nv"><header class="hd"><h1>검색</h1></header><label class="sbx">' + I('sch', 22) + '<input id="q" type="search" aria-label="검색어" placeholder="강의 제목 또는 영어 덩어리" autocomplete="off"></label><div id="sr"></div></div>' + nav('search');
  function run() {
    var q = qv.trim().toLowerCase(), h, a = []; b = [];
    if (!q) {
      h = '<h2 class="h2">추천 검색어</h2><div class="chips" id="rc">' + ['get', 'have a pencil', 'take the bus', 'give me a hand', 'look for', 'try my best'].map(function (w) { return '<button type="button" class="chip" data-w="' + w + '">' + w + '</button>'; }).join('') + '</div>' + STG.slice(0, NS).map(function (x, s) { return '<h2 class="h2">' + (s + 1) + '단계 · ' + x.t + '</h2><div class="lst col2">' + sr(s).map(epi).join('') + '</div>'; }).join('');
    } else {
      LS.forEach(function (l, k) {
        if ((l.t + ' ' + l.w + ' ' + l.g).toLowerCase().indexOf(q) >= 0) a.push(k + 1);
        l.L.forEach(function (x, li) { var en = plain(x[1]); if ((x[4] + ' ' + x[6] + ' ' + en + ' ' + x[2] + ' ' + x[5]).toLowerCase().indexOf(q) >= 0) b.push({ key: (k + 1) + ':L:' + li, n: k + 1, i: li, kind: 'L', chunk: x[4], en: en, ko: x[2] }); });
        l.C.forEach(function (c, ci) { if ((c[0] + ' ' + c[1] + ' ' + c[2]).toLowerCase().indexOf(q) >= 0) b.push({ key: (k + 1) + ':C:' + ci, n: k + 1, i: ci, kind: 'C', chunk: c[0], en: c[1], ko: c[2] }); });
      });
      if (!a.length && b.length && !tab) tab = 1;
      h = '<div class="seg" id="sg" style="margin-top:16px"><button type="button"' + (tab ? '' : ' class="on"') + '>강의 ' + a.length + '</button><button type="button"' + (tab ? ' class="on"' : '') + '>덩어리 문장 ' + b.length + '</button></div><div class="cnt">검색 결과 ' + (tab ? b.length : a.length) + '개</div>' +
        (tab ? (b.length ? '<div class="lst col2" id="rs">' + b.map(function (it, k) { return '<div class="row"><button type="button" class="pb" data-p="' + k + '" aria-label="듣기">' + I('vol', 22) + '</button><span class="m"><b class="ck">' + esc(it.chunk) + '</b><span class="en">' + esc(it.en) + '</span><span>' + esc(it.ko) + '</span><small>' + it.n + '강</small></span><button type="button" class="pb' + (S.bm[it.key] ? ' on' : '') + '" data-x="' + k + '" aria-label="북마크">' + I('bm', 22, S.bm[it.key]) + '</button></div>'; }).join('') + '</div>' : '<div class="emp">검색 결과가 없어요</div>')
          : (a.length ? '<div class="lst col2">' + a.map(function (n) { return epi(n); }).join('') + '</div>' : '<div class="emp">검색 결과가 없어요</div>'));
    }
    $('sr').innerHTML = h;
    if ($('sg')) $('sg').onclick = function (e) { var x = e.target.closest('button'); if (!x) return; tab = x === this.children[1] ? 1 : 0; run(); };
    if ($('rs')) $('rs').onclick = function (e) { var p = e.target.closest('[data-p]'), x = e.target.closest('[data-x]'); if (p) playItem(b[p.dataset.p]); else if (x) { toggleBm(b[x.dataset.x].key); run(); } };
    if ($('rc')) $('rc').onclick = function (e) { var t = e.target.closest('button'); if (t) { qv = t.dataset.w; $('q').value = qv; tab = 1; run(); } };
  }
  $('q').value = qv; $('q').oninput = function () { qv = this.value; run(); }; run();
};

/* ================= MY ================= */
V.my = function () {
  var w = 0, ok = 0, T = { ts: 0, tn: 0 }, a = [], n, sk = streak();
  for (n = 1; n <= LS.length; n++) (function (n) { var x = res(n); if (st(n)) w++; ok += x.ok; T.ts += x.ts; T.tn += x.tn; LS[n - 1].C.forEach(function (c, q) { if (x.r.c[q] != null) a.push({ v: x.r.c[q], n: n, c: c }); }); })(n);
  var days = [], d = new Date(), tdk = dkey(); d.setDate(d.getDate() - 6);
  for (n = 0; n < 7; n++) { days.push({ k: dkey(d), l: '일월화수목금토'.charAt(d.getDay()) }); d.setDate(d.getDate() + 1); }
  var G = { e34: '초등 3~4학년', e56: '초등 5~6학년', m: '중학생', x: '학습자' };
  app.innerHTML = '<div class="pg nv"><header class="hd"><h1>MY 학습</h1><div class="streak' + (sk ? ' on' : '') + '"><i>' + I('flame', 18) + '</i>연속 <b>' + sk + '일</b></div></header>' +
    (S.ob ? '<p style="color:var(--ink2);margin:-2px 0 16px">' + (G[S.ob.g] || '학습자') + ' · 하루 ' + (S.ob.m || 10) + '분 목표</p>' : '') +
    '<div class="week">' + days.map(function (x) { return '<div class="' + (active(x.k) ? 'on' : '') + (x.k === tdk ? ' td' : '') + '"><span>' + x.l + '</span><i>' + I('check', 18) + '</i></div>'; }).join('') + '</div>' +
    '<div class="g3"><div class="stt"><b>' + w + '<small style="font-size:14px;color:var(--mut)"> / ' + LS.length + '</small></b><span>학습한 강의</span></div><div class="stt"><b class="c3">' + ok + '<small style="font-size:14px;color:var(--mut)"> / ' + LS.length * 6 + '</small></b><span>성공한 덩어리</span></div><div class="stt"><b>' + sec(T) + '</b><span>평균 말하기</span></div></div>' +
    '<h2 class="h2">단계별 진행</h2><div class="crsl">' + STG.slice(0, NS).map(function (x, s) { return crs(s); }).join('') + '</div>' +
    '<h2 class="h2">연습한 문장 다시 듣기</h2>' + (a.length ? '<div class="lst col2" id="al">' + a.map(function (x, k) { return '<button type="button" class="row" data-i="' + k + '"><span class="m"><b class="ck">' + esc(x.c[0]) + '</b><span class="en">' + esc(x.c[1]) + '</span><small>' + x.n + '강 · ' + (x.v ? '성공' : '한 번 더') + '</small></span><span class="pb">' + I('vol', 22) + '</span></button>'; }).join('') + '</div>' : '<div class="emp"><b>아직 연습한 문장이 없어요</b>말하기 연습을 마치면 여기에서 다시 들을 수 있어요</div>') +
    '<h2 class="h2">더 보기</h2><a class="lk" href="/bookmarks">북마크와 다시 연습' + I('right', 22) + '</a><a class="lk" href="/course">과정 안내' + I('right', 22) + '</a><a class="lk" href="/start">학습 설정 다시 하기' + I('right', 22) + '</a><button type="button" class="lk dn" id="rs">학습 기록 지우기</button></div>' + nav('my');
  if (a.length) $('al').onclick = function (e) { var t = e.target.closest('button'); if (t) { hush(); say(a[t.dataset.i].c[1]); } };
  $('rs').onclick = function () { if (confirm('이 기기에 저장된 학습 기록과 북마크를 모두 지울까요?')) { S = { r: {}, v: {}, p: {}, bm: {}, days: {}, ob: S.ob, tip: {}, ms: {}, rv: {} }; save(); render(); } };
};

/* ================= 시작 설문 ================= */
V.start = function () {
  var step = 0, A = { g: S.ob && S.ob.g, w: S.ob && S.ob.w, m: S.ob && S.ob.m };
  var Q = [
    { k: 'g', t: '지금 <em>몇 학년</em>인가요?', o: [['e34', '초등 3~4학년'], ['e56', '초등 5~6학년'], ['m', '중학생'], ['x', '그 외']] },
    { k: 'w', t: '영어로 <em>무엇을</em><br>하고 싶나요?', o: [['talk', '친구와 대화하기'], ['class', '학교 수업 잘 듣기'], ['trip', '여행 가서 말하기'], ['fun', '영상 자막 없이 보기']] },
    { k: 'm', t: '하루에 <em>얼마나</em><br>공부할까요?', o: [['5', '5분', '가볍게'], ['10', '10분', '추천'], ['15', '15분', '꾸준히'], ['20', '20분', '집중해서']] }
  ];
  function finish() { S.ob = { g: A.g || 'x', w: A.w || 'talk', m: A.m || '10', t: Date.now() }; save(); to('/', true); }
  function draw() {
    var top = '<div class="obt">' + (step ? '<button type="button" class="ib" id="bk" aria-label="이전">' + I('back') + '</button>' : '<span class="ib"></span>') + '<div class="pgb"><i style="width:' + (step + 1) / (Q.length + 1) * 100 + '%"></i></div><button type="button" class="skip" id="sk">건너뛰기</button></div>';
    if (step < Q.length) {
      var q = Q[step];
      app.innerHTML = '<div class="ob">' + top + '<h1>' + q.t + '</h1><div class="obg" id="og">' + q.o.map(function (o) { return '<button type="button" class="obo' + (A[q.k] === o[0] ? ' on' : '') + '" data-v="' + o[0] + '">' + o[1] + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>'; }).join('') + '</div><div class="fx"><button type="button" class="cta" id="nx"' + (A[q.k] ? '' : ' disabled') + '>계속하기</button></div></div>';
      $('og').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; A[q.k] = b.dataset.v;[].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); $('nx').disabled = false; };
      $('nx').onclick = function () { if (A[q.k]) { step++; draw(); } };
    } else {
      app.innerHTML = '<div class="ob">' + top + '<h1 style="margin-bottom:10px">하루 한 강이면<br>' + LS.length + '일 뒤<br><em>덩어리 ' + LS.length * 6 + '개</em>를 말할 수 있어요!</h1>' +
        '<div class="plan"><svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D5AFE" stop-opacity=".34"/><stop offset="1" stop-color="#3D5AFE" stop-opacity="0"/></linearGradient></defs><path d="M0 196L48 186L340 44L400 16V300H0Z" fill="url(#pg)"/><path d="M0 196L48 186L340 44L400 16" fill="none" stroke="#3D5AFE" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M48 186V300M340 44V300" stroke="#3D5AFE" stroke-width="1.5" stroke-dasharray="5 6" opacity=".5" vector-effect="non-scaling-stroke"/></svg><span class="p1">1일차 · 6개</span><span class="p2">' + LS.length + '일차</span><div class="big"><b>' + LS.length * 6 + '</b> 개<small>*하루 1강(영상 4문장 + 말하기 6문장) 학습 기준</small></div></div>' +
        '<div class="fx"><p><em>덩어리</em>로 영어 공부 Day 1</p><button type="button" class="cta" id="nx">시작하기</button></div></div>';
      $('nx').onclick = finish;
    }
    if ($('bk')) $('bk').onclick = function () { step--; draw(); };
    $('sk').onclick = finish;
  }
  draw();
};

/* ---------- 길 찾기 ---------- */
var LEGACY = { 'lecture.html': 'play', 'practice.html': 'shadow', 'result.html': 'result', 'lessons.html': 'watch', 'search.html': 'search', 'my.html': 'my', 'index.html': 'home', 'home.html': 'home' };
function parse() {
  var q = new URLSearchParams(location.search), seg = location.pathname.split('/').filter(Boolean);
  if (!seg.length) return { v: 'home' };
  if (LEGACY[seg[0]]) return { v: LEGACY[seg[0]], n: parseInt(q.get('n')) || 0, q: q.get('q') || '' };
  return { v: seg[0], n: parseInt(seg[1]) || 0, q: q.get('q') || '' };
}
var cleanup = null;
function render(auto) {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  closeSheet(); hush();
  var r = parse(), v = V[r.v] ? r.v : 'home';
  if (v === 'home' && !S.ob && !hasRecord()) { history.replaceState(null, '', '/start'); v = 'start'; }
  document.title = '덩어리 영어';
  document.body.className = 'v-' + v;
  var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = v === 'play' || v === 'shadow' || v === 'review' ? '#060818' : '#FFFFFF';
  window.scrollTo(0, 0);
  cleanup = V[v](r, auto === true) || null;
}
function to(path, replace) { history[replace ? 'replaceState' : 'pushState'](null, '', path); render(true); }
window.addEventListener('popstate', function () { render(false); });
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href]'); if (!a) return;
  var h = a.getAttribute('href'); if (h.charAt(0) !== '/' || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); to(h);
});

if (!LS.length) app.innerHTML = '<p style="padding:40px 20px">강의 정보를 불러오지 못했어요 · 새로 고침해 주세요</p>';
else render(false);
})();
