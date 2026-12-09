/* ===== 애교 파이터 ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const MT = ["이름 늘여 부르기","삐진 척하기","소매 잡고 조르기","혀 짧은 소리로 부탁","하트 셀카 조르기","\"나 귀여워?\" 묻기","어깨에 기대 칭얼","필살 애교"];
const RN = { P:"K.O.!", G:"HIT!", F:"GUARD!" };
const RK = { P:"함락", G:"흔들림", F:"철벽" };
const GN = { S:"완전 함락", A:"심쿵 연타", B:"흔들림", C:"겨우 버팀", D:"철벽" };
const SAMPLE1 = `[미션1]
결과: 흔들림
반응: 자기 이름이 길게 늘어지는 걸 듣자마자 눈썹이 한쪽만 올라갔다.
행동: 들고 있던 컵을 내려놓고 괜히 헛기침을 했다.
대사: "…한 번만 더 그렇게 부르면 대답 안 한다."
심쿵: 18
속마음: 대답 안 한다고 해 놓고 이미 대답했다.

[미션2]
결과: 흔들림
반응: 부풀어 오른 볼을 보고 2초 동안 아무 말도 못 했다.
행동: 손가락으로 볼을 콕 찔러 바람을 빼 버렸다.
대사: "이게 삐진 거야? 풍선인 줄 알았네."
심쿵: 31
속마음: 찌르지 말고 그냥 볼 걸 그랬다.

[미션3]
결과: 철벽
반응: 소매가 잡히자마자 시선을 천장으로 돌렸다.
행동: 소매를 빼지도 않고 그대로 둔 채 팔짱을 끼려다 실패했다.
대사: "안 돼. 조른다고 다 되는 거 아니야."
심쿵: 38
속마음: 사실 뭘 조르는지 듣기도 전에 사 줄 생각이었다.

[미션4]
결과: 함락
반응: 혀 짧은 첫 마디에 들고 있던 휴대폰을 떨어뜨렸다.
행동: 떨어진 휴대폰을 줍는 척 한참 고개를 숙이고 있었다.
대사: "…알았어, 해 줄게. 그러니까 그 말투 그만해."
심쿵: 57
속마음: 그만하라고 했지만 한 번만 더 들어 보고 싶다.

[미션5]
결과: 흔들림
반응: 하트 포즈를 보자 "진짜 해?" 하는 얼굴로 멈칫했다.
행동: 마지못해 화면 안에 들어왔지만 손가락 하트는 반만 만들었다.
대사: "빨리 찍어. 한 장만이다."
심쿵: 63
속마음: 그 사진, 나한테도 보내 줬으면.

[미션6]
결과: 함락
반응: "나 귀여워?"라는 말에 대답 대신 귀부터 빨개졌다.
행동: 시선을 피하다가 결국 아주 작게 고개를 끄덕였다.
대사: "…몰라. 묻지 마, 그런 거."
심쿵: 79
속마음: 귀엽다. 말 안 해도 다 보일 텐데.

[미션7]
결과: 함락
반응: 어깨에 무게가 실리는 순간 숨을 멈췄다.
행동: 움직이지 않으려고 굳어 있다가, 조심스럽게 어깨를 조금 낮춰 주었다.
대사: "…피곤하면 그냥 조금 있어."
심쿵: 88
속마음: 이대로 시간이 멈췄으면 좋겠다.

[미션8]
결과: 흔들림
반응: 필살 애교라는 말에 각오한 듯 숨을 크게 들이쉬었다.
행동: 끝까지 버티려고 입술을 깨물었지만 결국 웃음이 터졌다.
대사: "반칙이야, 그건. 위원회에 항의할 거야."
심쿵: 94
속마음: 졌다. 처음부터 이길 생각도 없었지만.`;
const SAMPLE2 = `[결과]
총점: 81
등급: A
등급평: 철벽을 자처했으나 4번 이후 방어선이 무너졌습니다. 위원회는 7번을 결정타로 판정합니다.
의외미션: 3
의외이유: 가장 쉽게 넘어갈 것 같던 조르기를 끝까지 버텼기 때문이다.
소감: 애교를 보는 쪽도 체력이 드는 줄 몰랐다. 대부분 버텼다고 생각하지만 위원회 판단은 존중하겠다. …7번은, 다시 해도 못 버틸 것 같다.
한마디: "다음엔 내가 카드 들고 올 거니까, 각오해."`;

const rCode = v => { v = String(v || ""); if (/철벽|버팀|방어|거부|실패|guard|fail/i.test(v)) return "F"; if (/흔들|반|애매|hit|good/i.test(v)) return "G"; if (/함락|무너|심쿵|성공|k\.?o|perfect/i.test(v)) return "P"; return "G"; };
function parse1(text) {
  const secs = OC.parse(text);
  const ms = OC.secs(secs, /^미션\d+$/).map(s => ({
    n: OC.idx(s.name), r: rCode(OC.get(s, "결과")), act: OC.get(s, "행동"), line: OC.get(s, "대사"), react: OC.get(s, "반응"),
    shame: OC.num(OC.get(s, "심쿵", "심쿵지수", "수치심"), -1), think: OC.get(s, "속마음", "생각")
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
        <button class="ag-tape" data-a="copy1"><span class="shell"><span class="lbl"><b>A면 · 미션 테이프</b><small>OOC ① · 유저의 애교 8번과 캐릭터의 반응</small></span><span class="win"><i class="reel"></i><i class="reel"></i></span></span><span class="ok" id="agK1">대기</span></button>
        <button class="ag-tape b" data-a="copy2"><span class="shell"><span class="lbl"><b>B면 · 결과 보고</b><small>OOC ② · 총점 · 등급 · 소감 (같은 채팅에 이어서)</small></span><span class="win"><i class="reel"></i><i class="reel"></i></span></span><span class="ok" id="agK2">대기</span></button>
      </div>
      <details class="ag-lyrics"><summary>테이프에 녹음된 OOC 읽어 보기</summary><div class="tabs"><button class="ag-mini" data-a="lyr1" aria-pressed="true">A면</button><button class="ag-mini" data-a="lyr2" aria-pressed="false">B면</button></div><pre id="agLyr"></pre></details>
    </div>
    <div class="ag-cab2"><div class="ag-cab"><div class="ag-screen s2">
      <h1 class="ag-logo px">AEGYO<span>FIGHTER</span></h1>
      <div class="ag-vs"><div class="who"><div class="mochi bob" id="agT1"></div><input class="plate" id="agNpc" placeholder="캐릭터" aria-label="버티는 캐릭터 이름" autocomplete="off"></div><div class="vs">VS</div><div class="who"><div class="mochi bob" id="agT2" style="animation-delay:.3s"></div><span class="plate" id="agPcPlate">유저</span></div></div>
      <div class="ag-with"><span class="px">2P</span> 애교 하는 사람 <input id="agPc" placeholder="유저" aria-label="애교 하는 사람 이름" autocomplete="off"></div>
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
      <div class="ag-np"><div class="pt" id="agP1"></div><div class="nm"><span id="agN1"></span><small>방어력</small></div><div><div class="ag-bar" id="agB1"><i></i></div><div class="tx" id="agX1"></div></div></div>
      <div class="ag-stage-no"><small>STAGE</small><b id="agSt">1/8</b></div>
      <div class="ag-np r"><div class="pt" id="agP2"></div><div class="nm"><span id="agN2"></span> <small>애교 공격</small></div><div><div class="ag-bar" id="agB2"><i></i></div><div class="tx" id="agX2"></div></div></div>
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
      <div class="ag-blush" aria-hidden="true"><b id="agBl">0%</b><i id="agBi"></i><small>심쿵</small></div>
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
  $("#agT1").innerHTML = mochi({ who:"npc", mood:"normal", blush:.3 }); $("#agT2").innerHTML = mochi({ who:"pc", mood:"happy", blush:.3 }); const pp = $("#agPcPlate"); if (pp) pp.textContent = OC.PC();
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
  $("#agX1").textContent = `심쿵 ${m.shame}% 누적`; $("#agN2").textContent = OC.PC(); $("#agP2").innerHTML = mochi({ who:"pc", mood:"happy", blush:.3 });
  const left = M.length - stage - 1; $("#agB2 i").style.width = (left / Math.max(1, M.length) * 100) + "%"; $("#agX2").textContent = left ? `남은 애교 ${left}` : "마지막 애교";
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
    skipType = OC.typeOut(line, `${pcN} ${MT[m.n - 1]} 시전! — ${OC.NPC()}의 결과: ${RK[m.r]}`, 50, scheduleAuto);
    if (m.r === "P") { OC.sfx("perfect"); setSprites("shy", "happy", "shake", "jump"); hearts(10); }
    else if (m.r === "G") { OC.sfx("good"); setSprites("shy", "happy", "wobble", "jump"); hearts(4); }
    else { OC.sfx("fail"); setSprites("calm", "dizzy", "", "shake"); const ar = $("#agArena"); ar.classList.remove("quake"); void ar.offsetWidth; ar.classList.add("quake"); }
  } else if (step === 1) {
    tag.textContent = "그 순간"; tag.dataset.who = "npc"; line.className = "line nar"; OC.sfx("blip");
    setSprites(m.r === "F" ? "calm" : m.shame > 60 ? "shy" : "normal", "happy", "wobble", "");
    skipType = OC.typeOut(line, m.react || "(반응 기록 없음)", 40, scheduleAuto);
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
    ${sm ? `<div class="ag-card"><h4>가장 의외였던 애교 · ${sm.n}번 ${esc(MT[sm.n - 1])}</h4><p>${esc(R.why || sm.line)}</p></div>` : ""}
    ${R ? `<div class="ag-credits" aria-label="위원회 제출 소감문"><div class="roll">
      <p><span class="k">AEGYO FIGHTER</span><br>— 최종 편집본 —</p><p><span class="k">애교 공격</span><br>${esc(OC.PC())}</p><p><span class="k">버틴 사람</span><br>${esc(OC.NPC())}</p>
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
  return [`[애교 파이터 결과] ${OC.PC()}의 애교 vs ${OC.NPC()} — RANK ${g} ${GN[g] || ""} · ${score}점${est ? "(임시)" : ""}`, ...M.map(m => `미션 ${m.n} ${MT[m.n - 1]}: ${RK[m.r]} · 심쿵 ${m.shame}%`), R && R.review ? "한 줄 평: " + R.review : "", R && R.essay ? "소감: " + R.essay : "", R && R.last ? "마지막 한마디: " + R.last : ""].filter(Boolean).join("\n");
}
})();
