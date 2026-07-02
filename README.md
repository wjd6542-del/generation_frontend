# 연생(連生) · generation-frontend

종중·문중 계보(족보) 관리 서비스 **연생(連生)** 의 웹 프론트엔드.

## 기술 스택

- **Vue 3 + Vite 5** (`<script setup>`)
- **Pinia** 상태관리, **Vue Router**
- **Tailwind CSS 3** — 먹(墨)·한지(韓紙)·인장(印章)·금박(金箔) 테마
- **ECharts**(vue-echarts) 계보도 트리
- **vue-toastification** 토스트

## 구조

- `src/pages/` — 화면 (대시보드·계보도·인물검색·촌수·게시판·설정 등)
- `src/components/base/` — 공용 컴포넌트 (BaseInput·SearchSelect·BaseModal·BaseTable·RichEditor 등)
- `src/api/` — 백엔드 호출 래퍼
- `src/stores/` — Pinia 스토어
- `src/lib/treeData.ts` — 백엔드 노드/엣지 → ECharts 트리 변환
- `src/assets/tailwind.css` — 디자인 토큰·전역 스타일

## 시작하기

```bash
# 1) 의존성
npm install

# 2) 환경변수
cp .env.example .env      # VITE_API_URL, VITE_API_KEY 설정

# 3) 실행 (백엔드가 3003 포트에서 떠 있어야 함)
npm run dev

# 4) 프로덕션 빌드
npm run build             # vue-tsc 타입체크 + vite build → dist/
npm run preview           # 빌드 결과 미리보기
```

백엔드는 [generation_server](https://github.com/wjd6542-del/generation_server) 참고.

## 환경변수

| 키 | 설명 |
|---|---|
| `VITE_API_URL` | 백엔드 API 베이스 URL (끝에 `/api` 포함, 예: `http://localhost:3003/api`) |
| `VITE_API_KEY` | 백엔드 `x-api-key` (서버 `API_KEY`와 동일) |

## 스크립트

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입체크 + 프로덕션 빌드 |
| `npm run preview` | 빌드 미리보기 |
