# Lokale Installation DEV.17

Kein Push. Keine Produktfreigabe. Der OptiPlex bleibt aus, bis der Commander die persönliche Abnahme beginnt. Diese Anleitung beschreibt nur das lokale Paket.

## Paket

- Produkt: DesoWorks Academy
- Paketversion: `0.3.1-dev.17`
- Modul IT-Systemintegration: `1.0.17`
- Core: `0.3.0`
- Kanal: `dev`
- Installer: `dist/DesoWorks-Academy-Setup-0.3.1-dev.17.exe`
- Prüfsumme: SHA-256 steht in `dist/DesoWorks-Academy-Setup-0.3.1-dev.17.exe.sha256` neben dem Installer.

## Laufzeit

- Windows, NSIS-Installer aus electron-builder
- Electron `45.4.1`
- Kein zusätzlicher Laufzeitdienst. Die Anwendung speichert lokal.

## Lizenzen

- Anwendung und Core: GPL-3.0-only, siehe `LICENSE`
- Lerntexte des Moduls zusätzlich CC-BY-SA-4.0, siehe `academy-module.json`
- Gebündelte Fremdkomponenten: Ordner `LICENSES`

## Update von DEV.16

1. OptiPlex erst einschalten, wenn die persönliche Abnahme beginnt.
2. Laufende Academy beenden.
3. `DesoWorks-Academy-Setup-0.3.1-dev.17.exe` lokal starten. Das ist kein Feed-Update und kein Push.
4. Vorher die SHA-256 gegen die Begleitdatei prüfen.
5. Nach dem Start: Fenster „Über“ bzw. die angezeigte Paketversion muss `0.3.1-dev.17` sein, das Modul `1.0.17`.
6. Lernstand nicht zurücksetzen, außer ein Prüfpunkt verlangt genau das.

Ein fehlgeschlagener Start ist ein Abnahmebefund, kein Grund für einen zweiten stillen Installationsversuch.
