/* hash router: #aegyo #dream #plan #status #search #balance open dedicated screens, anything else = desk */
(function(){
const APPS = window.APPS || {};
const started = {};
function route() {
  const h = (location.hash || "").replace("#", "");
  const name = APPS[h] ? h : "";
  document.querySelectorAll(".view").forEach(v => { v.hidden = v.id !== "v-" + name; });
  document.body.classList.toggle("in-app", !!name);
  document.getElementById("v-desk").inert = !!name;
  if (name) {
    const el = document.getElementById("v-" + name);
    if (!started[name]) { started[name] = true; try { APPS[name].init(el); } catch(e) { console.error(e); el.innerHTML = `<p style="padding:24px">화면을 여는 중 문제가 생겼어요: ${OC.esc(e.message)}</p>`; } }
    APPS[name].enter && APPS[name].enter();
    el.scrollTop = 0;
    document.title = APPS[name].title + " · OOC.EXE";
  } else {
    document.title = "OOC.EXE 자료실";
    Object.keys(started).forEach(k => APPS[k].leave && APPS[k].leave());
  }
}
OC.home = () => { if (location.hash) location.hash = "desk"; };
window.addEventListener("hashchange", route);
route();
})();
