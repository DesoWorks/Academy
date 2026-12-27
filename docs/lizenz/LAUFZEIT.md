# Laufzeithinweise

SPDX-FileCopyrightText: 2026 Dennis Sobotta
SPDX-License-Identifier: GPL-3.0-only

27.12.2026. Hinweis für eine spätere Paketierung. Kein Installer dieses Commits.
Keine Behauptung, das gebaute Paket sei insgesamt GPL-3.0-only.

Electron 45.4.1 liegt als Entwicklungsabhängigkeit unter `node_modules/electron`.
Seine eigene MIT-Lizenz und `LICENSES.chromium.html` stehen in dieser Installation.
Ein späteres Binärpaket muss diese beiden Dateien aus dem tatsächlich gepackten Electron-Stand unverändert mitliefern.
Sie werden nicht unter die Academy-Lizenz gezogen.

`ffmpeg.dll` liegt in demselben Electron-`dist`. Eine GPL-Pflicht für diese DLL wird nicht behauptet.
Der mitgelieferte Credits-Text bleibt der Hinweis. Eine Configure-Zeile ist hier nicht geprüft.

Die Distributionsprüfung erfolgt am tatsächlichen Lieferstand, nicht an diesem Quellcommit.
