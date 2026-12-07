# OOC.EXE 자료실

롤플레이용 OOC 명령문 모음과, AI의 답을 붙여 넣으면 결과를 게임처럼 보여 주는 전용 화면 3종 — 빌드 없는 HTML/CSS/JavaScript.

**https://chimmukui-ondo.github.io/ooc-exe/**

## 구성

| 화면 | 내용 |
|---|---|
| OOC.EXE (첫 화면) | 윈도우 95 창 + 도스 터미널. OOC 22개를 고르고 PC·NPC 이름을 넣어 복사 |
| `#aegyo` 애교 파이터 | 애교 테스트 OOC ①②의 답 → 미션 8스테이지 대전 게임과 랭크 화면 |
| `#dream` 꿈 별자리 | 꿈 일기 OOC ①②의 답 → 밤하늘 별자리, 비밀 별은 구름을 문질러 열기 |
| `#plan` 우산 작전 | 유혹 계획서 OOC ①②의 답 → 비 오는 거리 보드게임과 주사위 |

## 사용법

1. 목록에서 OOC를 고르고 이름을 넣은 뒤 복사해 롤플 채팅에 보낸다.
2. ▶ 표시가 있는 OOC는 전용 화면에서 소품(카세트 테이프 · 자장가 카드 · 무전 전문)을 눌러 OOC ①②를 복사해 보내고, 받은 답을 화면의 입력 칸 하나에 붙여 넣는다. ①인지 ②인지는 자동으로 구분하고, 잘려서 "이어서" 받은 답도 이어 붙는다.
3. 넣은 답과 이름은 브라우저(localStorage)에만 저장된다.

## 파일

- `index.html` — 첫 화면(OOC.EXE)과 전용 화면 틀
- `js/data.js` — OOC 목록. 새 OOC는 이 배열에 추가
- `js/common.js` — 답 읽기, 복사, 대화상자, 효과음
- `js/aegyo.js`, `js/dream.js`, `js/plan.js` — 전용 화면
- `css/` — 화면별 스타일

## 폰트

갈무리(SIL OFL 1.1, jsDelivr), VT323 · Press Start 2P · 고운바탕 · 고운돋움 · Noto Sans KR · IBM Plex Mono(SIL OFL 1.1, Google Fonts).
