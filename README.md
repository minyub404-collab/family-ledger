# 우리집 가계부 v9 (family-ledger)

부부 2인 전용 **월말 결산 가계부 PWA**입니다. 단일 정적 사이트(HTML/CSS/JS)라 GitHub Pages에 그대로 올릴 수 있고, 아이폰 Safari에서 **공유 → 홈 화면에 추가**로 앱처럼 열 수 있습니다.

**v9 한 줄 요약: iOS 캐시 엇박자 영구 수정 — 내비게이션(HTML)도 `no-cache`로 받아 구버전 index.html + 신버전 app.js 조합을 없애고, CSS·JS에 `?v=9` 캐시버스터, 새 Service Worker 인수 시 자동 새로고침, 카테고리 분류에서 실제 업종을 결제대행사(네이버·이니시스)보다 먼저 매칭해 `네이버파이낸셜_쿠쿠_렌탈` → `📱 통신·렌탈·구독`, `한국도로공사서하남주유소` → `⛽ 주유`, 그리고 `주유·차량`을 `⛽ 주유`·`🛣️ 하이패스·차량` 2개로 분리(9개 카테고리). (v8 한 줄: 파일만 딱 올리면 알아서 척척척 — 홈 · 내역 · 설정 3개 탭, 토스 스타일 초단순 화면. v8: 홈에서 카드·계좌 행을 누르면 카테고리별 묶음 바텀시트 — 상호 키워드로 자동 분류한 8개 카테고리(🛡️ 보험 · ⛽ 주유·차량 · 🛒 마트·식료품 · ☕ 카페·식당 · 🛍️ 쇼핑·온라인 · 📱 통신·렌탈·구독 · 🏥 병원·미용·생활 · 📦 기타)를 금액 큰 순으로 비율 바와 함께 보여 주고, 카테고리를 톡 누르면 거래가 펼쳐지며 줄을 누르면 생활→제외→사업 즉시 전환 / v7: 귀속 월(`billingMonth`) 집계 — 명세서에서 담은 거래는 결제일이 전월·할부 회차여도 명세서 귀속 월의 결산·내역에 포함되고, 다시 담아도 중복 없이 정리 / v6: 할부·전월 거래 누락 수정 — 모든 페이지를 날짜와 상관없이 1줄도 빠짐없이 추출하는 프롬프트 강화 + 합계 차이≠0이면 `gemini-3.8-flash`로 자동 1회 재시도 후 더 정확한 결과 채택 / v5: 기본 모델 `gemini-3.5-flash-lite` + 404 자동 폴백)**

- **월말 결산 공식**: `전체 총액 − 특별지출 제외 − 현서중기 사업비 = 순 생활비`
- **홈(결산) 화면**: 월 선택 → 큰 숫자 **순 생활비** + `총 X − 제외 Y` 한 줄 → 메인 버튼 **`+ 명세서 올리기`** 하나 → 카드별 슬림 1줄 카드(`현대카드 · 414,200원 · ✓` / 차이 있으면 `차이 +540원` 빨간 배지) → (목표 설정 시에만) 하나은행 실적 얇은 게이지 → `MY 확인` / `배우자 확인` 버튼
- **파일 올리면 즉시 자동 실행**: 사진·PDF를 고르면 카드사·귀속 월·기준 총액을 묻지 않고 바로 Gemini 분석 시작(`현대카드 명세서 읽는 중…`)
  - Gemini가 JSON으로 자동 추출: `issuer`(카드사·은행) · `statementMonth`(YYYY-MM) · `statementTotal`(기준 총액) · `transactions`(모든 페이지 거래)
  - 파일명도 힌트로 전달해 문서에 이름이 없어도 카드사를 자동 판별하고, 기존 계좌·카드 이름과 비슷하면(현대카드·국민카드·하나은행·K뱅크 등) 그 카드로, 없으면 새 카드·계좌를 자동으로 만들어 담습니다
