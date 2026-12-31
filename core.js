/* MYS가계부 v25 — 공용 순수 로직 (DOM 없음)
 * index.html에서 config.js 다음, app.js 앞에 로드됩니다.
 * 브라우저(window.FL_CORE)와 단위 테스트(Python/브라우저)에서 그대로 씁니다.
 *
 * v25: '🏦 대출이자' 카테고리 추가 — 대출이자·대출원리금·원리금·이자납입·이자상환·대출상환·주담대·주택담보·
 *      전세대출·신용대출·마이너스통장·마통이자·대출을 묶고 세금 다음·보험 앞에 둡니다.
 *      새로 읽은 줄은 고정비(fixed)로 기본 제안하고, 수정 시트에서 '대출이자'를 고르면 생활 → 고정비.
 * v24: '🏛️ 세금' 카테고리 추가 — 자동차세·재산세·취득세·등록면허세·주민세·지방세·국세·종합소득세·종소세·
 *      부가가치세·부가세·소득세·원천세·세금·세무서·위택스·이택스·wetax·etax·홈택스·hometax·국세청을 묶고
 *      관리비 다음·보험 앞에 둡니다. 개인(생활·고정)일 수도 사업(부가세·종소세)일 수도 있어 자동 고정비 제안은 하지 않습니다.
 * v22: '🏠 관리비' 카테고리 추가 — 관리비·아파트관리비·관리사무소·아파트아이, 전기요금(한국전력·한전),
 *      도시가스(예스코·코원에너지·삼천리), 수도요금(상하수도)을 묶고 새로 읽은 줄은 고정비(fixed)로 기본 제안.
 * 핵심 규칙 (v20)
 *  - 총지출 = 순 생활비(living) + 고정비(fixed) + 사업지출비(business)
 *      · 제외(special) · 이체·카드대금·취소(transfer)는 총지출에서 빠짐
 *  - 홈 미니 3칸(적금 savingsTotal · 배달 deliveryTotal · 유류비 fuelTotal)은
 *      이번 달 제외·이체·취소 줄을 뺀 카테고리 합계 — 총지출에 다시 더하지 않는 교차 요약
 *  - 합계 대조 검증: 기준 총액(statementTotal) vs 추출된 활성 항목 합계
 *      · 활성 합계 = Σ(생활/고정비/특별제외/사업 금액) − Σ(취소·환불 금액)
 *      · 이체(내 계좌 간 · 카드대금) 줄은 합계에서 제외
 *  - 취소/환불 줄은 음수로 반영(명세서 총액은 취소 반영 후 금액이므로)
 */
