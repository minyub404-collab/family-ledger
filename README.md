# 우리집 가계부 v2 (family-ledger)

부부 2인 전용 **월말 결산 가계부 PWA**입니다. 단일 정적 사이트(HTML/CSS/JS)라 GitHub Pages에 그대로 올릴 수 있고, 아이폰 Safari에서 **공유 → 홈 화면에 추가**로 앱처럼 열 수 있습니다.

- **월말 결산 공식**: `전체 총액 − 특별지출 제외 − 현서중기 사업비 = 순 생활비`
- **캡처·PDF 업로드**: 카드·은행 명세서 캡처 여러 장과 **PDF 명세서(여러 페이지 포함)** 를 함께 올려 내역 추출 (Gemini API 또는 CSV·텍스트 붙여넣기·직접 입력)
  - Gemini가 PDF를 네이티브로 읽어 모든 페이지의 거래를 빠짐없이 JSON으로 정리합니다 (`inline_data` + `application/pdf`)
  - 용량 가드: 파일 1개 10MB · 합계 14MB까지 (Gemini inline 요청 20MB 제한 이내). 큰 PDF는 페이지를 나눠 올리라고 안내합니다
- **오차 0원 검증 게이트**: `기준 총액`과 `활성 항목 합계`가 0원 일치해야 `월말 결산에 반영` 버튼 활성화 (차이가 나면 빨간불 + 원본 캡처 나란히 보기 + 예외 저장 체크)
- **자동 감지**: 같은 날짜·상호·금액 중복 의심 배지, 취소·환불(마이너스), 내 계좌 간 이체 자동 표시
- **분류 1탭 칩**: `생활` / `특별제외` / `사업(현서중기)` / `이체·취소`
- **부부 공동 결산 확인**: `MY님 확인` / `배우자 확인` 토글 → 누른 날짜·시각 기록
- **하나은행 실적 게이지**: 목표액 편집 가능
- **모드**: `config.js`의 `firebaseConfig`가 비어 있으면 `로컬 저장 모드`(localStorage), 채우면 `실시간 부부 공유 모드`(Firestore)
- 다크 모드 · 390px 모바일 최적화 · 오프라인 캐시(`sw.js`, `family-ledger-v3`)

## 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 화면 + 스타일. `config.js → core.js → app.js` 순으로 로드 |
| `config.js` | 공개 설정 (Firebase 설정, 가족 코드 해시, 앱 이름). **비밀번호 원문·API 키·개인정보 금지** |
| `core.js` | DOM 없는 순수 로직 (합계 대조 검증, 중복·취소·이체 감지, 결산 계산, CSV 파서, Gemini JSON 정규화, 백업, 가상 샘플 데이터) |
| `app.js` | 4개 탭(결산·캡처·내역·설정) 렌더링, 잠금, 로컬/Firestore 저장소, Gemini 호출 |
| `sw.js` | 오프라인 캐시 Service Worker (`CACHE_NAME = 'family-ledger-v3'`) |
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
- 상단에 `로컬 저장` 배지가 표시됩니다.
- 빈 결산 화면의 **샘플 데이터 보기**(또는 ⚙ 설정 → 샘플 데이터 불러오기)로 **가상 상호·가상 금액** 샘플을 바로 볼 수 있습니다. `샘플만 지우기` / `전체 데이터 초기화`로 언제든 비울 수 있습니다.

## 2. Gemini API 키 (선택 · 캡처 자동 인식)

