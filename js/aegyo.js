/* ===== 애교 파이터 ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const MT = ["이름 늘여 부르기","삐진 척하기","소매 잡고 조르기","혀 짧은 소리로 부탁","하트 셀카","\"나 멋있어?\" 묻기","어깨에 기대 칭얼","나만의 애교 개발"];
const RN = { P:"PERFECT!", G:"GOOD!", F:"FAIL…" };
const RK = { P:"성공", G:"반쯤 성공", F:"거부" };
const GN = { S:"애교 장인", A:"타고난 재능", B:"노력형", C:"뚝딱이", D:"애교 불능" };
const SAMPLE1 = `[미션1]
결과: 성공
반응: 카드를 두 번 뒤집어 보더니 "이거 누가 만들었어?" 하고 눈을 가늘게 떴다.
행동: 소파에 앉은 {PC}의 이름을 세 번이나 길게 늘여 불렀다. 마지막엔 목소리가 살짝 갈라졌다.
대사: "{PC}…야아… 이제 됐지? 진짜 됐지?"
수치심: 22
속마음: 위원회가 누군지 몰라도 반드시 찾아낸다.

[미션2]
결과: 반쯤
반응: 카드를 읽자마자 이미 볼이 반쯤 부풀어 있었다.
행동: 볼을 부풀리고 입술을 내밀었지만 2초 만에 웃음이 터져 버렸다.
대사: "흥. …아니, 잠깐만, 다시 할게."
수치심: 38
속마음: 거울 앞에서 연습할 땐 됐는데.

[미션3]
결과: 성공
반응: "조르는 건 원래 잘해." 하고 별일 아니라는 듯 카드를 주머니에 넣었다.
행동: {PC}의 소매 끝을 손가락 두 개로 잡고 살짝 흔들었다.
대사: "이거 하나만. 응? 하나만 사 줘."
수치심: 41
속마음: 생각보다 효과가 좋아서 더 곤란하다.

[미션4]
결과: 거부
반응: 카드를 읽고 한참 굳어 있다가 천천히 내려놓았다.
행동: 입을 열었다가 그대로 다물고 고개를 저었다.
대사: "그건 사람이 할 짓이 아니야. 위원회고 뭐고 이건 못 해."
수치심: 55
속마음: 이걸로 탈락이면 차라리 탈락하겠다.

[미션5]
결과: 반쯤
반응: "사진은 남잖아…" 하고 작게 중얼거리며 휴대폰을 꺼냈다.
행동: 셀카를 찍으며 손가락 하트는 했지만 시선은 끝까지 화면 밖에 있었다.
대사: "빨리 찍어. 한 장만이야."
수치심: 63
속마음: 지워 달라고 하면 더 이상해 보이겠지.

[미션6]
결과: 성공
반응: 카드를 받자마자 뒤집어 엎어 놓고 헛기침을 했다.
행동: 괜히 앞머리를 정리하다가 작게 물었다. 대답을 듣기도 전에 귀부터 빨개졌다.
대사: "…나, 멋있어?"
수치심: 77
속마음: 왜 물어봤지. 왜. 근데 좋았다.

[미션7]
결과: 성공
반응: "이건 너무하잖아." 하면서도 카드를 끝까지 다시 읽었다.
행동: {PC}의 어깨에 기대 3초를 버티다가 그대로 얼굴을 묻었다.
대사: "피곤해… 조금만 이러고 있을래."
수치심: 86
속마음: 이건 미션이라서 하는 거다. 미션이라서.

[미션8]
결과: 반쯤
반응: 마지막 카드라는 걸 확인하고 크게 숨을 들이쉬었다.
행동: 이마로 {PC}의 어깨를 콩, 콩 두 번 박았다. 본인은 이걸 애교라고 우겼다.
대사: "이게 내 애교야. 이름은 박치기."
수치심: 94
속마음: 내년에도 위원회가 오면 이사 간다.`;
const SAMPLE2 = `[결과]
총점: 72
등급: B
등급평: 끝까지 버틴 근성에 점수를 드립니다. 미션 6과 7은 위원회 내부에서도 화제가 되었습니다.
의외미션: 7
의외이유: 가장 못 할 것 같던 미션에서 3초를 버티고 스스로 기댔기 때문이다.
소감: 애교라는 건 생각보다 체력이 드는 일이었다. 위원회가 다시는 연락하지 않기를 바란다. …그래도 7번은, 조금 괜찮았던 것 같다.
한마디: "…방금 본 거, 아무한테도 말하지 마."`;

const rCode = v => { v = String(v || ""); if (/거부|실패|fail/i.test(v)) return "F"; if (/반|애매|good/i.test(v)) return "G"; if (/성공|perfect|완료/i.test(v)) return "P"; return "G"; };
function parse1(text) {
  const secs = OC.parse(text);
  const ms = OC.secs(secs, /^미션\d+$/).map(s => ({
    n: OC.idx(s.name), r: rCode(OC.get(s, "결과")), act: OC.get(s, "행동"), line: OC.get(s, "대사"), react: OC.get(s, "반응"),
    shame: OC.num(OC.get(s, "수치심", "수치"), -1), think: OC.get(s, "속마음", "생각")
  })).filter(m => m.n >= 1 && m.n <= 8);
  const by = {}; ms.forEach(m => by[m.n] = m);
  const list = []; let prev = 0;
  for (let i = 1; i <= 8; i++) { const m = by[i]; if (m) { if (m.shame < 0) m.shame = Math.min(100, prev + 10); prev = m.shame; list.push(m); } }
  return list;
}
function check1(text) {
  const l = parse1(text); const have = l.map(m => m.n); const miss = [1,2,3,4,5,6,7,8].filter(i => !have.includes(i));
  if (!l.length) return { ok:false, msg:"미션을 찾지 못했어요. [미션1] 같은 머리말이 들어간 답인지 확인해 주세요." };
  if (miss.length) return { ok:false, partial:true, msg:`미션 ${l.length}/8 인식 · 빠진 미션: ${miss.join(", ")}. 답이 잘렸다면 채팅에 "이어서"라고 보내고 이어 붙여 넣어도 돼요. 이대로도 시작할 수 있어요.` };
  return { ok:true, msg:"미션 8/8 인식 완료!" };
}
function parse2(text) {
  const secs = OC.parse(text); const s = OC.sec(secs, /결과|보고/) || secs.find(x => x.f["총점"]); if (!s) return null;
  const g = (OC.get(s, "등급").match(/[SABCD]/i) || [""])[0].toUpperCase();
  const r = { score: OC.num(OC.get(s, "총점", "점수"), -1), grade: g, review: OC.get(s, "등급평", "평"), surprise: OC.num(OC.get(s, "의외미션", "의외"), 0), why: OC.get(s, "의외이유"), essay: OC.get(s, "소감", "소감문"), last: OC.get(s, "한마디") };
  if (r.score < 0 && !r.grade && !r.essay) return null; return r;
}
function check2(text) { const r = parse2(text); if (!r) return { ok:false, msg:"[결과] 머리말과 총점·등급 칸을 찾지 못했어요." };
  const miss = []; if (r.score < 0) miss.push("총점"); if (!r.grade) miss.push("등급"); if (!r.essay) miss.push("소감"); if (!r.last) miss.push("한마디");
  return miss.length ? { ok:false, partial:true, msg:`빠진 칸: ${miss.join(", ")} · 이대로도 넣을 수 있어요.` } : { ok:true, msg:"결과 보고 인식 완료!" }; }
const gradeFor = s => s >= 90 ? "S" : s >= 78 ? "A" : s >= 60 ? "B" : s >= 40 ? "C" : "D";

APPS.aegyo = { title: "애교 파이터", init, enter, leave };
let root, S = { raw1:"", raw2:"", demo:false }, M = [], R = null, stage = 0, step = 0, auto = false, autoT = 0, skipType = null, keyH = null;

function init(el) {
  root = el; const saved = OC.load("aegyo", {}); S.raw1 = saved.raw1 || ""; S.raw2 = saved.raw2 || "";
  el.innerHTML = `<div class="ag">
  <header class="ag-top"><button class="ag-chip" data-a="home">← OOC.EXE</button><span class="sp"></span><button class="ag-chip" data-a="mute" aria-pressed="false">♪ 소리</button><button class="ag-chip" data-a="totitle" hidden>⏏ 입력 화면</button></header>
  <section class="ag-title ag-t2" id="agTitle">
    <div class="ag-rack">
      <p class="ag-step"><b class="px">1</b>테이프를 눌러 OOC를 복사하고 롤플 채팅에 보내세요</p>
      <div class="ag-tapes">
        <button class="ag-tape" data-a="copy1"><span class="shell"><span class="lbl"><b>A면 · 미션 테이프</b><small>OOC ① · 미션 8개의 결과와 수치심</small></span><span class="win"><i class="reel"></i><i class="reel"></i></span></span><span class="ok" id="agK1">대기</span></button>
        <button class="ag-tape b" data-a="copy2"><span class="shell"><span class="lbl"><b>B면 · 결과 보고</b><small>OOC ② · 총점 · 등급 · 소감 (같은 채팅에 이어서)</small></span><span class="win"><i class="reel"></i><i class="reel"></i></span></span><span class="ok" id="agK2">대기</span></button>
      </div>
      <details class="ag-lyrics"><summary>테이프에 녹음된 OOC 읽어 보기</summary><div class="tabs"><button class="ag-mini" data-a="lyr1" aria-pressed="true">A면</button><button class="ag-mini" data-a="lyr2" aria-pressed="false">B면</button></div><pre id="agLyr"></pre></details>
    </div>
    <div class="ag-cab2"><div class="ag-cab"><div class="ag-screen s2">
      <h1 class="ag-logo px">AEGYO<span>FIGHTER</span></h1>
      <div class="ag-vs"><div class="who"><div class="mochi bob" id="agT1"></div><input class="plate" id="agNpc" placeholder="캐릭터" aria-label="캐릭터 이름" autocomplete="off"></div><div class="vs">VS</div><div class="who"><div class="mochi bob" id="agT2" style="animation-delay:.3s"></div><span class="plate">위원회</span></div></div>
      <div class="ag-with"><span class="px">2P</span> 함께 있는 사람 <input id="agPc" placeholder="유저" aria-label="함께 있는 사람 이름" autocomplete="off"></div>
      <div class="ag-in"><label for="agIn"><b class="px">2</b> VIDEO IN · 받은 답 넣기</label>
        <textarea id="agIn" spellcheck="false" placeholder="채팅에서 받은 답을 통째로 여기에 붙여 넣으세요. A면이든 B면이든, 둘을 한꺼번에 붙여도 알아서 꽂혀요."></textarea>
        <div class="row"><button class="ag-mini" id="agClip">📋 클립보드에서 바로 넣기</button><button class="ag-mini" data-a="clear">테이프 비우기</button></div></div>
      <div class="ag-counter" id="agCnt" aria-live="polite"></div>
    </div>
    <div class="ag-cab-base b2"><span class="stick"></span><button class="ag-round start" data-a="start" id="agStart"><span class="px">START</span></button><button class="ag-round demo" data-a="demo"><span class="px">FREE<br>PLAY</span></button></div></div>
    <p class="ag-note" id="agNote"></p></div>
  </section>
  <section class="ag-fight" id="agFight" hidden>
    <div class="ag-hud">
      <div class="ag-np"><div class="pt" id="agP1"></div><div class="nm"><span id="agN1"></span><small>멘탈</small></div><div><div class="ag-bar" id="agB1"><i></i></div><div class="tx" id="agX1"></div></div></div>
      <div class="ag-stage-no"><small>STAGE</small><b id="agSt">1/8</b></div>
      <div class="ag-np r"><div class="pt">${envelopeSprite()}</div><div class="nm">위원회 <small>COMMITTEE</small></div><div><div class="ag-bar" id="agB2"><i></i></div><div class="tx" id="agX2"></div></div></div>
    </div>
    <nav class="ag-strip" id="agStrip" aria-label="스테이지"></nav>
    <div class="ag-arena" id="agArena">
      <div class="clouds"><i style="top:10%;animation-delay:-4s"></i><i style="top:24%;animation-delay:-17s;transform:scale(.7)"></i></div>
      <svg class="grid" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:13},(_,i)=>`<line x1="50" y1="0" x2="${(i-6)*16+50}" y2="40" stroke="#9fd2bd" stroke-width=".3"/>`).join("")}${[3,8,15,24,36].map(y=>`<line x1="0" y1="${y}" x2="100" y2="${y}" stroke="#9fd2bd" stroke-width=".3"/>`).join("")}</svg>
      <div class="spot"></div>
      <div class="ag-fighter npc"><div class="shadow"></div><div class="mochi bob" id="agF1"></div><div class="ag-steam" id="agSteam" hidden><i></i><i></i><i></i></div></div>
      <div class="ag-fighter pc"><div class="shadow"></div><div class="mochi bob" id="agF2" style="animation-delay:.4s"></div></div>
      <div class="ag-think" id="agThink"></div>
      <div class="ag-stamp"><div class="big" id="agBig"></div><div class="mt" id="agMt"></div></div>
      <div class="ag-blush" aria-hidden="true"><b id="agBl">0%</b><i id="agBi"></i><small>볼 빨개짐</small></div>
      <div class="ag-hearts" id="agHearts"></div>
    </div>
    <div class="ag-dlg" id="agDlg" role="button" tabindex="0" aria-label="다음 대사로 넘기기">
      <span class="tag" id="agTag"></span><p class="line" id="agLine"></p><ul class="hist" id="agHist"></ul><span class="next" id="agNext">▼</span>
    </div>
    <div class="ag-ctl"><button class="ag-btn" data-a="prev">◀ 이전</button><button class="ag-btn" data-a="auto" id="agAuto">▶ 자동</button><span class="sp"></span><button class="ag-btn" data-a="skip">한 번에 보기</button><button class="ag-btn butter" data-a="rank">RANK</button></div>
  </section>
  <div class="ag-rank" id="agRank" hidden></div>
  </div>`;
  const $ = s => el.querySelector(s);
  OC.bindNames($("#agPc"), $("#agNpc"));
  OC.intake($("#agIn"), absorb, $("#agClip"), "aegyo");
  OC.onNames(() => { paintTitle(); if (!$("#agFight").hidden) paintHud(); });
  el.addEventListener("click", onClick);
  $("#agDlg").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); advance(); } });
  $("#agDlg").addEventListener("click", advance);
  $("#agStrip").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { OC.sfx("select"); goStage(+b.dataset.i); } });
  keyH = e => {
    if (root.hidden || document.body.classList.contains("oc-lock")) return;
    if (!$("#agRank").hidden) { if (e.key === "Escape") closeRank(); return; }
    if ($("#agFight").hidden || e.target.matches("input,textarea")) return;
    if (e.key === "ArrowRight" || (e.key === " " && e.target === document.body) || (e.key === "Enter" && e.target === document.body)) { e.preventDefault(); advance(); }
    else if (e.key === "ArrowLeft") goStage(stage - 1);
    else if (/^[1-8]$/.test(e.key) && M.find(m => m.n === +e.key)) goStage(M.findIndex(m => m.n === +e.key));
    else if (e.key === "Escape") toTitle();
  };
  document.addEventListener("keydown", keyH);
  paintTitle(); paintMute();
}
function enter() { paintTitle(); }
function leave() { stopAuto(); }
const $ = s => root.querySelector(s);
function paintMute() { const b = $('[data-a="mute"]'); b.textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; b.classList.toggle("on", !OC.muted); b.setAttribute("aria-pressed", String(!OC.muted)); }
let lyr = 1;
function paintTitle() {
  $("#agT1").innerHTML = mochi({ who:"npc", mood:"normal", blush:.3 }); $("#agT2").innerHTML = envelopeSprite();
  const ms = S.raw1 ? parse1(S.raw1) : [], r = S.raw2 ? parse2(S.raw2) : null; const have = ms.map(m => m.n);
  $("#agK1").textContent = ms.length ? (ms.length === 8 ? "✓ 재생 가능" : `${ms.length}/8`) : "대기"; $("#agK1").classList.toggle("on", ms.length > 0);
  $("#agK2").textContent = r ? "✓ 재생 가능" : "선택"; $("#agK2").classList.toggle("on", !!r);
  $("#agCnt").innerHTML = `<span class="side">A</span>${[1,2,3,4,5,6,7,8].map(i => `<i class="${have.includes(i) ? "on" : ""}" title="미션 ${i}"></i>`).join("")}<span class="side">B</span><i class="b ${r ? "on" : ""}" title="결과 보고"></i>`;
  $("#agStart").disabled = !ms.length;
  $("#agNote").textContent = !ms.length ? "A면 답을 넣으면 START가 켜져요 · FREE PLAY는 예시로 보기" : ms.length < 8 ? `미션 ${ms.length}/8 · 잘렸다면 "이어서" 받은 나머지도 붙여 넣으면 이어져요 · 이대로도 시작 가능` : r ? "준비 완료! START를 누르세요" : "START로 시작 · B면은 나중에 넣어도 돼요";
  const L = $("#agLyr"); if (L) L.textContent = OC.fill(part(lyr).b);
}
function absorb(text) {
  const ms = parse1(text), r = parse2(text); const said = [];
  if (ms.length) { S.raw1 = OC.merge(S.raw1, text, parse1, m => m.n, 8); said.push(`A면 미션 ${parse1(S.raw1).length}/8`); }
  if (r) { S.raw2 = text; said.push("B면 결과 보고"); }
  if (!said.length) { OC.toast("어느 테이프의 답인지 못 알아봤어요. [미션1]이나 [결과] 머리말이 있는지 봐 주세요", "aegyo"); OC.sfx("fail"); return false; }
  S.demo = false; persist(); OC.sfx("coin"); paintTitle(); OC.toast(said.join(" · ") + " 인식!", "aegyo");
  const c = $("#agCnt"); c.classList.remove("flash"); void c.offsetWidth; c.classList.add("flash");
  if (!$("#agRank").hidden) openRank();
  return true;
}
function persist() { if (!S.demo) OC.save("aegyo", { raw1: S.raw1, raw2: S.raw2 }); }
function part(n) { return window.OOC_LIST.find(o => o.app === "aegyo").parts[n - 1]; }
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return;
  const a = b.dataset.a;
  if (a === "home") { OC.home(); }
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("blip"); }
  else if (a === "copy1" || a === "copy2") { const n = a === "copy1" ? 1 : 2; const ok = await OC.copy(OC.fill(part(n).b)); OC.sfx("coin"); b.classList.remove("in"); void b.offsetWidth; b.classList.add("in"); OC.toast(ok ? `${n === 1 ? "A" : "B"}면 OOC를 복사했어요. 채팅에 보내 주세요` : "복사가 막혔어요. 아래 '읽어 보기'에서 길게 눌러 복사하세요", "aegyo"); }
  else if (a === "lyr1" || a === "lyr2") { lyr = a === "lyr1" ? 1 : 2; root.querySelectorAll('[data-a^="lyr"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.a === a)); paintTitle(); }
  else if (a === "clear") { S.raw1 = ""; S.raw2 = ""; persist(); paintTitle(); OC.toast("테이프를 비웠어요", "aegyo"); }
  else if (a === "rpaste") { closeRank(); toTitle(); setTimeout(() => $("#agIn").focus(), 50); }
  else if (a === "start") { if (!S.raw1) return; S.demo = false; start(S.raw1, S.raw2); }
  else if (a === "demo") { S.demo = true; start(OC.fill(SAMPLE1), OC.fill(SAMPLE2)); OC.toast("DEMO PLAY · 예시 답으로 보는 중이에요", "aegyo"); }
  else if (a === "totitle") toTitle();
  else if (a === "prev") goStage(stage - 1);
  else if (a === "auto") { auto = !auto; $("#agAuto").textContent = auto ? "❚❚ 멈춤" : "▶ 자동"; $("#agAuto").classList.toggle("mint", auto); if (auto) scheduleAuto(); else stopAuto(); }
  else if (a === "skip") { stopAuto(); openRank(); }
  else if (a === "rank") { stopAuto(); openRank(); }
  else if (a === "rclose") closeRank();
  else if (a === "replay") { closeRank(); goStage(0); }
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "결과를 글로 복사했어요" : "복사가 막혔어요", "aegyo"); }
}
function start(raw1, raw2) {
  M = parse1(raw1); R = raw2 ? parse2(raw2) : null; if (!M.length) return;
  OC.sfx("start");
  $("#agTitle").hidden = true; $("#agFight").hidden = false; $('[data-a="totitle"]').hidden = false;
  root.scrollTop = 0; visited = new Set(); goStage(0);
}
function toTitle() { stopAuto(); closeRank(); $("#agFight").hidden = true; $("#agTitle").hidden = false; $('[data-a="totitle"]').hidden = true; paintTitle(); root.scrollTop = 0; }
let visited = new Set();
function paintStrip() {
  $("#agStrip").innerHTML = M.map((m, i) => `<button data-i="${i}" ${visited.has(i) ? `data-r="${m.r}"` : ""} aria-current="${i === stage}" aria-label="스테이지 ${m.n} ${MT[m.n - 1]}${visited.has(i) ? " " + RK[m.r] : ""}">${visited.has(i) ? m.r : m.n}</button>`).join("");
}
function paintHud() {
  const m = M[stage]; $("#agN1").textContent = OC.NPC();
  $("#agP1").innerHTML = mochi({ who:"npc", mood: m.r === "F" ? "dizzy" : m.shame > 70 ? "shy" : "normal", blush: m.shame / 100 });
  const mental = Math.max(0, 100 - m.shame); $("#agB1 i").style.width = mental + "%"; $("#agB1").classList.toggle("low", mental < 30);
  $("#agX1").textContent = `수치심 ${m.shame}% 누적`;
  const left = M.length - stage - 1; $("#agB2 i").style.width = (left / Math.max(1, M.length) * 100) + "%"; $("#agX2").textContent = left ? `남은 미션 ${left}` : "마지막 미션";
  $("#agSt").textContent = `${m.n}/8`;
  $("#agBi").style.height = m.shame + "%"; $("#agBl").textContent = m.shame + "%";
}
function setSprites(mood1, mood2, anim1, anim2) {
  const m = M[stage];
  const f1 = $("#agF1"), f2 = $("#agF2");
  f1.innerHTML = mochi({ who:"npc", mood:mood1, blush:m.shame / 100, sweat: m.r === "F" || m.shame > 80 });
  f2.innerHTML = mochi({ who:"pc", mood:mood2, blush: mood2 === "happy" ? .3 : 0 });
  $("#agSteam").hidden = m.shame < 60;
  for (const [f, an] of [[f1, anim1], [f2, anim2]]) { f.classList.remove("jump", "wobble", "shake"); if (an) { void f.offsetWidth; f.classList.add(an); } }
}
function hearts(n = 8) { if (OC.reduce) return; const box = $("#agHearts"); for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.innerHTML = pixelHeart(["#f08aa2","#f6d98b","#8fd3bd","#b9a8ea"][i % 4]); s.style.left = (20 + Math.random() * 60) + "%"; s.style.animationDelay = (Math.random() * .4) + "s"; box.appendChild(s); setTimeout(() => s.remove(), 2000); } }
function goStage(i) {
  if (!M.length) return; stage = Math.max(0, Math.min(M.length - 1, i)); step = 0; visited.add(stage);
  paintStrip(); paintHud(); renderStep(true);
}
const think = () => $("#agThink");
function placeThink() { const t = think(), a = $("#agArena"), f = $(".ag-fighter.npc"), g = $(".ag-fighter.pc"); const ar = a.getBoundingClientRect(), fr = f.getBoundingClientRect(), gr = g.getBoundingClientRect();
  t.classList.remove("side"); const gap = gr.left - fr.right;
  if (gap > t.offsetWidth * .8) { t.classList.add("side"); t.style.left = (fr.right - ar.left - 6) + "px"; t.style.top = Math.max(8, fr.top - ar.top - t.offsetHeight * .4) + "px"; }
  else { t.style.left = Math.max(8, Math.min(ar.width - t.offsetWidth - 8, fr.left - ar.left - 10)) + "px"; t.style.top = Math.max(8, fr.top - ar.top - t.offsetHeight - 22) + "px"; } }
function renderStep(fresh) {
  const m = M[stage]; const tag = $("#agTag"), line = $("#agLine"), hist = $("#agHist"), big = $("#agBig");
  if (skipType) { skipType(); skipType = null; }
  $("#agNext").textContent = (step >= 4 && stage >= M.length - 1) ? "RANK ▶" : step >= 4 ? "NEXT ▶" : "▼";
  think().classList.remove("on");
  const prev = []; if (step > 1 && m.react) prev.push("· " + m.react); if (step > 2 && m.act) prev.push("· " + m.act); if (step > 3 && m.line) prev.push(`${OC.NPC()} ▸ ${m.line}`);
  const pcN = OC.PC() + OC.josa(OC.PC(), "이(가)");
  hist.innerHTML = prev.map(p => `<li>${esc(p)}</li>`).join("");
  line.className = "line";
  if (step === 0) {
    big.textContent = RN[m.r]; big.dataset.r = m.r; big.classList.remove("pop"); void big.offsetWidth; big.classList.add("pop");
    $("#agMt").textContent = `MISSION ${m.n} · ${MT[m.n - 1]}`;
    tag.textContent = "MISSION " + m.n; tag.dataset.who = "nar";
    skipType = OC.typeOut(line, `${pcN} 카드를 내밀었다 · ${MT[m.n - 1]} — 결과: ${RK[m.r]}`, 50, scheduleAuto);
    if (m.r === "P") { OC.sfx("perfect"); setSprites("happy", "calm", "jump", ""); hearts(10); }
    else if (m.r === "G") { OC.sfx("good"); setSprites("shy", "calm", "wobble", ""); hearts(4); }
    else { OC.sfx("fail"); setSprites("dizzy", "calm", "shake", ""); const ar = $("#agArena"); ar.classList.remove("quake"); void ar.offsetWidth; ar.classList.add("quake"); }
  } else if (step === 1) {
    tag.textContent = "카드를 받고"; tag.dataset.who = "npc"; line.className = "line nar"; OC.sfx("blip");
    setSprites(m.shame > 60 ? "shy" : "normal", "happy", "wobble", "jump");
    skipType = OC.typeOut(line, m.react || "(첫 반응 기록 없음)", 40, scheduleAuto);
  } else if (step === 2) {
    tag.textContent = "행동"; tag.dataset.who = "nar"; line.className = "line nar"; OC.sfx("blip");
    setSprites(m.r === "F" ? "normal" : m.shame > 60 ? "shy" : "normal", "calm");
    skipType = OC.typeOut(line, m.act || "(행동 기록 없음)", 45, scheduleAuto);
  } else if (step === 3) {
    tag.textContent = OC.NPC(); tag.dataset.who = "npc"; OC.sfx("blip");
    setSprites(m.r === "P" ? "happy" : m.shame > 60 ? "shy" : "normal", "calm", "wobble");
    skipType = OC.typeOut(line, m.line || "…", 32, scheduleAuto);
  } else {
    tag.textContent = "속마음"; tag.dataset.who = "think"; line.className = "line think"; OC.sfx("blip");
    setSprites(m.shame > 50 ? "shy" : "normal", "calm");
    const t = think(); t.textContent = m.think ? `(${m.think})` : "(…)"; placeThink(); t.classList.add("on");
    skipType = OC.typeOut(line, m.think ? `(${m.think})` : "(…)", 38, scheduleAuto);
  }
}
function advance() {
  if (!M.length) return;
  const line = $("#agLine");
  if (line._typer) { skipType && skipType(); skipType = null; return; }
  if (step < 4) { step++; renderStep(); }
  else if (stage < M.length - 1) { OC.sfx("step"); goStage(stage + 1); }
  else { stopAuto(); openRank(); }
}
function scheduleAuto() { clearTimeout(autoT); if (auto && $("#agRank").hidden) autoT = setTimeout(advance, step === 0 ? 1500 : 2300); }
function stopAuto() { clearTimeout(autoT); if (auto && root) { auto = false; const b = $("#agAuto"); if (b) { b.textContent = "▶ 자동"; b.classList.remove("mint"); } } }
const pts = { P:100, G:62, F:25 };
function estScore() { return Math.round(M.reduce((s, m) => s + pts[m.r], 0) / Math.max(1, M.length)); }
function openRank() {
  const box = $("#agRank"); const est = !R || R.score < 0; const score = est ? estScore() : R.score; const g = (R && R.grade) || gradeFor(score);
  const sm = M.find(m => R && m.n === R.surprise);
  box.innerHTML = `<div class="ag-rbox" role="dialog" aria-modal="true" aria-label="랭크 결과">
    <button class="ag-chip ag-rx" data-a="rclose">✕ 닫기</button>
    <div class="ag-rhead"><div class="ag-grade" data-g="${g}">${g}</div><div><small>RANK · ${esc(OC.NPC())}</small><h2>${esc(GN[g] || "")}</h2><div class="ag-score"><span id="agScore">0</span><small> / 100${est ? " · 임시 채점" : ""}</small></div></div></div>
    <div class="ag-rrow">${M.map(m => `<span data-r="${m.r}" title="${esc(MT[m.n - 1])}">${m.r}</span>`).join("")}</div>
    ${R && R.review ? `<div class="ag-card"><h4>위원회 한 줄 평</h4><p>${esc(R.review)}</p></div>` : ""}
    ${sm ? `<div class="ag-card"><h4>가장 의외였던 미션 · ${sm.n}번 ${esc(MT[sm.n - 1])}</h4><p>${esc(R.why || sm.line)}</p></div>` : ""}
    ${R ? `<div class="ag-credits" aria-label="위원회 제출 소감문"><div class="roll">
      <p><span class="k">AEGYO FIGHTER</span><br>— 최종 편집본 —</p><p><span class="k">출연</span><br>${esc(OC.NPC())}</p><p><span class="k">카드 전달</span><br>${esc(OC.PC())}</p>
      <p><span class="k">위원회 제출 소감문</span><br>${esc(R.essay || "")}</p><p><span class="k">THANK YOU FOR PLAYING</span><br>♥</p></div></div>
      ${R.last ? `<div class="ag-last"><div class="mochi bob">${mochi({ who:"npc", mood:"shy", blush:.9 })}</div><div class="bub">${esc(R.last.replace(/^["“]|["”]$/g, ""))}</div></div>` : ""}`
    : `<div class="ag-missing"><b>B면 · 결과 보고 답을 넣으면 랭크가 완성돼요</b><span style="font-size:13px">지금 점수는 미션 결과로 계산한 임시 점수예요.</span><button class="ag-btn dark" data-a="rpaste">B면 답 넣으러 가기</button></div>`}
    <div class="ag-rbtns"><button class="ag-btn pink" data-a="rcopy">결과 글로 복사</button><button class="ag-btn" data-a="replay">처음부터 다시 보기</button><button class="ag-btn" data-a="totitle">입력 화면</button></div>
  </div>`;
  box.hidden = false; OC.sfx(g === "S" || g === "A" ? "win" : "chime");
  const el = $("#agScore"); if (OC.reduce) el.textContent = score; else { let v = 0; const t0 = performance.now(); const tick = now => { v = Math.min(score, Math.round((now - t0) / 1200 * score)); el.textContent = v; if (v < score) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  box.querySelector(".ag-rx").focus();
}
function closeRank() { const b = $("#agRank"); if (b) b.hidden = true; }
function summary() {
  const est = !R || R.score < 0, score = est ? estScore() : R.score, g = (R && R.grade) || gradeFor(score);
  return [`[애교 파이터 결과] ${OC.NPC()} — RANK ${g} ${GN[g] || ""} · ${score}점${est ? "(임시)" : ""}`, ...M.map(m => `미션 ${m.n} ${MT[m.n - 1]}: ${RK[m.r]} · 수치심 ${m.shame}%`), R && R.review ? "한 줄 평: " + R.review : "", R && R.essay ? "소감: " + R.essay : "", R && R.last ? "마지막 한마디: " + R.last : ""].filter(Boolean).join("\n");
}
})();
