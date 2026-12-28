// Testy przełącznika wstrzymania (tools/pauza.mjs) na katalogach tymczasowych. Uruchomienie: node --test tools/pauza.test.mjs
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { pauza, zdaniePauzy } from "./pauza.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const repo = (tresc) => {
  const root = mkdtempSync(path.join(tmpdir(), "pauza-"));
  mkdirSync(path.join(root, "data"));
  if (tresc !== undefined) writeFileSync(path.join(root, "data", "pauza.json"), tresc);
  return root;
};

test("brak pliku: publikacje idą", () => {
  assert.equal(pauza(repo()), null);
});

test("wstrzymane true: pauza z datą i powodem", () => {
  const p = pauza(repo(JSON.stringify({ wstrzymane: true, od: "2026-12-28", powod: "Zakaz właściciela." })));
  assert.deepEqual(p, { od: "2026-12-28", powod: "Zakaz właściciela." });
  assert.match(zdaniePauzy(p), /WSTRZYMANE DO ODWOŁANIA \(od 2026-12-28\): Zakaz właściciela\./);
});

test("wstrzymane false: publikacje idą", () => {
  assert.equal(pauza(repo(JSON.stringify({ wstrzymane: false, od: "2026-12-28" }))), null);
});

test("uszkodzony plik albo brak pola wstrzymuje (wznawia tylko wyraźne false)", () => {
  assert.ok(pauza(repo("{ nie json")));
  assert.ok(pauza(repo("{}")));
  assert.ok(pauza(repo(JSON.stringify({ wstrzymane: "false" }))));
});

// Bramka musi być w obu wejściach publikacji: gdyby ktoś ją usunął, test to pokaże.
test("publikator Instagrama i LinkedIna pytają o wstrzymanie przed publikacją", () => {
  const run = readFileSync(path.join(ROOT, "tools", "run.mjs"), "utf8");
  assert.ok(run.indexOf("pauza(ROOT)") > 0 && run.indexOf("pauza(ROOT)") < run.indexOf("select(await loadQueue()"), "run.mjs: bramka przed wyborem postów");
  const li = readFileSync(path.join(ROOT, "tools", "linkedin.mjs"), "utf8");
  const start = li.indexOf("export async function publikujLinkedIn");
  assert.ok(li.indexOf("pauza()", start) > start && li.indexOf("pauza()", start) < li.indexOf("idKanalu()", start), "linkedin.mjs: bramka przed Bufferem");
});
