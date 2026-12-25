import { HtmlBasePlugin } from "@11ty/eleventy";

// Ergänzt die Einheit nur, wenn eine reine Zahl oder Spanne angegeben ist:
// „6“ wird „6 Portionen“, „12 Stück“ bleibt „12 Stück“.
function mitEinheit(wert, einzahl, mehrzahl) {
  const text = String(wert).trim();
  if (text === "1") return `1 ${einzahl}`;
  return /^\d+([.,]\d+)?(\s*(-|–|bis)\s*\d+)?$/.test(text) ? `${text} ${mehrzahl}` : text;
}

export default function (eleventyConfig) {
  // Passt Links an, falls die Website in einem Unterordner liegt (--pathprefix)
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("bilder");
  for (const pfad of ["README.md", "docs/**", "test/**"]) eleventyConfig.ignores.add(pfad);

  eleventyConfig.addFilter("portionen", (wert) => mitEinheit(wert, "Portion", "Portionen"));
  eleventyConfig.addFilter("zeit", (wert) => mitEinheit(wert, "Minute", "Minuten"));

  eleventyConfig.addCollection("rezepte", (sammlung) =>
    sammlung
      .getFilteredByGlob("rezepte/*.md")
      .sort((a, b) => String(a.data.titel).localeCompare(String(b.data.titel), "de")),
  );

  return {
    // Rezepte sind reiner Text, geschweifte Klammern haben darin keine Sonderbedeutung
    markdownTemplateEngine: false,
  };
}
