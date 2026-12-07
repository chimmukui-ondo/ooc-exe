/* ===== 잠금 풀린 휴대폰 (HISTORY.DAT) ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const SAMPLE = `[검색 기록]
1: 일요일 02:13 | 답장 늦게 하는 사람 심리 🌙
2: 일요일 01:47 | 자연스럽게 우산 같이 쓰는 법 🌙
3: 일요일 19:20 | 근처 붕어빵 파는 곳
4: 토요일 15:02 | 목캔디 효과 진짜 있음?
5: 토요일 03:31 | 눈 마주치면 피하는 이유 🌙
6: 토요일 11:08 | 비 오는 날 데이트 코스
7: 금요일 23:55 | 말 없는 사람이랑 친해지는 법
8: 금요일 18:40 | {PC} 좋아하는 음식
9: 금요일 08:12 | 출근길 비 예보
10: 목요일 02:20 | 잠 안 올 때 🌙
11: 목요일 21:03 | 생일 선물 부담 안 되는 거
12: 수요일 14:30 | 회의 중에 졸지 않는 법
13: 수요일 01:16 | 하트 이모티콘 보내면 이상한가 🌙
14: 화요일 20:44 | 붕어빵 팥 vs 슈크림
15: 월요일 07:58 | 우산 두 개 들고 다니는 사람

[자주 찾음]
1: {PC} 좋아하는 음식 | 12회
2: 우산 두 개 들고 다니는 법 | 7회
3: 잠 안 올 때 | 5회

[지운 기록]
1: 고백 문자 예시 짧게
2: {PC} 나 싫어하나

[최근 본 페이지]
1: 비 오는 날 데이트 코스 10선 | 14분
2: 말 없는 사람과 친해지는 법 | 6분
3: 붕어빵 팥 vs 슈크림 투표 결과 | 22분

[자동 완성]
1: 좋아하는 음식
2: 생일 선물 뭐가 좋을까
3: 나 싫어하나

[들킴]
표정: 휴대폰을 낚아채듯 가져가더니 화면을 끄고, 귀가 새빨개진다
변명: "그거 내 거 아니야. 아니, 내 건데 내가 검색한 거 아니라고."
속마음: 지운 기록까지 봤으면 끝이다. 제발 거기까진 안 봤기를.`;

const DAYS = ["월","화","수","목","금","토","일"];
function rec(v) {
  v = String(v || "").trim(); if (!v) return null;
  let [left, ...rest] = v.split(/\s*[|｜]\s*/); let q = rest.join(" | ");
  if (!q) { const m = v.match(/^(\S*요일)?\s*(\d{1,2}:\d{2})?\s*(.*)$/); left = [m[1], m[2]].filter(Boolean).join(" "); q = m[3]; }
  const dm = left.match(/([월화수목금토일])요?일?/), tm = left.match(/(\d{1,2}):(\d{2})/);
  const moon = /🌙/.test(q) || (tm && +tm[1] < 6);
  return { day: dm ? dm[1] : "", time: tm ? tm[1].padStart(2, "0") + ":" + tm[2] : left.replace(/[^\d:]/g, ""), q: q.replace(/🌙/g, "").trim(), moon };
}
const items = s => { if (!s) return []; const ks = Object.keys(s.f).filter(k => /^\d+$/.test(k)); if (ks.length) return ks.sort((a, b) => a - b).map(k => s.f[k]).filter(Boolean); return Object.entries(s.f).map(([k, v]) => /\d$/.test(k) && /^\d{2}/.test(v) ? k + ":" + v : v).filter(Boolean); };
function parse(text) {
  const secs = OC.parse(text);
  const hist = OC.sec(secs, /^검색기록|^최근검색|^검색$/), top = OC.sec(secs, /자주/), del = OC.sec(secs, /지운/), pages = OC.sec(secs, /본페이지|페이지/), ac = OC.sec(secs, /자동/), c = OC.sec(secs, /들킴|반응/);
  const d = {
    hist: items(hist).map(rec).filter(x => x && x.q),
    top: items(top).map(v => { const [q, n] = String(v).split(/\s*[|｜]\s*/); return { q: (q || "").trim(), n: OC.num(n, 0) || +(String(v).match(/(\d+)\s*회/) || [0, 0])[1] }; }).filter(x => x.q),
    del: items(del).map(v => String(v).trim()),
    pages: items(pages).map(v => { const [t, m] = String(v).split(/\s*[|｜]\s*/); return { t: (t || "").trim(), m: (m || "").trim() }; }).filter(x => x.t),
    ac: items(ac).map(v => String(v).replace(/^["“]|["”]$/g, "").trim()),
    face: OC.get(c, "표정"), excuse: OC.get(c, "변명", "대사"), inner: OC.get(c, "속마음")
  };
  d.have = { "검색 기록": d.hist.length > 0, "자주 찾음": d.top.length > 0, "지운 기록": d.del.length > 0, "최근 본 페이지": d.pages.length > 0, "자동 완성": d.ac.length > 0, "들킴": !!(d.face || d.excuse) };
  return d;
}
const GROUPS = ["검색 기록","자주 찾음","지운 기록","최근 본 페이지","자동 완성","들킴"];
function check(t) { const d = parse(t); const ok = GROUPS.filter(g => d.have[g]); if (!ok.length) return { ok:false, msg:"검색 기록을 찾지 못했어요. [검색 기록] 머리말이 있는 답인지 확인해 주세요." };
  const miss = GROUPS.filter(g => !d.have[g]); return miss.length ? { ok:false, partial:true, msg:`${ok.length}/6 인식 · 빠진 칸: ${miss.join(", ")}` } : { ok:true, msg:`검색어 ${d.hist.length}개 · 6/6 인식 완료` }; }