- **결과 시트 1장**: `현대카드 · 2026-12`(탭할 때만 수정) · 검증 배지 `✓ 오차 0원 일치`(초록) / `차이 +1,000원`(빨강, 이때만 `금액 수정` 강조) · `기준 총액 / 읽은 합계 / 건수` · 줄을 톡톡 눌러 `생활 → 제외 → 사업` 전환 · **`결산에 바로 담기`** 큰 버튼 하나
- **Gemini 키가 없을 때**: `설정에서 Gemini 무료 키를 한 번만 넣어 주세요` + `설정 열기` 버튼 하나만
- **내역 탭**: 검색 + 월별 목록(1~2줄 행), 분류 칩 1탭 전환, 행을 누르면 수정·삭제 시트
- **v8 카테고리 시트**: 홈의 카드·계좌 행(예: `현대카드 2,068,440원 ✓`)을 누르면 바텀시트가 열립니다 — 헤더에 카드 이름·귀속 월·총액·`✓`(또는 `차이`) 배지, `카테고리별`(기본) | `전체` 세그먼트. `카테고리별`은 상호·메모 키워드로 자동 분류(기존에 담아 둔 거래도 바로 분류, 수동 `category`가 있으면 우선)한 카테고리를 금액 큰 순으로 `아이콘 이름 · N건 · 금액 · 비율 바 · %`로 보여 주고, 카테고리 행을 누르면 거래 줄이 펼쳐집니다. 거래 줄을 누르면 `생활 → 제외 → 사업` 순환(합계 즉시 반영), 하단에 `닫기`와 `내역 탭에서 자세히 보기` 링크
- **설정 탭 카드 3개**: ① Gemini API 키(`✓ 연결됨 (자동 인식 중)` 배지, 키 변경/삭제, 모델·보안·발급 안내는 접기) ② 계좌·카드 & 하나은행 실적(접기) ③ 공유·백업(Firebase 상태 한 줄, JSON 백업/복원, CSV, 샘플, 초기화, CSV 붙여넣기는 접기)
- **기존 데이터 그대로 호환**: localStorage 키(`family_ledger_*_v2`)와 Firestore 경로·스키마(`entries`·`statements`·`confirms`·`meta/settings`) 동일. 이미 저장한 Gemini 키(`family_ledger_gemini_key_v2` / `geminiApiKey`)를 그대로 읽습니다
- **모드**: `config.js`의 `firebaseConfig`가 비어 있으면 `로컬 저장 모드`(localStorage), 채우면 `실시간 부부 공유 모드`(Firestore)
- 다크 모드 · 390px 모바일 최적화(노치 safe-area 대응) · 오프라인 캐시(`sw.js`, `family-ledger-v9`)

## 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 화면 + 스타일. `config.js → core.js → app.js` 순으로 로드 |
| `config.js` | 공개 설정 (Firebase 설정, 가족 코드 해시, 앱 이름). **비밀번호 원문·API 키·개인정보 금지** |
| `core.js` | DOM 없는 순수 로직 (합계 대조 검증, 중복·취소·이체 감지, 결산 계산, v8 자동 카테고리 분류 `inferCategory`·묶음 집계 `groupByCategory`, CSV 파서, Gemini JSON 정규화, v4 자동 판별 `guessIssuer`·`guessMonth`·`matchAccount`·`normalizeAiV4`, 백업, 가상 샘플 데이터) |
| `app.js` | 3개 탭(홈·내역·설정) 렌더링, v8 카드·계좌 카테고리 시트, 잠금, 로컬/Firestore 저장소, 명세서 업로드 → Gemini 자동 인식 → 결과 시트 → 결산 담기 |
| `sw.js` | 오프라인 캐시 Service Worker (`CACHE_NAME = 'family-ledger-v9'`) |
| `manifest.json` | PWA 매니페스트 |
| `icon-180.png` / `icon-192.png` / `icon-512.png` | 홈 화면 아이콘 |
| `FIRESTORE_RULES.txt` | Firestore 보안 규칙 v2 + 적용 방법 |
| `.nojekyll` | GitHub Pages에서 Jekyll 처리 생략 |

## 1. 로컬 미리보기 (지금 상태 그대로)

`config.js`의 `firebaseConfig: null`, `familyCodeHash: ""` 상태에서는 그냥 열면 됩니다.

