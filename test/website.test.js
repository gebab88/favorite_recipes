// Baut die Website in einem temporären Ordner mit eigenen Testrezepten,
// damit die Tests unabhängig von den echten Rezepten sind.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const projekt = path.resolve(import.meta.dirname, "..");
const ordner = [];
after(() => ordner.forEach((o) => fs.rmSync(o, { recursive: true, force: true })));

function baue(rezepte, bilder = []) {
  const ziel = fs.mkdtempSync(path.join(os.tmpdir(), "rezepte-"));
  ordner.push(ziel);
  for (const teil of ["package.json", "eleventy.config.js", "index.njk", "_includes", "css", "rezepte/rezepte.11tydata.js"]) {
    const quelle = path.join(projekt, teil);
    if (fs.existsSync(quelle)) fs.cpSync(quelle, path.join(ziel, teil), { recursive: true });
  }
  fs.symlinkSync(path.join(projekt, "node_modules"), path.join(ziel, "node_modules"));
  fs.mkdirSync(path.join(ziel, "rezepte"), { recursive: true });
  fs.mkdirSync(path.join(ziel, "bilder"));
  for (const [name, text] of Object.entries(rezepte)) fs.writeFileSync(path.join(ziel, "rezepte", name), text);
  for (const name of bilder) fs.writeFileSync(path.join(ziel, "bilder", name), "bild");

  const lauf = spawnSync(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs"], { cwd: ziel, encoding: "utf8" });
  return {
    ok: lauf.status === 0,
    ausgabe: lauf.stdout + lauf.stderr,
    seite: (datei) => fs.readFileSync(path.join(ziel, "_site", datei), "utf8"),
    gibtEs: (datei) => fs.existsSync(path.join(ziel, "_site", datei)),
  };
}

const strudel = `---
titel: Apfelstrudel
portionen: 6
zeit: 90 Minuten
---
## Zutaten
- 1 kg Äpfel

## Zubereitung
1. Äpfel schälen.
`;

test("Übersicht listet alle Rezepte alphabetisch und verlinkt sie", () => {
  const w = baue({
    "zwiebelkuchen.md": "---\ntitel: Zwiebelkuchen\n---\n",
    "apfelstrudel.md": strudel,
    "aepfel.md": "---\ntitel: Äpfel im Schlafrock\n---\n",
  });
  assert.ok(w.ok, w.ausgabe);
  const html = w.seite("index.html");
  const stellen = ["Äpfel im Schlafrock", "Apfelstrudel", "Zwiebelkuchen"].map((t) => html.indexOf(t));
  assert.ok(stellen.every((s) => s > -1), html);
  assert.deepEqual(stellen, [...stellen].sort((a, b) => a - b));
  assert.match(html, /href="\/rezepte\/apfelstrudel\/"/);
  assert.match(html, /<h1>Meine Lieblingsrezepte<\/h1>/);
  assert.match(html, /<html lang="de">/);
});

test("Rezeptseite zeigt alle Angaben", () => {
  const w = baue({ "apfelstrudel.md": strudel });
  assert.ok(w.ok, w.ausgabe);
  const html = w.seite("rezepte/apfelstrudel/index.html");
  assert.match(html, /<h1>Apfelstrudel<\/h1>/);
  assert.match(html, /6 Portionen/);
  assert.match(html, /90 Minuten/);
  assert.match(html, /<ul>\s*<li>1 kg Äpfel<\/li>/);
  assert.match(html, /<ol>\s*<li>Äpfel schälen\.<\/li>/);
  assert.match(html, /<a[^>]*href="\/"[^>]*>[^<]*Alle Rezepte/);
});

test("Fehlende freiwillige Angaben werden weggelassen", () => {
  const w = baue({ "brot.md": "---\ntitel: Brot\n---\nText\n" });
  assert.ok(w.ok, w.ausgabe);
  const html = w.seite("rezepte/brot/index.html");
  assert.match(html, /<h1>Brot<\/h1>/);
  assert.doesNotMatch(html, /<img|class="angaben"|undefined|Portion/);
});

test("Foto erscheint auf der Rezeptseite und wird mitkopiert", () => {
  const w = baue({ "brot.md": "---\ntitel: Brot\nbild: brot.jpg\n---\nText\n" }, ["brot.jpg"]);
  assert.ok(w.ok, w.ausgabe);
  assert.match(w.seite("rezepte/brot/index.html"), /<img src="\/bilder\/brot\.jpg" alt="Brot"/);
  assert.ok(w.gibtEs("bilder/brot.jpg"));
});

test("Umlaute und Leerzeichen im Dateinamen ergeben eine saubere Adresse", () => {
  // macOS kann Umlaute zerlegt speichern (a + Trema), deshalb beide Schreibweisen
  for (const form of ["NFC", "NFD"]) {
    const w = baue({ ["Omas Käsekuchen.md".normalize(form)]: "---\ntitel: Omas Käsekuchen\n---\n" });
    assert.ok(w.ok, w.ausgabe);
    assert.ok(w.gibtEs("rezepte/omas-kaesekuchen/index.html"), `${form}: ${w.ausgabe}`);
    assert.match(w.seite("index.html"), /href="\/rezepte\/omas-kaesekuchen\/"/);
  }
});

test("Portionen und Zeit werden sinnvoll ergänzt", () => {
  const faelle = [
    ["portionen: 1", "1 Portion<"],
    ["portionen: 4-6", "4-6 Portionen<"],
    ["portionen: 12 Stück", "12 Stück<"],
    ["zeit: 45", "45 Minuten<"],
    ["zeit: 1,5 Stunden", "1,5 Stunden<"],
  ];
  const w = baue(Object.fromEntries(faelle.map(([zeile], i) => [`r${i}.md`, `---\ntitel: R${i}\n${zeile}\n---\n`])));
  assert.ok(w.ok, w.ausgabe);
  faelle.forEach(([, erwartet], i) => assert.ok(w.seite(`rezepte/r${i}/index.html`).includes(erwartet), erwartet));
});

test("Ohne Rezepte wird die Übersicht trotzdem gebaut", () => {
  const w = baue({});
  assert.ok(w.ok, w.ausgabe);
  assert.match(w.seite("index.html"), /Noch keine Rezepte\./);
});

test("Fehlender Titel bricht mit verständlicher Meldung ab", () => {
  const w = baue({ "brot.md": "---\nzeit: 45\n---\nText\n" });
  assert.equal(w.ok, false);
  assert.match(w.ausgabe, /rezepte\/brot\.md: Es fehlt der Titel/);
});

test("Fehlendes Foto bricht mit verständlicher Meldung ab", () => {
  // brot.jpg statt Brot.jpg: fällt auf dem Mac nicht auf, online wäre das Bild kaputt
  const w = baue({ "brot.md": "---\ntitel: Brot\nbild: brot.jpg\n---\nText\n" }, ["Brot.jpg"]);
  assert.equal(w.ok, false);
  assert.match(w.ausgabe, /rezepte\/brot\.md: Das Foto „brot\.jpg“ liegt nicht im Ordner bilder/);
});

test("HEIC-Fotos werden abgelehnt, weil viele Browser sie nicht anzeigen", () => {
  const w = baue({ "brot.md": "---\ntitel: Brot\nbild: brot.HEIC\n---\nText\n" }, ["brot.HEIC"]);
  assert.equal(w.ok, false);
  assert.match(w.ausgabe, /rezepte\/brot\.md: Das Foto „brot\.HEIC“ muss eine JPG-, PNG- oder WebP-Datei sein/);
});
