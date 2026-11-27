# EchoJar

Eine React-Native-App (Expo) für die Dinge, die einen tragen.

Beim ersten Start gibst du deinen Namen ein und wirst damit begrüßt. Danach steht
ein Glas im Sternenhimmel: Was du hineinlegst – Bilder (aus der Galerie
oder frisch mit der Kamera aufgenommen), Worte, Ziele – schwebt als Leuchtkugel
darin und lässt sich jederzeit antippen, bearbeiten oder wieder herausnehmen.

Über das ✧ oben rechts erreichst du die Einstellungen: dort kannst du deinen
Namen ändern und eine **Sicherung** exportieren bzw. wiederherstellen – eine
einzelne JSON-Datei, in der auch die Bilder stecken.

## Starten

```bash
npm start
```

Danach den QR-Code mit **Expo Go** scannen (auf dem iPhone mit der Kamera-App) –
die App läuft dann direkt auf dem Handy. Alternativ:

- `npm run start:lan` – ohne Tunnel, über das lokale Netz (schnellerer Reload,
  funktioniert aber nur, wenn Handy und Rechner sich gegenseitig erreichen)
- `npm run android` – Android-Emulator
- `npm run ios` – iOS-Simulator (nur macOS)
- `npm run web` – im Browser (die Bildauswahl funktioniert dort nur eingeschränkt)

`npm start` nutzt bewusst den **Tunnel**: die Verbindung läuft über einen externen
Dienst statt über das lokale Netz und funktioniert auch dann, wenn Rechner (LAN) und
Handy (WLAN) sich gegenseitig nicht erreichen. Der erste Start dauert dadurch etwas
länger – auf „Tunnel ready“ warten, dann erst den QR-Code scannen.

Meldet Expo Go trotzdem „connection appears to be offline“:

- Auf dem iPhone unter _Einstellungen → Datenschutz & Sicherheit → Lokales
  Netzwerk_ den Zugriff für Expo Go erlauben. Ohne diese Freigabe darf Expo Go
  keine Geräte im eigenen Netz ansprechen.

## Expo-Version

Das Projekt liegt auf **Expo SDK 57** – derselben Version wie die Expo-Go-App im
App Store. Die beiden müssen zusammenpassen: Meldet Expo Go „Project is
incompatible with this version of Expo Go“, hat sich Expo Go auf dem Handy
aktualisiert und das Projekt muss nachziehen:

```bash
npx expo install expo@latest && npx expo install --fix && npx expo-doctor
```

Danach den Dev-Server einmal neu starten (Ctrl+C, dann wieder `npm start`) –
ein laufender Server kennt die neuen Pakete sonst nicht.

## Aufbau

| Datei                            | Zweck                                                                    |
| -------------------------------- | ------------------------------------------------------------------------ |
| `App.tsx`                        | Navigation zwischen den Ansichten, Android-Zurück-Taste, Hintergrund     |
| `src/hooks/useMemories.ts`       | Erinnerungen anlegen, ändern, löschen, wiederherstellen – samt Speichern |
| `src/hooks/useProfile.ts`        | Der Name, mit dem die App begrüßt                                        |
| `src/storage.ts`                 | AsyncStorage, Bilder im App-Verzeichnis, Sicherung (Export/Import)       |
| `src/bottleLayout.ts`            | Plätze und Größe der Kugeln im Flaschenbauch                             |
| `src/components/BottleGlass.tsx` | Die Flasche als SVG (Rückseite und Glas-Vorderseite)                     |
| `src/components/MemoryOrb.tsx`   | Eine schwebende Erinnerung als leuchtende Kugel                          |
| `src/components/Starfield.tsx`   | Sternenhimmel                                                            |
| `src/screens/`                   | Begrüßung, Flasche, Editor, Detailansicht, Einstellungen                 |

Alle Daten bleiben auf dem Gerät – es gibt kein Backend und keine Anmeldung.

## Gestaltung

Die Flasche lebt in einem 200×266-Koordinatensystem (`VIEWBOX_WIDTH`/`VIEWBOX_HEIGHT`).
`CAVITY` beschreibt den Innenraum; `planLayout` verteilt die Kugeln darin nach einem
Sonnenblumen-Muster und passt ihre Größe so an, dass sie sich höchstens leicht überlappen
und nicht über das Glas hinausragen – egal ob eine oder fünfzig Erinnerungen drin sind.

## Entwickeln

```bash
npm run typecheck   # TypeScript prüfen
npm run format      # Code mit Prettier formatieren
```

## Lizenz

MIT – siehe [LICENSE](LICENSE).
