#!/usr/bin/env node
/**
 * Syncs previous-year question papers index from PassVitian (https://passvitian.in/papers)
 * into ./papers.json for Campus Saathi offline-capable search & browsing.
 *
 * Usage:
 *   node scripts/sync-papers.js
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

const SOURCE_API = "https://passvitian.in/api/list-papers";
const OUTPUT_PATH = path.resolve(__dirname, "..", "papers.json");

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: 20000 }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} from ${url}`));
      }
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
        } catch (err) {
          reject(new Error(`Invalid JSON from ${url}: ${err.message}`));
        }
      });
    });
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error(`Request timed out for ${url}`));
    });
  });
}

function inferFormat(item) {
  if (item.format) return String(item.format).toLowerCase();
  const url = String(item.secure_url || "");
  const match = url.match(/\.([a-z0-9]+)(?:\?|#|$)/i);
  if (match) return match[1].toLowerCase();
  return item.resource_type === "raw" ? "pdf" : "image";
}

function normalizePaper(item) {
  const url = String(item.secure_url || "").trim();
  if (!url) return null;
  const rawCode = String(item.subjectCode || "").trim();
  const subjectCode = rawCode.toUpperCase();
  const subjectName = String(item.subjectName || "").trim();
  const paperType = String(item.paperType || "").trim().toUpperCase();
  const paperName = String(item.paperName || "").trim();
  const format = inferFormat(item);
  const resourceType = String(item.resource_type || (format === "pdf" ? "raw" : "image")).trim();

  return {
    id: String(item.id || url).trim(),
    url,
    format,
    resourceType,
    subjectCode,
    subjectName,
    paperType,
    paperName
  };
}

async function main() {
  const payload = await fetchJson(SOURCE_API);
  const rawList = Array.isArray(payload && payload.papers) ? payload.papers : [];
  if (rawList.length === 0) {
    throw new Error("Received empty papers list from source API");
  }

  const seen = new Set();
  const papers = [];
  for (const item of rawList) {
    const normalized = normalizePaper(item);
    if (!normalized) continue;
    const dedupeKey = `${normalized.id}|${normalized.url}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    papers.push(normalized);
  }

  papers.sort((a, b) => {
    const codeCmp = a.subjectCode.localeCompare(b.subjectCode);
    if (codeCmp !== 0) return codeCmp;
    const typeCmp = a.paperType.localeCompare(b.paperType);
    if (typeCmp !== 0) return typeCmp;
    return b.paperName.localeCompare(a.paperName);
  });

  const out = {
    updatedAt: new Date().toISOString(),
    source: "https://passvitian.in/papers",
    count: papers.length,
    papers
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(out), "utf8");
  const sizeKb = (fs.statSync(OUTPUT_PATH).size / 1024).toFixed(1);
  console.log(`Synced ${papers.length} papers to ${OUTPUT_PATH} (${sizeKb} KB)`);
}

main().catch((err) => {
  console.error("Failed to sync papers:", err.message || err);
  process.exit(1);
});