```
cd family-ledger-site
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

- 첫 화면에서 가족 비밀번호(4자 이상, 8자 이상 권장)를 정하면 이 기기에만 기억되고 다음부터 자동 입장합니다.
- **⚙ 설정 → 공유·백업 → `샘플 불러오기`** 로 **가상 상호·가상 금액** 샘플을 바로 볼 수 있습니다. `전체 초기화`로 언제든 비울 수 있습니다.

## 2. Gemini API 키 (선택 · 캡처 자동 인식)

1. [Google AI Studio](https://aistudio.google.com/apikey) 접속 (구글 계정 로그인)
2. **Create API key** → 프로젝트 선택 → 키 복사
3. 앱 **⚙ 설정 → Gemini API 키** 칸에 붙여넣고 **저장** (이미 키가 있으면 `✓ 연결됨 (자동 인식 중)` 배지가 보이고, 바꿀 때만 새 키를 붙여넣습니다)
   - 키는 **그 기기의 브라우저 `localStorage`에만** 저장됩니다. 코드·GitHub·JSON 백업 파일에는 절대 들어가지 않아요.
   - 모델 기본값은 `gemini-3.5-flash-lite` (2026-12-01 `gemini-2.5-flash` 사용 중단에 따른 무료 대체 모델. 설정의 `모델 · 보안 · 무료 키 발급` 접기 안에서 `gemini-3.8-flash`·`gemini-3.6-flash` 등으로 수정 가능)
   - 예전 기본값 `gemini-2.5-flash`가 저장돼 있으면 앱을 열 때 자동으로 `gemini-3.5-flash-lite`로 교체하고, 선택한 모델이 404(deprecated)를 내면 `gemini-3.5-flash-lite → gemini-3.8-flash → gemini-3.6-flash` 순서로 자동 재시도합니다
   - **v7 귀속 월 집계**: 명세서에서 담은 거래에는 명세서 귀속 월 `billingMonth`(예: `2026-12`)가 붙어, 결제일이 11월·4월인 전월·할부 회차 거래도 12월 결산·내역에 포함됩니다(`billingMonth`가 없는 수동·샘플 거래는 예전처럼 결제일의 월로 집계). 내역에서는 원래 결제일(`2026-04-10 결제`)이 그대로 보입니다. 같은 명세서를 다시 담으면 기존 거래는 새로 넣지 않고 귀속 월만 맞춰 중복이 생기지 않습니다
   - **v6 추출 정확도**: 프롬프트가 모든 페이지의 거래 줄을 날짜와 상관없이(전월 말일 결제·할부 회차 `2/6`·`2/3`·`9/24` 등) 빠짐없이 읽고, 할부는 원금 총액이 아니라 이번 달 청구액만 쓰며, `statementTotal` 합계를 스스로 검증하게 합니다. 그래도 `gemini-3.5-flash-lite` 결과의 합계 차이가 0원이 아니면 `gemini-3.8-flash`로 1회 더 읽어 차이(`|diff|`)가 더 작은(또는 0원인) 결과를 자동으로 채택합니다
4. **홈 → `+ 명세서 올리기`** → 사진·PDF 선택만 하면 끝 (여러 장·여러 페이지 PDF 가능, 파일 1개 10MB · 합계 14MB까지)
   - 브라우저에서 `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`로 직접 호출해
     `{ issuer, statementMonth, statementTotal, transactions: [{ date, merchant, amount, isCancel, isTransfer, category, note }] }` JSON을 받아옵니다.

**보안 안내 (꼭 지켜 주세요)**
- ⚠ 카드번호·주민번호·계좌번호 전체가 보이는 화면은 올리지 마세요. **상호·금액만 보이게 가린 내역 화면**만 올리세요.
- 키를 지우려면 ⚙ 설정 → **키 삭제** (브라우저에서 바로 삭제됩니다).

### API 키가 없어도 입력은 가능

키 없이 `+ 명세서 올리기`를 누르면 `설정에서 Gemini 무료 키를 한 번만 넣어 주세요` 안내와 `설정 열기` 버튼만 뜹니다.
키 없이도 **⚙ 설정 → 공유·백업 → 고급: CSV·텍스트 붙여넣기로 줄 추가** 에서 한 줄에 `날짜, 상호, 금액` (쉼표·탭·공백 모두 가능)으로 넣을 수 있습니다.
```
2026-12-24, 가온마트, 128,500
12.24 19:40 새봄카페 5,600원
12/25	다솜분식	12,000
12.26 가온마트 환불 -12,000
```

## 3. 사용 흐름 (올리기 → 0원 검증 → 바로 담기)

1. **홈**에서 `+ 명세서 올리기` → 카드·은행 명세서 사진/PDF 선택 (여러 개·여러 페이지 가능)
2. 고르자마자 **자동으로 Gemini 분석 시작** — 로딩 시트 `현대카드 명세서 읽는 중…`
3. **결과 시트** 한 장:
   - 상단 `현대카드 · 2026-12` (탭하면 카드사·귀속 월·기준 총액만 수정 가능)
   - 검증 배지: `✓ 오차 0원 일치`(초록) 또는 `차이 +1,000원`(빨강 → `금액 수정` 버튼 강조)
   - `기준 총액 / 읽은 합계 / 건수` + 거래 줄 목록. 줄을 톡톡 눌러 `생활 → 제외 → 사업` 전환 (취소·이체 줄은 자동 제외)
   - 오차 0원이면 **`결산에 바로 담기`** 활성. 차이가 나면 비활성이고 `차이를 인정하고 담기`(확인 창)만 제공
4. 담으면 그 달의 홈으로 이동 — 카드별 슬림 카드(`현대카드 · 414,200원 · ✓`, 차이는 `차이 +540원` 빨간 배지), 순 생활비·하나은행 실적 게이지·`MY 확인` / `배우자 확인` 즉시 갱신
5. **내역** 탭: 검색, 월별 목록, 분류 칩 1탭 전환, 행을 누르면 수정·삭제 시트
6. **홈**에서 카드·계좌 행을 누르면 **카테고리별 시트** — 금액 큰 순 카테고리, 톡 누르면 거래 펼침, 줄을 누르면 분류 순환

## 4. Firebase 실시간 부부 공유 설정 (초간단)

1. **Firebase 콘솔**(https://console.firebase.google.com) → 프로젝트 추가
2. 프로젝트 설정 → 내 앱 → 웹 앱(`</>`) 등록 → SDK 설정의 `firebaseConfig` 객체를 복사해 `config.js`의 `firebaseConfig`에 붙여넣기
   - Firebase 웹 설정 값은 공개되어도 되는 식별자입니다. (실제 보호는 Firestore 규칙으로 합니다)
3. 빌드 → **Firestore Database** 만들기 → 프로덕션 모드
4. **가족 코드 정하기**: 부부가 함께 쓸 코드(8자 이상 권장)의 SHA-256 해시를 만듭니다.

   ```
   python3 -c "import hashlib; print(hashlib.sha256(input().encode()).hexdigest())"
   ```

   → 코드를 입력하고 Enter → 나온 64자리 값을 `config.js`의 `familyCodeHash`에 붙여넣습니다. (평문 코드는 어디에도 저장하지 않습니다.)
5. 해시 앞 20자리가 **가정 ID(householdId)** 입니다. `FIRESTORE_RULES.txt`의 `YOUR_HOUSEHOLD_ID` 자리에 넣고, Firestore → 규칙 탭에 붙여넣고 게시합니다. (앱 ⚙ 설정 → 가정 ID에서도 확인·복사 가능)
6. 두 기기에서 같은 가족 코드로 입장 → ⚙ 설정 → Firebase 공유 상태가 **실시간 부부 공유 모드**인지 확인

### 데이터 구조 (Firestore)

```
ledgers/{householdId}/entries/{txId}
  { date:'YYYY-MM-DD', billingMonth?:'YYYY-MM', accountId, merchant, amount, cls:'living'|'special'|'business'|'transfer',
    isCancel, isTransfer, who:'my'|'wife', note, sample, createdAt, updatedAt }
