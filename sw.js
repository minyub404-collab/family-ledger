/* MYS가계부 v25 — 오프라인 캐시 Service Worker
 * 전략: 같은 origin GET 요청은 network-first(온라인이면 항상 최신 응답 + 캐시 갱신),
 *       네트워크 실패 시 캐시 폴백. 내비게이션 실패 시 ./index.html 폴백.
 * v25: '🏦 대출이자' 카테고리 추가(대출이자·대출원리금·원리금·이자납입·이자상환·대출상환·주담대·주택담보·전세대출·신용대출·마이너스통장·마통이자·대출, 세금 다음·보험 앞 · 새로 읽은 줄 고정비 기본 제안 · 수정 시트에서 '대출이자'를 고르면 생활→고정비) · 전 파일 ?v=25
 * v24: '🏛️ 세금' 카테고리 추가(자동차세·재산세·취득세·종합소득세·부가세·세금·홈택스·위택스, 관리비 다음·보험 앞 · 수정 시트에서 골라도 분류 강제 전환 없음) · 전 파일 ?v=24
 * v23: 홈 총지출 밑 6칸(순 생활비·고정비·사업지출비·적금·배달·유류비)을 누르면 상세 내역 바텀시트(홈 카드와 같은 금액·건수 · 카테고리별/전체 · 줄 탭 → 거래 수정 → 이 시트로 복귀) · 전 파일 ?v=23
 * v22: '🏠 관리비' 카테고리 추가(관리비·전기요금·도시가스·수도요금, 새로 읽은 줄 고정비 기본 제안 · 수정 시트에서 고르면 생활→고정비) · 전 파일 ?v=22
 * v21: '명세 없음' 배지 제거 — 기준 총액 없는 카드·계좌는 홈 행·시트 헤더 모두 배지 없이 금액만(✓ · 차이 ±X원 배지는 유지) · 전 파일 ?v=21
 * v20: 홈 3칸 아래 미니 3칸 '적금·배달·유류비'(총지출에 더하지 않는 교차 요약) · '💰 적금' 카테고리(적금·청약·연금저축·IRP·ISA, 새로 읽은 줄 고정비 기본 제안) · 거래 수정 시트 카테고리 선택 · 전 파일 ?v=20
 * v19: 총지출 = 순 생활비 + 고정비 + 사업지출비 · 홈 히어로 3칸 분해 · 거래 분류에 '고정비(fixed)' 추가(생활 → 고정 → 사업 → 제외) · 전 파일 ?v=19
 * v18: Firebase 실시간 부부 동기화 연결(family-ledger-a3fa5) — config.js firebaseConfig 반영 · 설정 → 공유·백업에 '실시간 동기화' 상태·가정 ID 복사·Firestore 안내 · 전 파일 ?v=18
 * v17: 카드·계좌 시트 거래 줄 본체 탭 → 거래 수정 시트(openTxSheet) · 오른쪽 분류 배지 탭 → 분류 순환(cycleCls) · 저장·삭제 후 원래 시트 복귀 · 전 파일 ?v=17
 * v16: '스마트출금' 마트 오탐 수정(core.js) · 카드·계좌 시트 헤더 이름 말줄임 수정(top) · 전 파일 ?v=16
 * v15: 홈 카드·계좌 행 iOS 스타일 스와이프 삭제(왼쪽으로 쓱 → 빨간 삭제 버튼 → 확인 다이얼로그) · 이체 줄 탭 → 생활 되살리기 · 전 파일 ?v=15
 * v14: 카드·계좌 시트 '이번 달 내역 삭제' 원탭 삭제 + 잠금 화면 입장 버튼 타원 수정 · 전 파일 ?v=14
 * v13: 앱 이름 MYS가계부 · 흰 바탕 하트 아이콘(icon-180/192/512.png?v=13, favicon.svg?v=13) · 전 파일 ?v=13
 * v12: 카드·은행 실제 로고 타일 logos/*.svg 11개 번들 프리캐시(오프라인에서도 로고 선명)
 * v11: 7·8자리 순 생활비 좌우 잘림 수정 — 큰 숫자 clamp(28px,9.5vw,44px), 입력칸 16px 이상(iOS 자동 확대 방지)
 * v10: 은행 통장 캡처 총액 추정 금지·출금 전용·기준 총액 미표시 결과 시트·🛵 배달음식 카테고리(캐시 v10)
 * v9: 내비게이션(HTML) 요청도 cache:'no-cache'로 보내 iOS Safari HTTP 캐시의
 *     구버전 index.html + 신버전 app.js 엇박자를 없앤다.
 * Firebase / Gemini API 요청은 다른 origin이라 이 파일이 건드리지 않습니다.
 */
const CACHE_NAME = 'family-ledger-v25';
const PRECACHE_URLS = [
  './',
  './index.html',
  './config.js?v=25',
  './core.js?v=25',
  './app.js?v=25',
  './manifest.json?v=25',
  './icon-180.png?v=25',
  './icon-192.png?v=25',
  './icon-512.png?v=25',
  './favicon.svg?v=25',
  './logos/kb.svg?v=25',
  './logos/hana.svg?v=25',
  './logos/hyundaicard.svg?v=25',
  './logos/kbank.svg?v=25',
  './logos/samsungcard.svg?v=25',
  './logos/shinhan.svg?v=25',
  './logos/woori.svg?v=25',
  './logos/kakaobank.svg?v=25',
  './logos/toss.svg?v=25',
  './logos/nh.svg?v=25',
  './logos/lotte.svg?v=25'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function fromCache(request) {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    if (request.mode === 'navigate') {
      return caches.match('./index.html').then((fallback) => fallback || caches.match('./'));
    }
    return undefined;
  });
}

function networkFirst(request) {
  // v9: 내비게이션 포함 모든 같은-origin GET을 no-cache로 — HTTP 캐시가 구버전 HTML을
  // 돌려줘 구버전 CSS(index.html) + 신버전 JS(app.js)가 섞이는 문제를 막는다.
  const fetchPromise = fetch(request, { cache: 'no-cache' });

  return fetchPromise
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, copy))
          .catch(() => {});
        return response;
      }
      return fromCache(request).then((cached) => cached || response);
    })
    .catch(() => fromCache(request).then((cached) => {
      if (cached) return cached;
      return new Response('오프라인 상태이며 캐시된 내용이 없습니다.', {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith(networkFirst(request));
});
