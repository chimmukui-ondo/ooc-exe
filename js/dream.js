/* ===== 꿈 별자리 ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const DAYS = ["월","화","수","목","금","토","일"];
const dayOf = d => { const m = String(d || "").match(/([월화수목금토일])요일/) || String(d || "").match(/^\s*([월화수목금토일])/); return m ? m[1] : ""; };
const KIND = k => /악몽/.test(k) ? "bad" : /비밀/.test(k) ? "secret" : /다정/.test(k) ? "warm" : /이상/.test(k) ? "odd" : "daily";
const KN = { bad:"악몽", secret:"비밀", warm:"다정", odd:"이상한", daily:"일상" };
const KC = { bad:"#d29597", secret:"#b9b0d8", warm:"#e7c99f", odd:"#a9cbc9", daily:"#ece3c8" };
const POS = [[140,215],[300,135],[458,240],[372,425],[172,455],[482,530],[86,335]];
const SAMPLE1 = `[꿈1]
날짜: 월요일
시간: 01:40 → 07:10
제목: 바다 위를 달리는 버스
종류: 일상
내용: 창밖이 전부 바다인데 버스는 젖지 않고 달렸다. 옆자리에 {PC}이(가) 앉아 있었고, 내릴 정류장을 계속 물어봤는데 대답 대신 귤을 건넸다. 귤에서 바다 냄새가 났다.
장면: 귤을 건네던 {PC}의 손이 차가웠던 것
등장: {PC} — 교복 차림, 지금보다 어려 보였다
기분: 아쉬움
해몽: 어딘가로 같이 가고 싶은가 보다. 아니, 그냥 귤이 먹고 싶었던 거다.

[꿈2]
날짜: 수요일
시간: 03:15 → 04:02
제목: 불이 꺼지지 않는 복도
종류: 악몽
내용: 아무리 걸어도 끝나지 않는 복도였다. 문마다 {PC}의 목소리가 들렸는데 열면 전부 빈방이었다. 마지막 문은 손잡이가 없었다.
장면: 손잡이 없는 문에 비친 내 얼굴
등장: {PC} — 목소리만
기분: 식은땀
해몽: 해석하고 싶지 않다.

[꿈3]
날짜: 목요일
시간: 00:50 → 08:30
제목: 제목 없음
종류: 비밀
내용: {PC}이(가) 내 손을 잡고 아무 말 없이 걷기만 했다. 그러다 멈춰 서서 내 이름을 불렀는데, ~~그 다음에 내가 한 말은 꿈인데도 너무 솔직해서~~ 깨자마자 베개에 얼굴을 묻었다. ~~다시 꾸고 싶다.~~
장면: 내 이름을 부르던 목소리
등장: {PC} — 현실이랑 똑같았다. 그래서 더 곤란했다
기분: …
해몽: 이건 절대 아무한테도 말 못 해.

[꿈4]
날짜: 금요일
시간: 02:20 → 06:50
제목: 고양이가 된 날
종류: 이상한
내용: 아침에 일어나니 고양이가 되어 있었다. {PC}의 방 창턱에 앉아 있었는데, {PC}이(가) 나를 알아보지 못하고 이름을 지어 줬다. 마음에 들지 않는 이름이었다.
장면: 내 머리를 쓰다듬던 손바닥
등장: {PC} — 고양이를 엄청 좋아했다
기분: 억울함
해몽: 쓰다듬어지는 건 생각보다 좋았다는 뜻일 것이다.

[꿈5]
날짜: 토요일
시간: 02:00 → 09:45
제목: 평범한 일요일 아침
종류: 다정
내용: 주방에서 달걀을 태웠고, {PC}이(가) 웃으면서 창문을 열었다. 커튼이 크게 부풀었다. 그게 다였는데 이상하게 계속 생각난다.
장면: 바람에 부푼 커튼 사이로 보이던 옆얼굴
등장: {PC} — 잠옷 차림, 머리가 뻗쳐 있었다
기분: 따뜻함
해몽: 평범한 게 제일 어렵다.`;
const SAMPLE2 = `[정산]
등장: 5
악몽: 1
다시: 평범한 일요일 아침
메모: 요즘 꿈에 너무 자주 나온다. 책임져.
아침: 복도에서 {PC}을(를) 마주치자마자 눈을 피했다. 꿈 얘기는 끝까지 하지 않았지만, 괜히 귤 하나를 건넸다.
한마디: "…먹을래? 그냥, 남아서."`;
function parse1(text) {
  return OC.secs(OC.parse(text), /^꿈\d+$/).map(s => ({ n: OC.idx(s.name), day: OC.get(s, "날짜", "요일"), time: OC.get(s, "시간"), title: OC.get(s, "제목") || "제목 없음", kind: KIND(OC.get(s, "종류")),
    body: OC.get(s, "내용"), scene: OC.get(s, "장면"), who: OC.get(s, "등장", "등장인물"), mood: OC.get(s, "기분"), dream: OC.get(s, "해몽") })).filter(d => d.n >= 1).sort((a, b) => a.n - b.n).slice(0, 7);
}
function check1(t) { const l = parse1(t); if (!l.length) return { ok:false, msg:"꿈을 찾지 못했어요. [꿈1] 같은 머리말이 들어간 답인지 확인해 주세요." };
  const miss = []; for (let i = 1; i <= 5; i++) if (!l.find(d => d.n === i)) miss.push(i);
  return miss.length ? { ok:false, partial:true, msg:`꿈 ${l.length}편 인식 · 빠진 꿈: ${miss.join(", ")}. 이대로도 별을 띄울 수 있어요.` } : { ok:true, msg:`꿈 ${l.length}편이 병에 담겼어요` }; }
function parse2(t) { const s = OC.sec(OC.parse(t), /정산/); if (!s) return null; return { appear: OC.get(s, "등장"), bad: OC.get(s, "악몽"), again: OC.get(s, "다시", "다시꾸고싶은꿈"), memo: OC.get(s, "메모"), morning: OC.get(s, "아침"), say: OC.get(s, "한마디") }; }
function check2(t) { const r = parse2(t); if (!r) return { ok:false, msg:"[정산] 머리말을 찾지 못했어요." }; const miss = ["memo","morning"].filter(k => !r[k]); return miss.length ? { ok:false, partial:true, msg:"메모나 아침 칸이 비어 있어요. 이대로도 넣을 수 있어요." } : { ok:true, msg:"일주일 정산 완료" }; }

APPS.dream = { title:"꿈 별자리", init, enter, leave };
let root, S = { raw1:"", raw2:"", demo:false }, L = [], R = null, cur = 0, cleared = new Set(), rub = 0, shootT = 0;
const $ = s => root.querySelector(s);
function part(n) { return window.OOC_LIST.find(o => o.app === "dream").parts[n - 1]; }
function init(el) {
  root = el; const sv = OC.load("dream", {}); S.raw1 = sv.raw1 || ""; S.raw2 = sv.raw2 || "";
  el.innerHTML = `<div class="dr">
  <header class="dr-top"><button class="dr-chip" data-a="home">← OOC.EXE</button><span class="sp"></span><button class="dr-chip" data-a="mute"></button><button class="dr-chip" data-a="tobed" hidden>☾ 잠들기 전으로</button></header>
  <section class="dr-bed" id="drBed">
    <div class="dr-room" id="drRoom">${roomSvg()}</div>
    <div class="dr-intro">
      <h1>잠들기 전</h1>
      <div class="dr-note">
        <p class="dr-sent">오늘 밤 꿈을 꾸는 사람은 <input class="ink" id="drNpc" placeholder="캐릭터" aria-label="꿈꾸는 사람 이름" autocomplete="off">, 곁에 있는 사람은 <input class="ink" id="drPc" placeholder="유저" aria-label="곁에 있는 사람 이름" autocomplete="off">.</p>
        <p class="dr-step"><b>1</b>자장가 카드를 눌러 OOC를 복사하고 롤플 채팅에 들려주세요</p>
        <div class="dr-lull">
          <button class="dr-card" data-a="copy1"><span class="mn" id="drM1"></span><span><b>자장가 ① · 꿈 수집</b><small>꿈 다섯 편을 받아 와요</small></span><em id="drK1">대기</em></button>
          <button class="dr-card" data-a="copy2"><span class="mn" id="drM2"></span><span><b>자장가 ② · 일주일 정산</b><small>메모와 다음 날 아침 (같은 채팅에 이어서)</small></span><em id="drK2">선택</em></button>
        </div>
        <details class="dr-lyr"><summary>자장가 가사(OOC) 읽어 보기</summary><div class="tabs"><button class="dr-tab" data-a="lyr1" aria-pressed="true">①</button><button class="dr-tab" data-a="lyr2" aria-pressed="false">②</button></div><pre id="drLyr"></pre></details>
        <p class="dr-step"><b>2</b>받은 꿈 일기를 베개 밑에 넣어 주세요</p>
        <div class="dr-pillow"><textarea id="drIn" spellcheck="false" placeholder="받은 답을 통째로 여기에 붙여 넣으면 꿈이 하나씩 병에 담겨요. ①이든 ②든, 둘을 한꺼번에 붙여도 알아서 나눠 담아요."></textarea>
          <div class="row"><button class="dr-btn ghost sm" id="drClip">클립보드에서 바로 넣기</button><button class="dr-btn ghost sm" data-a="clear">베개 비우기</button></div></div>
        <div class="dr-cnt" id="drCnt" aria-live="polite"></div>
      </div>
      <button class="dr-btn dr-go" data-a="sleep" id="drGo">불 끄고 잠들기</button>
      <div class="dr-sub"><button class="dr-link" data-a="demo">예시 꿈으로 보기</button></div>
    </div>
  </section>
  <section class="dr-sky-wrap" id="drSkyWrap" hidden>
    <div class="dr-sky" id="drSky"><div class="title"><small>DREAM CONSTELLATION</small><h2 id="drTitle"></h2><p>별을 누르면 그날 밤 꿈으로 들어가요</p></div></div>
    <div class="dr-panel" id="drPanel"></div>
  </section>
  <div class="dr-fade" id="drFade"></div></div>`;
  OC.bindNames($("#drPc"), $("#drNpc"));
  OC.intake($("#drIn"), absorb, $("#drClip"), "dream");
  OC.onNames(() => { if (!$("#drSkyWrap").hidden) { $("#drTitle").textContent = `${OC.NPC()}의 일주일 밤하늘`; } });
  el.addEventListener("click", onClick);
  el.addEventListener("keydown", e => {
    if ($("#drSkyWrap").hidden || e.target.matches("input,textarea")) return;
    if (e.key === "ArrowRight") select(cur + 1); else if (e.key === "ArrowLeft") select(cur - 1);
  });
  paintBed(); paintMute();
}
function enter() { paintBed(); if (!$("#drSkyWrap").hidden) startShoot(); }
function leave() { clearInterval(shootT); }
function paintMute() { $('[data-a="mute"]').textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; }
function roomSvg() {
  return `<svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="500" height="400" fill="#2f2e36"/>
  <rect x="300" y="40" width="150" height="120" rx="6" fill="#1f2436"/><g class="win-stars">${[[330,70],[360,110],[410,62],[425,128],[385,90],[345,140]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.2+i%2}" fill="#ece3c8" style="animation-delay:${i*.4}s"/>`).join("")}</g>
  <circle cx="420" cy="80" r="14" fill="#ddd3b1"/><circle cx="428" cy="75" r="12" fill="#1f2436"/>
  <rect x="300" y="40" width="150" height="120" rx="6" fill="none" stroke="#5b5866" stroke-width="6"/><line x1="375" y1="40" x2="375" y2="160" stroke="#5b5866" stroke-width="4"/>
  <g class="glow"><defs><radialGradient id="drL" cx="74%" cy="46%" r="60%"><stop offset="0" stop-color="#f2dfae" stop-opacity=".55"/><stop offset="1" stop-color="#f2dfae" stop-opacity="0"/></radialGradient></defs><rect width="500" height="400" fill="url(#drL)"/></g>
  <rect y="300" width="500" height="100" fill="#3f3837"/>
  <rect x="40" y="240" width="250" height="80" rx="16" fill="#8a8494"/><rect x="40" y="262" width="250" height="58" rx="12" fill="#bfb7c8"/><rect x="58" y="226" width="96" height="40" rx="18" fill="#ece6f0"/>
  <path d="M150 262 q60 -30 140 0 v58 h-140z" fill="#a69fb4"/>
  <rect x="322" y="236" width="84" height="84" rx="6" fill="#5d5150"/><rect x="330" y="262" width="68" height="6" fill="#4a403f"/>
  <path d="M342 168 h44 l14 46 h-72z" fill="#e3cf9f"/><rect x="361" y="214" width="6" height="22" fill="#8c7c6c"/>
  <rect x="338" y="226" width="22" height="10" rx="2" fill="#c7b9d9"/><rect x="342" y="222" width="14" height="4" fill="#9f93b6"/>
  </svg>`;
}
function persist() { if (!S.demo) OC.save("dream", { raw1:S.raw1, raw2:S.raw2 }); }
let lyr = 1;
const moonSvg = f => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="${f ? "#ddd3b1" : "none"}" stroke="#ddd3b1" stroke-width="1.5"/>${f ? "" : `<path d="M12 3a9 9 0 0 1 0 18" fill="#ddd3b1" opacity=".35"/>`}</svg>`;
function paintBed() {
  const L1 = S.raw1 ? parse1(S.raw1) : [], r = S.raw2 ? parse2(S.raw2) : null;
  $("#drM1").innerHTML = moonSvg(L1.length > 0); $("#drM2").innerHTML = moonSvg(!!r);
  $("#drK1").textContent = L1.length ? `${L1.length}편 담김` : "대기"; $("#drK1").classList.toggle("on", L1.length > 0);
  $("#drK2").textContent = r ? "정산 완료" : "선택"; $("#drK2").classList.toggle("on", !!r);
  const n = Math.max(5, L1.length);
  $("#drCnt").innerHTML = `<span>꿈 병</span>${Array.from({ length: n }, (_, i) => { const d = L1[i]; return `<i class="${d ? "on " + d.kind : ""}" title="${d ? esc(d.title) : "빈 병"}"></i>`; }).join("")}<span>정산</span><i class="m ${r ? "on" : ""}"></i>`;
  $("#drGo").disabled = !L1.length;
  const L = $("#drLyr"); if (L) L.textContent = OC.fill(part(lyr).b);
}
function absorb(text) {
  const L1 = parse1(text), r = parse2(text), said = [];
  if (L1.length) { S.raw1 = OC.merge(S.raw1, text, parse1, d => d.n, 5); said.push(`꿈 ${parse1(S.raw1).length}편`); }
  if (r) { S.raw2 = text; said.push("일주일 정산"); }
  if (!said.length) { OC.toast("꿈 일기 형식을 못 알아봤어요. [꿈1]이나 [정산] 머리말이 있는지 봐 주세요", "dream"); return false; }
  S.demo = false; persist(); OC.sfx("star"); paintBed(); OC.toast(said.join(" · ") + OC.josa(said[said.length - 1] || "", "을(를)") + " 베개 밑에 넣었어요", "dream");
  if (!$("#drSkyWrap").hidden && r) { R = parse2(S.raw2); renderPanel(); }
  return true;
}
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return; const a = b.dataset.a;
  if (a === "home") OC.home();
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("chime"); }
  else if (a === "copy1" || a === "copy2") { const n = +a.slice(-1); const ok = await OC.copy(OC.fill(part(n).b)); OC.sfx("chime"); b.classList.remove("hum"); void b.offsetWidth; b.classList.add("hum"); OC.toast(ok ? `자장가 ${n === 1 ? "①" : "②"}을 복사했어요. 채팅에 보내 주세요` : "복사가 막혔어요. '가사 읽어 보기'에서 길게 눌러 복사하세요", "dream"); }
  else if (a === "lyr1" || a === "lyr2") { lyr = +a.slice(-1); root.querySelectorAll('[data-a^="lyr"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.a === a)); paintBed(); }
  else if (a === "clear") { S.raw1 = ""; S.raw2 = ""; persist(); paintBed(); OC.toast("베개 밑을 비웠어요", "dream"); }
  else if (a === "sleep") { S.demo = false; sleep(S.raw1, S.raw2); }
  else if (a === "demo") { S.demo = true; sleep(OC.fill(SAMPLE1), OC.fill(SAMPLE2)); OC.toast("예시 꿈으로 보는 중이에요", "dream"); }
  else if (a === "tobed") toBed();
  else if (a === "prev") select(cur - 1);
  else if (a === "next") select(cur + 1);
  else if (a === "day") { const i = +b.dataset.i; if (i >= 0) select(i); }
  else if (a === "unseal") { clearCloud(L[cur].n); }
  else if (a === "dawn") dawn(!$("#drSky").classList.contains("dawn"));
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "꿈 일기를 글로 복사했어요" : "복사가 막혔어요", "dream"); }
  else if (a === "repaste") toBed();
}
async function sleep(raw1, raw2) {
  L = parse1(raw1); R = raw2 ? parse2(raw2) : null; if (!L.length) return; cleared = new Set(); cur = 0;
  const room = $("#drRoom"), fade = $("#drFade"); room.classList.add("off"); OC.sfx("chime");
  if (!OC.reduce) { await OC.wait(500); fade.classList.add("on"); await OC.wait(750); }
  $("#drBed").hidden = true; $("#drSkyWrap").hidden = false; $('[data-a="tobed"]').hidden = false; root.scrollTop = 0;
  $("#drTitle").textContent = `${OC.NPC()}의 일주일 밤하늘`;
  buildSky(); renderPanel();
  fade.classList.remove("on"); room.classList.remove("off");
  // reveal stars one by one
  const stars = [...root.querySelectorAll(".dr-star")]; stars.forEach(s => s.style.opacity = 0);
  for (const [i, s] of stars.entries()) { await OC.wait(OC.reduce ? 0 : 260); s.style.transition = "opacity .6s"; s.style.opacity = 1; if (i % 2 === 0) OC.sfx("star"); }
  const lines = $("#drLines"); if (lines) lines.style.opacity = .5;
  select(0, true); startShoot();
}
function toBed() { clearInterval(shootT); $("#drSkyWrap").hidden = true; $("#drBed").hidden = false; $('[data-a="tobed"]').hidden = true; paintBed(); root.scrollTop = 0; }
function star4(r) { const k = r * .28; return `M0 ${-r} C${k} ${-k} ${k} ${-k} ${r} 0 C${k} ${k} ${k} ${k} 0 ${r} C${-k} ${k} ${-k} ${k} ${-r} 0 C${-k} ${-k} ${-k} ${-k} 0 ${-r}Z`; }
function buildSky() {
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const bg = Array.from({ length: 140 }, (_, i) => `<circle cx="${(rnd() * 600).toFixed(1)}" cy="${(rnd() * 640).toFixed(1)}" r="${(.4 + rnd() * 1.3).toFixed(2)}" fill="#ece3c8" opacity="${(.3 + rnd() * .6).toFixed(2)}" style="animation-delay:${(rnd() * 4).toFixed(2)}s;animation-duration:${(3 + rnd() * 3).toFixed(1)}s"/>`).join("");
  const pts = L.map((d, i) => POS[i % POS.length]);
  const path = pts.map((p, i) => (i ? "L" : "M") + p.join(" ")).join(" ") + (pts.length > 2 ? " Z" : "");
  const stars = L.map((d, i) => { const [x, y] = pts[i], c = KC[d.kind], r = d.kind === "bad" ? 15 : 13 + (i === 0 ? 3 : 0);
    const day = dayOf(d.day);
    return `<g class="dr-star ${d.kind}" data-i="${i}" tabindex="0" role="button" aria-label="${esc((day ? day + "요일 " : "") + KN[d.kind] + " 꿈 " + d.title)}" transform="translate(${x} ${y})">
      <circle r="${r * 2.6}" fill="${c}" opacity=".16" filter="url(#drBlur)"/>
      <circle class="ring" r="${r * 1.9}" stroke="${c}"/>
      <path class="core" d="${star4(r)}" fill="${c}"/>
      <circle r="${r * .22}" fill="#fff" opacity=".9"/>
      <text class="lbl-d" y="${r * 2.6 + 6}" text-anchor="middle">${esc((day ? day + "요일" : "") + (d.kind !== "daily" ? " · " + KN[d.kind] : ""))}</text>
      <text class="lbl-t" y="${r * 2.6 + 23}" text-anchor="middle">${esc(d.kind === "secret" ? "구름에 가려진 꿈" : d.title.length > 14 ? d.title.slice(0, 13) + "…" : d.title)}</text>
      ${d.kind === "secret" ? `<g class="dr-cloud" data-n="${d.n}" aria-hidden="true">${[[-30,4,34,22],[0,-10,38,28],[30,2,34,22],[2,12,52,20]].map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#cfd1dc"/>`).join("")}<text y="6" text-anchor="middle" font-size="10.5" fill="#4a4f62" font-family="Noto Sans KR">문질러서 걷기</text></g>` : ""}
    </g>`; }).join("");
  $("#drSky").insertAdjacentHTML("beforeend", `<svg viewBox="0 0 600 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="꿈 별자리">
    <defs><filter id="drBlur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="6"/></filter>
      <linearGradient id="drDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5f7d"/><stop offset=".6" stop-color="#c9a3a8"/><stop offset="1" stop-color="#f0cfa6"/></linearGradient></defs>
    <rect class="skygrad" x="-400" y="-200" width="1400" height="1100" fill="url(#drDawn)" opacity="0" style="transition:opacity 1.2s"/>
    <g class="dr-bg">${bg}</g>
    <g><circle cx="520" cy="80" r="24" fill="#ddd3b1"/><circle cx="531" cy="73" r="21" fill="#252a3f" class="moonbite" style="transition:opacity 1.2s"/></g>
    <line class="dr-shoot" id="drShoot" x1="0" y1="0" x2="80" y2="34" stroke-dasharray="40 120"/>
    <g class="dr-zoom" id="drZoom"><path id="drLines" d="${path}" fill="none" stroke="#ece3c8" stroke-width="1" stroke-dasharray="3 6" opacity="0" style="transition:opacity 1s"/>${stars}</g>
  </svg>`);
  const svg = $("#drSky svg");
  svg.addEventListener("click", e => { const cl = e.target.closest(".dr-cloud"); if (cl && !cleared.has(+cl.dataset.n)) { OC.toast("구름을 손가락이나 마우스로 문질러 걷어 내세요", "dream"); select(+cl.closest(".dr-star").dataset.i); return; } const s = e.target.closest(".dr-star"); if (s) select(+s.dataset.i); });
  svg.addEventListener("keydown", e => { const s = e.target.closest(".dr-star"); if (s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(+s.dataset.i); } });
  svg.querySelectorAll(".dr-cloud").forEach(cl => {
    const n = +cl.dataset.n; let down = false;
    const move = e => { if (cleared.has(n)) return; if (e.pointerType === "mouse" || down) { rub++; cl.style.opacity = Math.max(.15, 1 - rub / 46); if (rub % 6 === 0) OC.sfx("rub"); if (rub > 40) clearCloud(n); } };
    cl.addEventListener("pointerdown", e => { down = true; try { cl.setPointerCapture(e.pointerId); } catch(_) {} });
    cl.addEventListener("pointerup", () => down = false); cl.addEventListener("pointercancel", () => down = false);
    cl.addEventListener("pointermove", move);
    cl.style.touchAction = "none";
  });
}
function clearCloud(n) { if (cleared.has(n)) return; cleared.add(n); rub = 0; const cl = root.querySelector(`.dr-cloud[data-n="${n}"]`); if (cl) cl.classList.add("gone");
  const i = L.findIndex(d => d.n === n); const t = root.querySelector(`.dr-star[data-i="${i}"] .lbl-t`); if (t) t.textContent = L[i].title.length > 14 ? L[i].title.slice(0, 13) + "…" : L[i].title;
  OC.sfx("star"); OC.toast("구름이 걷혔어요", "dream"); if (i === cur) renderPanel(); }
function select(i, first) {
  if (!L.length) return; cur = (i + L.length) % L.length;
  root.querySelectorAll(".dr-star").forEach(s => s.classList.toggle("on", +s.dataset.i === cur));
  const [x, y] = POS[cur % POS.length]; const k = 1.08, tx = (300 - x) * .22 - x * (k - 1), ty = (320 - y) * .18 - y * (k - 1);
  const z = $("#drZoom"); if (z) z.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
  if (!first) OC.sfx(L[cur].kind === "bad" ? "fail" : "star");
  renderPanel(true);
}
function moonIcon(i, has, c) { const off = [-14, -9, -4, 0, 5, 10, 15][i]; return `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="11" r="8" fill="#ddd3b1"/><circle cx="${12 + off}" cy="11" r="8" fill="#e5dfd2"/>${has ? `<circle cx="12" cy="22" r="2" fill="${c}"/>` : ""}</svg>`; }
function erased(t) { return esc(t).replace(/~~(.+?)~~/g, '<span class="er" title="지운 흔적">$1</span>'); }
function renderPanel(flip) {
  const d = L[cur]; if (!d) return; const P = $("#drPanel");
  const byDay = DAYS.map(dd => L.findIndex(x => dayOf(x.day) === dd));
  const locked = d.kind === "secret" && !cleared.has(d.n);
  const pcN = OC.PC(); const appear = R && R.appear ? OC.num(R.appear, 0) : L.filter(x => x.who.includes(pcN) || x.body.includes(pcN)).length;
  const bad = R && R.bad ? OC.num(R.bad, 0) : L.filter(x => x.kind === "bad").length;
  const again = (R && R.again) || (L.find(x => x.kind === "warm") || L[0]).title;
  P.innerHTML = `
    <div class="dr-week" role="group" aria-label="요일">${DAYS.map((dd, k) => { const j = byDay[k]; return `<button data-a="day" data-i="${j}" ${j < 0 ? "disabled" : ""} aria-current="${j === cur}">${moonIcon(k, j >= 0, j >= 0 ? KC[L[j].kind] : "")}${dd}</button>`; }).join("")}</div>
    <article class="dr-page ${flip ? "flip" : ""}">
      <div class="dr-ph"><span>꿈 ${cur + 1} / ${L.length} · ${esc(d.day)}${d.time ? " · " + esc(d.time) : ""}</span><span class="nav"><button data-a="prev" aria-label="이전 꿈">◀</button><button data-a="next" aria-label="다음 꿈">▶</button></span></div>
      ${locked ? `<h3>구름에 가려진 꿈 <span class="dr-kind" data-k="secret">비밀</span></h3><div class="dr-lock"><p>밤하늘의 이 별은 구름에 덮여 있어요. 별 위의 구름을 문질러 걷어 내면 읽을 수 있어요.</p><button class="dr-btn ghost" data-a="unseal">구름 걷기</button></div>`
      : `<h3>${esc(d.title)}<span class="dr-kind" data-k="${d.kind}">${KN[d.kind]}</span></h3>
      <p class="dr-body">${erased(d.body)}</p>
      ${d.scene ? `<div class="dr-scene"><small>가장 선명하게 남은 장면</small><p>${esc(d.scene)}</p></div>` : ""}
      <div class="dr-chips">${d.who ? `<span><b>등장</b>${esc(d.who)}</span>` : ""}${d.mood ? `<span><b>깬 기분</b>${esc(d.mood)}</span>` : ""}</div>
      ${d.dream ? `<div class="dr-dream"><b>해몽</b><span>${esc(d.dream)}</span></div>` : ""}`}
    </article>
    <div class="dr-stats"><div><small>${esc(pcN)} 등장</small><b>${appear} / ${L.length}</b></div><div><small>악몽</small><b>${bad}편</b></div><div><small>다시 꾸고 싶은 꿈</small><b>${esc(again)}</b></div></div>
    ${R && R.memo ? `<div class="dr-memo"><small>일기장 마지막 장 구석, 연필 메모</small><p>${esc(R.memo)}</p></div>` : ""}
    ${R && (R.morning || R.say) ? `<button class="dr-btn ghost" data-a="dawn" id="drDawnBtn">${$("#drSky").classList.contains("dawn") ? "☾ 다시 밤으로" : "☀ 다음 날 아침 보기"}</button>
      <div class="dr-morning" id="drMorning" ${$("#drSky").classList.contains("dawn") ? "" : "hidden"}><p>${esc(R.morning || "")}</p>${R.say ? `<p class="say">${esc(R.say)}</p>` : ""}</div>`
    : `<p class="dr-hint">일주일 정산(OOC ②)을 넣으면 연필 메모와 다음 날 아침 장면이 열려요.</p>`}
    <div class="dr-actions"><button class="dr-btn" data-a="rcopy">꿈 일기 글로 복사</button><button class="dr-btn ghost" data-a="repaste">답 다시 넣기</button></div>`;
}
function dawn(on) { const sky = $("#drSky"); sky.classList.toggle("dawn", on); const g = sky.querySelector(".skygrad"); if (g) g.style.opacity = on ? 1 : 0; const mb = sky.querySelector(".moonbite"); if (mb) mb.style.opacity = on ? 0 : 1;
  sky.querySelectorAll(".dr-bg circle").forEach(c => c.style.opacity = on ? .1 : ""); OC.sfx(on ? "win" : "chime"); renderPanel(); }
function startShoot() { clearInterval(shootT); if (OC.reduce) return; shootT = setInterval(() => { const s = $("#drShoot"); if (!s || root.hidden) return; const x = 40 + Math.random() * 380, y = 20 + Math.random() * 200; s.setAttribute("x1", x); s.setAttribute("y1", y); s.setAttribute("x2", x + 90); s.setAttribute("y2", y + 38); s.classList.remove("go"); void s.getBBox(); s.classList.add("go"); }, 7000); }
function summary() { return [`[꿈 일기] ${OC.NPC()}의 일주일`, ...L.map(d => `${d.day} · ${KN[d.kind]} · ${d.title}\n${d.body.replace(/~~(.+?)~~/g, "(지운 흔적)")}\n해몽: ${d.dream}`), R && R.memo ? "연필 메모: " + R.memo : "", R && R.morning ? "다음 날 아침: " + R.morning : "", R && R.say ? R.say : ""].filter(Boolean).join("\n\n"); }
})();