ledgers/{householdId}/statements/{month|accountId}
  { month:'YYYY-MM', accountId, total, updatedAt, sample }
ledgers/{householdId}/confirms/{month}
  { month:'YYYY-MM', myAt, wifeAt, updatedAt, sample }
ledgers/{householdId}/meta/settings
  { accounts:[{id,name,kind,color}], hanaTarget, updatedAt }
```

## 5. GitHub Pages 배포

→ https://minyub404-collab.github.io/family-ledger/ 에서 바로 열립니다 (main 푸시 → GitHub Pages 자동 배포).
아이폰 Safari **공유 → 홈 화면에 추가**로 앱처럼 쓸 수 있습니다.

## 6. 설정 탭 요약 (카드 3개)

- **Gemini API 키**: 저장돼 있으면 `✓ 연결됨 (자동 인식 중)` 배지 + `새 키로 바꾸려면 붙여넣기` 칸 + `키 변경`/`삭제`. 모델·보안 안내·Google AI Studio 발급 링크는 `모델 · 보안 · 무료 키 발급` 접기 안에 숨김
- **계좌·카드 & 하나은행 실적**: `계좌·카드 관리 · 하나은행 실적 목표` 접기 안에서 기본 `K뱅크 · 국민 · 현대카드 · 하나은행 · 삼성카드 · 배우자 계좌 · 고정비·기타` 이름 수정·추가·삭제, 하나은행 목표액(0원이면 홈 게이지 숨김)
- **공유·백업**: Firebase 상태 한 줄(로컬 저장 모드 / 부부 공유 연결됨), JSON 백업/복원(키 미포함), CSV 내보내기, 샘플 불러오기, 전체 초기화. `고급: CSV·텍스트 붙여넣기로 줄 추가`는 접기 안에 숨김

## 7. 보안 · 개인정보 주의

- 이 저장소에는 **실제 가족 비밀번호, API 키, 개인정보, 실제 잔액이 전혀 들어 있지 않습니다.**
- Gemini API 키는 오직 사용자의 브라우저 `localStorage`에만 있고, 백업 JSON에도 포함되지 않습니다.
- 샘플 데이터의 상호(`가온마트(가상)` 등)와 금액은 모두 가상입니다.
- 가족 코드 잠금은 앱 화면의 잠금입니다. Firestore 데이터 보호는 `FIRESTORE_RULES.txt`의 규칙(우리 가정 ID만 허용)으로 설정하세요.
