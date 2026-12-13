# Bookfolio

Persönliche Bibliothek als statische PWA für Bücher, Lesestatus, Bewertungen, Notizen und Zitate. **V0.8.0-rc18 · Lesejournal Klassik**

## Bedienung

- Neben **Bibliothek** zwischen Covern und Liste wechseln. Bookfolio merkt sich die Ansicht auf diesem Gerät.
- Unter **Mehr → Darstellung → Lesefortschritt anzeigen** lässt sich der Fortschritt pro Gerät einschalten. Bei „Lese ich“ und bekannter Seitenzahl erscheint dann ein Balken in der Bibliothek. Im Buch den Regler verschieben oder die Seitenzahl direkt eingeben. Ausschalten lässt die gespeicherte Seite unverändert.
- Über **Neu** in Apple Books und Open Library suchen, die ISBN verwenden oder selbst einen Eintrag anlegen. Google Books ergänzt die Suche. Externe Dienste erhalten bibliografische Suchanfragen.
- Im Buch den Lesestatus auswählen. Für die Jahresstatistik zählen abgeschlossene Bücher mit passendem Enddatum. Beim Statuswechsel bleibt ein früheres Enddatum erhalten.
- Über **Buchmenü → Cover einpassen** die Darstellung auf diesem Gerät wählen. „Automatisch“ prüft bei quadratischen Bildern, ob sich leere Seitenränder entfernen lassen. „Rahmen füllen“ vergrößert das Bild und kann Randbereiche abschneiden. „Original“ zeigt das vollständige Bild. Die Wahl gilt nur für das aktuelle Konto, Buch und Cover. Der gespeicherte Bildlink bleibt erhalten.
- Unter **Buchmenü → Cover & Buchdaten ergänzen** den Vorschlag prüfen. Die Sammelsuche bearbeitet bis zu zwölf Bücher. Eine fehlende ISBN wird dabei nicht geraten.
- Zitate direkt am Buch eingeben oder über Yomu-Markdown und deutschsprachige Notulator-TXT-Einzelausgaben importieren.
- Unter **Mehr → Datensicherung → Komplett sichern** Bücher und Zitate als JSON sichern. Dateien enthalten private Texte im Klartext. Cover sind als Verweise enthalten. Der reine Bücherexport enthält keine Zitate.

## Daten und Wiederherstellung

Die Wiederherstellung ergänzt fehlende IDs. Sie ersetzt keinen bestehenden Datensatz. Für eine exakte Wiederherstellung einen leeren, isolierten Bestand verwenden. Der normale Bücherimport prüft zusätzlich bibliografische Ähnlichkeit. Vor einer Umstellung eine vollständige Sicherung aus der bisherigen Version herunterladen und getrennt aufbewahren.

Supabase ist für angemeldete Konten maßgeblich. Eine bestätigte Kopie von Büchern und Zitaten liegt pro Benutzer im Browserspeicher. Bei nicht bestätigten Buchänderungen unter **Einstellungen → Synchronisation** den Entwurf sichern, abgleichen oder bewusst verwerfen. Ein Konflikt zeigt die unterschiedlichen Feldwerte. Zitate und Löschungen benötigen bei Cloud-Nutzung eine Verbindung. Auf gemeinsam genutzten Geräten nach Gebrauch abmelden. Die lokale Ablage ist nicht verschlüsselt.

Vorhandene unzugeordnete Daten bleiben in ihren bisherigen Speicherplätzen. Eindeutig zugeordnete Altbestände können als Rettungskopie erscheinen. Browserdaten erst nach gesicherter Wiederherstellung löschen.

## Entwicklung und Prüfung

Die App läuft direkt über HTTPS oder localhost ohne Build. Die mitgelieferte config.js verweist auf den realen Dienst. Für eine manuelle Testkopie in einem getrennten Verzeichnis und Browserprofil die Konfiguration durch `window.BOOKSHELF_CONFIG = {useDemoData:true, previewMode:true};` ersetzen. Die automatisierten Tests ersetzen sie selbst.

Mit Node 24 im Projektverzeichnis ausführen.

```sh
npm ci
npx playwright install chromium
npm run check
```

Alternativ verweist die Umgebungsvariable CHROMIUM auf eine vorhandene Chromium-Datei. Einzelprüfungen sind npm test, npm run test:db und npm run test:browser. SCREENSHOTS kann beim Browserlauf ein Ausgabeziel außerhalb des Projekts angeben.

Die Datenbanktests laden schema.sql, quotes-migration.sql und metadata-migration.sql in flüchtiges PostgreSQL mit simulierter Authentifizierung. Die Version benötigt keine neue SQL-Migration. Historische Update-Anleitungen gelten nur für die dort genannten Versionen.

Weitere Hinweise enthalten ROADMAP.md, REVIEW.md, CHANGELOG.md und AGENTS.md.
