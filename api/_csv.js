/* One CSV per submission, opens in Google Sheets or Excel. Column 1 is the question or field, column 2 the answer.
   A snapshot comes first, then every answer. */
"use strict";
const E = require("../js/diagnostic-engine.js");
const { analyse } = require("./_report.js");
const PROFILES = require("./_profiles.js");
const NAME_OF = {}; E.ARCHETYPES.forEach((a) => { NAME_OF[a.key] = a.name; });

const cell = (v) => { let t = String(v == null ? "" : v); if (/^[=+\-@]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
const line = (arr) => arr.map(cell).join(",");

function buildCsv(p) {
  const a = analyse(p), r = a.r, P = a.primary;
  const rows = [];
  const add = (k, v, x, y) => rows.push([k, v, x === undefined ? "" : x, y === undefined ? "" : y]);
  rows.push(["SNAPSHOT", "", "", ""]);
  add("Name", p.first + " " + p.last); add("Email", p.email); add("Phone", p.phone || ""); add("Country", p.country || "");
  add("Completed (Sydney)", a.now.date + " at " + a.now.time); add("Minutes taken", p.minutes);
  add("Primary archetype", r.primary.name + " (" + r.primary.pct + "%)");
  add("Secondary archetype", r.secondary.name + " (" + r.secondary.pct + "%)");
  add("Room to grow", r.lowest.name + " (" + r.lowest.pct + "%)");
  r.ranking.forEach((x, i) => add("Archetype rank " + (i + 1), x.name, x.pct + "%"));
  add("Gets along with most easily", P.pairs.map((x) => NAME_OF[x[0]]).join(", "));
  add("Finds most difficult", P.clashes.map((x) => NAME_OF[x[0]]).join(", "));
  P.growth.forEach((g, i) => add("Biggest bottleneck " + (i + 1), g));
  a.matter.forEach((m, i) => add("Important to them " + (i + 1), m));
  a.pressure.forEach((c) => add(c.q, c.a));
  add("Ready to act in the next 90 days", a.sig.readiness + " of 9");
  add("Believes habits can change with support", a.sig.growth + " of 9");
  add("Most wants different in six months", (p.goal || "").trim());
  rows.push(["", "", "", ""]);
  rows.push(["TRUST AND INTEGRITY (not part of archetype score)", "", "", ""]);
  a.trust.forEach((t) => add(t.text, t.v + " of 9"));
  rows.push(["", "", "", ""]);
  rows.push(["REFLECTION ANSWERS", "", "", ""]);
  a.choices.forEach((c) => add(c.q, c.a));
  rows.push(["", "", "", ""]);
  rows.push(["Question", "Answer (1 strongly disagree, 9 strongly agree)", "Archetype", "Reverse scored"]);
  E.QUESTIONS.forEach((q, i) => rows.push([p.reworded[i] ? q[2] : q[1], p.answers[i], q[0] < 0 ? "Trust and integrity" : NAME_OF[E.ARCHETYPES[q[0]].key], q[3] ? "Yes" : ""]));
  E.CLOSING.forEach((c) => rows.push([c.text, p.closing[c.key], "Closing", ""]));
  return "﻿" + rows.map(line).join("\r\n") + "\r\n";
}
module.exports = { buildCsv };
