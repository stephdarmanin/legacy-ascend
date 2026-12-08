/* The client-facing report. Lighter and more visual than the coach report: titles and short lines, details left for the conversation.
   One self-contained HTML file. Opens in any browser, prints cleanly, and can be saved as a PDF from the print dialog. */
"use strict";
const E = require("../js/diagnostic-engine.js");
const PROFILES = require("./_profiles.js");
const LOGO = require("./_logo.js");
const PR = require("./_prompts.js");
const { analyse } = require("./_report.js");

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAME_OF = {}; E.ARCHETYPES.forEach((a) => { NAME_OF[a.key] = a.name; });
const first = (t) => (String(t).match(/^[^.]*\./) || [t])[0];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const CSS = `
:root{--bg:#0D2E35;--deep:#071D23;--panel:#12404A;--gold:#C9A84C;--soft:#E4D199;--cream:#F5F0E8;--muted:#B9C7C9;--line:rgba(201,168,76,.35);--serif:"Cormorant Garamond",Georgia,serif;--sans:"Montserrat",system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;background:#0D2E35}
body{margin:0;background:radial-gradient(ellipse 80% 700px at 50% 0,#1a5563 0,rgba(13,46,53,0) 100%) no-repeat,linear-gradient(180deg,var(--bg) 0,var(--deep) 100%);color:var(--cream);font-family:var(--sans);font-size:16px;line-height:1.6}
.wrap{max-width:980px;margin:0 auto;padding:0 24px}
.top{padding:34px 0 8px;display:flex;justify-content:center}
.lockup{display:flex;align-items:center;gap:14px}.lockup img{height:56px;width:56px}
.brand{text-align:center;font-family:var(--serif);font-weight:600;font-size:30px;line-height:34px;color:var(--gold)}.brand small{display:block;font:500 11px/18px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--soft);margin-top:4px}
.hero{text-align:center;padding:54px 0 40px}
.eyebrow{font:500 12px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin:0 0 16px}
.hero h1{font-family:var(--serif);font-weight:600;font-size:clamp(40px,7vw,76px);line-height:1.05;margin:0 0 8px}
.hero .lead-name{font-family:var(--serif);font-size:clamp(28px,4.6vw,46px);color:var(--soft);margin:22px 0 6px}
.hero p.tag{color:var(--muted);margin:0 auto;max-width:560px}
.panel{padding:46px 0;border-top:1px solid var(--line)}
.panel h2{font-family:var(--serif);font-weight:600;font-size:clamp(30px,4.4vw,44px);line-height:1.12;margin:0 0 6px}
.panel .sub{color:var(--muted);margin:0 0 26px;max-width:640px}
.grid{display:grid;gap:14px}.g3{grid-template-columns:repeat(3,1fr)}.g2{grid-template-columns:repeat(2,1fr)}.g4{grid-template-columns:repeat(4,1fr)}.g5{grid-template-columns:repeat(5,1fr)}
.card{background:rgba(255,255,255,.045);border:1px solid rgba(245,240,232,.14);border-radius:3px;padding:20px 20px 18px;break-inside:avoid}
.card.lead{border-color:var(--gold);background:rgba(201,168,76,.09)}
.k{font:500 11px var(--sans);letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin:0 0 8px}
.v{font-family:var(--serif);font-size:26px;line-height:1.15;color:var(--soft);margin:0 0 6px}
.card p{margin:0;font-size:14.5px;color:var(--cream)}.card .pct{color:var(--gold);font-weight:600;font-size:14px;margin-top:6px}
.bars{display:grid;gap:12px}.bar-row{display:grid;grid-template-columns:190px 1fr 48px;gap:14px;align-items:center}
.bar-row .name{font-weight:500}.bar-row .name small{display:block;font-weight:400;color:var(--muted);font-size:12px}
.track{height:10px;background:rgba(245,240,232,.1);border-radius:6px;overflow:hidden}.fill{height:100%;background:rgba(201,168,76,.5);border-radius:6px}.fill.top{background:var(--gold)}
.pctl{text-align:right;color:var(--soft);font-weight:600}
.num{font-family:var(--serif);font-size:34px;color:var(--gold);line-height:1;margin:0 0 8px}
.card h3{font-family:var(--serif);font-weight:600;font-size:23px;line-height:1.2;margin:0 0 8px;color:var(--cream)}
details{margin-top:10px}summary{list-style:none;cursor:pointer;color:var(--soft);font-size:13px;letter-spacing:.06em}summary::-webkit-details-marker{display:none}summary::after{content:" +"}details[open] summary::after{content:" \\2212"}
details p{margin-top:8px;color:var(--muted)}
ul.dots{list-style:none;margin:0;padding:0}ul.dots li{position:relative;padding-left:22px;margin:0 0 10px}ul.dots li::before{content:"";position:absolute;left:0;top:.62em;width:8px;height:8px;border-radius:50%;background:var(--gold)}
.scale-row{display:grid;grid-template-columns:230px 1fr;gap:14px;align-items:center;margin:0 0 10px}
.dots9{display:flex;gap:7px}.dots9 i{width:22px;height:22px;border-radius:50%;border:1px solid rgba(245,240,232,.3);display:block}.dots9 i.on{background:var(--gold);border-color:var(--gold)}
.ends{display:flex;justify-content:space-between;color:var(--muted);font-size:12px;margin:6px 0 0;max-width:430px;margin-left:244px}
.exp .card h3{font-size:21px}
.notes .card{min-height:110px}.notes .card p{color:var(--muted)}
.quote{font-family:var(--serif);font-size:26px;line-height:1.3;color:var(--soft);border-left:2px solid var(--gold);padding-left:18px;margin:0 0 6px}
footer{border-top:1px solid var(--line);padding:30px 0 50px;text-align:center;color:var(--muted);font-size:13px}
footer .n{font-family:var(--serif);color:var(--gold);font-size:19px;display:block;margin-bottom:6px}
.pbtn{display:inline-block;margin:0 0 10px;font:500 12px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:#0B1F24;background:var(--gold);border:0;padding:12px 22px;cursor:pointer}

.card{transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.card:hover,.tile-lift:hover{transform:translateY(-6px);box-shadow:0 14px 28px rgba(0,0,0,.35);border-color:var(--gold)}
.exp .card{text-align:center}
.exp .num{width:68px;height:68px;border-radius:50%;background:var(--gold);color:#FFFFFF;font-family:var(--serif);font-weight:700;font-size:40px;line-height:1;display:flex;align-items:center;justify-content:center;margin:0 auto 16px}
.vis{display:grid;grid-template-columns:minmax(260px,420px) 1fr;gap:34px;align-items:center}
.vis svg{width:100%;height:auto;display:block}.vis>div{min-width:0}
.seg{cursor:pointer;transition:transform .2s ease,opacity .2s ease;transform-origin:50% 50%}
.seg:hover,.seg.on{transform:scale(1.045)}.dim .seg:not(.on){opacity:.45}
.dlabel{font-family:var(--serif);fill:var(--soft)}
.legend{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.legend li{display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid rgba(245,240,232,.14);border-radius:3px;background:rgba(255,255,255,.04);cursor:pointer;transition:transform .2s ease,border-color .2s ease}
.legend li:hover,.legend li.on{transform:translateX(6px);border-color:var(--gold)}
.legend i{width:14px;height:14px;border-radius:50%;flex:none}.legend b{font-weight:500}.legend span{margin-left:auto;color:var(--soft);font-weight:600}
.readout{min-height:70px;margin:18px 0 0;padding:14px 18px;border-left:2px solid var(--gold);color:var(--cream);background:rgba(255,255,255,.04)}
.readout b{font-family:var(--serif);font-size:22px;color:var(--soft);display:block;margin-bottom:2px}
.pt{cursor:pointer;transition:r .15s ease}
.show .card h3{font-size:21px}.show .card p{color:var(--cream)}.opp .card{border-color:rgba(201,168,76,.45);background:rgba(201,168,76,.07)}
@media (max-width:820px){.vis{grid-template-columns:1fr}}

.g5 .card .k,.g4 .card .k{margin:0 0 16px;padding-bottom:12px;border-bottom:1px solid rgba(201,168,76,.3)}
.g5 .card p:not(.k),.g4 .card p:not(.k){line-height:1.6}
.notes .card{display:flex;align-items:center;justify-content:center;text-align:center;min-height:130px}
.notes .card .k{margin:0}
@media print{.card:hover{transform:none;box-shadow:none}}
@media (max-width:820px){.g3,.g4,.g5{grid-template-columns:1fr 1fr}.bar-row{grid-template-columns:1fr 48px}.bar-row .track{grid-column:1/-1;order:3}.scale-row{grid-template-columns:1fr}.ends{margin-left:0}}
@media (max-width:560px){.g2,.g3,.g4,.g5{grid-template-columns:1fr}}
@media print{@page{size:A4;margin:12mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#0D2E35!important;font-size:13px}.pbtn{display:none}.panel{padding:26px 0;break-inside:avoid}.card{break-inside:avoid}.hero{padding:30px 0 24px}.g4{grid-template-columns:1fr 1fr}.g5{grid-template-columns:1fr 1fr 1fr}}
`;


