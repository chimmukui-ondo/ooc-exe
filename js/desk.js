/* OOC.EXE desk (file list + CRT viewer) */
(function(){
const D = window.OOC_LIST;
const $ = id => document.getElementById(id);
const esc = OC.esc;
let cur = OC.load("cur", 0); if (!D[cur]) cur = 0;
let part = 0, typer = 0;
const APPN = { aegyo: "애교 파이터", dream: "꿈 별자리", plan: "우산 작전 보드게임", status: "상태창 열람", search: "잠금 풀린 휴대폰", balance: "밸런스 퀴즈쇼" };
OC.bindNames($("pc"), $("npc"));
const marked = b => esc(OC.fillWith(b, (n, j) => "\u0001" + n + "\u0002" + j)).replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
const icn = o => o.app ? `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="2" width="14" height="12" fill="#2f2d2a"/><rect x="2" y="3" width="12" height="10" fill="#f3f1ec"/><rect x="2" y="3" width="12" height="2" fill="${o.c}"/><path d="M6 7h1v1h1V7h1v1h1v2H9v1H8v1H7v-1H6v-1H5V8h1z" fill="${o.c}"/></svg>`
  : o.f.endsWith(".exe") || o.f.endsWith(".sys") ? '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="2" width="14" height="12" fill="#2f2d2a"/><rect x="2" y="3" width="12" height="10" fill="#f3f1ec"/><rect x="2" y="3" width="12" height="2" fill="#545b6b"/><rect x="4" y="7" width="8" height="4" fill="#161a17"/></svg>'
  : '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 1h7v1h1v1h1v1h1v11H3z" fill="#2f2d2a"/><path d="M4 2h6v3h3v9H4z" fill="#f3f1ec"/><rect x="5" y="7" width="6" height="1" fill="#545b6b"/><rect x="5" y="9" width="6" height="1" fill="#545b6b"/><rect x="5" y="11" width="4" height="1" fill="#545b6b"/></svg>';
$("cnt").textContent = `개체 ${D.length}개`;
$("list").innerHTML = D.map((o, i) => `<li><button data-i="${i}">${icn(o)}<span class="k">${esc(o.t)}${o.app ? '<em class="appb">▶</em>' : o.tags.includes("NEW") ? '<em class="newb">N</em>' : ""}</span><span class="f">${esc(o.f.toUpperCase())}</span></button></li>`).join("");
$("slist").innerHTML = `<li class="shead">전용 화면</li>` + D.filter(o => o.app).map(o => `<li><button data-app="${o.app}">▶ ${esc(APPN[o.app])}</button></li>`).join("") + `<li><hr></li>` +
  D.map((o, i) => `<li><button data-i="${i}">${String(i + 1).padStart(2, "0")}  ${esc(o.t)}</button></li>`).join("") + `<li><hr></li><li><button data-act="help">readme.txt</button></li><li><button data-act="rand">아무거나 열기</button></li>`;
const say = t => { $("msg").textContent = "→ " + t; };
const txt = () => D[cur].parts[part].b;
function finish() { cancelAnimationFrame(typer); typer = 0; $("scr").innerHTML = marked(txt()) + '<span class="cur"></span>'; }
function meta() { const o = D[cur]; $("pmeta").textContent = `#${String(cur + 1).padStart(2, "0")} · 약 ${OC.fill(txt()).length.toLocaleString()}자 · ${o.tags.join(" / ")}`; }
function show(i, anim = true, p = 0) {
  cur = (i + D.length) % D.length; part = p; const o = D[cur]; OC.save("cur", cur);
  document.querySelectorAll("#list button").forEach(b => b.setAttribute("aria-current", +b.dataset.i === cur));
  $("ptitle").textContent = o.f.toUpperCase() + " · " + o.t;
  $("parts").innerHTML = o.parts.length > 1 ? o.parts.map((q, k) => `<button class="ptab" data-p="${k}" aria-pressed="${k === part}">OOC ${"①②③④"[k]} ${esc(q.label)}</button>`).join("") : "";
  const run = $("runapp"); run.hidden = !o.app; if (o.app) run.textContent = `▶ ${APPN[o.app]} 열기`;
  meta();
  const crt = $("crt"); crt.classList.remove("boot"); void crt.offsetWidth; crt.classList.add("boot");
  $("scr").scrollTop = 0; cancelAnimationFrame(typer);
  if (OC.reduce || !anim) { finish(); return; }
  const t = OC.fill(txt()); let n = 0; const scr = $("scr");
  const step = () => { n = Math.min(t.length, n + 14); scr.textContent = t.slice(0, n); scr.insertAdjacentHTML("beforeend", '<span class="cur"></span>'); if (n < t.length) typer = requestAnimationFrame(step); else finish(); };
  typer = requestAnimationFrame(step);
}
async function copy() {
  finish(); const ok = await OC.copy(OC.fill(txt()));
  const crt = $("crt"); crt.classList.remove("flash"); void crt.offsetWidth; crt.classList.add("flash"); setTimeout(() => crt.classList.remove("flash"), 450);
  const o = D[cur]; say(ok ? `${o.f}${o.parts.length > 1 ? " OOC " + "①②③④"[part] : ""} 명령문이 클립보드에 복사되었습니다.` : "복사가 막혔어요. 화면의 글을 길게 눌러 복사하세요.");
}
function rand() { let i; do { i = Math.floor(Math.random() * D.length); } while (i === cur); show(i); say(`랜덤으로 ${i + 1}번을 열었습니다.`); }
const dlg = $("dlg");
function help() { dlg.classList.add("on"); dlg.querySelector(".btn[data-close]:not(.tbtn)").focus(); }
function closeDlg() { dlg.classList.remove("on"); }
function openApp(a) { location.hash = a; }
function act(a) { ({ copy, rand, help, name: () => { $("pc").focus(); say("이름을 입력하세요. 바로 반영됩니다."); }, app: () => D[cur].app && openApp(D[cur].app) })[a]?.(); }
const win = $("win"), tk = $("tk");
function setMin(m) { win.classList.toggle("min", m); tk.setAttribute("aria-pressed", !m); }
$("list").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { show(+b.dataset.i); const o = D[cur]; say(o.app ? `${+b.dataset.i + 1}번을 열었습니다. 결과는 전용 화면에서 볼 수 있어요.` : `${+b.dataset.i + 1}번을 열었습니다.`); } });
$("list").addEventListener("dblclick", e => { const b = e.target.closest("button"); if (b && D[+b.dataset.i].app) openApp(D[+b.dataset.i].app); });
$("parts").addEventListener("click", e => { const b = e.target.closest(".ptab"); if (b) { show(cur, true, +b.dataset.p); } });
$("runapp").addEventListener("click", () => openApp(D[cur].app));
document.addEventListener("click", e => {
  const a = e.target.closest("#v-desk [data-act], #smenu [data-act]"); if (a) { act(a.dataset.act); sm(false); }
  const si = e.target.closest("#slist button[data-i]"); if (si) { show(+si.dataset.i); setMin(false); sm(false); }
  const sa = e.target.closest("#slist button[data-app]"); if (sa) { sm(false); openApp(sa.dataset.app); }
  if (e.target.closest("#dlg [data-close]")) closeDlg();
  if (!e.target.closest("#smenu,#start")) sm(false);
});
$("scr").addEventListener("click", () => { if (typer) finish(); });
OC.onNames(() => { if (!typer) finish(); meta(); });
$("pf").addEventListener("submit", e => {
  e.preventDefault(); const v = $("cmd").value.trim().toUpperCase(); $("cmd").value = "";
  if (/^\d+$/.test(v) && D[+v - 1]) { show(+v - 1); say(`${v}번을 열었습니다.`); }
  else if (v === "C") copy(); else if (v === "R") rand(); else if (v === "H" || v === "?") help();
  else if ((v === "RUN" || v === "X" || v === "E") && D[cur].app) openApp(D[cur].app);
  else if (v === "Q") setMin(true);
  else say(v ? `"${v}" 은(는) 없는 명령입니다. 번호(1~${D.length}), C(복사), R(랜덤), RUN(전용 화면) 중에서 입력하세요.` : "번호 / C / R 을 입력하세요.");
});
const sm = o => { $("smenu").classList.toggle("on", o); $("start").setAttribute("aria-expanded", o); $("start").setAttribute("aria-pressed", o); };
$("start").addEventListener("click", () => sm(!$("smenu").classList.contains("on")));
$("b-min").addEventListener("click", () => setMin(true));
$("b-x").addEventListener("click", () => setMin(true));
tk.addEventListener("click", () => setMin(!win.classList.contains("min")));
$("b-max").addEventListener("click", () => { const el = document.documentElement; try { document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.().catch(() => {}); } catch(e) {} });
$("i-app").addEventListener("click", () => setMin(false));
$("i-readme").addEventListener("click", help);
document.querySelectorAll("[data-openapp]").forEach(b => b.addEventListener("click", () => openApp(b.dataset.openapp)));
$("i-bin").addEventListener("click", e => { const b = e.currentTarget; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); say("휴지통은 비어 있습니다."); });
document.addEventListener("keydown", e => {
  if (document.body.classList.contains("in-app") || document.body.classList.contains("oc-lock")) return;
  if (e.key === "Escape") { closeDlg(); sm(false); return; }
  const fk = { F2: "name", F4: "copy", F6: "rand", F8: "app", F9: "help" }[e.key]; if (fk) { e.preventDefault(); act(fk); return; }
  if (e.target.matches("input,textarea")) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(cur + (e.key === "ArrowDown" ? 1 : -1), false); document.querySelector(`#list button[data-i="${cur}"]`).focus(); }
  else if (e.key === "c" || e.key === "C") copy(); else if (e.key === "r" || e.key === "R") rand();
  else if (e.key === "Enter" && D[cur].app && e.target.closest("#list")) openApp(D[cur].app);
});
const tick = () => { const d = new Date(), p = n => String(n).padStart(2, "0"); $("clock").textContent = `${d.getHours() < 12 ? "AM" : "PM"} ${(d.getHours() % 12) || 12}:${p(d.getMinutes())}`; };
tick(); setInterval(tick, 15000);
OC.deskShow = i => show(i, false);
show(cur);
})();
