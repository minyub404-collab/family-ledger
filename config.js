/* ─────────────────────────────────────────────────────────────
 * 우리집 가계부 v2 — 공개 설정 파일 (config.js)
 * ─────────────────────────────────────────────────────────────
 * ⚠ 이 파일은 GitHub Pages 등에 그대로 공개됩니다.
 *   실제 가족 비밀번호(평문), API 비밀 키, 개인정보를 여기에 적지 마세요.
 *   · Gemini API 키는 여기에 쓰지 않습니다. 앱 ⚙ 설정 화면에서 넣으면
 *     그 기기의 브라우저 localStorage에만 저장됩니다(코드·GitHub·백업에 없음).
 *
 * 1) firebaseConfig
 *    - null(또는 빈 값) → 이 기기의 브라우저(localStorage)에만 저장하는
 *      '로컬 저장 모드'로 바로 동작합니다.
 *    - Firebase 콘솔 > 프로젝트 설정 > 내 앱 > SDK 설정에서 복사한
 *      firebaseConfig 객체를 그대로 붙여넣으면 '실시간 부부 공유 모드'가 됩니다.
 *      (Firebase 공개 웹 설정 값은 비밀이 아니며, 실제 접근 보호는
 *       FIRESTORE_RULES.txt의 보안 규칙으로 설정합니다.)
 *
 * 2) familyCodeHash
 *    - 부부가 함께 쓰는 '가족 코드(공유 비밀번호)'의 SHA-256 해시(64자리 16진수)입니다.
 *    - 평문 비밀번호는 절대 여기에 쓰지 말고, 아래처럼 해시만 넣으세요.
 *        python3 -c "import hashlib; print(hashlib.sha256(input().encode()).hexdigest())"
 *    - 비워 두면 앱 첫 실행 시 화면에서 가족 비밀번호를 정합니다.
 *    - 이 해시의 앞 20자리가 Firestore 장부 경로가 됩니다:
 *        ledgers/{householdId}/entries        ← 거래 줄
 *        ledgers/{householdId}/statements     ← 계좌·월 기준 총액
 *        ledgers/{householdId}/confirms       ← 부부 결산 확인
 *        ledgers/{householdId}/meta/settings  ← 계좌·카드 목록, 하나은행 실적 목표
 *
 * 3) appTitle
 *    - 앱 이름(헤더·홈 화면·제목). 30자 이내.
 * ───────────────────────────────────────────────────────────── */
window.LEDGER_CONFIG = {
  firebaseConfig: null,
  familyCodeHash: "",
  appTitle: "우리집 가계부"
};
