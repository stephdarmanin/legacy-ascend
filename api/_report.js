/* Builds the two things emailed to hello@stephdarmanin.com for each completed diagnostic:
   1. buildReportHtml: the full branded report (attached as an .html file, opens in any browser, has the dropdowns)
   2. buildEmailHtml / buildEmailText: a compact summary that reads well inside an email client
   The participant never receives either. */
"use strict";
const E = require("../js/diagnostic-engine.js");
const PROFILES = require("./_profiles.js");
const STYLE = require("./_style.js");
const LOGO = require("./_logo.js");
const PR = require("./_prompts.js");

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAME_OF = {}; E.ARCHETYPES.forEach((a) => { NAME_OF[a.key] = a.name; });
const firstSentence = (t) => (String(t).match(/^[^.]*\./) || [t])[0];
const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

function sydneyDate(d) {
  const parts = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).formatToParts(d);
  const g = (t) => { const p = parts.filter((x) => x.type === t)[0]; return p ? p.value : ""; };
  return { date: g("month") + " " + ordinal(parseInt(g("day"), 10)) + ", " + g("year"), time: g("hour") + ":" + g("minute") + " " + g("dayPeriod").toLowerCase() };
}

/* Everything derived from one submission, shared by the report and the email. */
function analyse(p) {
  const r = E.computeResults(p.answers);
  const prof = (k) => PROFILES[k];
  const hooks = [];
  for (let i = 2 * E.PER_SECTION; i < 5 * E.PER_SECTION; i++) {
    const q = E.QUESTIONS[i];
    if (!q[3] && p.answers[i] >= 8) hooks.push({ arch: NAME_OF[E.ARCHETYPES[q[0]].key], text: q[1], v: p.answers[i] });
  }
  const label = (c) => (p.choices[c.key] ? c.options[p.choices[c.key] - 1] : "Not answered");
  const all = E.CHOICES.map((c) => ({ key: c.key, q: c.text, a: label(c), v: p.choices[c.key], pressure: c.section === 8 }));
  const choices = all.filter((c) => !c.pressure);
  const pressure = all.filter((c) => c.pressure);
  const pv = (k) => p.choices[k] || 0;
  const pp = [];
  if (pv("painarea")) pp.push(pv("painarea") <= 2 ? PR.area.pro : pv("painarea") === 3 ? PR.area.mix : PR.area.personal);
  if (pv("stressor")) pp.push(PR.stressor[pv("stressor") - 1]);
  if (pv("duration") >= 4) pp.push(PR.long);
  if (PR.tried[pv("tried")]) pp.push(PR.tried[pv("tried")]);
  const trust = r.trust.map((t, k) => ({ short: PR.trustShort[k], text: t.text, v: t.v, prompt: PR.trust[k], notable: t.v <= 3 || t.v >= 8 }));
  const flags = [];
  const c = (k) => (p.choices[k] || 0);
  if (c("firstmove") === 1) flags.push("After a major goal, their first move is to plan the next one. Worth exploring how, and when, they recover.");
  if (c("easeoff") === 1) flags.push("They ease off only when something forces it. Worth exploring what that has cost them so far.");
  if (c("easeoff") === 5) flags.push("They rarely stop and are unsure what stopping would look like. A direct sustainable success conversation is likely to be useful.");
  if (c("easeoff") === 4) flags.push("They keep going until the goal is complete, then reward themselves. Worth exploring recovery during the stretch, not only at the end.");
  if (c("riskstance") === 1) flags.push("Risk stance: moves early and backs themselves. Explore where this has paid off and where it has cost them.");
  if (c("riskstance") === 5) flags.push("Risk stance: passes unless the outcome is close to certain. Explore what opportunities that has closed off.");
  const sig = {
    readiness: p.closing.readiness, growth: p.closing.growth,
    readinessLabel: E.scaleLabel(p.closing.readiness), growthLabel: E.scaleLabel(p.closing.growth),
  };
  /* three things that matter most to them: their stated driver plus the two highest rated straight statements about what energises them and where they belong */
  const matter = [];
  if (c("driver")) matter.push(E.CHOICES.filter((x) => x.key === "driver")[0].options[c("driver") - 1]);
  const cand = [];
  for (let i = 5 * E.PER_SECTION; i < 7 * E.PER_SECTION; i++) if (!E.QUESTIONS[i][3]) cand.push({ i, v: p.answers[i] });
  cand.sort((x, y) => y.v - x.v || x.i - y.i).slice(0, 2).forEach((x) => matter.push(E.QUESTIONS[x.i][1]));
  const now = sydneyDate(new Date());
  return { r, prof, hooks, choices, pressure, pp, trust, matter, flags, sig, now, archPrompts: PR.arch[r.primary.key], primary: PROFILES[r.primary.key], secondary: PROFILES[r.secondary.key] };
}