APPS.search = { title:"잠금 풀린 휴대폰", init, enter, leave };
let root, S = { raw:"", demo:false }, D = null, timers = [], tab = "hist", caught = false;
const $ = s => root.querySelector(s);
const part = () => window.OOC_LIST.find(o => o.app === "search").parts[0];
const later = (f, ms) => timers.push(setTimeout(f, ms));
function clear() { timers.forEach(clearTimeout); timers = []; }

function init(el) {
  root = el; S.raw = OC.load("search", {}).raw || "";
  el.innerHTML = `<div class="se">
  <header class="se-top"><button class="se-chip" data-a="home">← OOC.EXE</button><span class="se-file">HISTORY.DAT</span><span class="sp"></span><button class="se-chip" data-a="mute"></button><button class="se-chip" data-a="back" hidden>⏏ 입력 화면</button></header>
  <section class="se-intro" id="seIntro">
    <div class="se-hero">
      <div class="se-down" aria-hidden="true"><div class="se-ph"><i></i></div><span class="glow"></span></div>
      <small class="se-k">검색 기록 열람</small><h1>잠금이 풀린 채로<br>놓여 있던 휴대폰</h1>
      <p>OOC를 보내고 받은 답을 넣으면, 캐릭터의 휴대폰이 켜지고 일주일치 검색 기록이 펼쳐져요. 지운 기록은 문질러야 보여요.</p>
    </div>
    <div class="se-card">
      <p class="se-step"><b>1</b>OOC 복사해서 롤플 채팅에 보내기</p>
      <div class="se-names"><label>휴대폰을 집어 든 사람 <input id="sePc" placeholder="유저" autocomplete="off"></label><label>휴대폰 주인 <input id="seNpc" placeholder="캐릭터" autocomplete="off"></label></div>
      <button class="se-copy" data-a="copy"><span class="ic">⌕</span><span><b>검색 기록 OOC 복사</b><small>복사해서 채팅에 보내 주세요</small></span><em id="seK">대기</em></button>
      <details class="se-lyr"><summary>OOC 내용 읽어 보기</summary><pre id="seLyr"></pre></details>
      <p class="se-step"><b>2</b>받은 답을 붙여 넣기</p>
      <textarea id="seIn" spellcheck="false" placeholder="채팅에서 받은 답을 통째로 붙여 넣어 주세요."></textarea>
      <div class="se-row"><button class="se-btn ghost" id="seClip">클립보드에서 바로 넣기</button><button class="se-btn ghost" data-a="clear">비우기</button></div>
      <div class="se-cnt" id="seCnt" aria-live="polite"></div>
      <div class="se-row end"><button class="se-btn ghost" data-a="demo">예시로 보기</button><button class="se-btn go" data-a="open" id="seGo">휴대폰 집어 들기</button></div>
    </div>
  </section>
  <section class="se-view" id="seView" hidden></section>
  </div>`;
  OC.bindNames($("#sePc"), $("#seNpc"));
  OC.intake($("#seIn"), absorb, $("#seClip"), "search");
  el.addEventListener("click", onClick);
  paintIntro(); paintMute();
}
function enter() { paintIntro(); }
function leave() { clear(); }
function paintMute() { $('[data-a="mute"]').textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; }
function paintIntro() {
  const d = S.raw ? parse(S.raw) : null;
  $("#seCnt").innerHTML = GROUPS.map(g => `<span class="${d && d.have[g] ? "on" : ""}">${g}</span>`).join("");
  $("#seK").textContent = d ? "✓ 받음" : "대기"; $("#seK").classList.toggle("on", !!d);
  $("#seGo").disabled = !d;
  $("#seLyr").textContent = OC.fill(part().b);
}
function persist() { if (!S.demo) OC.save("search", { raw: S.raw }); }
function absorb(text) {
  const r = check(text);
  if (!r.ok && !r.partial) { OC.toast("검색 기록 형식을 못 알아봤어요. [검색 기록] 머리말이 있는지 봐 주세요", "search"); OC.sfx("fail"); return false; }
  S.raw = text; S.demo = false; persist(); OC.sfx("coin"); paintIntro(); OC.toast(r.msg, "search"); return true;
}
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return; const a = b.dataset.a;
  if (a === "home") OC.home();
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("blip"); }
  else if (a === "copy") { const ok = await OC.copy(OC.fill(part().b)); OC.sfx("select"); OC.toast(ok ? "OOC를 복사했어요. 채팅에 보내 주세요" : "복사가 막혔어요. 'OOC 내용 읽어 보기'에서 길게 눌러 복사하세요", "search"); }
  else if (a === "clear") { S.raw = ""; persist(); paintIntro(); }
  else if (a === "open") { if (S.raw) { S.demo = false; open(S.raw); } }
  else if (a === "demo") { S.demo = true; open(OC.fill(SAMPLE)); OC.toast("예시 휴대폰을 보는 중이에요", "search"); }
  else if (a === "back") toIntro();
  else if (a === "tab") { tab = b.dataset.t; paintList(); OC.sfx("blip"); }
  else if (a === "rub") { rubTick(b, 4); }
  else if (a === "putdown") doCaught();
  else if (a === "toast") { b.classList.toggle("open"); OC.sfx("blip"); }
  else if (a === "again") open(S.demo ? OC.fill(SAMPLE) : S.raw);
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "검색 기록을 글로 복사했어요" : "복사가 막혔어요", "search"); }
}
function toIntro() { clear(); $("#seView").hidden = true; $("#seIntro").hidden = false; $('[data-a="back"]').hidden = true; paintIntro(); root.scrollTop = 0; }

