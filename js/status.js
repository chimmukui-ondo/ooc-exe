/* ===== 상태창 열람 (STATUS.SYS) ===== */
(function(){
const APPS = window.APPS = window.APPS || {};
const esc = OC.esc;
const SAMPLE = `[기본]
이름: 하루
나이: 28
위치: 퇴근길 편의점 앞
레벨: 27
상태: 동요
옷: 회색 니트 / 검정 코트 / 젖은 운동화
소지품: 집 열쇠 / 목캔디

[수치]
체력: 62
체력이유: 야근 3일째. 커피로 버티는 중
기분: 71
기분단어: 들뜸
기분이유: 방금 받은 메시지 하나 때문에
호감도: 78
호감이유: {PC}이(가) 우산을 씌워 준 날
경계심: 34
경계이유: 사흘째 조금씩 낮아지는 중
인내심: 41
누출도: 38

[상태이상1]
이름: 잠 부족
효과: 판단력 -20%, 말이 짧아짐
지속: 02:40

[상태이상2]
이름: 질투 중독 (약)
효과: 누가 {PC}의 이름을 부르면 귀가 먼저 반응
지속: ???

[스킬1]
이름: 포커페이스
효과: 표정 변화를 숨긴다. 단, 귀는 숨기지 못한다
대기: 3턴

[스킬2]
이름: 우연인 척
효과: 계획한 만남을 우연으로 위장한다
대기: 1일

[스킬3]
이름: 낮은 목소리
효과: {PC} 앞에서는 말끝이 저절로 부드러워진다
대기: 패시브

[퀘스트]
메인: 먼저 연락하기
메인진행: 40
서브: 목캔디 건네기
서브진행: 90

[들킴]
표정: 귀 끝부터 빨개지며 화면을 손바닥으로 가린다
대사: "…그거 지금 보고 있는 거 아니지? 당장 꺼."`;

const pick = (s, map, d) => { s = String(s || ""); for (const [re, ic] of map) if (re.test(s)) return ic; return d; };
const EFF = [[/잠|졸|수면/,"💤"],[/질투/,"🫧"],[/감기|열|아픔|두통/,"🤒"],[/배고|허기/,"🍙"],[/술|취/,"🍶"],[/긴장|불안|초조/,"⚡"],[/설렘|두근|심장/,"💓"],[/피곤|피로|지침/,"🥱"],[/분노|화|짜증/,"🔥"],[/슬픔|우울|울/,"🌧"],[/부끄|수치|민망/,"🫣"],[/추위|추움|냉/,"🧊"]];
const SKL = [[/얼굴|표정|포커|무표정/,"🧊"],[/우연|위장|척/,"🎲"],[/목소리|말/,"🎙"],[/눈|시선|관찰/,"👁"],[/손|쓰다듬/,"✋"],[/요리|음식/,"🍳"],[/검|칼|베기/,"🗡"],[/마법|주문/,"✨"],[/우산|비/,"☂"],[/밤|달|새벽/,"🌙"],[/웃/,"😊"],[/방어|막/,"🛡"]];
const INV = [[/열쇠|키/,"🔑"],[/캔디|사탕|젤리/,"🍬"],[/휴대폰|폰|핸드폰/,"📱"],[/지갑/,"👛"],[/담배/,"🚬"],[/라이터/,"🔥"],[/책|수첩|노트/,"📖"],[/펜|연필/,"🖊"],[/우산/,"☂"],[/이어폰|헤드폰/,"🎧"],[/반지/,"💍"],[/손수건|목도리/,"🧣"],[/커피|음료|캔/,"🥤"],[/편지|쪽지/,"✉"],[/사진/,"📷"],[/약/,"💊"],[/칼|검|단검/,"🗡"],[/동전|돈/,"🪙"],[/꽃/,"🌷"]];

function parse(text) {
  const secs = OC.parse(text);
  const b = OC.sec(secs, /^기본/), n = OC.sec(secs, /^수치/), q = OC.sec(secs, /^퀘스트/), c = OC.sec(secs, /들킴|반응/);
  const effs = OC.secs(secs, /^상태이상/).map(s => ({ name: OC.get(s, "이름"), eff: OC.get(s, "효과"), time: OC.get(s, "지속", "시간") })).filter(x => x.name);
  const skills = OC.secs(secs, /^스킬/).map(s => ({ name: OC.get(s, "이름"), eff: OC.get(s, "효과"), cd: OC.get(s, "대기", "재사용") })).filter(x => x.name);
  const num = (s, k) => { const v = OC.get(s, k); return v === "" ? -1 : OC.num(v, -1); };
  const d = {
    name: OC.get(b, "이름"), age: OC.get(b, "나이"), loc: OC.get(b, "위치"), lv: OC.get(b, "레벨"), state: OC.get(b, "상태"),
    outfit: OC.list(OC.get(b, "옷")), items: OC.list(OC.get(b, "소지품")),
    hp: num(n, "체력"), hpWhy: OC.get(n, "체력이유"), mood: num(n, "기분"), moodWord: OC.get(n, "기분단어"), moodWhy: OC.get(n, "기분이유"),
    love: num(n, "호감도"), loveWhy: OC.get(n, "호감이유", "호감도이유"), guard: num(n, "경계심"), guardWhy: OC.get(n, "경계이유", "경계심이유"),
    pat: num(n, "인내심"), leak: num(n, "누출도"),
    effs, skills, main: OC.get(q, "메인"), mainP: num(q, "메인진행"), sub: OC.get(q, "서브"), subP: num(q, "서브진행"),
    face: OC.get(c, "표정"), line: OC.get(c, "대사")
  };
  d.have = { 기본: !!b, 수치: !!n, 상태이상: effs.length > 0, 스킬: skills.length > 0, 퀘스트: !!q, 들킴: !!c };
  return d;
}
const GROUPS = ["기본","수치","상태이상","스킬","퀘스트","들킴"];
function check(text) {
  const d = parse(text); const ok = GROUPS.filter(g => d.have[g]);
  if (!ok.length) return { ok:false, msg:"상태창 칸을 찾지 못했어요. [기본] [수치] 같은 머리말이 있는 답인지 확인해 주세요." };
  const miss = GROUPS.filter(g => !d.have[g]);
  return miss.length ? { ok:false, partial:true, msg:`${ok.length}/6 인식 · 빠진 칸: ${miss.join(", ")}` } : { ok:true, msg:"상태창 6/6 인식 완료" };
}

APPS.status = { title:"상태창 열람", init, enter, leave };
let root, S = { raw:"", demo:false }, D = null, timers = [];
const $ = s => root.querySelector(s);
const part = () => window.OOC_LIST.find(o => o.app === "status").parts[0];

function init(el) {
  root = el; S.raw = OC.load("status", {}).raw || "";
  el.innerHTML = `<div class="st">
  <header class="st-top"><button class="st-chip" data-a="home">← OOC.EXE</button><span class="st-file">STATUS.SYS</span><span class="sp"></span><span class="st-live" id="stLive" hidden>열람 중 · 직전 장면 기준</span><button class="st-chip" data-a="mute"></button><button class="st-chip" data-a="back" hidden>⏏ 입력 화면</button></header>
  <section class="st-intro" id="stIntro">
    <div class="st-hero">
      <div class="st-hero-sprite" id="stHeroSp"></div>
      <div><small class="st-k">SYSTEM · 열람 권한 요청</small><h1>머리 위에 뜬<br>상태창을 몰래 열어 본다</h1>
      <p>OOC를 보내고 받은 답을 넣으면, 지금 이 순간 캐릭터의 체력·호감도·상태 이상·스킬이 게임 창처럼 열려요.</p></div>
    </div>
    <div class="st-win st-form">
      <h3>STEP 1 · 권한 요청 <small>OOC 복사</small></h3>
      <div class="st-body">
        <div class="st-names"><label>열어 보는 사람 <input id="stPc" placeholder="유저" autocomplete="off"></label><label>상태창 주인 <input id="stNpc" placeholder="캐릭터" autocomplete="off"></label></div>
        <button class="st-req" data-a="copy"><span class="ic">⌘</span><span><b>상태창 열람 OOC 복사</b><small>복사해서 롤플 채팅에 보내 주세요</small></span><em id="stK">대기</em></button>
        <details class="st-lyr"><summary>OOC 내용 읽어 보기</summary><pre id="stLyr"></pre></details>
      </div>
      <h3>STEP 2 · 응답 수신 <small>받은 답 붙여 넣기</small></h3>
      <div class="st-body">
        <textarea id="stIn" spellcheck="false" placeholder="채팅에서 받은 답을 통째로 붙여 넣으면 칸이 하나씩 켜져요."></textarea>
        <div class="st-row"><button class="st-btn ghost" id="stClip">클립보드에서 바로 넣기</button><button class="st-btn ghost" data-a="clear">비우기</button></div>
        <div class="st-cnt" id="stCnt" aria-live="polite"></div>
        <div class="st-row end"><button class="st-btn ghost" data-a="demo">예시로 보기</button><button class="st-btn go" data-a="open" id="stGo">▶ 상태창 열기</button></div>
      </div>
    </div>
  </section>
  <section class="st-view" id="stView" hidden></section>
  </div>`;
  OC.bindNames($("#stPc"), $("#stNpc"));
  OC.intake($("#stIn"), absorb, $("#stClip"), "status");
  el.addEventListener("click", onClick);
  paintIntro(); paintMute();
}
function enter() { paintIntro(); }
function leave() { clear(); }
function clear() { timers.forEach(clearTimeout); timers = []; }
const later = (f, ms) => timers.push(setTimeout(f, ms));
function paintMute() { $('[data-a="mute"]').textContent = OC.muted ? "♪ 소리 꺼짐" : "♪ 소리 켜짐"; }
function paintIntro() {
  $("#stHeroSp").innerHTML = mochi({ who:"npc", mood:"normal", blush:.3 });
  const d = S.raw ? parse(S.raw) : null;
  $("#stCnt").innerHTML = GROUPS.map(g => `<span class="${d && d.have[g] ? "on" : ""}">${g}</span>`).join("");
  $("#stK").textContent = d ? "✓ 수신됨" : "대기"; $("#stK").classList.toggle("on", !!d);
  $("#stGo").disabled = !d;
  $("#stLyr").textContent = OC.fill(part().b);
}
function persist() { if (!S.demo) OC.save("status", { raw: S.raw }); }
function absorb(text) {
  const r = check(text);
  if (!r.ok && !r.partial) { OC.toast("상태창 형식을 못 알아봤어요. [기본] [수치] 머리말이 있는지 봐 주세요", "status"); OC.sfx("fail"); return false; }
  S.raw = text; S.demo = false; persist(); OC.sfx("coin"); paintIntro(); OC.toast(r.msg, "status");
  return true;
}
async function onClick(e) {
  const b = e.target.closest("[data-a]"); if (!b || !root.contains(b)) return; const a = b.dataset.a;
  if (a === "home") OC.home();
  else if (a === "mute") { OC.setMuted(!OC.muted); paintMute(); OC.sfx("blip"); }
  else if (a === "copy") { const ok = await OC.copy(OC.fill(part().b)); OC.sfx("select"); OC.toast(ok ? "OOC를 복사했어요. 채팅에 보내 주세요" : "복사가 막혔어요. 'OOC 내용 읽어 보기'에서 길게 눌러 복사하세요", "status"); }
  else if (a === "clear") { S.raw = ""; persist(); paintIntro(); }
  else if (a === "open") { if (S.raw) { S.demo = false; open(S.raw); } }
  else if (a === "demo") { S.demo = true; open(OC.fill(SAMPLE)); OC.toast("예시 상태창을 보는 중이에요", "status"); }
  else if (a === "back") toIntro();
  else if (a === "flip") { b.classList.toggle("flip"); OC.sfx("flip"); }
  else if (a === "caught") showCaught(true);
  else if (a === "reopen") open(S.demo ? OC.fill(SAMPLE) : S.raw);
  else if (a === "rcopy") { const ok = await OC.copy(summary()); OC.toast(ok ? "상태창을 글로 복사했어요" : "복사가 막혔어요", "status"); }
}
function toIntro() { clear(); $("#stView").hidden = true; $("#stIntro").hidden = false; $('[data-a="back"]').hidden = true; $("#stLive").hidden = true; paintIntro(); root.scrollTop = 0; }

const bar = (v, cls) => `<div class="st-track ${cls || ""}"><i style="--w:${Math.max(0, v)}%"></i></div>`;
const val = v => v < 0 ? "?" : v;
function ring(v, col) { return `<div class="st-ring" style="--v:${Math.max(0, v)};--c:${col}"><b><span data-count="${Math.max(0, v)}">0</span><small>/100</small></b></div>`; }
function open(raw) {
  clear(); D = parse(raw); const d = D;
  const name = d.name || OC.NPC(), pc = OC.PC();
  const cells = Math.round(Math.max(0, d.pat) / 20);
  const items = d.items.slice(0, 4); while (items.length < 4) items.push("");
  const moodBlush = d.leak >= 0 ? d.leak / 100 : .3;
  const effs = d.effs.length ? d.effs : [{ name:"이상 없음", eff:"지금은 아무 상태 이상도 없다", time:"" }];
  const sk = d.skills;
  const log = [
    `상태창 열람 권한 확인 … <b>OK</b>`,
    `대상: ${esc(name)} · 직전 장면 동기화 완료`,
    d.love >= 0 ? `<u>호감도</u> ${d.love} · ${esc(d.loveWhy || "최근 변동 없음")}` : "",
    d.guard >= 0 ? `<u>경계심</u> ${d.guard} · ${esc(d.guardWhy || "기록 없음")}` : "",
    d.leak >= 30 ? `경고: 감정 누출도 ${d.leak}%. 숨기는 감정이 새고 있습니다` : d.leak >= 0 ? `감정 누출도 ${d.leak}% · 아직은 안정` : "",
  ].filter(Boolean);
  const v = $("#stView");
  v.innerHTML = `<div class="st-grid">
    <section class="st-win st-boot" style="--d:0">
      <div class="st-portrait"><span class="lv">LV.${esc(String(d.lv || "?").replace(/[^\d?]/g, "") || "?")}</span>${d.state ? `<span class="cls">상태: ${esc(d.state)}</span>` : ""}<div class="sp bob">${mochi({ who:"npc", mood: d.mood >= 60 ? "normal" : "calm", blush: moodBlush })}</div></div>
      <div class="st-body">
        <div class="st-name">${esc(name)}</div><div class="st-meta">${[d.age && (/\d$/.test(d.age) ? d.age + "세" : d.age), d.loc].filter(Boolean).map(esc).join(" · ")}</div>
        ${d.outfit.length ? `<div class="st-rowi"><b>착용 중</b>${d.outfit.map(esc).join(" · ")}</div>` : ""}
        <div class="st-rowi"><b>소지품</b></div>
        <div class="st-inv">${items.map(x => x ? `<div class="slot" title="${esc(x)}">${pick(x, INV, "📦")}<span>${esc(x)}</span></div>` : `<div class="slot empty"></div>`).join("")}</div>
      </div>
    </section>
    <section class="st-win st-boot" style="--d:1">
      <h3>STATUS <small>${esc(name)} · ${esc(pc)} 기준</small></h3>
      <div class="st-body">
        <div class="st-bars">
          <div class="st-bar"><div class="lab"><b>체력 HP</b><span class="v">${val(d.hp)} / 100</span></div>${bar(d.hp, "hp")}<div class="why">${esc(d.hpWhy)}</div></div>
          <div class="st-bar"><div class="lab"><b>기분 MOOD</b><span class="v">${val(d.mood)} / 100 ${d.moodWord ? `<em>${esc(d.moodWord)}</em>` : ""}</span></div>${bar(d.mood, "md")}<div class="why">${esc(d.moodWhy)}</div></div>
        </div>
        <div class="st-gauges">
          <div class="g">${ring(d.love, "#ec7f98")}<h4>♥ 호감도</h4><p>${esc(d.loveWhy)}</p></div>
          <div class="g">${ring(d.guard, "#8aa3b9")}<h4>🛡 경계심</h4><p>${esc(d.guardWhy)}</p></div>
          <div class="g"><div class="st-batt">${[0,1,2,3,4].map(i => `<i class="${i < cells ? "" : "off"}" style="--i:${i}"></i>`).join("")}</div><h4>인내심 잔량</h4><p class="num pat">${val(d.pat)}%</p></div>
          <div class="g"><div class="st-flask"><i style="--h:${Math.max(0, d.leak)}%"></i>${d.leak >= 30 ? '<b class="drip"></b>' : ""}</div><h4>감정 누출도</h4><p class="leakp"><span class="num leak">${val(d.leak)}%</span>${d.leak >= 30 ? " 새는 중" : ""}</p></div>
        </div>
        <div class="st-log" id="stLog"><div class="lh"><span>SYSTEM LOG</span><span>▮</span></div></div>
      </div>
    </section>
    <div class="st-col">
      <section class="st-win st-boot" style="--d:2"><h3>상태 이상 <small>${d.effs.length}</small></h3><div class="st-body tight">
        ${effs.map((x, i) => `<div class="st-eff"><div class="st-ico ${i % 2 ? "b" : ""}">${pick(x.name + x.eff, EFF, i % 2 ? "🫧" : "⚠")}</div><div><h5>${esc(x.name)}</h5><p>${esc(x.eff)}</p></div>${x.time ? `<span class="t">⏱ ${esc(x.time)}</span>` : ""}</div>`).join("")}
      </div></section>
      <section class="st-win st-boot" style="--d:3"><h3>스킬 <small>눌러서 효과 보기</small></h3><div class="st-body st-skills">
        ${sk.length ? sk.map((x, i) => { const gold = i === sk.length - 1 && sk.length >= 3; return `<button class="st-sk ${gold ? "gold" : ""}" data-a="flip" aria-label="${esc(x.name)} 효과 보기"><span class="front"><span class="k">${pick(x.name + x.eff, SKL, ["✦","✧","🌙"][i % 3])}</span><span class="tx"><b>${esc(x.name)}${gold ? `<em>${esc(pc)} 앞 한정</em>` : ""}</b><small>${esc(x.cd ? (/패시브/.test(x.cd) ? "패시브" : "재사용 " + x.cd) : "")}</small></span><span class="cd">↻</span></span><span class="back">${esc(x.eff || "효과 기록 없음")}</span></button>`; }).join("") : `<p class="st-empty">스킬 기록이 없어요</p>`}
      </div></section>
      <section class="st-win st-boot" style="--d:4"><h3>퀘스트</h3><div class="st-body">
        ${d.main ? `<div class="st-q"><div class="lab"><span><em>MAIN</em>${esc(d.main)}</span><span class="num">${val(d.mainP)}%</span></div>${bar(d.mainP)}</div>` : ""}
        ${d.sub ? `<div class="st-q"><div class="lab"><span><em class="s">SUB</em>${esc(d.sub)}</span><span class="num">${val(d.subP)}%</span></div>${bar(d.subP)}</div>` : ""}
        ${!d.main && !d.sub ? `<p class="st-empty">진행 중인 퀘스트 없음</p>` : ""}
      </div></section>
    </div>
  </div>
  <div class="st-caught" id="stCaught" hidden><span class="alert">! CAUGHT</span><div class="cg-sp">${mochi({ who:"npc", mood:"shy", blush:1, sweat:true })}</div><p>${esc((d.line || "…").replace(/^["“]|["”]$/g, "").replace(/^/, "“").replace(/$/, "”"))}<span>${esc(d.face)}</span></p></div>
  <div class="st-end"><button class="st-btn ghost" data-a="caught" id="stCaughtBtn">들켰을 때 보기</button><button class="st-btn ghost" data-a="reopen">다시 열기</button><button class="st-btn ghost" data-a="rcopy">글로 복사</button><button class="st-btn go" data-a="back">입력 화면</button></div>
  <p class="st-note">스킬 카드를 누르면 효과가 보여요 · 수치는 OOC 답을 그대로 옮긴 거예요</p>`;
  $("#stIntro").hidden = true; v.hidden = false; $('[data-a="back"]').hidden = false; $("#stLive").hidden = false; root.scrollTop = 0;
  OC.sfx("start");
  // boot sequence
  const wins = [...v.querySelectorAll(".st-boot")];
  wins.forEach((w, i) => later(() => { w.classList.add("on"); OC.sfx("blip"); }, OC.reduce ? 0 : 160 + i * 260));
  later(() => { v.classList.add("fill"); countUp(); }, OC.reduce ? 0 : 900);
  const L = $("#stLog");
  log.forEach((t, i) => later(() => { const p = document.createElement("p"); p.innerHTML = `<i>&gt;</i> ${t}`; L.appendChild(p); }, OC.reduce ? 0 : 1100 + i * 420));
  later(() => { const p = document.createElement("p"); p.className = "dim"; p.id = "stLast"; p.innerHTML = `<i>&gt;</i> 대상이 열람을 눈치챌 확률 … 계산 중<span class="st-cur"></span>`; L.appendChild(p); }, OC.reduce ? 0 : 1100 + log.length * 420);
  later(() => showCaught(false), OC.reduce ? 0 : 1100 + log.length * 420 + 2600);
}
function countUp() {
  root.querySelectorAll("[data-count]").forEach(el => { const to = +el.dataset.count; if (OC.reduce) { el.textContent = to; return; } const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
}
function showCaught(scroll) {
  const c = $("#stCaught"); if (!c) return; const was = !c.hidden; c.hidden = false;
  const last = $("#stLast"); if (last) { last.className = ""; last.innerHTML = `<i>&gt;</i> 대상이 열람을 눈치챌 확률 … <b>100%</b>`; }
  if (!was) { OC.sfx("fail"); c.classList.remove("in"); void c.offsetWidth; c.classList.add("in"); }
  $("#stCaughtBtn").hidden = true;
  if (scroll) c.scrollIntoView({ behavior: OC.reduce ? "auto" : "smooth", block: "center" });
}
function summary() {
  const d = D; if (!d) return "";
  return [`[상태창] ${d.name || OC.NPC()} · LV.${d.lv || "?"}${d.state ? " · " + d.state : ""}`,
    `체력 ${val(d.hp)} · 기분 ${val(d.mood)}${d.moodWord ? "(" + d.moodWord + ")" : ""} · 호감도 ${val(d.love)} · 경계심 ${val(d.guard)} · 인내심 ${val(d.pat)}% · 누출도 ${val(d.leak)}%`,
    d.effs.length ? "상태 이상: " + d.effs.map(x => x.name).join(", ") : "",
    d.skills.length ? "스킬: " + d.skills.map(x => x.name).join(", ") : "",
    d.main ? `메인 퀘스트: ${d.main} ${val(d.mainP)}%` : "",
    d.line ? "들켰을 때: " + d.line : ""].filter(Boolean).join("\n");
}
})();
