"use strict";
// Subscription True-Cost Checker — arithmetic only, on charges the user enters.
// No network, no storage, no upload. Money is handled in integer cents.
// This tool never cancels anything and never claims a saving.

var PERIODS_PER_YEAR = { weekly: 52, monthly: 12, quarterly: 4, yearly: 1 };

function toCents(v) {
  var n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

function flagFor(lastUsed) {
  if (lastUsed === "never" || lastUsed === "over90") return "REVIEW FIRST";
  if (lastUsed === "31to90") return "CHECK";
  return "IN USE";
}

function compute(items) {
  if (!Array.isArray(items) || items.length === 0) return { ok: false, error: "Add at least one subscription." };
  if (items.length > 50) return { ok: false, error: "This page checks up to 50 subscriptions at a time." };
  var rows = [];
  var annualTotal = 0, flaggedAnnual = 0;
  for (var i = 0; i < items.length; i++) {
    var it = items[i] || {};
    var cents = toCents(it.amount);
    if (cents === null) return { ok: false, error: "Every charge must be a number above 0." };
    if (!Object.prototype.hasOwnProperty.call(PERIODS_PER_YEAR, it.period)) return { ok: false, error: "Every charge needs a billing period: weekly, monthly, quarterly, or yearly." };
    if (["week", "month", "31to90", "over90", "never"].indexOf(it.lastUsed) === -1) return { ok: false, error: "Every charge needs a last-used answer." };
    var annual = cents * PERIODS_PER_YEAR[it.period];
    var flag = flagFor(it.lastUsed);
    annualTotal += annual;
    if (flag === "REVIEW FIRST") flaggedAnnual += annual;
    rows.push({ name: String(it.name || "Subscription " + (i + 1)).slice(0, 80), annualCents: annual, monthlyCents: Math.round(annual / 12), flag: flag });
  }
  var verdict = flaggedAnnual > 0 ? "REVIEW THE FLAGGED ONES FIRST" : "NO FLAGGED CHARGES IN THIS LIST";
  return { ok: true, rows: rows, annualCents: annualTotal, monthlyCents: Math.round(annualTotal / 12), flaggedAnnualCents: flaggedAnnual, verdict: verdict };
}

function fmt(cents) {
  var sign = cents < 0 ? "-" : "";
  var abs = Math.abs(cents);
  return sign + "$" + Math.floor(abs / 100).toLocaleString("en-US") + "." + String(abs % 100).padStart(2, "0");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { compute: compute, fmt: fmt, toCents: toCents, flagFor: flagFor };
}
