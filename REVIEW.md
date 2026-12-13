# Bookfolio – Technischer Review

## Cover und Seiteneingabe · unveröffentlicht

Die Lesekarten, das Raster, die Liste und der Buchkopf verwenden dieselbe Darstellung. Bei quadratischen Apple-Miniaturen prüft die App bei Bedarf eine andere Größenvariante derselben Bildadresse. Die automatische Randprüfung für Bilder bis 2048 Pixel Kantenlänge setzt transparente Außenstreifen oder gleichfarbige Außenstreifen mit symmetrischen, durchgehenden Kanten voraus. Sie ist eine Heuristik. Für externe Bilder kann eine weitere anonyme Anfrage nötig sein. Bei gesperrter Analyse bleibt das Original sichtbar. Manuelles Füllen beschneidet das Bild mittig. Das Gerät speichert die Wahl unter einem Hash aus Konto, Buch-ID und Bildadresse. Es gibt keine Änderung am Buchdatensatz.

Chromium-Prüfung mit simulierten Quellen und Beispieldaten. Der Test zählt die sichtbaren farbigen Bildzeilen im gerenderten Cover. Das konkrete Bild aus der privaten Bibliothek und die iOS-Tastatur wurden nicht geprüft.

## Lesekarten, Kurzinhalt und Fortschritt · rc17

Die Coverrahmen sind bei 390 CSS-Pixeln 90 × 135 Pixel groß. Quadratische Bilder bis 2048 Pixel Kantenlänge werden nur vergrößert, wenn die äußeren Sechstel vollständig transparent sind. Für externe HTTPS-Bilder kann hierzu eine weitere anonyme Anfrage an dieselbe Bildadresse nötig sein. Die Erkennung wird für bis zu 50 Adressen im Arbeitsspeicher zwischengespeichert. Ohne Lesefreigabe durch den Bildserver oder bei undurchsichtigen Rändern bleibt das vollständige Cover erhalten. Gespeicherte Coverlinks ändern sich nicht.

Ein ResizeObserver misst die ungekürzte Absatzhöhe. Bei Standardschrift zeigt die Vorschau acht Zeilen mit 17 Pixel Schriftgröße und 1,6-fachem Zeilenabstand. In Chromium bei 390 Pixeln Breite beträgt die Höhe des Fortschrittsbereichs im Beispiel 123 statt 169 Pixel, ohne Regler 21 statt 49 Pixel. Regler und Eingabe bleiben jeweils 44 Pixel hoch. Vergleich mit Beispieldaten bei 320, 390, 820 und 1440 Pixeln, ohne Gerätetest in Safari.

## Optionaler Lesefortschritt · rc16

Die Einstellung bleibt lokal im Browser. Nur eine bestätigte Seitenänderung am Buch nutzt die bestehende Speicherung und Synchronisation. Die Anzeige lässt sich ohne Änderung der Buchdaten deaktivieren. Bei unbekannter Seitenzahl entfällt der Regler.

Die Browserprüfung umfasst die Voreinstellung, beide Schalterstellungen nach dem Neuladen, Bücher mit und ohne Seitenzahl, die Vorschau beim Ziehen, die genaue Eingabe sowie den Abgleich mit einem simulierten Supabase-Client. Sichtprüfung mit Beispieldaten in Chromium bei 320, 390, 820 und 1440 Pixeln. Touch-Bedienung unter iOS und produktive Synchronisation bleiben ungeprüft.

## Kompakter Buchkopf · rc15

Der Browsertest prüft fünf leere Sterne mit zugänglicher Beschriftung sowie die Zahlenangabe bei bewerteten Büchern. Die Statusauswahl bleibt ein natives Auswahlfeld. tests/browser.cjs prüft bei 320, 390, 820 und 1440 CSS-Pixeln alle fünf Statuswechsel, die Position unter der Bewertung, die Mindesthöhe von 44 Pixeln und die Fortschrittsanzeige. Bei 390 Pixeln wächst die Coverbreite auf 148 Pixel, bei 320 bleibt sie zum Schutz langer Titel bei 86 Pixeln. Sichtprüfung in Chromium mit Beispieldaten, iOS Safari auf einem echten Gerät bleibt offen.

## Cover in der Buchansicht · rc14

Bei 390 CSS-Pixeln Bildschirmbreite wächst das Cover von knapp 90 auf rund 133 Pixel. tests/browser.cjs prüft bei 320 und 390 Pixeln die Breite von Cover und Titelspalte sowie den Wortumbruch. Die Sichtprüfung in Chromium mit „Kin“ und einem langen Titel ersetzt keinen Gerätetest in Safari.

## Mobile Bibliothek und Buchtitel · rc13