const SHOWS = require("./_shows.js");
const showsHtml = (k, withOpps) => "<h3>How this shows up</h3>" + SHOWS[k].shows.map((x) => '<div class="box"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div>").join("") + (withOpps ? "<h3>Where the opportunity sits</h3>" + SHOWS[k].opps.map((x) => '<div class="box"><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div>").join("") : "");
const li = (arr) => "<ul>" + arr.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";

function bars(items) {
  return '<div class="bars" role="list">' + items.map((it) =>
    '<div class="bar-row" role="listitem"><div class="name">' + esc(it.name) + (it.small ? "<small>" + esc(it.small) + "</small>" : "") +
    '</div><div class="track"><div class="fill' + (it.top ? " top" : "") + '" style="width:' + it.width + '%"></div></div><div class="pct">' + esc(it.label) + "</div></div>").join("") + "</div>";
}

function buildReportHtml(p) {
  const a = analyse(p), r = a.r, P = a.primary, S = a.secondary;
  const pk = r.primary.key, name = esc(p.first + " " + p.last);
  const pn = r.primary.name, sn = r.secondary.name, ln = r.lowest.name, nl = r.nextLowest.name;
  const archBars = bars(r.ranking.map((x, i) => ({ name: x.name, small: PROFILES[x.key].tag, width: x.pct, label: x.pct + "%", top: i < 2 })));
  const secBars = bars(E.SECTIONS.slice(0, 7).map((s, i) => ({ name: s.title, width: Math.round((r.sectionMeans[i] / 9) * 100), label: r.sectionMeans[i].toFixed(1), top: r.sectionMeans[i] === Math.max.apply(null, r.sectionMeans) })));
  const hi = r.sectionMeans.indexOf(Math.max.apply(null, r.sectionMeans)), lo = r.sectionMeans.indexOf(Math.min.apply(null, r.sectionMeans));

  const stall = E.STALL[pk].map((s) =>
    '<div class="stall-item"><h4>' + esc(s.title) + "</h4>" + s.paras.map((t) => "<p>" + esc(t) + "</p>").join("") +
    '<p class="assume"><b>Underlying assumption:</b> ' + esc(s.assumption) + "</p></div>").join("");

  const pairBox = (items, tagText, friction) => '<div class="pair">' + items.map(([k, why]) =>
    '<div class="box"><span class="tag' + (friction ? " friction" : "") + '">' + tagText + "</span><h3>" + esc(NAME_OF[k]) + "</h3><p>" + esc(firstSentence(PROFILES[k].summary)) +
    "</p><p>" + (friction ? "Where it shows up" : "Why it works") + ": " + esc(why.charAt(0).toUpperCase() + why.slice(1)) + "</p></div>").join("") + "</div>";

  const loop = P.loop;
  const hooksHtml = a.hooks.length
    ? "<ul>" + a.hooks.map((h) => "<li><b>" + esc(h.arch) + ":</b> " + esc(h.text) + "</li>").join("") + "</ul>"
    : "<p>No statements rated 8 or 9 in the pressure, early patterns and stuck sections. See the full answers below.</p>";
  const allAnswers = E.QUESTIONS.map((q, i) => "<li>" + (i + 1) + ". [" + esc(q[0] < 0 ? "Trust and integrity" : NAME_OF[E.ARCHETYPES[q[0]].key]) + "] " + esc(p.reworded[i] ? q[2] + " (reworded)" : q[1]) + " <b>" + p.answers[i] + " of 9</b>" + (q[3] ? " (reverse scored)" : "") + "</li>").join("");
  const tieNote = r.tieAtTop ? '<p class="note">Primary and secondary scores are tied (' + esc(pn) + " and " + esc(sn) + "). Worth exploring both.</p>" : "";

  return '<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    "<title>Archetype Diagnostic: " + name + '</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet"><style>' + STYLE +
    ".lockup{display:flex;align-items:center;justify-content:center;gap:14px}.lockup img{height:56px;width:56px;display:block}.lockup .brand{text-align:left;line-height:34px}.lockup .brand small{line-height:18px;margin-top:4px}.contact{font-size:14px;color:var(--muted);margin:0 0 8px}.flag{border-left:2px solid var(--gold);padding:6px 0 6px 14px;margin:0 0 12px;color:var(--cream)}" +
    '</style></head><body><div class="sample">Confidential: coach copy. This report is not sent to the participant.</div>' +
    '<header class="top wrap"><div class="lockup"><img src="' + LOGO + '" alt=""><div class="brand">Legacy Ascend<small>Executive Coaching</small></div></div></header><main class="wrap">' +

    '<div class="cover"><p class="eyebrow">Archetype Diagnostic Report</p><h1>' + name + "</h1>" +
    '<p class="prepared">Completed ' + a.now.date + " at " + a.now.time + " Sydney time (" + p.minutes + " min)</p>" +
    '<p class="contact">' + esc(p.email) + (p.phone ? " &middot; " + esc(p.phone) : "") + (p.country ? " &middot; " + esc(p.country) : "") + "</p>" +
    '<div class="glance"><div class="tile lead"><p class="k">Primary</p><p class="v">' + esc(pn) + '</p><p class="p">' + r.primary.pct + "%</p></div>" +
    '<div class="tile"><p class="k">Secondary</p><p class="v">' + esc(sn) + '</p><p class="p">' + r.secondary.pct + "%</p></div>" +
    '<div class="tile"><p class="k">Room to grow</p><p class="v">' + esc(ln) + '</p><p class="p">' + r.lowest.pct + "%</p></div></div>" + tieNote +
    '<p class="intro">Everyone uses all seven archetypes at different points across the seasons of their career and life. This report shows which one leads, where it creates bottlenecks, how this person decides and handles change, and who they work well with.</p></div>' +

    '<section><hr class="rule"><h2>The seven archetypes</h2>' + archBars + '<p class="note">Each percentage shows how strongly that archetype stands out within their own profile, so it reads as relative strength, not an absolute score. The two brightest bars are the styles they lead with right now.</p></section>' +

    '<section><hr class="rule"><p class="eyebrow" style="margin-bottom:8px">Primary archetype</p><h2>' + esc(pn) + '</h2><p class="lead-p">' + esc(P.summary) + "</p>" +
    "<h3>Strengths</h3>" + li(P.strengths) + "<h3>Bottlenecks and opportunities for growth</h3>" + li(P.growth) + showsHtml(pk, true) +
    '<details class="stall" open><summary><span>Where progress tends to stall<small>Four patterns that shape how ' + esc(pn) + " performs. Tap to open or close.</small></span></summary><div class=\"stall-grid\">" + stall + "</div></details>" +
    '<div class="box"><h3>How they decide</h3>' + li(P.decide) + "</div>" +
    '<div class="box"><h3>How they handle change</h3>' + li(P.change) + "</div>" +
    "<h3>Inner voice</h3><p>Thoughts, feelings and behaviour feed each other. Here is how that loop often runs:</p>" +
    '<div class="loop"><div><b>Thought</b>' + esc(loop[0]) + "</div><div><b>Feeling</b>" + esc(loop[1]) + "</div><div><b>Behaviour</b>" + esc(loop[2]) + '</div></div><p class="reframe">A reframe to test: ' + esc(loop[3]) + "</p>" +
    '<div class="box"><h3>What people rarely tell them</h3>' + li(P.rarely) + "</div></section>" +

    '<section><hr class="rule"><p class="eyebrow" style="margin-bottom:8px">Secondary archetype</p><h2>' + esc(sn) + '</h2><p class="lead-p">' + esc(S.summary) + "</p>" +
    '<div class="box"><h3>' + esc(SHOWS[r.secondary.key].shows[0][0]) + "</h3><p>" + esc(SHOWS[r.secondary.key].shows[0][1]) + "</p></div>" + "<ul><li>Strength: " + esc(S.strengths[0]) + "</li><li>Bottleneck: " + esc(S.growth[0]) + "</li><li>Bottleneck: " + esc(S.growth[1]) + "</li></ul></section>" +

    '<section><hr class="rule"><h2>Where their patterns have room</h2><p>' + esc(ln) + " (" + r.lowest.pct + "%) and " + esc(nl) + " (" + r.nextLowest.pct + "%) are the archetypes they use least. These are skills drawn on less often, and they tend to sit where growth for a " + esc(pn.replace("The ", "")) + " leads.</p>" +
    "<h3>Three experiments for the next two weeks</h3><div class=\"exp\">" + P.exp.map((e) => "<div><b>" + esc(e[0]) + "</b>" + esc(e[1]) + "</div>").join("") + "</div></section>" +

    '<section><hr class="rule"><h2>Working with other archetypes</h2><p>As a ' + esc(pn.replace("The ", "")) + ", they work best with some archetypes and meet the most friction with others. Here is who each one is, so they can spot them on their own team and at home.</p>" +
    "<h3>Who they are most compatible with</h3>" + pairBox(P.pairs, "Works best with", false) +
    "<h3>Who they clash with most</h3>" + pairBox(P.clashes, "Most friction", true) + "</section>" +

    '<section><hr class="rule"><h2>The seven areas at a glance</h2>' + secBars +
    '<p class="note">Scores run from 1 to 9 and show how strongly the statements in each area describe them. In the pressure, early patterns and stuck areas, a higher number means the pattern shows up more often.</p>' +
    "<p>Their strongest area is " + esc(E.SECTIONS[hi].title.toLowerCase()) + ". Their lowest is " + esc(E.SECTIONS[lo].title.toLowerCase()) + ".</p></section>" +

    '<section><hr class="rule"><h2>Reflection answers</h2><p>Not scored. These open the conversation on risk, drivers, reward and recovery.</p>' +
    "<ul>" + a.choices.map((c) => "<li><b>" + esc(c.q) + "</b> " + esc(c.a) + "</li>").join("") + "</ul>" +
    (a.flags.length ? "<h3>Worth exploring</h3>" + a.flags.map((f) => '<p class="flag">' + esc(f) + "</p>").join("") : "") + "</section>" +

    '<section><hr class="rule"><h2>Pressure points</h2><p>Where the strain sits right now, in their own selections.</p><ul>' +
    a.pressure.map((c) => "<li><b>" + esc(c.q) + "</b> " + esc(c.a) + "</li>").join("") + "</ul>" +
    (a.pp.length ? "<h3>Worth exploring</h3>" + a.pp.map((f) => '<p class="flag">' + esc(f) + "</p>").join("") : "") + "</section>" +

    '<section><hr class="rule"><h2>Trust and integrity</h2><p>Not part of the archetype score. These are conversation prompts, not a verdict on character. Ratings of 3 or lower, and 8 or higher, are shaded as the brightest bars.</p>' +
    bars(a.trust.map((t) => ({ name: t.short, width: Math.round((t.v / 9) * 100), label: t.v + " of 9", top: t.notable }))) +
    "<h3>Questions to explore</h3><ul>" + a.trust.map((t) => "<li><b>" + esc(t.short) + ":</b> " + esc(t.prompt) + "</li>").join("") + "</ul></section>" +

    '<section><hr class="rule"><h2>In their words</h2><p class="quote">' + esc((p.goal || "").trim() || "No goal given.") + "</p><ul>" +
    "<li>Ready to take focused action in the next 90 days: " + esc(a.sig.readinessLabel) + " (" + a.sig.readiness + " of 9)</li>" +
    "<li>Believes habits and patterns can change with the right support: " + esc(a.sig.growthLabel) + " (" + a.sig.growth + " of 9)</li></ul></section>" +

    '<section><hr class="rule"><h2>For the call</h2><h3>Questions to open the conversation</h3>' + li(a.archPrompts) + '<h3>Statements they rated 8 or 9</h3><p>From the pressure, early patterns and stuck sections. These are good places to start.</p>' + hooksHtml +
    "<h3>Underlying assumptions to test</h3>" + li(E.STALL[pk].map((s) => s.title + ": " + s.assumption)) +
    '<details class="stall"><summary><span>Full answers<small>All ' + E.QUESTIONS.length + " statements with their responses. Tap to open.</small></span></summary><div class=\"stall-grid\"><div class=\"stall-item\"><ul>" + allAnswers + "</ul></div></div></details></section>" +

    '</main><footer><div class="foot"><span class="n">Legacy Ascend Executive Coaching</span><span class="d"></span><span>Informed by behavioural science, neuroscience and CBT principles</span><span class="d"></span><span>Confidential</span></div>' +
    '<p class="fine">This report is a self-reflection tool for coaching conversations. It is not a clinical evaluation or a medical diagnosis.</p></footer></body></html>';
}

/* ---------- compact email body ---------- */
function buildEmailText(p) {
  const a = analyse(p), r = a.r, P = a.primary;
  const L = [];
  L.push("Archetype Diagnostic: " + p.first + " " + p.last);
  L.push("Email: " + p.email); L.push("Phone: " + (p.phone || "not provided")); L.push("Country: " + (p.country || "not provided"));
  L.push("Completed: " + a.now.date + " at " + a.now.time + " Sydney time (" + p.minutes + " min)");
  L.push("");
  L.push("Primary: " + r.primary.name + " (" + r.primary.pct + "%)" + (r.tieAtTop ? " - tied with " + r.secondary.name : ""));
  L.push("Secondary: " + r.secondary.name + " (" + r.secondary.pct + "%)");
  L.push("Room to grow: " + r.lowest.name + " (" + r.lowest.pct + "%)" + (r.tieAtBottom ? " - tied with " + r.nextLowest.name : ""));
  L.push("Full ranking: " + r.ranking.map((x) => x.name + " " + x.pct + "%").join(", "));
  L.push(""); L.push("Bottlenecks and opportunities for growth (" + r.primary.name + ")");
  P.growth.forEach((g) => L.push("- " + g));
  L.push(""); L.push("Where progress tends to stall");
  E.STALL[r.primary.key].forEach((s, n) => { L.push(""); L.push((n + 1) + ". " + s.title); s.paras.forEach((t) => L.push(t)); L.push("Underlying assumption: " + s.assumption); });
  L.push(""); L.push("How they decide"); P.decide.forEach((g) => L.push("- " + g));
  L.push(""); L.push("How they handle change"); P.change.forEach((g) => L.push("- " + g));
  L.push(""); L.push("Most compatible with: " + P.pairs.map((x) => NAME_OF[x[0]]).join(", "));
  L.push("Clashes with most: " + P.clashes.map((x) => NAME_OF[x[0]]).join(", "));
  L.push(""); L.push("Reflection answers");
  a.choices.forEach((c) => L.push(c.q + " " + c.a));
  a.flags.forEach((f) => L.push("Worth exploring: " + f));
  L.push(""); L.push("Pressure points");
  a.pressure.forEach((c) => L.push(c.q + " " + c.a));
  a.pp.forEach((f) => L.push("Worth exploring: " + f));
  L.push(""); L.push("Trust and integrity (not part of the archetype score)");
  a.trust.forEach((t) => L.push("- " + t.short + ": " + t.v + " of 9. " + t.prompt));
  L.push(""); L.push("Questions to open the conversation");
  a.archPrompts.forEach((q) => L.push("- " + q));
  L.push(""); L.push("Ready to take focused action in the next 90 days: " + a.sig.readinessLabel + " (" + a.sig.readiness + " of 9)");
  L.push("Believes habits and patterns can change with the right support: " + a.sig.growthLabel + " (" + a.sig.growth + " of 9)");
  L.push("Most wants to be different in six months: " + ((p.goal || "").trim() || "left blank"));
  L.push(""); L.push("The full branded report, with dropdowns, is attached. Open it in a browser.");
  return L.join("\n");
}

function buildEmailHtml(p) {
  const a = analyse(p), r = a.r, P = a.primary;
  const H = (t) => '<h2 style="font-family:Georgia,serif;font-size:20px;color:#1B6B7B;margin:26px 0 8px;border-bottom:2px solid #C9A84C;padding-bottom:4px">' + esc(t) + "</h2>";
  const pp = (t) => '<p style="margin:0 0 10px;line-height:1.55">' + esc(t) + "</p>";
  const ul = (arr) => '<ul style="margin:0 0 10px 18px;padding:0;line-height:1.55">' + arr.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
  const tile = (k, v, pct, lead) => '<td style="width:33%;padding:12px;border:1px solid ' + (lead ? "#C9A84C" : "#d9d9d9") + ';text-align:center;background:' + (lead ? "#fbf6e6" : "#ffffff") + '"><div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#666">' + k + '</div><div style="font-family:Georgia,serif;font-size:19px;color:#0D2E35;margin:4px 0">' + esc(v) + '</div><div style="color:#1B6B7B;font-weight:bold">' + pct + "%</div></td>";
  const stall = E.STALL[r.primary.key].map((s, n) => '<p style="margin:14px 0 4px;font-weight:bold;color:#0D2E35">' + (n + 1) + ". " + esc(s.title) + "</p>" + s.paras.map(pp).join("") + '<p style="margin:0 0 10px;color:#1B6B7B"><b>Underlying assumption:</b> ' + esc(s.assumption) + "</p>").join("");
  return '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#222;max-width:680px;margin:0 auto;padding:18px">' +
    '<p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#C9A84C;margin:0">Legacy Ascend Executive Coaching</p>' +
    '<h1 style="font-family:Georgia,serif;font-size:28px;color:#0D2E35;margin:6px 0 4px">' + esc(p.first + " " + p.last) + "</h1>" +
    '<p style="margin:0 0 4px;color:#555">' + esc(p.email) + (p.phone ? " | " + esc(p.phone) : "") + (p.country ? " | " + esc(p.country) : "") + "</p>" +
    '<p style="margin:0 0 16px;color:#555">Completed ' + a.now.date + " at " + a.now.time + " Sydney time (" + p.minutes + " min)</p>" +
    '<table role="presentation" width="100%" cellspacing="6" cellpadding="0" style="border-collapse:separate"><tr>' + tile("Primary", r.primary.name, r.primary.pct, true) + tile("Secondary", r.secondary.name, r.secondary.pct) + tile("Room to grow", r.lowest.name, r.lowest.pct) + "</tr></table>" +
    (r.tieAtTop ? pp("Primary and secondary are tied. Worth exploring both.") : "") +
    '<p style="margin:12px 0;color:#555">Full ranking: ' + esc(r.ranking.map((x) => x.name + " " + x.pct + "%").join(", ")) + "</p>" +
    '<p style="margin:12px 0;padding:10px 12px;background:#f3f7f8;border-left:3px solid #C9A84C">The full branded report, with dropdowns, compatibility and the seven areas, is attached. Open the attachment in a browser.</p>' +
    H("Bottlenecks and opportunities for growth") + ul(P.growth) +
    H("Where progress tends to stall") + stall +
    H("How they decide") + ul(P.decide) + H("How they handle change") + ul(P.change) +
    H("Compatibility") + pp("Most compatible with: " + P.pairs.map((x) => NAME_OF[x[0]]).join(" and ")) + pp("Clashes with most: " + P.clashes.map((x) => NAME_OF[x[0]]).join(" and ")) +
    H("Reflection answers") + a.choices.map((c) => '<p style="margin:0 0 8px"><b>' + esc(c.q) + "</b><br>" + esc(c.a) + "</p>").join("") +
    (a.flags.length ? '<p style="margin:12px 0 4px;font-weight:bold">Worth exploring</p>' + ul(a.flags) : "") +
    H("Pressure points") + a.pressure.map((c) => '<p style="margin:0 0 8px"><b>' + esc(c.q) + "</b><br>" + esc(c.a) + "</p>").join("") + (a.pp.length ? ul(a.pp) : "") +
    H("Trust and integrity") + pp("Not part of the archetype score. Conversation prompts only.") + ul(a.trust.map((t) => t.short + ": " + t.v + " of 9. " + t.prompt)) +
    H("Questions to open the conversation") + ul(a.archPrompts) +
    H("In their words") + '<p style="margin:0 0 10px;font-style:italic">' + esc((p.goal || "").trim() || "No goal given.") + "</p>" +
    ul(["Ready to take focused action in the next 90 days: " + a.sig.readinessLabel + " (" + a.sig.readiness + " of 9)", "Believes habits and patterns can change with the right support: " + a.sig.growthLabel + " (" + a.sig.growth + " of 9)"]) +
    "</div>";
}

module.exports = { buildReportHtml, buildEmailHtml, buildEmailText, analyse };
