/* MYS가계부 v25 — 파일만 올리면 알아서 척척척
 * v25: '🏦 대출이자' 카테고리 추가 — 수정 시트 #txCategory에서 세금 다음·보험 앞. 대출이자·대출원리금·원리금·이자납입·이자상환·대출상환·주담대·주택담보·전세대출·신용대출·마이너스통장·마통이자·대출 자동 분류 · 새로 읽은 줄은 고정비 기본 제안 · 수정 시트에서 '대출이자'를 고르면 생활 → 고정비 · 캐시 family-ledger-v25
 * v24: '🏛️ 세금' 카테고리 추가 — 수정 시트 #txCategory에서 관리비 다음·보험 앞. 자동차세·재산세·취득세·종합소득세·부가세·세금·홈택스·위택스 등 자동 분류 · 세금은 생활/고정/사업을 사용자가 그대로 고를 수 있게 고정비 강제 전환 없음 · 캐시 family-ledger-v24
 * v23: 홈 총지출 밑 6칸(순 생활비·고정비·사업지출비 / 적금·배달·유류비)을 누르면 상세 내역 바텀시트 — 홈 카드와 같은 금액·건수, 카드·계좌 로고·상호·날짜·메모·금액·분류 배지, 생활/고정/사업은 전체|카테고리별, 줄 탭 → 거래 수정 → 저장·삭제 후 이 시트로 복귀 · 캐시 family-ledger-v23
 * v22: '🏠 관리비' 카테고리 추가(관리비·아파트관리비·관리사무소·아파트아이·전기요금·도시가스·수도요금) — 새로 읽은 줄은 고정비 기본 제안 · 수정 시트에서 '관리비'를 고르면 생활→고정비 · 캐시 family-ledger-v22
 * v21: '명세 없음' 배지 제거 — 기준 총액이 없는 카드·계좌는 홈 행·시트 헤더 모두 배지 없이 금액만(맞음 ✓ · 차이 ±X원 배지는 그대로) · 캐시 family-ledger-v21
 * v20: 홈 3칸(순 생활비/고정비/사업지출비) 바로 아래 미니 3칸 '적금·배달·유류비' 추가(총지출에 다시 더하지 않는 교차 요약) · 카테고리 '💰 적금' 신설(적금·청약·연금저축·IRP·ISA, 새로 읽은 줄은 고정비로 기본 제안) · 거래 수정 시트에 카테고리 선택(적금 고르면 생활→고정비) · 캐시 family-ledger-v20
 * v19: 총지출 = 순 생활비 + 고정비 + 사업지출비 — 홈 큰 숫자를 '총지출'로 바꾸고 바로 아래 3칸(순 생활비/고정비/사업지출비) + 카드대금·이체·제외 별도 한 줄 · 거래 분류에 '고정비(fixed)' 추가(생활 → 고정 → 사업 → 제외 1탭 순환, 수정 시트 5칩) · 새로 읽은 줄에만 보험·통신·렌탈·구독·적금·청약·대출이자 키워드로 고정비 기본 제안(저장된 분류는 건드리지 않음) · 캐시 family-ledger-v19
 * v18: Firebase 실시간 부부 동기화 연결(family-ledger-a3fa5) — config.js에 firebaseConfig 반영(가족 비밀번호는 첫 화면에서 정하고 SHA-256 앞 20자리가 가정 ID) · 설정 → 공유·백업에 '실시간 동기화' 상태·가정 ID 복사·Firestore 안내 표시 · 규칙 게시 전 permission-denied·연결 지연은 깔끔한 안내로 표시 · 캐시 family-ledger-v18
 * v17: 카드·계좌 시트 거래 줄 역할 분리 — 왼쪽 본체(날짜·상호·금액) 탭 → 거래 수정 시트(openTxSheet) · 오른쪽 분류 배지(생활/제외/사업/이체) 탭 → 분류 순환(cycleCls) · 저장·삭제 후 원래 카드·계좌 시트로 복귀 · 캐시 family-ledger-v17
 * v16: '스마트출금'의 '마트' 오탐 수정(core.js inferCategory) · 카드·계좌 시트 헤더 '국민은행 ✎ 2026년 12월' 말줄임 수정(.acct-h-title flex:1 1 auto) · 캐시 family-ledger-v16
 * v15: 홈 카드·계좌 행 iOS 스타일 스와이프 삭제(왼쪽으로 쓱 → 빨간 '삭제' 버튼 → 확인 다이얼로그 → 이번 달 내역 삭제) · 이체 자동 분류 줄을 탭하면 생활로 되살리기(취소·환불만 고정) · 캐시 family-ledger-v15
 * v14: 카드·계좌 바텀시트 하단 '이번 달 내역 삭제' 원탭 버튼(확인 다이얼로그 → 해당 계좌·귀속 월 거래·기준 명세 삭제) · 잠금 화면 입장 버튼 타원 CSS 충돌 수정 · 캐시 family-ledger-v14
 * v13: 앱 이름 MYS가계부 · 흰 바탕 하트 앱 아이콘(icon-180/192/512.png, favicon.svg) · 헤더·잠금 화면 하트 로고 · 캐시 family-ledger-v13
 * 홈(결산) · 내역 · 설정 3개 탭 / 명세서 업로드 → Gemini 자동 인식 → 결과 시트 → 결산 담기
 * v12: 카드·은행 실제 공식 로고 타일(logos/*.svg, 로컬 번들·오프라인)로 교체(brandLogoHtml → <img>) +
 *      이름 바꾸기에서 빈 중복 계좌(국민은행 등)가 막던 문제 수정 — 빈 자리는 치우고 1탭 전환, 내역이 있으면 합치기 확인
 * v11: 7·8자리 순 생활비 좌우 잘림 수정 — .hero-value clamp(28px,9.5vw,44px), 입력칸 16px 이상(iOS 포커스 자동 확대 방지)
 *      + 카드·계좌 시트 헤더 탭 → 이름 바꾸기 미니 시트(원탭 추천 칩), 브랜드 로고 배지(brandLogoHtml), 보험·통신 키워드 보강
 * v10: 은행 통장 캡처 총액 추정 금지(인쇄된 합계만 statementTotal, 없으면 0) · 입금 제외 출금 전용 ·
 *      기준 총액 미표시 결과 시트 중립 배지 + 바로 담기 활성
 * v9: iOS Safari 캐시 엇박자(구버전 index.html + 신버전 app.js) 영구 수정 — HTML·CSS·JS 같은 버전 보장
 * v8: 홈 카드·계좌 행을 누르면 카테고리별 묶음 바텀시트 (카테고리별 / 전체)
 * 순수 계산·파서·검증은 core.js(window.FL_CORE)에 있습니다.
 */
