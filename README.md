# HUONGIU TOPIK AI

HUONGIU TOPIK AI는 베트남인 한국어 학습자를 위해 TOPIK 어휘의 의미, 발음, 활용 예문 및 베트남어 번역을 제공하는 AI 기반 한국어 어휘 학습 챗봇이다.

- 교과목: 2026-2 AI융합·에듀테크 현장연구 프로젝트
- 웹사이트: https://chat-me-my5s.netlify.app/ (한국어 화면: `/?lang=ko`)
- 오프라인 데모: `public/HUONGIU_TOPIK_AI_DEMO.html`

## 구조

| 경로 | 역할 |
| --- | --- |
| `public/` | 화면: `index.html`, `styles.css`, `js/app.js`, `js/i18n.js` (한국어·베트남어), `js/samples.js` (예시 답변) |
| `netlify/functions/chat.mts` | `POST /api/chat`: 질문에 답변 |
| `netlify/functions/health.mts` | `GET /api/health`: 모델을 실제로 호출해 연결 확인 |
| `netlify/lib/ai.mts` | 프롬프트, 답변 형식, 오류 분류 |
| `scripts/build-demo.mjs` | 단일 HTML 데모 생성 |

## AI 연결

서버 함수가 Netlify AI Gateway를 통해 Claude Haiku 5.5를 호출한다. 인증 정보는 Netlify가 서버에 제공하며 저장소와 브라우저에는 없다. 따로 설정할 환경 변수도 없다. 프로젝트의 AI 기능이 켜져 있고 계정에 크레딧이 남아 있어야 한다.

연결에 실패하면 화면에 이유를 표시하고 다시 시도할 수 있게 한다. 예시 답변은 사용자가 직접 선택할 때만, 예시라고 표시해서 보여 준다.

## 개발

```sh
npm install
npm run dev         # netlify dev
npm run build:demo  # public/을 수정한 뒤 데모 파일 갱신
npm test
```
