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
.brand{font-family:var(--serif);font-weight:600;font-size:30px;line-height:34px;color:var(--gold)}.brand small{display:block;font:500 11px/18px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--soft);margin-top:4px}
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
@media (max-width:820px){.g3,.g4,.g5{grid-template-columns:1fr 1fr}.bar-row{grid-template-columns:1fr 48px}.bar-row .track{grid-column:1/-1;order:3}.scale-row{grid-template-columns:1fr}.ends{margin-left:0}}
@media (max-width:560px){.g2,.g3,.g4,.g5{grid-template-columns:1fr}}
@media print{@page{size:A4;margin:12mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#0D2E35!important;font-size:13px}.pbtn{display:none}.panel{padding:26px 0;break-inside:avoid}.card{break-inside:avoid}.hero{padding:30px 0 24px}.g4{grid-template-columns:1fr 1fr}.g5{grid-template-columns:1fr 1fr 1fr}}
`;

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

    '<section class="panel"><h2>Your seven archetypes</h2><p class="sub">Everyone uses all seven at different points in their career and life. These are the ones that lead for you right now.</p><div class="bars">' + bars + "</div></section>" +

    '<section class="panel"><h2>At a glance</h2><p class="sub">The styles you lean on most, and the one you use least.</p><div class="grid g3">' + tile("Lead", r.primary, "lead") + tile("Second", r.secondary, "") + tile("Room to grow", r.lowest, "") + "</div></section>" +

    '<section class="panel"><h2>What you do well</h2><p class="sub">Strengths that show up consistently in how you work.</p><div class="grid g3">' + strengths + "</div></section>" +

    '<section class="panel"><h2>Where progress tends to stall</h2><p class="sub">Four patterns that shape how ' + esc(r.primary.name) + ' performs. We will go through these together.</p><div class="grid g2">' + stall + "</div></section>" +

    '<section class="panel"><h2>How you decide and handle change</h2><p class="sub">Two areas where your archetype shows most clearly.</p><div class="grid g2">' + two("How you decide", P.decide) + two("How you handle change", P.change) + "</div></section>" +

    '<section class="panel"><h2>Your current pressure points</h2><p class="sub">Your own answers on where the strain sits right now.</p><div class="grid g5">' + pressure + "</div></section>" +

    '<section class="panel"><h2>Your answers on risk, drivers and recovery</h2><p class="sub">Chosen in your own words, and a good place to start the conversation.</p><div class="grid g4">' + mine + "</div></section>" +

    '<section class="panel"><h2>How you show up</h2><p class="sub">Trust, honesty and self-awareness. Nine dots is the highest rating.</p>' + trust + '<div class="ends"><span>1 Strongly disagree</span><span>9 Strongly agree</span></div></section>' +

    '<section class="panel"><h2>The people around you</h2><p class="sub">Who you tend to work with easily, and where friction is more likely.</p><div class="grid g2">' + pair(P.pairs, "Works best with") + pair(P.clashes, "Most friction") + "</div></section>" +

    '<section class="panel exp"><h2>Three experiments for the next two weeks</h2><p class="sub">Small, specific, and easy to review at our next conversation.</p><div class="grid g3">' + exp + "</div></section>" +

    '<section class="panel notes"><h2>For our conversation</h2>' + (goal ? '<p class="sub" style="margin-bottom:10px">What you most want to be different in six months:</p><p class="quote">' + esc(goal) + "</p>" : "") + '<div class="grid g3" style="margin-top:22px"><div class="card"><p class="k">What stood out?</p><p>&nbsp;</p></div><div class="card"><p class="k">What surprised you?</p><p>&nbsp;</p></div><div class="card"><p class="k">What will you try first?</p><p>&nbsp;</p></div></div></section>' +

    '<footer><button class="pbtn" onclick="window.print()">Save as PDF</button><span class="n">Legacy Ascend Executive Coaching</span><span style="white-space:nowrap">Informed by behavioural science, neuroscience and CBT principles &nbsp;|&nbsp; Confidential</span><br>This report is a self-reflection tool for coaching conversations. It is not a clinical evaluation or a medical diagnosis.</footer></div></body></html>';
}
module.exports = { buildClientHtml };
