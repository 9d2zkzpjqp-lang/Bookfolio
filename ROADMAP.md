# Bookfolio – Roadmap

## Entwicklungsstand rc11-dev

- [x] Kontotrennung, seitenweiser Abruf, Sicherungsimport nach Identität und lokale Speicherkontrollen.
- [x] Status, Jahresstatistik, halbe Bewertungen, erstes Zitat, Ersatzcover und Tastatursteuerung.
- [x] Fachmodule für Daten, Sicherungen, Anmeldung, Bücher, Statistik, Dialoge und Rezensionslinks.
- [x] Versionsgeprüfte Buchänderungen, Entwürfe mit manueller Wiederaufnahme und automatisierte Prüfungen.
- [x] Katalog- und Textkorrekturen sowie erste adaptive Überarbeitung der Oberfläche.

## Vor einer Freigabe

- [ ] P0. Mit zwei echten Testkonten auf einer getrennten Supabase-Instanz Kontowechsel, abgelaufene Sitzungen, Konflikte, Teilausfälle und Löschungen testen. Wiederherstellung gegen einen vollständigen Export vergleichen.
- [ ] P1. Aktualisierung einer installierten rc10-PWA in Safari mit bestehender Anmeldung, Offline-Start und Rückkehr ins Netz prüfen. Gerätespeicher und längere Ausfälle testen.
- [ ] P1. iPhone, iPad und Mac mit großer Schrift, VoiceOver und Bildschirmtastatur prüfen. Statusverhalten, Navigation und Gestaltung anhand der Vergleichsansichten abstimmen.
- [ ] P1. Echte anonymisierte Yomu- und Notulator-Beispiele und Katalogtreffer aus verschiedenen Ausgaben beurteilen.

## Weitere Entwicklung

- [ ] P1. Belastungstests, Offline-Start mit Authentifizierung und langlebige Warteschlange auch für Zitate und Löschungen evaluieren.
- [ ] P2. Weitere Ansichten aus app.js lösen, automatische Ausgabenzuordnung anhand der Katalogtests verfeinern und individuelle Rezensionslinks prüfen.
- [ ] Version 1.0 erst nach dokumentiertem Wiederherstellungs- und Aktualisierungstest und ausdrücklicher Freigabe.
- [ ] Anschließend SwiftUI-Prototyp mit Supabase auf macOS erproben. CloudKit gesondert bewerten, bevor eine Migration geplant wird.