(function (root) {
  'use strict';

  var APP_ID = 'family-ledger';
  var BACKUP_VERSION = 2;
  var MAX_AMOUNT = 999999999999; // 999,999,999,999원

  // ---------- 누가 (업로더) ----------
  var WHO_LIST = [
    { id: 'my', label: 'MY', color: '#60a5fa', bg: 'rgba(96,165,250,.16)' },
    { id: 'wife', label: 'YS', color: '#f472b6', bg: 'rgba(244,114,182,.16)' }
  ];
  var WHO_MAP = { my: WHO_LIST[0], wife: WHO_LIST[1] };

  // ---------- 분류 (1탭 칩) ----------
  // v19: 총지출 = 순 생활비(living) + 고정비(fixed) + 사업지출비(business)
  //      special(제외) · transfer(이체·취소)는 총지출에서 빠집니다.
  var CLASSES = [
    { id: 'living', label: '순 생활비', short: '생활', color: '#4ade80', emoji: '🏠' },
    { id: 'fixed', label: '고정비', short: '고정', color: '#60a5fa', emoji: '📌' },
    { id: 'business', label: '사업지출비', short: '사업', color: '#c084fc', emoji: '🏗️' },
    { id: 'special', label: '제외', short: '제외', color: '#94a3b8', emoji: '✨' },
    { id: 'transfer', label: '이체·취소', short: '이체·취소', color: '#64748b', emoji: '🔁' }
  ];
  var CLASS_MAP = {};
  CLASSES.forEach(function (c) { CLASS_MAP[c.id] = c; });

  // ---------- 기본 계좌·카드 ----------
  var DEFAULT_ACCOUNTS = [
    { id: 'kbank', name: 'K뱅크', kind: 'bank', color: '#facc15' },
    { id: 'kb', name: '국민', kind: 'card', color: '#fbbf24' },
    { id: 'hyundai', name: '현대카드', kind: 'card', color: '#60a5fa' },
    { id: 'hana', name: '하나은행', kind: 'bank', color: '#34d399' },
    { id: 'samsung', name: '삼성카드', kind: 'card', color: '#818cf8' },
    { id: 'wife', name: 'YS 계좌', kind: 'bank', color: '#f472b6' },
    { id: 'fixed', name: '고정비·기타', kind: 'etc', color: '#94a3b8' }
  ];
  var ACCOUNT_KINDS = ['card', 'bank', 'etc'];
  var ACCOUNT_COLORS = ['#facc15', '#fbbf24', '#60a5fa', '#34d399', '#818cf8', '#f472b6', '#f87171', '#c084fc', '#94a3b8'];

  // ---------- 숫자 · 금액 포맷 ----------
  function fmtNum(n) {
    var v = Math.round(Number(n) || 0);
    var neg = v < 0;
    var s = String(Math.abs(v));
    var out = '';
    var i;
    for (i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ',';
      out += s.charAt(i);
    }
    return (neg ? '-' : '') + out;
  }
  function fmtWon(n) {
    return fmtNum(n) + '원';
  }
  function fmtSignedWon(n) {
    var v = Math.round(Number(n) || 0);
    if (v > 0) return '+' + fmtNum(v) + '원';
    if (v < 0) return '-' + fmtNum(-v) + '원';
    return '0원';
  }
  function fmtPercent(part, total) {
    if (!total || total <= 0 || !part || part <= 0) return '0%';
    var p = part / total * 100;
    var r = Math.round(p);
    if (r === 0) return '<1%';
    return r + '%';
  }
  function fmtTime(ms) {
    var t = Number(ms);
    if (!isFinite(t) || t <= 0) return '';
    var d = new Date(t);
    var h = d.getHours(), mi = d.getMinutes();
    var ap = h < 12 ? '오전' : '오후';
    var hh = h % 12;
    if (hh === 0) hh = 12;
    return ap + ' ' + hh + ':' + pad2(mi);
  }
  // 결산 확인 시각: 12/31 13:40
  function fmtDateTime(ms) {
    var t = Number(ms);
    if (!isFinite(t) || t <= 0) return '';
    var d = new Date(t);
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  // 금액 입력 문자열 → 정수 (콤마·문자 제거, 최대 12자리)
  function parseAmountText(text) {
    var digits = String(text == null ? '' : text).replace(/[^0-9]/g, '').slice(0, 12);
    var n = digits ? parseInt(digits, 10) : 0;
    if (!isFinite(n) || n < 0) n = 0;
    return Math.min(n, MAX_AMOUNT);
  }

  // ---------- 날짜 ----------
  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }
  function toYMD(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function todayYMD(now) {
    return toYMD(now || new Date());
  }
  function isValidYMD(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-');
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }
  function parseYMD(s) {
    var p = s.split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }
  function monthKey(y, m0) {
    return y + '-' + pad2(m0 + 1);
  }
  function isValidMonthKey(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}$/.test(s) && (function () {
      var m = parseInt(s.slice(5, 7), 10);
      return m >= 1 && m <= 12;
    })();
  }
  function monthOf(dateStr) {
    return typeof dateStr === 'string' ? dateStr.slice(0, 7) : '';
  }
  // 거래의 귀속 월(YYYY-MM): 명세서에서 담은 거래는 billingMonth, 그 외(수동·샘플·기존 거래)는 결제일 date의 월.
  function txMonth(t) {
    if (t && typeof t.billingMonth === 'string' && isValidMonthKey(t.billingMonth)) return t.billingMonth;
    return (t && typeof t.date === 'string') ? t.date.slice(0, 7) : '';
  }
  function monthTransactions(txs, month) {
    return (txs || []).filter(function (t) { return t && txMonth(t) === month; });
  }
  function prevMonthKey(mk) {
    var y = parseInt(mk.slice(0, 4), 10), m = parseInt(mk.slice(5, 7), 10) - 1;
    m--; if (m < 0) { m = 11; y--; }
    return monthKey(y, m);
  }
  function nextMonthKey(mk) {
    var y = parseInt(mk.slice(0, 4), 10), m = parseInt(mk.slice(5, 7), 10) - 1;
    m++; if (m > 11) { m = 0; y++; }
    return monthKey(y, m);
  }
  function monthLabelKo(mk) {
    if (!isValidMonthKey(mk)) return mk;
    return parseInt(mk.slice(0, 4), 10) + '년 ' + parseInt(mk.slice(5, 7), 10) + '월';
  }
  function daysInMonth(y, m0) {
    return new Date(y, m0 + 1, 0).getDate();
  }

  // ---------- 해시 / 설정 ----------
  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(str) {
    var out = [], i, c, c2;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
          c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
          i++;
        }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  function sha256Hex(input) {
    var bytes = utf8Bytes(String(input == null ? '' : input));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
      (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64);
    var i, j, a, b, c, d, e, f, g, h, s0, s1, ch, maj, t1, t2, w15, w2;

    for (i = 0; i < bytes.length; i += 64) {
      for (j = 0; j < 16; j++) {
        w[j] = ((bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3]) | 0;
      }
      for (j = 16; j < 64; j++) {
        w15 = w[j - 15]; w2 = w[j - 2];
        s0 = ((w15 >>> 7) | (w15 << 25)) ^ ((w15 >>> 18) | (w15 << 14)) ^ (w15 >>> 3);
        s1 = ((w2 >>> 17) | (w2 << 15)) ^ ((w2 >>> 19) | (w2 << 13)) ^ (w2 >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      a = H[0]; b = H[1]; c = H[2]; d = H[3]; e = H[4]; f = H[5]; g = H[6]; h = H[7];
      for (j = 0; j < 64; j++) {
        s1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        ch = (e & f) ^ (~e & g);
        t1 = (h + s1 + ch + SHA256_K[j] + w[j]) | 0;
        s0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        maj = (a & b) ^ (a & c) ^ (b & c);
        t2 = (s0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var hex = '';
    for (i = 0; i < 8; i++) {
      var part = (H[i] >>> 0).toString(16);
      while (part.length < 8) part = '0' + part;
      hex += part;
    }
    return hex;
  }

  function normalizeHash(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(s) ? s : '';
  }
  function deriveHouseholdId(hash) {
    var h = normalizeHash(hash);
    return h ? h.slice(0, 20) : '';
  }
  function normalizeFirebaseConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return null;
    var need = ['apiKey', 'projectId', 'appId'], i;
    for (i = 0; i < need.length; i++) {
      var k = need[i];
      if (typeof cfg[k] !== 'string' || !cfg[k].trim()) return null;
    }
    var out = {};
    Object.keys(cfg).forEach(function (key) {
      var v = cfg[key];
      if (typeof v === 'string' && v.trim()) out[key] = v.trim();
    });
    return (out.apiKey && out.projectId && out.appId) ? out : null;
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function genId(prefix) {
    return (prefix || 't') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // ---------- 계좌·카드 정규화 ----------
  function sanitizeAccount(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var name = String(raw.name == null ? '' : raw.name).replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!name) return null;
    // v10: 표시 이름만 '배우자 계좌' → 'YS 계좌' (id 'wife'와 저장 데이터는 그대로)
    if (name === '배우자 계좌' && raw.id === 'wife') name = 'YS 계좌';
    var id = typeof raw.id === 'string' ? raw.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 32) : '';
    if (!id) id = 'acc' + Math.random().toString(36).slice(2, 8);
    var kind = ACCOUNT_KINDS.indexOf(raw.kind) !== -1 ? raw.kind : 'card';
    var color = (typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color))
      ? raw.color : ACCOUNT_COLORS[(Number(idx) || 0) % ACCOUNT_COLORS.length];
    return { id: id, name: name, kind: kind, color: color };
  }
  function sanitizeAccounts(list) {
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function (raw, i) {
      var a = sanitizeAccount(raw, i);
      if (!a) return;
      var base = a.id, n = 2;
      while (seen[a.id]) { a.id = base + n; n++; }
      seen[a.id] = true;
      out.push(a);
    });
    return out;
  }
  function findAccount(accounts, id) {
    var list = accounts || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  // ---------- 거래 줄 자동 감지 ----------
  function detectRowFlags(input) {
    input = input || {};
    var text = String(input.merchant || '') + ' ' + String(input.note || '');
    var isCancel = !!input.negative || /취소|환불|반품/.test(text);
    var isTransfer = !isCancel && /이체|내\s*계좌|내계좌|송금|계좌간|카드대금/.test(text);
    return { isCancel: isCancel, isTransfer: isTransfer };
  }

  function sanitizeTx(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var amount = Math.round(Number(raw.amount));
    if (!isFinite(amount) || amount <= 0) return null;
    amount = Math.min(amount, MAX_AMOUNT);
    var date = typeof raw.date === 'string' ? raw.date.slice(0, 10) : '';
    if (!isValidYMD(date)) return null;
    var accountId = typeof raw.accountId === 'string' ? raw.accountId.slice(0, 40) : '';
    if (!accountId) accountId = 'fixed';
    var merchant = String(raw.merchant == null ? '' : raw.merchant).replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!merchant) merchant = '(상호 없음)';
    var note = String(raw.note == null ? '' : raw.note).replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
    var isCancel = !!raw.isCancel;
    var isTransfer = !!raw.isTransfer;
    if (raw.isCancel === undefined && raw.isTransfer === undefined) {
      var f = detectRowFlags({ merchant: merchant, note: note });
      isCancel = f.isCancel; isTransfer = f.isTransfer;
    }
    var cls = (typeof raw.cls === 'string' && CLASS_MAP[raw.cls]) ? raw.cls : '';
    if (!cls) cls = (isCancel || isTransfer) ? 'transfer' : 'living';
    var who = WHO_MAP[raw.who] ? raw.who : 'my';
    var id = (typeof raw.id === 'string' && raw.id) ? raw.id.slice(0, 80) : genId('t');
    var createdAt = Number(raw.createdAt);
    if (!isFinite(createdAt) || createdAt <= 0) createdAt = Date.now();
    var updatedAt = Number(raw.updatedAt);
    if (!isFinite(updatedAt) || updatedAt <= 0) updatedAt = createdAt;
    var billingMonth = (typeof raw.billingMonth === 'string' && isValidMonthKey(raw.billingMonth)) ? raw.billingMonth : '';
    var category = normalizeCategory(raw.category);
    var tx = {
      id: id, date: date, accountId: accountId, merchant: merchant, amount: amount,
      cls: cls, isCancel: isCancel, isTransfer: isTransfer, who: who, note: note,
      sample: !!raw.sample, createdAt: Math.round(createdAt), updatedAt: Math.round(updatedAt)
    };
    if (billingMonth) tx.billingMonth = billingMonth;
    if (category) tx.category = category;
    return tx;
  }

  // ---------- 합계 대조 검증 ----------
  // 줄 하나가 검증 합계에 넣는 값
  //  · 취소·환불 줄: −금액
  //  · 이체 줄(분류가 transfer이고 취소가 아님): 0 (합계에서 제외)
  //  · 그 외: +금액
  function rowContribution(tx) {
    if (!tx) return 0;
    if (tx.isCancel) return -Math.abs(Math.round(Number(tx.amount) || 0));
    if (tx.cls === 'transfer') return 0;
    return Math.abs(Math.round(Number(tx.amount) || 0));
  }

  function captureCheck(rows, statementTotal) {
    var total = Math.round(Number(statementTotal) || 0);
    if (!isFinite(total) || total < 0) total = 0;
    var sum = 0, activeCount = 0, excludedCount = 0, cancelCount = 0;
    (rows || []).forEach(function (r) {
      var c = rowContribution(r);
      sum += c;
      if (r && r.isCancel) cancelCount++;
      if (r && r.cls === 'transfer' && !r.isCancel) excludedCount++;
      else activeCount++;
    });
    var hasTotal = total > 0;
    var hasRows = !!(rows && rows.length);
    var diff = sum - total;
    var ok = hasTotal && hasRows && diff === 0;
    return {
      sum: sum, total: total, diff: diff, ok: ok,
      hasTotal: hasTotal, hasRows: hasRows,
      activeCount: activeCount, excludedCount: excludedCount, cancelCount: cancelCount,
      status: !hasTotal ? 'no-total' : (ok ? 'ok' : 'diff')
    };
  }

  // ---------- 중복 감지 ----------
  function normMerchant(m) {
    return String(m == null ? '' : m).toLowerCase().replace(/\s+/g, '');
  }
  function dupKey(tx, fallbackAccountId) {
    return [
      (tx && tx.accountId) || fallbackAccountId || '',
      tx && tx.date,
      normMerchant(tx && tx.merchant),
      Math.round(Number(tx && tx.amount) || 0),
      tx && tx.isCancel ? 'c' : 'n'
    ].join('|');
  }
  // rows 각 줄이 중복(같은 계좌·날짜·상호·금액)인지 boolean 배열로 돌려줍니다.
  // existing에는 이미 저장된 같은 계좌·월의 거래를 넣습니다.
  function markDuplicates(rows, existing, accountId) {
    var counts = Object.create(null);
    (existing || []).forEach(function (t) {
      var k = dupKey(t, accountId);
      counts[k] = (counts[k] || 0) + 1;
    });
    (rows || []).forEach(function (t) {
      var k = dupKey(t, accountId);
      counts[k] = (counts[k] || 0) + 1;
    });
    return (rows || []).map(function (t) {
      return (counts[dupKey(t, accountId)] || 0) > 1;
    });
  }

  // 명세서를 결산에 담을 때의 중복 정리 계획:
  //  · 같은 계좌·날짜·상호·금액(·취소) 거래가 이미 있으면 새로 넣지 않습니다.
  //    귀속 월(billingMonth)이 다르면 기존 거래에 귀속 월만 채워 넣습니다(updates).
  //  · 기존에 없는 줄은 add로 돌려줍니다.
  function planStatementCommit(existing, rows, accountId, month) {
    var buckets = Object.create(null);
    (existing || []).forEach(function (t) {
      var k = dupKey(t, accountId);
      if (!buckets[k]) buckets[k] = [];
      buckets[k].push(t);
    });
    var add = [], updates = [], unchanged = 0;
    (rows || []).forEach(function (r) {
      var arr = buckets[dupKey(r, accountId)];
      if (arr && arr.length) {
        var old = arr.shift();
        if (isValidMonthKey(month) && old.billingMonth !== month) updates.push({ id: old.id, billingMonth: month });
        else unchanged++;
      } else add.push(r);
    });
    return { add: add, updates: updates, unchanged: unchanged };
  }

  // ---------- 결산 ----------
  function stmtKey(month, accountId) {
    return String(month) + '|' + String(accountId);
  }
  function statementTotalOf(statements, month, accountId) {
    if (!statements) return null;
    var v = statements[stmtKey(month, accountId)];
    if (v == null) return null;
    var t = (typeof v === 'number') ? v : v.total;
    t = Math.round(Number(t));
    return (isFinite(t) && t > 0) ? t : null;
  }

  function summarizeAccount(acc, rows, stTotal) {
    var activeSum = 0, special = 0, fixed = 0, business = 0, transfer = 0;
    rows.forEach(function (t) {
      activeSum += rowContribution(t);
      var signed = t.isCancel ? -t.amount : t.amount;
      if (t.cls === 'special') special += signed;
      else if (t.cls === 'fixed') fixed += signed;
      else if (t.cls === 'business') business += signed;
      if (t.cls === 'transfer' && !t.isCancel) transfer += Math.abs(t.amount);
    });
    var hasStatement = stTotal !== null && stTotal > 0;
    var total = hasStatement ? stTotal : activeSum;
    // v19: 총지출 = 순 생활비 + 고정비 + 사업지출비 (제외 special만 빼고 나머지가 모두 지출)
    var living = total - special - fixed - business;
    var outflow = living + fixed + business;
    var diff = hasStatement ? (activeSum - stTotal) : null;
    var badge = !hasStatement ? 'none' : (diff === 0 ? 'ok' : 'diff');
    return {
      id: acc.id, name: acc.name, kind: acc.kind, color: acc.color,
      orphan: !!acc.orphan,
      count: rows.length, activeSum: activeSum,
      total: total, special: special, fixed: fixed, business: business,
      living: living, outflow: outflow, transfer: transfer, excluded: special,
      hasStatement: hasStatement, diff: diff, badge: badge
    };
  }

  // 결산 (v19): 총지출 = 순 생활비 + 고정비 + 사업지출비
  //   · 제외(special)와 이체·카드대금·취소(transfer)는 총지출에 넣지 않음
  //   · total(명세 기준 총액)은 예전처럼 유지 (하위 호환)
  function buildSettlement(accounts, txs, statements, month) {
    var list = monthTransactions(txs, month);
    var accs = (accounts || []).slice();
    var perAccount = [];
    var known = {};
    accs.forEach(function (acc) {
      known[acc.id] = true;
      var rows = list.filter(function (t) { return t.accountId === acc.id; });
      perAccount.push(summarizeAccount(acc, rows, statementTotalOf(statements, month, acc.id)));
    });
    // 계좌 목록에 없는(지워진) 계좌의 거래도 빠뜨리지 않고 보여 줍니다.
    var orphans = {};
    list.forEach(function (t) {
      if (!known[t.accountId]) orphans[t.accountId] = true;
    });
    Object.keys(orphans).forEach(function (aid) {
      var rows = list.filter(function (t) { return t.accountId === aid; });
      perAccount.push(summarizeAccount({ id: aid, name: '(삭제된 카드)', kind: 'etc', color: '#94a3b8', orphan: true },
        rows, statementTotalOf(statements, month, aid)));
    });

    var total = 0, specialTotal = 0, fixedTotal = 0, businessTotal = 0, livingTotal = 0, transferTotal = 0;
    var okCount = 0, diffCount = 0, noneCount = 0;
    perAccount.forEach(function (a) {
      total += a.total;
      specialTotal += a.special;
      fixedTotal += a.fixed;
      businessTotal += a.business;
      livingTotal += a.living;
      transferTotal += a.transfer || 0;
      if (a.badge === 'ok') okCount++;
      else if (a.badge === 'diff') diffCount++;
      else noneCount++;
    });
    var totalOutflow = livingTotal + fixedTotal + businessTotal;
    var excludedTotal = specialTotal + transferTotal;
    // v20: 홈 미니 3칸(적금·배달·유류비) — 총지출과 별개인 교차 요약이라 totalOutflow에 다시 더하지 않습니다.
    var spot = buildSpotlight(txs, month);
    return {
      month: month, perAccount: perAccount, count: list.length,
      total: total,
      living: livingTotal, livingTotal: livingTotal,
      fixedTotal: fixedTotal, businessTotal: businessTotal,
      specialTotal: specialTotal, transferTotal: transferTotal,
      excluded: specialTotal, excludedTotal: excludedTotal,
      totalOutflow: totalOutflow, totalExpense: totalOutflow,
      savingsTotal: spot.savingsTotal, deliveryTotal: spot.deliveryTotal, fuelTotal: spot.fuelTotal,
      savingsCount: spot.savingsCount, deliveryCount: spot.deliveryCount, fuelCount: spot.fuelCount,
      okCount: okCount, diffCount: diffCount, noneCount: noneCount
    };
  }

  // v20: 홈 미니 3칸 요약 — 적금(savings) · 배달(delivery) · 유류비(fuel)
  //   · 이번 달(귀속 월) 거래 중 제외(special) · 이체(transfer) · 취소(isCancel) 줄은 뺀 금액 합계
  //   · 카테고리는 categoryOfTx — 수동 category 우선, 없으면 상호·메모 키워드로 추정
  //   · 총지출(living+fixed+business)과 겹쳐 보이는 교차 지표일 뿐, 총지출에 더하지 않습니다.
  function buildSpotlight(txs, month) {
    var out = { savingsTotal: 0, deliveryTotal: 0, fuelTotal: 0, savingsCount: 0, deliveryCount: 0, fuelCount: 0 };
    if (!isValidMonthKey(month)) return out;
    (txs || []).forEach(function (t) {
      if (!t || txMonth(t) !== month) return;
      if (t.isCancel) return;
      if (t.isTransfer || t.cls === 'transfer') return;
      if (t.cls === 'special') return;
      var cat = categoryOfTx(t);
      var amt = Math.abs(Math.round(Number(t.amount) || 0));
      if (!amt) return;
      if (cat === 'savings') { out.savingsTotal += amt; out.savingsCount++; }
      else if (cat === 'delivery') { out.deliveryTotal += amt; out.deliveryCount++; }
      else if (cat === 'fuel') { out.fuelTotal += amt; out.fuelCount++; }
    });
    return out;
  }

  // 하나은행 실적 게이지
  function buildHanaPerf(settlement, target, accountId) {
    accountId = accountId || 'hana';
    var t = Math.round(Number(target) || 0);
    var acc = null;
    (settlement && settlement.perAccount || []).forEach(function (a) {
      if (a.id === accountId) acc = a;
    });
    var usage = acc ? acc.total : 0;
    var pct = t > 0 ? Math.round(usage / t * 100) : 0;
    return {
      accountId: accountId, name: acc ? acc.name : '하나은행', usage: usage, target: t,
      pct: pct, remain: t - usage, over: t > 0 && usage > t, enabled: t > 0
    };
  }

  // 부부 공동 결산 확인
  function confirmFor(confirms, month) {
    var c = (confirms && confirms[month]) || {};
    var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
    if (myAt < 0) myAt = 0;
    if (wifeAt < 0) wifeAt = 0;
    return { myAt: myAt, wifeAt: wifeAt, myDone: myAt > 0, wifeDone: wifeAt > 0, both: myAt > 0 && wifeAt > 0 };
  }

  // ---------- CSV / 텍스트 붙여넣기 파서 ----------
  function collapseNumberCommas(line) {
    var prev;
    do {
      prev = line;
      line = line.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    } while (line !== prev);
    return line;
  }
  function splitCsvLine(line) {
    var out = [], cur = '', inQ = false, i, ch;
    for (i = 0; i < line.length; i++) {
      ch = line.charAt(i);
      if (inQ) {
        if (ch === '"') {
          if (line.charAt(i + 1) === '"') { cur += '"'; i++; }
          else inQ = false;
        } else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',') {
        out.push(cur); cur = '';
      } else cur += ch;
    }
    out.push(cur);
    return out.map(function (s) { return String(s).trim(); });
  }

  function parseDateText(tok, opts) {
    tok = String(tok == null ? '' : tok).trim().replace(/^\[|\]$/g, '');
    if (!tok) return '';
    opts = opts || {};
    var y0 = parseInt(opts.year, 10);
    if (!isFinite(y0)) y0 = new Date().getFullYear();
    var m, y, mo, d;
    // 2026-12-24 / 2026.12.24 / 2026/12/24 (뒤에 시각이 붙은 경우 포함)
    m = tok.match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})(?:[T\s].*)?$/);
    if (m) {
      y = parseInt(m[1], 10); mo = parseInt(m[2], 10); d = parseInt(m[3], 10);
      var s1 = y + '-' + pad2(mo) + '-' + pad2(d);
      return isValidYMD(s1) ? s1 : '';
    }
    // 20261224
    m = tok.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (m) {
      var s2 = m[1] + '-' + m[2] + '-' + m[3];
      return isValidYMD(s2) ? s2 : '';
    }
    // 12.24 / 12-24 / 12/24 (연도 없음 → opts.year)
    m = tok.match(/^(\d{1,2})[.\-\/](\d{1,2})$/);
    if (m) {
      mo = parseInt(m[1], 10); d = parseInt(m[2], 10);
      var s3 = y0 + '-' + pad2(mo) + '-' + pad2(d);
      return isValidYMD(s3) ? s3 : '';
    }
    // 12월 24일
    m = tok.match(/^(\d{1,2})월\s*(\d{1,2})일?$/);
    if (m) {
      mo = parseInt(m[1], 10); d = parseInt(m[2], 10);
      var s4 = y0 + '-' + pad2(mo) + '-' + pad2(d);
      return isValidYMD(s4) ? s4 : '';
    }
    // 12.24(수) 처럼 요일이 붙은 경우
    m = tok.match(/^(\d{1,2})[.\-\/](\d{1,2})\([^)]*\)$/);
    if (m) {
      mo = parseInt(m[1], 10); d = parseInt(m[2], 10);
      var s5 = y0 + '-' + pad2(mo) + '-' + pad2(d);
      return isValidYMD(s5) ? s5 : '';
    }
    return '';
  }

  function parseAmountToken(tok) {
    var s = String(tok == null ? '' : tok).trim();
    if (!s) return null;
    if (/[월일년건개회차]/.test(s)) return null;
    if (/^\d{1,2}:\d{2}/.test(s)) return null;
    if (!/^[\-−+₩\s]*[0-9][0-9,.\s]*(?:원|\))?$/.test(s)) return null;
    if (/\.\d{1,2}$/.test(s.replace(/,/g, ''))) return null; // 소수 금액은 제외
    var negative = /^[\-−]/.test(s) || /^\(.*\)$/.test(s);
    var digits = s.replace(/[^0-9]/g, '');
    if (!digits) return null;
    var n = parseInt(digits, 10);
    if (!isFinite(n) || n <= 0) return null;
    return { amount: Math.min(n, MAX_AMOUNT), negative: negative };
  }

  // 텍스트/CSV 붙여넣기 → 거래 줄 배열
  // 지원: 날짜,상호,금액 (쉼표·탭 구분) / 12.24 19:40 상호 128,500 / 12월 24일 ...
  function parseTransactionsText(text, opts) {
    opts = opts || {};
    var source = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var lines = source.split(/\r?\n/);
    var rows = [], skipped = [];
    lines.forEach(function (rawLine, lineIdx) {
      var line = rawLine.replace(/\u00a0/g, ' ').trim();
      if (!line) return;
      // 띄어 쓴 한국어 날짜("12월 24일", "2026년 12월 24일")를 한 토큰으로 묶습니다.
      line = line.replace(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/g, '$1-$2-$3')
        .replace(/(\d{1,2})월\s+(\d{1,2})일/g, '$1월$2일');
      // 머리글 줄 건너뛰기
      if (/(날짜|일자|거래일|date)/i.test(line) && /(상호|가맹점|내용|적요|merchant|내역)/i.test(line) &&
        !parseDateText(line.split(/[\t,]/)[0].trim(), opts)) {
        return;
      }
      var fields;
      if (line.indexOf('\t') !== -1) {
        fields = line.split(/\t+/).map(function (s) { return s.trim(); });
      } else if (line.indexOf('"') !== -1) {
        fields = splitCsvLine(line);
      } else {
        // 금액 안의 쉼표(128,500)를 먼저 붙여 구분자 쉼표와 구별합니다.
        var collapsed = collapseNumberCommas(line);
        fields = collapsed.indexOf(',') !== -1
          ? splitCsvLine(collapsed)
          : collapsed.trim().split(/\s+/);
      }
      var dateIdx = -1, dateStr = '', amtIdx = -1, amtInfo = null, i;
      for (i = 0; i < fields.length; i++) {
        if (dateIdx === -1) {
          var ds = parseDateText(fields[i], opts);
          if (ds) { dateIdx = i; dateStr = ds; continue; }
        }
        if (i !== dateIdx && amtIdx === -1) {
          var ai = parseAmountToken(fields[i]);
          if (ai) { amtIdx = i; amtInfo = ai; }
        }
      }
      if (!dateStr || !amtInfo) {
        skipped.push({ line: lineIdx + 1, text: line, reason: !dateStr ? '날짜를 찾지 못했어요' : '금액을 찾지 못했어요' });
        return;
      }
      var merchantParts = [];
      for (i = 0; i < fields.length; i++) {
        if (i === dateIdx || i === amtIdx) continue;
        var f = fields[i];
        if (!f) continue;
        if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(f)) continue;
        if (/^(원|KRW|₩)$/i.test(f)) continue;
        merchantParts.push(f);
      }
      var merchant = merchantParts.join(' ').replace(/\s+/g, ' ').trim();
      if (!merchant) merchant = '(상호 없음)';
      var flags = detectRowFlags({ merchant: merchant, negative: amtInfo.negative });
      var cls = (typeof opts.defaultCls === 'string' && CLASS_MAP[opts.defaultCls]) ? opts.defaultCls : 'living';
      if (flags.isCancel || flags.isTransfer) cls = 'transfer';
      else if (cls === 'living' && isFixedSuggested(merchant, '')) cls = 'fixed';
      rows.push({
        date: dateStr, merchant: merchant, amount: amtInfo.amount, cls: cls,
        isCancel: flags.isCancel, isTransfer: flags.isTransfer, note: ''
      });
    });
    return { rows: rows, skipped: skipped };
  }

  // ---------- Gemini 응답 정규화 ----------
  function normalizeAiPayload(raw, opts) {
    opts = opts || {};
    var data = raw;
    if (typeof raw === 'string') {
      var s = raw.replace(/^\uFEFF/, '').trim();
      // ```json ... ``` 코드 펜스 제거
      s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
      var a = s.indexOf('{'), b = s.lastIndexOf('}');
      if (a === -1 || b === -1 || b <= a) return { ok: false, error: 'JSON을 찾지 못했어요', statementTotal: null, rows: [], skipped: [] };
      try { data = JSON.parse(s.slice(a, b + 1)); }
      catch (e) { return { ok: false, error: 'JSON 형식이 아니에요', statementTotal: null, rows: [], skipped: [] }; }
    }
    if (!data || typeof data !== 'object') return { ok: false, error: '응답이 비어 있어요', statementTotal: null, rows: [], skipped: [] };
    var list = Array.isArray(data.transactions) ? data.transactions
      : (Array.isArray(data.items) ? data.items : []);
    var stRaw = data.statementTotal != null ? data.statementTotal
      : (data.statement_total != null ? data.statement_total : data.total);
    var st = null;
    if (stRaw != null) {
      var stTok = parseAmountToken(String(stRaw));
      if (stTok) st = stTok.amount;
      else { var stNum = Math.round(Number(String(stRaw).replace(/[^0-9]/g, ''))); if (isFinite(stNum) && stNum > 0) st = Math.min(stNum, MAX_AMOUNT); }
    }
    var rows = [], skipped = 0;
    list.forEach(function (item) {
      if (!item || typeof item !== 'object') { skipped++; return; }
      var dateStr = parseDateText(item.date, opts);
      if (!dateStr) { skipped++; return; }
      var amtTok = parseAmountToken(String(item.amount == null ? '' : item.amount));
      var amt = amtTok ? amtTok.amount : 0;
      if (!amt) { skipped++; return; }
      var merchant = String(item.merchant || item.name || item.store || '').replace(/\s+/g, ' ').trim() || '(상호 없음)';
      var note = String(item.note || item.memo || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
      var isCancel = !!item.isCancel || !!item.is_cancel || !!item.cancel || !!amtTok.negative;
      var isTransfer = !!item.isTransfer || !!item.is_transfer || !!item.transfer;
      var cat = String(item.category || item.cls || '').trim();
      var cls = 'living';
      if (isCancel || isTransfer) cls = 'transfer';
      else if (/고정|적금|저축|관리비|maintenance|fixed|savings/i.test(cat) || isLoanText(cat)) cls = 'fixed';
      else if (/사업|현서|business/i.test(cat)) cls = 'business';
      else if (/특별|제외|special/i.test(cat)) cls = 'special';
      else if (/이체|취소|transfer/i.test(cat)) cls = 'transfer';
      else if (isFixedSuggested(merchant, note)) cls = 'fixed';
      rows.push({ date: dateStr, merchant: merchant, amount: amt, cls: cls, isCancel: isCancel, isTransfer: isTransfer, note: note });
    });
    return { ok: true, statementTotal: st, rows: rows, skipped: skipped, error: '' };
  }

  // ---------- v4 자동 판별: 발급사 · 귀속 월 · 계좌 매칭 ----------
  // 문서 제목·파일명에서 카드사/은행을 찾아 짧은 한국어 이름으로 돌려줍니다.
  var ISSUER_HINTS = [
    [/현대|hyundai/i, '현대카드'],
    [/삼성|samsung/i, '삼성카드'],
    [/국민은행/, '국민은행'],
    [/국민|kb\s*국민|kb국민/i, '국민카드'],
    [/신한|shinhan/i, '신한카드'],
    [/하나카드|하나\s*카드/i, '하나카드'],
    [/하나|hana/i, '하나은행'],
    [/우리카드/i, '우리카드'],
    [/우리|woori/i, '우리은행'],
    [/농협|nh\s*카드|nh농협|nh/i, 'NH농협카드'],
    [/롯데|lotte/i, '롯데카드'],
    [/비씨|bc\s*카드|bc카드|(?:^|[^a-z])bc(?:[^a-z]|$)/i, 'BC카드'],
    [/카카오|kakao/i, '카카오뱅크'],
    [/케이뱅크|k뱅크|k\s*bank|kbank/i, 'K뱅크'],
    [/토스|toss/i, '토스뱅크'],
    [/아이엠|im뱅크|i\s*m\s*뱅크/i, '아이엠뱅크'],
    [/씨티|citi/i, '씨티카드'],
    [/광주/, '광주은행'],
    [/전북/, '전북은행'],
    [/부산/, '부산은행'],
    [/경남/, '경남은행'],
    [/제주/, '제주은행'],
    [/수협/, '수협은행'],
    [/우체국/, '우체국']
  ];

  function guessIssuer(text) {
    var s = String(text == null ? '' : text);
    if (!s.trim()) return '';
    for (var i = 0; i < ISSUER_HINTS.length; i++) {
      if (ISSUER_HINTS[i][0].test(s)) return ISSUER_HINTS[i][1];
    }
    return '';
  }

  // 텍스트(파일명·문서 제목·AI 값)에서 귀속 월(YYYY-MM)을 찾아냅니다.
  function guessMonth(text, opts) {
    opts = opts || {};
    var s = String(text == null ? '' : text);
    if (!s) return '';
    var m;
    // 2026년 12월 / 2026.12 / 2026-12 / 2026/12 / 2026_12
    m = s.match(/(20\d{2})\s*[년.\-\/_]\s*(0?[1-9]|1[0-2])(?![0-9])/);
    if (m) return m[1] + '-' + pad2(parseInt(m[2], 10));
    // 202612 (6자리, 앞뒤로 숫자가 붙지 않은 경우만)
    m = s.match(/(?:^|[^0-9])(20\d{2})(0[1-9]|1[0-2])(?:[^0-9]|$)/);
    if (m) return m[1] + '-' + m[2];
    // 연도 없이 "12월" / "12월분"
    m = s.match(/(0?[1-9]|1[0-2])\s*월\s*분?/);
    if (m) {
      var y0 = parseInt(opts.year, 10);
      if (!isFinite(y0)) y0 = new Date().getFullYear();
      return y0 + '-' + pad2(parseInt(m[1], 10));
    }
    return '';
  }

  function normalizeMonthKey(v, opts) {
    if (v == null) return '';
    var s = String(v).trim();
    if (isValidMonthKey(s)) return s;
    return guessMonth(s, opts);
  }

  function issuerToken(s) {
    var t = String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '').replace(/[()\[\]{}·.\-_\/]/g, '');
    t = t.replace(/카드$/, '').replace(/은행$/, '');
    if (t === 'kb국민' || t === 'kb' || t === '국민') return '국민';
    if (t === 'nh농협' || t === '농협' || t === 'nh') return '농협';
    if (t === 'k' || t === 'kbank' || t === 'k뱅크' || t === '케이뱅크' || t === '케이') return 'k뱅크';
    if (t === 'im' || t === '아이엠' || t === 'im뱅크' || t === '아이엠뱅크') return '아이엠뱅크';
    if (t === 'bc' || t === '비씨') return 'bc';
    return t;
  }
  // 발급사 이름과 가장 비슷한 기존 계좌·카드를 찾습니다. 없으면 null.
  function matchAccount(accounts, issuer) {
    var it = issuerToken(issuer);
    if (!it) return null;
    var list = Array.isArray(accounts) ? accounts : [];
    var i, a, at;
    for (i = 0; i < list.length; i++) {
      a = list[i]; if (!a) continue;
      at = issuerToken(a.name);
      if (at && at === it) return a;
    }
    for (i = 0; i < list.length; i++) {
      a = list[i]; if (!a) continue;
      at = issuerToken(a.name);
      if (!at) continue;
      if (at.length >= 2 && it.length >= 2 && (at.indexOf(it) !== -1 || it.indexOf(at) !== -1)) return a;
    }
    return null;
  }
  function accountKindForIssuer(name) {
    var s = String(name == null ? '' : name);
    if (/카드/.test(s)) return 'card';
    if (/은행|뱅크|뱅|kbank/i.test(s)) return 'bank';
    return 'etc';
  }
  var ISSUER_IDS = [
    [/현대/, 'hyundai'], [/삼성/, 'samsung'], [/국민/, 'kb'], [/신한/, 'shinhan'],
    [/하나/, 'hana'], [/우리/, 'woori'], [/농협/, 'nh'], [/롯데/, 'lotte'],
    [/비씨|bc/i, 'bc'], [/카카오/, 'kakao'], [/케이뱅크|k뱅크|kbank/i, 'kbank'],
    [/토스/, 'toss'], [/아이엠|im뱅크/i, 'im'], [/씨티|citi/i, 'citi'],
    [/광주/, 'gj'], [/전북/, 'jb'], [/부산/, 'busan'], [/경남/, 'gn'], [/제주/, 'jeju']
  ];
  function suggestAccountId(name, existingAccounts) {
    var s = String(name == null ? '' : name);
    var base = '';
    for (var i = 0; i < ISSUER_IDS.length; i++) {
      if (ISSUER_IDS[i][0].test(s)) { base = ISSUER_IDS[i][1]; break; }
    }
    if (!base) base = 'acc' + Math.random().toString(36).slice(2, 7);
    var used = {};
    (existingAccounts || []).forEach(function (a) { if (a && a.id) used[a.id] = true; });
    var id = base, n = 2;
    while (used[id]) { id = base + n; n++; }
    return id;
  }
  // 내역 화면 1탭 분류 전환 (v19): 생활 → 고정 → 사업 → 제외 → 생활
  function nextClass(cls) {
    if (cls === 'living') return 'fixed';
    if (cls === 'fixed') return 'business';
    if (cls === 'business') return 'special';
    if (cls === 'special') return 'living';
    return 'living';
  }
  function normalizeIssuerText(v) {
    return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ')
      .replace(/^[\s:·\-]+|[\s:·\-]+$/g, '').slice(0, 24);
  }

  // v4 Gemini 응답 정규화: issuer · statementMonth · statementTotal · transactions
  // opts: { filename, textHint, year, defaultMonth }
  function normalizeAiV4(raw, opts) {
    opts = opts || {};
    function fail(msg) {
      return { ok: false, error: msg, issuer: '', statementMonth: '', statementTotal: null, rows: [], skipped: 0 };
    }
    var data = raw;
    if (typeof raw === 'string') {
      var s = raw.replace(/^\uFEFF/, '').trim();
      s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
      var a = s.indexOf('{'), b = s.lastIndexOf('}');
      if (a === -1 || b === -1 || b <= a) return fail('JSON을 찾지 못했어요');
      try { data = JSON.parse(s.slice(a, b + 1)); }
      catch (e) { return fail('JSON 형식이 아니에요'); }
    }
    if (!data || typeof data !== 'object') return fail('응답이 비어 있어요');

    var fileHint = [opts.filename || '', opts.textHint || ''].join(' ');
    var yearOpt = parseInt(opts.year, 10);
    if (!isFinite(yearOpt)) yearOpt = new Date().getFullYear();

    // 1) 발급사
    var issuerRaw = data.issuer != null ? data.issuer
      : (data.card != null ? data.card : (data.provider != null ? data.provider : (data.company != null ? data.company : '')));
    var issuer = normalizeIssuerText(issuerRaw);
    var g1 = guessIssuer(issuer);
    if (g1) issuer = g1;
    if (!issuer) issuer = guessIssuer(fileHint);

    // 2) 귀속 월
    var monthRaw = data.statementMonth != null ? data.statementMonth
      : (data.statement_month != null ? data.statement_month : (data.month != null ? data.month : ''));
    var month = normalizeMonthKey(monthRaw, { year: yearOpt });
    if (!month) month = guessMonth(fileHint, { year: yearOpt });
    if (!month) month = guessMonth(String(monthRaw || ''), { year: yearOpt });
    if (!month && isValidMonthKey(opts.defaultMonth)) month = opts.defaultMonth;

    // 3) 기준 총액
    var stRaw = data.statementTotal != null ? data.statementTotal
      : (data.statement_total != null ? data.statement_total : (data.total != null ? data.total : (data.grandTotal != null ? data.grandTotal : null)));
    var st = null;
    if (stRaw != null) {
      var stTok = parseAmountToken(String(stRaw));
      if (stTok) st = stTok.amount;
      else {
        var stNum = Math.round(Number(String(stRaw).replace(/[^0-9]/g, '')));
        if (isFinite(stNum) && stNum > 0) st = Math.min(stNum, MAX_AMOUNT);
      }
    }

    // 4) 거래 줄
    var list = Array.isArray(data.transactions) ? data.transactions
      : (Array.isArray(data.items) ? data.items : []);
    var stYear = month ? parseInt(month.slice(0, 4), 10) : yearOpt;
    var stMon = month ? parseInt(month.slice(5, 7), 10) : 0;
    var dateOpts = { year: stYear };
    var rows = [], skipped = 0;
    list.forEach(function (item) {
      if (!item || typeof item !== 'object') { skipped++; return; }
      var rawDate = String(item.date == null ? '' : item.date).trim();
      var dateStr = parseDateText(rawDate, dateOpts);
      if (!dateStr) { skipped++; return; }
      // 연도 없는 날짜가 청구월보다 뒤 달이면 전년도 이용분으로 봅니다 (예: 1월 청구서의 12.24)
      if (stMon && !/^\d{4}/.test(rawDate)) {
        var dm = parseInt(dateStr.slice(5, 7), 10);
        if (dm > stMon) {
          var back = (stYear - 1) + dateStr.slice(4);
          if (isValidYMD(back)) dateStr = back;
        }
      }
      var amtTok = parseAmountToken(String(item.amount == null ? '' : item.amount));
      var amt = amtTok ? amtTok.amount : 0;
      if (!amt) { skipped++; return; }
      var merchant = String(item.merchant || item.name || item.store || '').replace(/\s+/g, ' ').trim() || '(상호 없음)';
      var note = String(item.note || item.memo || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 80);
      var isCancel = !!item.isCancel || !!item.is_cancel || !!item.cancel || !!amtTok.negative;
      var isTransfer = !!item.isTransfer || !!item.is_transfer || !!item.transfer;
      var cat = String(item.category || item.cls || '').trim();
      var cls = 'living';
      if (isCancel || isTransfer) cls = 'transfer';
      else if (/고정|적금|저축|관리비|maintenance|fixed|savings/i.test(cat) || isLoanText(cat)) cls = 'fixed';
      else if (/사업|현서|business/i.test(cat)) cls = 'business';
      else if (/특별|제외|special/i.test(cat)) cls = 'special';
      else if (/이체|취소|transfer/i.test(cat)) cls = 'transfer';
      else if (isFixedSuggested(merchant, note)) cls = 'fixed';
      var aiCat = normalizeCategory(cat);
      var row = { date: dateStr, merchant: merchant, amount: amt, cls: cls, isCancel: isCancel, isTransfer: isTransfer, note: note };
      // v20: AI가 아는 카테고리 이름(예: '적금')을 돌려주면 수동 category로 보존 — 홈 '적금' 칸·카테고리 묶음에 반영
      if (aiCat && !isCancel && !isTransfer) row.category = aiCat;
      rows.push(row);
    });
    return { ok: true, issuer: issuer, statementMonth: month, statementTotal: st, rows: rows, skipped: skipped, error: '' };
  }

  // ---------- 정렬 · 필터 ----------
  function sortTxsNewestFirst(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (b.createdAt !== a.createdAt) return b.createdAt - a.createdAt;
    return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
  }
  function sortTxsOldestFirst(a, b) { return -sortTxsNewestFirst(a, b); }

  function filterTxs(list, filter, accounts) {
    filter = filter || {};
    var q = String(filter.q == null ? '' : filter.q).trim().toLowerCase();
    var accName = {};
    (accounts || []).forEach(function (a) { accName[a.id] = a.name; });
    return (list || []).filter(function (t) {
      if (filter.accountId && filter.accountId !== 'all' && t.accountId !== filter.accountId) return false;
      if (filter.cls && filter.cls !== 'all' && t.cls !== filter.cls) return false;
      if (filter.who && filter.who !== 'all' && t.who !== filter.who) return false;
      if (!q) return true;
      var hay = [t.merchant || '', t.note || '', String(t.amount), fmtNum(t.amount),
        accName[t.accountId] || '', (CLASS_MAP[t.cls] ? CLASS_MAP[t.cls].label : ''), (WHO_MAP[t.who] ? WHO_MAP[t.who].label : '')
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  // ---------- 지출 카테고리 자동 분류 · 묶음 집계 (v8) ----------
  // 상호·메모의 짧은 키워드로 카테고리를 추정합니다. 사용자가 직접 넣은 t.category(수동 지정)가
  // 있으면 그것을 먼저 존중합니다. 실제 개인정보·상호·금액은 넣지 않고 일반 키워드만 씁니다.
  // v9: 실제 업종(보험·주유·차량·통신·렌탈)을 결제대행사(네이버·이니시스)보다 앞에 두고,
  //     '주유·차량'을 '⛽ 주유'와 '🛣️ 하이패스·차량' 2개로 분리.
  // v10: 배달앱(쿠팡이츠·배달의민족·요기요 등)은 쇼핑·온라인보다 앞에 두어 '🛵 배달음식'으로 분리.
  //      쇼핑·온라인의 '쿠팡' 키워드보다 '쿠팡이츠'가 먼저 걸리도록 배달음식을 쇼핑 앞에 둡니다.
  // v11: 보험에 db손·롯데손·현대해·삼성화·한화손·kb손, 통신에 skb·lg헬로·스카이라이프 추가.
  // v16: '스마트출금'·'스마트이체' 안의 '마트'가 '마트·식료품'으로 오탐되던 문제 수정(inferCategory에서 '스마트…'를 잠시 빼고 매칭).
  // v20: '💰 적금' 카테고리 추가 — 적금·청약·연금저축·IRP·ISA를 묶고, 다른 카테고리보다 앞에 둬
  //      '연금저축보험' 같은 상호도 적금으로 잡히게 합니다(고정비 기본 제안 · 홈 '적금' 칸 집계).
  // v22: '🏠 관리비' 카테고리 추가 — 아파트 관리비·관리사무소·입주자대표·아파트아이,
  //      전기요금(한국전력·한전)·도시가스(예스코·코원에너지·삼천리)·수도요금(상하수도)을 묶고,
  //      적금 다음·보험·통신 앞에 둬 '아파트관리비'·'가스요금'이 다른 카테고리로 새지 않게 합니다.
  // v24: '🏛️ 세금' 카테고리 추가 — 관리비 다음·보험 앞. '자동차세'가 '하이패스·차량'의 '자동차'보다
  //      먼저 잡히게 하고, '전기세'는 앞의 관리비가 먼저 잡습니다. 세금은 개인(생활·고정)일 수도
  //      사업(부가세·종소세)일 수도 있어 자동 고정비 제안·강제 전환을 하지 않습니다.
  // v25: '🏦 대출이자' 카테고리 추가 — 세금 다음·보험 앞. '이자' 단독은 넣지 않아 '이자카페' 같은 상호를
  //      건드리지 않고, '대출이자'·'원리금'·'주담대'처럼 대출 상환이 분명한 말만 잡습니다.
  var CATEGORIES = [
    { id: 'savings', name: '적금', icon: '💰', color: '#facc15', keywords: [
      '적금', '청약', '주택청약', '자유적금', '정기적금', '예적금', '연금저축', 'irp', 'isa'
    ] },
    { id: 'maintenance', name: '관리비', icon: '🏠', color: '#4ade80', keywords: [
      '관리비', '아파트관리비', '공동관리비', '관리사무소', '입주자대표', '아파트아이',
      '전기요금', '전기세', '한국전력', '한전', '도시가스', '가스요금', '서울도시가스', '예스코', '코원에너지', '삼천리',
      '수도요금', '상하수도'
    ] },
    { id: 'tax', name: '세금', icon: '🏛️', color: '#a78bfa', keywords: [
      '자동차세', '재산세', '취득세', '등록면허세', '주민세', '지방세', '국세', '종합소득세', '종소세',
      '부가가치세', '부가세', '소득세', '원천세', '세금', '세무서', '위택스', '이택스', 'wetax', 'etax',
      '홈택스', 'hometax', '국세청'
    ] },
    { id: 'loan', name: '대출이자', icon: '🏦', color: '#f59e0b', keywords: [
      '대출이자', '대출원리금', '원리금', '이자납입', '이자상환', '대출상환', '주담대', '주택담보',
      '전세대출', '신용대출', '마이너스통장', '마통이자', '대출'
    ] },
    { id: 'insurance', name: '보험', icon: '🛡️', color: '#60a5fa', keywords: [
      '보험', '손해보험', '생명보험', '화재', '메리츠', 'db손해', 'db손', '롯데손해', '롯데손', '삼성화재', '삼성화',
      '현대해상', '현대해', '한화손', 'kb손해', 'kb손'
    ] },
    { id: 'fuel', name: '주유', icon: '⛽', color: '#34d399', keywords: [
      '주유', '주유소', '석유', 'gs칼텍스', 'sk에너지', 's-oil', '에쓰오일', '오일뱅크', '충전소', 'lpg', '경유', '휘발유'
    ] },
    { id: 'car', name: '하이패스·차량', icon: '🛣️', color: '#2dd4bf', keywords: [
      '고속도로', '일산대교', '하이패스', '통행료', '후불교통', '민자도로', '도로공사', '주차', '정비', '세차', '타이어', '교통카드', '대리운전', '자동차'
    ] },
    // 통신·렌탈·구독이 쇼핑·온라인보다 앞 — '네이버파이낸셜_쿠쿠_렌탈'도 통신·렌탈·구독으로.
    { id: 'telecom', name: '통신·렌탈·구독', icon: '📱', color: '#5b9bff', keywords: [
      '통신', 'skt', 'skb', 'sk브로드밴드', 'kt', 'lg유플러스', 'lg헬로', '스카이라이프', '알뜰', '렌탈', '쿠쿠', '코웨이', '청호',
      '넷플릭스', '유튜브', '구독', '아이클라우드', '시큐리티', '인터넷', '휴대폰', '멜론', '티빙'
    ] },
    // 배달음식은 쇼핑·온라인(쿠팡)·마트·카페보다 앞 — '쿠팡이츠_KCP'도, 메모에 '저녁'이 붙은 '배달의민족'도 배달음식으로(v20: 카페 앞으로 이동).
    { id: 'delivery', name: '배달음식', icon: '🛵', color: '#fb923c', keywords: [
      '쿠팡이츠', '배달의민족', '배민', '우아한형제들', '요기요', '위대한상상', '땡겨요', '배달특급', '먹깨비'
    ] },
    { id: 'mart', name: '마트·식료품', icon: '🛒', color: '#fbbf24', keywords: [
      '마트', '식자재', '이마트', '홈플러스', '롯데마트', '코스트코', '하나로', '노브랜드', '편의점',
      '씨유', 'cu', 'gs25', '세븐일레븐', '이마트24', '정육', '청과', '식료품'
    ] },
    { id: 'cafe', name: '카페·식당', icon: '☕', color: '#f472b6', keywords: [
      '커피', '카페', '메가', '스타벅스', '투썸', '이디야', '컴포즈', '빽다방', '식당', '음식',
      '치킨', '피자', '베이커리', '파리바게뜨', '분식', '점심', '저녁', '외식', '국밥', '버거'
    ] },
    { id: 'shopping', name: '쇼핑·온라인', icon: '🛍️', color: '#c084fc', keywords: [
      '쿠팡', '네이버', 'ssg', '지마켓', '옥션', '11번가', '무신사', '당근', '다이소', '애플',
      '이니시스', '올리브영', '쇼핑', '가전', '문구', '하이마트', '컬리'
    ] },
    { id: 'care', name: '병원·미용·생활', icon: '🏥', color: '#f87171', keywords: [
      '병원', '의원', '치과', '한의원', '약국', 'hair', '헤어', '미용', '철물', '세탁',
      '전기', '가스', '수도', '이발', '피부', '안경'
    ] },
    { id: 'etc', name: '기타', icon: '📦', color: '#94a3b8', keywords: [] }
  ];
  var CATEGORY_MAP = {};
  var CATEGORY_ALIASES = {};
  CATEGORIES.forEach(function (c) {
    CATEGORY_MAP[c.id] = c;
    CATEGORY_ALIASES[c.id] = c.id;
    CATEGORY_ALIASES[c.name] = c.id;
  });

  // v25: 대출이자 관련 값 판별 — 영문 loan·interest는 낱말 경계에서만 맞춥니다('sloane'·'interesting' 오탐 방지).
  function isLoanText(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (!s) return false;
    if (/대출|주담대|마이너스통장/.test(s)) return true;
    return /(?:^|[^a-z])loans?(?:[^a-z]|$)/.test(s) || /(?:^|[^a-z])interest(?:s)?(?:[^a-z]|$)/.test(s);
  }

  // '보험'·'주유'·'하이패스·차량' 같은 이름이나 id를 카테고리 id로 바꿉니다. 모르는 값이면 ''.
  function normalizeCategory(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    if (!s) return '';
    if (CATEGORY_ALIASES[s]) return CATEGORY_ALIASES[s];
    // v24: AI·수동 값이 '세금'/'tax'/'Tax payment'처럼 와도 'tax'로 (짧은 영문은 낱말 경계에서만 — 'taxi' 오탐 방지)
    if (/세금|(?:^|[^a-z])tax(?:[^a-z]|$)/i.test(s)) return 'tax';
    // v25: '대출이자'/'대출'/'loan'/'interest'/'Loan payment'처럼 와도 'loan'으로
    if (isLoanText(s)) return 'loan';
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (s.indexOf(CATEGORIES[i].name) !== -1) return CATEGORIES[i].id;
    }
    return '';
  }

  // 짧은 영문·숫자 키워드(cu·kt·skt 등)는 낱말 경계에서만 맞춥니다 (custom·ktx 오탐 방지).
  function keywordHit(text, kw) {
    // v24: '국세'는 앞에 한글이 붙은 '한국세탁'·'전국세일' 같은 상호에서 걸리지 않게
    //      앞 글자가 한글이 아닐 때만(맨 앞·공백·기호 뒤) 맞춥니다.
    if (kw === '국세') {
      var qi = 0;
      while ((qi = text.indexOf(kw, qi)) !== -1) {
        var qprev = qi > 0 ? text.charAt(qi - 1) : '';
        if (!/[가-힣]/.test(qprev)) return true;
        qi += kw.length;
      }
      return false;
    }
    if (/^[a-z0-9]{1,3}$/.test(kw)) {
      var i = 0;
      while ((i = text.indexOf(kw, i)) !== -1) {
        // v11: 앞뒤가 '영문자'일 때만 다른 낱말로 보고 막는다. 상호 뒤에 붙는 숫자(SKB61043 등)는 허용.
        var before = i > 0 ? text.charAt(i - 1) : '';
        var after = text.charAt(i + kw.length) || '';
        if (!/[a-z]/.test(before) && !/[a-z]/.test(after)) return true;
        i += kw.length;
      }
      return false;
    }
    return text.indexOf(kw) !== -1;
  }

  // 상호·메모·(선택)종류 힌트에서 카테고리 id를 추정합니다. 못 찾으면 'etc'.
  // v16: '스마트출금'·'스마트이체'의 '마트'가 '마트·식료품'으로 잘못 잡히지 않도록
  //      키워드 매칭 전에 '스마트출금|스마트이체|스마트'를 뺀 텍스트로 봅니다.
  //      (예: '스마트출금 김민엽' → 기타, '스마트출금 이마트' → 마트·식료품)
  function inferCategory(merchant, memo, kind) {
    var text = [merchant == null ? '' : merchant, memo == null ? '' : memo, kind == null ? '' : kind]
      .join(' ').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!text) return 'etc';
    var matchText = text.replace(/스마트출금|스마트이체|스마트/g, ' ');
    for (var i = 0; i < CATEGORIES.length; i++) {
      var c = CATEGORIES[i];
      for (var j = 0; j < c.keywords.length; j++) {
        if (keywordHit(matchText, c.keywords[j])) return c.id;
      }
    }
    return 'etc';
  }

  // 거래 하나의 카테고리 id: 수동 t.category 우선, 없으면 키워드 자동 추정.
  function categoryOfTx(t, kind) {
    if (!t) return 'etc';
    var manual = normalizeCategory(t.category);
    if (manual) return manual;
    return inferCategory(t.merchant, t.note, kind);
  }

  // v19: 고정비 기본 제안 — 새로 읽은 줄에만 쓰고, 이미 저장된 분류는 건드리지 않습니다.
  //  · 카테고리가 적금(v20)·관리비(v22)·보험·통신·렌탈·구독이거나,
  //  · 상호·메모에 보험·통신·렌탈·구독·적금·청약·대출이자 키워드가 있을 때만 '고정비'(fixed).
  //  · 취소·환불·이체로 판정된 줄에는 쓰지 않습니다.
  var FIXED_KEYWORDS = ['보험', '통신', '렌탈', '구독', '적금', '청약', '대출이자', '이자납부', '이자 납부'];
  function isFixedSuggested(merchant, note) {
    var cat = inferCategory(merchant, note);
    // v20: 적금 카테고리(적금·청약·연금저축·IRP·ISA)도 고정비로 제안
    // v22: 관리비 카테고리(관리비·전기요금·도시가스·수도요금)도 고정비로 제안
    // v25: 대출이자 카테고리(대출이자·원리금·주담대·전세대출·신용대출·마이너스통장 등)도 고정비로 제안
    if (cat === 'savings' || cat === 'maintenance' || cat === 'loan' || cat === 'insurance' || cat === 'telecom') return true;
    var text = [merchant == null ? '' : merchant, note == null ? '' : note].join(' ').toLowerCase();
    for (var i = 0; i < FIXED_KEYWORDS.length; i++) {
      if (text.indexOf(FIXED_KEYWORDS[i]) !== -1) return true;
    }
    return false;
  }
  // 새로 읽은 줄의 기본 분류 제안: 확실한 고정비면 'fixed', 아니면 'living'.
  function suggestClass(merchant, note, category) {
    var cat = normalizeCategory(category);
    if (cat === 'savings' || cat === 'maintenance' || cat === 'loan' || cat === 'insurance' || cat === 'telecom') return 'fixed';
    if (isFixedSuggested(merchant, note)) return 'fixed';
    return 'living';
  }

  // 거래들을 카테고리별로 묶어 금액 큰 순으로 돌려줍니다.
  //  · 이체 줄(기여 0)은 카테고리 합계에서 빠집니다.
  //  · 취소·환불 줄은 음수로 해당 카테고리에 반영됩니다.
  //  · 각 묶음 합계의 합 = 그 카드·계좌의 활성 합계(명세 총액과 0원 일치일 때 카드 총액).
  function groupByCategory(rows, opts) {
    opts = opts || {};
    var kind = opts.kind || '';
    var buckets = {};
    (rows || []).forEach(function (t) {
      if (!t) return;
      var isTransferRow = !!(t.isTransfer || t.cls === 'transfer') && !t.isCancel;
      if (isTransferRow) return;
      var contrib = rowContribution(t);
      if (!contrib) return;
      var id = categoryOfTx(t, kind);
      if (!buckets[id]) buckets[id] = { id: id, total: 0, count: 0, items: [] };
      buckets[id].total += contrib;
      buckets[id].count += 1;
      buckets[id].items.push(t);
    });
    var overall = 0;
    Object.keys(buckets).forEach(function (k) { overall += buckets[k].total; });
    var list = [];
    Object.keys(buckets).forEach(function (k) {
      var b = buckets[k];
      var meta = CATEGORY_MAP[b.id] || CATEGORY_MAP.etc;
      var pct = overall > 0 ? Math.round(b.total / overall * 1000) / 10 : 0;
      list.push({
        id: b.id, category: meta.name, icon: meta.icon, color: meta.color,
        label: meta.icon + ' ' + meta.name,
        total: b.total, count: b.count, pct: pct,
        items: b.items.slice().sort(sortTxsNewestFirst)
      });
    });
    list.sort(function (a, b) {
      if (b.total !== a.total) return b.total - a.total;
      if (b.count !== a.count) return b.count - a.count;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
    return list;
  }

  // ---------- CSV / 백업 ----------
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function buildCSV(txs, accounts) {
    var accName = {};
    (accounts || []).forEach(function (a) { accName[a.id] = a.name; });
    var rows = [['날짜', '계좌·카드', '상호', '금액(원)', '분류', '취소', '이체', '올린사람', '메모']];
    (txs || []).slice().sort(sortTxsOldestFirst).forEach(function (t) {
      var cls = CLASS_MAP[t.cls] || CLASS_MAP.living;
      rows.push([
        t.date, accName[t.accountId] || t.accountId, t.merchant, String(t.amount), cls.label,
        t.isCancel ? 'Y' : '', t.isTransfer ? 'Y' : '',
        (WHO_MAP[t.who] || WHO_LIST[0]).label, t.note || ''
      ]);
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  function buildBackup(state, now) {
    state = state || {};
    var accounts = sanitizeAccounts(state.accounts && state.accounts.length ? state.accounts : DEFAULT_ACCOUNTS);
    var txs = (state.txs || []).slice().sort(sortTxsOldestFirst).map(function (t) { return t; });
    var statements = {};
    Object.keys(state.statements || {}).forEach(function (k) {
      var v = state.statements[k];
      var total = (typeof v === 'number') ? v : (v && v.total);
      total = Math.round(Number(total));
      if (!isFinite(total) || total <= 0) return;
      statements[k] = { total: total, updatedAt: Number(v && v.updatedAt) || 0, sample: !!(v && v.sample) };
    });
    var confirms = {};
    Object.keys(state.confirms || {}).forEach(function (m) {
      var c = state.confirms[m] || {};
      var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
      if (myAt > 0 || wifeAt > 0) confirms[m] = { myAt: myAt, wifeAt: wifeAt, sample: !!c.sample };
    });
    var hanaTarget = Math.round(Number(state.settings && state.settings.hanaTarget) || 0);
    if (!isFinite(hanaTarget) || hanaTarget < 0) hanaTarget = 0;
    return {
      app: APP_ID,
      version: BACKUP_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      householdId: state.householdId || '',
      settings: { hanaTarget: Math.min(hanaTarget, MAX_AMOUNT) },
      accounts: accounts,
      txs: txs,
      statements: statements,
      confirms: confirms
    };
  }

  function parseBackup(text) {
    var data;
    try { data = JSON.parse(String(text)); }
    catch (err) { return { ok: false, error: 'JSON 파일을 읽지 못했어요. 파일이 손상되지 않았는지 확인해 주세요.' }; }
    if (!data || typeof data !== 'object' || !Array.isArray(data.txs)) {
      return { ok: false, error: '이 앱의 백업 파일(v2) 형식이 아니에요. (txs 목록이 없습니다)' };
    }
    var txs = [], skipped = 0;
    data.txs.forEach(function (raw) {
      var t = sanitizeTx(raw);
      if (t) txs.push(t); else skipped++;
    });
    var accounts = sanitizeAccounts(data.accounts);
    if (!accounts.length) accounts = sanitizeAccounts(DEFAULT_ACCOUNTS);
    var statements = {};
    if (data.statements && typeof data.statements === 'object') {
      Object.keys(data.statements).forEach(function (k) {
        var m = k.match(/^(\d{4}-\d{2})\|(.+)$/);
        if (!m || !isValidMonthKey(m[1])) return;
        var v = data.statements[k];
        var total = Math.round(Number((typeof v === 'number') ? v : (v && v.total)));
        if (!isFinite(total) || total <= 0) return;
        statements[k] = { total: Math.min(total, MAX_AMOUNT), updatedAt: Number(v && v.updatedAt) || 0, sample: !!(v && v.sample) };
      });
    }
    var confirms = {};
    if (data.confirms && typeof data.confirms === 'object') {
      Object.keys(data.confirms).forEach(function (m) {
        if (!isValidMonthKey(m)) return;
        var c = data.confirms[m] || {};
        var myAt = Number(c.myAt) || 0, wifeAt = Number(c.wifeAt) || 0;
        if (myAt > 0 || wifeAt > 0) confirms[m] = { myAt: Math.max(0, myAt), wifeAt: Math.max(0, wifeAt), sample: !!c.sample };
      });
    }
    var hanaTarget = Math.round(Number(data.settings && data.settings.hanaTarget) || 0);
    if (!isFinite(hanaTarget) || hanaTarget < 0) hanaTarget = 0;
    return {
      ok: true, accounts: accounts, txs: txs, statements: statements, confirms: confirms,
      hanaTarget: Math.min(hanaTarget, MAX_AMOUNT), skipped: skipped,
      exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : ''
    };
  }

  // ---------- 가상 샘플 데이터 (실제 개인정보·실제 금액 아님) ----------
  function buildSampleData(month, now) {
    var nowMs = (typeof now === 'number' && isFinite(now)) ? now : Date.now();
    var ym = isValidMonthKey(month) ? month : (function () {
      var d = new Date(nowMs); return monthKey(d.getFullYear(), d.getMonth());
    })();
    function day(n) { return ym + '-' + pad2(n); }
    // [일, 계좌id, 상호, 금액, 분류, 올린사람, note, isCancel, isTransfer]
    var spec = [
      [1, 'fixed', '가상보험(샘플)', 120000, 'fixed', 'my', '정기 납부'],
      [2, 'kbank', '가온마트(가상)', 128500, 'living', 'my', '장보기'],
      [2, 'hana', '별빛통신(가상)', 66000, 'fixed', 'my', '휴대폰'],
      [3, 'kb', '한빛전자(가상)', 350000, 'special', 'my', '가전 교체'],
      [3, 'wife', '가온마트(가상)', 72300, 'living', 'wife', '장보기'],
      [4, 'hyundai', '자재상회(가상)', 380000, 'business', 'my', '현서중기 자재'],
      [5, 'kbank', '다솜분식(가상)', 12000, 'living', 'my', '점심'],
      [5, 'fixed', '푸른관리(가상)', 285000, 'living', 'my', '월 관리비'],
      [6, 'samsung', '한빛전자(가상)', 540000, 'special', 'my', '노트북'],
      [6, 'kb', '다솜분식(가상)', 9000, 'living', 'my', '점심'],
      [7, 'hyundai', '가온마트(가상)', 156200, 'living', 'my', '장보기'],
      [8, 'kbank', '미리내주유소(가상)', 70000, 'living', 'my', '주유'],
      [8, 'wife', '새봄카페(가상)', 9800, 'living', 'wife', '커피'],
      [9, 'kb', '가온마트(가상)', 84300, 'living', 'my', '장보기'],
      [10, 'hyundai', '새봄카페(가상)', 8600, 'living', 'my', '커피'],
      [10, 'hana', '대출이자(가상)', 182000, 'fixed', 'my', '이자 납부'],
      [11, 'kbank', '별빛문구(가상)', 24500, 'living', 'my', '사무용품'],
      [11, 'samsung', '다솜분식(가상)', 13500, 'living', 'my', '점심'],
      [12, 'kb', '새봄카페(가상)', 11500, 'living', 'my', '커피'],
      [12, 'wife', '유아용품점(가상)', 145000, 'living', 'wife', '기저귀·물티슈'],
      [13, 'hyundai', '다솜분식(가상)', 28000, 'living', 'my', '외식'],
      [14, 'samsung', '별빛문구(가상)', 21000, 'living', 'my', '사무용품'],
      [15, 'kbank', '푸른세탁(가상)', 18000, 'living', 'my', '세탁'],
      [15, 'fixed', '별빛통신(가상)', 45000, 'fixed', 'my', '인터넷'],
      [15, 'hana', '가온마트(가상)', 64500, 'living', 'my', '장보기'],
      [16, 'kb', '미리내주유소(가상)', 62000, 'living', 'my', '주유'],
      [16, 'wife', '다솜분식(가상)', 11000, 'living', 'wife', '점심'],
      [17, 'hyundai', '별빛문구(가상)', 34000, 'living', 'my', '사무용품'],
      [18, 'kbank', '새봄카페(가상)', 6400, 'living', 'my', '커피'],
      [18, 'samsung', '푸른세탁(가상)', 32000, 'living', 'my', '세탁'],
      [19, 'hyundai', '장비수리(가상)', 250000, 'business', 'my', '현서중기 정비'],
      [19, 'kbank', '별빛구독(가상)', 17000, 'fixed', 'my', '구독'],
      [12, 'fixed', '푸른적금(가상)', 500000, 'fixed', 'my', '정기 적금'],
      [13, 'hyundai', '배달의민족(가상)', 24000, 'living', 'my', '저녁 배달'],
      [21, 'kbank', '쿠팡이츠(가상)', 18500, 'living', 'my', '점심 배달'],
      [20, 'kbank', '대박가전(가상)', 420000, 'special', 'my', '세탁기'],
      [20, 'hana', '새봄카페(가상)', 5300, 'living', 'my', '커피'],
      [21, 'kb', '별빛문구(가상)', 15000, 'living', 'my', '사무용품'],
      [21, 'wife', '유아용품점(가상)', 62000, 'special', 'wife', '유모차 부품'],
      [22, 'kbank', '가온마트(가상)', 96600, 'living', 'my', '장보기'],
      [22, 'samsung', '하늘약국(가상)', 18400, 'living', 'my', '영양제'],
      [23, 'kbank', '가온마트 환불(가상)', 12000, 'transfer', 'my', '반품 환불', true, false],
      [23, 'hyundai', '미리내주유소(가상)', 75000, 'living', 'my', '주유'],
      [24, 'kb', '하늘약국(가상)', 22000, 'living', 'my', '약'],
      [25, 'kbank', '내계좌이체(가상)', 500000, 'transfer', 'my', '적금 계좌로', false, true],
      [25, 'hana', '미리내주유소(가상)', 58000, 'living', 'my', '주유'],
      [26, 'hyundai', '가온마트(가상)', 112400, 'living', 'my', '장보기'],
      [26, 'wife', '가온마트(가상)', 54900, 'living', 'wife', '장보기'],
      [27, 'kbank', '하늘약국(가상)', 15000, 'living', 'my', '약'],
      [27, 'wife', '내계좌이체(가상)', 200000, 'transfer', 'wife', '공동 계좌로', false, true],
      [28, 'samsung', '가온마트(가상)', 88000, 'living', 'my', '장보기']
    ];
    var txs = spec.map(function (s, i) {
      var tx = sanitizeTx({
        id: 'smp' + pad2(i + 1), date: day(s[0]), accountId: s[1], merchant: s[2], amount: s[3],
        cls: s[4], who: s[5], note: s[6] || '', isCancel: !!s[7], isTransfer: !!s[8],
        sample: true, createdAt: nowMs - (spec.length - i) * 60000, updatedAt: nowMs - (spec.length - i) * 60000
      });
      return tx;
    }).filter(Boolean);

    // 7개 계좌 모두에 기준 명세가 있다고 가정. 국민카드만 일부러 540원 차이(빨간불 예시)
    var statements = {};
    DEFAULT_ACCOUNTS.forEach(function (acc) {
      var rows = txs.filter(function (t) { return t.accountId === acc.id; });
      var sum = 0;
      rows.forEach(function (t) { sum += rowContribution(t); });
      var total = acc.id === 'kb' ? (sum - 540) : sum;
      if (total > 0) statements[stmtKey(ym, acc.id)] = { total: total, updatedAt: nowMs, sample: true };
    });
    var confirms = {};
    confirms[ym] = { myAt: nowMs, wifeAt: 0, sample: true };
    return {
      month: ym,
      accounts: sanitizeAccounts(DEFAULT_ACCOUNTS),
      txs: txs,
      statements: statements,
      confirms: confirms,
      hanaTarget: 2000000
    };
  }

  var CORE = {
    APP_ID: APP_ID,
    BACKUP_VERSION: BACKUP_VERSION,
    MAX_AMOUNT: MAX_AMOUNT,
    WHO_LIST: WHO_LIST,
    WHO_MAP: WHO_MAP,
    CLASSES: CLASSES,
    CLASS_MAP: CLASS_MAP,
    DEFAULT_ACCOUNTS: DEFAULT_ACCOUNTS,
    ACCOUNT_COLORS: ACCOUNT_COLORS,
    fmtNum: fmtNum,
    fmtWon: fmtWon,
    fmtSignedWon: fmtSignedWon,
    fmtPercent: fmtPercent,
    fmtTime: fmtTime,
    fmtDateTime: fmtDateTime,
    parseAmountText: parseAmountText,
    pad2: pad2,
    toYMD: toYMD,
    todayYMD: todayYMD,
    isValidYMD: isValidYMD,
    parseYMD: parseYMD,
    monthKey: monthKey,
    isValidMonthKey: isValidMonthKey,
    monthOf: monthOf,
    txMonth: txMonth,
    monthTransactions: monthTransactions,
    planStatementCommit: planStatementCommit,
    prevMonthKey: prevMonthKey,
    nextMonthKey: nextMonthKey,
    monthLabelKo: monthLabelKo,
    daysInMonth: daysInMonth,
    sha256Hex: sha256Hex,
    normalizeHash: normalizeHash,
    deriveHouseholdId: deriveHouseholdId,
    normalizeFirebaseConfig: normalizeFirebaseConfig,
    escapeHtml: escapeHtml,
    genId: genId,
    sanitizeAccount: sanitizeAccount,
    sanitizeAccounts: sanitizeAccounts,
    findAccount: findAccount,
    detectRowFlags: detectRowFlags,
    sanitizeTx: sanitizeTx,
    rowContribution: rowContribution,
    captureCheck: captureCheck,
    normMerchant: normMerchant,
    dupKey: dupKey,
    markDuplicates: markDuplicates,
    stmtKey: stmtKey,
    statementTotalOf: statementTotalOf,
    buildSettlement: buildSettlement,
    buildHanaPerf: buildHanaPerf,
    confirmFor: confirmFor,
    parseDateText: parseDateText,
    parseAmountToken: parseAmountToken,
    parseTransactionsText: parseTransactionsText,
    normalizeAiPayload: normalizeAiPayload,
    guessIssuer: guessIssuer,
    guessMonth: guessMonth,
    normalizeMonthKey: normalizeMonthKey,
    issuerToken: issuerToken,
    matchAccount: matchAccount,
    accountKindForIssuer: accountKindForIssuer,
    suggestAccountId: suggestAccountId,
    nextClass: nextClass,
    buildSpotlight: buildSpotlight,
    isFixedSuggested: isFixedSuggested,
    suggestClass: suggestClass,
    FIXED_KEYWORDS: FIXED_KEYWORDS,
    normalizeIssuerText: normalizeIssuerText,
    normalizeAiV4: normalizeAiV4,
    sortTxsNewestFirst: sortTxsNewestFirst,
    sortTxsOldestFirst: sortTxsOldestFirst,
    filterTxs: filterTxs,
    CATEGORIES: CATEGORIES,
    CATEGORY_MAP: CATEGORY_MAP,
    normalizeCategory: normalizeCategory,
    inferCategory: inferCategory,
    categoryOfTx: categoryOfTx,
    groupByCategory: groupByCategory,
    buildCSV: buildCSV,
    buildBackup: buildBackup,
    parseBackup: parseBackup,
    buildSampleData: buildSampleData
  };

  root.FL_CORE = CORE;
  if (typeof module !== 'undefined' && module.exports) module.exports = CORE;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
