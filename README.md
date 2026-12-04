# EchoJar

[![CI](https://github.com/CharlotteFranziska/EchoJar/actions/workflows/ci.yml/badge.svg)](https://github.com/CharlotteFranziska/EchoJar/actions/workflows/ci.yml)

Ein Glas für alles, was zählt: Fotos, Worte und Ziele schweben als leuchtende Kugeln in
einer Flasche unter dem Sternenhimmel. An schlechten Tagen schüttelt man die Flasche
und bekommt eine zufällige Erinnerung zurück.

**[Live-Demo im Browser öffnen →](https://charlottefranziska.github.io/EchoJar/)**

<p>
  <img src="docs/screenshots/flasche.jpg" alt="Die Flasche mit fünf Erinnerungen als leuchtende Kugeln" width="280">
  &nbsp;
  <img src="docs/screenshots/erinnerung.jpg" alt="Eine geöffnete Erinnerung mit Foto, Titel und Text" width="280">
</p>

## Funktionen

- **Erinnerungen hineinlegen** – ein Foto aus der Galerie, ein neues Foto mit der Kamera
  oder einfach Worte; jede Erinnerung bekommt einen kurzen Titel, der in der Kugel leuchtet.
- **Flasche schütteln** – eine gedämpfte Pendelbewegung, danach öffnet sich eine zufällige
  Erinnerung. Wer am Gerät „Bewegung reduzieren“ eingeschaltet hat, bekommt sie direkt.
- **Bearbeiten und Löschen** jeder Erinnerung.
- **Sicherung** – Export aller Erinnerungen samt Bildern als eine JSON-Datei und
  Wiederherstellung auf einem neuen Gerät.
- **Alles bleibt auf dem Gerät** – kein Konto, kein Server, keine Analyse-Tools.

## Technik

| Bereich       | Eingesetzt                                           |
| ------------- | ---------------------------------------------------- |
| App           | React Native 0.86, Expo SDK 57, TypeScript (strict)  |
| Grafik        | react-native-svg, Animated API, expo-linear-gradient |
| Speicher      | AsyncStorage, expo-file-system                       |
| Tests         | Jest (jest-expo), React Native Testing Library       |
| Code-Qualität | ESLint (eslint-config-expo), Prettier                |
| Auslieferung  | GitHub Actions → GitHub Pages (Web-Version)          |

## Aufbau

```
App.tsx                 Navigation zwischen den Ansichten, Android-Zurück-Taste
src/
├── screens/            Begrüßung, Flasche, Editor, Detailansicht, Einstellungen
├── components/         BottleGlass (SVG), MemoryOrb (Kugel), Starfield, DesktopFrame
├── hooks/              useMemories, useProfile – Zustand samt Speichern
├── lib/                Logik ohne Oberfläche – hier liegen auch die Tests
│   ├── bottleLayout.ts   Plätze und Größe der Kugeln
│   ├── storage.ts        Speichern, Bilder, Sicherung, Datenübernahme
│   ├── dialogs.ts        Hinweise und Rückfragen für Handy und Browser
│   ├── webImage.ts       Bilder für die Browser-Version verkleinern
│   └── text.ts           Einzahl/Mehrzahl, Titel kürzen
├── theme.ts            Farben, Schriften, Abstände
└── types.ts            Memory, MemoryDraft, Profile
```

Die Daten fließen in eine Richtung: Ansichten rufen Funktionen der Hooks auf, die Hooks
ändern den Zustand, und ein Effekt schreibt jede Änderung über `lib/storage.ts` in den
Speicher. Die Ansichten selbst wissen nichts davon, wie gespeichert wird.

## Technische Entscheidungen

**Keine Navigations-Bibliothek.** Die App hat fünf Ansichten ohne Verschachtelung. Ein
kleiner Zustand `Screen` in `App.tsx` reicht dafür und hält die Abhängigkeiten schlank.

**Speichern als Folge, nicht als Aufgabe.** `useMemories` ändert nur den React-Zustand;
ein `useEffect` speichert jede Änderung. So kann keine Funktion das Speichern vergessen,
und die Logik bleibt testbar.

**Kugeln im Sonnenblumen-Muster.** `planLayout` verteilt die Kugeln mit dem goldenen
Winkel gleichmäßig in einer Ellipse. Größe und Abstand hängen voneinander ab (große
Kugeln brauchen mehr Abstand zur Glaswand), deshalb nähert sich die Berechnung in
wenigen Durchläufen einem stabilen Wert. Leichtes Überlappen ist erlaubt, damit die
Kugeln auch bei vielen Erinnerungen lesbar bleiben.

**Zwei SVG-Ebenen.** Die Flasche ist in Rückseite (Glas, Flüssigkeit) und Vorderseite
(Umriss, Glanzlichter, Korken) geteilt. Die Kugeln liegen dazwischen und schweben so
sichtbar _im_ Glas.

**Bilder gehören der App.** Ausgewählte Fotos werden ins App-Verzeichnis kopiert, weil
die Adresse aus der Bildauswahl auf einen Zwischenspeicher zeigt, den das System
jederzeit leeren darf.

**Eine Sicherungsdatei.** Der Export bettet Bilder als Base64 ein. Das macht die Datei
größer, aber sie lässt sich ohne Hilfsmittel per Mail, Cloud oder AirDrop verschieben.

**Umbenennung ohne Datenverlust.** Die App hieß früher „Hexenflasche“. Beim Start werden
Daten unter den alten Speicher-Schlüsseln einmalig übernommen, und alte Sicherungen
lassen sich weiter einlesen.

**Browser-Version.** Für die Live-Demo läuft dieselbe Codebasis im Browser. Dort gibt es
kein Dateisystem: Bilder werden verkleinert und direkt mitgespeichert, Hinweisfenster
nutzen die Browser-Dialoge, und Sicherungsdateien gibt es nur in der Handy-App. Auf
breiten Bildschirmen steht die App mittig in einem Rahmen in Handygröße, statt sich über
die ganze Breite zu ziehen.

## Tests und Qualität

```bash
npm test             # Jest
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run format       # Prettier
```

Getestet wird die Logik, bei der Fehler am meisten schaden:

- **Kugel-Layout** – für 1 bis 50 Erinnerungen: jede bekommt einen Platz, keine Kugel ragt
  aus dem Glas, Größe und Überlappung bleiben in den Grenzen.
- **Datenübernahme** – alte Daten werden übernommen und aufgeräumt, neue haben Vorrang,
  kaputter Speicher führt nicht zum Absturz.
- **Sicherung** – Export und Import mit Bildern, alte Sicherungen, fremde Dateien.
- **Erinnerungen verwalten** – Anlegen, Ändern, Löschen, Wiederherstellen ohne Duplikate.

Für die Dateisystem-Tests ersetzt `src/test/fakeFileSystem.ts` das echte Dateisystem durch
eines im Arbeitsspeicher.

Bei jedem Push prüft GitHub Actions Typen, Lint, Formatierung und Tests. Auf `master`
wird danach die Web-Version gebaut und auf GitHub Pages veröffentlicht.

## Entstehung

EchoJar ist ein privates Projekt, das ich mit dem Coding-Agenten Claude Code entwickelt habe.
Den Code hat größtenteils der Agent geschrieben. Meine Rolle: Anforderungen, Plan und
Prioritäten festlegen, Lösungsvorschläge bewerten und entscheiden, Code reviewen, auf echten
Geräten testen und Qualitätsstandards durchsetzen – Tests, Linting, CI und Dokumentation.
Die Flaschen-Grafik ist aus einer eigenen, handgemalten Skizze entstanden.

## Lokal starten

Voraussetzungen: Node.js 22 (LTS) oder neuer und die App **Expo Go** auf dem Handy.

```bash
npm install
npm start
```

Danach den QR-Code mit Expo Go scannen (auf dem iPhone mit der Kamera-App). Weitere Wege:

- `npm run web` – im Browser
- `npm run start:lan` – ohne Tunnel, über das lokale Netz (schneller, aber nur, wenn
  Handy und Rechner sich gegenseitig erreichen)
- `npm run android` / `npm run ios` – Emulator bzw. Simulator

`npm start` nutzt bewusst den Tunnel: Die Verbindung läuft über einen externen Dienst
und funktioniert auch, wenn Rechner und Handy in verschiedenen Netzen hängen. Der erste
Start dauert etwas länger – auf „Tunnel ready“ warten.

<details>
<summary>Probleme mit Expo Go</summary>

**„connection appears to be offline“** – auf dem iPhone unter _Einstellungen →
Datenschutz & Sicherheit → Lokales Netzwerk_ den Zugriff für Expo Go erlauben.

**„Project is incompatible with this version of Expo Go“** – Expo Go hat sich
aktualisiert, das Projekt muss nachziehen:

```bash
npx expo install expo@latest && npx expo install --fix && npx expo-doctor
```

Danach den Dev-Server neu starten.

</details>

## Nutzung

© 2026 CharlotteFranziska. Alle Rechte vorbehalten.

Der Code ist zum Ansehen hier. Wer Teile davon verwenden möchte, fragt bitte vorher.
