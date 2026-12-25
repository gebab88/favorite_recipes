// Gilt für alle Rezepte in diesem Ordner. Zum Hinzufügen eines Rezepts
// muss hier nichts geändert werden.
import fs from "node:fs";

export default {
  layout: "rezept.njk",
  permalink({ page }) {
    return `/rezepte/${this.slugify(page.fileSlug)}/`;
  },
  // Prüft die Angaben im Kopf jeder Rezeptdatei
  eleventyDataSchema({ titel, bild, page }) {
    const fehler = (text) => {
      throw new Error(`${page.inputPath}: ${text}`);
    };
    if (!titel) fehler("Es fehlt der Titel. Ergänze oben in der Datei eine Zeile wie „titel: Apfelstrudel“.");
    if (!bild) return;
    if (!/\.(jpe?g|png|webp)$/i.test(bild)) fehler(`Das Foto „${bild}“ muss eine JPG-, PNG- oder WebP-Datei sein.`);
    // Namen exakt vergleichen: Der Mac ignoriert Groß- und Kleinschreibung, Webserver nicht
    if (!fs.readdirSync("bilder").includes(bild)) {
      fehler(`Das Foto „${bild}“ liegt nicht im Ordner bilder/. Achte auch auf Groß- und Kleinschreibung.`);
    }
  },
};
