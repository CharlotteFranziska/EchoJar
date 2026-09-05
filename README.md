# Hexenflasche

Eine React-Native-App (Expo) für die Dinge, die einen tragen.

Beim ersten Start gibst du deinen Namen ein und wirst damit begrüßt. Danach steht
eine Hexenflasche im Sternenhimmel: Was du hineinlegst – Bilder, Worte, Ziele –
schwebt als Leuchtkugel darin und lässt sich jederzeit antippen.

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

- Auf dem iPhone unter *Einstellungen → Datenschutz & Sicherheit → Lokales
  Netzwerk* den Zugriff für Expo Go erlauben. Ohne diese Freigabe darf Expo Go
  keine Geräte im eigenen Netz ansprechen.

## Expo-Version

Das Projekt liegt bewusst auf **Expo SDK 54**, weil die Expo-Go-App im App Store
derzeit auf Version 54 steht. Ein neueres SDK lässt sich in Expo Go nicht öffnen –
es meldet „Project is incompatible with this version of Expo Go“.

Erst wenn im App Store eine neuere Expo Go erscheint, lohnt ein Upgrade:

```bash
npx expo install expo@latest && npx expo install --fix
```

## Aufbau

| Datei | Zweck |
| --- | --- |
| `App.tsx` | Zustand, Navigation zwischen den vier Ansichten, Hintergrund |
| `src/storage.ts` | Speichern in AsyncStorage, Bilder im App-Verzeichnis |
| `src/bottleLayout.ts` | Plätze und Größe der Leuchtkugeln im Flaschenbauch |
| `src/components/BottleGlass.tsx` | Die Flasche als SVG (Rückseite und Glas-Vorderseite) |
| `src/components/FloatingItem.tsx` | Eine schwebende Erinnerung |
| `src/components/Starfield.tsx` | Sternenhimmel |
| `src/screens/` | Begrüßung, Flasche, Hinzufügen, Detailansicht |

Alle Daten bleiben auf dem Gerät – es gibt kein Backend und keine Anmeldung.

## Gestaltung

Die Flasche lebt in einem 200×320-Koordinatensystem (`VB_W`/`VB_H`). `CAVITY`
beschreibt den Innenraum; `planLayout` verteilt die Kugeln darin nach einem
Sonnenblumen-Muster und passt ihre Größe so an, dass sie sich nie berühren und
nicht über das Glas hinausragen – egal ob eine oder fünfzig Erinnerungen drin sind.
