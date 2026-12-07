/* pixel mochi sprites (SVG strings) for 애교 파이터 */
(function(){
const BODY = ["....oooooooo....","..oohhhfffffoo..",".ohhfffffffffso.","ohffffffffffffso","offfffffffffffso","offfffffffffffso","offfffffffffffso","offffffffffffsso","offfffffffffssso",".offffffffsssso.","..oossssssssoo..","....oooooooo...."];
const PAL = {
  npc: { o:"#4b3f58", f:"#c9b8f0", h:"#eee6ff", s:"#a593d6" },
  pc:  { o:"#4b3f58", f:"#bfe6cf", h:"#e8f8ef", s:"#93c8ac" },
  gray:{ o:"#4b3f58", f:"#d3ccd8", h:"#efeaf2", s:"#b2a9ba" }
};
const px = (x, y, c, op) => `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"${op != null ? ` fill-opacity="${op}"` : ""}/>`;
/* opts: who npc|pc, mood normal|happy|dizzy|shy|calm, blush 0..1, steam bool, sweat bool */
window.mochi = function(opts = {}) {
  const who = opts.who || "npc", P = PAL[opts.mood === "dizzy" ? "gray" : who], O = P.o, Y = 3;
  let r = "";
  BODY.forEach((row, y) => [...row].forEach((c, x) => { if (c !== ".") r += px(x, y + Y, P[c]); }));
  const m = opts.mood || "normal";
  // eyes
  if (m === "happy") { for (const [x, y] of [[3,5],[4,4],[5,5],[10,5],[11,4],[12,5]]) r += px(x, y + Y, O); }
  else if (m === "dizzy") { for (const [x, y] of [[3,3],[5,3],[4,4],[3,5],[5,5],[10,3],[12,3],[11,4],[10,5],[12,5]]) r += px(x, y + Y, O); }
  else if (m === "shy") { for (const [x, y] of [[3,5],[4,5],[5,5],[10,5],[11,5],[12,5]]) r += px(x, y + Y, O); }
  else { for (const [x, y] of [[4,4],[4,5],[11,4],[11,5]]) r += px(x, y + Y, O); r += px(4, 4 + Y, "#ffffff", .9).replace('width="1" height="1"', 'width=".45" height=".45"'); r += px(11, 4 + Y, "#ffffff", .9).replace('width="1" height="1"', 'width=".45" height=".45"'); }
  // mouth
  if (m === "happy") { r += px(7, 7 + Y, O) + px(8, 7 + Y, O) + px(7, 8 + Y, "#e27f98") + px(8, 8 + Y, "#e27f98"); }
  else if (m === "dizzy") { r += px(6, 7 + Y, O) + px(7, 8 + Y, O) + px(8, 7 + Y, O) + px(9, 8 + Y, O); }
  else if (m === "shy") { r += px(6, 7 + Y, O) + px(7, 8 + Y, O) + px(8, 7 + Y, O) + px(9, 8 + Y, O); }
  else if (m === "calm") { r += px(7, 7 + Y, O) + px(8, 7 + Y, O); }
  else { r += px(7, 7 + Y, O) + px(8, 7 + Y, O); }
  // blush
  const b = Math.max(0, Math.min(1, opts.blush ?? (who === "npc" ? .35 : 0)));
  if (b > 0) for (const [x, y] of [[2,6],[3,6],[12,6],[13,6]]) r += px(x, y + Y, "#f58fa8", (.25 + .75 * b).toFixed(2));
  if (b > .7) for (const [x, y] of [[2,7],[13,7]]) r += px(x, y + Y, "#f58fa8", (b - .3).toFixed(2));
  // accessories
  if (who === "npc") { r += px(8, 1, O) + px(8, 2, O) + px(9, 0, O); }
  else { r += px(7, 1, "#6f9c80") + px(7, 2, "#6f9c80") + px(5, 0, "#8fc4a2") + px(6, 0, "#8fc4a2") + px(8, 0, "#8fc4a2") + px(9, 0, "#8fc4a2"); }
  if (opts.sweat) r += px(15, 4, "#9fd0ea") + px(15, 5, "#9fd0ea") + px(14, 5, "#cfeaf7");
  return `<svg class="mochi-svg" viewBox="0 0 16 15" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
window.envelopeSprite = function() {
  const rows = ["oooooooooooo","offhhhhhhffo","ofohhhhhhofo","offohhhhoffo","offfoppofffo","offfppppfffo","offffppffffo","oooooooooooo"];
  const pal = { o:"#4b3f58", f:"#fff6e9", h:"#f2e3cc", p:"#f08aa2" };
  let r = ""; rows.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) r += px(x, y + 2, pal[c]); }));
  return `<svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
window.pixelHeart = function(c = "#f08aa2") {
  const rows = [".oo.oo.","ooooooo","ooooooo",".ooooo.","..ooo..","...o..."];
  let r = ""; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "o") r += px(x, y, c); }));
  return `<svg viewBox="0 0 7 6" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
})();