1. [Google AI Studio](https://aistudio.google.com/apikey) 접속 (구글 계정 로그인)
2. **Create API key** → 프로젝트 선택 → 키 복사
3. 앱 **⚙ 설정 → 🔑 Gemini API 키** 칸에 붙여넣고 **키 저장**
   - 키는 **그 기기의 브라우저 `localStorage`에만** 저장됩니다. 코드·GitHub·JSON 백업 파일에는 절대 들어가지 않아요.
   - 모델 기본값은 `gemini-2.5-flash` (설정에서 수정 가능)
4. **📸 캡처** 탭 → 명세서 정보 입력 → 이미지·PDF 업로드 → **✨ Gemini로 캡처·PDF 인식**
   - 브라우저에서 `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`로 직접 호출해
     `{ statementTotal, transactions: [{ date, merchant, amount, isCancel, isTransfer, category, note }] }` JSON을 받아옵니다.

**보안 안내 (꼭 지켜 주세요)**
- ⚠ 카드번호·주민번호·계좌번호 전체가 보이는 화면은 올리지 마세요. **상호·금액만 보이게 가린 내역 화면**만 올리세요.
- 키를 지우려면 ⚙ 설정 → **키 삭제** (브라우저에서 바로 삭제됩니다).

### API 키가 없어도 100% 동작

키가 없어도 에러로 막지 않습니다. **📸 캡처** 탭에서:
- **CSV·텍스트 붙여넣기**: 한 줄에 `날짜, 상호, 금액` (쉼표·탭·공백 모두 가능)
  ```
  2026-12-24, 가온마트, 128,500
  12.24 19:40 새봄카페 5,600원
  12/25	다솜분식	12,000
  12.26 가온마트 환불 -12,000
  ```
- **＋ 빈 줄 추가**로 직접 입력
- 올린 캡처는 검증 게이트 옆에 원본 썸네일로 나란히 보이고, 누르면 확대됩니다.

## 3. 사용 흐름 (캡처 → 0원 검증 → 결산 반영)

1. **📸 캡처**: 대상 계좌·카드 / 귀속 월 / **청구서·명세서 기준 총액** / 올린 사람(MY·배우자) 선택
2. 캡처 이미지·PDF 업로드(여러 개, 섞어서 가능) → Gemini 인식 또는 CSV 붙여넣기·직접 입력
3. **합계 대조 검증** 카드가 실시간 계산
   - `차이 ≠ 0원` → 빨간불 `차이 +1,000원` / `차이 −540원`, 원본 썸네일 + 기준·합계 나란히, 줄 금액 수정·추가·삭제로 맞추기
   - `차이 = 0원` → 초록불 `✓ 오차 0원 일치` → **✓ 월말 결산에 반영** 버튼 활성화
   - 어쩔 수 없이 차이가 나면 `차이가 나도 그대로 반영 (예외 저장)` 체크 → 확인 창 한 번 더 → 반영
4. 줄마다 1탭 칩으로 `생활 / 특별제외 / 사업(현서중기) / 이체·취소` 분류. 취소·환불 줄은 마이너스, 이체 줄은 합계에서 제외
5. **📊 결산**: 계좌·카드별 `총액 · 제외금액 · 순 생활비 · 검증 배지(초록 오차 0원 일치 / 빨간 차이)` → 하나은행 실적 게이지 → `MY님 확인` / `배우자 확인` 토글(누르면 날짜·시각 기록)
6. **📋 내역**: 월 전체 검색, 계좌·카드 / 분류 / 올린 사람 필터, 분류 칩 즉시 전환(결산 즉시 재계산), 인라인 수정·삭제, CSV 내보내기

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
  { date:'YYYY-MM-DD', accountId, merchant, amount, cls:'living'|'special'|'business'|'transfer',
    isCancel, isTransfer, who:'my'|'wife', note, sample, createdAt, updatedAt }
ledgers/{householdId}/statements/{month|accountId}
  { month:'YYYY-MM', accountId, total, updatedAt, sample }
ledgers/{householdId}/confirms/{month}
  { month:'YYYY-MM', myAt, wifeAt, updatedAt, sample }
ledgers/{householdId}/meta/settings
  { accounts:[{id,name,kind,color}], hanaTarget, updatedAt }
```

## 5. GitHub Pages 배포 (아직 안 함)

```
cd family-ledger-site
git init -b main
git add .
git commit -m "Family ledger v2"
gh repo create <저장소이름> --public --source=. --push
gh api --method POST repos/<계정>/<저장소이름>/pages --input - <<'JSON'
{"source":{"branch":"main","path":"/"}}
JSON
```

→ `https://<계정>.github.io/<저장소이름>/` 접속 → 아이폰 Safari **공유 → 홈 화면에 추가**.

## 6. 설정 탭 요약

- **🔑 Gemini API 키**: 입력/저장/삭제(브라우저 localStorage 전용), 모델 수정, Google AI Studio 발급 안내, 보안 안내
- **💳 계좌·카드 목록**: 기본 `K뱅크 · 국민 · 현대카드 · 하나은행 · 삼성카드 · 배우자 계좌 · 고정비·기타` 추가/이름 수정/삭제, 하나은행 실적 목표액
- **☁️ Firebase 공유 상태**: 로컬 저장 모드 / 실시간 부부 공유 모드, 가정 ID 복사, 연결 순서, 지금 잠그기
- **💾 데이터**: JSON 백업/복원(키 미포함), 샘플 데이터 불러오기 / 샘플만 지우기, 이번 달 CSV, 전체 데이터 초기화

## 7. 보안 · 개인정보 주의

- 이 저장소에는 **실제 가족 비밀번호, API 키, 개인정보, 실제 잔액이 전혀 들어 있지 않습니다.**
- Gemini API 키는 오직 사용자의 브라우저 `localStorage`에만 있고, 백업 JSON에도 포함되지 않습니다.
- 샘플 데이터의 상호(`가온마트(가상)` 등)와 금액은 모두 가상입니다.
- 가족 코드 잠금은 앱 화면의 잠금입니다. Firestore 데이터 보호는 `FIRESTORE_RULES.txt`의 규칙(우리 가정 ID만 허용)으로 설정하세요.
