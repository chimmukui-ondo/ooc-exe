/* OOC.EXE shared helpers: names, storage, parsing, clipboard, dialogs, sound */
(function(){
const OC = window.OC = {};
const KEY = "oocexe";
OC.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
OC.$ = (sel, root=document) => root.querySelector(sel);
OC.$$ = (sel, root=document) => [...root.querySelectorAll(sel)];
OC.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- storage ---------- */
OC.load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(KEY + ":" + k)); return v ?? d; } catch(e) { return d; } };
OC.save = (k, v) => { try { localStorage.setItem(KEY + ":" + k, JSON.stringify(v)); } catch(e) {} };

/* ---------- names (shared by desk and apps) ---------- */
let names = OC.load("names", null);
if (!names) { try { const old = JSON.parse(localStorage.getItem("oocexe") || "{}"); names = { pc: old.pc || "", npc: old.npc || "" }; } catch(e) { names = { pc:"", npc:"" }; } }
const nameListeners = new Set();
OC.names = () => ({ pc: names.pc || "", npc: names.npc || "" });
OC.PC = () => (names.pc || "").trim() || "유저";
OC.NPC = () => (names.npc || "").trim() || "캐릭터";
OC.setNames = (pc, npc, from) => { names = { pc: pc ?? names.pc, npc: npc ?? names.npc }; OC.save("names", names); nameListeners.forEach(f => f(from)); };
OC.onNames = f => nameListeners.add(f);
OC.fill = t => String(t).replace(/\{PC\}/g, OC.PC()).replace(/\{NPC\}/g, OC.NPC());
/* bind a pair of inputs to shared names */
OC.bindNames = (pcIn, npcIn) => {
  const sync = () => { pcIn.value = names.pc || ""; npcIn.value = names.npc || ""; };
  sync();
  pcIn.addEventListener("input", () => OC.setNames(pcIn.value, null, pcIn));
  npcIn.addEventListener("input", () => OC.setNames(null, npcIn.value, npcIn));
  OC.onNames(from => { if (from !== pcIn && from !== npcIn) sync(); });
};

/* ---------- parser ----------
   Reads "[섹션]" headers and "키: 값" lines. Tolerates markdown (**, ##, -, •, ■),
   full-width colons, code fences and values that run onto following lines. */