const SHOWS = require("./_shows.js");
const PAL = ["#C9A84C", "#E4D199", "#2E8FA3", "#6FC1CF", "#8A6F2A", "#9DB7B9", "#4B6E75"];
function donut(r) {
  const tot = r.ranking.reduce((t, x) => t + x.pct, 0), R = 118, IR = 74, C = 150;
  let ang = -Math.PI / 2;
  const seg = r.ranking.map((x, i) => {
    const a0 = ang, a1 = ang + (x.pct / tot) * Math.PI * 2; ang = a1;
    const p = (rad, a) => (C + rad * Math.cos(a)).toFixed(2) + " " + (C + rad * Math.sin(a)).toFixed(2), big = a1 - a0 > Math.PI ? 1 : 0;
    return '<path class="seg" data-i="' + i + '" fill="' + PAL[i] + '" stroke="#0D2E35" stroke-width="2" d="M' + p(R, a0) + " A" + R + " " + R + " 0 " + big + " 1 " + p(R, a1) + " L" + p(IR, a1) + " A" + IR + " " + IR + " 0 " + big + " 0 " + p(IR, a0) + ' Z"><title>' + esc(x.name) + " " + Math.round((x.pct / tot) * 100) + '%</title></path>';
  }).join("");
  const legend = r.ranking.map((x, i) => '<li data-i="' + i + '"><i style="background:' + PAL[i] + '"></i><b>' + esc(x.name) + "</b><span>" + Math.round((x.pct / tot) * 100) + "%</span></li>").join("");
  const info = r.ranking.map((x) => ({ n: x.name, t: PROFILES[x.key].tag, s: Math.round((x.pct / tot) * 100) }));
  return '<div class="vis"><div><svg id="dsvg" viewBox="0 0 300 300" role="img" aria-label="Archetype mix">' + seg + '<text id="dc1" class="dlabel" x="150" y="146" text-anchor="middle" font-size="26">' + esc(r.primary.name.replace("The ", "")) + '</text><text id="dc2" x="150" y="170" text-anchor="middle" font-size="13" fill="#B9C7C9">tap a slice</text></svg></div><div><ul class="legend" id="dleg">' + legend + '</ul><div class="readout" id="dread"><b>' + esc(r.primary.name) + "</b>" + esc(PROFILES[r.primary.key].tag) + '. Tap a slice or a name to explore.</div></div></div><script type="application/json" id="dinfo">' + JSON.stringify(info).replace(/</g, "\\u003c") + "</script>";
}
const TH = [["honesty", "Plain honesty"], ["reliability", "Reliability"], ["selftrust", "Self-trust"], ["trusting", "Extending trust"], ["trusted", "Being trusted"], ["eq", "Emotional awareness"]];
function radar(r) {
  const vals = TH.map(([k]) => { const it = r.trust.filter((t) => t.theme === k); const m = it.reduce((s, t) => s + (k === "honesty" ? 10 - t.v : t.v), 0) / it.length; return Math.round(m * 10) / 10; });
  const C = 170, R = 120, pt = (i, v) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 6, d = (v / 9) * R; return [C + d * Math.cos(a), C + d * Math.sin(a)]; };
  const rings = [3, 6, 9].map((v) => '<polygon points="' + TH.map((_, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ") + '" fill="none" stroke="rgba(245,240,232,.18)"/>').join("");
  const spokes = TH.map((_, i) => '<line x1="' + C + '" y1="' + C + '" x2="' + pt(i, 9)[0].toFixed(1) + '" y2="' + pt(i, 9)[1].toFixed(1) + '" stroke="rgba(245,240,232,.18)"/>').join("");
  const shape = '<polygon points="' + vals.map((v, i) => pt(i, v).map((n) => n.toFixed(1)).join(",")).join(" ") + '" fill="rgba(201,168,76,.28)" stroke="#C9A84C" stroke-width="2.5"/>';
  const dots = vals.map((v, i) => '<circle class="pt" data-i="' + i + '" cx="' + pt(i, v)[0].toFixed(1) + '" cy="' + pt(i, v)[1].toFixed(1) + '" r="7" fill="#C9A84C" stroke="#0D2E35" stroke-width="2"><title>' + TH[i][1] + " " + v + " of 9</title></circle>").join("");
  const labels = TH.map((t, i) => { const [x, y] = pt(i, 11.2); return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="12.5" fill="#E4D199" font-family="Montserrat,Arial,sans-serif">' + t[1] + "</text>"; }).join("");
  const rows = TH.map((t, i) => '<li data-i="' + i + '"><i style="background:#C9A84C"></i><b>' + t[1] + "</b><span>" + vals[i] + " / 9</span></li>").join("");
  return '<div class="vis"><div><svg viewBox="-50 0 440 340" role="img" aria-label="Trust and integrity profile">' + rings + spokes + shape + dots + labels + '</svg></div><div><ul class="legend" id="rleg">' + rows + '</ul><div class="readout" id="rread"><b>Your trust profile</b>Tap a point or a row to see how it reads. Plain honesty reflects how directly you speak when it is uncomfortable.</div></div></div><script type="application/json" id="rinfo">' + JSON.stringify(vals) + "</script>";
}
const SCRIPT = `<script>(function(){
function hook(svgSel,legSel,readSel,pickSel,cb){var els=document.querySelectorAll(pickSel+",#"+legSel+" li");els.forEach(function(e){e.addEventListener("click",function(){go(+e.getAttribute("data-i"))});e.addEventListener("mouseenter",function(){go(+e.getAttribute("data-i"))})});
function go(i){document.querySelectorAll(pickSel+",#"+legSel+" li").forEach(function(n){n.classList.toggle("on",+n.getAttribute("data-i")===i)});var d=document.querySelector(svgSel);if(d)d.classList.add("dim");cb(i)}}
var di=document.getElementById("dinfo");if(di){var D=JSON.parse(di.textContent);hook("#dsvg","dleg","dread",".seg",function(i){document.getElementById("dc1").textContent=D[i].n.replace("The ","");document.getElementById("dc2").textContent=D[i].s+"% of your mix";document.getElementById("dread").innerHTML="<b>"+D[i].n+"</b>"+D[i].t+". "+D[i].s+"% of your profile."})}
var ri=document.getElementById("rinfo");if(ri){var V=JSON.parse(ri.textContent);var N=["Plain honesty","Reliability","Self-trust","Extending trust","Being trusted","Emotional awareness"];var M=["How directly you speak when it is uncomfortable.","How consistently you meet the standard and the date you promised.","How much you rely on your own judgement when stakes are high.","How readily you extend trust before it has been earned.","How far the people around you would say you do what you say.","How well you notice and name your own state as it happens."];hook(null,"rleg","rread",".pt",function(i){document.getElementById("rread").innerHTML="<b>"+N[i]+": "+V[i]+" of 9</b>"+M[i]})}
})();</script>`;

function buildClientHtml(p, opts) {
  opts = opts || {};
  const a = analyse(p), r = a.r, P = a.primary, S = a.secondary, pk = r.primary.key;
  const name = esc(p.first + " " + p.last);
  const sel = (k) => a.pressure.filter((c) => c.key === k)[0];
  const ch = (k) => a.choices.filter((c) => c.key === k)[0];
  const bars = r.ranking.map((x, i) => '<div class="bar-row"><div class="name">' + esc(x.name) + "<small>" + esc(PROFILES[x.key].tag) + '</small></div><div class="track"><div class="fill' + (i < 2 ? " top" : "") + '" style="width:' + x.pct + '%"></div></div><div class="pctl">' + x.pct + "%</div></div>").join("");
  const tile = (k, who, cls) => '<div class="card ' + cls + '"><p class="k">' + k + '</p><p class="v">' + esc(who.name) + "</p><p>" + esc(PROFILES[who.key].tag) + '</p><p class="pct">' + who.pct + "%</p></div>";
  const strengths = P.strengths.map((t) => '<div class="card"><p>' + esc(t) + "</p></div>").join("");
  const stall = E.STALL[pk].map((s, i) => '<div class="card"><p class="num">' + (i + 1) + "</p><h3>" + esc(s.title) + '</h3><details><summary>Explore</summary><p>Underlying assumption: ' + esc(s.assumption) + "</p></details></div>").join("");
  const two = (title, arr) => '<div class="card"><h3>' + title + '</h3><ul class="dots">' + arr.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul></div>";
  const pressure = [["Where it sits", "painarea"], ["Main stressor", "stressor"], ["For how long", "duration"], ["Costing most", "cost"], ["Tried so far", "tried"]].map(([k, key]) => '<div class="card"><p class="k">' + k + '</p><p style="font-size:15px">' + esc(sel(key) ? sel(key).a : "") + "</p></div>").join("");
  const mine = [["Under uncertainty", "riskstance"], ["Biggest driver", "driver"], ["After a big win", "firstmove"], ["Easing off", "easeoff"]].map(([k, key]) => '<div class="card"><p class="k">' + k + '</p><p style="font-size:15px">' + esc(ch(key) ? ch(key).a : "") + "</p></div>").join("");
  const trust = a.trust.map((t) => '<div class="scale-row"><div>' + esc(t.short) + '</div><div class="dots9">' + [1,2,3,4,5,6,7,8,9].map((n) => '<i class="' + (n <= t.v ? "on" : "") + '"></i>').join("") + "</div></div>").join("");
  const pair = (items, label) => items.map(([k, why]) => '<div class="card"><p class="k">' + label + '</p><h3>' + esc(NAME_OF[k]) + "</h3><p>" + esc(PROFILES[k].tag) + '.</p><p style="color:var(--muted);margin-top:8px">' + esc(cap(why)) + "</p></div>").join("");
  const exp = P.exp.map((e, i) => '<div class="card"><p class="num">' + (i + 1) + "</p><h3>" + esc(e[0]) + "</h3><p>" + esc(e[1]) + "</p></div>").join("");
  const goal = (p.goal || "").trim();
  return '<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your Archetype Diagnostic: ' + name + "</title>" +
    (opts.fontCss ? "<style>" + opts.fontCss + "</style>" : '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet">') +
    "<style>" + CSS + "</style></head><body>" +
    '<div class="wrap"><header class="top"><div class="lockup"><img src="' + LOGO + '" alt=""><div class="brand">Legacy Ascend<small>Executive Coaching</small></div></div></header>' +

    '<section class="hero"><p class="eyebrow">Your Archetype Diagnostic</p><h1>' + name + '</h1><p class="lead-name">' + esc(r.primary.name) + '</p><p class="tag">' + esc(first(P.summary)) + "</p></section>" +

    '<section class="panel"><h2>Your archetype mix</h2><p class="sub">The share each archetype holds within your own profile. Tap a slice to explore.</p>' + donut(r) + '</section>' +

    '<section class="panel"><h2>Your seven archetypes</h2><p class="sub">Everyone uses all seven at different points in their career and life. These are the ones that lead for you right now. Percentages show relative strength within your own profile.</p><div class="bars">' + bars + "</div></section>" +

    '<section class="panel"><h2>At a glance</h2><p class="sub">The styles you lean on most, and the one you use least.</p><div class="grid g3">' + tile("Lead", r.primary, "lead") + tile("Second", r.secondary, "") + tile("Room to grow", r.lowest, "") + "</div></section>" +

    '<section class="panel"><h2>What you do well</h2><p class="sub">Strengths that show up consistently in how you work.</p><div class="grid g3">' + strengths + "</div></section>" +

    '<section class="panel"><h2>Where progress tends to stall</h2><p class="sub">Four patterns that shape how ' + esc(r.primary.name) + ' performs. We will go through these together.</p><div class="grid g2">' + stall + "</div></section>" +

    '<section class="panel show"><h2>How this shows up</h2><p class="sub">Patterns that tend to appear, often for years, in leaders with your profile. Notice which ones you recognise.</p><div class="grid g3">' + SHOWS[pk].shows.map((x) => '<div class="card"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div>").join("") + '</div></section>' +

    '<section class="panel opp"><h2>Where the opportunity sits</h2><p class="sub">Two shifts that tend to release the most capacity for a leader like you.</p><div class="grid g2">' + SHOWS[pk].opps.map((x) => '<div class="card"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div>").join("") + '</div></section>' +

    '<section class="panel"><h2>Your trust profile</h2><p class="sub">Six dimensions of trust and integrity, from one to nine. Tap a point to explore.</p>' + radar(r) + '</section>' +

    '<section class="panel"><h2>How you decide and handle change</h2><p class="sub">Two areas where your archetype shows most clearly.</p><div class="grid g2">' + two("How you decide", P.decide) + two("How you handle change", P.change) + "</div></section>" +

    '<section class="panel"><h2>Your current pressure points</h2><p class="sub">Your own answers on where the strain sits right now.</p><div class="grid g5">' + pressure + "</div></section>" +

    '<section class="panel"><h2>Your answers on risk, drivers and recovery</h2><p class="sub">Chosen in your own words, and a good place to start the conversation.</p><div class="grid g4">' + mine + "</div></section>" +

    '<section class="panel"><h2>How you show up</h2><p class="sub">Trust, honesty and self-awareness. Nine dots is the highest rating.</p>' + trust + '<div class="ends"><span>1 Strongly disagree</span><span>9 Strongly agree</span></div></section>' +

    '<section class="panel"><h2>The people around you</h2><p class="sub">Who you tend to work with easily, and where friction is more likely.</p><div class="grid g2">' + pair(P.pairs, "Works best with") + pair(P.clashes, "Most friction") + "</div></section>" +

    '<section class="panel exp"><h2>Three experiments for the next two weeks</h2><p class="sub">Small, specific, and easy to review at our next conversation.</p><div class="grid g3">' + exp + "</div></section>" +

    '<section class="panel notes"><h2>For our conversation</h2>' + (goal ? '<p class="sub" style="margin-bottom:10px">What you most want to be different in six months:</p><p class="quote">' + esc(goal) + "</p>" : "") + '<div class="grid g3" style="margin-top:22px"><div class="card"><p class="k">What stood out?</p></div><div class="card"><p class="k">What surprised you?</p></div><div class="card"><p class="k">What will you try first?</p></div></div></section>' +

    '<footer><button class="pbtn" onclick="window.print()">Save as PDF</button><span class="n">Legacy Ascend Executive Coaching</span><span>Informed by neuroscience, behavioural science, and CBT principles <span style="white-space:nowrap">&nbsp;|&nbsp; Confidential</span></span><br>This report is a self-reflection tool for coaching conversations. It is not a clinical evaluation or a medical diagnosis.</footer></div>' + SCRIPT + '</body></html>';
}
module.exports = { buildClientHtml };
