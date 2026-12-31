/* 우리집 가계부 v2 — 앱 로직
 * 월말 결산 · 캡처 인식/검증 · 내역 관리 · 설정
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
  var APP_TITLE = (typeof CFG.appTitle === 'string' && CFG.appTitle.trim()) ? CFG.appTitle.trim().slice(0, 30) : '우리집 가계부';
  var APP_VERSION = '2.0.0';
  var FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var dynamicImport = new Function('url', 'return import(url);');
  var DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
  var MAX_IMAGES = 12;
  var MAX_FILE_BYTES = 10 * 1024 * 1024;   // 첨부 1개 최대 10MB
  var MAX_TOTAL_BYTES = 14 * 1024 * 1024;  // 첨부 합계 최대 14MB (base64 변환 시 약 18.7MB → Gemini inline 요청 20MB 제한 이내)

  var LS = {
    txs: 'family_ledger_txs_v2',
    accounts: 'family_ledger_accounts_v2',
    statements: 'family_ledger_statements_v2',
    confirms: 'family_ledger_confirms_v2',
    settings: 'family_ledger_settings_v2',
    geminiKey: 'family_ledger_gemini_key_v2',
    geminiModel: 'family_ledger_gemini_model_v2',
    lastWho: 'family_ledger_last_who_v2',
    deviceUnlock: 'family_ledger_unlock_v1',
    localCodeHash: 'family_ledger_local_code_hash_v1',
    lockOff: 'family_ledger_lock_off_v1'
  };

  function curMonthKey() { var d = new Date(); return C.monthKey(d.getFullYear(), d.getMonth()); }
  function newCaptureState() {
    return {
      accountId: '', monthKey: curMonthKey(), statementInput: '', who: 'my',
      images: [], rows: [], parsedNote: '', parseWarn: false, fileNote: '',
      exceptionOk: false, busy: false, error: ''
    };
  }

  // ═══════════════ 1. 상태 ═══════════════
  var now0 = new Date();
  var state = {
    y: now0.getFullYear(),
    m: now0.getMonth(),
    tab: 'summary',            // summary | capture | ledger | settings
    accounts: C.sanitizeAccounts(C.DEFAULT_ACCOUNTS),
    txs: [],
    statements: {},
    confirms: {},
    settings: { hanaTarget: 0 },
    unlocked: false,
    householdId: '',
    lockMode: 'enter',
    ledger: { q: '', accountId: 'all', cls: 'all', who: 'all', editingId: null },
    capture: newCaptureState(),
    viewer: null,
    dialog: null,
    sync: {
      status: IS_FIREBASE ? 'connecting' : 'local',
      error: '',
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
  function todayStr() { return C.todayYMD(new Date()); }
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
  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { showToast(okMsg || '복사했어요'); },
        function () { showToast('복사하지 못했어요. 길게 눌러 복사해 주세요'); });
    }
    showToast('복사하지 못했어요. 길게 눌러 복사해 주세요');
    return Promise.resolve();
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
      ? '부부만 쓰는 가계부예요. 먼저 공유 비밀번호(가족 코드)를 정해 주세요.'
      : '부부만 아는 공유 비밀번호를 입력해 주세요.';
    document.getElementById('lockSetupExtra').hidden = !setup;
    document.getElementById('lockSubmitBtn').textContent = setup ? '시작하기' : '입장';
    document.getElementById('lockCodeLabel').textContent = setup ? '새 가족 비밀번호' : '가족 비밀번호';
    document.getElementById('lockCodeInput').placeholder = setup ? '4자 이상 (8자 이상 권장)' : '가족 비밀번호';
    document.getElementById('lockCodeInput').value = '';
    document.getElementById('lockCode2Input').value = '';
    document.getElementById('lockFoot').textContent = setup
      ? '이 비밀번호는 이 브라우저에만 저장돼요. 부부가 같은 비밀번호를 쓰면 돼요.'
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
    document.getElementById('lockScreen').hidden = true;
    document.body.classList.remove('locked');
    document.getElementById('app').hidden = false;
    document.title = APP_TITLE;
    document.getElementById('appTitle').textContent = APP_TITLE;
    state.txs = []; state.statements = {}; state.confirms = {};
    state.accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    state.settings = { hanaTarget: 0 };
    state.capture = newCaptureState();
    state.capture.accountId = state.accounts.length ? state.accounts[0].id : '';
    var lw = lsGet(LS.lastWho); if (C.WHO_MAP[lw]) state.capture.who = lw;
    state.tab = 'summary';
    renderAll();
    startStore();
  }
  function lockNow() {
    forgetDevice();
    if (store && store.stop) { try { store.stop(); } catch (e) {} }
    store = null;
    state.txs = []; state.statements = {}; state.confirms = {};
    closeViewer();
    closeDialog();
    showLock('enter');
  }

  // ═══════════════ 4. 저장소 (로컬 / Firestore) ═══════════════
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
      addMany: function (list, statement) {
        var add = [];
        (list || []).forEach(function (r) { var t = C.sanitizeTx(r); if (t) add.push(t); });
        txs = txs.concat(add);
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
    return {
      date: t.date, accountId: t.accountId, merchant: t.merchant, amount: t.amount,
      cls: t.cls, isCancel: !!t.isCancel, isTransfer: !!t.isTransfer,
      who: t.who, note: t.note || '', sample: !!t.sample,
      createdAt: t.createdAt, updatedAt: t.updatedAt
    };
  }
  function firebaseWriteError(err) {
    var code = (err && err.code) ? err.code : '';
    var msg = code === 'permission-denied'
      ? 'Firebase 쓰기 권한이 없어요. FIRESTORE_RULES.txt 규칙을 확인해 주세요.'
      : ('저장하지 못했어요' + (code ? ' (' + code + ')' : ''));
    state.sync.status = 'error';
    state.sync.error = msg;
    showToast(msg);
    renderAll();
  }

  function createFirebaseStore() {
    var txs = [], accounts = C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    var statements = {}, confirms = {}, settings = { hanaTarget: 0 };
    var listener = null, unsubs = [], db = null, fs = null;
    var hid = state.householdId;
    function emit() { if (listener) listener(); }
    function memo() { return 'Firebase 오류: ' + (state.sync.error || '알 수 없는 오류'); }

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

    return {
      mode: 'firebase',
      start: function (cb) {
        listener = cb;
        state.sync.status = 'connecting';
        state.sync.error = '';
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
            if (snap.metadata && snap.metadata.fromCache === false) { state.sync.status = 'connected'; state.sync.error = ''; }
            emit();
          }, function (err) {
            state.sync.status = 'error';
            state.sync.error = (err && err.code ? err.code + ' — ' : '') + String((err && err.message) || err);
            emit();
          }));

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
            if (snap.metadata && snap.metadata.fromCache === false) { state.sync.status = 'connected'; state.sync.error = ''; }
            emit();
          }, function (err) {
            state.sync.status = 'error';
            state.sync.error = (err && err.code ? err.code + ' — ' : '') + String((err && err.message) || err);
            emit();
          }));

          unsubs.push(fs.onSnapshot(fs.collection(db, 'ledgers', hid, 'confirms'), function (snap) {
            var map = {};
            snap.forEach(function (d) {
              var v = d.data() || {};
              if (!C.isValidMonthKey(v.month)) return;
              var myAt = Number(v.myAt) || 0, wifeAt = Number(v.wifeAt) || 0;
              if (myAt > 0 || wifeAt > 0) map[v.month] = { myAt: myAt, wifeAt: wifeAt, sample: !!v.sample };
            });
            confirms = map;
            emit();
          }, function (err) {
            state.sync.status = 'error';
            state.sync.error = (err && err.code ? err.code + ' — ' : '') + String((err && err.message) || err);
            emit();
          }));

          unsubs.push(fs.onSnapshot(metaDoc(), function (snap) {
            var data = snap.exists() ? snap.data() : null;
            if (data) {
              var accs = C.sanitizeAccounts(data.accounts);
              if (accs.length) accounts = accs;
              var ht = Math.round(Number(data.hanaTarget) || 0);
              settings = { hanaTarget: (isFinite(ht) && ht > 0) ? Math.min(ht, C.MAX_AMOUNT) : 0 };
            }
            if (snap.metadata && snap.metadata.fromCache === false) { state.sync.status = 'connected'; state.sync.error = ''; }
            emit();
          }, function (err) {
            state.sync.status = 'error';
            state.sync.error = (err && err.code ? err.code + ' — ' : '') + String((err && err.message) || err);
            emit();
          }));
        }).catch(function (err) {
          state.sync.status = 'error';
          state.sync.error = String((err && err.message) || err);
          emit();
        });
      },
      stop: function () {
        unsubs.forEach(function (u) { try { u(); } catch (e) {} });
        unsubs = [];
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
      addMany: function (list, statement) {
        var ops = [];
        (list || []).forEach(function (r) {
          var t = C.sanitizeTx(r); if (!t) return;
          ops.push({ t: 'set', ref: txDoc(t.id), data: firestoreTx(t) });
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
        return fs.setDoc(txDoc(id), firestoreTx(merged), { merge: true }).catch(firebaseWriteError);
      },
      removeTx: function (id) { return fs.deleteDoc(txDoc(id)).catch(firebaseWriteError); },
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
  }
  function refreshFromStore() {
    if (!store) return;
    var d = store.data();
    state.txs = Array.isArray(d.txs) ? d.txs : [];
    state.accounts = (Array.isArray(d.accounts) && d.accounts.length) ? d.accounts : C.sanitizeAccounts(C.DEFAULT_ACCOUNTS);
    state.statements = d.statements || {};
    state.confirms = d.confirms || {};
    state.settings = d.settings || { hanaTarget: 0 };
    if (!state.capture.accountId || !C.findAccount(state.accounts, state.capture.accountId)) {
      state.capture.accountId = state.accounts.length ? state.accounts[0].id : '';
    }
    if (state.ledger.accountId !== 'all' && !C.findAccount(state.accounts, state.ledger.accountId)) state.ledger.accountId = 'all';
  }

  // ═══════════════ 5. 공통 렌더 ═══════════════
  function renderAll() {
    if (!state.unlocked) return;
    renderHeader();
    renderTabbar();
    renderCurrentTab();
  }
  function renderHeader() {
    var badge = document.getElementById('localBadge');
    if (badge) { badge.hidden = IS_FIREBASE; badge.textContent = '로컬 저장'; }
    var t = document.getElementById('appTitle'); if (t) t.textContent = APP_TITLE;
    var syn = syncInfo();
    var dot = document.getElementById('syncDotMini'); if (dot) dot.className = 'sync-dot ' + syn.cls;
    var txt = document.getElementById('syncTextMini');
    if (txt) txt.textContent = IS_FIREBASE
      ? (state.sync.status === 'connected' ? '공유 중' : (state.sync.status === 'error' ? '연결 오류' : '연결 중'))
      : '로컬';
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
    if (state.tab === 'capture') { host.innerHTML = captureHtml(); bindCaptureHandlers(); }
    else if (state.tab === 'ledger') { host.innerHTML = ledgerHtml(); bindLedgerHandlers(); }
    else if (state.tab === 'settings') { host.innerHTML = settingsHtml(); bindSettingsHandlers(); }
    else { host.innerHTML = summaryHtml(); }
  }
  function syncInfo() {
    if (!IS_FIREBASE) {
      return {
        cls: 'local', main: '로컬 저장 모드',
        sub: '이 기기의 브라우저(localStorage)에만 저장돼요. config.js에 firebaseConfig를 넣으면 실시간 부부 공유 모드로 바뀌어요.'
      };
    }
    if (state.sync.status === 'connected') {
      return {
        cls: 'connected', main: '실시간 부부 공유 모드',
        sub: '프로젝트 ' + state.sync.projectId + ' · 가정 ID ' + state.householdId + ' — 같은 가족 코드로 들어온 두 기기에 1초 안에 반영돼요.'
      };
    }
    if (state.sync.status === 'error') {
      return {
        cls: 'error', main: 'Firebase 연결 오류',
        sub: (state.sync.error || '알 수 없는 오류') + ' — config.js의 firebaseConfig와 FIRESTORE_RULES.txt 규칙을 확인해 주세요.'
      };
    }
    return { cls: 'connecting', main: 'Firebase 연결 중…', sub: '프로젝트 ' + state.sync.projectId + '에 연결하고 있어요.' };
  }
  function setTab(tab) {
    if (tab !== 'summary' && tab !== 'capture' && tab !== 'ledger' && tab !== 'settings') return;
    state.tab = tab;
    state.ledger.editingId = null;
    renderAll();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function monthBarHtml() {
    var mk = monthKeyNow();
    return '<section class="monthbar" id="monthBar" aria-label="월 선택">' +
      '<button type="button" class="month-nav" data-action="prev-month" aria-label="이전 달">‹</button>' +
      '<div class="month-label" id="monthLabel">' + C.monthLabelKo(mk) + '<span class="month-key">' + mk + '</span></div>' +
      '<button type="button" class="month-nav" data-action="next-month" aria-label="다음 달">›</button>' +
      '<button type="button" class="btn-today" data-action="today" aria-label="이번 달로 이동">오늘</button>' +
      '</section>';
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
    state.y = t.getFullYear(); state.m = t.getMonth();
    renderAll();
    showToast((state.m + 1) + '월 ' + t.getDate() + '일이 있는 달로 이동했어요');
  }

  // ═══════════════ 6. 월말 결산 탭 ═══════════════
  function acctCardHtml(a) {
    var badge;
    if (a.badge === 'ok') badge = '<span class="vbadge ok">✓ 오차 0원 일치</span>';
    else if (a.badge === 'diff') badge = '<span class="vbadge diff">차이 ' + C.fmtSignedWon(a.diff) + '</span>';
    else badge = '<span class="vbadge none">기준 총액 없음</span>';
    return '<button type="button" class="acct-card" data-action="open-acct" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name + ' 순 생활비 ' + C.fmtWon(a.living) + ' 내역 보기') + '">' +
      '<div class="acct-top"><span class="acct-name"><i class="acct-dot" style="background:' + esc(a.color) + '"></i>' + esc(a.name) + '</span>' + badge + '</div>' +
      '<div class="acct-mid"><span class="acct-living-label">순 생활비</span><span class="acct-living">' + C.fmtWon(a.living) + '</span></div>' +
      '<div class="acct-meta"><span>총액 <b>' + C.fmtWon(a.total) + '</b></span><span>제외 <b>' + C.fmtWon(a.excluded) + '</b></span>' +
        (a.excluded > 0 ? '<span>특별 ' + C.fmtNum(a.special) + ' · 사업 ' + C.fmtNum(a.business) + '</span>' : '') +
      '</div>' +
      '</button>';
  }
  function confirmBtnHtml(who, label, at) {
    var done = at > 0;
    return '<button type="button" class="confirm-btn' + (done ? ' done' : '') + '" data-action="toggle-confirm" data-who="' + who + '" aria-pressed="' + (done ? 'true' : 'false') + '">' +
      '<span class="confirm-who"><span class="confirm-check" aria-hidden="true">✓</span>' + label + '</span>' +
      '<span class="confirm-state">' + (done ? C.fmtDateTime(at) + ' 확인 ✓' : '눌러서 확인') + '</span>' +
      '</button>';
  }
  function summaryHtml() {
    var mk = monthKeyNow();
    var s = C.buildSettlement(state.accounts, state.txs, state.statements, mk);
    var hana = C.buildHanaPerf(s, state.settings.hanaTarget, 'hana');
    var conf = C.confirmFor(state.confirms, mk);
    var hasData = s.count > 0 || s.total > 0;
    var html = '<div class="tab-head"><h2 class="tab-title">월말 결산</h2><span class="tab-sub">총액 − 제외 = 순 생활비</span></div>' + monthBarHtml();

    html += '<section class="hero" aria-label="월말 결산 요약">' +
      '<div class="hero-line"><span class="hero-label">전체 총액</span><span class="hero-total" id="sumTotal">' + C.fmtWon(s.total) + '</span></div>' +
      '<div class="hero-line"><span class="hero-label">특별지출·사업비 제외</span><span class="hero-excl" id="sumExcl">' + (s.excluded > 0 ? '−' + C.fmtNum(s.excluded) + '원' : '0원') + '</span></div>' +
      '<div class="hero-break">특별 ' + C.fmtWon(s.specialTotal) + ' · 현서중기 ' + C.fmtWon(s.businessTotal) + '</div>' +
      '<div class="hero-sep"></div>' +
      '<div class="hero-living-label">순 생활비</div>' +
      '<div class="hero-living"><span class="hero-living-value" id="sumLiving">' + C.fmtWon(s.living) + '</span></div>' +
      '<div class="hero-formula">' + C.fmtNum(s.total) + ' − ' + C.fmtNum(s.excluded) + ' = ' + C.fmtNum(s.living) + '원</div>' +
      '</section>';

    if (hana.enabled) {
      var barCls = hana.over ? 'over' : (hana.pct >= 80 ? 'warn' : '');
      var width = Math.max(2, Math.min(100, hana.pct));
      html += '<section class="hana-card" aria-label="하나은행 실적">' +
        '<div class="hana-top"><span class="hana-name">하나은행 실적</span>' +
        '<span class="hana-num"><b>' + C.fmtWon(hana.usage) + '</b> / ' + C.fmtWon(hana.target) + ' · ' + hana.pct + '%</span></div>' +
        '<div class="hana-track"><div class="hana-fill ' + barCls + '" style="width:' + width + '%"></div></div>' +
        '<div class="hana-foot">' + (hana.over ? '목표 초과 +' + C.fmtWon(-hana.remain) : '목표까지 ' + C.fmtWon(hana.remain) + ' 남음') + '</div>' +
        '</section>';
    }

    if (!hasData) {
      html += '<div class="empty-hint"><span>' + (state.m + 1) + '월에는 아직 정산 내역이 없어요.<br>캡처·PDF로 명세서를 올리거나 샘플로 먼저 둘러보세요.</span>' +
        '<div class="empty-actions"><button type="button" class="btn primary" data-action="set-tab" data-tab="capture">📸 캡처·PDF로 시작</button>' +
        '<button type="button" class="btn soft" data-action="load-sample">샘플 데이터 보기</button></div></div>';
      return html;
    }

    html += '<div class="sec-head"><span class="sec-title">계좌·카드별</span><span class="sec-sub">' +
      (s.okCount ? s.okCount + '개 0원 일치' : '') + (s.okCount && s.diffCount ? ' · ' : '') +
      (s.diffCount ? s.diffCount + '개 차이' : '') + (s.noneCount ? (s.okCount || s.diffCount ? ' · ' : '') + s.noneCount + '개 기준 없음' : '') +
      '</span></div><div class="acct-list">' + s.perAccount.map(acctCardHtml).join('') + '</div>';

    html += '<section class="confirm-card" aria-label="부부 공동 결산 확인">' +
      '<div class="confirm-head"><span class="confirm-title">부부 공동 결산 확인</span><span class="confirm-month">' + mk + '</span></div>' +
      '<div class="confirm-grid">' + confirmBtnHtml('my', 'MY님 확인', conf.myAt) + confirmBtnHtml('wife', '배우자 확인', conf.wifeAt) + '</div>' +
      (conf.both ? '<div class="confirm-banner">✓ ' + (state.m + 1) + '월 결산 두 분 모두 확인 완료</div>'
        : '<div class="confirm-hint">각자 확인 버튼을 누르면 날짜·시각이 함께 기록돼요. 다시 누르면 취소됩니다.</div>') +
      '</section>';

    return html;
  }
  function toggleConfirm(who) {
    var mk = monthKeyNow();
    var conf = C.confirmFor(state.confirms, mk);
    var cur = who === 'my' ? conf.myAt : conf.wifeAt;
    var label = who === 'my' ? 'MY님' : '배우자';
    var at = cur > 0 ? 0 : Date.now();
    store.setConfirm(mk, who, at);
    if (at > 0) showToast(label + ' 확인 완료 · ' + C.fmtDateTime(at));
    else showToast(label + ' 확인을 취소했어요');
  }

  // ═══════════════ 7. 캡처 탭 ═══════════════
  function geminiKey() { return String(lsGet(LS.geminiKey) || lsGet('geminiApiKey') || '').trim(); }
  function geminiModel() {
    var m = String(lsGet(LS.geminiModel) || '').trim();
    return m || DEFAULT_GEMINI_MODEL;
  }
  function draftDupFlags() {
    var cap = state.capture;
    var existing = state.txs.filter(function (t) {
      return t.date.slice(0, 7) === cap.monthKey && t.accountId === cap.accountId && !t.sample;
    });
    return C.markDuplicates(cap.rows, existing, cap.accountId);
  }
  function draftBadgesHtml(r, isDup) {
    var out = '';
    if (isDup) out += '<span class="db dup">⚠ 중복 의심</span>';
    if (r.isCancel) out += '<span class="db cancel">취소·환불 (마이너스 반영)</span>';
    if (r.isTransfer) out += '<span class="db transfer">내 계좌 간 이체 (합계 제외)</span>';
    if (r.cls === 'transfer' && !r.isCancel && !r.isTransfer) out += '<span class="db transfer">분류: 이체·취소 (합계 제외)</span>';
    return out;
  }
  function gateHtml() {
    var cap = state.capture;
    var total = C.parseAmountText(cap.statementInput);
    var chk = C.captureCheck(cap.rows, total);
    var dupFlags = draftDupFlags();
    var dupCount = dupFlags.filter(Boolean).length;
    var gateCls = chk.status === 'ok' ? 'gate ok' : (chk.status === 'diff' ? 'gate diff' : 'gate no-total');
    var dotTxt = chk.status === 'ok' ? '오차 0원 일치' : (chk.status === 'diff' ? '차이 발생' : '대조 대기');
    var big, sub;
    if (chk.status === 'ok') {
      big = '✓ 오차 0원 일치';
      sub = '기준 <b>' + C.fmtWon(chk.total) + '</b> = 활성 합계 <b>' + C.fmtWon(chk.sum) + '</b>';
    } else if (chk.status === 'diff') {
      big = '차이 ' + C.fmtSignedWon(chk.diff);
      sub = '기준 <b>' + C.fmtWon(chk.total) + '</b> · 활성 합계 <b>' + C.fmtWon(chk.sum) + '</b> — 금액을 고치거나 줄을 추가·삭제해 0원을 맞춰 주세요';
    } else {
      big = '기준 총액을 입력하면 자동으로 대조해요';
      sub = '지금 활성 합계 <b>' + C.fmtWon(chk.sum) + '</b>' + (chk.excludedCount ? ' · 이체 ' + chk.excludedCount + '건 제외' : '') + (chk.cancelCount ? ' · 취소 ' + chk.cancelCount + '건 반영' : '');
    }
    var html = '<section class="' + gateCls + '" role="status" aria-live="polite" aria-label="합계 대조 검증">' +
      '<div class="gate-kicker"><span>합계 대조 검증</span><span class="gate-dot">' + dotTxt + '</span></div>' +
      '<div class="gate-big" id="gateBig">' + big + '</div>' +
      '<div class="gate-sub" id="gateSub">' + sub + '</div>';

    // 대조 카드에는 첫 이미지 캡처를 보여주고, 이미지가 없으면 첫 PDF를 보여준다.
    var imgIdx = -1;
    for (var gi = 0; gi < cap.images.length; gi++) {
      if (cap.images[gi].kind !== 'pdf') { imgIdx = gi; break; }
    }
    if (imgIdx < 0 && cap.images.length) imgIdx = 0;
    var img = imgIdx >= 0 ? cap.images[imgIdx] : null;
    var thumb;
    if (img && img.kind === 'pdf') {
      thumb = '<button type="button" class="gate-thumb gate-thumb-pdf" data-action="view-cap-img" data-idx="' + imgIdx + '" aria-label="원본 PDF 보기"><span class="pdf-ico">PDF</span><span class="zoom-tag">보기</span></button>';
    } else if (img) {
      thumb = '<button type="button" class="gate-thumb" data-action="view-cap-img" data-idx="' + imgIdx + '" aria-label="원본 캡처 확대 보기"><img src="' + img.dataUrl + '" alt="원본 캡처"><span class="zoom-tag">확대</span></button>';
    } else {
      thumb = '<div class="gate-thumb-empty">원본 캡처<br>없음</div>';
    }
    var diffSpan = chk.hasTotal
      ? (chk.diff === 0 ? '<span class="zok">0원 (일치)</span>' : '<span class="zdiff">' + C.fmtSignedWon(chk.diff) + '</span>')
      : '<span>—</span>';
    html += '<div class="gate-compare">' + thumb +
      '<div class="gate-compare-nums">' +
        '<div class="row"><span>기준 총액</span><b>' + (chk.hasTotal ? C.fmtWon(chk.total) : '—') + '</b></div>' +
        '<div class="row"><span>활성 항목 합계' + (chk.excludedCount ? ' (이체 ' + chk.excludedCount + '건 제외)' : '') + '</span><b>' + C.fmtWon(chk.sum) + '</b></div>' +
        '<div class="row"><span>차이</span>' + diffSpan + '</div>' +
        (dupCount ? '<div class="gate-tip">⚠ 중복 의심 ' + dupCount + '줄 — 같은 날짜·상호·금액이 두 번 이상 있어요.</div>' : '') +
      '</div></div>';

    html += '<div class="gate-actions">';
    if (chk.status === 'diff' && chk.hasRows) {
      html += '<label class="gate-exc"><input type="checkbox" id="capExc"' + (cap.exceptionOk ? ' checked' : '') + '>' +
        '<span>차이가 나도 그대로 반영 (예외 저장 · 확인 창 한 번 더)</span></label>';
    }
    var canCommit = chk.ok || (chk.status === 'diff' && cap.exceptionOk && chk.hasRows);
    var btnLabel = chk.ok ? '✓ 월말 결산에 반영' : (canCommit ? '⚠ 차이를 인정하고 반영' : '월말 결산에 반영 (오차 0원이어야 활성)');
    html += '<button type="button" class="btn ' + (canCommit ? 'green' : 'primary') + ' block" id="btnCommit" data-action="commit-capture"' + (canCommit ? '' : ' disabled') + '>' + btnLabel + '</button>';
    html += '</div></section>';
    return html;
  }
  function draftRowsHtml() {
    var cap = state.capture;
    if (!cap.rows.length) {
      return '<div class="empty-hint" style="margin-top:8px"><span>아직 인식된 줄이 없어요.<br>캡처·PDF를 올리거나 붙여넣기·직접 추가로 시작하세요.</span></div>';
    }
    var dup = draftDupFlags();
    return cap.rows.map(function (r, i) {
      var chips = C.CLASSES.map(function (c) {
        var on = r.cls === c.id;
        return '<button type="button" class="dchip c-' + c.id + (on ? ' is-active' : '') + '" data-action="set-cls" data-idx="' + i + '" data-cls="' + c.id + '" aria-label="' + esc(c.label) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.short) + '</button>';
      }).join('');
      return '<div class="draft-row' + (dup[i] ? ' is-dup' : '') + '" data-idx="' + i + '">' +
        '<div class="drow1">' +
          '<input class="d-date" type="date" data-field="date" data-idx="' + i + '" value="' + esc(r.date) + '" aria-label="날짜">' +
          '<input class="d-amt" type="text" inputmode="numeric" data-field="amount" data-idx="' + i + '" value="' + (r.amount > 0 ? C.fmtNum(r.amount) : '') + '" placeholder="금액" aria-label="금액">' +
          '<button type="button" class="d-del" data-action="del-row" data-idx="' + i + '" aria-label="줄 삭제">✕</button>' +
        '</div>' +
        '<div class="drow2"><input class="d-mer" type="text" data-field="merchant" data-idx="' + i + '" value="' + esc(r.merchant) + '" placeholder="상호" aria-label="상호" maxlength="60"></div>' +
        '<div class="d-badges" data-badges="' + i + '">' + draftBadgesHtml(r, dup[i]) + '</div>' +
        '<div class="d-chips" role="group" aria-label="분류: ' + esc(r.merchant) + '">' + chips + '</div>' +
      '</div>';
    }).join('');
  }
  function monthOptionsHtml(selected) {
    var cur = curMonthKey();
    var list = [];
    var m = cur, i;
    for (i = 0; i < 12; i++) { m = C.prevMonthKey(m); list.push(m); }
    m = cur;
    for (i = 0; i < 4; i++) { if (i > 0) m = C.nextMonthKey(m); list.push(m); }
    if (selected && list.indexOf(selected) === -1) list.push(selected);
    list.sort();
    return list.map(function (k) {
      return '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + k + '</option>';
    }).join('');
  }
  function captureHtml() {
    var cap = state.capture;
    var mk = C.isValidMonthKey(cap.monthKey) ? cap.monthKey : curMonthKey();
    if (!cap.accountId || !C.findAccount(state.accounts, cap.accountId)) {
      cap.accountId = state.accounts.length ? state.accounts[0].id : '';
    }
    var accOpts = state.accounts.map(function (a) {
      return '<option value="' + esc(a.id) + '"' + (a.id === cap.accountId ? ' selected' : '') + '>' + esc(a.name) + '</option>';
    }).join('');
    var whoChips = C.WHO_LIST.map(function (w) {
      return '<button type="button" data-cap-who="' + w.id + '" class="' + (cap.who === w.id ? 'is-active' : '') + '" aria-pressed="' + (cap.who === w.id ? 'true' : 'false') + '">' + w.label + '</button>';
    }).join('');
    var total = C.parseAmountText(cap.statementInput);
    var html = '<div class="tab-head"><h2 class="tab-title">캡처·PDF 업로드</h2><span class="tab-sub">합계 대조 후 반영</span></div>';

    html += '<section class="cap-card">' +
      '<div class="card-title"><span>1. 명세서 정보</span><span class="card-tag">기준 총액 필수</span></div>' +
      '<div class="cap-two">' +
        '<div class="field"><div class="field-label">대상 계좌·카드</div><select id="capAccount" class="select-input" aria-label="대상 계좌·카드">' + accOpts + '</select></div>' +
        '<div class="field"><div class="field-label">귀속 월</div><select id="capMonth" class="select-input" aria-label="귀속 월">' + monthOptionsHtml(mk) + '</select></div>' +
      '</div>' +
      '<div class="field">' +
        '<div class="field-label"><span>청구서·명세서 기준 총액</span><span class="optional">예: 2,068,440</span></div>' +
        '<div class="total-box"><input id="capTotal" class="total-input" type="text" inputmode="numeric" placeholder="기준 총액" aria-label="기준 총액" value="' + (total > 0 ? C.fmtNum(total) : '') + '"><span class="total-unit">원</span></div>' +
      '</div>' +
      '<div class="inline-field"><label>올린 사람</label><div class="who-seg light" id="capWho" role="group" aria-label="올린 사람">' + whoChips + '</div><span style="flex:1"></span></div>' +
    '</section>';

    html += '<section class="cap-card">' +
      '<div class="card-title"><span>2. 캡처 · PDF 올리기</span><span class="card-tag">이미지·PDF 여러 개 OK</span></div>' +
      '<div class="card-desc">카드·은행 앱의 이용내역/청구서 화면(캡처·스크린샷)이나 <b>PDF 명세서</b>를 그대로 올리세요. 카드번호·주민번호·계좌번호는 가려 주세요. 파일 1개 ' + fmtBytes(MAX_FILE_BYTES) + ' · 합계 ' + fmtBytes(MAX_TOTAL_BYTES) + '까지.</div>' +
      '<input type="file" id="captureFiles" accept="image/*,application/pdf,.pdf" multiple hidden>' +
      '<button type="button" class="upload-btn" style="margin-top:10px" data-action="pick-images">📷 캡처 · 📄 PDF 올리기 (여러 개)</button>' +
      (cap.images.length ? '<div class="thumbs" id="capThumbs">' + cap.images.map(attachmentThumbHtml).join('') + '</div>' : '') +
      (cap.fileNote ? '<div class="parse-note warn" id="capFileNote">⚠ ' + esc(cap.fileNote) + '</div>' : '') +
      geminiBlockHtml() +
    '</section>';

    html += '<section class="cap-card">' +
      '<div class="card-title"><span>3. CSV · 텍스트 붙여넣기 / 직접 입력</span><span class="card-tag">키 없이도 OK</span></div>' +
      '<div class="card-desc">한 줄에 한 거래: <b>날짜, 상호, 금액</b> (쉼표·탭·공백 모두 가능). 은행 앱 복사붙여넣기 그대로도 읽어요.</div>' +
      '<textarea id="pasteInput" class="paste-area" placeholder="예)&#10;2026-12-24, 가온마트, 128,500&#10;12.24 19:40 새봄카페 5,600원&#10;12/25&#9;다솜분식&#9;12,000&#10;12.26 가온마트 환불 -12,000" aria-label="CSV·텍스트 붙여넣기"></textarea>' +
      '<div class="paste-actions"><button type="button" class="btn soft" id="btnParsePaste">📥 붙여넣기 읽기</button><button type="button" class="btn soft" id="btnAddBlankRow">＋ 빈 줄 추가</button></div>' +
      (cap.parsedNote ? '<div class="parse-note' + (cap.parseWarn ? ' warn' : '') + '">' + esc(cap.parsedNote) + '</div>' : '') +
    '</section>';

    html += '<div id="gateWrap">' + gateHtml() + '</div>';

    html += '<section class="draft-block"><div class="draft-head"><span class="sec-title">인식된 항목 <span id="draftCount">' + cap.rows.length + '</span>줄</span><span class="sec-sub">칩을 눌러 분류 변경</span></div>' +
      '<div class="draft-legend">생활 · 특별제외 · 사업(현서중기) · 이체·취소 — 회색 이체 줄은 합계에서 빠지고, 취소·환불 줄은 마이너스로 반영돼요.</div>' +
      '<div id="draftRows">' + draftRowsHtml() + '</div></section>';
    return html;
  }
  function geminiBlockHtml() {
    var cap = state.capture;
    if (!geminiKey()) {
      return '<div class="gem-hint"><b>Gemini API 키가 없어요.</b> 키를 넣으면 캡처·PDF를 자동으로 읽어요. 지금은 아래 <b>CSV·텍스트 붙여넣기</b>나 <b>직접 줄 추가</b>로 똑같이 오차 0원 검증·반영할 수 있어요. ' +
        '<button type="button" class="link-btn" data-action="set-tab" data-tab="settings">설정에서 키 넣기 →</button></div>';
    }
    var disabled = (!cap.images.length || cap.busy) ? ' disabled' : '';
    return '<div class="gem-row"><button type="button" class="gem-btn" id="btnGemini" data-action="gemini-recognize"' + disabled + '>' +
      (cap.busy ? '✨ 인식 중…' : '✨ Gemini로 캡처·PDF 인식') + '</button>' +
      '<span class="gem-model">' + esc(geminiModel()) + '</span></div>' +
      (cap.error ? '<div class="gate-err" id="gemError">' + esc(cap.error) + '</div>' : '');
  }

  // ── 첨부(이미지 · PDF) 도우미 ──
  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n >= 1024 * 1024) {
      var mb = n / (1024 * 1024);
      return (mb >= 10 ? mb.toFixed(0) : mb.toFixed(1)) + 'MB';
    }
    if (n >= 1024) return Math.round(n / 1024) + 'KB';
    return Math.round(n) + 'B';
  }
  function attachmentKind(mime, name) {
    if (mime === 'application/pdf' || /\.pdf$/i.test(String(name || ''))) return 'pdf';
    if (mime && String(mime).indexOf('image/') === 0) return 'image';
    return '';
  }
  function attachmentSizeOf(im) {
    if (im && typeof im.size === 'number' && im.size > 0) return im.size;
    var s = (im && im.dataUrl) ? String(im.dataUrl) : '';
    var c = s.indexOf(',');
    return c > 0 ? Math.round((s.length - c - 1) * 3 / 4) : 0;
  }
  function attachmentTotalBytes() {
    return state.capture.images.reduce(function (acc, im) { return acc + attachmentSizeOf(im); }, 0);
  }
  function attachmentThumbHtml(im, i) {
    if (im.kind === 'pdf') {
      return '<div class="thumb thumb-pdf">' +
        '<button type="button" class="thumb-pdf-btn" data-action="view-cap-img" data-idx="' + i + '" aria-label="' + esc((im.name || 'PDF') + ' 보기') + '">' +
          '<span class="pdf-ico" aria-hidden="true">PDF</span>' +
          '<span class="pdf-meta"><span class="pdf-nm">' + esc(im.name || 'PDF') + '</span><span class="pdf-sz">' + esc(fmtBytes(attachmentSizeOf(im))) + '</span></span>' +
        '</button>' +
        '<button type="button" class="thumb-x" data-action="remove-cap-img" data-idx="' + i + '" aria-label="PDF 빼기">✕</button></div>';
    }
    return '<div class="thumb"><button type="button" data-action="view-cap-img" data-idx="' + i + '" aria-label="캡처 ' + (i + 1) + ' 확대" style="width:100%;height:100%"><img src="' + im.dataUrl + '" alt="캡처 ' + (i + 1) + '"></button>' +
      '<button type="button" class="thumb-x" data-action="remove-cap-img" data-idx="' + i + '" aria-label="이미지 빼기">✕</button></div>';
  }
  function refreshGateOnly() {
    var w = document.getElementById('gateWrap');
    if (w) w.innerHTML = gateHtml();
  }
  function refreshDraftBadgesDom() {
    var wrap = document.getElementById('draftRows');
    if (!wrap) return;
    var dup = draftDupFlags();
    var rows = state.capture.rows;
    $$('.draft-row', wrap).forEach(function (el) {
      var i = parseInt(el.getAttribute('data-idx'), 10);
      var r = rows[i]; if (!r) return;
      el.classList.toggle('is-dup', !!dup[i]);
      var b = el.querySelector('[data-badges]');
      if (b) b.innerHTML = draftBadgesHtml(r, dup[i]);
    });
    var cnt = document.getElementById('draftCount');
    if (cnt) cnt.textContent = String(rows.length);
  }
  function refreshCaptureDerived() { refreshGateOnly(); refreshDraftBadgesDom(); }
  function refreshGateAndBadges() { refreshCaptureDerived(); }

  function onCaptureFilesPicked(ev) {
    var input = ev.target;
    var files = Array.prototype.slice.call(input.files || []);
    if (!files.length) return;
    var cap = state.capture;
    var remain = MAX_IMAGES - cap.images.length;
    if (remain <= 0) { showToast('캡처·PDF는 최대 ' + MAX_IMAGES + '개까지예요'); input.value = ''; return; }
    var notes = [];
    var totalBytes = attachmentTotalBytes();
    var accepted = [];
    files.forEach(function (file, fi) {
      var name = file.name || ('파일 ' + (fi + 1));
      var kind = attachmentKind(file.type, name);
      if (!kind) { notes.push(name + ' — 이미지(JPG·PNG 등)나 PDF 파일만 올릴 수 있어요'); return; }
      if (file.size > MAX_FILE_BYTES) {
        notes.push(name + ' (' + fmtBytes(file.size) + ') — 파일 하나는 ' + fmtBytes(MAX_FILE_BYTES) + '까지예요. ' +
          (kind === 'pdf' ? 'PDF는 페이지를 나눠 저장하거나 용량을 줄여 다시 올려 주세요.' : '이미지를 줄여 다시 올려 주세요.'));
        return;
      }
      if (accepted.length >= remain) { notes.push('최대 ' + MAX_IMAGES + '개까지만 올릴 수 있어요 — ' + name + ' 제외'); return; }
      if (totalBytes + file.size > MAX_TOTAL_BYTES) {
        notes.push(name + ' (' + fmtBytes(file.size) + ') — 한 번에 올리는 전체 용량은 ' + fmtBytes(MAX_TOTAL_BYTES) + '까지예요. ' +
          (kind === 'pdf' ? '큰 PDF는 페이지를 나눠 올려 주세요.' : '큰 파일을 빼고 다시 올려 주세요.'));
        return;
      }
      totalBytes += file.size;
      accepted.push({ file: file, name: name, kind: kind });
    });
    if (!accepted.length) {
      cap.fileNote = notes.join(' / ');
      try { input.value = ''; } catch (e) {}
      showToast('올릴 수 없는 파일이에요');
      renderAll();
      return;
    }
    var pending = accepted.length, added = 0;
    function done() {
      if (pending > 0) return;
      try { input.value = ''; } catch (e) {}
      cap.fileNote = notes.join(' / ');
      if (added) {
        showToast(added + '개를 올렸어요' + (notes.length ? ' · ' + notes.length + '개 제외' : ''));
        cap.error = '';
        renderAll();
      } else {
        renderAll();
        showToast('파일을 읽지 못했어요');
      }
    }
    accepted.forEach(function (item, fi) {
      var file = item.file;
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = String(reader.result || '');
        if (item.kind === 'pdf' && dataUrl.indexOf('data:application/pdf') !== 0) {
          var comma = dataUrl.indexOf(',');
          if (comma > 0) dataUrl = 'data:application/pdf;base64,' + dataUrl.slice(comma + 1);
        }
        cap.images.push({
          id: 'att' + Date.now() + fi, name: item.name, kind: item.kind,
          mime: file.type || (item.kind === 'pdf' ? 'application/pdf' : ''),
          size: file.size || 0, dataUrl: dataUrl
        });
        added++; pending--; done();
      };
      reader.onerror = function () { notes.push(item.name + ' — 파일을 읽지 못했어요'); pending--; done(); };
      reader.readAsDataURL(file);
    });
  }

  function parsePasteIntoDraft() {
    var ta = document.getElementById('pasteInput');
    var text = ta ? ta.value : '';
    if (!text.trim()) { showToast('붙여넣을 내용을 입력해 주세요'); return; }
    var cap = state.capture;
    var year = parseInt(String(cap.monthKey).slice(0, 4), 10);
    var res = C.parseTransactionsText(text, { year: year, defaultCls: 'living' });
    if (!res.rows.length) {
      cap.parsedNote = '읽은 줄이 없어요. "날짜, 상호, 금액" 순서인지 확인해 주세요. (' + (res.skipped[0] ? res.skipped[0].reason : '형식 오류') + ')';
      cap.parseWarn = true;
      renderAll();
      return;
    }
    res.rows.forEach(function (r) { cap.rows.push(r); });
    cap.parsedNote = res.rows.length + '줄을 읽었어요' + (res.skipped.length ? ' · ' + res.skipped.length + '줄 건너뜀 (' + res.skipped[0].reason + ')' : '');
    cap.parseWarn = res.skipped.length > 0;
    renderAll();
    showToast(res.rows.length + '줄을 읽었어요');
  }
  function addBlankDraftRow() {
    var cap = state.capture;
    var today = todayStr();
    var defDate = today.slice(0, 7) === cap.monthKey ? today : (cap.monthKey + '-01');
    cap.rows.push({ date: defDate, merchant: '', amount: 0, cls: 'living', isCancel: false, isTransfer: false, note: '' });
    renderAll();
  }
  function onDraftFieldInput(ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var field = el.getAttribute('data-field');
    if (!field) return;
    var i = parseInt(el.getAttribute('data-idx'), 10);
    var row = state.capture.rows[i];
    if (!row) return;
    if (field === 'amount') {
      var n = C.parseAmountText(el.value);
      row.amount = n;
      el.value = n > 0 ? C.fmtNum(n) : '';
      refreshGateOnly();
    } else if (field === 'merchant') {
      row.merchant = el.value;
      refreshCaptureDerived();
    } else if (field === 'date') {
      if (C.isValidYMD(el.value)) { row.date = el.value; refreshGateOnly(); }
    }
  }
  function onDraftFieldChange(ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var field = el.getAttribute('data-field');
    var i = parseInt(el.getAttribute('data-idx'), 10);
    var row = state.capture.rows[i];
    if (!row) return;
    if (field === 'date') {
      if (C.isValidYMD(el.value)) { row.date = el.value; refreshGateOnly(); }
      else el.value = row.date;
    }
  }

  var GEMINI_PROMPT = '첨부한 것은 카드·은행 명세서(청구서/이용내역) 캡처 이미지 또는 PDF입니다. ' +
    'PDF는 여러 페이지일 수 있으니 첫 페이지부터 마지막 페이지까지 모든 거래 내역을 빠짐없이 읽으세요. ' +
    '같은 거래를 중복으로 넣지 말고, 보이는 글자만 근거로 아래 JSON 형식 하나만 답하세요. 다른 설명은 쓰지 마세요.\n' +
    '{"statementTotal": 0, "transactions": [{"date":"YYYY-MM-DD","merchant":"상호","amount":0,"isCancel":false,"isTransfer":false,"category":"생활","note":""}]}\n' +
    '규칙:\n' +
    '1) statementTotal은 청구서·명세서에 표시된 기준 총액(합계·결제예정금액 등)의 숫자만.\n' +
    '2) amount는 절대값 숫자(쉼표·원 없이). 마이너스/취소/환불 줄은 isCancel=true.\n' +
    '3) 내 계좌 간 이체, 적금 이동, 카드대금 출금 줄은 isTransfer=true.\n' +
    '4) category는 "생활" | "특별제외" | "사업" | "이체·취소" 중 하나. 현서중기 사업비는 "사업".\n' +
    '5) 날짜에 연도가 없으면 MM-DD 형식으로 적어도 됩니다. 금액이 흐리면 읽히는 값만 적으세요.\n' +
    '6) PDF의 페이지 머리글·합계·소계·안내문은 거래가 아니므로 transactions에 넣지 마세요.\n' +
    '7) 모든 페이지의 거래를 하나의 transactions 배열로 합쳐 반환하세요. 같은 날짜·상호·금액이라도 실제로 다른 거래면 각각 넣되, 페이지가 겹쳐 같은 거래가 반복된 경우에는 한 번만 넣으세요.';

  function recognizeWithGemini() {
    var cap = state.capture;
    var key = geminiKey();
    if (!key) { showToast('설정에서 Gemini API 키를 먼저 넣어 주세요'); return; }
    if (!cap.images.length) { showToast('캡처·PDF를 먼저 올려 주세요'); return; }
    if (cap.busy) return;
    if (attachmentTotalBytes() > MAX_TOTAL_BYTES) {
      cap.error = '첨부 용량이 ' + fmtBytes(MAX_TOTAL_BYTES) + '를 넘어 Gemini로 보낼 수 없어요. 큰 파일을 빼고 다시 올려 주세요.';
      renderAll();
      return;
    }
    cap.busy = true; cap.error = '';
    renderAll();
    var model = geminiModel();
    var opts = { year: parseInt(String(cap.monthKey).slice(0, 4), 10) };
    var totalSt = null, addedRows = [], skipped = 0, failed = '';
    var seq = Promise.resolve();
    state.capture.images.slice().forEach(function (img) {
      seq = seq.then(function () {
        var m = /^data:([^;]+);base64,(.*)$/.exec(img.dataUrl || '');
        if (!m) return null;
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) +
          ':generateContent?key=' + encodeURIComponent(key);
        var body = {
          contents: [{ parts: [{ text: GEMINI_PROMPT }, { inline_data: { mime_type: m[1], data: m[2] } }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0 }
        };
        return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
          .then(function (res) {
            if (!res.ok) return res.text().then(function (t) { throw new Error('HTTP ' + res.status + (t ? ' · ' + t.slice(0, 100) : '')); });
            return res.json();
          })
          .then(function (data) {
            var text = '';
            try { text = data.candidates[0].content.parts[0].text || ''; } catch (e) { text = ''; }
            if (!text) throw new Error('응답이 비어 있어요');
            var parsed = C.normalizeAiPayload(text, opts);
            if (!parsed.ok) throw new Error(parsed.error || '응답을 읽지 못했어요');
            if (parsed.statementTotal && !totalSt) totalSt = parsed.statementTotal;
            parsed.rows.forEach(function (r) { addedRows.push(r); });
            skipped += parsed.skipped || 0;
          })
          .catch(function (err) { failed = String((err && err.message) ? err.message : err); });
      });
    });
    seq.then(function () {
      state.capture.busy = false;
      if (failed) state.capture.error = 'Gemini 인식 실패: ' + failed + ' — 키·모델을 확인하거나 아래 붙여넣기·직접 입력을 써 주세요.';
      if (addedRows.length) {
        addedRows.forEach(function (r) { state.capture.rows.push(r); });
        if (totalSt && !C.parseAmountText(state.capture.statementInput)) state.capture.statementInput = String(totalSt);
        state.capture.parsedNote = 'Gemini가 캡처·PDF에서 ' + addedRows.length + '줄을 읽었어요' + (skipped ? ' (' + skipped + '줄 건너뜀)' : '');
        state.capture.parseWarn = false;
      }
      if (!failed && addedRows.length) showToast('Gemini로 ' + addedRows.length + '줄을 읽었어요');
      renderAll();
    });
  }

  function doCommitCapture() {
    var cap = state.capture;
    var total = C.parseAmountText(cap.statementInput);
    var chk = C.captureCheck(cap.rows, total);
    var can = chk.ok || (chk.status === 'diff' && cap.exceptionOk && chk.hasRows);
    if (!can) { showToast('오차 0원을 맞춰야 반영할 수 있어요'); return; }
    function doIt() {
      var now = Date.now();
      var txs = [];
      cap.rows.forEach(function (r, i) {
        var t = C.sanitizeTx({
          id: C.genId('t'), date: r.date, accountId: cap.accountId, merchant: r.merchant, amount: r.amount,
          cls: r.cls, isCancel: !!r.isCancel, isTransfer: !!r.isTransfer, who: cap.who, note: r.note || '',
          createdAt: now + i, updatedAt: now + i
        });
        if (t) txs.push(t);
      });
      if (!txs.length) { showToast('반영할 줄이 없어요'); return; }
      var parts = cap.monthKey.split('-');
      state.y = parseInt(parts[0], 10); state.m = parseInt(parts[1], 10) - 1;
      var accName = (C.findAccount(state.accounts, cap.accountId) || { name: cap.accountId }).name;
      state.capture.rows = []; state.capture.images = []; state.capture.statementInput = '';
      state.capture.parsedNote = ''; state.capture.exceptionOk = false; state.capture.error = ''; state.capture.fileNote = '';
      state.tab = 'summary';
      store.addMany(txs, { month: cap.monthKey, accountId: cap.accountId, total: total, updatedAt: now });
      showToast(accName + ' ' + txs.length + '줄을 ' + (state.m + 1) + '월 결산에 반영했어요');
      renderAll();
    }
    if (chk.status === 'diff') {
      openDialog({
        title: '차이가 있는 채로 반영할까요?',
        message: '기준 총액 ' + C.fmtWon(total) + '원과 활성 합계 ' + C.fmtWon(chk.sum) + '원의 차이가 ' + C.fmtSignedWon(chk.diff) + '이에요.\n예외 저장으로 표시하고 그대로 반영합니다.',
        buttons: [
          { label: '취소', style: 'ghost' },
          { label: '예외 저장으로 반영', style: 'danger', onClick: doIt }
        ]
      });
    } else doIt();
  }

  function bindCaptureHandlers() {
    var acc = document.getElementById('capAccount');
    if (acc) acc.addEventListener('change', function () { state.capture.accountId = this.value; refreshCaptureDerived(); });
    var monthEl = document.getElementById('capMonth');
    if (monthEl) monthEl.addEventListener('change', function () {
      if (C.isValidMonthKey(this.value)) state.capture.monthKey = this.value;
      refreshCaptureDerived();
    });
    var totalEl = document.getElementById('capTotal');
    if (totalEl) totalEl.addEventListener('input', function () {
      var n = C.parseAmountText(this.value);
      this.value = n > 0 ? C.fmtNum(n) : '';
      state.capture.statementInput = n > 0 ? String(n) : '';
      refreshGateOnly();
    });
    var files = document.getElementById('captureFiles');
    if (files) files.addEventListener('change', onCaptureFilesPicked);
    var parseBtn = document.getElementById('btnParsePaste');
    if (parseBtn) parseBtn.addEventListener('click', parsePasteIntoDraft);
    var addBtn = document.getElementById('btnAddBlankRow');
    if (addBtn) addBtn.addEventListener('click', addBlankDraftRow);
    var whoBox = document.getElementById('capWho');
    if (whoBox) whoBox.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-cap-who]') : null;
      if (!b) return;
      state.capture.who = b.getAttribute('data-cap-who');
      lsSet(LS.lastWho, state.capture.who);
      renderAll();
    });
    var draftRows = document.getElementById('draftRows');
    if (draftRows) {
      draftRows.addEventListener('input', onDraftFieldInput);
      draftRows.addEventListener('change', onDraftFieldChange);
    }
    var gateWrap = document.getElementById('gateWrap');
    if (gateWrap) gateWrap.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id === 'capExc') {
        state.capture.exceptionOk = !!ev.target.checked;
        refreshGateOnly();
      }
    });
  }

  var viewerBlobUrl = null;
  function dataUrlToBlob(dataUrl) {
    try {
      var m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl || '');
      if (!m) return null;
      var bin = atob(m[2]);
      var len = bin.length;
      var bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return new Blob([bytes], { type: m[1] });
    } catch (e) { return null; }
  }
  function openViewer(images, idx) {
    if (!images || !images.length) return;
    idx = Math.max(0, Math.min(images.length - 1, Number(idx) || 0));
    var im = images[idx];
    closeViewer();
    state.viewer = im;
    var root = document.getElementById('viewerRoot');
    if (im.kind === 'pdf') {
      var blob = dataUrlToBlob(im.dataUrl);
      var blobUrl = (blob && window.URL && window.URL.createObjectURL) ? window.URL.createObjectURL(blob) : '';
      viewerBlobUrl = blobUrl || null;
      root.innerHTML = '<div class="viewer" data-action="close-viewer" role="dialog" aria-modal="true" aria-label="PDF 보기">' +
        '<button type="button" class="viewer-close" data-action="close-viewer" aria-label="닫기">✕</button>' +
        (blobUrl
          ? '<div class="viewer-doc" data-action="noop"><object class="viewer-pdf" data="' + blobUrl + '" type="application/pdf">' +
            '<div class="viewer-fallback">이 브라우저에서는 PDF를 바로 그리지 못해요.<br>아래 <b>새 탭에서 열기</b>를 누르면 PDF 뷰어로 열려요.</div></object></div>' +
            '<div class="viewer-actions" data-action="noop"><a class="btn soft" href="' + blobUrl + '" target="_blank" rel="noopener">새 탭에서 열기</a></div>'
          : '<div class="viewer-cap">PDF를 열 수 없어요.</div>') +
        '<div class="viewer-cap">' + esc(im.name || 'PDF') + ' · ' + esc(fmtBytes(attachmentSizeOf(im))) + ' · 화면을 누르면 닫혀요</div></div>';
      document.body.classList.add('modal-open');
      return;
    }
    root.innerHTML = '<div class="viewer" data-action="close-viewer" role="dialog" aria-modal="true" aria-label="캡처 확대 보기">' +
      '<button type="button" class="viewer-close" data-action="close-viewer" aria-label="닫기">✕</button>' +
      '<img src="' + im.dataUrl + '" alt="캡처 확대">' +
      '<div class="viewer-cap">' + esc(im.name || ('캡처 ' + (idx + 1))) + ' · 화면을 누르면 닫혀요</div></div>';
    document.body.classList.add('modal-open');
  }
  function closeViewer() {
    state.viewer = null;
    var root = document.getElementById('viewerRoot');
    if (root) root.innerHTML = '';
    if (viewerBlobUrl) {
      try { window.URL.revokeObjectURL(viewerBlobUrl); } catch (e) {}
      viewerBlobUrl = null;
    }
    document.body.classList.remove('modal-open');
  }

  // ═══════════════ 8. 내역(ledger) 탭 ═══════════════
  function ledgerRowsHtml() {
    var mk = monthKeyNow();
    var monthList = state.txs.filter(function (t) { return t.date.slice(0, 7) === mk; });
    var filtered = C.filterTxs(monthList, state.ledger, state.accounts).sort(C.sortTxsNewestFirst);
    var sumActive = 0;
    filtered.forEach(function (t) { sumActive += C.rowContribution(t); });
    var meta = '<div class="ledger-meta" id="ledgerMeta"><span><b>' + filtered.length + '</b>건' +
      (filtered.length !== monthList.length ? ' / 전체 ' + monthList.length + '건' : '') + '</span>' +
      '<span>활성 합계 <b>' + C.fmtWon(sumActive) + '</b></span></div>';
    if (!monthList.length) {
      return meta + '<div class="empty-hint"><span>' + (state.m + 1) + '월에는 아직 내역이 없어요.</span>' +
        '<div class="empty-actions"><button type="button" class="btn primary" data-action="set-tab" data-tab="capture">📸 캡처·PDF로 반영</button>' +
        '<button type="button" class="btn soft" data-action="load-sample">샘플 데이터 보기</button></div></div>';
    }
    if (!filtered.length) {
      return meta + '<div class="empty-hint"><span>조건에 맞는 내역이 없어요.</span>' +
        '<button type="button" class="btn soft" data-action="clear-ledger-filter">필터 · 검색 지우기</button></div>';
    }
    return meta + filtered.map(ledgerRowHtml).join('');
  }
  function ledgerRowHtml(t) {
    var acc = C.findAccount(state.accounts, t.accountId);
    var cls = C.CLASS_MAP[t.cls] || C.CLASS_MAP.living;
    var who = C.WHO_MAP[t.who] || C.WHO_LIST[0];
    var d = C.parseYMD(t.date);
    var editing = state.ledger.editingId === t.id;
    var amtTxt = (t.isCancel ? '−' : '') + C.fmtWon(t.amount);
    var html = '<div class="lrow' + (t.isCancel ? ' is-cancel' : '') + '" data-id="' + esc(t.id) + '">' +
      '<div class="lrow-top"><span class="lr-date">' + (d.getMonth() + 1) + '/' + d.getDate() + '</span>' +
      '<span class="lr-mer">' + esc(t.merchant) + '</span>' +
      '<span class="lr-amt' + (t.isCancel ? ' cancel' : '') + '">' + amtTxt + '</span></div>' +
      (t.note ? '<div class="lr-note">' + esc(t.note) + '</div>' : '') +
      '<div class="lrow-mid">' +
        '<span class="lr-acct">' + esc(acc ? acc.name : t.accountId) + '</span>' +
        '<span class="lr-who" style="color:' + who.color + ';background:' + who.bg + '">' + who.label + '</span>' +
        '<button type="button" class="cls-chip c-' + cls.id + '" data-action="cycle-cls" data-id="' + esc(t.id) + '" aria-label="분류 바꾸기, 지금 ' + esc(cls.label) + '">' + esc(cls.label) + ' ↻</button>' +
        '<button type="button" class="lr-edit" data-action="edit-tx" data-id="' + esc(t.id) + '" aria-label="수정">✎</button>' +
        '<button type="button" class="lr-del" data-action="delete-tx" data-id="' + esc(t.id) + '" aria-label="삭제">🗑</button>' +
      '</div>' +
      (editing ? ledgerEditHtml(t) : '') +
      '</div>';
    return html;
  }
  function ledgerEditHtml(t) {
    return '<div class="ledit">' +
      '<div class="ledit-grid">' +
        '<input type="date" id="editDate" value="' + esc(t.date) + '" aria-label="날짜">' +
        '<input type="text" id="editAmount" inputmode="numeric" value="' + C.fmtNum(t.amount) + '" aria-label="금액">' +
        '<input type="text" id="editMerchant" class="full" value="' + esc(t.merchant) + '" aria-label="상호" maxlength="60">' +
        '<input type="text" id="editNote" class="full" value="' + esc(t.note || '') + '" placeholder="메모 (선택)" aria-label="메모" maxlength="80">' +
      '</div>' +
      '<div class="ledit-actions"><button type="button" class="btn ghost" data-action="cancel-edit">취소</button>' +
      '<button type="button" class="btn primary" data-action="save-edit" data-id="' + esc(t.id) + '">저장</button></div>' +
      '</div>';
  }
  function ledgerHtml() {
    var mk = monthKeyNow();
    var html = '<div class="tab-head"><h2 class="tab-title">내역 관리</h2><span class="tab-sub">' + mk + '</span></div>' + monthBarHtml();
    html += '<div class="ledger-toolbar">' +
      '<div class="search-box"><span class="search-icon" aria-hidden="true">🔍</span>' +
      '<input id="ledgerSearch" class="search-input" type="search" inputmode="search" placeholder="상호 · 메모 · 금액 검색" aria-label="내역 검색" maxlength="40" autocomplete="off" value="' + esc(state.ledger.q) + '">' +
      '<button type="button" id="ledgerClear" class="search-clear" aria-label="검색어 지우기"' + (state.ledger.q ? '' : ' hidden') + '>✕</button></div>' +
      '<button type="button" class="csv-btn" data-action="export-csv" aria-label="이번 달 내역 CSV 내보내기">⬇ CSV</button>' +
      '</div>';
    var clsChips = '<button type="button" class="lchip' + (state.ledger.cls === 'all' ? ' is-active' : '') + '" data-action="set-ledger-cls" data-cls="all" aria-pressed="' + (state.ledger.cls === 'all' ? 'true' : 'false') + '">전체</button>' +
      C.CLASSES.map(function (c) {
        var on = state.ledger.cls === c.id;
        return '<button type="button" class="lchip' + (on ? ' is-active' : '') + '" data-action="set-ledger-cls" data-cls="' + c.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
      }).join('');
    html += '<div class="lfilter-row" role="group" aria-label="분류 필터">' + clsChips + '</div>';
    var accOpts = '<option value="all">전체 계좌·카드</option>' + state.accounts.map(function (a) {
      return '<option value="' + esc(a.id) + '"' + (state.ledger.accountId === a.id ? ' selected' : '') + '>' + esc(a.name) + '</option>';
    }).join('');
    var whoOpts = '<button type="button" data-ledger-who="all" class="' + (state.ledger.who === 'all' ? 'is-active' : '') + '">전체</button>' +
      C.WHO_LIST.map(function (w) {
        return '<button type="button" data-ledger-who="' + w.id + '" class="' + (state.ledger.who === w.id ? 'is-active' : '') + '">' + w.label + '</button>';
      }).join('');
    html += '<div class="lfilter-row2">' +
      '<select id="ledgerAccount" class="acct-select" aria-label="계좌·카드 필터">' + accOpts + '</select>' +
      '<div class="who-seg light" id="ledgerWho" role="group" aria-label="올린 사람 필터">' + whoOpts + '</div>' +
      '</div>';
    html += '<div id="ledgerResults">' + ledgerRowsHtml() + '</div>';
    return html;
  }
  function bindLedgerHandlers() {
    var si = document.getElementById('ledgerSearch');
    if (si) si.addEventListener('input', function () {
      state.ledger.q = this.value;
      var c = document.getElementById('ledgerClear'); if (c) c.hidden = !this.value;
      var r = document.getElementById('ledgerResults'); if (r) r.innerHTML = ledgerRowsHtml();
    });
    var c = document.getElementById('ledgerClear');
    if (c) c.addEventListener('click', function () {
      state.ledger.q = '';
      if (si) { si.value = ''; si.focus(); }
      c.hidden = true;
      var r = document.getElementById('ledgerResults'); if (r) r.innerHTML = ledgerRowsHtml();
    });
    var acc = document.getElementById('ledgerAccount');
    if (acc) acc.addEventListener('change', function () { state.ledger.accountId = this.value; renderAll(); });
    var who = document.getElementById('ledgerWho');
    if (who) who.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-ledger-who]') : null;
      if (!b) return;
      state.ledger.who = b.getAttribute('data-ledger-who');
      renderAll();
    });
  }
  function cycleCls(id) {
    var t = null;
    state.txs.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;
    var idx = 0;
    C.CLASSES.forEach(function (c, i) { if (c.id === t.cls) idx = i; });
    var next = C.CLASSES[(idx + 1) % C.CLASSES.length];
    store.updateTx(id, { cls: next.id, updatedAt: Date.now() });
    showToast('분류 → ' + next.label);
  }
  function startEditTx(id) {
    state.ledger.editingId = id;
    renderAll();
    var el = document.getElementById('editAmount'); if (el) { try { el.focus(); } catch (e) {} }
  }
  function saveEditTx(id) {
    var dateEl = document.getElementById('editDate');
    var amtEl = document.getElementById('editAmount');
    var merEl = document.getElementById('editMerchant');
    var noteEl = document.getElementById('editNote');
    if (!dateEl || !amtEl || !merEl) return;
    if (!C.isValidYMD(dateEl.value)) { showToast('날짜를 확인해 주세요'); return; }
    var amount = C.parseAmountText(amtEl.value);
    if (!amount) { showToast('금액을 입력해 주세요'); shakeEl(amtEl); return; }
    var merchant = merEl.value.replace(/\s+/g, ' ').trim() || '(상호 없음)';
    var note = noteEl ? noteEl.value.trim().slice(0, 80) : '';
    state.ledger.editingId = null;
    store.updateTx(id, { date: dateEl.value, amount: amount, merchant: merchant, note: note, updatedAt: Date.now() });
    showToast('수정했어요');
    renderAll();
  }
  function deleteTx(id) {
    var t = null;
    state.txs.forEach(function (x) { if (x.id === id) t = x; });
    if (!t) return;
    openDialog({
      title: '이 내역을 삭제할까요?',
      message: t.date + ' · ' + t.merchant + ' · ' + C.fmtWon(t.amount) + '\n삭제하면 결산 합계와 검증 배지가 바로 다시 계산됩니다.',
      buttons: [
        { label: '취소', style: 'ghost' },
        {
          label: '삭제', style: 'danger',
          onClick: function () {
            store.removeTx(id);
            showToast('삭제했어요');
            renderAll();
          }
        }
      ]
    });
  }
  function exportCsv() {
    var mk = monthKeyNow();
    var monthList = state.txs.filter(function (t) { return t.date.slice(0, 7) === mk; });
    var list = C.filterTxs(monthList, state.ledger, state.accounts).sort(C.sortTxsOldestFirst);
    if (!list.length) { showToast('내보낼 내역이 없어요'); return; }
    downloadText(APP_TITLE + '-' + mk + '.csv', '\uFEFF' + C.buildCSV(list, state.accounts), 'text/csv');
    showToast(list.length + '건을 CSV로 내보냈어요');
  }

  // ═══════════════ 9. 설정 탭 ═══════════════
  function settingsHtml() {
    var keyStored = !!geminiKey();
    var syn = syncInfo();
    var html = '<div class="tab-head"><h2 class="tab-title">설정</h2><span class="tab-sub">v' + APP_VERSION + '</span></div><div class="settings-body">';

    // Gemini API 키
    html += '<section class="set-card" id="setGemini">' +
      '<div class="set-title"><span>🔑 Gemini API 키</span><span class="set-pill">브라우저에만 저장</span></div>' +
      '<div class="set-desc">키를 넣으면 캡처 사진을 브라우저에서 바로 Gemini로 읽어요. 키는 이 기기 <b>localStorage</b>에만 저장되고 GitHub·코드·JSON 백업에는 절대 들어가지 않아요.</div>' +
      '<div class="key-row"><input id="geminiKeyInput" type="password" placeholder="AIza… 새 키를 붙여넣기" aria-label="Gemini API 키" autocomplete="off" spellcheck="false"><button type="button" class="key-eye" id="geminiKeyEye" aria-label="키 보기">👁</button></div>' +
      '<div class="btn-grid"><button type="button" class="btn primary" id="btnSaveKey">키 저장</button><button type="button" class="btn ghost" id="btnDeleteKey">키 삭제</button></div>' +
      '<div class="set-hint' + (keyStored ? ' on' : '') + '" id="geminiKeyStatus">' + (keyStored ? '✓ 키 저장됨 · 캡처 탭에서 Gemini 인식 사용 가능' : '저장된 키 없음 · CSV·텍스트 붙여넣기/직접 입력 모드') + '</div>' +
      '<div class="inline-field"><label for="geminiModelInput">모델</label><input id="geminiModelInput" type="text" list="geminiModelList" value="' + esc(geminiModel()) + '" placeholder="gemini-2.5-flash" aria-label="Gemini 모델" spellcheck="false"><button type="button" class="mini-btn" id="btnSaveModel">저장</button></div>' +
      '<datalist id="geminiModelList"><option value="gemini-2.5-flash"></option><option value="gemini-2.5-flash-lite"></option><option value="gemini-2.5-pro"></option></datalist>' +
      '<div class="guide-warn" style="margin-top:10px">⚠ 카드번호·주민번호·계좌번호 전체가 보이는 화면은 올리지 마세요. <b>상호·금액만 보이게 가린 내역 화면</b>만 올리세요.</div>' +
      '<details class="guide"><summary>Google AI Studio에서 무료 API 키 발급 (1분)</summary><div class="guide-body"><ol>' +
        '<li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> 접속 (구글 계정 로그인)</li>' +
        '<li><b>Create API key</b> → 프로젝트 선택 → 키 복사</li>' +
        '<li>위 칸에 붙여넣고 <b>키 저장</b> → 캡처 탭에서 <b>✨ Gemini로 캡처 인식</b></li>' +
      '</ol>' +
      '<div style="margin-top:8px">무료 사용량 안에서 쓰고, 키는 언제든 여기서 삭제할 수 있어요. 삭제하면 이 브라우저에서 바로 지워집니다.</div>' +
      '</div></details>' +
      '</section>';

    // 계좌·카드
    html += '<section class="set-card" id="setAccounts">' +
      '<div class="set-title"><span>💳 계좌·카드 목록</span><span class="card-tag">' + state.accounts.length + '개</span></div>' +
      '<div class="set-desc">이름을 고치고 Enter(또는 칸 밖 클릭)하면 저장돼요. 결산·캡처 대상 목록에 바로 반영됩니다.</div>' +
      '<div id="acctRows">' + state.accounts.map(function (a) {
        return '<div class="set-acct-row"><i class="adot" style="background:' + esc(a.color) + '"></i>' +
          '<input type="text" data-account-id="' + esc(a.id) + '" value="' + esc(a.name) + '" maxlength="24" aria-label="계좌·카드 이름">' +
          '<button type="button" class="rm" data-action="del-account" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 삭제">✕</button></div>';
      }).join('') + '</div>' +
      '<div class="set-acct-add"><input id="newAcctName" type="text" maxlength="24" placeholder="새 계좌·카드 이름 (예: 토스뱅크)" aria-label="새 계좌·카드 이름"><button type="button" class="mini-btn" id="btnAddAcct">추가</button></div>' +
      '<div class="inline-field"><label for="hanaTargetInput">하나은행 실적 목표액</label><input id="hanaTargetInput" type="text" inputmode="numeric" value="' + (state.settings.hanaTarget > 0 ? C.fmtNum(state.settings.hanaTarget) : '') + '" placeholder="예: 2,000,000" aria-label="하나은행 실적 목표액"><button type="button" class="mini-btn" id="btnSaveHana">저장</button></div>' +
      '<div class="set-hint" id="hanaHint">' + (state.settings.hanaTarget > 0 ? '현재 목표 ' + C.fmtWon(state.settings.hanaTarget) + ' · 0원으로 저장하면 게이지를 숨겨요' : '목표액을 넣으면 결산 화면에 하나은행 실적 게이지가 나타나요') + '</div>' +
      '</section>';

    // Firebase 공유 상태
    html += '<section class="set-card" id="setSync">' +
      '<div class="set-title"><span>☁️ Firebase 공유 상태</span><span class="set-pill" style="' + (IS_FIREBASE ? '' : 'color:#fde047;background:var(--yellow-bg);border-color:rgba(250,204,21,.36)') + '">' + (IS_FIREBASE ? '실시간 부부 공유 모드' : '로컬 저장 모드') + '</span></div>' +
      '<div class="sync-row"><span class="sync-dot ' + syn.cls + '"></span><div style="min-width:0"><div class="sync-main" id="syncMain">' + esc(syn.main) + '</div><div class="sync-sub" id="syncSub">' + esc(syn.sub) + '</div></div></div>' +
      '<div class="id-row"><span>가정 ID</span><code id="householdIdText">' + esc(state.householdId || '—') + '</code><button type="button" class="mini-btn" id="btnCopyHid">복사</button></div>' +
      '<div class="sync-sub" style="margin-top:10px">config.js의 <code>firebaseConfig</code>가 비어 있으면 이 기기 로컬 저장, 채우면 같은 가족 코드로 들어온 두 기기가 1초 안에 실시간으로 공유돼요. Firestore 규칙은 <code>FIRESTORE_RULES.txt</code>를 그대로 붙여넣으세요.</div>' +
      '<details class="guide"><summary>Firebase 연결 순서 (README 참고)</summary><div class="guide-body"><ol>' +
        '<li>Firebase 콘솔 → 프로젝트 추가 → 웹 앱 등록 → <code>firebaseConfig</code> 복사</li>' +
        '<li><code>config.js</code>의 <code>firebaseConfig</code>에 붙여넣기 (공개되어도 되는 식별자)</li>' +
        '<li>Firestore Database 만들기 → <code>FIRESTORE_RULES.txt</code>의 <code>YOUR_HOUSEHOLD_ID</code>를 위 가정 ID로 바꿔 규칙 게시</li>' +
        '<li>두 기기에서 같은 가족 코드로 입장 → 이 카드가 <b>실시간 부부 공유 모드</b>로 바뀜</li>' +
      '</ol></div></details>' +
      (activeHash() ? '<div class="btn-grid"><button type="button" class="btn soft span2" id="btnLockNow">🔒 지금 잠그기</button></div>' : '') +
      '</section>';

    // 데이터
    html += '<section class="set-card" id="setData">' +
      '<div class="set-title"><span>💾 데이터 백업 · 샘플 · 초기화</span><span class="card-tag">' + state.txs.length + '건</span></div>' +
      '<div class="set-desc">JSON 백업에는 내역·계좌·기준 총액·확인 기록이 들어가고 <b>Gemini API 키는 들어가지 않아요</b>. 샘플은 가상 상호·가상 금액입니다.</div>' +
      '<div class="btn-grid">' +
        '<button type="button" class="btn soft" id="btnBackupJson">JSON 백업 저장</button>' +
        '<button type="button" class="btn soft" id="btnRestoreJson">JSON 복원</button>' +
        '<button type="button" class="btn soft" id="btnLoadSample">샘플 데이터 불러오기</button>' +
        '<button type="button" class="btn soft" id="btnClearSample">샘플만 지우기</button>' +
        '<button type="button" class="btn soft span2" id="btnCsvMonth">이번 달 CSV 내보내기</button>' +
      '</div>' +
      '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
      '<button type="button" class="btn danger-ghost block" id="btnResetAll" style="margin-top:9px">전체 데이터 초기화</button>' +
      '<div class="set-hint" id="setDataSummary">저장된 내역 ' + state.txs.length + '건 · 기준 명세 ' + Object.keys(state.statements).length + '개 · 계좌·카드 ' + state.accounts.length + '개</div>' +
      '</section>';

    html += '<div class="app-info">' + esc(APP_TITLE) + ' v' + APP_VERSION + '<br>내역은 이 기기 또는 내 Firebase에만 저장됩니다 · 오프라인 지원</div></div>';
    return html;
  }

  function accountHasData(accId) {
    var hasTx = state.txs.some(function (t) { return t.accountId === accId; });
    var hasSt = Object.keys(state.statements).some(function (k) { return k.slice(12) === accId; });
    return hasTx || hasSt;
  }
  function deleteAccount(accId) {
    var acc = C.findAccount(state.accounts, accId);
    if (!acc) return;
    if (state.accounts.length <= 1) { showToast('계좌·카드가 하나만 남으면 삭제할 수 없어요'); return; }
    var fallback = (accId !== 'fixed' && C.findAccount(state.accounts, 'fixed')) ? 'fixed' : null;
    if (!fallback) {
      for (var i = 0; i < state.accounts.length; i++) {
        if (state.accounts[i].id !== accId) { fallback = state.accounts[i].id; break; }
      }
    }
    var data = accountHasData(accId);
    var fbName = (C.findAccount(state.accounts, fallback) || { name: fallback }).name;
    var msg = data
      ? '이 계좌의 거래·기준 명세가 있어요. 삭제하면 "' + fbName + '"(으)로 옮겨집니다.\n기존 내역은 지워지지 않아요.'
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
            renderAll();
          }
        }
      ]
    });
  }

  function bindSettingsHandlers() {
    var keyInput = document.getElementById('geminiKeyInput');
    var keyEye = document.getElementById('geminiKeyEye');
    if (keyEye) keyEye.addEventListener('click', function () {
      var show = keyInput.type === 'password';
      keyInput.type = show ? 'text' : 'password';
      keyEye.textContent = show ? '🙈' : '👁';
    });
    var btnSaveKey = document.getElementById('btnSaveKey');
    if (btnSaveKey) btnSaveKey.addEventListener('click', function () {
      var v = keyInput.value.trim();
      if (v.length < 8) { showToast('API 키를 붙여넣어 주세요'); shakeEl(keyInput); keyInput.focus(); return; }
      lsSet(LS.geminiKey, v);
      lsSet('geminiApiKey', v);
      keyInput.value = '';
      renderAll();
      showToast('Gemini API 키를 저장했어요 (이 브라우저에만)');
    });
    var btnDelKey = document.getElementById('btnDeleteKey');
    if (btnDelKey) btnDelKey.addEventListener('click', function () {
      lsRemove(LS.geminiKey);
      lsRemove('geminiApiKey');
      renderAll();
      showToast('Gemini API 키를 삭제했어요');
    });
    var btnSaveModel = document.getElementById('btnSaveModel');
    if (btnSaveModel) btnSaveModel.addEventListener('click', function () {
      var mi = document.getElementById('geminiModelInput');
      var v = (mi.value || '').trim() || DEFAULT_GEMINI_MODEL;
      lsSet(LS.geminiModel, v);
      renderAll();
      showToast('모델을 저장했어요: ' + v);
    });

    // 계좌 이름 변경 (change = blur/Enter)
    var acctWrap = document.getElementById('acctRows');
    if (acctWrap) acctWrap.addEventListener('change', function (ev) {
      var inp = ev.target;
      if (!inp || !inp.getAttribute) return;
      var id = inp.getAttribute('data-account-id');
      if (!id) return;
      var name = String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 24);
      var cur = C.findAccount(state.accounts, id);
      if (!cur) return;
      if (!name) { inp.value = cur.name; showToast('이름은 비울 수 없어요'); return; }
      if (name === cur.name) return;
      var next = state.accounts.map(function (a) { return a.id === id ? Object.assign({}, a, { name: name }) : a; });
      store.setAccounts(next);
      showToast('이름을 "' + name + '"(으)로 바꿨어요');
    });
    var btnAdd = document.getElementById('btnAddAcct');
    if (btnAdd) btnAdd.addEventListener('click', function () {
      var inp = document.getElementById('newAcctName');
      var name = String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (!name) { showToast('새 계좌·카드 이름을 입력해 주세요'); shakeEl(inp); inp.focus(); return; }
      var id = 'acc' + Math.random().toString(36).slice(2, 8);
      var color = C.ACCOUNT_COLORS[state.accounts.length % C.ACCOUNT_COLORS.length];
      var next = state.accounts.concat([{ id: id, name: name, kind: 'card', color: color }]);
      store.setAccounts(next);
      showToast('"' + name + '"을(를) 추가했어요');
    });
    var btnHana = document.getElementById('btnSaveHana');
    if (btnHana) btnHana.addEventListener('click', function () {
      var inp = document.getElementById('hanaTargetInput');
      var n = C.parseAmountText(inp.value);
      store.setHanaTarget(n);
      showToast(n > 0 ? '하나은행 실적 목표를 ' + C.fmtWon(n) + '(으)로 저장했어요' : '하나은행 실적 목표를 비웠어요');
    });
    var hanaInput = document.getElementById('hanaTargetInput');
    if (hanaInput) hanaInput.addEventListener('input', function () {
      var n = C.parseAmountText(this.value);
      this.value = n > 0 ? C.fmtNum(n) : '';
    });

    var btnCopy = document.getElementById('btnCopyHid');
    if (btnCopy) btnCopy.addEventListener('click', function () {
      if (!state.householdId) { showToast('가정 ID가 아직 없어요'); return; }
      copyText(state.householdId, '가정 ID를 복사했어요');
    });
    var btnLock = document.getElementById('btnLockNow');
    if (btnLock) btnLock.addEventListener('click', function () { lockNow(); });

    var btnBackup = document.getElementById('btnBackupJson');
    if (btnBackup) btnBackup.addEventListener('click', exportBackup);
    var btnRestore = document.getElementById('btnRestoreJson');
    if (btnRestore) btnRestore.addEventListener('click', function () { document.getElementById('restoreFile').click(); });
    var restoreFile = document.getElementById('restoreFile');
    if (restoreFile) restoreFile.addEventListener('change', function () {
      var input = this;
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () { handleRestoreText(String(reader.result || '')); };
      reader.onerror = function () { showToast('파일을 읽지 못했어요'); };
      reader.readAsText(file, 'utf-8');
      input.value = '';
    });
    var btnLoadSample = document.getElementById('btnLoadSample');
    if (btnLoadSample) btnLoadSample.addEventListener('click', loadSample);
    var btnClearSample = document.getElementById('btnClearSample');
    if (btnClearSample) btnClearSample.addEventListener('click', clearSample);
    var btnCsv = document.getElementById('btnCsvMonth');
    if (btnCsv) btnCsv.addEventListener('click', exportCsv);
    var btnReset = document.getElementById('btnResetAll');
    if (btnReset) btnReset.addEventListener('click', confirmResetAll);
  }

  function exportBackup() {
    if (IS_FIREBASE && state.sync.status === 'connecting') { showToast('아직 동기화 중이에요. 잠시 후 다시 시도해 주세요'); return; }
    var data = C.buildBackup(state);
    downloadText(APP_TITLE + '-백업-' + todayStr() + '.json', JSON.stringify(data, null, 2), 'application/json');
    showToast('백업 파일을 저장했어요 (' + data.txs.length + '건)');
  }
  function handleRestoreText(text) {
    var res = C.parseBackup(text);
    if (!res.ok) { openDialog({ title: '복원할 수 없어요', message: res.error, buttons: [{ label: '확인', style: 'primary' }] }); return; }
    if (!res.txs.length && !Object.keys(res.statements).length) {
      openDialog({ title: '복원할 내용이 없어요', message: '백업 파일에 내역이나 기준 명세가 들어 있지 않아요.', buttons: [{ label: '확인', style: 'primary' }] });
      return;
    }
    var msg = '백업에서 내역 ' + res.txs.length + '건과 기준 명세 ' + Object.keys(res.statements).length + '개를 불러옵니다.\n지금 장부에는 내역 ' + state.txs.length + '건이 있어요.';
    if (res.skipped > 0) msg += '\n형식이 맞지 않는 ' + res.skipped + '건은 건너뜁니다.';
    openDialog({
      title: '백업에서 복원',
      message: msg,
      buttons: [
        { label: '취소', style: 'ghost' },
        {
          label: '기존 내역에 합치기', style: 'soft',
          onClick: function () {
            var map = {}; state.txs.forEach(function (t) { map[t.id] = t; });
            res.txs.forEach(function (t) { map[t.id] = t; });
            var txs = Object.keys(map).map(function (k) { return map[k]; });
            var statements = Object.assign({}, state.statements, res.statements);
            var confirms = Object.assign({}, state.confirms, res.confirms);
            store.replaceAll({ accounts: state.accounts, txs: txs, statements: statements, confirms: confirms, settings: { hanaTarget: res.hanaTarget || state.settings.hanaTarget } });
            showToast('내역을 합쳤어요 (' + res.txs.length + '건)');
            renderAll();
          }
        },
        {
          label: '백업으로 덮어쓰기', style: 'primary',
          onClick: function () {
            store.replaceAll({ accounts: res.accounts, txs: res.txs, statements: res.statements, confirms: res.confirms, settings: { hanaTarget: res.hanaTarget } });
            showToast('백업으로 덮어썼어요 (' + res.txs.length + '건)');
            renderAll();
          }
        }
      ]
    });
  }

  function loadSample() {
    var mk = monthKeyNow();
    var sample = C.buildSampleData(mk, Date.now());
    function merge() {
      var txs = state.txs.filter(function (t) { return !t.sample; }).concat(sample.txs);
      var accounts = state.accounts.slice();
      var have = {};
      accounts.forEach(function (a) { have[a.id] = true; });
      sample.accounts.forEach(function (a) { if (!have[a.id]) { accounts.push(a); have[a.id] = true; } });
      var statements = {};
      Object.keys(state.statements).forEach(function (k) {
        var v = state.statements[k];
        if (!(v && v.sample) && !k.startsWith(mk + '|')) statements[k] = v;
      });
      Object.keys(sample.statements).forEach(function (k) { statements[k] = sample.statements[k]; });
      var confirms = {};
      Object.keys(state.confirms).forEach(function (m) {
        var c = state.confirms[m];
        if (!(c && c.sample)) confirms[m] = c;
      });
      Object.keys(sample.confirms).forEach(function (m) { confirms[m] = sample.confirms[m]; });
      var ht = state.settings.hanaTarget > 0 ? state.settings.hanaTarget : sample.hanaTarget;
      store.replaceAll({ accounts: accounts, txs: txs, statements: statements, confirms: confirms, settings: { hanaTarget: ht } });
      showToast('가상 샘플 데이터를 불러왔어요');
    }
    if (state.txs.length || Object.keys(state.statements).length) {
      openDialog({
        title: '샘플 데이터 불러오기',
        message: '기존 내역 ' + state.txs.length + '건은 그대로 두고, 이번 달 가상 샘플을 추가합니다.\n샘플은 실제 개인정보·실제 금액이 아니며 "샘플만 지우기"로 언제든 뺄 수 있어요.',
        buttons: [{ label: '취소', style: 'ghost' }, { label: '샘플 불러오기', style: 'primary', onClick: merge }]
      });
    } else merge();
  }
  function clearSample() {
    var hasSample = state.txs.some(function (t) { return t.sample; }) ||
      Object.keys(state.statements).some(function (k) { return state.statements[k] && state.statements[k].sample; });
    if (!hasSample) { showToast('지울 샘플 데이터가 없어요'); return; }
    var txs = state.txs.filter(function (t) { return !t.sample; });
    var statements = {};
    Object.keys(state.statements).forEach(function (k) {
      if (!(state.statements[k] && state.statements[k].sample)) statements[k] = state.statements[k];
    });
    var confirms = {};
    Object.keys(state.confirms).forEach(function (m) {
      if (!(state.confirms[m] && state.confirms[m].sample)) confirms[m] = state.confirms[m];
    });
    store.replaceAll({ accounts: state.accounts, txs: txs, statements: statements, confirms: confirms, settings: state.settings });
    showToast('샘플 데이터만 지웠어요');
  }
  function confirmResetAll() {
    var n = state.txs.length;
    var msg = (IS_FIREBASE
      ? 'Firebase에 동기화된 내역 ' + n + '건, 기준 명세, 확인 기록을 모두 지웁니다. 부부 두 기기에서 사라지며 되돌릴 수 없어요.'
      : '이 기기에 저장된 내역 ' + n + '건, 기준 명세, 확인 기록을 모두 지웁니다. 되돌릴 수 없어요.')
      + '\n계좌·카드 목록은 기본값으로 되돌아가고, 가족 비밀번호는 그대로예요.';
    openDialog({
      title: '전체 데이터 초기화',
      message: msg,
      buttons: [
        { label: '취소', style: 'ghost' },
        {
          label: '모두 삭제', style: 'danger',
          onClick: function () {
            store.clearAll();
            showToast('모두 초기화했어요');
            renderAll();
          }
        }
      ]
    });
  }

  // ═══════════════ 10. 다이얼로그 · 이벤트 ═══════════════
  function openDialog(opts) {
    state.dialog = opts;
    var buttons = opts.buttons || [{ label: '확인', style: 'primary' }];
    var btns = buttons.map(function (b, i) {
      return '<button type="button" class="btn ' + (b.style || 'soft') + '" data-dialog-idx="' + i + '">' + C.escapeHtml(b.label) + '</button>';
    }).join('');
    var root = document.getElementById('dialogRoot');
    root.innerHTML = '<div class="dialog-backdrop"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialogTitle">' +
      '<h2 class="dialog-title" id="dialogTitle">' + C.escapeHtml(opts.title || '') + '</h2>' +
      '<p class="dialog-msg">' + C.escapeHtml(opts.message || '') + '</p>' +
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
  }
  function closeDialog() {
    state.dialog = null;
    var root = document.getElementById('dialogRoot');
    if (root) root.innerHTML = '';
  }

  function onDocumentClick(ev) {
    var t = ev.target;
    if (t && t.getAttribute && t.getAttribute('data-backdrop') !== null) return;
    var el = (t && t.closest) ? t.closest('[data-action]') : null;
    if (!el) return;
    var act = el.getAttribute('data-action');
    switch (act) {
      case 'set-tab':
        setTab(el.getAttribute('data-tab'));
        break;
      case 'prev-month': shiftMonth(-1); break;
      case 'next-month': shiftMonth(1); break;
      case 'today': goToday(); break;
      case 'load-sample': loadSample(); break;
      case 'open-acct': {
        var id = el.getAttribute('data-id');
        state.ledger.accountId = id;
        state.ledger.cls = 'all'; state.ledger.who = 'all'; state.ledger.q = '';
        state.ledger.editingId = null;
        setTab('ledger');
        break;
      }
      case 'toggle-confirm':
        toggleConfirm(el.getAttribute('data-who'));
        break;
      case 'pick-images': {
        var fi = document.getElementById('captureFiles');
        if (fi) fi.click();
        break;
      }
      case 'view-cap-img':
        openViewer(state.capture.images, parseInt(el.getAttribute('data-idx'), 10));
        break;
      case 'close-viewer':
        closeViewer();
        break;
      case 'remove-cap-img': {
        var ri = parseInt(el.getAttribute('data-idx'), 10);
        if (!isNaN(ri)) state.capture.images.splice(ri, 1);
        renderAll();
        break;
      }
      case 'gemini-recognize':
        recognizeWithGemini();
        break;
      case 'set-cls': {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var clsId = el.getAttribute('data-cls');
        var row = state.capture.rows[idx];
        if (!row) break;
        row.cls = clsId;
        var rowEl = el.closest ? el.closest('.draft-row') : null;
        if (rowEl) {
          $$('.dchip', rowEl).forEach(function (b) {
            var on = b.getAttribute('data-cls') === clsId;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        }
        refreshGateAndBadges();
        break;
      }
      case 'del-row': {
        var di = parseInt(el.getAttribute('data-idx'), 10);
        if (!isNaN(di)) state.capture.rows.splice(di, 1);
        renderAll();
        break;
      }
      case 'commit-capture':
        doCommitCapture();
        break;
      case 'set-ledger-cls':
        state.ledger.cls = el.getAttribute('data-cls');
        state.ledger.editingId = null;
        renderAll();
        break;
      case 'clear-ledger-filter':
        state.ledger.q = ''; state.ledger.accountId = 'all'; state.ledger.cls = 'all'; state.ledger.who = 'all';
        renderAll();
        break;
      case 'cycle-cls':
        cycleCls(el.getAttribute('data-id'));
        break;
      case 'edit-tx':
        startEditTx(el.getAttribute('data-id'));
        break;
      case 'cancel-edit':
        state.ledger.editingId = null;
        renderAll();
        break;
      case 'save-edit':
        saveEditTx(el.getAttribute('data-id'));
        break;
      case 'delete-tx':
        deleteTx(el.getAttribute('data-id'));
        break;
      case 'export-csv':
        exportCsv();
        break;
      case 'del-account':
        deleteAccount(el.getAttribute('data-id'));
        break;
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.self !== window.top) return;
    try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
  }

  // ═══════════════ 11. 부팅 ═══════════════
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
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      if (state.viewer) closeViewer();
      else if (state.dialog) closeDialog();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.unlocked) renderAll();
    });
    if (document.readyState === 'complete') registerServiceWorker();
    else window.addEventListener('load', registerServiceWorker);
    boot();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
