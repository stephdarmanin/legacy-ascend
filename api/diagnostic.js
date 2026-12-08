/* POST /api/diagnostic
   Receives a completed archetype diagnostic from /diagnostic and emails the results to hello@stephdarmanin.com only.
   The participant is never sent their results. Uses Resend (https://resend.com). No dependencies.

   Environment variables (set in Vercel > Project > Settings > Environment Variables):
     RESEND_API_KEY   required. Create at resend.com > API Keys.
     TO_EMAIL         optional. Defaults to hello@stephdarmanin.com.
     SHEET_WEBHOOK_URL optional. Google Apps Script web app URL that adds each participant to a sheet (see OUTSTANDING.md).
     SHEET_SECRET     optional. Same secret as in the Apps Script.
     FROM_EMAIL       optional. Defaults to Resend's test sender "Legacy Ascend <onboarding@resend.dev>", which can only
                      deliver to the email address the Resend account was created with. Once the domain is verified in
                      Resend, set this to e.g. "Legacy Ascend <diagnostic@stephdarmanin.com>". */
"use strict";
const E = require("../js/diagnostic-engine.js");
const { buildReportHtml, buildEmailHtml, buildEmailText } = require("./_report.js");
const { buildClientHtml } = require("./_client.js");
const { buildCsv } = require("./_csv.js");

const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const clean = (s) => s.replace(/[\r\n]+/g, " ");

function validate(b) {
  if (!b || typeof b !== "object") return null;
  const p = {
    first: clean(str(b.first, 80)), last: clean(str(b.last, 80)), email: clean(str(b.email, 160)),
    phone: clean(str(b.phone, 40)), country: E.COUNTRIES.indexOf(str(b.country, 80)) >= 0 ? str(b.country, 80) : "", goal: str(b.goal, 600),
    minutes: int(b.minutes, 0, 600) ? b.minutes : 1,
  };
  if (!p.country) return null;
  if (!p.first || !p.last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return null;
  if (!Array.isArray(b.answers) || b.answers.length !== E.QUESTIONS.length || !b.answers.every((v) => int(v, 1, E.SCALE_MAX))) return null;
  p.answers = b.answers;
  p.reworded = Array.isArray(b.reworded) && b.reworded.length === E.QUESTIONS.length ? b.reworded.map(Boolean) : E.QUESTIONS.map(() => false);
  p.choices = {}; p.choiceReworded = {};
  for (const c of E.CHOICES) {
    const v = b.choices && b.choices[c.key];
    if (!int(v, 1, c.options.length)) return null;
    p.choices[c.key] = v; p.choiceReworded[c.key] = !!(b.choiceReworded && b.choiceReworded[c.key]);
  }
  const cl = b.closing || {};
  if (!int(cl.readiness, 1, E.SCALE_MAX) || !int(cl.growth, 1, E.SCALE_MAX)) return null;
  p.closing = { readiness: cl.readiness, growth: cl.growth };
  return p;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false, error: "Method not allowed" }); }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (body && body.website) return res.status(200).json({ ok: true }); /* honeypot: pretend success, send nothing */
  const p = validate(body);
  if (!p) return res.status(400).json({ ok: false, error: "Invalid submission" });

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error("RESEND_API_KEY is not set"); return res.status(500).json({ ok: false, error: "Email is not configured" }); }

  const fullName = p.first + " " + p.last;
  const base = fullName.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "Participant";
  let payload;
  try {
    payload = {
      from: process.env.FROM_EMAIL || "Legacy Ascend <onboarding@resend.dev>",
      to: [process.env.TO_EMAIL || "hello@stephdarmanin.com"],
      reply_to: p.email,
      subject: "Archetype Diagnostic - " + fullName,
      html: buildEmailHtml(p),
      text: buildEmailText(p),
      attachments: [
        { filename: "Coach-Report-" + base + ".html", content: Buffer.from(buildReportHtml(p), "utf8").toString("base64") },
        { filename: "Client-Report-" + base + ".html", content: Buffer.from(buildClientHtml(p), "utf8").toString("base64") },
        { filename: "Diagnostic-Data-" + base + ".csv", content: Buffer.from(buildCsv(p), "utf8").toString("base64") },
      ],
    };
  } catch (e) { console.error("Report build failed", e); return res.status(500).json({ ok: false, error: "Could not build report" }); }

  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!r.ok) { console.error("Resend error", r.status, await r.text()); return res.status(502).json({ ok: false, error: "Email failed" }); }
  } catch (e) { console.error("Resend request failed", e); return res.status(502).json({ ok: false, error: "Email failed" }); }
  /* Optional: add a row to a Google Sheet (email list). Never blocks or fails the submission. */
  const hook = process.env.SHEET_WEBHOOK_URL;
  if (hook) {
    try {
      const rr = E.computeResults(p.answers);
      await fetch(hook, { method: "POST", headers: { "Content-Type": "text/plain" }, redirect: "follow", signal: AbortSignal.timeout(6000),
        body: JSON.stringify({ secret: process.env.SHEET_SECRET || "", date: new Date().toISOString(), first: p.first, last: p.last, email: p.email, phone: p.phone, country: p.country, primary: rr.primary.name, secondary: rr.secondary.name }) });
    } catch (e) { console.error("Sheet log failed", e); }
  }
  return res.status(200).json({ ok: true });
};
