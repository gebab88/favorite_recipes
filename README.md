# Georgs Lieblingsrezepte

Eine einfache Website, die aus einer Textdatei pro Rezept entsteht.

Online: https://gebab88.github.io/favorite_recipes/

## Rezept hinzufügen

1. Im Ordner `rezepte/` eine vorhandene Datei wie `new-york-cheesecake.md` kopieren und
   umbenennen, zum Beispiel in `apfelstrudel.md`. Der Dateiname wird zur Adresse der Seite.
2. Oben zwischen den Strichen die Angaben ausfüllen:

   ```
   ---
   titel: Apfelstrudel
   portionen: 6
   zeit: 90 Minuten
   bild: apfelstrudel.jpg
   ---
   ```

   Nur `titel` ist Pflicht. Zeilen, die du nicht brauchst, löschst du. Enthält ein Titel
   einen Doppelpunkt, setz ihn in Anführungszeichen: `titel: "Kuchen: der beste"`.
3. Darunter Zutaten und Zubereitung schreiben, wie in der kopierten Datei.

In der Übersicht erscheint das Rezept automatisch.

## Foto hinzufügen

Das Foto als JPG, PNG oder WebP in den Ordner `bilder/` legen und den Dateinamen bei `bild`
eintragen. Handyfotos vorher auf etwa 1600 Pixel Breite verkleinern, damit die Seite
schnell lädt. Sie enthalten oft auch den Aufnahmeort, den du vor dem Veröffentlichen
entfernen solltest.

## Vorschau und fertige Website

```
npm install      einmalig, vor dem ersten Start
npm start        Vorschau auf http://localhost:8080, beenden mit Ctrl+C
npm run build    erzeugt die fertige Website im Ordner _site/
npm test         prüft, ob alles funktioniert
```

## Online stellen

Jede Änderung, die auf GitHub im Zweig `main` landet, geht automatisch online. Das dauert
meist ein bis zwei Minuten:

```
git add rezepte bilder
git commit -m "Neues Rezept"
git push
```