Die zweizeilige Leiste aus rc12 beanspruchte zu viel Höhe. tests/browser.cjs prüft die kompakte Auswahl und den Wechsel zurück zu „Alle“. Im Buch orientierte sich die Titelgröße am Fenster, obwohl das Cover einen Teil der Breite belegt. Bei langen Wörtern richtet sie sich jetzt nach der Textspalte. Sehr lange Einzelwörter können weiterhin umbrechen. Safari auf dem iPhone bleibt separat zu prüfen.

## Lesejournal Klassik · rc12

tests/browser.cjs prüft in Chromium die Bibliothek, die Anzahl der Listeneinträge und Zitate, die Breite der Filterleiste, die Buchansicht und den Ansichtswechsel über „Darstellung“. Auf 390 px wird auch nach dem Neuladen die Listenansicht erwartet. Die Statusfilter stehen auf schmalen Geräten in zwei Zeilen, damit auch Wunschliste und abgebrochene Bücher sichtbar bleiben.

Sichtprüfung mit Beispieldaten bei 320, 390, 820 und 1440 CSS-Pixeln. WebKit, VoiceOver und installierte iOS-PWA auf echten Geräten bleiben offen. Keine Änderung an Schema oder Synchronisationsprotokoll.

## Zitate in der Buchansicht

Browserprüfung für Anordnung, Mindesthöhe, Dateiauswahl, manuelle Eingabe und Yomu-Import bei zwei gleichnamigen Ausgaben in tests/browser.cjs ergänzt.

Basis 777d636 vom 28. Oktober 2026. Überprüfung des lokalen Entwicklungsstands am 12. und 13. Dezember 2026. Die Angaben beziehen sich auf den Quellcode und isolierte Tests.

| Befund | Priorität | Stand und Nachweis |
|---|---|---|
| BF-001 Sichtbarkeit nach Abmeldung | P0 | clearSession in app.js entfernt die Darstellung. tests/browser.cjs prüft Abmeldung, fremde Altbestände und ein zweites Konto. |
| BF-002 Gleichnamige Ausgaben | P0 | planBackup in backup.js ordnet anhand der ID zu. Tests für getrennte Notizen, Zitate, Wiederholung und Teilimport. |
| BF-003 Unvollständige Abrufe | P0 | readAll und loadLibrary in data.js prüfen Anzahl, Besitzer, doppelte IDs und Zitatbezüge. HTTP-Seiten sind keine gemeinsame Datenbanktransaktion. |
| BF-004 Gleichzeitige Änderungen | P1 | writeBook verwendet updated_at. Zwei simulierte Geräte testen unabhängige Änderungen, Konflikt und Löschung. |
| BF-005 Statistik und Status | P1 | completedIn in books.js wird von Bibliothek und Statistik genutzt. Browserfall Gelesen zu Wunschliste. |
| BF-006 Speichermangel | P0 | Browser simuliert abgelehnten Schreibzugriff bei manueller Anlage. Bei bestätigten Serveränderungen bleibt der Server maßgeblich. |
| BF-007 Buchdaten und Beschreibungen | P1 | tests/core.test.mjs prüft Autoren, X-Prüfzeichen, Google-Rückfall, Quelllinks und Pressetexte. Live-Qualität offen. |
| BF-008 Dialoge und Bewertung | P1 | Chromium mit 390 × 844, 820 × 1180 und 1440 × 900. Escape, halbe Bewertung und direkte Zitateingabe geprüft. |
| BF-009 Zugriffsschutz | P0 | tests/database.cjs prüft die SQL-Dateien mit PGlite, zwei Rollen für Benutzerzugriff und einer nachgebildeten auth.uid(). Produktive Richtlinien unbekannt. |

## Grenzen

Die lokale Kontotrennung schützt innerhalb der Oberfläche. Sie verschlüsselt den Browserbestand nicht. Eindeutig zugeordnete ältere Daten werden vorsichtig behandelt. Nicht zuordenbare Daten bleiben unberührt. Bei älteren Sicherungen ohne UUID erfolgt die Zuordnung deterministisch.

Der Service-Worker-Test prüft das Entfernen eines simulierten alten Caches und den Offline-Neustart im lokalen Modus. Er belegt keinen vollständigen Offline-Start mit Supabase. Katalogzugriffe im Browser sind gesperrt. Die Ansichten verwenden synthetische Bücher und Ersatzcover. Reale Apple-Geräte, VoiceOver, echte Cloud-Anmeldungen und eine installierte Vorgängerversion bleiben offene Freigabeprüfungen.

## Rückweg

Keine Datenbankmigration. Vor einem späteren Rollout den bisherigen Stand und ein vollständiges Backup sichern. Bei Rückkehr zu rc10 die getrennten Entwürfe vorher exportieren. Die frühere Version kann diese Entwürfe und die neuen Speicherplätze nicht lesen. Private Daten in der alten Version nach Abmeldung besonders beachten.