(function () {
  'use strict';

  var C = window.FL_CORE;
  if (!C) return;

  // ═══════════════ 0. 설정 · 상수 ═══════════════
  var CFG = (window.LEDGER_CONFIG && typeof window.LEDGER_CONFIG === 'object') ? window.LEDGER_CONFIG : {};
  var CONFIG_HASH_RAW = (typeof CFG.familyCodeHash === 'string') ? CFG.familyCodeHash.trim() : '';
  var CONFIG_HASH = C.normalizeHash(CONFIG_HASH_RAW);
  var FB_CONFIG = C.normalizeFirebaseConfig(CFG.firebaseConfig);
  var IS_FIREBASE = !!FB_CONFIG;
  var APP_TITLE = (typeof CFG.appTitle === 'string' && CFG.appTitle.trim()) ? CFG.appTitle.trim().slice(0, 30) : 'MYS가계부';
  var APP_VERSION = '25.0.0';
  var FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var dynamicImport = new Function('url', 'return import(url);');
  // 2026-12-01 Google AI Studio 변경: gemini-2.5-flash는 기존 사용자 전용(deprecated)이라
  // 새 API 키로는 HTTP 404가 난다. 무료 대체 모델을 기본값/폴백으로 사용한다.
  var DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
  var LEGACY_DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
  var GEMINI_FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
  var MAX_FILES = 12;
  var MAX_FILE_BYTES = 10 * 1024 * 1024;   // 파일 1개 최대 10MB
  var MAX_TOTAL_BYTES = 14 * 1024 * 1024;  // 한 번에 올리는 합계 최대 14MB (Gemini inline 요청 20MB 제한 이내)

  // 기존 v2와 같은 localStorage 키 — 이미 저장된 Gemini 키·내역을 그대로 이어 씁니다.
  var LS = {
    txs: 'family_ledger_txs_v2',
    accounts: 'family_ledger_accounts_v2',
    statements: 'family_ledger_statements_v2',
    confirms: 'family_ledger_confirms_v2',
    settings: 'family_ledger_settings_v2',
    geminiKey: 'family_ledger_gemini_key_v2',
    geminiModel: 'family_ledger_gemini_model_v2',
    deviceUnlock: 'family_ledger_unlock_v1',
    localCodeHash: 'family_ledger_local_code_hash_v1',
    lockOff: 'family_ledger_lock_off_v1'
  };

  function curMonthKey() { var d = new Date(); return C.monthKey(d.getFullYear(), d.getMonth()); }

  // ═══════════════ 1. 상태 ═══════════════
  var now0 = new Date();
  var state = {
    y: now0.getFullYear(),
    m: now0.getMonth(),
    tab: 'home',               // home | ledger | settings
    accounts: C.sanitizeAccounts(C.DEFAULT_ACCOUNTS),
    txs: [],
    statements: {},
    confirms: {},
    settings: { hanaTarget: 0 },
    unlocked: false,
    householdId: '',
    lockMode: 'enter',
    ledger: { q: '', accountId: 'all' },
    openFold: { key: false, acct: false, backup: false },
    sheet: null,               // AI 결과/로딩 또는 거래 편집 시트
    sheetSeq: 0,
    dialog: null,
    sync: {
      status: IS_FIREBASE ? 'connecting' : 'local',
      error: '',
      slow: false,
      timer: null,
      projectId: FB_CONFIG ? String(FB_CONFIG.projectId || '') : ''
    }
  };
  var store = null;
  var toastTimer = null;
  var fbApp = null;

  // ═══════════════ 2. 작은 도구 ═══════════════
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return C.escapeHtml(s); }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsRemove(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  function monthKeyNow() { return C.monthKey(state.y, state.m); }
  function deepCopy(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return {}; } }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function shakeEl(el) {
    if (!el || !el.classList) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(function () { el.classList.remove('shake'); }, 360);
  }
  function downloadText(filename, text, mime) {
    try {
      var blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename; a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) {}
        try { URL.revokeObjectURL(url); } catch (e) {}
      }, 2500);
    } catch (e) { showToast('파일을 만들지 못했어요'); }
  }
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1024 * 1024) { var mb = n / (1024 * 1024); return (mb >= 10 ? mb.toFixed(0) : mb.toFixed(1)) + 'MB'; }
    if (n >= 1024) return Math.round(n / 1024) + 'KB';
    return Math.round(n) + 'B';
  }

  // ═══════════════ 3. 잠금(가족 코드) ═══════════════
  function localHash() { return C.normalizeHash(lsGet(LS.localCodeHash) || ''); }
  function lockDisabled() { return !CONFIG_HASH && !localHash() && lsGet(LS.lockOff) === '1'; }
  function activeHash() { return CONFIG_HASH || localHash() || ''; }
  function readDeviceUnlock() {
    try { var o = JSON.parse(lsGet(LS.deviceUnlock) || 'null'); return (o && typeof o.hash === 'string') ? o : null; }
    catch (e) { return null; }
  }
  function rememberDevice(hash) { lsSet(LS.deviceUnlock, JSON.stringify({ hash: hash, at: Date.now() })); }
  function forgetDevice() { lsRemove(LS.deviceUnlock); }

  function showLock(mode) {
    state.lockMode = mode;
    state.unlocked = false;
    var appEl = document.getElementById('app');
    var lockEl = document.getElementById('lockScreen');
    if (appEl) appEl.hidden = true;
    if (lockEl) lockEl.hidden = false;
    document.body.classList.add('locked');
    var setup = mode === 'setup';
    document.getElementById('lockTitle').textContent = APP_TITLE;
    document.getElementById('lockSub').textContent = setup
      ? (IS_FIREBASE
          ? '부부가 함께 쓸 가족 비밀번호를 정해 주세요. 두 기기에 같은 비밀번호를 넣으면 같은 장부로 실시간 연결돼요.'
          : '부부만 쓰는 가계부예요. 먼저 공유 비밀번호(가족 코드)를 정해 주세요.')
      : (IS_FIREBASE
          ? '두 기기에 같은 가족 비밀번호를 넣으면 같은 장부로 실시간 연결돼요.'
          : '부부만 아는 공유 비밀번호를 입력해 주세요.');
    document.getElementById('lockSetupExtra').hidden = !setup;
    document.getElementById('lockSubmitBtn').textContent = setup ? '시작하기' : '입장';
    document.getElementById('lockCodeLabel').textContent = setup ? '새 가족 비밀번호' : '가족 비밀번호';
    document.getElementById('lockCodeInput').placeholder = setup ? '4자 이상 (8자 이상 권장)' : '가족 비밀번호';
    document.getElementById('lockCodeInput').value = '';
    document.getElementById('lockCode2Input').value = '';
    document.getElementById('lockFoot').textContent = setup
      ? (IS_FIREBASE
          ? '이 비밀번호는 이 브라우저에만 저장되고, 비밀번호로 가정 ID가 만들어져요. 두 기기(MY·YS)에 같은 비밀번호를 넣으면 같은 장부를 봐요.'
          : '이 비밀번호는 이 브라우저에만 저장돼요. 부부가 같은 비밀번호를 쓰면 돼요.')
      : '성공하면 이 기기에 기억해 다음부터는 바로 열려요.';
    document.getElementById('lockMsg').textContent = (CONFIG_HASH_RAW && !CONFIG_HASH)
      ? 'config.js의 familyCodeHash가 64자리 SHA-256 해시 형식이 아니에요. 형식을 확인해 주세요.' : '';
    var inp = document.getElementById('lockCodeInput');
    var inp2 = document.getElementById('lockCode2Input');
    inp.type = 'password'; inp2.type = 'password';
    document.getElementById('lockEyeBtn').textContent = '👁';
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 120);
  }
  function setLockError(msg) { var el = document.getElementById('lockMsg'); if (el) el.textContent = msg; }
  function handleLockSubmit(ev) {
    if (ev) ev.preventDefault();
    var inp = document.getElementById('lockCodeInput');
    var code = inp.value;
    setLockError('');
    if (state.lockMode === 'setup') {
      var code2 = document.getElementById('lockCode2Input').value;
      if (code.length < 4) { setLockError('가족 비밀번호를 4자 이상 정해 주세요. (8자 이상 권장)'); shakeEl(inp.parentNode); return; }
      if (code !== code2) { setLockError('두 비밀번호가 서로 달라요. 다시 확인해 주세요.'); shakeEl(document.getElementById('lockCode2Input').parentNode); return; }
      var h = C.sha256Hex(code);
      lsSet(LS.localCodeHash, h);
      lsRemove(LS.lockOff);
      rememberDevice(h);
      enterApp(h);
      showToast('가족 비밀번호를 만들었어요');
      return;
    }
    var target = activeHash();
    if (!target) { setLockError('가족 비밀번호가 설정되어 있지 않아요.'); return; }
    var hash = C.sha256Hex(code);
    if (hash !== target) {
      setLockError('비밀번호가 맞지 않아요. 다시 확인해 주세요.');
      shakeEl(inp.parentNode);
      try { inp.select(); } catch (e) {}
      return;
    }
    rememberDevice(hash);
    enterApp(hash);
  }
  function toggleLockEye() {
    var inp = document.getElementById('lockCodeInput');
    var inp2 = document.getElementById('lockCode2Input');
    var show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    inp2.type = show ? 'text' : 'password';
    document.getElementById('lockEyeBtn').textContent = show ? '🙈' : '👁';
  }
  function enterApp(hash) {
    state.unlocked = true;
    state.householdId = C.deriveHouseholdId(hash);
    state.sync.status = IS_FIREBASE ? 'connecting' : 'local';
    state.sync.error = ''; state.sync.slow = false;
    document.getElementById('lockScreen').hidden = true;
    document.body.classList.remove('locked');
    document.getElementById('app').hidden = false;
    document.title = APP_TITLE;
    document.getElementById('appTitle').textContent = APP_TITLE;
    state.txs = []; state.statements = {}; state.confirms = {};
    state.accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    state.settings = { hanaTarget: 0 };
    state.ledger = { q: '', accountId: 'all' };
    state.tab = 'home';
    state.sheet = null; state.dialog = null;
    renderAll();
    renderSheet();
    startStore();
  }
  function lockNow() {
    forgetDevice();
    if (store && store.stop) { try { store.stop(); } catch (e) {} }
    store = null;
    state.txs = []; state.statements = {}; state.confirms = {};
    closeDialog();
    closeSheet();
    showLock('enter');
  }

  // ═══════════════ 4. 저장소 (로컬 / Firestore) — v2 스키마 그대로 ═══════════════
  function loadLocalTxs() {
    var raw = lsGet(LS.txs); if (!raw) return [];
    try {
      var arr = JSON.parse(raw); if (!Array.isArray(arr)) return [];
      var out = []; arr.forEach(function (r) { var t = C.sanitizeTx(r); if (t) out.push(t); });
      return out;
    } catch (e) { return []; }
  }
  function loadLocalAccounts() {
    var raw = lsGet(LS.accounts);
    if (raw) {
      try { var list = C.sanitizeAccounts(JSON.parse(raw)); if (list.length) return list; } catch (e) {}
    }
    return C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
  }
  function loadLocalStatements() {
    var raw = lsGet(LS.statements); var out = {};
    if (!raw) return out;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return out;
      Object.keys(o).forEach(function (k) {
        var m = k.match(/^(\d{4}-\d{2})\|(.+)$/); if (!m || !C.isValidMonthKey(m[1])) return;
        var v = o[k]; var total = Math.round(Number(typeof v === 'number' ? v : (v && v.total)));
        if (!isFinite(total) || total <= 0) return;
        out[k] = { total: Math.min(total, C.MAX_AMOUNT), updatedAt: Number(v && v.updatedAt) || 0, sample: !!(v && v.sample) };
      });
    } catch (e) {}
    return out;
  }
  function loadLocalConfirms() {
    var raw = lsGet(LS.confirms); var out = {};
    if (!raw) return out;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return out;
      Object.keys(o).forEach(function (m) {
        if (!C.isValidMonthKey(m)) return;
        var c = o[m] || {}; var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
        if (myAt > 0 || wifeAt > 0) out[m] = { myAt: myAt, wifeAt: wifeAt, sample: !!c.sample };
      });
    } catch (e) {}
    return out;
  }
  function loadLocalSettings() {
    var raw = lsGet(LS.settings);
    try {
      var o = JSON.parse(raw || '{}');
      var n = Math.round(Number(o.hanaTarget) || 0);
      return { hanaTarget: (isFinite(n) && n > 0) ? Math.min(n, C.MAX_AMOUNT) : 0 };
    } catch (e) { return { hanaTarget: 0 }; }
  }

  function createLocalStore() {
    var txs = loadLocalTxs();
    var accounts = loadLocalAccounts();
    var statements = loadLocalStatements();
    var confirms = loadLocalConfirms();
    var settings = loadLocalSettings();
    var listener = null;
    function emit() { if (listener) listener(); }
    function persist() {
      lsSet(LS.txs, JSON.stringify(txs));
      lsSet(LS.accounts, JSON.stringify(accounts));
      lsSet(LS.statements, JSON.stringify(statements));
      lsSet(LS.confirms, JSON.stringify(confirms));
      lsSet(LS.settings, JSON.stringify(settings));
    }
    function onStorage(ev) {
      if (!ev.key) return;
      if (ev.key === LS.txs) txs = loadLocalTxs();
      else if (ev.key === LS.accounts) accounts = loadLocalAccounts();
      else if (ev.key === LS.statements) statements = loadLocalStatements();
      else if (ev.key === LS.confirms) confirms = loadLocalConfirms();
      else if (ev.key === LS.settings) settings = loadLocalSettings();
      else return;
      emit();
    }
    return {
      mode: 'local',
      start: function (cb) {
        listener = cb;
        state.sync.status = 'local';
        window.addEventListener('storage', onStorage);
        emit();
      },
      stop: function () { window.removeEventListener('storage', onStorage); },
      data: function () {
        return {
          txs: txs.slice(), accounts: accounts.slice(),
          statements: deepCopy(statements), confirms: deepCopy(confirms), settings: deepCopy(settings)
        };
      },
      addTx: function (tx) {
        var t = C.sanitizeTx(tx); if (!t) return;
        txs = txs.concat([t]); persist(); emit();
      },
      addMany: function (list, statement, updates) {
        var add = [];
        (list || []).forEach(function (r) { var t = C.sanitizeTx(r); if (t) add.push(t); });
        txs = txs.concat(add);
        if (updates && updates.length) {
          var um = {};
          updates.forEach(function (u) { if (u && u.id && C.isValidMonthKey(u.billingMonth)) um[u.id] = u; });
          txs = txs.map(function (t) {
            var u = um[t.id]; if (!u) return t;
            return C.sanitizeTx(Object.assign({}, t, { billingMonth: u.billingMonth, updatedAt: Date.now() })) || t;
          });
        }
        if (statement && C.isValidMonthKey(statement.month) && Number(statement.total) > 0) {
          var k = C.stmtKey(statement.month, statement.accountId);
          statements[k] = { total: Math.min(C.MAX_AMOUNT, Math.round(Number(statement.total))), updatedAt: Number(statement.updatedAt) || Date.now(), sample: !!statement.sample };
        }
        persist(); emit();
      },
      updateTx: function (id, patch) {
        txs = txs.map(function (t) {
          if (t.id !== id) return t;
          var merged = Object.assign({}, t, patch, { updatedAt: Number(patch.updatedAt) || Date.now() });
          return C.sanitizeTx(merged) || t;
        });
        persist(); emit();
      },
      removeTx: function (id) {
        txs = txs.filter(function (t) { return t.id !== id; });
        persist(); emit();
      },
      // v14: 한 계좌의 한 귀속 월(거래 전부 + 기준 명세 키)을 한 번에 삭제 — 다른 달·다른 계좌는 그대로
      deleteAccountMonth: function (accountId, month) {
        if (!accountId || !C.isValidMonthKey(month)) return;
        txs = txs.filter(function (t) { return !(t.accountId === accountId && C.txMonth(t) === month); });
        var k = C.stmtKey(month, accountId);
        if (statements[k]) delete statements[k];
        persist(); emit();
      },
      setAccounts: function (list) {
        accounts = C.sanitizeAccounts(list);
        if (!accounts.length) accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
        persist(); emit();
      },
      setHanaTarget: function (n) {
        var v = Math.round(Number(n) || 0);
        settings = { hanaTarget: (isFinite(v) && v > 0) ? Math.min(v, C.MAX_AMOUNT) : 0 };
        persist(); emit();
      },
      setConfirm: function (month, who, at) {
        if (!C.isValidMonthKey(month) || (who !== 'my' && who !== 'wife')) return;
        var c = confirms[month] ? { myAt: Number(confirms[month].myAt) || 0, wifeAt: Number(confirms[month].wifeAt) || 0 } : { myAt: 0, wifeAt: 0 };
        c[who + 'At'] = (at && at > 0) ? Math.round(at) : 0;
        if (c.myAt > 0 || c.wifeAt > 0) confirms[month] = c; else delete confirms[month];
        persist(); emit();
      },
      replaceAll: function (payload) {
        var p = payload || {};
        var accs = C.sanitizeAccounts(p.accounts);
        accounts = accs.length ? accs : C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
        var list = []; (p.txs || []).forEach(function (r) { var t = C.sanitizeTx(r); if (t) list.push(t); });
        txs = list;
        statements = {}; Object.keys(p.statements || {}).forEach(function (k) {
          var m = k.match(/^(\d{4}-\d{2})\|(.+)$/); if (!m) return;
          var v = p.statements[k]; var total = Math.round(Number(v && v.total));
          if (!isFinite(total) || total <= 0) return;
          statements[k] = { total: Math.min(total, C.MAX_AMOUNT), updatedAt: Number(v.updatedAt) || 0, sample: !!v.sample };
        });
        confirms = {}; Object.keys(p.confirms || {}).forEach(function (m) {
          if (!C.isValidMonthKey(m)) return;
          var c = p.confirms[m] || {}; var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
          if (myAt > 0 || wifeAt > 0) confirms[m] = { myAt: myAt, wifeAt: wifeAt, sample: !!c.sample };
        });
        var ht = Math.round(Number(p.settings && p.settings.hanaTarget) || 0);
        settings = { hanaTarget: (isFinite(ht) && ht > 0) ? Math.min(ht, C.MAX_AMOUNT) : 0 };
        persist(); emit();
      },
      clearAll: function () {
        txs = []; statements = {}; confirms = {}; settings = { hanaTarget: 0 };
        accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
        persist(); emit();
      }
    };
  }

  function firestoreTx(t) {
    var out = {
      date: t.date, accountId: t.accountId, merchant: t.merchant, amount: t.amount,
      cls: t.cls, isCancel: !!t.isCancel, isTransfer: !!t.isTransfer,
      who: t.who, note: t.note || '', sample: !!t.sample,
      createdAt: t.createdAt, updatedAt: t.updatedAt
    };
    if (t.billingMonth && C.isValidMonthKey(t.billingMonth)) out.billingMonth = t.billingMonth;
    if (t.category && C.normalizeCategory(t.category)) out.category = t.category;
    return out;
  }
  // v18: Firebase 오류 코드를 사용자에게 보여 줄 깔끔한 상태로 바꿉니다.
  //  · permission-denied / not-found → Firestore Database 생성·규칙 게시 전 상태(need-setup)
  //  · unavailable / 네트워크 실패 → 오프라인
  function mapSyncError(err) {
    var code = (err && err.code) ? String(err.code) : '';
    var raw = String((err && err.message) || err || '');
    var low = raw.toLowerCase();
    if (code === 'permission-denied' || low.indexOf('permission') !== -1 || low.indexOf('insufficient') !== -1 || low.indexOf('access_denied') !== -1) {
      return { status: 'need-setup', error: '' };
    }
    if (code === 'not-found' || code === 'failed-precondition' || low.indexOf('does not exist') !== -1 || low.indexOf('not found') !== -1) {
      return { status: 'need-setup', error: '' };
    }
    if (code === 'unavailable' || code === 'deadline-exceeded' || low.indexOf('offline') !== -1 || low.indexOf('network') !== -1 || low.indexOf('failed to fetch') !== -1) {
      return { status: 'offline', error: '' };
    }
    return { status: 'error', error: (code ? code + ' — ' : '') + (raw || '알 수 없는 오류') };
  }
  function clearSyncTimer() {
    if (state.sync.timer) { try { clearTimeout(state.sync.timer); } catch (e) {} state.sync.timer = null; }
  }
  function firebaseWriteError(err) {
    var code = (err && err.code) ? String(err.code) : '';
    var msg;
    if (code === 'permission-denied' || code === 'not-found') {
      state.sync.status = 'need-setup';
      state.sync.slow = false;
      msg = 'Firestore 규칙 게시 전이라 저장되지 않았어요 — 설정 → 공유·백업 안내를 확인해 주세요.';
    } else {
      state.sync.status = 'error';
      state.sync.error = '저장하지 못했어요' + (code ? ' (' + code + ')' : '') + '. 잠시 후 다시 시도해 주세요.';
      msg = state.sync.error;
    }
    showToast(msg);
    renderAll();
  }

  function createFirebaseStore() {
    var txs = [], accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    var statements = {}, confirms = {}, settings = { hanaTarget: 0 };
    var listener = null, unsubs = [], db = null, fs = null;
    var hid = state.householdId;
    function emit() { if (listener) listener(); }
    function runOps(ops) {
      if (!ops.length) return Promise.resolve();
      var chunk = ops.slice(0, 400);
      var rest = ops.slice(400);
      var batch = fs.writeBatch(db);
      chunk.forEach(function (op) {
        if (op.t === 'del') batch.delete(op.ref);
        else if (op.t === 'set') batch.set(op.ref, op.data);
        else if (op.t === 'merge') batch.set(op.ref, op.data, { merge: true });
      });
      return batch.commit().then(function () { return runOps(rest); });
    }
    function txCol() { return fs.collection(db, 'ledgers', hid, 'entries'); }
    function txDoc(id) { return fs.doc(db, 'ledgers', hid, 'entries', id); }
    function stDoc(key) { return fs.doc(db, 'ledgers', hid, 'statements', key); }
    function cfDoc(month) { return fs.doc(db, 'ledgers', hid, 'confirms', month); }
    function metaDoc() { return fs.doc(db, 'ledgers', hid, 'meta', 'settings'); }
    function markConnected() {
      state.sync.status = 'connected'; state.sync.error = ''; state.sync.slow = false;
      clearSyncTimer();
    }
    function onErr(err) {
      var m = mapSyncError(err);
      state.sync.status = m.status;
      state.sync.error = m.error;
      state.sync.slow = false;
      clearSyncTimer();
      emit();
    }
    return {
      mode: 'firestore',
      start: function (cb) {
        listener = cb;
        state.sync.status = 'connecting';
        state.sync.error = '';
        state.sync.slow = false;
        clearSyncTimer();
        // v18: 연결이 12초 넘게 '연결 중'에 머물면(설정 전·방화벽 등) 지연 안내로 바꿔 준다.
        state.sync.timer = setTimeout(function () {
          state.sync.timer = null;
          if (state.sync.status === 'connecting') { state.sync.status = 'slow'; emit(); }
        }, 12000);
        Promise.all([
          dynamicImport(FIREBASE_SDK + 'firebase-app.js'),
          dynamicImport(FIREBASE_SDK + 'firebase-firestore.js')
        ]).then(function (mods) {
          var appMod = mods[0]; fs = mods[1];
          if (!fbApp) fbApp = appMod.initializeApp(FB_CONFIG);
          db = fs.getFirestore(fbApp);

          unsubs.push(fs.onSnapshot(txCol(), function (snap) {
            var arr = [];
            snap.forEach(function (d) {
              var t = C.sanitizeTx(Object.assign({ id: d.id }, d.data()));
              if (t) arr.push(t);
            });
            txs = arr;
            if (snap.metadata && snap.metadata.fromCache === false) markConnected();
            emit();
          }, onErr));

          unsubs.push(fs.onSnapshot(fs.collection(db, 'ledgers', hid, 'statements'), function (snap) {
            var map = {};
            snap.forEach(function (d) {
              var v = d.data() || {};
              if (!C.isValidMonthKey(v.month)) return;
              var total = Math.round(Number(v.total));
              if (!isFinite(total) || total <= 0) return;
              map[C.stmtKey(v.month, v.accountId)] = { total: Math.min(total, C.MAX_AMOUNT), updatedAt: Number(v.updatedAt) || 0, sample: !!v.sample };
            });
            statements = map;
            if (snap.metadata && snap.metadata.fromCache === false) markConnected();
            emit();
          }, onErr));

          unsubs.push(fs.onSnapshot(fs.collection(db, 'ledgers', hid, 'confirms'), function (snap) {
            var map = {};
            snap.forEach(function (d) {
              var v = d.data() || {};
              if (!C.isValidMonthKey(v.month)) return;
              var myAt = Number(v.myAt) || 0, wifeAt = Number(v.wifeAt) || 0;
              if (myAt > 0 || wifeAt > 0) map[v.month] = { myAt: myAt, wifeAt: wifeAt, sample: !!v.sample };
            });
            confirms = map;
            if (snap.metadata && snap.metadata.fromCache === false) markConnected();
            emit();
          }, onErr));

          unsubs.push(fs.onSnapshot(metaDoc(), function (snap) {
            var data = snap.exists() ? snap.data() : null;
            if (data) {
              var accs = C.sanitizeAccounts(data.accounts);
              if (accs.length) accounts = accs;
              var ht = Math.round(Number(data.hanaTarget) || 0);
              settings = { hanaTarget: (isFinite(ht) && ht > 0) ? Math.min(ht, C.MAX_AMOUNT) : 0 };
            }
            if (snap.metadata && snap.metadata.fromCache === false) markConnected();
            emit();
          }, onErr));
        }).catch(onErr);
      },
      stop: function () {
        unsubs.forEach(function (u) { try { u(); } catch (e) {} });
        unsubs = [];
        clearSyncTimer();
      },
      data: function () {
        return {
          txs: txs.slice(), accounts: accounts.slice(),
          statements: deepCopy(statements), confirms: deepCopy(confirms), settings: deepCopy(settings)
        };
      },
      addTx: function (tx) {
        var t = C.sanitizeTx(tx); if (!t) return Promise.resolve();
        return fs.setDoc(txDoc(t.id), firestoreTx(t)).catch(firebaseWriteError);
      },
      addMany: function (list, statement, updates) {
        var ops = [];
        (list || []).forEach(function (r) {
          var t = C.sanitizeTx(r); if (!t) return;
          ops.push({ t: 'set', ref: txDoc(t.id), data: firestoreTx(t) });
        });
        (updates || []).forEach(function (u) {
          if (!u || !u.id || !C.isValidMonthKey(u.billingMonth)) return;
          ops.push({ t: 'merge', ref: txDoc(u.id), data: { billingMonth: u.billingMonth, updatedAt: Number(u.updatedAt) || Date.now() } });
        });
        if (statement && C.isValidMonthKey(statement.month) && Number(statement.total) > 0) {
          var k = C.stmtKey(statement.month, statement.accountId);
          ops.push({
            t: 'set', ref: stDoc(k),
            data: { month: statement.month, accountId: statement.accountId, total: Math.round(Number(statement.total)), updatedAt: Number(statement.updatedAt) || Date.now(), sample: !!statement.sample }
          });
        }
        return runOps(ops).catch(firebaseWriteError);
      },
      updateTx: function (id, patch) {
        var base = null;
        txs.forEach(function (t) { if (t.id === id) base = t; });
        var merged = C.sanitizeTx(Object.assign({}, base || {}, patch, { updatedAt: Number(patch.updatedAt) || Date.now() }));
        if (!merged) return Promise.resolve();
        // v20: 카테고리를 '자동'으로 되돌리면 category 필드를 아예 빼야 해서(규칙상 빈 문자열 불가) merge 대신 문서 전체를 교체합니다.
        return fs.setDoc(txDoc(id), firestoreTx(merged)).catch(firebaseWriteError);
      },
      removeTx: function (id) { return fs.deleteDoc(txDoc(id)).catch(firebaseWriteError); },
      // v14: 한 계좌의 한 귀속 월(거래 전부 + 기준 명세 키)을 한 번에 삭제 — 다른 달·다른 계좌는 그대로
      deleteAccountMonth: function (accountId, month) {
        if (!accountId || !C.isValidMonthKey(month)) return Promise.resolve();
        var key = C.stmtKey(month, accountId);
        var delIds = [];
        txs.forEach(function (t) { if (t.accountId === accountId && C.txMonth(t) === month) delIds.push(t.id); });
        var ops = delIds.map(function (id) { return { t: 'del', ref: txDoc(id) }; });
        if (statements[key]) ops.push({ t: 'del', ref: stDoc(key) });
        // 홈 화면에 즉시 반영(서버 스냅샷이 뒤따라 맞춰 줌)
        txs = txs.filter(function (t) { return !(t.accountId === accountId && C.txMonth(t) === month); });
        if (statements[key]) delete statements[key];
        emit();
        return runOps(ops).catch(firebaseWriteError);
      },
      setAccounts: function (list) {
        var accs = C.sanitizeAccounts(list);
        if (!accs.length) accs = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
        accounts = accs;
        return fs.setDoc(metaDoc(), { accounts: accs, updatedAt: Date.now() }, { merge: true }).catch(firebaseWriteError);
      },
      setHanaTarget: function (n) {
        var v = Math.round(Number(n) || 0);
        var ht = (isFinite(v) && v > 0) ? Math.min(v, C.MAX_AMOUNT) : 0;
        settings = { hanaTarget: ht };
        return fs.setDoc(metaDoc(), { hanaTarget: ht, updatedAt: Date.now() }, { merge: true }).catch(firebaseWriteError);
      },
      setConfirm: function (month, who, at) {
        if (!C.isValidMonthKey(month) || (who !== 'my' && who !== 'wife')) return Promise.resolve();
        var cur = confirms[month] ? { myAt: Number(confirms[month].myAt) || 0, wifeAt: Number(confirms[month].wifeAt) || 0 } : { myAt: 0, wifeAt: 0 };
        cur[who + 'At'] = (at && at > 0) ? Math.round(at) : 0;
        if (cur.myAt > 0 || cur.wifeAt > 0) {
          return fs.setDoc(cfDoc(month), { month: month, myAt: cur.myAt, wifeAt: cur.wifeAt, updatedAt: Date.now() }, { merge: true }).catch(firebaseWriteError);
        }
        return fs.deleteDoc(cfDoc(month)).catch(firebaseWriteError);
      },
      replaceAll: function (payload) {
        var p = payload || {};
        var ops = [];
        txs.forEach(function (t) { ops.push({ t: 'del', ref: txDoc(t.id) }); });
        Object.keys(statements).forEach(function (k) { ops.push({ t: 'del', ref: stDoc(k) }); });
        Object.keys(confirms).forEach(function (m) { ops.push({ t: 'del', ref: cfDoc(m) }); });
        var accs = C.sanitizeAccounts(p.accounts);
        if (!accs.length) accs = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
        ops.push({ t: 'merge', ref: metaDoc(), data: { accounts: accs, hanaTarget: Math.max(0, Math.round(Number(p.settings && p.settings.hanaTarget) || 0)), updatedAt: Date.now() } });
        (p.txs || []).forEach(function (r) {
          var t = C.sanitizeTx(r); if (!t) return;
          ops.push({ t: 'set', ref: txDoc(t.id), data: firestoreTx(t) });
        });
        Object.keys(p.statements || {}).forEach(function (k) {
          var m = k.match(/^(\d{4}-\d{2})\|(.+)$/); if (!m) return;
          var v = p.statements[k]; var total = Math.round(Number(v && v.total)); if (!isFinite(total) || total <= 0) return;
          ops.push({ t: 'set', ref: stDoc(k), data: { month: m[1], accountId: m[2], total: total, updatedAt: Number(v.updatedAt) || Date.now(), sample: !!v.sample } });
        });
        Object.keys(p.confirms || {}).forEach(function (mm) {
          if (!C.isValidMonthKey(mm)) return;
          var c = p.confirms[mm] || {}; var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
          if (myAt <= 0 && wifeAt <= 0) return;
          ops.push({ t: 'set', ref: cfDoc(mm), data: { month: mm, myAt: myAt, wifeAt: wifeAt, updatedAt: Date.now(), sample: !!c.sample } });
        });
        return runOps(ops).catch(firebaseWriteError);
      },
      clearAll: function () {
        var ops = [];
        txs.forEach(function (t) { ops.push({ t: 'del', ref: txDoc(t.id) }); });
        Object.keys(statements).forEach(function (k) { ops.push({ t: 'del', ref: stDoc(k) }); });
        Object.keys(confirms).forEach(function (m) { ops.push({ t: 'del', ref: cfDoc(m) }); });
        ops.push({ t: 'merge', ref: metaDoc(), data: { accounts: C.sanitizeAccounts(C.DEFAULT_ACCOUNTS), hanaTarget: 0, updatedAt: Date.now() } });
        return runOps(ops).catch(firebaseWriteError);
      }
    };
  }

  function startStore() {
    if (store && store.stop) { try { store.stop(); } catch (e) {} }
    store = IS_FIREBASE ? createFirebaseStore() : createLocalStore();
    store.start(onStoreChange);
  }
  function onStoreChange() {
    refreshFromStore();
    renderAll();
    // 카드·계좌 카테고리 시트·홈 요약 상세 시트가 열려 있으면 분류 변경·동기화를 시트에도 즉시 반영
    if (state.sheet && (state.sheet.kind === 'acct' || state.sheet.kind === 'summary')) renderSheet({ keepScroll: true });
  }
  function refreshFromStore() {
    if (!store) return;
    var d = store.data();
    state.txs = Array.isArray(d.txs) ? d.txs : [];
    state.accounts = (Array.isArray(d.accounts) && d.accounts.length) ? d.accounts : C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    state.statements = d.statements || {};
    state.confirms = d.confirms || {};
    state.settings = d.settings || { hanaTarget: 0 };
    if (state.ledger.accountId !== 'all' && !C.findAccount(state.accounts, state.ledger.accountId)) state.ledger.accountId = 'all';
  }

  // ═══════════════ 5. 공통 렌더 ═══════════════
  function syncModalClass() {
    var open = !!(state.sheet || state.dialog);
    document.body.classList.toggle('modal-open', open);
  }
  function renderAll() {
    if (!state.unlocked) return;
    var t = document.getElementById('appTitle'); if (t) t.textContent = APP_TITLE;
    renderTabbar();
    renderCurrentTab();
  }
  function renderTabbar() {
    $$('#tabBar .tab-btn').forEach(function (b) {
      var on = b.getAttribute('data-tab') === state.tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  function renderCurrentTab() {
    var host = document.getElementById('tabArea');
    if (!host) return;
    resetSwipeDom();
    if (state.tab === 'ledger') host.innerHTML = ledgerHtml();
    else if (state.tab === 'settings') host.innerHTML = settingsHtml();
    else host.innerHTML = homeHtml();
  }
  function setTab(tab) {
    if (tab !== 'home' && tab !== 'ledger' && tab !== 'settings') return;
    state.tab = tab;
    renderAll();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function monthBarHtml() {
    var mk = monthKeyNow();
    return '<div class="monthbar" aria-label="월 선택">' +
      '<button type="button" class="month-nav" data-action="prev-month" aria-label="이전 달">‹</button>' +
      '<button type="button" class="month-label" data-action="today-month" aria-label="이번 달로">' + esc(C.monthLabelKo(mk)) + '</button>' +
      '<button type="button" class="month-nav" data-action="next-month" aria-label="다음 달">›</button>' +
      '</div>';
  }
  function shiftMonth(delta) {
    var y = state.y, m = state.m + delta;
    if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
    if (y < 2000 || y > 2100) return;
    state.y = y; state.m = m;
    renderAll();
  }
  function goToday() {
    var t = new Date();
    if (state.y === t.getFullYear() && state.m === t.getMonth()) return;
    state.y = t.getFullYear(); state.m = t.getMonth();
    renderAll();
  }

  // ═══════════════ 6. 홈(결산) ═══════════════
  // v21: '명세 없음' 배지 제거 — 기준 총액이 없는 계좌는 배지 자체를 그리지 않는다(금액만 오른쪽 정렬)
  function acctBadgeHtml(a) {
    if (a.badge === 'ok') return '<span class="pill ok">✓</span>';
    if (a.badge === 'diff') return '<span class="pill diff">차이 ' + esc(C.fmtSignedWon(a.diff)) + '</span>';
    return '';
  }
  // ═══════════════ v12: 카드·은행 실제 공식 로고 타일 (logos/*.svg 로컬 번들 · 외부 핫링크 없음) ═══════════════
  // id가 있으면 ./logos/{id}.svg (48x48 라운드 타일) 이미지로, 이미지 로드 실패 시에만 글자 폴백으로 표시
  var LOGO_VER = '25';
  var BRAND_LOGOS = [
    { re: /케이뱅크|k뱅크|kbank/i, id: 'kbank', bg: '#0114A7', fg: '#FFFFFF', text: 'K', border: '' },
    { re: /국민|\bkb\b/i, id: 'kb', bg: '#FFCC00', fg: '#1B1917', text: 'KB', border: '' },
    { re: /하나/i, id: 'hana', bg: '#009591', fg: '#FFFFFF', text: '하나', border: '' },
    { re: /현대/i, id: 'hyundaicard', bg: '#000000', fg: '#FFFFFF', text: '현대', border: '#3a3f4b' },
    { re: /삼성/i, id: 'samsungcard', bg: '#FFFFFF', fg: '#111111', text: '삼성', border: '' },
    { re: /신한/i, id: 'shinhan', bg: '#FFFFFF', fg: '#0046FF', text: '신한', border: '' },
    { re: /우리/i, id: 'woori', bg: '#FFFFFF', fg: '#0067AC', text: '우리', border: '' },
    { re: /카카오/i, id: 'kakaobank', bg: '#FFE300', fg: '#191919', text: '카카오', border: '' },
    { re: /토스/i, id: 'toss', bg: '#FFFFFF', fg: '#0064FF', text: '토스', border: '' },
    { re: /농협|nh/i, id: 'nh', bg: '#FDB812', fg: '#FFFFFF', text: 'NH', border: '' },
    { re: /롯데/i, id: 'lotte', bg: '#FFFFFF', fg: '#E60013', text: '롯데', border: '' },
    { re: /비씨|bc/i, id: '', bg: '#F04452', fg: '#FFFFFF', text: 'BC', border: '' }
  ];
  // 상호(name)로 브랜드를 찾으면 실제 로고 타일을, 못 찾으면 account.color + 첫 글자 배지를 반환
  function brandLogoHtml(name, fallbackColor) {
    var s = String(name == null ? '' : name).trim();
    var hit = null;
    for (var i = 0; i < BRAND_LOGOS.length; i++) {
      if (BRAND_LOGOS[i].re.test(s)) { hit = BRAND_LOGOS[i]; break; }
    }
    if (hit && hit.id) {
      var fb = hit.text || (s ? s.charAt(0) : '?');
      var stL = 'background:' + hit.bg + ';color:' + hit.fg + (hit.border ? ';border-color:' + hit.border : '');
      return '<span class="bank-logo has-img' + (fb.length > 1 ? ' two' : '') + '" data-fb="' + esc(fb) + '" style="' + stL + '" aria-hidden="true">' +
        '<img class="bank-logo-img" src="./logos/' + hit.id + '.svg?v=' + LOGO_VER + '" alt="" width="28" height="28" decoding="async">' +
        '</span>';
    }
    var bg = '', fg = '#ffffff', txt = s ? s.charAt(0) : '?', border = '';
    if (hit) { bg = hit.bg; fg = hit.fg; txt = hit.text; border = hit.border; }
    if (!bg) {
      bg = (typeof fallbackColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(fallbackColor)) ? fallbackColor : '#475569';
      fg = '#ffffff'; txt = s ? s.charAt(0) : '?'; border = 'rgba(255,255,255,.22)';
    }
    var st = 'background:' + bg + ';color:' + fg + (border ? ';border-color:' + border : '');
    return '<span class="bank-logo' + (txt.length > 1 ? ' two' : '') + '" style="' + st + '" aria-hidden="true">' + esc(txt) + '</span>';
  }
  function acctRowHtml(a) {
    var badge = acctBadgeHtml(a);
    // v15: 행을 스와이프 래퍼로 감싸고 뒤에 빨간 '삭제' 버튼 — 왼쪽으로 쓱 밀면 노출
    return '<div class="acct-swipe" data-swipe-id="' + esc(a.id) + '">' +
      '<button type="button" class="acct-swipe-del" data-action="swipe-delete-acct" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 내역 삭제">삭제</button>' +
      '<button type="button" class="acct-row" data-action="open-acct" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name + ' ' + C.fmtWon(a.outflow) + ' 카테고리별로 보기') + '">' +
      '<span class="acct-left">' + brandLogoHtml(a.name, a.color) + '<span class="acct-name">' + esc(a.name) + '</span></span>' +
      '<span class="acct-right"><span class="acct-amt">' + C.fmtWon(a.outflow) + '</span>' + badge + '</span></button></div>';
  }
  function confirmHtml(who, label, at) {
    var done = at > 0;
    return '<button type="button" class="confirm' + (done ? ' done' : '') + '" data-action="toggle-confirm" data-who="' + who + '" aria-pressed="' + (done ? 'true' : 'false') + '">' + label + (done ? ' ✓' : '') + '</button>';
  }
  // v19: 홈 히어로 — 총지출 = 순 생활비 + 고정비 + 사업지출비 (3칸 분해)
  // v23: 6칸 모두 <button> — 누르면 그 칸의 이번 달 상세 내역 시트가 열립니다(은은한 '›' · 눌림 피드백)
  function heroPartHtml(kind, label, amount) {
    return '<button type="button" class="hero-part p-' + kind + '" data-action="open-summary" data-card="' + kind + '" aria-label="' + esc(label + ' ' + C.fmtWon(amount) + ' — 상세 내역 보기') + '">' +
      '<span class="hero-part-label"><i class="dot" aria-hidden="true"></i>' + label + '<span class="hero-more" aria-hidden="true">›</span></span>' +
      '<span class="hero-part-amt">' + C.fmtNum(amount) + '<em>원</em></span></button>';
  }
  // v20: 그 아래 미니 3칸 — 적금 / 배달 / 유류비 (총지출에 더하지 않는 교차 요약)
  function heroSpotHtml(kind, icon, label, amount, count) {
    return '<button type="button" class="hero-spot-card s-' + kind + '" data-action="open-summary" data-card="' + kind + '" aria-label="' + esc(label + ' ' + C.fmtWon(amount) + (count ? ' ' + count + '건' : '') + ' — 상세 내역 보기') + '">' +
      '<span class="hero-spot-label"><span class="hero-spot-ico" aria-hidden="true">' + icon + '</span>' + label + '<span class="hero-more" aria-hidden="true">›</span></span>' +
      '<span class="hero-spot-amt">' + C.fmtNum(amount) + '<em>원</em></span></button>';
  }
  function homeHtml() {
    var mk = monthKeyNow();
    var s = C.buildSettlement(state.accounts, state.txs, state.statements, mk);
    var hana = C.buildHanaPerf(s, state.settings.hanaTarget, 'hana');
    var conf = C.confirmFor(state.confirms, mk);
    var active = s.perAccount.filter(function (a) { return a.count > 0 || a.hasStatement; });
    var html = monthBarHtml();
    html += '<section class="hero" aria-label="총지출">' +
      '<div class="hero-label">총지출</div>' +
      '<div class="hero-value" id="homeOutflow">' + C.fmtNum(s.totalOutflow) + '<span class="won">원</span></div>' +
      '<div class="hero-split" id="homeSplit" role="group" aria-label="총지출 구성 — 순 생활비, 고정비, 사업지출비">' +
        heroPartHtml('living', '순 생활비', s.livingTotal) +
        heroPartHtml('fixed', '고정비', s.fixedTotal) +
        heroPartHtml('business', '사업지출비', s.businessTotal) +
      '</div>' +
      '<div class="hero-spot" id="homeSpot" role="group" aria-label="적금·배달·유류비 이번 달 요약">' +
        heroSpotHtml('savings', '💰', '적금', s.savingsTotal, s.savingsCount) +
        heroSpotHtml('delivery', '🛵', '배달', s.deliveryTotal, s.deliveryCount) +
        heroSpotHtml('fuel', '⛽', '유류비', s.fuelTotal, s.fuelCount) +
      '</div>' +
      (s.excludedTotal > 0 ? '<div class="hero-sub" id="homeExcluded">카드대금·이체·제외 ' + C.fmtWon(s.excludedTotal) + ' 별도</div>' : '') +
      '</section>';
    html += '<label class="cta" id="ctaUpload"><span class="plus" aria-hidden="true">+</span><span>명세서 올리기</span>' +
      '<input type="file" id="fileInput" class="sr-only" accept="image/*,application/pdf,.pdf" multiple aria-label="명세서 이미지 또는 PDF 올리기"></label>';
    if (!active.length) {
      html += '<div class="empty">아직 올린 명세서가 없어요.<br>카드·은행 명세서 사진이나 PDF를 올리면<br>알아서 읽고 결산까지 해 줄게요.</div>';
    } else {
      html += '<div class="acct-list" aria-label="카드·계좌별">' + active.map(acctRowHtml).join('') + '</div>';
    }
    if (hana.enabled) {
      var width = Math.max(2, Math.min(100, hana.pct));
      var barCls = hana.over ? 'over' : (hana.pct >= 80 ? 'warn' : '');
      html += '<div class="hana" aria-label="하나은행 실적">' +
        '<div class="hana-top"><span>하나은행 실적</span><span><b>' + C.fmtNum(hana.usage) + '</b> / ' + C.fmtNum(hana.target) + ' · ' + hana.pct + '%</span></div>' +
        '<div class="hana-track"><div class="hana-fill ' + barCls + '" style="width:' + width + '%"></div></div></div>';
    }
    html += '<div class="confirm-row">' +
      confirmHtml('my', 'MY 확인', conf.myAt) +
      confirmHtml('wife', 'YS 확인', conf.wifeAt) + '</div>' +
      (conf.both ? '<div class="confirm-note">✓ ' + (state.m + 1) + '월 결산 완료</div>' : '');
    return html;
  }
  function toggleConfirm(who) {
    var mk = monthKeyNow();
    var conf = C.confirmFor(state.confirms, mk);
    var cur = who === 'my' ? conf.myAt : conf.wifeAt;
    var label = who === 'my' ? 'MY' : 'YS';
    var at = cur > 0 ? 0 : Date.now();
    store.setConfirm(mk, who, at);
    if (at > 0) showToast(label + ' 확인 완료');
    else showToast(label + ' 확인을 취소했어요');
  }

  // ═══════════════ 6-2. 카드·계좌 카테고리 시트 (v8) ═══════════════
  function openAcctSheet(accId) {
    if (!accId) return;
    showSheet({ kind: 'acct', accountId: String(accId), month: monthKeyNow(), view: 'cat', open: {} });
  }
  // ═══════════════ 6-3. v15: 홈 카드·계좌 행 스와이프 삭제 ═══════════════
  // 왼쪽으로 쓱 밀면 행이 손가락을 따라 최대 -80px, 35px 이상 밀고 떼면 열림 고정,
  // 아니면 0px로 튕겨 복귀. 열려 있을 때 본체를 탭하면 시트 대신 닫힘, 오른쪽으로 밀면 닫힘.
  var SWIPE_DEL_W = 80;
  var SWIPE_OPEN_TH = 35;
  var swipe = { active: false, wrap: null, row: null, pointerId: null, startX: 0, startY: 0, dx: 0, baseX: 0, wasOpen: false, decided: false, horiz: false, suppressClick: false };
  var swipeOpenWrap = null;
  function resetSwipeDom() {
    swipe.active = false; swipe.wrap = null; swipe.row = null; swipe.decided = false; swipe.horiz = false;
    swipeOpenWrap = null;
  }
  function closeSwipe(wrap) {
    if (!wrap) return;
    var row = wrap.querySelector ? wrap.querySelector('.acct-row') : null;
    wrap.classList.remove('is-open', 'is-dragging');
    if (row) row.style.transform = '';
    if (swipeOpenWrap === wrap) swipeOpenWrap = null;
  }
  function onSwipePointerDown(ev) {
    // 새 포인터다운 = 새 제스처 — 직전 드래그의 클릭 억제는 여기서 해제
    swipe.suppressClick = false;
    if (!state.unlocked || state.sheet || state.dialog) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('.acct-swipe-del')) return; // 빨간 삭제 버튼은 그대로 클릭
    var wrap = t.closest('.acct-swipe');
    if (!wrap) return;
    var row = wrap.querySelector('.acct-row');
    if (!row) return;
    // 다른 행이 열려 있으면 먼저 부드럽게 닫기 — 이 탭(또는 드래그)은 새 행에 적용
    if (swipeOpenWrap && swipeOpenWrap !== wrap) {
      closeSwipe(swipeOpenWrap);
      swipe.suppressClick = true; // 이 탭은 열린 행을 닫기만 하고 시트를 열지 않음
    }
    swipe.active = true;
    swipe.wrap = wrap; swipe.row = row;
    swipe.pointerId = ev.pointerId;
    swipe.startX = ev.clientX; swipe.startY = ev.clientY;
    swipe.dx = 0; swipe.decided = false; swipe.horiz = false;
    swipe.wasOpen = wrap.classList.contains('is-open');
    swipe.baseX = swipe.wasOpen ? -SWIPE_DEL_W : 0;
  }
  function onSwipePointerMove(ev) {
    if (!swipe.active || ev.pointerId !== swipe.pointerId) return;
    var dx = ev.clientX - swipe.startX;
    var dy = ev.clientY - swipe.startY;
    if (!swipe.decided) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // 세로 스크롤 — 스와이프 취소(스크롤에 간섭하지 않음)
        swipe.active = false; swipe.wrap = null; swipe.row = null;
        return;
      }
      swipe.decided = true; swipe.horiz = true;
      swipe.wrap.classList.add('is-dragging');
      try { swipe.row.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    swipe.dx = dx;
    var x = swipe.baseX + dx;
    if (x > 0) x = 0;
    if (x < -SWIPE_DEL_W) x = -SWIPE_DEL_W;
    swipe.row.style.transform = 'translateX(' + x + 'px)';
    if (ev.cancelable) { try { ev.preventDefault(); } catch (e) {} }
  }
  function onSwipePointerEnd(ev, canceled) {
    if (!swipe.active || (ev && ev.pointerId !== swipe.pointerId)) return;
    var wrap = swipe.wrap, row = swipe.row;
    swipe.active = false;
    if (!wrap) return;
    wrap.classList.remove('is-dragging');
    if (swipe.horiz && row) {
      // 드래그 직후 따라오는 클릭은 시트 오픈으로 이어지지 않게 한 번 무시(다음 pointerdown에서 해제)
      swipe.suppressClick = true;
      setTimeout(function () { swipe.suppressClick = false; }, 600);
      var open;
      if (canceled) open = swipe.wasOpen;
      else if (swipe.wasOpen) open = swipe.dx < SWIPE_OPEN_TH;  // 오른쪽으로 35px↑ 밀면 닫힘
      else open = -swipe.dx >= SWIPE_OPEN_TH;                  // 왼쪽으로 35px↑ 밀면 열림 고정
      if (open) {
        row.style.transform = 'translateX(-' + SWIPE_DEL_W + 'px)';
        wrap.classList.add('is-open');
        swipeOpenWrap = wrap;
      } else {
        row.style.transform = '';
        wrap.classList.remove('is-open');
        if (swipeOpenWrap === wrap) swipeOpenWrap = null;
      }
    }
    swipe.wrap = null; swipe.row = null; swipe.decided = false; swipe.horiz = false;
  }
  // v14의 시트 하단 삭제와 스와이프 삭제가 같이 쓰는 확인 다이얼로그
  function openDeleteMonthDialog(accountId, month) {
    var mkD = month || monthKeyNow();
    var accD = C.findAccount(state.accounts, accountId);
    if (!accD) return;
    var nD = C.monthTransactions(state.txs, mkD).filter(function (t) { return t.accountId === accountId; }).length;
    var hasStD = !!state.statements[C.stmtKey(mkD, accountId)];
    if (!nD && !hasStD) { showToast('이번 달 내역이 없어요'); return; }
    var yD = parseInt(mkD.slice(0, 4), 10);
    var mD = parseInt(mkD.slice(5, 7), 10);
    var delParts = [];
    if (nD > 0) delParts.push('거래 ' + nD + '건');
    if (hasStD) delParts.push('기준 명세');
    var delCtx = { accountId: accountId, name: accD.name, month: mkD, m: mD, n: nD };
    // 조사: '명세' 뒤에는 '를', '거래 N건' 뒤에는 '을'
    var delJosan = hasStD ? '를' : '을';
    openDialog({
      title: accD.name + ' · ' + mD + '월 내역 삭제',
      message: '"' + accD.name + '"의 ' + yD + '년 ' + mD + '월 ' + delParts.join('·') + delJosan + ' 삭제할까요? 다른 달 내역과 계좌 이름은 유지돼요.',
      buttons: [
        { label: '취소', style: 'ghost' },
        { label: '삭제', style: 'danger', onClick: function () {
            state.sheetSeq++; state.sheet = null; renderSheet();
            store.deleteAccountMonth(delCtx.accountId, delCtx.month);
            renderAll();
            showToast(delCtx.n > 0
              ? delCtx.name + ' ' + delCtx.m + '월 내역 ' + delCtx.n + '건을 삭제했어요'
              : delCtx.name + ' ' + delCtx.m + '월 기준 명세를 삭제했어요');
          } }
      ]
    });
  }
  function fmtPctText(p) {
    var v = Math.round((Number(p) || 0) * 10) / 10;
    return (v % 1 === 0 ? String(v) : v.toFixed(1)) + '%';
  }
  // 시트 안 거래 줄 (v17): 왼쪽 본체 탭 → 거래 수정 시트(openTxSheet) · 오른쪽 분류 배지 탭 → 분류 순환(cycleCls)
  // v15: 취소·환불(isCancel)만 배지 고정(취소) — 이체(isTransfer/cls 'transfer') 줄의 배지는 탭하면 생활로 되살림
  // v19: 생활/고정/사업/제외 4가지 색 배지
  function clsKeyOf(t) {
    if (t.isCancel || t.isTransfer || t.cls === 'transfer') return 'transfer';
    if (t.cls === 'fixed' || t.cls === 'business' || t.cls === 'special') return t.cls;
    return 'living';
  }
  function clsChipLabel(t) {
    if (t.isCancel) return '취소';
    var k = clsKeyOf(t);
    if (k === 'transfer') return '이체';
    return C.CLASS_MAP[k] ? C.CLASS_MAP[k].short : '생활';
  }
  function acctTxRowHtml(t) {
    var isCancelRow = !!t.isCancel;
    var isTransferRow = !isCancelRow && !!(t.isTransfer || t.cls === 'transfer');
    var cls = clsKeyOf(t);
    var chip = clsChipLabel(t);
    var dateTxt = (t.date || '').slice(5).replace('-', '.');
    var subParts = [];
    if (t.billingMonth && t.billingMonth !== (t.date || '').slice(0, 7)) subParts.push(t.date + ' 결제');
    if (t.note) subParts.push(t.note);
    var sub = subParts.join(' · ');
    // v17: 역할 분리 — 왼쪽 본체(날짜·상호·금액) 탭 = 거래 수정 시트, 오른쪽 분류 배지 탭 = 분류 순환
    var body = '<span class="lrow-top srow-top">' +
        '<span class="lr-date">' + esc(dateTxt) + '</span>' +
        '<span class="lr-mer">' + esc(t.merchant) + '</span>' +
        '<span class="lr-amt' + (t.isCancel ? ' cancel' : '') + '">' + C.fmtWon(t.amount) + '</span>' +
      '</span>' +
      (sub ? '<span class="lr-sub">' + esc(sub) + '</span>' : '');
    var bodyAria = t.merchant + ' ' + C.fmtWon(t.amount) + ' — 눌러서 금액·상호·메모 수정';
    var bodyBtn = '<button type="button" class="lrow-main srow-main" data-action="open-tx" data-id="' + esc(t.id) +
      '" aria-label="' + esc(bodyAria) + '">' + body + '</button>';
    if (isCancelRow) {
      return '<div class="lrow srow">' + bodyBtn + '<span class="cls c-transfer srow-cls" aria-label="취소">취소</span></div>';
    }
    var chipAria = '분류 ' + chip + (isTransferRow ? ' — 눌러서 생활로 바꾸기' : ' — 눌러서 분류 바꾸기');
    var chipBtn = '<button type="button" class="cls c-' + cls + ' srow-cls" data-action="cycle-class" data-id="' + esc(t.id) +
      '" aria-label="' + esc(chipAria) + '">' + chip + '</button>';
    return '<div class="lrow srow">' + bodyBtn + chipBtn + '</div>';
  }
  // v23: rowFn · action을 넘기면 홈 요약 상세 시트용 줄/동작으로 재사용 (기본값 = 카드·계좌 시트)
  function catBlockHtml(g, open, rowFn, action) {
    var width = Math.max(2, Math.min(100, Number(g.pct) || 0));
    var items = open
      ? '<div class="cat-items">' + g.items.map(rowFn || acctTxRowHtml).join('') + '</div>'
      : '';
    return '<div class="cat-block' + (open ? ' is-open' : '') + '">' +
      '<button type="button" class="cat-row" data-action="' + (action || 'acct-toggle-cat') + '" data-cat="' + esc(g.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="cat-ico" aria-hidden="true">' + esc(g.icon) + '</span>' +
        '<span class="cat-mid">' +
          '<span class="cat-line"><span class="cat-name">' + esc(g.category) + '</span>' +
          '<span class="cat-amt">' + esc(C.fmtWon(g.total)) + '</span></span>' +
          '<span class="cat-line2"><span class="cat-bar"><i style="width:' + width + '%"></i></span>' +
          '<span class="cat-pct">' + esc(fmtPctText(g.pct)) + '</span>' +
          '<span class="cat-cnt">' + g.count + '건</span></span>' +
        '</span>' +
        '<span class="cat-chev" aria-hidden="true">' + (open ? '▴' : '▾') + '</span>' +
      '</button>' + items + '</div>';
  }
  function acctSheetHtml(sh) {
    var mk = sh.month || monthKeyNow();
    var s = C.buildSettlement(state.accounts, state.txs, state.statements, mk);
    var a = null;
    s.perAccount.forEach(function (x) { if (x.id === sh.accountId) a = x; });
    if (!a) {
      return '<div class="sheet acct-sheet" role="dialog" aria-modal="true" aria-label="카드·계좌 내역">' +
        '<div class="sheet-grab"></div>' +
        '<div class="mini-wrap"><div class="mini-ico" aria-hidden="true">🧾</div>' +
        '<div class="mini-title">이 카드·계좌의 내역이 없어요</div>' +
        '<div class="mini-actions"><button type="button" class="btn primary block big" data-action="acct-close">닫기</button></div></div></div>';
    }
    var acc = C.findAccount(state.accounts, sh.accountId);
    var accKind = acc ? acc.kind : '';
    var rows = C.monthTransactions(state.txs, mk).filter(function (t) { return t.accountId === sh.accountId; })
      .sort(C.sortTxsNewestFirst);
    var view = sh.view === 'all' ? 'all' : 'cat';
    var groups = C.groupByCategory(rows, { kind: accKind });
    var openMap = sh.open || {};
    var subParts = ['총 ' + a.count + '건', '총지출 ' + C.fmtWon(a.outflow)];
    if (a.special) subParts.push('제외 ' + C.fmtWon(a.special));
    var transferCount = rows.filter(function (t) { return !t.isCancel && (t.isTransfer || t.cls === 'transfer'); }).length;
    var hasSt = !!state.statements[C.stmtKey(mk, sh.accountId)];

    var body;
    if (!rows.length) {
      body = '<div class="empty">이 달에는 거래가 없어요.</div>';
    } else if (view === 'all') {
      body = '<div class="acct-all">' + rows.map(acctTxRowHtml).join('') + '</div>';
    } else if (!groups.length) {
      body = '<div class="empty">이체 줄만 있어요.<br>전체 탭에서 볼 수 있어요.</div>';
    } else {
      body = '<div class="cat-hint">큰 금액 순 · 줄은 수정 · 오른쪽 배지는 생활 → 고정 → 사업 → 제외</div>' +
        '<div class="cat-list">' + groups.map(function (g) { return catBlockHtml(g, !!openMap[g.id]); }).join('') + '</div>' +
        (transferCount > 0 ? '<div class="cat-note">이체 ' + transferCount + '건은 빼고 묶었어요 · 전체 탭에서 볼 수 있어요</div>' : '');
    }

    return '<div class="sheet acct-sheet" role="dialog" aria-modal="true" aria-label="' + esc(a.name + ' 카테고리별 내역') + '">' +
      '<div class="sheet-grab"></div>' +
      '<div class="acct-h">' +
        '<div class="acct-h-top">' +
          '<div class="acct-h-title">' +
            '<button type="button" class="acct-h-rename" data-action="acct-rename-open" aria-label="' + esc(a.name) + ' 이름 바꾸기 — 누르면 이름 변경">' +
              brandLogoHtml(a.name, a.color) +
              '<span class="acct-h-name">' + esc(a.name) + '</span>' +
              '<span class="acct-h-pen" aria-hidden="true">✎</span>' +
              '<span class="acct-h-month">' + esc(C.monthLabelKo(mk)) + '</span>' +
            '</button></div>' +
          '<button type="button" class="sheet-x" data-action="acct-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="acct-h-sum"><span class="acct-h-total" id="acctTotal">' + C.fmtNum(a.total) + '<span class="won">원</span></span>' + acctBadgeHtml(a) + '</div>' +
        '<div class="acct-h-sub" id="acctSub">' + esc(subParts.join(' · ')) + '</div>' +
      '</div>' +
      '<div class="seg" role="tablist" aria-label="보기 방식">' +
        '<button type="button" role="tab" class="seg-btn' + (view === 'cat' ? ' on' : '') + '" aria-selected="' + (view === 'cat') + '" data-action="acct-view" data-view="cat">카테고리별</button>' +
        '<button type="button" role="tab" class="seg-btn' + (view === 'all' ? ' on' : '') + '" aria-selected="' + (view === 'all') + '" data-action="acct-view" data-view="all">전체</button>' +
      '</div>' +
      '<div class="sheet-scroll" id="sheetScroll">' + body + '</div>' +
      '<div class="sheet-foot acct-foot">' +
        '<button type="button" class="link-btn" data-action="acct-open-ledger">내역 탭에서 자세히 보기 ›</button>' +
        ((rows.length || hasSt) ? '<button type="button" class="link-btn link-danger" data-action="acct-delete-month">이번 달 내역 삭제</button>' : '') +
        '<button type="button" class="btn soft block" data-action="acct-close">닫기</button>' +
      '</div>' +
      '</div>';
  }

  // ═══════════════ 6-2b. 홈 요약 6칸 → 상세 내역 시트 (v23) ═══════════════
  // 총지출 아래 6칸(순 생활비·고정비·사업지출비 / 적금·배달·유류비)을 누르면 그 칸에 담긴 이번 달 거래를 보여 줍니다.
  //  · 금액은 홈 카드와 같은 결산 값(C.buildSettlement)을 그대로 써서 1:1로 맞습니다(총지출 계산은 그대로).
  //  · 줄 본체를 누르면 거래 수정 시트(openTxSheet) → 저장·삭제·닫기 후 이 상세 시트로 복귀(v17 패턴).
  //  · 순 생활비·고정비·사업지출비는 '전체 | 카테고리별' 전환, 적금·배달·유류비는 전체 목록만.
  var SUM_CARDS = {
    living:   { id: 'living',   label: '순 생활비',  grouped: true,  cls: 'living',   dot: '#4ade80' },
    fixed:    { id: 'fixed',    label: '고정비',     grouped: true,  cls: 'fixed',    dot: '#60a5fa' },
    business: { id: 'business', label: '사업지출비', grouped: true,  cls: 'business', dot: '#c084fc' },
    savings:  { id: 'savings',  label: '적금',       grouped: false, icon: '💰', cat: 'savings' },
    delivery: { id: 'delivery', label: '배달',       grouped: false, icon: '🛵', cat: 'delivery' },
    fuel:     { id: 'fuel',     label: '유류비',     grouped: false, icon: '⛽', cat: 'fuel' }
  };
  function openSummarySheet(cardId) {
    var def = SUM_CARDS[cardId]; if (!def) return;
    showSheet({ kind: 'summary', card: cardId, month: monthKeyNow(), view: 'all', open: {} });
  }
  function summaryData(cardId, mk) {
    var def = SUM_CARDS[cardId]; if (!def) return null;
    var s = C.buildSettlement(state.accounts, state.txs, state.statements, mk);
    var list = C.monthTransactions(state.txs, mk);
    var total = 0;
    if (cardId === 'living') total = s.livingTotal;
    else if (cardId === 'fixed') total = s.fixedTotal;
    else if (cardId === 'business') total = s.businessTotal;
    else if (cardId === 'savings') total = s.savingsTotal;
    else if (cardId === 'delivery') total = s.deliveryTotal;
    else if (cardId === 'fuel') total = s.fuelTotal;
    var rows = list.filter(function (t) {
      if (!t || t.isCancel) return false;
      if (t.isTransfer || t.cls === 'transfer') return false;
      if (def.grouped) return t.cls === def.cls;
      if (t.cls === 'special') return false;
      if (!Math.abs(Math.round(Number(t.amount) || 0))) return false;
      return C.categoryOfTx(t) === def.cat;
    }).sort(C.sortTxsNewestFirst);
    var sumRows = 0;
    rows.forEach(function (t) { sumRows += Math.abs(Math.round(Number(t.amount) || 0)); });
    // 홈 카드 금액 = 보이는 줄 합계 + (취소·환불이 깎은 금액) + (카드·계좌 명세 차이)
    //  · 취소·환불 줄은 분류가 '이체·취소'라 생활 목록에는 없지만 순 생활비에서는 빼집니다.
    var refundAdj = 0;
    if (def.grouped) {
      list.forEach(function (t) {
        if (!t || !t.isCancel) return;
        var affects = (def.cls === 'living') ? (t.cls === 'living' || t.cls === 'transfer') : (t.cls === def.cls);
        if (affects) refundAdj -= Math.abs(Math.round(Number(t.amount) || 0));
      });
    }
    var gap = total - sumRows;
    return { def: def, month: mk, total: total, rows: rows, sumRows: sumRows, gap: gap, refundAdj: refundAdj, diffAdj: gap - refundAdj };
  }
  function sumTxRowHtml(t) {
    var acc = C.findAccount(state.accounts, t.accountId);
    var accName = acc ? acc.name : '(삭제된 카드)';
    var cls = clsKeyOf(t);
    var chip = clsChipLabel(t);
    var dateTxt = (t.date || '').slice(5).replace('-', '.');
    var sub = '<span class="sum-sub">' + brandLogoHtml(accName, acc ? acc.color : '#94a3b8') +
      '<span class="sum-acc">' + esc(accName) + '</span>' +
      '<span class="sum-sep" aria-hidden="true">·</span><span class="sum-date">' + esc(dateTxt) + '</span>' +
      (t.note ? '<span class="sum-sep" aria-hidden="true">·</span><span class="sum-memo">' + esc(t.note) + '</span>' : '') +
      '</span>';
    var body = '<span class="lrow-top srow-top"><span class="lr-mer">' + esc(t.merchant) + '</span>' +
      '<span class="lr-amt">' + C.fmtWon(t.amount) + '</span></span>' + sub;
    return '<div class="lrow srow sum-row">' +
      '<button type="button" class="lrow-main srow-main" data-action="open-tx" data-id="' + esc(t.id) + '" aria-label="' + esc(t.merchant + ' ' + C.fmtWon(t.amount) + ' — 눌러서 수정') + '">' + body + '</button>' +
      '<span class="cls c-' + cls + ' srow-cls" aria-label="분류 ' + esc(chip) + '">' + esc(chip) + '</span></div>';
  }
  function summarySheetHtml(sh) {
    var mk = sh.month || monthKeyNow();
    var d = summaryData(sh.card, mk);
    if (!d) return '';
    var def = d.def;
    var iconHtml = def.grouped
      ? '<span class="sum-title-dot" style="background:' + def.dot + '" aria-hidden="true"></span>'
      : '<span class="sum-title-ico" aria-hidden="true">' + def.icon + '</span>';
    // 홈 카드와 목록 합계가 다를 때만(취소·환불 · 카드 명세 차이) 조용히 설명을 붙입니다.
    var noteHtml = '';
    if (d.gap !== 0) {
      var adjParts = [];
      if (d.refundAdj !== 0) adjParts.push('취소·환불 ' + C.fmtSignedWon(d.refundAdj));
      if (d.diffAdj !== 0) adjParts.push('명세서 차이 ' + C.fmtSignedWon(d.diffAdj));
      noteHtml = '<div class="sum-note">보이는 줄 합계 ' + C.fmtWon(d.sumRows) +
        (adjParts.length ? ' · ' + esc(adjParts.join(' · ')) + ' 반영' : '') +
        ' → 홈 카드와 같은 금액이에요.</div>';
    }
    var view = (def.grouped && sh.view === 'cat') ? 'cat' : 'all';
    var openMap = sh.open || {};
    var listHtml;
    if (!d.rows.length) {
      listHtml = '<div class="empty">이번 달 ' + esc(def.label) + ' 내역이 없어요.</div>';
    } else if (view === 'all') {
      listHtml = '<div class="sum-list">' + d.rows.map(sumTxRowHtml).join('') + '</div>';
    } else {
      var groups = C.groupByCategory(d.rows, {});
      listHtml = '<div class="cat-hint">큰 금액 순 · 카테고리를 누르면 펼쳐져요 · 줄을 누르면 거래 수정</div>' +
        '<div class="cat-list">' + groups.map(function (g) { return catBlockHtml(g, !!openMap[g.id], sumTxRowHtml, 'sum-toggle-cat'); }).join('') + '</div>';
    }
    var segHtml = def.grouped
      ? '<div class="seg" role="tablist" aria-label="보기 방식">' +
          '<button type="button" role="tab" class="seg-btn' + (view === 'all' ? ' on' : '') + '" aria-selected="' + (view === 'all') + '" data-action="sum-view" data-view="all">전체</button>' +
          '<button type="button" role="tab" class="seg-btn' + (view === 'cat' ? ' on' : '') + '" aria-selected="' + (view === 'cat') + '" data-action="sum-view" data-view="cat">카테고리별</button>' +
        '</div>'
      : '';
    return '<div class="sheet sum-sheet" role="dialog" aria-modal="true" aria-label="' + esc(def.label + ' 상세 내역') + '">' +
      '<div class="sheet-grab"></div>' +
      '<div class="sum-h">' +
        '<div class="sum-h-top">' +
          '<div class="sum-h-title sum-t-' + (def.grouped ? def.cls : def.cat) + '">' + iconHtml +
            '<span class="sum-title-label">' + esc(def.label) + '</span>' +
            '<span class="sum-cnt" id="sumCount">' + d.rows.length + '건</span>' +
          '</div>' +
          '<button type="button" class="sheet-x" data-action="sum-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="sum-h-sum"><span class="sum-h-total" id="sumTotal">' + C.fmtNum(d.total) + '<span class="won">원</span></span></div>' +
        '<div class="acct-h-sub" id="sumSub">' + esc(C.monthLabelKo(mk)) + '</div>' +
      '</div>' +
      segHtml +
      '<div class="sheet-scroll" id="sheetScroll">' + noteHtml + listHtml + '</div>' +
      '<div class="sheet-foot sum-foot"><button type="button" class="btn soft block" data-action="sum-close">닫기</button></div>' +
      '</div>';
  }

  // ═══════════════ 6-3. 카드·계좌 이름 바꾸기 미니 시트 (v11 · v12 추천 칩에 롯데카드 추가) ═══════════════
  var RENAME_PRESETS = ['국민은행', '하나은행', 'K뱅크', '현대카드', '삼성카드', '롯데카드', '신한은행', '신한카드', '우리은행', '카카오뱅크', '토스뱅크', 'NH농협'];
  function acctRenameSheetHtml(sh) {
    var acc = C.findAccount(state.accounts, sh.accountId);
    if (!acc) return '';
    var chips = RENAME_PRESETS.map(function (n) {
      return '<button type="button" class="rename-chip' + (n === acc.name ? ' is-cur' : '') + '" data-action="acct-rename-chip" data-name="' + esc(n) + '">' +
        brandLogoHtml(n) + '<span>' + esc(n) + '</span></button>';
    }).join('');
    return '<div class="sheet rename-sheet" role="dialog" aria-modal="true" aria-label="카드·계좌 이름 바꾸기">' +
      '<div class="sheet-grab"></div>' +
      '<div class="rename-h">' +
        '<div class="rename-title">' + brandLogoHtml(acc.name, acc.color) + '<span>이름 바꾸기</span></div>' +
        '<button type="button" class="sheet-x" data-action="acct-rename-close" aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="sheet-scroll">' +
        '<div class="rename-cur">지금 <b>' + esc(acc.name) + '</b> · 아래에서 고르거나 직접 입력하세요</div>' +
        '<input id="acctRenameInput" class="input rename-input" type="text" maxlength="24" value="' + esc(acc.name) + '" placeholder="예: 국민은행" autocomplete="off" spellcheck="false" aria-label="새 카드·계좌 이름">' +
        '<div class="rename-chips-label">원탭 추천 — 누르면 바로 바뀌어요</div>' +
        '<div class="rename-chips">' + chips + '</div>' +
        '<div class="rename-hint">이름만 바뀌고 거래·명세·확인 기록은 그대로 남아요. 로고도 새 이름에 맞춰 바뀝니다.</div>' +
      '</div>' +
      '<div class="sheet-foot"><button type="button" class="btn primary block big" data-action="acct-rename-save">저장</button></div>' +
      '</div>';
  }
  function returnToAcctSheet(sh) {
    if (!sh) { closeSheet(); return; }
    state.sheet = { kind: 'acct', accountId: sh.accountId, month: sh.month, view: sh.view || 'cat', open: sh.open || {} };
    renderSheet();
  }
  // v12: 계좌에 묶인 거래·명세 건수 (빈 자리 판별용)
  function accountBlockCounts(accId) {
    var tx = 0, st = 0;
    state.txs.forEach(function (t) { if (t.accountId === accId) tx++; });
    Object.keys(state.statements).forEach(function (k) { if (k.split('|')[1] === accId) st++; });
    return { tx: tx, st: st, total: tx + st };
  }
  function renamedAccountPatch(a, name) {
    var upd = Object.assign({}, a, { name: name });
    var kind = C.accountKindForIssuer(name);
    if (kind === 'card' || kind === 'bank') upd.kind = kind;
    return upd;
  }
  // 이름 바꾸기: 계좌 id는 그대로 두고 name만 바꿔 거래·명세·확인 기록을 100% 유지
  // v12: 같은 이름의 다른 계좌가 이미 있을 때
  //   - 그 계좌가 빈 자리(거래·명세 0건)면 → 빈 계좌를 치우고 지금 계좌를 바로 새 이름으로 (1탭 전환)
  //   - 그 계좌에 내역이 있으면 → '합칠까요?' 확인 후 거래·명세를 그 계좌로 옮기고 빈 계좌 정리
  function applyAccountRename(accountId, rawName) {
    var acc = C.findAccount(state.accounts, accountId);
    if (!acc) return false;
    var name = String(rawName == null ? '' : rawName).replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!name) { showToast('이름을 비울 수 없어요'); return false; }
    if (name === acc.name) { showToast('이미 같은 이름이에요'); return true; }
    var dup = null;
    state.accounts.forEach(function (a) { if (a.id !== accountId && a.name === name) dup = a; });
    if (!dup) {
      var list = state.accounts.map(function (a) { return a.id === accountId ? renamedAccountPatch(a, name) : a; });
      state.accounts = C.sanitizeAccounts(list);
      store.setAccounts(list);
      renderAll();
      showToast('"' + name + '"(으)로 바꿨어요');
      return true;
    }
    var dupCnt = accountBlockCounts(dup.id);
    if (!dupCnt.total) {
      var list2 = state.accounts.filter(function (a) { return a.id !== dup.id; }).map(function (a) {
        return a.id === accountId ? renamedAccountPatch(a, name) : a;
      });
      state.accounts = C.sanitizeAccounts(list2);
      if (state.ledger && state.ledger.accountId === dup.id) state.ledger.accountId = 'all';
      store.setAccounts(list2);
      renderAll();
      showToast(name + '으로 바꿨어요');
      return true;
    }
    var mine = accountBlockCounts(accountId);
    var dupName = dup.name;
    var shCtx = (state.sheet && state.sheet.kind === 'rename') ? { month: state.sheet.month, view: state.sheet.view, open: state.sheet.open } : null;
    openDialog({
      title: dupName + '에 이미 내역이 있어요',
      message: '"' + dupName + '"에 거래 ' + dupCnt.tx + '건' + (dupCnt.st ? '·명세 ' + dupCnt.st + '건' : '') + '이 있어요.\n' +
        '합치면 지금 "' + acc.name + '"의 거래 ' + mine.tx + '건' + (mine.st ? '·명세 ' + mine.st + '건' : '') + '을(를) ' + dupName + '으로 옮기고 "' + acc.name + '"은 정리해요.',
      buttons: [
        { label: '취소', style: 'ghost' },
        { label: '합치기', style: 'primary', onClick: function () { mergeAccountInto(accountId, dup.id, dupName, shCtx); } }
      ]
    });
    return false;
  }
  // v12: fromId 계좌의 거래·명세를 toId 계좌로 옮기고 fromId 계좌를 삭제
  function mergeAccountInto(fromId, toId, toName, shCtx) {
    if (!C.findAccount(state.accounts, fromId) || !C.findAccount(state.accounts, toId)) return;
    var now = Date.now();
    var accounts = state.accounts.filter(function (a) { return a.id !== fromId; });
    var txs = state.txs.map(function (t) {
      return t.accountId === fromId ? Object.assign({}, t, { accountId: toId, updatedAt: now }) : t;
    });
    var statements = {};
    Object.keys(state.statements).forEach(function (k) {
      var p = k.split('|'); var v = state.statements[k];
      if (p[1] === fromId) {
        var nk = C.stmtKey(p[0], toId);
        if (!state.statements[nk] && !statements[nk]) statements[nk] = v;
      } else statements[k] = v;
    });
    state.accounts = C.sanitizeAccounts(accounts);
    if (state.ledger && state.ledger.accountId === fromId) state.ledger.accountId = toId;
    store.replaceAll({
      accounts: accounts, txs: txs, statements: statements,
      confirms: state.confirms, settings: state.settings
    });
    if (shCtx) {
      state.sheet = { kind: 'acct', accountId: toId, month: shCtx.month, view: shCtx.view || 'cat', open: shCtx.open || {} };
      renderSheet();
    }
    renderAll();
    showToast((toName || '') + '에 합쳤어요');
  }

  // ═══════════════ 7. 내역 탭 ═══════════════
  function ledgerHtml() {
    var html = '<div class="tab-head"><h2 class="tab-title">내역</h2><span class="tab-sub" id="ledgerMonthSub">' + esc(monthKeyNow()) + '</span></div>' +
      monthBarHtml() +
      '<input id="ledgerSearch" class="search" type="search" placeholder="상호·메모 검색" value="' + esc(state.ledger.q) + '" autocomplete="off" aria-label="내역 검색">' +
      '<div id="ledgerBody">' + ledgerBodyHtml() + '</div>';
    return html;
  }
  function ledgerBodyHtml() {
    var mk = monthKeyNow();
    var monthList = C.monthTransactions(state.txs, mk);
    var filter = { q: state.ledger.q, accountId: state.ledger.accountId, cls: 'all' };
    var list = C.filterTxs(monthList, filter, state.accounts).sort(C.sortTxsNewestFirst);
    var sum = 0, specialNet = 0;
    list.forEach(function (t) {
      var v = C.rowContribution(t);
      sum += v;
      if (t.cls === 'special') specialNet += v;
    });
    var outflow = sum - specialNet;
    var accName = {}; state.accounts.forEach(function (a) { accName[a.id] = a.name; });
    var html = '';
    if (state.ledger.accountId !== 'all') {
      html += '<div class="filter-row"><button type="button" class="filter-chip" data-action="clear-account">' +
        esc(accName[state.ledger.accountId] || state.ledger.accountId) + ' ✕</button></div>';
    }
    html += '<div class="ledger-meta">총 <b>' + list.length + '건</b> · 총지출 <b>' + C.fmtWon(outflow) + '</b>' +
      (specialNet > 0 ? ' · 제외 ' + C.fmtWon(specialNet) : '') + '</div>';
    if (!list.length) {
      html += '<div class="empty">' + (state.ledger.q ? '"' + esc(state.ledger.q) + '" 검색 결과가 없어요.' : (state.m + 1) + '월 내역이 없어요.') + '</div>';
      return html;
    }
    html += list.map(function (t) {
      var isTransferRow = !t.isCancel && !!(t.isTransfer || t.cls === 'transfer');
      var cls = clsKeyOf(t);
      var chip = clsChipLabel(t);
      var dateYm = (t.date || '').slice(0, 7);
      var subParts = [accName[t.accountId] || t.accountId];
      if (t.billingMonth && t.billingMonth !== dateYm) subParts.push(t.date + ' 결제');
      if (t.note) subParts.push(t.note);
      var sub = subParts.join(' · ');
      // v15: 취소·환불만 고정 — 이체 줄도 탭하면 생활로 되살림
      var chipHtml = t.isCancel
        ? '<span class="cls c-transfer" aria-label="취소">취소</span>'
        : '<button type="button" class="cls c-' + cls + '" data-action="cycle-class" data-id="' + esc(t.id) + '" aria-label="분류 ' + chip + (isTransferRow ? ' — 눌러서 생활로 바꾸기' : ' — 눌러서 바꾸기') + '">' + chip + '</button>';
      return '<div class="lrow">' +
        '<button type="button" class="lrow-main" data-action="open-tx" data-id="' + esc(t.id) + '">' +
          '<span class="lrow-top"><span class="lr-date">' + esc(t.date.slice(5).replace('-', '.')) + '</span>' +
          '<span class="lr-mer">' + esc(t.merchant) + '</span>' +
          '<span class="lr-amt' + (t.isCancel ? ' cancel' : '') + '">' + C.fmtWon(t.amount) + '</span></span>' +
          '<span class="lr-sub">' + esc(sub) + '</span>' +
        '</button>' + chipHtml + '</div>';
    }).join('');
    return html;
  }
  function refreshLedgerList() {
    var host = document.getElementById('ledgerBody');
    if (host) host.innerHTML = ledgerBodyHtml();
  }
  function findTx(id) {
    for (var i = 0; i < state.txs.length; i++) if (state.txs[i].id === id) return state.txs[i];
    return null;
  }
  function cycleCls(id) {
    var t = findTx(id); if (!t) return;
    // v15: 취소·환불만 고정. 이체로 자동 분류된 줄(예: 하나은행 대출이자)은 탭하면 생활로 되살림
    if (t.isCancel) { showToast('취소·환불 줄은 분류를 바꿀 수 없어요'); return; }
    if (t.isTransfer || t.cls === 'transfer') {
      store.updateTx(id, { cls: 'living', isTransfer: false, updatedAt: Date.now() });
      return;
    }
    var cls = C.nextClass(t.cls);
    store.updateTx(id, { cls: cls, isTransfer: false, updatedAt: Date.now() });
  }

  // ═══════════════ 8. 계좌·카드 삭제 / 설정 동작 ═══════════════
  function accountHasData(accId) {
    var hasTx = state.txs.some(function (t) { return t.accountId === accId; });
    var hasSt = Object.keys(state.statements).some(function (k) { return k.split('|')[1] === accId; });
    return hasTx || hasSt;
  }
  function deleteAccount(accId) {
    var acc = C.findAccount(state.accounts, accId);
    if (!acc) return;
    if (state.accounts.length <= 1) { showToast('카드·계좌가 하나만 남으면 삭제할 수 없어요'); return; }
    var fallback = (accId !== 'fixed' && C.findAccount(state.accounts, 'fixed')) ? 'fixed' : null;
    if (!fallback) {
      for (var i = 0; i < state.accounts.length; i++) {
        if (state.accounts[i].id !== accId) { fallback = state.accounts[i].id; break; }
      }
    }
    var data = accountHasData(accId);
    var fbName = (C.findAccount(state.accounts, fallback) || { name: fallback }).name;
    var msg = data
      ? '이 카드·계좌의 거래·기준 명세가 있어요. 삭제하면 "' + fbName + '"(으)로 옮겨집니다.\n기존 내역은 지워지지 않아요.'
      : '"' + acc.name + '"을(를) 목록에서 지웁니다.';
    openDialog({
      title: '"' + acc.name + '" 삭제할까요?',
      message: msg,
      buttons: [
        { label: '취소', style: 'ghost' },
        {
          label: '삭제', style: 'danger',
          onClick: function () {
            var accounts = state.accounts.filter(function (a) { return a.id !== accId; });
            var txs = state.txs.map(function (t) {
              return t.accountId === accId ? Object.assign({}, t, { accountId: fallback }) : t;
            });
            var statements = {};
            Object.keys(state.statements).forEach(function (k) {
              var v = state.statements[k];
              var p = k.split('|');
              if (p[1] === accId) {
                var nk = C.stmtKey(p[0], fallback);
                if (!state.statements[nk]) statements[nk] = v;
              } else statements[k] = v;
            });
            store.replaceAll({
              accounts: accounts, txs: txs, statements: statements,
              confirms: state.confirms, settings: state.settings
            });
            showToast('"' + acc.name + '"을(를) 삭제했어요');
          }
        }
      ]
    });
  }

  function exportCsv() {
    var mk = monthKeyNow();
    var list = C.monthTransactions(state.txs, mk).sort(C.sortTxsOldestFirst);
    if (!list.length) { showToast('내보낼 내역이 없어요'); return; }
    downloadText(APP_TITLE + '-' + mk + '.csv', '\uFEFF' + C.buildCSV(list, state.accounts), 'text/csv');
    showToast(list.length + '건을 CSV로 내보냈어요');
  }
  function backupJson() {
    var data = C.buildBackup({
      householdId: state.householdId, accounts: state.accounts, txs: state.txs,
      statements: state.statements, confirms: state.confirms, settings: state.settings
    });
    downloadText(APP_TITLE + '-backup-' + C.todayYMD(new Date()) + '.json', JSON.stringify(data, null, 2), 'application/json');
    showToast('JSON 백업을 저장했어요');
  }
  // v18: 설정에 보이는 가정 ID를 클립보드로 복사(실패 시 예전 방식으로 한 번 더)
  function copyHouseholdId() {
    var t = state.householdId || '';
    if (!t) { showToast('가정 ID가 아직 없어요'); return; }
    function done() { showToast('가정 ID를 복사했어요'); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = t; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else showToast('가정 ID를 복사하지 못했어요');
      } catch (e) { showToast('가정 ID를 복사하지 못했어요'); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(done, fallback);
    } else fallback();
  }
  function loadSample() {
    var mk = monthKeyNow();
    var sample = C.buildSampleData(mk);
    function apply() {
      var parts = mk.split('-');
      state.y = parseInt(parts[0], 10); state.m = parseInt(parts[1], 10) - 1;
      store.replaceAll({
        accounts: sample.accounts, txs: sample.txs, statements: sample.statements,
        confirms: sample.confirms, settings: { hanaTarget: sample.hanaTarget }
      });
      showToast('가상 샘플을 불러왔어요');
    }
    if (state.txs.length || Object.keys(state.statements).length) {
      openDialog({
        title: '샘플 불러오기',
        message: '지금 데이터(내역 ' + state.txs.length + '건)가 가상 샘플로 바뀝니다.\n기존 내역은 사라져요. (가상 상호·가상 금액)',
        buttons: [
          { label: '취소', style: 'ghost' },
          { label: '샘플로 바꾸기', style: 'primary', onClick: apply }
        ]
      });
    } else apply();
  }
  function confirmResetAll() {
    var n = state.txs.length;
    var msg = (IS_FIREBASE
      ? 'Firebase에 동기화된 내역 ' + n + '건, 기준 명세, 확인 기록을 모두 지웁니다. 부부 두 기기에서 사라지며 되돌릴 수 없어요.'
      : '이 기기에 저장된 내역 ' + n + '건, 기준 명세, 확인 기록을 모두 지웁니다. 되돌릴 수 없어요.')
      + '\n카드·계좌 목록은 기본값으로 돌아가고, 가족 비밀번호·Gemini 키는 그대로예요.';
    openDialog({
      title: '전체 초기화',
      message: msg,
      buttons: [
        { label: '취소', style: 'ghost' },
        { label: '모두 삭제', style: 'danger', onClick: function () { store.clearAll(); showToast('모두 초기화했어요'); } }
      ]
    });
  }
  function onRestoreFile(ev) {
    var input = ev.target;
    var file = input.files && input.files[0];
    try { input.value = ''; } catch (e) {}
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var res = C.parseBackup(String(reader.result || ''));
      if (!res.ok) { showToast(res.error || '백업 파일을 읽지 못했어요'); return; }
      openDialog({
        title: '백업 복원',
        message: '내역 ' + res.txs.length + '건 · 기준 명세 ' + Object.keys(res.statements).length + '개 · 카드·계좌 ' + res.accounts.length + '개로 바꿉니다.\n지금 데이터는 덮어써집니다.',
        buttons: [
          { label: '취소', style: 'ghost' },
          {
            label: '복원', style: 'primary',
            onClick: function () {
              store.replaceAll({ accounts: res.accounts, txs: res.txs, statements: res.statements, confirms: res.confirms, settings: { hanaTarget: res.hanaTarget } });
              showToast('백업을 복원했어요');
            }
          }
        ]
      });
    };
    reader.onerror = function () { showToast('파일을 읽지 못했어요'); };
    reader.readAsText(file);
  }
  function addPasteRows() {
    var ta = document.getElementById('pasteInput'); var text = ta ? ta.value : '';
    if (!text.trim()) { showToast('붙여넣을 내용이 없어요'); if (ta) ta.focus(); return; }
    var accEl = document.getElementById('pasteAccount'); var accId = accEl ? accEl.value : '';
    if (!C.findAccount(state.accounts, accId)) accId = state.accounts[0] ? state.accounts[0].id : 'fixed';
    var mkEl = document.getElementById('pasteMonth');
    var mk = C.normalizeMonthKey(mkEl ? mkEl.value : '', { year: new Date().getFullYear() });
    if (!mk) mk = monthKeyNow();
    var parsed = C.parseTransactionsText(text, { year: parseInt(mk.slice(0, 4), 10), defaultCls: 'living' });
    if (!parsed.rows.length) { showToast('날짜와 금액이 있는 줄을 찾지 못했어요'); return; }
    var now = Date.now(), txs = [];
    parsed.rows.forEach(function (r, i) {
      var t = C.sanitizeTx({
        id: C.genId('t'), date: r.date, accountId: accId, merchant: r.merchant, amount: r.amount,
        cls: r.cls, isCancel: !!r.isCancel, isTransfer: !!r.isTransfer, who: 'my', note: r.note || '',
        createdAt: now + i, updatedAt: now + i
      });
      if (t) txs.push(t);
    });
    if (!txs.length) { showToast('추가할 줄이 없어요'); return; }
    var parts = mk.split('-'); state.y = parseInt(parts[0], 10); state.m = parseInt(parts[1], 10) - 1;
    store.addMany(txs);
    showToast(txs.length + '줄을 추가했어요');
    renderAll();
  }

  // ═══════════════ 9. 설정 탭 ═══════════════
  function geminiKey() { return String(lsGet(LS.geminiKey) || lsGet('geminiApiKey') || '').trim(); }
  function cleanModelName(v) {
    var m = String(v || '').trim().replace(/^models\//i, '');
    return m.replace(/\s+/g, '');
  }
  function geminiModel() {
    var raw = lsGet(LS.geminiModel);
    var m = cleanModelName(raw);
    if (!m) return DEFAULT_GEMINI_MODEL;
    // 예전 기본값이 저장돼 있으면 설정을 손대지 않아도 새 기본 모델로 자동 교체
    if (m === LEGACY_DEFAULT_GEMINI_MODEL) {
      lsSet(LS.geminiModel, DEFAULT_GEMINI_MODEL);
      return DEFAULT_GEMINI_MODEL;
    }
    if (m !== String(raw || '').trim()) lsSet(LS.geminiModel, m);
    return m;
  }
  // v18: Firebase 모드로 바뀐 뒤 이 기기의 localStorage에만 남아 있는 예전(로컬) 내역 구제 안내
  //  · Firestore 장부가 비어 있고(state.txs 0) 예전 로컬 내역이 있을 때만 보입니다.
  function loadLegacyLocal() {
    var txs = loadLocalTxs();
    if (!txs.length) return null;
    return {
      txs: txs, accounts: loadLocalAccounts(), statements: loadLocalStatements(),
      confirms: loadLocalConfirms(), settings: loadLocalSettings()
    };
  }
  function localRescueHtml() {
    if (!IS_FIREBASE || state.txs.length > 0) return '';
    var legacy = loadLegacyLocal();
    if (!legacy) return '';
    return '<div class="sync-guide">' +
      '이 기기에 예전(로컬 저장) 내역 <b>' + legacy.txs.length + '건</b>이 남아 있어요. ' +
      'Firestore 장부가 비어 있을 때 한 번 올리면 두 기기에 함께 나타나요.' +
      '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn soft sm" data-action="migrate-local">예전 내역 ' + legacy.txs.length + '건 Firestore로 올리기</button></div>' +
      '</div>';
  }
  function syncLine() {
    if (!IS_FIREBASE) return { cls: 'local', text: '로컬 저장 모드 · 이 기기에만 저장돼요' };
    var st = state.sync.status;
    if (st === 'connected') return { cls: 'connected', text: '실시간 동기화 연결됨 · ' + state.sync.projectId };
    if (st === 'need-setup') return { cls: 'connecting', text: '실시간 동기화 대기 · Firestore 설정을 마치면 켜져요' };
    if (st === 'offline') return { cls: 'error', text: '실시간 동기화 오프라인 · 인터넷 연결을 확인해 주세요' };
    if (st === 'slow') return { cls: 'connecting', text: '실시간 동기화 연결 지연 · Firestore 설정을 확인해 주세요' };
    if (st === 'error') return { cls: 'error', text: '실시간 동기화 오류 · ' + (state.sync.error || '잠시 후 다시 열어 주세요') };
    return { cls: 'connecting', text: '실시간 동기화 연결 중… ' + state.sync.projectId };
  }
  // v18: 설정 → 공유·백업 카드 안의 가정 ID + Firestore 안내(규칙 게시 전 등)
  function firebaseGuideHtml() {
    if (!IS_FIREBASE) return '';
    var st = state.sync.status;
    var hid = state.householdId || '';
    var html = '';
    if (hid) {
      html += '<div class="sync-hid">' +
        '<span class="sync-hid-label">가정 ID</span>' +
        '<code class="sync-hid-code" id="householdIdText">' + esc(hid) + '</code>' +
        '<button type="button" class="btn soft sm" data-action="copy-hid">복사</button></div>' +
        '<div class="fold-hint">두 기기의 가정 ID가 같아야 같은 장부로 실시간 동기화돼요. (같은 가족 비밀번호 = 같은 가정 ID)</div>';
    }
    if (st === 'need-setup' || st === 'slow' || st === 'offline' || st === 'error') {
      var msg;
      if (st === 'offline') {
        msg = '인터넷에 연결되면 자동으로 다시 연결돼요.';
      } else {
        msg = 'Firebase 콘솔(console.firebase.google.com) → 프로젝트 <b>' + esc(state.sync.projectId) + '</b>에서 아래 두 가지를 확인해 주세요.' +
          '<ol>' +
          '<li><b>Firestore Database</b>가 만들어져 있는지 — 없으면 <b>데이터베이스 만들기 → 프로덕션 모드</b></li>' +
          '<li><b>Firestore Database → 규칙</b> 탭에 <b>FIRESTORE_RULES.txt</b>의 규칙을 그대로 붙여넣고 <b>게시</b></li>' +
          '</ol>' +
          '두 가지를 마치면 앱을 다시 열었을 때 <b>실시간 동기화</b>가 켜져요.' +
          (st === 'error' && state.sync.error ? '<div class="fold-warn">' + esc(state.sync.error) + '</div>' : '');
      }
      html += '<div class="sync-guide">' + msg + '</div>';
    }
    return html;
  }
  function settingsHtml() {
    var keyStored = !!geminiKey();
    var syn = syncLine();
    var html = '<div class="tab-head"><h2 class="tab-title">설정</h2></div>';

    // 1) Gemini API 키
    html += '<section class="card" id="cardKey">' +
      '<div class="card-title"><span>Gemini API 키</span>' +
        (keyStored ? '<span class="status-pill on" id="keyStatus">✓ 연결됨 (자동 인식 중)</span>' : '<span class="status-pill off" id="keyStatus">미설정</span>') +
      '</div>';
    if (keyStored) {
      html += '<input id="geminiKeyInput" class="input alone" type="password" autocomplete="off" spellcheck="false" placeholder="새 키로 바꾸려면 붙여넣기" aria-label="새 Gemini API 키">' +
        '<div class="btn-row"><button type="button" class="btn soft sm" id="btnSaveKey" data-action="save-key">키 변경</button>' +
        '<button type="button" class="btn ghost sm" id="btnDeleteKey" data-action="delete-key">삭제</button></div>';
    } else {
      html += '<div class="key-row"><input id="geminiKeyInput" class="input" type="password" autocomplete="off" spellcheck="false" placeholder="AIza… 키 붙여넣기" aria-label="Gemini API 키">' +
        '<button type="button" class="btn primary sm" id="btnSaveKey" data-action="save-key">저장</button></div>';
    }
    html += '<details class="fold" data-fold="key"' + (state.openFold.key ? ' open' : '') + '><summary>모델 · 보안 · 무료 키 발급</summary><div class="fold-body">' +
        '<div class="inline-row"><label for="geminiModelInput">모델</label><input id="geminiModelInput" class="input" type="text" list="geminiModelList" value="' + esc(geminiModel()) + '" placeholder="gemini-3.5-flash-lite" spellcheck="false" aria-label="Gemini 모델"><button type="button" class="btn soft sm" data-action="save-model">저장</button></div>' +
        '<datalist id="geminiModelList"><option value="gemini-3.5-flash-lite"></option><option value="gemini-3.8-flash"></option><option value="gemini-3.6-flash"></option></datalist>' +
        '<div class="fold-hint">키는 <b>이 기기 브라우저에만</b> 저장돼요. 코드·GitHub·JSON 백업에는 절대 들어가지 않고, 언제든 위에서 삭제할 수 있어요.</div>' +
        '<div class="fold-warn">⚠ 카드번호·주민번호·계좌번호 전체가 보이는 화면은 올리지 마세요. <b>상호·금액만 보이게 가린 내역 화면</b>만 올려 주세요.</div>' +
        '<ol><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> 접속 (구글 로그인)</li>' +
        '<li><b>Create API key</b> → 키 복사</li>' +
        '<li>위 칸에 붙여넣고 저장 → 홈에서 <b>+ 명세서 올리기</b></li></ol>' +
      '</div></details>' +
      '</section>';

    // 2) 계좌·카드 & 하나은행 실적
    var hanaTxt = state.settings.hanaTarget > 0 ? '하나은행 실적 목표 ' + C.fmtWon(state.settings.hanaTarget) : '하나은행 실적 목표 없음';
    html += '<section class="card" id="cardAcct">' +
      '<div class="card-title"><span>계좌·카드 & 하나은행 실적</span><span class="card-tag">' + state.accounts.length + '개</span></div>' +
      '<div class="card-desc">' + esc(hanaTxt) + '</div>' +
      '<details class="fold" data-fold="acct"' + (state.openFold.acct ? ' open' : '') + '><summary>계좌·카드 관리 · 하나은행 실적 목표</summary><div class="fold-body">' +
        state.accounts.map(function (a) {
          return '<div class="acct-item">' + brandLogoHtml(a.name, a.color) +
            '<input class="input" type="text" data-acct-name="' + esc(a.id) + '" value="' + esc(a.name) + '" maxlength="24" aria-label="' + esc(a.name) + ' 이름">' +
            '<button type="button" class="rm" data-action="del-account" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 삭제">✕</button></div>';
        }).join('') +
        '<div class="acct-item"><input id="newAcctName" class="input" type="text" maxlength="24" placeholder="새 카드·계좌 이름 (예: 토스뱅크)" aria-label="새 카드·계좌 이름"><button type="button" class="btn soft sm" data-action="add-account">추가</button></div>' +
        '<div class="inline-row"><label for="hanaTargetInput">하나은행 목표액</label><input id="hanaTargetInput" class="input" type="text" inputmode="numeric" value="' + (state.settings.hanaTarget > 0 ? C.fmtNum(state.settings.hanaTarget) : '') + '" placeholder="예: 2,000,000" aria-label="하나은행 실적 목표액"><button type="button" class="btn soft sm" data-action="save-hana">저장</button></div>' +
        '<div class="fold-hint">0원으로 저장하면 홈의 하나은행 게이지를 숨겨요.</div>' +
      '</div></details>' +
      '</section>';

    // 3) 공유·백업
    var accOpts = state.accounts.map(function (a) {
      return '<option value="' + esc(a.id) + '">' + esc(a.name) + '</option>';
    }).join('');
    html += '<section class="card" id="cardBackup">' +
      '<div class="card-title"><span>공유·백업</span></div>' +
      '<div class="sync-line"><span class="sync-dot ' + syn.cls + '"></span><span>' + esc(syn.text) + '</span></div>' +
      firebaseGuideHtml() +
      localRescueHtml() +
      '<div class="btn-row">' +
        '<button type="button" class="btn soft sm" data-action="backup-json">JSON 백업</button>' +
        '<button type="button" class="btn soft sm" data-action="restore-json">JSON 복원</button>' +
      '</div>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn soft sm" data-action="export-csv">CSV 내보내기</button>' +
        '<button type="button" class="btn soft sm" data-action="load-sample">샘플 불러오기</button>' +
      '</div>' +
      '<input type="file" id="restoreFile" accept="application/json,.json" class="sr-only">' +
      '<button type="button" class="btn danger-ghost sm block" style="margin-top:8px" data-action="reset-all">전체 초기화</button>' +
      '<details class="fold" data-fold="backup"' + (state.openFold.backup ? ' open' : '') + '><summary>고급: CSV·텍스트 붙여넣기로 줄 추가</summary><div class="fold-body">' +
        '<div class="inline-row"><label for="pasteAccount">카드·계좌</label><select id="pasteAccount" class="input">' + accOpts + '</select></div>' +
        '<div class="inline-row"><label for="pasteMonth">귀속 월</label><input id="pasteMonth" class="input" type="text" inputmode="numeric" value="' + esc(monthKeyNow()) + '" placeholder="2026-12"></div>' +
        '<textarea id="pasteInput" class="paste-area" placeholder="12.24 가온마트 28,000&#10;12.25 새봄카페 8,600"></textarea>' +
        '<div class="btn-row"><button type="button" class="btn primary sm" data-action="add-paste">줄 추가</button></div>' +
        '<div class="fold-hint">Gemini 없이도 명세서에서 복사한 텍스트를 줄 단위로 넣을 수 있어요. 금액은 기준 총액 대조 없이 추가됩니다.</div>' +
      '</div></details>' +
      '</section>' +
      '<div class="fold-hint" style="text-align:center;margin-top:16px">' + esc(APP_TITLE) + ' v' + APP_VERSION + ' · 저장된 내역 ' + state.txs.length + '건</div>';
    return html;
  }

  // ═══════════════ 10. 명세서 업로드 → Gemini 자동 인식 ═══════════════
  function attachmentKind(mime, name) {
    if (mime === 'application/pdf' || /\.pdf$/i.test(String(name || ''))) return 'pdf';
    if (mime && String(mime).indexOf('image/') === 0) return 'image';
    return '';
  }
  function readFileDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = String(reader.result || '');
        if ((file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '')) && dataUrl.indexOf('data:application/pdf') !== 0) {
          var comma = dataUrl.indexOf(',');
          if (comma > 0) dataUrl = 'data:application/pdf;base64,' + dataUrl.slice(comma + 1);
        }
        resolve(dataUrl);
      };
      reader.onerror = function () { reject(new Error((file.name || '파일') + '을 읽지 못했어요')); };
      reader.readAsDataURL(file);
    });
  }
  function buildGeminiPrompt(fileNames) {
    var today = C.todayYMD(new Date());
    return '첨부한 것은 카드·은행 명세서(청구서/이용내역) 캡처 이미지 또는 PDF입니다. ' +
      '파일명 힌트: ' + JSON.stringify(fileNames || []) + '. 오늘 날짜: ' + today + '. ' +
      '파일이 여러 개면 모두 합쳐 하나의 명세서일 수 있으니 모든 파일·페이지의 거래를 빠짐없이 읽어 아래 JSON 하나만 답하세요. 다른 설명은 쓰지 마세요.\n' +
      '{"issuer":"현대카드","statementMonth":"2026-12","statementTotal":0,"transactions":[{"date":"YYYY-MM-DD","merchant":"상호","amount":0,"isCancel":false,"isTransfer":false,"category":"생활","note":""}]}\n' +
      '규칙:\n' +
      '1) issuer: 명세서를 낸 카드사·은행 이름. 문서 제목·로고·본문에서 찾고, 문서에 없으면 파일명을 근거로 판단해 짧은 한국어 이름으로 (예: "현대카드", "삼성카드", "국민카드", "신한카드", "하나은행", "케이뱅크", "토스뱅크").\n' +
      '2) statementMonth: 청구월 또는 이용월을 "YYYY-MM"으로. 예: "2026년 12월 이용분", "12월 청구" → "2026-12". 연도가 없으면 파일명·오늘 날짜를 참고해 추정.\n' +
      '3) statementTotal: 첨부된 명세서/요약 화면에 "청구금액", "결제예정금액", "명세서 총액", "출금 합계" 등으로 명확히 인쇄된 숫자가 있을 때만 그 숫자를 넣으세요. 쉼표·원 없이.\n' +
      '   - 화면에 합계/청구 총액 숫자가 명시되어 있지 않거나 거래 줄만 있는 은행 통장 캡처라면 statementTotal은 반드시 0(또는 빈 값)으로 두고, 절대로 줄 금액을 어림짐작하거나 더해서 만들어 넣지 마세요.\n' +
      '   - 현재 잔액("잔액 12,859원" 등)은 statementTotal이 아닙니다.\n' +
      '4) transactions: 모든 거래 {date, merchant, amount, isCancel, isTransfer, category, note}.\n' +
      '   - amount는 절대값 숫자(쉼표·원 없이). 카드 명세서의 마이너스/취소/환불 줄은 isCancel=true. (은행 입출금 통장의 출금 − 표시는 취소가 아니라 지출이므로 isCancel=false)\n' +
      '   - 내 계좌 간 이체, 적금 이동, 카드대금 출금 줄은 isTransfer=true.\n' +
      '   - category는 "생활" | "특별제외" | "사업" | "이체·취소" 중 하나 (현서중기 사업비는 "사업").\n' +
      '   - 날짜에 연도가 없으면 MM-DD 형식도 가능.\n' +
      '   - 페이지 머리글·합계·소계·안내문은 거래가 아니므로 넣지 마세요. 페이지가 겹쳐 같은 거래가 반복되면 한 번만 넣으세요.\n' +
      '5) 빠짐없이 추출: 첨부된 명세서/PDF의 모든 페이지에 적힌 거래 줄을 날짜와 상관없이 1줄도 빠짐없이 전부 추출하세요. 뒷페이지·하단의 거래도 빠뜨리지 마세요.\n' +
      '6) 과거 날짜 거래도 포함: 특히 명세서 귀속 월과 다른 과거 날짜의 거래(예: 전월 말일 결제, 무이자/유이자 할부 회차 2/6, 2/3, 9/24 등)도 이번 명세서 청구액(statementTotal)에 포함되므로 절대 제외하지 마세요. 날짜가 statementMonth와 다른 달이어도 transactions에서 빼지 말고 명세서에 적힌 날짜 그대로 넣으세요.\n' +
      '7) 할부 금액: 할부 항목의 amount는 원금 총액("이용 금액 695,400원" 등)이 아니라 오른쪽에 크게 표시된 "이번 달 청구액"(예: 115,000)만 사용하세요.\n' +
      '8) 합계 검증: statementTotal이 0이 아닐 때만, 합계(statementTotal)가 모든 transactions[].amount의 합과 일치하는지 추출 후 스스로 한 번 검증하세요. 합이 맞지 않으면 빠진 줄이 없는지 모든 페이지를 다시 확인해 보정하세요. statementTotal이 0이면 이 검증을 건너뛰고 거래 줄만 정확히 읽으세요.\n' +
      '9) 보조 숫자 제외: 반대로 상단의 "결제 후 잔액", "적립 예정 포인트", "이용 금액"(할부 총액) 같은 보조 숫자는 거래 금액으로 중복 추출하지 마세요.\n' +
      '10) 은행 입출금 통장 내역: 입금(+ 표시, 급여·입금·이체 받은 돈)은 지출이 아니므로 추출하지 말고 출금(− 표시)만 추출하세요.';
  }
  function geminiSchema() {
    return {
      type: 'OBJECT',
      properties: {
        issuer: { type: 'STRING' },
        statementMonth: { type: 'STRING' },
        statementTotal: { type: 'NUMBER' },
        transactions: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              date: { type: 'STRING' }, merchant: { type: 'STRING' }, amount: { type: 'NUMBER' },
              isCancel: { type: 'BOOLEAN' }, isTransfer: { type: 'BOOLEAN' },
              category: { type: 'STRING' }, note: { type: 'STRING' }
            },
            required: ['date', 'merchant', 'amount']
          }
        }
      },
      required: ['issuer', 'statementMonth', 'statementTotal', 'transactions']
    };
  }
  function geminiHttpMsg(status, bodyText) {
    var hint = '';
    if (/API key not valid|API_KEY_INVALID/i.test(bodyText || '')) hint = 'API 키가 올바르지 않아요.';
    else if (status === 429) hint = '무료 사용량을 잠시 넘었어요. 잠시 뒤 다시 시도해 주세요.';
    else if (status === 403) hint = 'API 키 권한을 확인해 주세요.';
    else if (status === 404) hint = '지금은 쓸 수 없는 모델이에요.';
    return (hint ? hint + ' ' : '') + '(HTTP ' + status + ')';
  }
  function geminiErrorDetail(err) {
    if (!err) return '';
    var body = String(err.body || '');
    var msg = '';
    try {
      var j = JSON.parse(body);
      msg = (j && j.error && j.error.message) || (j && j.message) || '';
    } catch (e) { msg = body; }
    msg = String(msg || '').replace(/\s+/g, ' ').trim();
    if (msg.length > 180) msg = msg.slice(0, 180) + '…';
    var parts = [];
    if (err.status) parts.push('status: ' + err.status);
    if (msg) parts.push('message: ' + msg);
    return parts.join(', ');
  }
  // 모델이 사라졌거나(deprecated) 없는 모델일 때만 폴백 대상으로 본다.
  function isGeminiModelMissing(err) {
    if (!err) return false;
    if (err.status === 404) return true;
    var text = String(err.body || '') + ' ' + String(err.message || '');
    return /model[\s\S]{0,160}(not found|deprecated|not supported|no longer|is not available|discontinued)/i.test(text) || /deprecated/i.test(text);
  }
  function callGeminiOne(key, model, atts, names) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) +
      ':generateContent?key=' + encodeURIComponent(key);
    var parts = [{ text: buildGeminiPrompt(names) }];
    atts.forEach(function (a) {
      var m = /^data:([^;]+);base64,(.*)$/.exec(a.dataUrl || '');
      if (!m) return;
      parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
    });
    function req(withSchema) {
      // temperature 등 구버전 파라미터 없이 responseMimeType만 최소로 유지
      var body = {
        contents: [{ parts: parts }],
        generationConfig: { responseMimeType: 'application/json' }
      };
      if (withSchema) body.generationConfig.responseSchema = geminiSchema();
      return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (res) {
          if (!res.ok) {
            return res.text().then(function (t) {
              var err = new Error(geminiHttpMsg(res.status, t));
              err.status = res.status; err.body = t || '';
              throw err;
            });
          }
          return res.json();
        });
    }
    return req(true).catch(function (err) {
      if (err && err.status === 400 && /schema|response/i.test((err.message || '') + ' ' + (err.body || ''))) return req(false);
      throw err;
    }).then(function (data) {
      var text = '';
      try { text = data.candidates[0].content.parts[0].text || ''; } catch (e) { text = ''; }
      if (!text) {
        try {
          var ps = data.candidates[0].content.parts || [];
          ps.forEach(function (p) { if (p && typeof p.text === 'string') text += p.text; });
        } catch (e2) {}
      }
      if (!text) throw new Error('응답이 비어 있어요');
      return text;
    });
  }
  // 선택한 모델이 404/deprecated면 아직 안 써 본 대체 모델로 순차 재시도
  function callGemini(key, model, atts, names) {
    var order = [];
    function add(m) {
      m = cleanModelName(m);
      if (m && order.indexOf(m) < 0) order.push(m);
    }
    add(model);
    GEMINI_FALLBACK_MODELS.forEach(add);
    var tried = [];
    function next(idx) {
      if (idx >= order.length) {
        return Promise.reject(new Error('사용할 수 있는 Gemini 모델이 없어요.'));
      }
      var m = order[idx];
      tried.push(m);
      return callGeminiOne(key, m, atts, names).then(function (text) {
        return { text: text, model: m, tried: tried.slice() };
      }).catch(function (err) {
        if (isGeminiModelMissing(err)) {
          if (idx + 1 < order.length) return next(idx + 1);
          var detail = geminiErrorDetail(err);
          var e = new Error('사용할 수 있는 Gemini 모델을 찾지 못했어요.' + (detail ? ' (' + detail + ')' : ''));
          e.status = err.status; e.body = err.body; e.tried = tried.slice();
          throw e;
        }
        throw err;
      });
    }
    return next(0);
  }

  function showSheet(obj) {
    state.sheetSeq++;
    obj.seq = state.sheetSeq;
    state.sheet = obj;
    renderSheet();
    return obj.seq;
  }
  function closeSheet() {
    state.sheetSeq++;
    state.sheet = null;
    renderSheet();
  }
  function onUploadFiles(ev) {
    var input = ev.target;
    var files = Array.prototype.slice.call(input.files || []);
    try { input.value = ''; } catch (e) {}
    if (!files.length) return;
    handleUpload(files);
  }
  function updateLoadingLabel(seq, label) {
    if (state.sheetSeq !== seq || !state.sheet || state.sheet.kind !== 'ai' || state.sheet.phase !== 'loading') return;
    state.sheet.label = label;
    var el = document.querySelector('.loading-title');
    if (el) el.textContent = label;
  }
  // v6 보조 안전장치: 기본 모델(3.5-flash-lite)이 낸 결과의 합계 차이가 0이 아니면
  // gemini-3.8-flash로 1회 더 읽어 차이(|diff|)가 더 작은(0원 포함) 결과를 채택한다.
  var ACCURACY_RETRY_MODEL = 'gemini-3.8-flash';
  function parseAiText(text, names) {
    return C.normalizeAiV4(text, { filename: names.join(' '), year: new Date().getFullYear(), defaultMonth: curMonthKey() });
  }
  function aiDiffAbs(parsed) {
    var chk = C.captureCheck((parsed && parsed.rows) || [], parsed ? parsed.statementTotal : 0);
    return { hasTotal: !!chk.hasTotal, diff: chk.diff, abs: Math.abs(chk.diff) };
  }
  function pickMoreAccurateAi(primary, primaryDiff, retry) {
    if (!retry || !retry.ok || !retry.rows || !retry.rows.length) return primary;
    var b = aiDiffAbs(retry);
    if (!b.hasTotal) return primary;
    return (b.abs < primaryDiff.abs) ? retry : primary;
  }
  function handleUpload(files) {
    var names = [], accepted = [], notes = [], total = 0;
    files.forEach(function (file, fi) {
      var name = file.name || ('파일 ' + (fi + 1));
      var kind = attachmentKind(file.type, name);
      if (!kind) { notes.push(name + ' — 이미지·PDF만 올릴 수 있어요'); return; }
      if (file.size > MAX_FILE_BYTES) { notes.push(name + ' — ' + fmtBytes(MAX_FILE_BYTES) + ' 이하 파일만 올릴 수 있어요'); return; }
      if (accepted.length >= MAX_FILES) { notes.push('최대 ' + MAX_FILES + '개까지 올릴 수 있어요'); return; }
      if (total + file.size > MAX_TOTAL_BYTES) { notes.push(name + ' — 한 번에 ' + fmtBytes(MAX_TOTAL_BYTES) + '까지 올릴 수 있어요'); return; }
      total += file.size;
      accepted.push({ file: file, name: name, kind: kind, mime: file.type || (kind === 'pdf' ? 'application/pdf' : 'image/jpeg') });
      names.push(name);
    });
    if (!accepted.length) { showToast(notes[0] || '올릴 수 없는 파일이에요'); return; }
    if (notes.length) showToast(notes.length + '개는 빼고 올려요');
    if (!geminiKey()) { showSheet({ kind: 'ai', phase: 'needkey' }); return; }
    var guess = C.guessIssuer(names.join(' '));
    var mySeq = showSheet({ kind: 'ai', phase: 'loading', label: (guess ? guess + ' ' : '') + '명세서 읽는 중…', filenames: names });
    var jobs = accepted.map(function (it) {
      return readFileDataUrl(it.file).then(function (dataUrl) {
        return { name: it.name, kind: it.kind, mime: it.mime, dataUrl: dataUrl };
      });
    });
    Promise.all(jobs).then(function (atts) {
      var key = geminiKey();
      return callGemini(key, geminiModel(), atts, names).then(function (res) {
        if (state.sheetSeq !== mySeq) return null;
        var parsed = parseAiText(res.text, names);
        if (!parsed.ok) throw new Error(parsed.error || '응답을 읽지 못했어요');
        var usedModel = cleanModelName(res.model);
        var triedModels = Array.isArray(res.tried) ? res.tried : [usedModel];
        var firstDiff = aiDiffAbs(parsed);
        // statementTotal > 0이고 추출 합계와 차이가 0이 아닐 때만:
        // 이번 모델이 gemini-3.5-flash-lite였고 아직 gemini-3.8-flash를 안 써 봤다면 1회 더 정확히 읽어 비교
        if (!firstDiff.hasTotal || firstDiff.diff === 0) return parsed;
        if (usedModel !== DEFAULT_GEMINI_MODEL) return parsed;
        if (triedModels.indexOf(ACCURACY_RETRY_MODEL) >= 0) return parsed;
        updateLoadingLabel(mySeq, (guess ? guess + ' ' : '') + '금액이 안 맞아 한 번 더 읽는 중…');
        return callGeminiOne(key, ACCURACY_RETRY_MODEL, atts, names).then(function (text2) {
          if (state.sheetSeq !== mySeq) return null;
          var p2 = null;
          try { p2 = parseAiText(text2, names); } catch (e) { p2 = null; }
          return pickMoreAccurateAi(parsed, firstDiff, p2);
        }).catch(function () { return parsed; });
      });
    }).then(function (parsed) {
      if (!parsed || state.sheetSeq !== mySeq) return;
      var acc = C.matchAccount(state.accounts, parsed.issuer);
      showSheet({
        kind: 'ai', phase: 'result', filenames: names,
        issuer: parsed.issuer || (acc ? acc.name : '명세서'),
        month: parsed.statementMonth || curMonthKey(),
        total: parsed.statementTotal || 0,
        rows: parsed.rows || [],
        skipped: parsed.skipped || 0,
        editMeta: false
      });
    }).catch(function (err) {
      if (state.sheetSeq !== mySeq) return;
      showSheet({ kind: 'ai', phase: 'error', error: String((err && err.message) ? err.message : err), filenames: names });
    });
  }

  function aiCycleRow(idx) {
    var sh = state.sheet;
    if (!sh || sh.kind !== 'ai' || sh.phase !== 'result') return;
    var r = sh.rows[idx]; if (!r) return;
    if (r.isCancel || r.isTransfer) return;
    r.cls = (r.cls === 'transfer') ? 'living' : C.nextClass(r.cls);
    renderSheet({ keepScroll: true });
  }
  function aiApplyMeta() {
    var sh = state.sheet;
    if (!sh || sh.kind !== 'ai' || sh.phase !== 'result') return;
    var issuerEl = document.getElementById('aiIssuer');
    var monthEl = document.getElementById('aiMonth');
    var totalEl = document.getElementById('aiTotal');
    var issuer = C.normalizeIssuerText(issuerEl ? issuerEl.value : '');
    var month = C.normalizeMonthKey(monthEl ? monthEl.value : '');
    if (!issuer) issuer = sh.issuer || '명세서';
    if (!month) { showToast('귀속 월을 2026-12 형식으로 넣어 주세요'); if (monthEl) shakeEl(monthEl); return; }
    var totalVal = totalEl ? String(totalEl.value || '').trim() : '';
    var total = totalVal ? C.parseAmountText(totalVal) : sh.total;
    sh.issuer = issuer; sh.month = month; sh.total = total; sh.editMeta = false;
    renderSheet({ keepScroll: true });
    showToast('수정했어요');
  }
  function commitAiSheet(exception) {
    var sh = state.sheet;
    if (!sh || sh.kind !== 'ai' || sh.phase !== 'result') return;
    var chk = C.captureCheck(sh.rows, sh.total);
    // v10: 기준 총액이 없는(은행 통장 캡처 등) 명세서는 총액 검증 없이 바로 담는다.
    //        총액이 있는데 차이가 날 때만 0원 검증(또는 예외 확인)을 요구한다.
    if (chk.status === 'diff' && !exception) { showToast('오차 0원을 맞춰 주세요'); return; }
    if (!sh.rows.length) { showToast('담을 거래가 없어요'); return; }
    if (!C.isValidMonthKey(sh.month)) { showToast('귀속 월을 확인해 주세요'); return; }
    var now = Date.now();
    var issuer = C.normalizeIssuerText(sh.issuer) || '명세서';
    var acc = C.matchAccount(state.accounts, issuer);
    if (!acc) {
      var accounts = state.accounts.slice();
      acc = C.sanitizeAccount({
        id: C.suggestAccountId(issuer, accounts),
        name: issuer,
        kind: C.accountKindForIssuer(issuer),
        color: C.ACCOUNT_COLORS[accounts.length % C.ACCOUNT_COLORS.length]
      });
      if (!acc) acc = { id: 'acc' + Date.now().toString(36), name: issuer, kind: 'etc', color: '#94a3b8' };
      accounts.push(acc);
      store.setAccounts(accounts);
    }
    var txs = [];
    sh.rows.forEach(function (r, i) {
      var t = C.sanitizeTx({
        id: C.genId('t'), date: r.date, billingMonth: sh.month, accountId: acc.id, merchant: r.merchant, amount: r.amount,
        cls: r.cls, isCancel: !!r.isCancel, isTransfer: !!r.isTransfer, who: 'my', note: r.note || '',
        category: r.category || '',
        createdAt: now + i, updatedAt: now + i
      });
      if (t) txs.push(t);
    });
    // 이미 담아 둔 같은 거래(예: v6에서 담은 43건)는 새로 넣지 않고 귀속 월만 채워 넣습니다.
    var plan = C.planStatementCommit(state.txs, txs, acc.id, sh.month);
    var parts = sh.month.split('-');
    var mon = parseInt(parts[1], 10);
    state.y = parseInt(parts[0], 10); state.m = mon - 1;
    state.tab = 'home';
    state.ledger = { q: '', accountId: 'all' };
    state.sheetSeq++;
    state.sheet = null;
    store.addMany(plan.add, { month: sh.month, accountId: acc.id, total: sh.total, updatedAt: now, sample: false }, plan.updates);
    renderAll();
    renderSheet();
    if (plan.add.length) {
      var dupCount = plan.updates.length + plan.unchanged;
      showToast(acc.name + ' ' + plan.add.length + '건을 ' + mon + '월 결산에 담았어요' + (dupCount ? ' · 중복 ' + dupCount + '건 정리' : ''));
    } else if (plan.updates.length) {
      showToast(acc.name + ' 기존 ' + plan.updates.length + '건을 ' + mon + '월 결산으로 옮겼어요');
    } else {
      showToast('이미 ' + mon + '월 결산에 담긴 ' + acc.name + ' ' + plan.unchanged + '건이에요');
    }
  }
  function aiCheckHtml(chk, count) {
    if (chk.status === 'ok') return '<div class="rs-check ok">✓ 오차 0원 일치</div>';
    if (chk.status === 'diff') {
      return '<div class="rs-check diff">차이 ' + esc(C.fmtSignedWon(chk.diff)) + '</div>' +
        '<button type="button" class="fix-btn" data-action="ai-toggle-meta">금액 수정</button>';
    }
    // v10: 명세서에 기준 총액이 인쇄되어 있지 않은 경우(은행 통장 캡처 등) — 빨간 차이 대신 중립 안내
    return '<div class="rs-check free">기준 총액 미표시 · ' + (count || 0) + '건 (읽은 합계 ' + esc(C.fmtWon(chk.sum)) + ')</div>' +
      '<button type="button" class="fix-btn soft" data-action="ai-toggle-meta">금액 수정</button>';
  }
  function aiSheetHtml(sh) {
    if (sh.phase === 'loading') {
      return '<div class="sheet" role="dialog" aria-modal="true" aria-label="명세서 읽는 중">' +
        '<div class="sheet-grab"></div>' +
        '<div class="loading-wrap"><div class="spinner" aria-hidden="true"></div>' +
        '<div class="loading-title">' + esc(sh.label || '명세서 읽는 중…') + '</div>' +
        '<div class="loading-sub">사진·PDF에서 거래와 합계를 자동으로 뽑고 있어요</div></div></div>';
    }
    if (sh.phase === 'needkey') {
      return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Gemini 키 안내">' +
        '<div class="sheet-grab"></div>' +
        '<div class="mini-wrap"><div class="mini-ico" aria-hidden="true">🔑</div>' +
        '<div class="mini-title">설정에서 Gemini 무료 키를<br>한 번만 넣어 주세요</div>' +
        '<div class="mini-sub">한 번 넣으면 다음부터는 명세서만 올리면 알아서 읽어요.</div>' +
        '<div class="mini-actions"><button type="button" class="btn primary block big" data-action="ai-open-settings">설정 열기</button>' +
        '<button type="button" class="link-btn" data-action="ai-close">닫기</button></div></div></div>';
    }
    if (sh.phase === 'error') {
      return '<div class="sheet" role="dialog" aria-modal="true" aria-label="인식 오류">' +
        '<div class="sheet-grab"></div>' +
        '<div class="mini-wrap"><div class="mini-ico" aria-hidden="true">⚠️</div>' +
        '<div class="mini-title">명세서를 읽지 못했어요</div>' +
        '<div class="mini-sub">' + esc(sh.error || '') + '</div>' +
        '<div class="mini-actions"><button type="button" class="btn primary block big" data-action="ai-close">다시 올리기</button>' +
        '<button type="button" class="link-btn" data-action="ai-open-settings">설정 열기</button></div></div></div>';
    }
    // 결과
    var rows = sh.rows || [];
    var chk = C.captureCheck(rows, sh.total);
    var metaHtml = sh.editMeta
      ? '<div class="meta-edit"><div class="mrow">' +
          '<div><label for="aiIssuer">카드사·은행</label><input id="aiIssuer" class="input" type="text" value="' + esc(sh.issuer) + '" placeholder="현대카드" maxlength="24"></div>' +
          '<div><label for="aiMonth">귀속 월</label><input id="aiMonth" class="input" type="text" inputmode="numeric" value="' + esc(sh.month) + '" placeholder="2026-12"></div>' +
          '<div class="mfull"><label for="aiTotal">기준 총액</label><input id="aiTotal" class="input" type="text" inputmode="numeric" value="' + (sh.total > 0 ? esc(C.fmtNum(sh.total)) : '') + '" placeholder="예: 2,068,440"></div>' +
        '</div><button type="button" class="btn primary sm" data-action="ai-apply-meta">적용</button></div>'
      : '';
    var listHtml;
    if (!rows.length) {
      listHtml = '<div class="empty">읽은 거래가 없어요.<br>금액·거래가 흐리면 다시 올려 주세요.</div>';
    } else {
      listHtml = rows.map(function (r, i) {
        var locked = !!(r.isCancel || r.isTransfer);
        var softT = !locked && r.cls === 'transfer';
        var cls = (locked || softT) ? 'transfer' : (r.cls === 'fixed' ? 'fixed' : (r.cls === 'special' ? 'special' : (r.cls === 'business' ? 'business' : 'living')));
        var chipLabel = r.isCancel ? '취소' : ((locked || softT) ? '이체' : ((C.CLASS_MAP[cls] && C.CLASS_MAP[cls].short) || '생활'));
        var md = r.date.slice(5, 7) + '.' + r.date.slice(8, 10);
        return '<div class="rs-row c-' + cls + '">' +
          '<button type="button" class="rs-row-main" data-action="ai-cycle-row" data-idx="' + i + '"' + (locked ? ' disabled' : '') +
          ' aria-label="' + esc(r.merchant + ' ' + chipLabel + ' — 눌러서 분류 바꾸기') + '">' +
          '<span class="rs-date">' + esc(md) + '</span>' +
          '<span class="rs-mer">' + esc(r.merchant) + '</span>' +
          '<span class="rs-amt' + (r.isCancel ? ' cancel' : '') + '">' + esc(C.fmtNum(r.amount)) + '</span>' +
          '<span class="rs-chip c-' + cls + '">' + chipLabel + '</span>' +
          '</button></div>';
      }).join('');
    }
    // v10: 기준 총액 미표시(no-total)여도 거래가 있으면 바로 담기 가능. 총액이 있고 차이가 날 때만 막는다.
    var canCommit = rows.length > 0 && (chk.ok || chk.status === 'no-total');
    var foot = '<div class="sheet-foot">' +
      '<button type="button" class="btn primary block big" id="btnAiCommit" data-action="ai-commit"' + (canCommit ? '' : ' disabled') + '>결산에 바로 담기</button>' +
      (chk.status === 'diff' ? '<button type="button" class="link-btn" data-action="ai-commit-exc">차이를 인정하고 담기</button>' : '') +
      '</div>';
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="명세서 인식 결과">' +
      '<div class="sheet-grab"></div>' +
      '<div class="sheet-scroll" id="sheetScroll">' +
        '<div class="sheet-head">' +
          '<button type="button" class="rs-title" data-action="ai-toggle-meta" aria-label="카드사·월·총액 수정">' + esc(sh.issuer) + ' · ' + esc(sh.month) + ' <span class="rs-pen">✎</span></button>' +
          '<button type="button" class="sheet-x" data-action="ai-close" aria-label="닫기">✕</button>' +
        '</div>' +
        metaHtml +
        '<div>' + aiCheckHtml(chk, rows.length) + '</div>' +
        '<div class="rs-stats">' +
          '<div class="rs-stat"><span>기준 총액</span><b>' + (sh.total > 0 ? C.fmtWon(sh.total) : '없음') + '</b></div>' +
          '<div class="rs-stat"><span>읽은 합계</span><b>' + C.fmtWon(chk.sum) + '</b></div>' +
          '<div class="rs-stat"><span>건수</span><b>' + rows.length + '건</b></div>' +
        '</div>' +
        '<div class="rs-hint"><span>뺄 항목만 톡톡 — 생활 → 고정 → 사업 → 제외</span><span>' + (sh.skipped ? '건너뜀 ' + sh.skipped + '줄' : '') + '</span></div>' +
        '<div class="rs-list">' + listHtml + '</div>' +
      '</div>' + foot + '</div>';
  }

  // ═══════════════ 11. 거래 편집 시트 ═══════════════
  function openTxSheet(id) {
    var t = findTx(id); if (!t) return;
    // v17: 카드·계좌 시트 안에서 열었으면 저장·삭제·닫기 후 그 시트로 자연스럽게 복귀
    // v23: 홈 요약 카드 상세 시트에서 열었을 때도 같은 방식으로 그 시트로 복귀
    var cur = state.sheet;
    var back = null;
    if (cur && cur.kind === 'acct') back = { kind: 'acct', accountId: cur.accountId, month: cur.month, view: cur.view || 'cat', open: Object.assign({}, cur.open || {}) };
    else if (cur && cur.kind === 'summary') back = { kind: 'summary', card: cur.card, month: cur.month, view: cur.view || 'all', open: Object.assign({}, cur.open || {}) };
    showSheet({
      kind: 'tx', id: t.id, back: back,
      draft: { date: t.date, merchant: t.merchant, amount: t.amount, cls: t.cls, accountId: t.accountId, who: t.who, note: t.note || '', category: C.normalizeCategory(t.category) || '' }
    });
  }
  // v17: 거래 수정 시트를 닫을 때 원래 카드·계좌 시트가 있으면 그쪽으로 복귀
  function leaveTxSheet(sh) {
    state.sheetSeq++;
    if (sh && sh.back) { state.sheet = sh.back; renderSheet(); }
    else { state.sheet = null; renderSheet(); }
  }
  function txSheetHtml(sh) {
    var d = sh.draft;
    var classes = [
      { id: 'living', label: '생활' }, { id: 'fixed', label: '고정' },
      { id: 'business', label: '사업' }, { id: 'special', label: '제외' },
      { id: 'transfer', label: '이체·취소' }
    ];
    var chips = classes.map(function (c) {
      return '<button type="button" class="chip c-' + c.id + (d.cls === c.id ? ' on' : '') + '" data-action="tx-set-cls" data-cls="' + c.id + '">' + c.label + '</button>';
    }).join('');
    var accOpts = state.accounts.map(function (a) {
      return '<option value="' + esc(a.id) + '"' + (a.id === d.accountId ? ' selected' : '') + '>' + esc(a.name) + '</option>';
    }).join('');
    var whoOpts = C.WHO_LIST.map(function (w) {
      return '<option value="' + esc(w.id) + '"' + (w.id === d.who ? ' selected' : '') + '>' + esc(w.label) + '</option>';
    }).join('');
    // v20: 카테고리 선택 — 수동 지정(없으면 자동 분류). '적금'을 고르면 생활이던 줄은 분류도 고정비로 바꿉니다.
    // v22: '관리비'를 골라도 마찬가지로 생활 → 고정비.
    // v24: '세금'은 개인(생활·고정)·사업(부가세·종소세) 모두 가능해서 분류를 강제로 바꾸지 않습니다.
    // v25: '대출이자'도 '적금'·'관리비'처럼 생활 → 고정비.
    var draftCat = C.normalizeCategory(d.category) || '';
    var autoCatId = C.inferCategory(d.merchant, d.note || '');
    var autoMeta = C.CATEGORY_MAP[autoCatId] || C.CATEGORY_MAP.etc;
    var catOpts = '<option value=""' + (!draftCat ? ' selected' : '') + '>자동 분류 (' + esc(autoMeta.icon + ' ' + autoMeta.name) + ')</option>' +
      C.CATEGORIES.map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (draftCat === c.id ? ' selected' : '') + '>' + esc(c.icon + ' ' + c.name) + '</option>';
      }).join('');
    return '<div class="sheet" role="dialog" aria-modal="true" aria-label="거래 수정">' +
      '<div class="sheet-grab"></div>' +
      '<div class="sheet-scroll"><div class="tx-edit">' +
        '<div class="sheet-head"><h3>거래 수정</h3><button type="button" class="sheet-x" data-action="tx-close" aria-label="닫기">✕</button></div>' +
        '<div class="efield"><label>분류 — 눌러서 바꾸기</label><div class="chips">' + chips + '</div></div>' +
        '<div class="efield"><label for="txCategory">카테고리</label><select id="txCategory" class="input">' + catOpts + '</select>' +
          '<div class="efield-hint">고르지 않으면 상호·메모로 자동 분류돼요. ‘적금’·‘관리비’·‘대출이자’를 고르면 분류도 고정비로 바뀌어요.</div></div>' +
        '<div class="efield"><label for="txMerchant">상호</label><input id="txMerchant" class="input" type="text" value="' + esc(d.merchant) + '" maxlength="60"></div>' +
        '<div class="efield e2">' +
          '<div><label for="txAmount">금액</label><input id="txAmount" class="input" type="text" inputmode="numeric" value="' + esc(C.fmtNum(d.amount)) + '"></div>' +
          '<div><label for="txDate">날짜</label><input id="txDate" class="input" type="date" value="' + esc(d.date) + '"></div>' +
        '</div>' +
        '<div class="efield e2">' +
          '<div><label for="txAccount">카드·계좌</label><select id="txAccount" class="input">' + accOpts + '</select></div>' +
          '<div><label for="txWho">올린 사람</label><select id="txWho" class="input">' + whoOpts + '</select></div>' +
        '</div>' +
        '<div class="efield"><label for="txNote">메모</label><input id="txNote" class="input" type="text" value="' + esc(d.note || '') + '" maxlength="80" placeholder="메모 (선택)"></div>' +
        '<div class="eactions"><button type="button" class="btn danger-ghost" data-action="tx-delete">삭제</button>' +
        '<button type="button" class="btn primary" data-action="tx-save">저장</button></div>' +
      '</div></div></div>';
  }
  function txSetCls(cls) {
    var sh = state.sheet; if (!sh || sh.kind !== 'tx') return;
    sh.draft.cls = cls;
    $$('#sheetRoot .chip').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cls') === cls); });
  }
  function saveTxSheet() {
    var sh = state.sheet; if (!sh || sh.kind !== 'tx') return;
    var dateEl = document.getElementById('txDate');
    var merEl = document.getElementById('txMerchant');
    var amtEl = document.getElementById('txAmount');
    var accEl = document.getElementById('txAccount');
    var whoEl = document.getElementById('txWho');
    var noteEl = document.getElementById('txNote');
    var date = dateEl ? dateEl.value : '';
    var merchant = merEl ? String(merEl.value || '').replace(/\s+/g, ' ').trim() : '';
    var amount = C.parseAmountText(amtEl ? amtEl.value : '');
    if (!C.isValidYMD(date)) { showToast('날짜를 확인해 주세요'); return; }
    if (!merchant) { showToast('상호를 넣어 주세요'); return; }
    if (!(amount > 0)) { showToast('금액을 확인해 주세요'); return; }
    var accId = (accEl && C.findAccount(state.accounts, accEl.value)) ? accEl.value : sh.draft.accountId;
    var who = (whoEl && C.WHO_MAP[whoEl.value]) ? whoEl.value : 'my';
    var note = noteEl ? String(noteEl.value || '').trim().slice(0, 80) : '';
    var catEl = document.getElementById('txCategory');
    var category = catEl ? (C.normalizeCategory(catEl.value) || '') : (C.normalizeCategory(sh.draft.category) || '');
    // v15: 편집 시트에서 이체 줄을 생활로 바꾸면 isTransfer 플래그도 함께 해제(그 반대도 동일)
    // v24: '세금'(tax)은 여기 넣지 않습니다 — 사용자가 고른 생활/고정/사업을 그대로 둡니다.
    // v25: '대출이자'(loan)는 적금·관리비와 같이 생활 → 고정비.
    var cls = sh.draft.cls;
    if ((category === 'savings' || category === 'maintenance' || category === 'loan') && cls === 'living') cls = 'fixed';
    var patch = {
      date: date, merchant: merchant, amount: amount, cls: cls, isTransfer: cls === 'transfer',
      accountId: accId, who: who, note: note, category: category, updatedAt: Date.now()
    };
    var id = sh.id;
    var back = sh.back || null;
    state.sheetSeq++;
    state.sheet = back;
    renderSheet();
    store.updateTx(id, patch);
    showToast('저장했어요');
  }

  function renderSheet(opts) {
    opts = opts || {};
    var root = document.getElementById('sheetRoot');
    if (!root) return;
    var prevScroll = 0;
    if (opts.keepScroll) { var sc = document.getElementById('sheetScroll'); if (sc) prevScroll = sc.scrollTop; }
    if (!state.sheet) {
      root.innerHTML = '';
      syncModalClass();
      return;
    }
    root.innerHTML = '<div class="backdrop" id="sheetBackdrop">' +
      (state.sheet.kind === 'tx' ? txSheetHtml(state.sheet)
        : (state.sheet.kind === 'acct' ? acctSheetHtml(state.sheet)
        : (state.sheet.kind === 'summary' ? summarySheetHtml(state.sheet)
        : (state.sheet.kind === 'rename' ? acctRenameSheetHtml(state.sheet) : aiSheetHtml(state.sheet))))) + '</div>';
    if (opts.keepScroll) { var sc2 = document.getElementById('sheetScroll'); if (sc2) sc2.scrollTop = prevScroll; }
    syncModalClass();
  }

  // ═══════════════ 12. 다이얼로그 ═══════════════
  function openDialog(opts) {
    state.dialog = opts;
    var buttons = opts.buttons || [{ label: '확인', style: 'primary' }];
    var btns = buttons.map(function (b, i) {
      return '<button type="button" class="btn ' + (b.style || 'soft') + '" data-dialog-idx="' + i + '">' + esc(b.label) + '</button>';
    }).join('');
    var root = document.getElementById('dialogRoot');
    root.innerHTML = '<div class="dialog-backdrop" data-dialog-backdrop="1"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialogTitle">' +
      '<h2 class="dialog-title" id="dialogTitle">' + esc(opts.title || '') + '</h2>' +
      '<p class="dialog-msg">' + esc(opts.message || '') + '</p>' +
      '<div class="dialog-actions">' + btns + '</div></div></div>';
    var backdrop = root.querySelector('.dialog-backdrop');
    backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeDialog(); });
    root.querySelector('.dialog').addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-dialog-idx]') : null;
      if (!b) return;
      var idx = parseInt(b.getAttribute('data-dialog-idx'), 10);
      var def = buttons[idx];
      closeDialog();
      if (def && typeof def.onClick === 'function') def.onClick();
    });
    syncModalClass();
  }
  function closeDialog() {
    state.dialog = null;
    var root = document.getElementById('dialogRoot');
    if (root) root.innerHTML = '';
    syncModalClass();
  }

  // ═══════════════ 13. 이벤트 ═══════════════
  function saveGeminiKey() {
    var inp = document.getElementById('geminiKeyInput');
    var v = inp ? String(inp.value || '').trim() : '';
    if (v.length < 8) { showToast('API 키를 붙여넣어 주세요'); if (inp) { shakeEl(inp); inp.focus(); } return; }
    lsSet(LS.geminiKey, v);
    lsSet('geminiApiKey', v);
    renderAll();
    showToast('Gemini API 키를 저장했어요 (이 브라우저에만)');
  }
  function deleteGeminiKey() {
    lsRemove(LS.geminiKey);
    lsRemove('geminiApiKey');
    renderAll();
    showToast('Gemini API 키를 삭제했어요');
  }
  function saveGeminiModel() {
    var mi = document.getElementById('geminiModelInput');
    var v = cleanModelName(mi ? String(mi.value || '') : '') || DEFAULT_GEMINI_MODEL;
    lsSet(LS.geminiModel, v);
    renderAll();
    showToast('모델을 저장했어요: ' + v);
  }
  function addAccount() {
    var inp = document.getElementById('newAcctName');
    var name = inp ? String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 24) : '';
    if (!name) { showToast('새 카드·계좌 이름을 넣어 주세요'); if (inp) inp.focus(); return; }
    if (state.accounts.some(function (a) { return C.issuerToken(a.name) === C.issuerToken(name); })) {
      showToast('이미 같은 이름이 있어요'); return;
    }
    var list = state.accounts.slice();
    list.push(C.sanitizeAccount({
      id: C.genId('acc'), name: name, kind: C.accountKindForIssuer(name),
      color: C.ACCOUNT_COLORS[list.length % C.ACCOUNT_COLORS.length]
    }));
    store.setAccounts(list);
    showToast('"' + name + '"을(를) 추가했어요');
  }
  function saveHanaTarget() {
    var inp = document.getElementById('hanaTargetInput');
    var n = C.parseAmountText(inp ? inp.value : '');
    store.setHanaTarget(n);
    showToast(n > 0 ? '하나은행 목표액을 ' + C.fmtWon(n) + '으로 저장했어요' : '하나은행 게이지를 숨겼어요');
  }
  function openSettingsForKey() {
    closeSheet();
    setTab('settings');
    setTimeout(function () {
      var card = document.getElementById('cardKey');
      if (card && card.scrollIntoView) { try { card.scrollIntoView({ block: 'center' }); } catch (e) {} }
      var inp = document.getElementById('geminiKeyInput');
      if (inp) { try { inp.focus(); } catch (e) {} }
    }, 60);
  }

  function onDocumentClick(ev) {
    var t = ev.target;

    // 시트 바깥(어두운 배경) 탭 → 닫기 (이름 바꾸기 시트에선 원래 카드 시트로 돌아가기)
    if (t && t.classList && t.classList.contains('backdrop')) {
      if (state.sheet && state.sheet.kind === 'rename') returnToAcctSheet(state.sheet);
      else if (state.sheet && state.sheet.kind === 'tx' && state.sheet.back) leaveTxSheet(state.sheet);
      else closeSheet();
      return;
    }
    // 홈 메인 CTA: 키가 없으면 파일 고르기 대신 키 안내 시트
    var cta = (t && t.closest) ? t.closest('#ctaUpload') : null;
    if (cta) {
      if (!geminiKey()) {
        ev.preventDefault();
        showSheet({ kind: 'ai', phase: 'needkey' });
      }
      return;
    }
    var el = (t && t.closest) ? t.closest('[data-action]') : null;
    if (!el) return;
    var act = el.getAttribute('data-action');
    switch (act) {
      case 'set-tab': setTab(el.getAttribute('data-tab')); break;
      case 'lock-now': lockNow(); break;
      case 'prev-month': shiftMonth(-1); break;
      case 'next-month': shiftMonth(1); break;
      case 'today-month': goToday(); break;
      case 'open-acct': {
        // v15: 스와이프 직후 클릭은 무시, 열린 행 본체를 탭하면 시트 대신 스와이프 닫기
        if (swipe.suppressClick) { swipe.suppressClick = false; break; }
        var swWrap = (el.closest ? el.closest('.acct-swipe') : null);
        if (swWrap && swWrap.classList.contains('is-open')) { closeSwipe(swWrap); break; }
        if (swipeOpenWrap) { closeSwipe(swipeOpenWrap); break; }
        openAcctSheet(el.getAttribute('data-id'));
        break;
      }
      case 'acct-close': closeSheet(); break;
      // v23: 홈 요약 6칸 → 상세 내역 시트
      case 'open-summary': openSummarySheet(el.getAttribute('data-card')); break;
      case 'sum-close': closeSheet(); break;
      case 'sum-view': {
        var shS = state.sheet;
        if (!shS || shS.kind !== 'summary') break;
        var sv = el.getAttribute('data-view');
        if (sv === 'all' || sv === 'cat') shS.view = sv;
        renderSheet();
        break;
      }
      case 'sum-toggle-cat': {
        var shS2 = state.sheet;
        if (!shS2 || shS2.kind !== 'summary') break;
        var sc = el.getAttribute('data-cat');
        shS2.open = shS2.open || {};
        shS2.open[sc] = !shS2.open[sc];
        renderSheet({ keepScroll: true });
        break;
      }
      case 'acct-delete-month': {
        // v14: 카드·계좌 시트에서 이번 달(귀속 월) 내역 + 기준 명세를 원탭 삭제
        var shD = state.sheet;
        if (!shD || shD.kind !== 'acct') break;
        openDeleteMonthDialog(shD.accountId, shD.month || monthKeyNow());
        break;
      }
      case 'swipe-delete-acct': {
        // v15: 홈 행 스와이프로 노출된 빨간 '삭제' 버튼 — v14와 같은 확인 다이얼로그
        openDeleteMonthDialog(el.getAttribute('data-id'), monthKeyNow());
        break;
      }
      case 'acct-rename-open': {
        var shR = state.sheet;
        if (!shR || shR.kind !== 'acct') break;
        state.sheet = { kind: 'rename', accountId: shR.accountId, month: shR.month, view: shR.view || 'cat', open: shR.open || {} };
        renderSheet();
        break;
      }
      case 'acct-rename-chip': {
        var shRc = state.sheet;
        if (!shRc || shRc.kind !== 'rename') break;
        if (applyAccountRename(shRc.accountId, el.getAttribute('data-name'))) returnToAcctSheet(shRc);
        break;
      }
      case 'acct-rename-save': {
        var shRs = state.sheet;
        if (!shRs || shRs.kind !== 'rename') break;
        var rnInp = document.getElementById('acctRenameInput');
        if (applyAccountRename(shRs.accountId, rnInp ? rnInp.value : '')) returnToAcctSheet(shRs);
        else if (rnInp) { try { rnInp.focus(); } catch (e) {} }
        break;
      }
      case 'acct-rename-close': {
        var shRx = state.sheet;
        if (!shRx || shRx.kind !== 'rename') { closeSheet(); break; }
        returnToAcctSheet(shRx);
        break;
      }
      case 'acct-view': {
        var shA = state.sheet;
        if (!shA || shA.kind !== 'acct') break;
        var vw = el.getAttribute('data-view');
        if (vw === 'cat' || vw === 'all') shA.view = vw;
        renderSheet();
        break;
      }
      case 'acct-toggle-cat': {
        var shB = state.sheet;
        if (!shB || shB.kind !== 'acct') break;
        var catId = el.getAttribute('data-cat');
        shB.open = shB.open || {};
        shB.open[catId] = !shB.open[catId];
        renderSheet({ keepScroll: true });
        break;
      }
      case 'acct-open-ledger': {
        var shC = state.sheet;
        if (!shC || shC.kind !== 'acct') break;
        state.ledger.accountId = shC.accountId;
        state.ledger.q = '';
        closeSheet();
        setTab('ledger');
        break;
      }
      case 'clear-account':
        state.ledger.accountId = 'all';
        renderAll();
        break;
      case 'toggle-confirm': toggleConfirm(el.getAttribute('data-who')); break;
      case 'cycle-class': cycleCls(el.getAttribute('data-id')); break;
      case 'open-tx': openTxSheet(el.getAttribute('data-id')); break;

      // AI 시트
      case 'ai-toggle-meta': {
        var sh0 = state.sheet;
        if (!sh0 || sh0.kind !== 'ai' || sh0.phase !== 'result') break;
        sh0.editMeta = !sh0.editMeta;
        renderSheet({ keepScroll: true });
        break;
      }
      case 'ai-apply-meta': aiApplyMeta(); break;
      case 'ai-cycle-row': aiCycleRow(parseInt(el.getAttribute('data-idx'), 10)); break;
      case 'ai-commit': commitAiSheet(false); break;
      case 'ai-commit-exc': {
        var sh1 = state.sheet;
        if (!sh1 || sh1.kind !== 'ai' || sh1.phase !== 'result') break;
        var chk1 = C.captureCheck(sh1.rows, sh1.total);
        openDialog({
          title: '차이가 있는 채로 담을까요?',
          message: '기준 총액 ' + C.fmtWon(sh1.total) + '와 읽은 합계 ' + C.fmtWon(chk1.sum) + '의 차이가 ' + C.fmtSignedWon(chk1.diff) + '이에요.\n예외로 표시하고 그대로 담습니다.',
          buttons: [
            { label: '취소', style: 'ghost' },
            { label: '차이 인정하고 담기', style: 'danger', onClick: function () { commitAiSheet(true); } }
          ]
        });
        break;
      }
      case 'ai-close': closeSheet(); break;
      case 'ai-open-settings': openSettingsForKey(); break;

      // 거래 편집 시트
      case 'tx-close': {
        var shT = state.sheet;
        if (shT && shT.kind === 'tx' && shT.back) leaveTxSheet(shT);
        else closeSheet();
        break;
      }
      case 'tx-set-cls': txSetCls(el.getAttribute('data-cls')); break;
      case 'tx-save': saveTxSheet(); break;
      case 'tx-delete': {
        var sh2 = state.sheet;
        if (!sh2 || sh2.kind !== 'tx') break;
        var tid = sh2.id;
        openDialog({
          title: '이 거래를 삭제할까요?',
          message: '삭제하면 되돌릴 수 없어요.',
          buttons: [
            { label: '취소', style: 'ghost' },
            {
              label: '삭제', style: 'danger',
              onClick: function () {
                state.sheetSeq++;
                state.sheet = sh2.back || null;
                renderSheet();
                store.removeTx(tid);
                showToast('삭제했어요');
              }
            }
          ]
        });
        break;
      }

      // 설정
      case 'save-key': saveGeminiKey(); break;
      case 'delete-key': deleteGeminiKey(); break;
      case 'save-model': saveGeminiModel(); break;
      case 'add-account': addAccount(); break;
      case 'del-account': deleteAccount(el.getAttribute('data-id')); break;
      case 'save-hana': saveHanaTarget(); break;
      case 'backup-json': backupJson(); break;
      case 'copy-hid': copyHouseholdId(); break;
      case 'migrate-local': {
        var legacy = loadLegacyLocal();
        if (!legacy) { showToast('예전 로컬 내역이 없어요'); break; }
        openDialog({
          title: '예전 내역 올리기',
          message: '이 기기에 남아 있던 예전 내역 ' + legacy.txs.length + '건과 카드·계좌 목록을 Firestore 장부로 올립니다.\n지금 Firestore 장부 내용은 이 예전 데이터로 바뀌고, 두 기기에 함께 나타나요.',
          buttons: [
            { label: '취소', style: 'ghost' },
            { label: 'Firestore로 올리기', style: 'primary', onClick: function () {
                store.replaceAll(legacy);
                showToast('예전 내역을 Firestore로 올렸어요');
              } }
          ]
        });
        break;
      }
      case 'restore-json': { var rf = document.getElementById('restoreFile'); if (rf) rf.click(); break; }
      case 'export-csv': exportCsv(); break;
      case 'load-sample': loadSample(); break;
      case 'reset-all': confirmResetAll(); break;
      case 'add-paste': addPasteRows(); break;
    }
  }

  function onDocumentInput(ev) {
    var t = ev.target;
    if (!t || !t.id) return;
    if (t.id === 'ledgerSearch') {
      state.ledger.q = t.value || '';
      refreshLedgerList();
    }
  }
  function onDocumentChange(ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'fileInput') { onUploadFiles(ev); return; }
    if (t.id === 'restoreFile') { onRestoreFile(ev); return; }
    // v20: 거래 수정 시트 카테고리 선택 — 적금을 고르면 생활이던 줄은 분류도 고정비로
    // v22: 관리비도 같음 — 관리비를 고르면 생활이던 줄은 분류도 고정비로
    // v24: 세금(tax)은 강제 전환 없음 — 생활·고정·사업을 그대로 유지
    // v25: 대출이자(loan)도 적금·관리비처럼 생활 → 고정비로 전환
    if (t.id === 'txCategory') {
      var shC = state.sheet;
      if (!shC || shC.kind !== 'tx') return;
      var cv = C.normalizeCategory(t.value) || '';
      shC.draft.category = cv;
      if ((cv === 'savings' || cv === 'maintenance' || cv === 'loan') && shC.draft.cls === 'living') {
        shC.draft.cls = 'fixed';
        $$('#sheetRoot .chip').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cls') === 'fixed'); });
      }
      return;
    }
    if (t.getAttribute && t.getAttribute('data-acct-name')) {
      var id = t.getAttribute('data-acct-name');
      var name = String(t.value || '').replace(/\s+/g, ' ').trim().slice(0, 24);
      var cur = C.findAccount(state.accounts, id);
      if (!cur) return;
      if (!name) { t.value = cur.name; showToast('이름을 비울 수 없어요'); return; }
      if (name === cur.name) return;
      var list = state.accounts.map(function (a) { return a.id === id ? Object.assign({}, a, { name: name }) : a; });
      store.setAccounts(list);
      showToast('"' + name + '"(으)로 바꿨어요');
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.self !== window.top) return;
    try {
      // v9: 새 Service Worker가 페이지를 넘겨받으면 한 번만 새로고침해
      // 새 index.html(CSS)과 새 app.js가 항상 같은 버전으로 함께 로드되게 한다.
      var hadController = !!navigator.serviceWorker.controller;
      var reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!hadController || reloaded) return;
        reloaded = true;
        window.location.reload();
      });
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    } catch (e) {}
  }

  // ═══════════════ 14. 부팅 ═══════════════
  function boot() {
    document.title = APP_TITLE;
    var tEl = document.getElementById('appTitle'); if (tEl) tEl.textContent = APP_TITLE;
    var lEl = document.getElementById('lockTitle'); if (lEl) lEl.textContent = APP_TITLE;
    if (CONFIG_HASH_RAW && !CONFIG_HASH) { showLock('setup'); return; }
    if (lockDisabled()) { enterApp(activeHash()); return; }
    var target = activeHash();
    if (!target) { showLock('setup'); return; }
    var dev = readDeviceUnlock();
    if (dev && dev.hash === target) enterApp(target);
    else showLock('enter');
  }

  function init() {
    var form = document.getElementById('lockForm');
    if (form) form.addEventListener('submit', handleLockSubmit);
    var eye = document.getElementById('lockEyeBtn');
    if (eye) eye.addEventListener('click', toggleLockEye);
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('input', onDocumentInput);
    document.addEventListener('change', onDocumentChange);
    // v15: 홈 카드·계좌 행 스와이프 삭제(포인터 이벤트 — 터치·마우스 공통)
    document.addEventListener('pointerdown', onSwipePointerDown);
    document.addEventListener('pointermove', onSwipePointerMove);
    document.addEventListener('pointerup', function (ev) { onSwipePointerEnd(ev, false); });
    document.addEventListener('pointercancel', function (ev) { onSwipePointerEnd(ev, true); });
    // v12: 로고 이미지 로드 실패 시 글자 폴백
    document.addEventListener('error', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'IMG' || !t.classList || !t.classList.contains('bank-logo-img')) return;
      var p = t.parentNode;
      if (p && p.classList) p.classList.add('logo-fail');
      if (t.parentNode) t.parentNode.removeChild(t);
    }, true);
    document.addEventListener('toggle', function (ev) {
      var el = ev.target;
      if (!el || !el.matches || !el.matches('details.fold[data-fold]')) return;
      var k = el.getAttribute('data-fold');
      if (k && state.openFold && (k in state.openFold)) state.openFold[k] = !!el.open;
    }, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && ev.target && ev.target.id === 'acctRenameInput') {
        var shE = state.sheet;
        if (shE && shE.kind === 'rename') {
          ev.preventDefault();
          if (applyAccountRename(shE.accountId, ev.target.value)) returnToAcctSheet(shE);
        }
        return;
      }
      if (ev.key !== 'Escape') return;
      if (state.dialog) closeDialog();
      else if (state.sheet) {
        if (state.sheet.kind === 'rename') returnToAcctSheet(state.sheet);
        else closeSheet();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.unlocked) renderAll();
    });
    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker);
    // 앱을 열 때 예전 기본 모델(gemini-2.5-flash)이 저장돼 있으면 바로 새 모델로 교체
    try { geminiModel(); } catch (e) {}
    boot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
