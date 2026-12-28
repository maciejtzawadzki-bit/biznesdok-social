// Wstrzymanie publikacji do odwołania (data/pauza.json). Gdy `wstrzymane` jest true, publikator (run.mjs, linkedin.mjs)
// niczego nie publikuje ani nie przekazuje do Buffera, a plan tygodnia (tryby 2 i 3 w CLAUDE.md) nie dokłada postów.
// Powód: 15.12.2026 wstrzymano tylko ówczesne posty (planned -> vetoed), a piątkowy plan 25.12 ułożył nowe
// i 28.12 dwa z nich wyszły mimo zakazu właściciela. Przełącznik zmienia wyłącznie właściciel (PR).
// Plik nieczytelny albo uszkodzony też wstrzymuje: lepiej dzień bez posta niż post wbrew zakazowi.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function pauza(root = ROOT) {
  const plik = path.join(root, "data", "pauza.json");
  if (!existsSync(plik)) return null;
  try {
    const dane = JSON.parse(readFileSync(plik, "utf8"));
    return dane?.wstrzymane === false ? null : { od: dane?.od ?? null, powod: dane?.powod ?? "wstrzymane przez właściciela" };
  } catch (blad) {
    return { od: null, powod: `data/pauza.json nie da się odczytać (${blad.message}); do wyjaśnienia nic nie wychodzi.` };
  }
}

export function zdaniePauzy(p) {
  return `PUBLIKACJE WSTRZYMANE DO ODWOŁANIA${p.od ? ` (od ${p.od})` : ""}: ${p.powod} Nic nie publikuję i nic nie przekazuję do Buffera.`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const p = pauza();
  console.log(p ? zdaniePauzy(p) : "Publikacje nie są wstrzymane.");
}
