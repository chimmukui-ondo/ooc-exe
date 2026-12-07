/* ===== 우산 작전 보드게임 ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const SAMPLE1 = `[정찰]
작전명: 우산 작전
작전뜻: 비 오는 날 우산을 하나만 들고 가서, 자연스럽게 같이 쓰는 데까지 간다
목표: {PC}이(가) 먼저 "같이 쓰자"라고 말하게 만들기
매체: 휴대폰 메모장 (잠금 걸어 둠)
진단: 친구라고 하기엔 너무 자주 연락하고, 그 이상이라고 하기엔 아무도 먼저 말을 안 한다.
취향: 단 거 싫다면서 마카롱은 먹음 / 비 오는 날 창가 자리
약점: 갑자기 진지해지면 당황함 / 칭찬 들으면 말이 빨라짐
좋아함: 고양이 영상 / {NPC}이(가) 끓인 라면
무기: 생각보다 다정한 목소리 / 기억력 (사소한 말까지 기억함) / 우산을 기울여 줄 수 있는 키
내약점: 긴장하면 말이 많아짐 / 결정적인 순간에 농담으로 넘김`;
const SAMPLE2 = `[1단계]
이름: 접근
행동: 비 예보를 확인하고 일부러 우산을 하나만 챙긴다.
대사: "아, 나 우산 하나밖에 없는데."
예상: "그럼 같이 쓰자" 70% / 편의점 가자 30%
실패: 편의점 우산이 다 팔렸다고 우긴다.

[2단계]
이름: 거리 좁히기
행동: 우산을 {PC} 쪽으로 기울이고 내 어깨는 젖게 둔다.
대사: "괜찮아, 나 원래 비 좋아해."
예상: 젖은 어깨를 보고 {PC}이(가) 먼저 다가올 확률 높음
실패: 감기 걸렸다고 핑계 대고 내일 또 만난다.

[3단계]
이름: 결정적 한 수
행동: 집 앞에서 바로 헤어지지 않고 처마 밑에서 비가 그칠 때까지 기다린다.
대사: "…조금만 더 있다 가."
예상: 침묵. 여기서 분위기가 이상해지면 4단계는 생략.
실패: "비 소리 좋지 않아?"로 화제를 돌린다.

[4단계]
이름: 굳히기
행동: 다음 날 우산을 돌려받는다는 핑계로 한 번 더 만난다.
대사: "우산 언제 돌려줄 거야?"
예상: 성공하면 우산은 끝까지 돌려받지 않는다.
실패: 우산을 하나 더 산다.

[마무리]
변명: 우산이 고장 나서 하나 버렸어 / 너 젖을까 봐 그런 건데? (당당하게)
금지: 먼저 손잡기 / 작전명 입 밖에 내기 / 비 그쳤는데 계속 우산 쓰고 있기
확률: 34
이유: {PC}은(는) 눈치가 너무 빠르다. 우산 하나 들고 온 순간 들킬 수도 있다.
기한: 이번 장마가 끝나기 전
지운문장: 3단계에서 그냥 고백한다
낙서: 그냥 말하면 안 되나… 아니야 우산이 낫다
결말: {PC}이(가) 휴대폰 화면을 들여다본 순간, {NPC}은(는) 0.5초 만에 화면을 껐다. "…장보기 목록이야." 목소리가 반 박자 높았고, 귀 끝은 이미 빨갰다. 그날 비는 오지 않았다.`;
const TILES = [
  { k:"start", dc:1, dr:3, mc:1, mr:3 }, { k:"step", s:0, dc:2, dr:3, mc:2, mr:3 }, { k:"chance", c:0, dc:3, dr:3, mc:3, mr:3 },
  { k:"step", s:1, dc:4, dr:3, mc:3, mr:2 }, { k:"trap", dc:5, dr:3, mc:2, mr:2 }, { k:"step", s:2, dc:5, dr:2, mc:1, mr:2 },
  { k:"chance", c:1, dc:5, dr:1, mc:1, mr:1 }, { k:"step", s:3, dc:4, dr:1, mc:2, mr:1 }, { k:"goal", dc:3, dr:1, mc:3, mr:1 }];
const DECO = [[1,2],[2,2],[3,2],[4,2],[1,1],[2,1]];
const PROB = { 2:100, 3:97, 4:92, 5:83, 6:72, 7:58, 8:42, 9:28, 10:17, 11:8, 12:3 };
function parse1(t) { const s = OC.sec(OC.parse(t), /정찰/); if (!s) return null; const g = k => OC.get(s, k);
  return { name:g("작전명"), mean:g("작전뜻"), goal:g("목표"), media:g("매체"), diag:g("진단"), likes:OC.list(g("취향")), weak:OC.list(g("약점")), love:OC.list(g("좋아함")), arms:OC.list(g("무기")), mine:OC.list(g("내약점")) }; }
function check1(t) { const r = parse1(t); if (!r) return { ok:false, msg:"[정찰] 머리말을 찾지 못했어요." }; const miss = ["name","likes","weak","love"].filter(k => !r[k] || !r[k].length); return miss.length ? { ok:false, partial:true, msg:"몇몇 칸이 비어 있어요. 이대로도 넣을 수 있어요." } : { ok:true, msg:`정찰 자료 입수 · 작전명 「${r.name}」` }; }
function parse2(t) { const secs = OC.parse(t); const steps = OC.secs(secs, /^\d+단계$/).map(s => ({ n:OC.idx(s.name), name:OC.get(s, "이름"), act:OC.get(s, "행동"), line:OC.get(s, "대사"), exp:OC.get(s, "예상", "예상반응"), fail:OC.get(s, "실패", "대안") })).sort((a, b) => a.n - b.n).slice(0, 4);
  const m = OC.sec(secs, /마무리/); const g = k => m ? OC.get(m, k) : "";
  if (!steps.length && !m) return null;
  return { steps, excuse:OC.list(g("변명")), ban:OC.list(g("금지")), prob:OC.num(g("확률"), 50), why:g("이유"), until:g("기한"), erased:g("지운문장"), doodle:g("낙서"), end:g("결말") }; }
function check2(t) { const r = parse2(t); if (!r || !r.steps.length) return { ok:false, msg:"[1단계] 같은 머리말을 찾지 못했어요." }; return r.steps.length < 4 ? { ok:false, partial:true, msg:`작전 ${r.steps.length}/4단계 인식. 이대로도 시작할 수 있어요.` } : { ok:true, msg:`작전 4단계 수립 완료 · 자체 평가 ${r.prob}%` }; }
const kFor = p => { let best = 7, d = 999; for (const [k, v] of Object.entries(PROB)) { if (Math.abs(v - p) < d) { d = Math.abs(v - p); best = +k; } } return best; };

APPS.plan = { title:"우산 작전", init, enter, leave };
let root, S = { raw1:"", raw2:"", demo:false }, A = null, B = null, pos = 0, done = new Set(), flipped = false, rainOn = false, rainRaf = 0;
const $ = s => root.querySelector(s);
function part(n) { return window.OOC_LIST.find(o => o.app === "plan").parts[n - 1]; }
const umb = c => `<svg class="umb" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12a10 10 0 0 1 20 0z" fill="${c}"/><path d="M7 12a5 10 0 0 1 5-10 5 10 0 0 1 5 10" fill="none" stroke="#33312d" stroke-opacity=".25"/><path d="M12 12v7a2 2 0 0 0 4 0" fill="none" stroke="#f5f1e8" stroke-width="1.6" stroke-linecap="round"/></svg>`;
function init(el) {
  root = el; const sv = OC.load("plan", {}); S.raw1 = sv.raw1 || ""; S.raw2 = sv.raw2 || "";
  el.innerHTML = `<canvas class="pl-rain" id="plRain" aria-hidden="true"></canvas>
  <header class="pl-top"><button class="pl-chip" data-a="home">← OOC.EXE</button><span class="sp"></span><button class="pl-chip" data-a="mute"></button><button class="pl-chip" data-a="tobrief" hidden>📁 브리핑으로</button></header>
  <section class="pl-brief" id="plBrief">
    <div class="pl-pitch"><small>OPERATION BOARD · 유혹 계획서</small><h1>비 오는 거리,<br>작전 개시</h1><p>캐릭터가 몰래 세운 작전을 보드게임으로 펼쳐요. 우산 든 말이 칸을 따라 움직이고, 마지막엔 주사위로 성공 여부를 굴려 봐요.</p>
      <div class="pl-mini">${miniSvg()}</div></div>
    <div class="pl-radio">
      <div class="pl-ids"><label><span>요원</span><input id="plNpc" placeholder="캐릭터" autocomplete="off"></label><label><span>대상</span><input id="plPc" placeholder="유저" autocomplete="off"></label></div>
      <p class="pl-step"><b>01</b>발신 · 전문을 눌러 OOC를 복사하고 롤플 채팅에 보내세요</p>
      <div class="pl-wires">
        <button class="pl-wire" data-a="copy1"><span class="no pl-mono">전문 01</span><b>정찰 지령</b><small>작전명 · 대상 분석 · 나의 무기 · 나의 약점</small><em id="plK1">수신 대기</em></button>
        <button class="pl-wire" data-a="copy2"><span class="no pl-mono">전문 02</span><b>작전 지령</b><small>4단계 · 비상 대책 · 금지 · 성공 확률 (같은 채팅에 이어서)</small><em id="plK2">수신 대기</em></button>
      </div>
      <details class="pl-cipher"><summary>전문 원문(OOC) 펼쳐 보기</summary><div class="tabs"><button class="pl-tab" data-a="lyr1" aria-pressed="true">01</button><button class="pl-tab" data-a="lyr2" aria-pressed="false">02</button></div><pre id="plLyr"></pre></details>
      <p class="pl-step"><b>02</b>수신 · 받은 답을 텔레타이프에 넣으세요</p>
      <div class="pl-tty"><textarea id="plIn" spellcheck="false" placeholder="채팅에서 받은 답을 통째로 붙여 넣으세요. 정찰이든 작전이든, 둘을 한꺼번에 붙여도 알아서 분류해요."></textarea>
        <div class="row"><button class="pl-btn lghost sm" id="plClip">클립보드에서 수신</button><button class="pl-btn lghost sm" data-a="clear">수신함 비우기</button></div></div>
      <div class="pl-lamps" id="plLamps" aria-live="polite"></div>
      <button class="pl-btn red pl-go" data-a="go" id="plGo">작전 개시</button>
      <div style="text-align:center"><button class="pl-link" data-a="demo">예시 작전으로 보기</button></div>
    </div>
  </section>
  <section class="pl-game" id="plGame" hidden>
    <div class="pl-head"><div class="t"><small>OPERATION · <span id="plMedia"></span></small><h2 id="plName"></h2><p id="plMean"></p></div><span class="stamp">대외비</span><div class="pl-tgt" id="plTgt"></div></div>
    <div><div class="pl-boardwrap"><div class="pl-board" id="plBoard"></div></div>
      <div class="pl-ctl"><button class="pl-btn lghost" data-a="back">◀ 이전 칸</button><button class="pl-btn light" data-a="fwd">다음 칸 ▶</button><button class="pl-btn red" data-a="roll">🎲 주사위</button></div></div>
    <aside class="pl-side" id="plSide"></aside>
  </section>
  <div class="pl-end" id="plEnd" hidden></div>`;
  OC.bindNames($("#plPc"), $("#plNpc"));
  OC.intake($("#plIn"), absorb, $("#plClip"), "plan");
  OC.onNames(() => { if (!$("#plGame").hidden) { paintTokens(); renderSide(); } });
  el.addEventListener("click", onClick);
  el.addEventListener("keydown", e => { if ($("#plGame").hidden || e.target.matches("input,textarea")) return; if (e.key === "ArrowRight") move(1); else if (e.key === "ArrowLeft") move(-1); else if (e.key === "Escape") $("#plEnd").hidden = true; });
  new ResizeObserver(() => { if (!$("#plGame").hidden) layout(); }).observe(el);
  paintBrief(); paintMute();
}
function enter() { paintBrief(); startRain(); }
function leave() { stopRain(); }
function paintMute() { $('[data-a="mute"]').textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; }
function miniSvg() { return `<svg viewBox="0 0 400 170" aria-hidden="true"><rect width="400" height="170" fill="#4a525d"/>${[[20,20,80,50],[120,10,90,40],[300,30,80,60]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#5c6571"/>`).join("")}<path d="M30 140 H330 V95 H200" fill="none" stroke="#2f353e" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 140 H330 V95 H200" fill="none" stroke="#e8e2d2" stroke-opacity=".5" stroke-width="2" stroke-dasharray="8 9"/>${[[30,140,"#d8d2c5"],[105,140,"#f0eadf"],[180,140,"#cdbd8d"],[255,140,"#f0eadf"],[330,140,"#8f8a88"],[330,95,"#f0eadf"],[265,95,"#cdbd8d"],[200,95,"#a3b9a7"]].map(([x,y,c])=>`<rect x="${x-16}" y="${y-12}" width="32" height="24" rx="5" fill="${c}"/>`).join("")}<circle cx="105" cy="122" r="9" fill="#7a7494" stroke="#fff" stroke-width="2"/><path d="M92 112a13 13 0 0 1 26 0z" fill="#b06a62"/></svg>`; }
function persist() { if (!S.demo) OC.save("plan", { raw1:S.raw1, raw2:S.raw2 }); }
let lyr = 1;
function paintBrief() {
  const A1 = S.raw1 ? parse1(S.raw1) : null, B1 = S.raw2 ? parse2(S.raw2) : null; const st = B1 ? B1.steps.map(x => x.n) : [];
  $("#plK1").textContent = A1 ? "수신 완료" : "수신 대기"; $("#plK1").classList.toggle("on", !!A1);
  $("#plK2").textContent = B1 && st.length ? (st.length >= 4 ? "수신 완료" : `${st.length}/4단계`) : "수신 대기"; $("#plK2").classList.toggle("on", !!(B1 && st.length));
  const lamp = (on, t) => `<span class="lp ${on ? "on" : ""}"><i></i>${t}</span>`;
  $("#plLamps").innerHTML = lamp(!!A1, "정찰") + `<span class="sep"></span>` + [1,2,3,4].map(i => lamp(st.includes(i), i + "단계")).join("") + lamp(!!(B1 && (B1.excuse.length || B1.end)), "마무리");
  $("#plGo").disabled = !(B1 && st.length);
  const L = $("#plLyr"); if (L) L.textContent = OC.fill(part(lyr).b);
}
function absorb(text) {
  const A1 = parse1(text), B1 = parse2(text), said = [];
  if (A1) { S.raw1 = text; said.push("정찰 자료"); }
  if (B1 && (B1.steps.length || B1.excuse.length)) { S.raw2 = OC.merge(S.raw2, text, t => { const r = parse2(t); return r ? r.steps : []; }, x => x.n, 4); const n = parse2(S.raw2).steps.length; said.push(`작전 ${n}/4단계`); }
  if (!said.length) { OC.toast("전문 형식을 못 알아봤어요. [정찰]이나 [1단계] 머리말이 있는지 봐 주세요", "plan"); return false; }
  S.demo = false; persist(); OC.sfx("flip"); paintBrief(); OC.toast(said.join(" · ") + " 수신", "plan");
  const l = $("#plLamps"); l.classList.remove("ping"); void l.offsetWidth; l.classList.add("ping");
  return true;
}
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return; const a = b.dataset.a;
  if (a === "home") OC.home();
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("step"); }
  else if (a === "copy1" || a === "copy2") { const n = +a.slice(-1); const ok = await OC.copy(OC.fill(part(n).b)); OC.sfx("flip"); b.classList.remove("sent"); void b.offsetWidth; b.classList.add("sent"); OC.toast(ok ? `전문 0${n} 복사 완료. 채팅에 송신해 주세요` : "복사가 막혔어요. '전문 원문 펼쳐 보기'에서 길게 눌러 복사하세요", "plan"); }
  else if (a === "lyr1" || a === "lyr2") { lyr = +a.slice(-1); root.querySelectorAll('[data-a^="lyr"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.a === a)); paintBrief(); }
  else if (a === "clear") { S.raw1 = ""; S.raw2 = ""; persist(); paintBrief(); OC.toast("수신함을 비웠어요", "plan"); }
  else if (a === "go") { S.demo = false; start(S.raw1, S.raw2); }
  else if (a === "demo") { S.demo = true; start(OC.fill(SAMPLE1), OC.fill(SAMPLE2)); OC.toast("예시 작전으로 보는 중이에요", "plan"); }
  else if (a === "tobrief") { $("#plGame").hidden = true; $("#plBrief").hidden = false; $('[data-a="tobrief"]').hidden = true; $("#plEnd").hidden = true; paintBrief(); root.scrollTop = 0; }
  else if (a === "fwd") move(1);
  else if (a === "back") move(-1);
  else if (a === "tile") { go(+b.dataset.i); }
  else if (a === "flip") { flipped = !flipped; OC.sfx("flip"); const f = $(".pl-flip"); if (f) f.classList.toggle("flipped", flipped); }
  else if (a === "roll") roll();
  else if (a === "endx") $("#plEnd").hidden = true;
  else if (a === "again") { $("#plEnd").hidden = true; done = new Set(); go(0); }
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "작전 계획서를 글로 복사했어요" : "복사가 막혔어요", "plan"); }
  else if (a === "reveal") { b.classList.toggle("show"); OC.sfx("flip"); }
}
function start(r1, r2) {
  A = r1 ? parse1(r1) : null; B = parse2(r2); if (!B || !B.steps.length) return;
  $("#plBrief").hidden = true; $("#plGame").hidden = false; $('[data-a="tobrief"]').hidden = false; root.scrollTop = 0;
  $("#plName").textContent = A && A.name ? `작전명: ${A.name}` : "작전명 미정";
  $("#plMean").textContent = A && A.mean ? A.mean : (A && A.goal) || "";
  $("#plMedia").textContent = A && A.media ? A.media : "대외비";
  $("#plTgt").innerHTML = A ? [["취향", A.likes], ["약점", A.weak], ["좋아함", A.love]].filter(x => x[1].length).map(([k, v]) => `<div><b>${k}</b><span>${esc(v.join(" · "))}</span></div>`).join("") : "";
  const board = $("#plBoard");
  board.innerHTML = `<svg class="pl-road" id="plRoad" aria-hidden="true"></svg>` + DECO.map(([c, r]) => `<div class="pl-deco" style="--dc:${c};--dr:${r}"></div>`).join("") +
    TILES.map((t, i) => `<button class="pl-tile" data-a="tile" data-i="${i}" data-k="${t.k}" style="--dc:${t.dc};--dr:${t.dr};--mc:${t.mc};--mr:${t.mr}">${tileLabel(t)}</button>`).join("") +
    `<div class="pl-token" id="plTok"><div class="disc"></div>${umb("#b06a62")}</div><div class="pl-haru" id="plHaru"></div>`;
  done = new Set(); pos = 0; OC.sfx("start"); paintTokens();
  requestAnimationFrame(() => { layout(); go(0, true); });
}
function tileLabel(t) {
  if (t.k === "start") return `<span class="no">START</span><span class="nm">출발</span>`;
  if (t.k === "goal") return `<span class="no">GOAL</span><span class="nm">${esc(B.until ? "기한: " + B.until : "작전 성공")}</span>`;
  if (t.k === "chance") return `<span class="no">찬스</span><span class="nm">비상 대책 ${t.c + 1}</span>`;
  if (t.k === "trap") return `<span class="no">함정</span><span class="nm">절대 하지 말 것</span>`;
  const s = B.steps[t.s]; return `<span class="no">${t.s + 1}</span><span class="nm">${esc(s ? s.name || (t.s + 1) + "단계" : "기록 없음")}</span>`;
}
function paintTokens() { const d = $("#plTok .disc"); if (d) d.textContent = OC.NPC().slice(0, 3); const h = $("#plHaru"); if (h) h.textContent = OC.PC().slice(0, 3); }
/* token sits on the tile's lower-right corner so the tile label stays readable */
function spot(i) { const b = $("#plBoard"), t = b.querySelector(`.pl-tile[data-i="${i}"]`); const br = b.getBoundingClientRect(), tr = t.getBoundingClientRect(); return [tr.right - br.left - 26, tr.bottom - br.top - 4]; }
function center(i) { const b = $("#plBoard"), t = b.querySelector(`.pl-tile[data-i="${i}"]`); const br = b.getBoundingClientRect(), tr = t.getBoundingClientRect(); return [tr.left - br.left + tr.width / 2, tr.top - br.top + tr.height / 2]; }
function layout() {
  const b = $("#plBoard"); if (!b || !b.querySelector(".pl-tile")) return; const svg = $("#plRoad"); const w = b.clientWidth, h = b.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`); const pts = TILES.map((_, i) => center(i)); const d = pts.map((p, i) => (i ? "L" : "M") + p.map(v => v.toFixed(1)).join(" ")).join(" ");
  const sw = Math.max(28, Math.min(64, w / 14));
  svg.innerHTML = `<path d="${d}" fill="none" stroke="#2f353e" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e8e2d2" stroke-opacity=".5" stroke-width="2" stroke-dasharray="10 12" stroke-linejoin="round"/>` +
    [[.2, .9], [.55, .55], [.85, .25]].map(([x, y]) => `<ellipse cx="${x * w}" cy="${y * h}" rx="${w / 14}" ry="${w / 48}" fill="#a0afbe" opacity=".2"/>`).join("");
  placeTok(); const bb = $("#plBoard").getBoundingClientRect(), gr = $("#plBoard").querySelector('.pl-tile[data-i="8"]').getBoundingClientRect(), hr = $("#plHaru"); hr.style.left = (gr.right - bb.left - 46) + "px"; hr.style.top = (gr.top - bb.top + 40) + "px";
}
function placeTok() { const t = $("#plTok"); const [x, y] = spot(pos); t.style.left = x + "px"; t.style.top = y + "px"; }
function go(i, quiet) {
  pos = Math.max(0, Math.min(TILES.length - 1, i)); done.add(pos); flipped = false;
  root.querySelectorAll(".pl-tile").forEach(t => { const k = +t.dataset.i; t.setAttribute("aria-current", k === pos); t.classList.toggle("done", done.has(k) && k !== pos); });
  placeTok(); const tk = $("#plTok"); tk.classList.remove("hop"); void tk.offsetWidth; tk.classList.add("hop");
  if (!quiet) OC.sfx(TILES[pos].k === "trap" ? "fail" : TILES[pos].k === "chance" ? "coin" : TILES[pos].k === "goal" ? "win" : "step");
  renderSide();
  if (window.innerWidth <= 960 && !quiet) $("#plSide").scrollIntoView({ behavior: OC.reduce ? "auto" : "smooth", block:"nearest" });
}
function move(d) { go(pos + d); }
function list(arr) { return arr && arr.length ? `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p>기록 없음</p>`; }
function cardHtml() {
  const t = TILES[pos];
  if (t.k === "start") return `<div class="pl-face"><span class="kind">START · 정찰 자료</span><h3>${A && A.goal ? esc(A.goal) : "작전 개시 지점"}</h3>
    ${A ? `${A.diag ? `<blockquote>${esc(A.diag)}</blockquote>` : ""}<div class="row"><b>나의 무기</b><div>${list(A.arms)}</div></div><div class="row"><b>내 약점</b><div>${list(A.mine)}</div></div>` : `<p>정찰 자료(OOC ①)를 넣으면 대상 분석과 나의 무기가 여기에 펼쳐져요.</p>`}
    <p style="margin:0;font-size:12px;color:var(--sub)">다음 칸 ▶ 으로 한 칸씩, 또는 칸을 눌러 바로 이동</p></div>`;
  if (t.k === "goal") return `<div class="pl-face"><span class="kind">GOAL · ${esc(OC.PC())}의 집 앞 처마</span><h3>${B.until ? "기한: " + esc(B.until) : "작전 종료 지점"}</h3>
    <p style="margin:0">여기까지 왔다면 남은 건 주사위뿐. 성공 확률 자체 평가 <b>${B.prob}%</b>.</p><button class="pl-btn red" data-a="roll">🎲 주사위 굴리기</button></div>`;
  if (t.k === "chance") { const ex = B.excuse[t.c] || B.excuse[0]; return `<div class="pl-face chance"><span class="kind">CHANCE · 비상 대책 ${t.c + 1}</span><h3>들켰을 때 둘러댈 말</h3>${ex ? `<blockquote>"${esc(ex.replace(/^["“]|["”]$/g, ""))}"</blockquote>` : "<p>기록 없음</p>"}<p style="margin:0;font-size:12px;color:var(--sub)">이 카드는 주사위가 실패로 나오면 자동으로 쓰여요.</p></div>`; }
  if (t.k === "trap") return `<div class="pl-face trap"><span class="kind">TRAP · 함정 칸</span><h3>절대 하지 말 것</h3>${list(B.ban)}<p style="margin:0;font-size:12px">밟으면 마음이 한 칸 뒤로 물러납니다.</p></div>`;
  const s = B.steps[t.s];
  if (!s) return `<div class="pl-face"><span class="kind">${t.s + 1}단계</span><h3>기록 없음</h3><p>답에서 이 단계를 찾지 못했어요.</p></div>`;
  return `<div class="pl-flip ${flipped ? "flipped" : ""}"><div class="in">
    <div class="pl-face"><span class="kind">${s.n || t.s + 1}단계 · 작전 카드</span><h3>${esc(s.name || "")}</h3>
      ${s.act ? `<div class="row"><b>행동</b><span>${esc(s.act)}</span></div>` : ""}${s.line ? `<blockquote>${esc(s.line)}</blockquote>` : ""}${s.exp ? `<div class="row"><b>예상</b><span>${esc(s.exp)}</span></div>` : ""}
      <button class="flipbtn" data-a="flip">↻ 뒤집어서 실패했을 때 대안 보기</button></div>
    <div class="pl-face back"><span class="kind">${s.n || t.s + 1}단계 · 뒷면</span><h3>실패했다면</h3><blockquote>${esc(s.fail || "대안 없음. 정면 돌파.")}</blockquote><button class="flipbtn" data-a="flip">↻ 앞면으로</button></div>
  </div></div>`;
}
function renderSide() {
  const k = kFor(B.prob);
  $("#plSide").innerHTML = cardHtml() + `
    <div class="pl-dice"><div class="hd"><b>성공 확률 굴려 보기</b><span>자체 평가 ${B.prob}%</span></div>
      <div class="pl-prob"><i style="width:${B.prob}%"></i></div>
      <div class="dz"><span class="pl-die" id="plD1">?</span><span class="pl-die" id="plD2">?</span><span class="msg" id="plDm">두 주사위 합 ${k} 이상이면 작전 성공 (확률 약 ${PROB[k]}%)</span></div>
      ${B.why ? `<q>${esc(B.why)}</q>` : ""}</div>
    <div class="pl-hand">${B.erased ? `<div class="pl-hc" style="--r:-3deg"><small>MEMO · 지운 문장</small><p class="x">${esc(B.erased)}</p></div>` : ""}${B.doodle ? `<div class="pl-hc" style="--r:3deg"><small>MEMO · 여백 낙서</small><p>${esc(B.doodle)}</p></div>` : ""}
      ${A && A.goal ? `<div class="pl-hc redact" style="--r:-1deg;background:#f5f1e8"><small>CLASSIFIED · 진짜 목표 (눌러서 보기)</small><p><span data-a="reveal" role="button" tabindex="0">${esc(A.goal)}</span></p></div>` : ""}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pl-btn lghost" style="flex:1" data-a="rcopy">계획서 글로 복사</button></div>`;
}
async function roll() {
  const d1 = $("#plD1"), d2 = $("#plD2"), m = $("#plDm"); if (!d1) return; const k = kFor(B.prob);
  OC.sfx("dice"); [d1, d2].forEach(d => { d.classList.remove("roll"); void d.offsetWidth; d.classList.add("roll"); });
  for (let i = 0; i < (OC.reduce ? 1 : 8); i++) { d1.textContent = 1 + Math.floor(Math.random() * 6); d2.textContent = 1 + Math.floor(Math.random() * 6); await OC.wait(70); }
  const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); d1.textContent = a; d2.textContent = b; const win = a + b >= k;
  m.textContent = `합 ${a + b} · ${win ? "성공!" : "실패…"} (필요 ${k} 이상)`;
  await OC.wait(400);
  if (win) { for (let i = pos + 1; i < TILES.length; i++) { go(i, true); OC.sfx("step"); await OC.wait(OC.reduce ? 0 : 260); } }
  showEnd(win, a + b, k);
}
function showEnd(win, sum, k) {
  const ex = B.excuse[0]; const box = $("#plEnd");
  box.innerHTML = `<div class="pl-endbox" role="dialog" aria-modal="true" aria-label="작전 결과">
    <span class="big ${win ? "win" : ""}">${win ? "작전 성공" : "들켰다!"}</span>
    <p style="font-size:13px;color:var(--sub)">주사위 합 ${sum} · 필요 ${k} 이상 · 자체 평가 ${B.prob}%</p>
    ${win ? `<p class="scene">비는 계획대로 내렸고, 우산은 하나였다. ${esc(OC.PC() + OC.josa(OC.PC(), "이(가)"))} 우산 아래로 들어온 순간, ${esc(OC.NPC() + OC.josa(OC.NPC(), "은(는)"))} 연습한 대사를 전부 잊어버리고 우산만 조금 더 기울였다.${B.steps[3] && B.steps[3].line ? ` 준비했던 말은 끝내 속으로만 삼켰다. "${esc(B.steps[3].line.replace(/^["“]|["”]$/g, ""))}"` : ""}</p>`
    : `<p class="scene">${esc(B.end || "계획서를 들켰다.")}</p>${ex ? `<p>찬스 카드 발동 · "${esc(ex.replace(/^["“]|["”]$/g, ""))}"</p>` : ""}`}
    ${B.doodle ? `<p style="font-family:'Gowun Dodum',sans-serif;font-size:15px;color:var(--sub)">여백 낙서: ${esc(B.doodle)}</p>` : ""}
    <div class="row"><button class="pl-btn red" data-a="roll2">🎲 다시 굴리기</button><button class="pl-btn ghost" data-a="again">처음 칸부터</button><button class="pl-btn ghost" data-a="endx">닫기</button></div></div>`;
  box.hidden = false; OC.sfx(win ? "win" : "lose");
  box.querySelector('[data-a="roll2"]').onclick = () => { box.hidden = true; roll(); };
  box.querySelector('[data-a="endx"]').focus();
}
function summary() { return [`[유혹 계획서] ${A && A.name ? "작전명: " + A.name : ""}`, A && A.mean, A && A.goal ? "목표: " + A.goal : "", ...B.steps.map(s => `${s.n}단계 ${s.name}: ${s.act} / "${s.line}" / 예상: ${s.exp} / 실패 시: ${s.fail}`), B.excuse.length ? "변명: " + B.excuse.join(" / ") : "", B.ban.length ? "금지: " + B.ban.join(" / ") : "", `성공 확률: ${B.prob}% — ${B.why}`, B.erased ? "지운 문장: " + B.erased : "", B.doodle ? "낙서: " + B.doodle : "", B.end ? "들켰을 때: " + B.end : ""].filter(Boolean).join("\n"); }
/* rain */
function startRain() {
  if (rainOn || OC.reduce) return; const c = $("#plRain"); if (!c) return; rainOn = true; const ctx = c.getContext("2d"); let drops = [];
  const size = () => { c.width = c.clientWidth * (devicePixelRatio > 1 ? 1.5 : 1); c.height = c.clientHeight * (devicePixelRatio > 1 ? 1.5 : 1); const n = Math.round(c.width * c.height / 7000); drops = Array.from({ length: n }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, l: 8 + Math.random() * 16, v: 6 + Math.random() * 7 })); };
  size(); addEventListener("resize", size);
  const tick = () => { if (!rainOn) return; ctx.clearRect(0, 0, c.width, c.height); ctx.strokeStyle = "rgba(223,230,238,.28)"; ctx.lineWidth = 1.2; ctx.beginPath();
    for (const d of drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * .3, d.y + d.l); d.y += d.v; d.x -= d.v * .3; if (d.y > c.height) { d.y = -20; d.x = Math.random() * (c.width + 100); } }
    ctx.stroke(); rainRaf = requestAnimationFrame(tick); };
  rainRaf = requestAnimationFrame(tick);
}
function stopRain() { rainOn = false; cancelAnimationFrame(rainRaf); }
})();