OC.normKey = k => String(k).replace(/[\s*_#>`■▪•·\-]/g, "").replace(/\(.*?\)/g, "");
OC.parse = text => {
  const out = [];
  let cur = null, last = null;
  const lines = String(text || "").replace(/\r/g, "").replace(/```[a-z]*/gi, "").split("\n");
  for (let raw of lines) {
    let line = raw.replace(/\*\*|__/g, "").replace(/^\s*(#{1,6}|>|[-•■▪*]|\d+\.(?=\s))\s*/, "").trim();
    if (!line) { if (last) last.blank = true; continue; }
    const h = line.match(/^[\[【〔]\s*([^\]】〕]{1,20}?)\s*[\]】〕]\s*$/);
    if (h) { cur = { name: OC.normKey(h[1]), title: h[1].trim(), f: {} }; out.push(cur); last = null; continue; }
    const kv = line.match(/^([^:：]{1,10}?)\s*[:：]\s*(.*)$/);
    if (kv && cur) {
      const k = OC.normKey(kv[1]);
      if (k && k.length <= 6 && !/^https?$/i.test(k)) { last = { k, v: kv[2].trim() }; cur.f[k] = last.v; last.ref = cur; continue; }
    }
    if (cur && last) { cur.f[last.k] = (cur.f[last.k] ? cur.f[last.k] + "\n" : "") + line; }
  }
  return out;
};
/* field lookup with aliases */
OC.get = (sec, ...keys) => { if (!sec) return ""; for (const k of keys) { const v = sec.f[OC.normKey(k)]; if (v != null && v !== "") return v; } return ""; };
OC.num = (v, d = 0) => { const m = String(v ?? "").match(/-?\d+(\.\d+)?/); return m ? Math.max(0, Math.min(100, Math.round(+m[0]))) : d; };
OC.list = v => String(v || "").split(/\s*[\/|·,]\s*|\n/).map(s => s.replace(/^[-•\d.)\s]+/, "").trim()).filter(Boolean);
OC.sec = (secs, re) => secs.find(s => re.test(s.name));
OC.secs = (secs, re) => secs.filter(s => re.test(s.name));
OC.idx = (name) => { const m = String(name).match(/(\d+)/); return m ? +m[1] : 0; };

/* ---------- clipboard ---------- */
OC.copy = async text => {
  try { await navigator.clipboard.writeText(text); return true; } catch(e) {}
  try {
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch(e) { return false; }
};

/* ---------- toast ---------- */
let toastEl, toastT;
OC.toast = (msg, theme) => {
  if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "oc-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.dataset.theme = theme || ""; toastEl.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2200);
};

/* ---------- dialog (paste / view) ---------- */
let dlg;
function ensureDlg() {
  if (dlg) return dlg;
  dlg = document.createElement("div"); dlg.className = "oc-dlg"; dlg.hidden = true;
  dlg.innerHTML = `<div class="oc-dlg-back" data-x></div><div class="oc-dlg-box" role="dialog" aria-modal="true" aria-labelledby="ocDlgT">
    <div class="oc-dlg-head"><b id="ocDlgT"></b><button class="oc-dlg-x" data-x aria-label="닫기">×</button></div>
    <p class="oc-dlg-hint"></p><textarea class="oc-dlg-ta" spellcheck="false"></textarea><div class="oc-dlg-msg" aria-live="polite"></div>
    <div class="oc-dlg-row"><button class="oc-dlg-b ghost" data-x>취소</button><button class="oc-dlg-b ok">확인</button></div></div>`;
  document.body.appendChild(dlg);
  dlg.addEventListener("click", e => { if (e.target.closest("[data-x]")) OC.closeDlg(); });
  dlg.addEventListener("keydown", e => { if (e.key === "Escape") OC.closeDlg(); });
  return dlg;
}
OC.closeDlg = () => { if (dlg) { dlg.hidden = true; document.body.classList.remove("oc-lock"); } };
/* opts: {title, hint, value, readonly, okText, theme, check(text)->{ok,msg}, onOk(text)} */
OC.dialog = opts => {
  const d = ensureDlg(); d.dataset.theme = opts.theme || "";
  OC.$("#ocDlgT", d).textContent = opts.title || "";
  OC.$(".oc-dlg-hint", d).textContent = opts.hint || "";
  const ta = OC.$(".oc-dlg-ta", d), msg = OC.$(".oc-dlg-msg", d), ok = OC.$(".ok", d);
  ta.value = opts.value || ""; ta.readOnly = !!opts.readonly; ta.placeholder = opts.readonly ? "" : "채팅에서 받은 답을 통째로 붙여 넣으세요";
  ok.textContent = opts.okText || (opts.readonly ? "복사" : "확인"); msg.textContent = ""; msg.className = "oc-dlg-msg";
  const live = () => { if (!opts.check || opts.readonly) return; const r = opts.check(ta.value); msg.textContent = ta.value.trim() ? r.msg : ""; msg.className = "oc-dlg-msg " + (r.ok ? "good" : "warn"); };
  ta.oninput = live; live();
  ok.onclick = async () => {
    if (opts.readonly) { const c = await OC.copy(ta.value); OC.toast(c ? "복사했어요" : "길게 눌러 복사하세요", opts.theme); if (c) OC.closeDlg(); return; }
    if (opts.check) { const r = opts.check(ta.value); if (!r.ok && !r.partial) { msg.textContent = r.msg; msg.className = "oc-dlg-msg warn"; return; } }
    OC.closeDlg(); opts.onOk && opts.onOk(ta.value);
  };
  d.hidden = false; document.body.classList.add("oc-lock");
  setTimeout(() => (opts.readonly ? ok : ta).focus(), 30);
};

/* ---------- sound (tiny synth, only after a click) ---------- */
let actx = null; OC.muted = OC.load("muted", false);
OC.setMuted = m => { OC.muted = m; OC.save("muted", m); };
OC.sfx = (kind) => {
  if (OC.muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const seq = {
      blip:[[880,.05]], select:[[660,.05],[990,.07]], coin:[[988,.07],[1319,.18]], perfect:[[784,.08],[988,.08],[1175,.08],[1568,.22]],
      good:[[659,.08],[880,.16]], fail:[[330,.12],[247,.25]], stamp:[[196,.09]], start:[[523,.08],[659,.08],[784,.08],[1047,.2]],
      star:[[1318,.12],[1760,.3]], chime:[[880,.2],[1320,.4]], rub:[[220,.03]], dice:[[440,.03],[520,.03],[380,.03],[600,.03],[470,.05]],
      step:[[392,.05],[523,.07]], win:[[523,.1],[659,.1],[784,.1],[1047,.3]], lose:[[392,.15],[330,.15],[262,.3]], flip:[[740,.04],[560,.05]]
    }[kind] || [[600,.05]];
    let t = actx.currentTime;
    const wave = ["star","chime"].includes(kind) ? "sine" : (["rub","dice","flip","step"].includes(kind) ? "triangle" : "square");
    for (const [f, d] of seq) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = wave; o.frequency.value = f; g.gain.setValueAtTime(wave === "sine" ? .08 : .045, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
    }
  } catch(e) {}
};

/* ---------- one-box intake: paste anything, the app sorts it ---------- */
OC.readClip = async () => { try { const t = await navigator.clipboard.readText(); return t || ""; } catch(e) { return null; } };
/* ta: textarea, absorb(text) -> handled? ; clipBtn: optional button that reads the clipboard */
OC.intake = (ta, absorb, clipBtn, theme) => {
  let t0 = 0;
  const run = () => { const v = ta.value; if (!v.trim()) return; if (absorb(v)) ta.value = ""; };
  ta.addEventListener("paste", () => setTimeout(run, 0));
  ta.addEventListener("input", () => { clearTimeout(t0); t0 = setTimeout(run, 900); });
  ta.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } });
  if (clipBtn) clipBtn.addEventListener("click", async () => {
    const t = await OC.readClip();
    if (t === null) { ta.focus(); OC.toast("클립보드를 읽을 수 없어서 칸을 열어 뒀어요. 길게 눌러 붙여넣기 하세요", theme); return; }
    if (!t.trim()) { OC.toast("클립보드가 비어 있어요", theme); return; }
    ta.value = t; run();
  });
};
/* merge a continuation ("이어서") into an earlier answer when the new part only adds missing items */
OC.merge = (oldRaw, newRaw, parse, keyOf, full) => {
  if (!oldRaw) return newRaw;
  const a = parse(oldRaw), b = parse(newRaw);
  if (a.length && a.length < full && b.length && b.every(x => !a.some(y => keyOf(y) === keyOf(x)))) return oldRaw + "\n\n" + newRaw;
  return newRaw;
};

/* ---------- type-out helper ---------- */
OC.typeOut = (el, text, cps = 60, done) => {
  if (el._typer) cancelAnimationFrame(el._typer);
  if (OC.reduce) { el.textContent = text; done && done(); return () => {}; }
  let i = 0, t0 = performance.now();
  const step = now => { const n = Math.min(text.length, Math.floor((now - t0) / 1000 * cps)); if (n !== i) { i = n; el.textContent = text.slice(0, i); }
    if (i < text.length) el._typer = requestAnimationFrame(step); else { el._typer = 0; done && done(); } };
  el._typer = requestAnimationFrame(step);
  return () => { if (el._typer) { cancelAnimationFrame(el._typer); el._typer = 0; el.textContent = text; done && done(); } };
};
OC.wait = ms => new Promise(r => setTimeout(r, ms));
})();
