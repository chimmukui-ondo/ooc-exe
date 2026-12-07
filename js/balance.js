/* ===== 밸런스 퀴즈쇼 (BALANCE.EXE) ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const Q = (n, a, b, pick, say, act, think, lie, inner) => `[Q${n}]\nA: ${a}\nB: ${b}\n선택: ${pick}\n대답: ${say}\n행동: ${act}\n고민: ${think}\n속마음: ${inner || "없음"}\n거짓말: ${lie}`;
const SAMPLE = [
  Q(1, "평생 붕어빵 팥만 먹기", "평생 붕어빵 슈크림만 먹기", "A", "\"팥. 고민할 것도 없어.\"", "대답하자마자 팔짱을 낀다.", "즉답", "X"),
  Q(2, "비 오는 날 집에 있기", "맑은 날 밖에 나가기", "A", "\"비 오는 날. 소리가 좋잖아.\"", "창밖을 한 번 본다.", "잠깐", "X"),
  Q(3, "알람 다섯 개 맞추기", "알람 없이 운에 맡기기", "B", "\"알람은 사람을 망쳐.\"", "괜히 휴대폰을 뒤집어 놓는다.", "잠깐", "O", "사실 알람 일곱 개 맞춘다."),
  Q(4, "커피 없이 일주일", "잠 네 시간으로 일주일", "B", "\"커피 없는 건 사는 게 아니야.\"", "진지하게 고개를 끄덕인다.", "즉답", "X"),
  Q(5, "먼저 고백하기", "고백 기다리기", "B", "\"…기다리는 쪽. 아니, 이건 그냥 성격이야.\"", "말끝을 흐리며 시선을 피한다.", "한참", "X", "먼저 할 용기가 없는 것뿐이다."),
  Q(6, "매일 연락하는 연애", "가끔 깊게 만나는 연애", "둘다", "\"둘 다! 이걸 어떻게 골라. 항의합니다.\"", "버저를 두 번 누르고 팻말 두 개를 동시에 든다.", "끝까지 버팀", "X"),
  Q(7, "질투 티 내기", "질투 숨기기", "B", "\"숨기지. 티 내는 건 지는 거야.\"", "귀가 살짝 빨개진다.", "잠깐", "O", "이미 티 났을 것 같다."),
  Q(8, "기념일 챙기는 사람", "아무 날이나 챙기는 사람", "B", "\"아무 날. 이유 없는 게 더 좋아.\"", "작게 웃는다.", "잠깐", "X"),
  Q(9, "{PC}이(가) 내 휴대폰 앨범을 다 본다", "{PC}이(가) 내 검색 기록을 다 본다", "A", "\"앨범. 무조건 앨범. 검색 기록은… 그건 인권 문제야.\"", "대답하고 나서 휴대폰을 슬쩍 뒤집어 놓는다.", "한참", "X", "앨범에도 몰래 찍은 사진이 한 장 있긴 한데."),
  Q(10, "{PC}에게 우산 씌워 주기", "{PC}의 우산에 같이 들어가기", "A", "\"내가 씌워 주는 거. 젖는 건 내가 하면 돼.\"", "우산 쥐는 시늉을 한다.", "즉답", "X"),
  Q(11, "{PC}이(가) 내 흉내 내기", "{PC}이(가) 내 칭찬 열 개 하기", "A", "\"흉내. 칭찬 열 개는… 듣다가 죽을 것 같아.\"", "팻말로 얼굴을 반쯤 가린다.", "한참", "X", "사실 칭찬이 듣고 싶다."),
  Q(12, "지금 이 관계 그대로 영원히", "한 걸음 나아갔다가 잃을 수도 있음", "B", "\"…B. 그대로인 건, 이제 좀 아쉬워서.\"", "버저 위에 손을 올린 채 한참 움직이지 않다가 누른다.", "끝까지 버팀", "X"),
  `[결과]\n빠름: 1\n오래: 12\n취향: 이유 없는 날 받는 선물을 제일 좋아한다\n벌칙: 3번(알람)과 7번(질투) 거짓말 · 벌칙으로 애교 한 번\n역질문: "그럼 너는 12번, 뭐 골랐어? 대답 안 하면 나도 방금 거 취소야."`
].join("\n\n");

const GRP = n => n <= 4 ? "가벼운 일상 취향" : n <= 8 ? "연애관과 관계" : n <= 11 ? `${OC.PC()}${OC.josa(OC.PC(), "이(가)")} 직접 등장하는 질문` : "최종 문제";
const THINK = v => { v = String(v || ""); if (/버팀|끝까지|못/.test(v)) return 4; if (/한참|오래/.test(v)) return 3; if (/잠깐|조금/.test(v)) return 2; return 1; };
const TW = ["", "즉답", "잠깐", "한참", "끝까지 버팀"];
const PICK = v => { v = String(v || "").toUpperCase(); if (/둘|BOTH/.test(v) || (/A/.test(v) && /B/.test(v))) return "AB"; return /B/.test(v) ? "B" : "A"; };
const LIE = v => { v = String(v || "").trim(); return /^(O|ㅇ|예|네|있음|거짓|참)/i.test(v) && !/^X/i.test(v); };
function parse1(text) {
  const secs = OC.parse(text);
  return OC.secs(secs, /^Q\d+$/i).map(s => {
    const inner = OC.get(s, "속마음"), ra = OC.get(s, "A"), rb = OC.get(s, "B"), rp = OC.get(s, "선택"); const pk = /[AB]|둘|both/i.test(rp) ? PICK(rp) : (rb && rp && (rb.includes(rp) || rp.includes(rb)) ? "B" : "A"); return { n: OC.idx(s.name), a: ra, b: rb, pick: pk, say: OC.get(s, "대답", "이유"), act: OC.get(s, "행동"),
      think: THINK(OC.get(s, "고민", "고민시간")), inner: /^(없음|없다|-|x)$/i.test(inner.trim()) ? "" : inner, lie: LIE(OC.get(s, "거짓말")) };
  }).filter(q => q.n >= 1 && q.n <= 12 && (q.a || q.b)).sort((x, y) => x.n - y.n);
}
function parse2(text) { const s = OC.sec(OC.parse(text), /^결과/); if (!s) return null; return { fast: OC.num(OC.get(s, "빠름"), 0), slow: OC.num(OC.get(s, "오래"), 0), taste: OC.get(s, "취향"), pen: OC.get(s, "벌칙"), ask: OC.get(s, "역질문") }; }
function check(t) {
  const l = parse1(t), r = parse2(t); if (!l.length && !r) return { ok:false, msg:"문제를 찾지 못했어요. [Q1] 같은 머리말이 있는 답인지 확인해 주세요." };
  const miss = []; for (let i = 1; i <= 12; i++) if (!l.find(q => q.n === i)) miss.push(i);
  if (miss.length || !r) return { ok:false, partial:true, msg:`문제 ${l.length}/12${r ? " · 결과 ✓" : " · 결과 없음"}${miss.length && miss.length < 12 ? " · 빠진 문제 " + miss.join(", ") : ""}. 잘렸다면 "이어서" 받은 답도 붙여 넣으세요.` };
  return { ok:true, msg:"12문제 + 결과 인식 완료!" };
}

APPS.balance = { title:"밸런스 퀴즈쇼", init, enter, leave };
let root, S = { raw:"", demo:false }, L = [], R = null, cur = 0, phase = 0, host = {}, timers = [], keyH = null;
const $ = s => root.querySelector(s);
const part = () => window.OOC_LIST.find(o => o.app === "balance").parts[0];
const later = (f, ms) => timers.push(setTimeout(f, ms));
function clear() { timers.forEach(clearTimeout); timers = []; }

function init(el) {
  root = el; S.raw = OC.load("balance", {}).raw || "";
  el.innerHTML = `<div class="bq">
  <header class="bq-top"><button class="bq-chip" data-a="home">← OOC.EXE</button><span class="bq-file">BALANCE.EXE</span><span class="sp"></span><span class="bq-onair" id="bqAir" hidden>ON AIR</span><button class="bq-chip" data-a="mute"></button><button class="bq-chip" data-a="back" hidden>⏏ 대기실</button></header>
  <section class="bq-lobby" id="bqLobby">
    <div class="bq-lhero"><div class="bq-marq">둘 중 하나만!<small>BALANCE SHOW · 대기실</small></div>
      <p>사회자는 <b>유저</b>, 참가자는 <b>캐릭터</b>. 큐카드(OOC)를 채팅에 보내고, 받은 답을 넣으면 녹화가 시작돼요.</p>
      <div class="bq-mini"><div class="m h">${mochi({ who:"pc", mood:"happy" })}<span>사회자</span></div><div class="vs">VS</div><div class="m p">${mochi({ who:"npc", mood:"normal", blush:.3 })}<span>참가자</span></div></div>
    </div>
    <div class="bq-card">
      <p class="bq-step"><b>1</b>큐카드 준비</p>
      <div class="bq-names"><label>사회자 <input id="bqPc" placeholder="유저" autocomplete="off"></label><label>참가자 <input id="bqNpc" placeholder="캐릭터" autocomplete="off"></label></div>
      <button class="bq-cue" data-a="copy"><span class="tag">CUE CARD</span><span><b>밸런스 게임 12문제 OOC 복사</b><small>복사해서 롤플 채팅에 보내 주세요</small></span><em id="bqK">대기</em></button>
      <details class="bq-lyr"><summary>큐카드(OOC) 읽어 보기</summary><pre id="bqLyr"></pre></details>
      <p class="bq-step"><b>2</b>받은 답 넣기</p>
      <textarea id="bqIn" spellcheck="false" placeholder="채팅에서 받은 답을 통째로 붙여 넣어 주세요. 잘려서 '이어서' 받은 답도 그대로 이어 붙여요."></textarea>
      <div class="bq-row"><button class="bq-btn ghost" id="bqClip">클립보드에서 바로 넣기</button><button class="bq-btn ghost" data-a="clear">비우기</button></div>
      <div class="bq-cnt" id="bqCnt" aria-live="polite"></div>
      <div class="bq-row end"><button class="bq-btn ghost" data-a="demo">예시 방송 보기</button><button class="bq-btn go" data-a="start" id="bqGo">● 녹화 시작</button></div>
    </div>
  </section>
  <section class="bq-show" id="bqShow" hidden></section>
  <div class="bq-end" id="bqEnd" hidden></div>
  </div>`;
  OC.bindNames($("#bqPc"), $("#bqNpc"));
  OC.intake($("#bqIn"), absorb, $("#bqClip"), "balance");
  OC.onNames(() => { if (!$("#bqShow").hidden) paintQ(true); });
  el.addEventListener("click", onClick);
  keyH = e => {
    if (root.hidden || document.body.classList.contains("oc-lock") || $("#bqShow").hidden || e.target.matches("input,textarea")) return;
    if (!$("#bqEnd").hidden) { if (e.key === "Escape") $("#bqEnd").hidden = true; return; }
    if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") go(cur - 1);
    else if (e.key.toLowerCase() === "a" || e.key.toLowerCase() === "b") hostPick(e.key.toUpperCase());
  };
  document.addEventListener("keydown", keyH);
  paintLobby(); paintMute();
}
function enter() { paintLobby(); }
function leave() { clear(); }
function paintMute() { $('[data-a="mute"]').textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; }
function paintLobby() {
  const l = S.raw ? parse1(S.raw) : [], r = S.raw ? parse2(S.raw) : null;
  $("#bqCnt").innerHTML = Array.from({ length: 12 }, (_, i) => `<i class="${l.find(q => q.n === i + 1) ? "on" : ""}">${i + 1}</i>`).join("") + `<i class="r ${r ? "on" : ""}">결과</i>`;
  $("#bqK").textContent = l.length ? `${l.length}/12` : "대기"; $("#bqK").classList.toggle("on", l.length > 0);
  $("#bqGo").disabled = !l.length;
  $("#bqLyr").textContent = OC.fill(part().b);
}
function persist() { if (!S.demo) OC.save("balance", { raw: S.raw }); }
function absorb(text) {
  const l = parse1(text), r = parse2(text);
  if (!l.length && !r) { OC.toast("밸런스 게임 답 형식을 못 알아봤어요. [Q1] 머리말이 있는지 봐 주세요", "balance"); OC.sfx("fail"); return false; }
  const old = S.raw ? parse1(S.raw) : [];
  const isCont = S.raw && old.length && old.length < 12 && (l.length ? l.every(q => !old.some(o => o.n === q.n)) : !!r);
  S.raw = isCont ? S.raw + "\n\n" + text : text; S.demo = false; persist(); OC.sfx("coin"); paintLobby();
  OC.toast(check(S.raw).msg, "balance"); return true;
}
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return; const a = b.dataset.a;
  if (a === "home") OC.home();
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("blip"); }
  else if (a === "copy") { const ok = await OC.copy(OC.fill(part().b)); OC.sfx("select"); OC.toast(ok ? "큐카드를 복사했어요. 채팅에 보내 주세요" : "복사가 막혔어요. '큐카드 읽어 보기'에서 길게 눌러 복사하세요", "balance"); }
  else if (a === "clear") { S.raw = ""; persist(); paintLobby(); }
  else if (a === "start") { if (S.raw) { S.demo = false; start(S.raw); } }
  else if (a === "demo") { S.demo = true; start(OC.fill(SAMPLE)); OC.toast("예시 방송을 보는 중이에요", "balance"); }
  else if (a === "back") toLobby();
  else if (a === "next") next();
  else if (a === "prev") go(cur - 1);
  else if (a === "jump") go(+b.dataset.i);
  else if (a === "hpick") hostPick(b.dataset.v);
  else if (a === "inner") { b.classList.add("open"); OC.sfx("flip"); }
  else if (a === "endx") $("#bqEnd").hidden = true;
  else if (a === "replay") { $("#bqEnd").hidden = true; host = {}; go(0); }
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "방송 결과를 글로 복사했어요" : "복사가 막혔어요", "balance"); }
  else if (a === "finale") openEnd();
}
function toLobby() { clear(); $("#bqShow").hidden = true; $("#bqEnd").hidden = true; $("#bqLobby").hidden = false; $('[data-a="back"]').hidden = true; $("#bqAir").hidden = true; paintLobby(); root.scrollTop = 0; }

function start(raw) {
  clear(); L = parse1(raw); R = parse2(raw); host = {}; if (!L.length) return;
  const v = $("#bqShow");
  v.innerHTML = `<div class="bq-fit"><div class="bq-studio">
    <div class="bq-wall"></div><div class="bq-beam l"></div><div class="bq-beam r"></div><div class="bq-beam c"></div><div class="bq-arch"></div>
    <div class="bq-logo">둘 중 하나만!<small>BALANCE SHOW</small></div>
    <div class="bq-screen">
      <div class="bar"><span id="bqNo"></span><span class="bq-grp" id="bqGrp"></span><span class="live">● LIVE</span></div>
      <div class="opts"><div class="opt oa" id="bqA"><span class="k">A</span><h2></h2><span class="stamp">선택!</span></div><div class="opt ob" id="bqB"><span class="k">B</span><h2></h2><span class="stamp">선택!</span></div></div>
      <div class="timer"><span>고민 시간</span><div class="ticks" id="bqTicks"><i></i><i></i><i></i><i></i></div><b id="bqTw"></b></div>
      <div class="score" id="bqScore"></div>
    </div>
    <div class="bq-floor"></div><div class="bq-spot" style="left:60px"></div><div class="bq-spot" style="right:80px"></div>
    <div class="bq-stagem">
      <div class="bq-hostline" id="bqHost"></div>
      <div class="bq-who h" id="bqHs"></div>
      <div class="bq-podium host"><div class="dtop"></div><div class="dfront"><div class="bq-cuecard"><b>CUE CARD</b><span id="bqCueN"></span><br>답은 못 바꿈!</div>
        <div class="plate"><small>HOST</small><span id="bqHn"></span></div>
        <div class="mine"><span>사회자도 몰래 골라 보기</span><div><button data-a="hpick" data-v="A">A</button><button data-a="hpick" data-v="B" class="b">B</button></div></div></div></div>
      <div class="bq-bubble" id="bqBub"></div>
      <div class="bq-who p" id="bqPs"><div class="bq-paddle" id="bqPad"><b></b><i></i></div><div class="spr" id="bqPspr"></div></div>
      <div class="bq-podium player"><div class="bq-buzzer" id="bqBuzz"></div><div class="dtop"></div><div class="dfront">
        <div class="plate"><small>CONTESTANT</small><span id="bqPn"></span></div>
        <div class="led"><span class="pick" id="bqLed">?</span><span class="lamp" id="bqLie"><i></i>거짓말<br>램프</span><span class="lamp pen"><i></i>벌칙<br><b id="bqPen">0</b></span></div></div></div>
    </div>
    <div class="bq-aud">${[8,0,6,2,0,10,4,0,7,3,0,9,5,0,8,2,0,6].map(y => `<i style="--y:${y}"></i>`).join("")}</div>
    <div class="bq-sign" id="bqSign">APPLAUSE</div>
  </div></div>
  <div class="bq-ctl"><button class="bq-btn ghost" data-a="prev">◀ 이전</button><button class="bq-btn go" data-a="next" id="bqNext">다음 ▶</button><button class="bq-btn ghost" data-a="finale">결과 바로 보기</button></div>
  <p class="bq-note">A·B 키로 사회자 몰래 고르기 · → 키로 진행</p>`;
  $("#bqLobby").hidden = true; v.hidden = false; $('[data-a="back"]').hidden = false; $("#bqAir").hidden = false; root.scrollTop = 0;
  OC.sfx("start"); fit(); go(0);
}
function fit() { const f = root.querySelector(".bq-fit"); if (!f) return; const w = f.clientWidth; const s = w > 820 && w < 1280 ? w / 1280 : 1; f.style.setProperty("--s", s); }
window.addEventListener("resize", () => { if (root && !root.hidden) fit(); });
function go(i) {
  if (!L.length) return; clear(); cur = Math.max(0, Math.min(L.length - 1, i)); phase = 0; paintQ(); run();
}
function paintQ(namesOnly) {
  const q = L[cur], pc = OC.PC(), npc = OC.NPC();
  $("#bqHn").textContent = pc; $("#bqPn").textContent = npc;
  $("#bqHs").innerHTML = mochi({ who:"pc", mood: phase >= 3 ? "happy" : "calm" });
  if (namesOnly) return;
  $("#bqNo").textContent = `Q ${String(q.n).padStart(2, "0")} / 12`; $("#bqGrp").textContent = GRP(q.n); $("#bqCueN").textContent = `질문 ${q.n} / 12`;
  $("#bqA h2").textContent = q.a; $("#bqB h2").textContent = q.b;
  $("#bqScore").innerHTML = Array.from({ length: 12 }, (_, i) => { const x = L.find(t => t.n === i + 1); const idx = x ? L.indexOf(x) : -1; const seen = idx > -1 && (idx < cur || (idx === cur && phase >= 2));
    return `<button data-a="jump" data-i="${idx}" ${idx < 0 ? "disabled" : ""} class="${seen ? (x.pick === "AB" ? "both" : x.pick.toLowerCase()) : ""} ${idx === cur ? "cur" : ""}" aria-label="${i + 1}번 문제">${seen ? (x.pick === "AB" ? "?!" : x.pick) : i + 1}</button>`; }).join("");
  const pens = L.slice(0, cur + (phase >= 3 ? 1 : 0)).filter(t => t.lie).length; $("#bqPen").textContent = pens;
  root.querySelector(".lamp.pen i").classList.toggle("on", pens > 0);
  paintHostPick();
}
function paintHostPick() { const q = L[cur]; root.querySelectorAll('[data-a="hpick"]').forEach(b => b.classList.toggle("sel", host[q.n] === b.dataset.v)); }
function hostPick(v) { const q = L[cur]; host[q.n] = v; paintHostPick(); OC.sfx("select"); OC.toast(`사회자는 몰래 ${v}!`, "balance"); }
function setPhase(p) {
  phase = p; const q = L[cur]; const st = $(".bq-studio");
  st.dataset.phase = p;
  const A = $("#bqA"), B = $("#bqB"); const pa = q.pick.includes("A"), pb = q.pick.includes("B");
  A.classList.toggle("sel", p >= 2 && pa); B.classList.toggle("sel", p >= 2 && pb);
  A.classList.toggle("dim", p >= 2 && !pa); B.classList.toggle("dim", p >= 2 && !pb);
  const ticks = [...root.querySelectorAll("#bqTicks i")]; ticks.forEach((t, i) => t.classList.toggle("on", p >= 1 && i < (p >= 2 ? q.think : 0)));
  $("#bqTw").textContent = p >= 2 ? TW[q.think] : "";
  $("#bqLed").textContent = p >= 2 ? (q.pick === "AB" ? "A+B" : q.pick) : "?";
  const pad = $("#bqPad"); pad.classList.toggle("up", p >= 2); pad.querySelector("b").textContent = q.pick === "AB" ? "A B" : q.pick; pad.classList.toggle("both", q.pick === "AB");
  $("#bqPspr").innerHTML = mochi({ who:"npc", mood: p === 1 ? (q.think >= 3 ? "dizzy" : "calm") : p >= 3 && q.lie ? "shy" : p >= 2 ? "happy" : "normal", blush: q.n >= 9 ? .8 : .35, sweat: p === 1 && q.think >= 3 });
  $("#bqLie").classList.toggle("on", p >= 3 && q.lie);
  const bub = $("#bqBub");
  if (p >= 3) { bub.innerHTML = `<p class="w">${esc(OC.NPC())}의 대답</p><p class="s">${esc(q.say || "…")}</p>${q.act ? `<p class="a">${esc(q.act)}</p>` : ""}${q.inner ? `<button class="in" data-a="inner"><em>속마음 보기</em><span>${esc(q.inner)}</span></button>` : ""}`; bub.classList.add("on"); }
  else bub.classList.remove("on");
  $("#bqSign").classList.toggle("on", p >= 3);
  const last = cur >= L.length - 1; $("#bqNext").textContent = p < 3 ? "다음 ▶" : last ? "결과 발표 ▶" : "다음 문제 ▶";
  paintQ();
}
function run() {
  const q = L[cur]; setPhase(0);
  const lines = [`"${q.n}번 문제! 둘 중에 하나만 골라."`, `"자, ${q.n}번. 바꾸기 없기."`, `"${q.n}번 문제 나갑니다."`];
  const hl = $("#bqHost"); OC.typeOut(hl, q.n === 12 ? `"마지막 문제야. 진짜 어려운 거."` : lines[q.n % 3], 40);
  OC.sfx("blip");
  if (OC.reduce) { setPhase(3); return; }
  later(() => { setPhase(1); tickUp(q.think); }, 1200);
}
function tickUp(n) {
  const ticks = [...root.querySelectorAll("#bqTicks i")]; let i = 0;
  const step = () => { if (i < n) { ticks[i].classList.add("on"); OC.sfx("flip"); i++; later(step, 420); } else later(buzz, 300); };
  step();
}
function buzz() {
  const z = $("#bqBuzz"); z.classList.remove("hit"); void z.offsetWidth; z.classList.add("hit"); OC.sfx("stamp");
  later(() => { setPhase(2); OC.sfx(L[cur].pick === "AB" ? "fail" : "good"); }, 260);
  later(() => { setPhase(3); OC.sfx(L[cur].lie ? "lose" : "blip"); }, 1100);
}
function next() {
  if (phase < 3) { clear(); setPhase(3); return; }
  if (cur < L.length - 1) { OC.sfx("step"); go(cur + 1); } else openEnd();
}
function openEnd() {
  clear(); const pcN = OC.PC(), npc = OC.NPC();
  const both = L.filter(q => host[q.n]); const same = both.filter(q => q.pick.includes(host[q.n])).length;
  const rate = both.length ? Math.round(same / both.length * 100) : -1;
  const ca = L.filter(q => q.pick === "A").length, cb = L.filter(q => q.pick === "B").length, cab = L.filter(q => q.pick === "AB").length;
  const fast = R && R.fast ? L.find(q => q.n === R.fast) : L.reduce((m, q) => q.think < m.think ? q : m, L[0]);
  const slow = R && R.slow ? L.find(q => q.n === R.slow) : L.reduce((m, q) => q.think > m.think ? q : m, L[0]);
  const lies = L.filter(q => q.lie);
  const box = $("#bqEnd");
  box.innerHTML = `<div class="bq-ebox" role="dialog" aria-modal="true" aria-label="방송 결과">
    <button class="bq-chip x" data-a="endx">✕ 닫기</button>
    <p class="bq-k">녹화 종료 · BALANCE SHOW</p>
    <div class="bq-rate">${rate >= 0 ? `<b>${rate}<small>%</small></b><span>${esc(pcN)} · ${esc(npc)} 일치율 (${same}/${both.length})</span>` : `<b class="na">?</b><span>사회자가 몰래 고른 문제가 없어서 일치율은 비워 뒀어요</span>`}</div>
    <div class="bq-ab"><span class="a" style="flex:${ca || .2}">A ${ca}</span>${cab ? `<span class="ab" style="flex:${cab}">둘 다 ${cab}</span>` : ""}<span class="b" style="flex:${cb || .2}">B ${cb}</span></div>
    <div class="bq-facts">
      ${fast ? `<div><small>가장 빨리 고른 문제</small><b>Q${fast.n}</b><p>${esc(fast.pick === "B" ? fast.b : fast.a)}</p></div>` : ""}
      ${slow ? `<div><small>가장 오래 고민한 문제</small><b>Q${slow.n}</b><p>${esc(slow.pick === "B" ? slow.b : slow.pick === "AB" ? "둘 다!" : slow.a)}</p></div>` : ""}
      ${R && R.taste ? `<div class="w"><small>오늘 무심코 들킨 취향</small><p>${esc(R.taste)}</p></div>` : ""}
      <div class="w"><small>벌칙</small><p>${esc(R && R.pen ? R.pen : lies.length ? lies.map(q => "Q" + q.n).join(", ") + " 거짓말" : "없음")}</p></div>
    </div>
    ${R && R.ask ? `<div class="bq-ask"><div class="spr">${mochi({ who:"npc", mood:"shy", blush:.9 })}</div><div class="bub"><small>${esc(npc)}의 역질문</small>${esc(R.ask.replace(/^["“]|["”]$/g, ""))}</div></div>` : ""}
    <div class="bq-row end"><button class="bq-btn ghost" data-a="rcopy">결과 글로 복사</button><button class="bq-btn ghost" data-a="replay">처음부터 다시</button><button class="bq-btn go" data-a="back">대기실로</button></div>
  </div>`;
  box.hidden = false; OC.sfx("win");
}
function summary() {
  const both = L.filter(q => host[q.n]); const same = both.filter(q => q.pick.includes(host[q.n])).length;
  return [`[밸런스 퀴즈쇼] 사회자 ${OC.PC()} · 참가자 ${OC.NPC()}`, ...L.map(q => `Q${q.n}. ${q.a} vs ${q.b} → ${q.pick === "AB" ? "둘 다" : q.pick} (${TW[q.think]})${host[q.n] ? ` · 사회자 ${host[q.n]}` : ""}${q.lie ? " · 거짓말" : ""}`),
    both.length ? `일치율 ${Math.round(same / both.length * 100)}%` : "", R && R.taste ? "들킨 취향: " + R.taste : "", R && R.ask ? "역질문: " + R.ask : ""].filter(Boolean).join("\n");
}
})();
