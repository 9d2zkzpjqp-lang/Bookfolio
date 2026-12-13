# Bookfolio entwickeln

Bookfolio ist eine persönliche Bibliothek für iPhone, iPad und Mac. Cover, Lesefortschritt und eigene Gedanken haben Vorrang. Warme Papierfarben, zurückhaltende Schrift und ausreichend große Bedienelemente erhalten.

## Zusammenarbeit

- Auf Deutsch und auf dem iPhone gut lesbar antworten. Diktatfehler aus dem Zusammenhang klären. Bei mehrdeutigen Änderungen mit Auswirkungen auf die Daten nachfragen.
- Screenshots einer Ansicht, Bildschirmgröße und Bedienfolge zuordnen. Weitere Ansichten mit denselben Komponenten mitprüfen.
- Bestehende Funktionen erhalten und den vereinbarten Umfang beachten. Neue Abhängigkeiten begründen.
- Vor der Arbeit Branch, Commit und lokale Änderungen prüfen. Auf einem eigenen Entwicklungsbranch arbeiten. Main, produktive Datenbank und Veröffentlichung nur im ausdrücklichen Auftrag ändern.

## Daten und Tests

- Persönliche Bibliotheken, Anmeldedaten, private Screenshots und administrative Schlüssel aus Tests und Git heraushalten. Die enthaltene Konfiguration verweist auf den echten Dienst. Für Tests die isolierte Umgebung aus tests/browser.cjs verwenden.
- RLS, Kontotrennung, bisherige IDs und Sicherungen erhalten. Migrationen getrennt mit Rückweg dokumentieren. Unklare Altbestände niemals automatisch einem Konto zuweisen.
- In der statischen PWA neue Importe versionieren und im Service Worker ergänzen. Keine Build-Pflicht für die Anwendung einführen.
- Node 24, npm ci, npm run check. Für Fehler reproduzierbare Regressionstests ergänzen. Browseränderungen in 390, 820 und 1440 Pixel Breite prüfen. Echte Apple-Tests separat kennzeichnen.
- REVIEW.md mit Befunden und Grenzen aktualisieren. Änderungen unter Unveröffentlicht in CHANGELOG.md eintragen. Im Abschlussbericht Prüfungen, Auswirkungen auf Daten und ausstehende Entscheidungen nennen.