function open(raw) {
  clear(); D = parse(raw); tab = "hist"; caught = false;
  const d = D, npc = OC.NPC(), pc = OC.PC();
  const nights = d.hist.filter(x => x.moon).length;
  const max = Math.max(1, ...d.top.map(x => x.n));
  const clock = (d.hist[0] && d.hist[0].time) || "2:14";
  const v = $("#seView");
  v.innerHTML = `<div class="se-stage">
    <section class="se-side">
      <small class="se-k">${esc(npc)}의 휴대폰</small>
      <h2>잠금이 풀린 채로<br>놓여 있던 휴대폰</h2>
      <div class="se-how">
        <div><b>1</b>검색창에 ${esc(pc)}${OC.josa(pc, "을(를)")} 넣으면 자동 완성이 떠요</div>
        <div><b>2</b>탭을 바꿔 최근 본 페이지, 자주 찾은 검색어도 볼 수 있어요</div>
        <div><b>3</b>흐린 줄은 손가락(마우스)으로 문지르거나 여러 번 누르면 보여요</div>
        <div><b>4</b>끝까지 내리거나 휴대폰을 내려놓으면…</div>
      </div>
      <button class="se-btn go wide se-put" data-a="putdown">휴대폰 내려놓기</button>
    </section>
    <div class="se-phone"><div class="se-scr" id="seScr">
      <div class="notch"></div>
      <div class="sbar"><span>${esc(clock.replace(/^0/, ""))}</span><span>▂▄▆ ${30 + (d.hist.length * 3) % 60}%</span></div>
      <div class="app"><span class="logo">찾<span>아</span>봄</span><span class="cnt">기록 ${d.hist.length + d.del.length}</span></div>
      <div class="sbox"><span class="mg">⌕</span><span id="seType"></span><span class="caret"></span></div>
      <div class="ac" id="seAc" hidden></div>
      <div class="tabs"><button data-a="tab" data-t="hist" class="on">최근 검색</button><button data-a="tab" data-t="pages">최근 본 페이지</button><button data-a="tab" data-t="top">자주 찾음</button></div>
      <div class="se-list" id="seList"></div>
      <div class="se-noti" id="seNoti" hidden></div>
    </div></div>
    <section class="se-side right">
      <div class="se-pan"><h4>자주 찾은 검색어 TOP 3</h4><div class="se-top3">${d.top.slice(0, 3).map((x, i) => `<div><b>${i + 1}</b><span>${esc(x.q)}<i style="--w:${Math.round(x.n / max * 100)}%"></i></span><em>${x.n ? x.n + "회" : ""}</em></div>`).join("") || `<p class="se-empty">기록 없음</p>`}</div></div>
      <div class="se-pan"><h4>최근 본 페이지</h4><div class="se-pages">${d.pages.map(x => `<div>${esc(x.t)}<span>${esc(x.m)}</span></div>`).join("") || `<p class="se-empty">기록 없음</p>`}</div></div>
      <div class="se-pan"><h4>열람 정산</h4><div class="se-stamp"><div><b>${d.hist.length}</b><span>검색어</span></div><div><b>${nights}</b><span>🌙 새벽</span></div><div><b id="seRev">0/${d.del.length}</b><span>지운 기록</span></div></div></div>
      <div class="se-row"><button class="se-btn go se-put se-put2" data-a="putdown">휴대폰 내려놓기</button><button class="se-btn ghost" data-a="again">처음부터</button><button class="se-btn ghost" data-a="rcopy">글로 복사</button></div>
    </section>
  </div>`;
  $("#seIntro").hidden = true; v.hidden = false; $('[data-a="back"]').hidden = false; root.scrollTop = 0;
  paintList(); OC.sfx("start");
  // type the PC name into the search box, then show autocomplete
  const t = $("#seType"); let i = 0; const name = pc;
  const typeNext = () => { if (i <= name.length) { t.textContent = name.slice(0, i++); OC.sfx("blip"); later(typeNext, 140); } else showAc(); };
  later(typeNext, OC.reduce ? 0 : 700);
  const list = $("#seList");
  list.addEventListener("scroll", () => { if (list.scrollTop + list.clientHeight >= list.scrollHeight - 4 && tab === "hist") later(doCaught, 900); }, { passive: true });
  list.addEventListener("pointermove", e => { const r = e.target.closest(".it.del"); if (r && e.buttons !== undefined) rubTick(r, 1); });
}
function showAc() {
  const d = D, pc = OC.PC(), ac = $("#seAc"); if (!ac) return;
  ac.innerHTML = d.ac.slice(0, 3).map(s => { const rest = s.startsWith(pc) ? s.slice(pc.length).trim() : s; return `<div><span class="mg">⌕</span><b>${esc(pc)}</b> ${esc(rest)}</div>`; }).join("");
  ac.hidden = !d.ac.length; if (d.ac.length) OC.sfx("select");
}
function paintList() {
  const d = D, L = $("#seList"); if (!L) return;
  root.querySelectorAll('.se-scr .tabs button').forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  if (tab === "pages") { L.innerHTML = d.pages.map(x => `<div class="pg"><span class="fav">◱</span><span class="q">${esc(x.t)}</span><span class="tm">${esc(x.m)}</span></div>`).join("") || `<p class="se-empty">기록 없음</p>`; return; }
  if (tab === "top") { L.innerHTML = d.top.map((x, i) => `<div class="pg"><span class="rk">${i + 1}</span><span class="q">${esc(x.q)}</span><span class="tm">${x.n ? x.n + "회" : ""}</span></div>`).join("") || `<p class="se-empty">기록 없음</p>`; return; }
  // history with deleted rows slipped in
  const rows = d.hist.map(x => ({ ...x })); const slots = [2, 5, 9, 12];
  d.del.forEach((q, i) => { const at = Math.min(rows.length, slots[i] ?? rows.length); const ref = rows[Math.max(0, at - 1)] || {}; rows.splice(at, 0, { del: true, q, day: ref.day || "", time: ref.time || "", moon: false, di: i }); });
  let html = "", lastDay = null;
  rows.forEach(x => {
    if (x.day !== lastDay) { html += `<p class="day">${x.day ? esc(x.day) + "요일" : "날짜 모름"}</p>`; lastDay = x.day; }
    html += x.del ? `<button class="it del ${D.rev && D.rev[x.di] ? "rev" : ""}" data-a="rub" data-i="${x.di}" aria-label="지운 기록, 눌러서 보기"><span class="tm">${esc(x.time)}</span><span class="q">${esc(x.q)}</span><span class="tag">${D.rev && D.rev[x.di] ? "삭제됨" : "삭제됨 · 문질러 보기"}</span></button>`
      : `<div class="it ${x.moon ? "night" : ""}"><span class="tm">${esc(x.time)}</span><span class="q">${esc(x.q)}</span><span class="mn">${x.moon ? "🌙" : ""}</span></div>`;
  });
  html += `<p class="end">— 일주일 전 기록까지 다 봤다 —</p>`;
  L.innerHTML = html;
}
function rubTick(el, n) {
  if (!el || el.classList.contains("rev")) return;
  el._rub = (el._rub || 0) + n; el.style.setProperty("--blur", Math.max(0, 3.4 - el._rub * .28) + "px");
  if (el._rub % 3 === 0) OC.sfx("rub");
  if (el._rub >= 12) {
    el.classList.add("rev"); const i = +el.dataset.i; D.rev = D.rev || {}; D.rev[i] = true; el.querySelector(".tag").textContent = "삭제됨"; OC.sfx("star");
    const got = Object.keys(D.rev).length; const r = $("#seRev"); if (r) r.textContent = `${got}/${D.del.length}`;
  }
}
function doCaught() {
  if (caught) return; caught = true; const d = D, npc = OC.NPC(); const n = $("#seNoti"); if (!n) return;
  n.innerHTML = `<button class="se-toast" data-a="toast" aria-label="알림 펼치기"><span class="av">${mochi({ who:"npc", mood:"shy", blush:1, sweat:true })}</span><span class="tx"><b>${esc(npc)}<small>방금</small></b><span class="ex">${esc(d.excuse || "…")}</span><span class="more"><i>${esc(d.face)}</i>${d.inner ? `<em>속마음 · ${esc(d.inner)}</em>` : ""}</span></span></button>`;
  n.hidden = false; OC.sfx("fail");
  const scr = $("#seScr"); scr.classList.add("caught");
  root.querySelectorAll(".se-put").forEach(p => { p.textContent = "들켰다!"; p.disabled = true; });
}
function summary() {
  const d = D; if (!d) return "";
  return [`[${OC.NPC()}의 검색 기록]`, ...d.hist.map(x => `${x.day ? x.day + "요일 " : ""}${x.time} | ${x.q}${x.moon ? " 🌙" : ""}`),
    d.del.length ? "지운 기록: " + d.del.join(", ") : "", d.top.length ? "자주 찾음: " + d.top.map(x => `${x.q}(${x.n}회)`).join(", ") : "",
    d.excuse ? "들켰을 때: " + d.excuse : ""].filter(Boolean).join("\n");
}
})();
