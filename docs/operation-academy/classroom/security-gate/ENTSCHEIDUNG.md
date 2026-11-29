# Entscheidungsvorlage – Operation CLASSROOM – SECURITY GATE

Status: nicht umgesetzt. Die Veröffentlichungsentscheidung bleibt beim Commander.
Grundlage: ROBOCOP-ANALYSE.md und TERMINUS-ARCHITEKTUR.md, geprüft gegen den Code in `feature/classroom-learning-flow`.

## D-1 – allow-same-origin behalten

Die iframe-Flags `allow-scripts allow-forms allow-same-origin` bleiben.

`academy://app` und `academy://modul-id` sind verschiedene Origins. Die Kombination hebt die Sandbox deshalb heute nicht gegenüber dem Core auf. Die Lernplattform speichert den Lernstand im localStorage dieser Modul-Origin. Eine opake Origin würde vorhandene Lernstände nicht mehr lesen.

Ein späterer Wechsel braucht ein Speicherkonzept und eine getestete Migration. Keine vorsorgliche Rechteerweiterung für Phaser oder den KI-Hilfslehrer.

## D-2 – Herkunft vor einem öffentlichen Katalog

hosted-web darf heute nur für `publisher.desoworks`, IDs mit Präfix `desoworks.` und Vertrauen `private` installiert werden, und nur aus den bekannten Wurzeln. Der Installationsort ist kein Herkunftsnachweis.

Vor einem öffentlichen Community-Katalog braucht es einen im Core verankerten Herausgeberschlüssel, Widerruf und einen Übergang, der geprüfte Modulupdates nicht bricht. Das ist in dieser Mission nicht gebaut.

## D-3 – Skriptfähigkeit nicht als neues Recht ausgeben

Das Recht `script` ist nicht gewährt. Die private hosted-web-Laufzeit führt trotzdem mitgelieferte Skripte aus. Das ist eine benannte Laufzeit, kein stillschweigendes Recht für Dritte.

Empfehlung von TERMINUS: die Skriptfähigkeit bei der Installation anzeigen, statt `script` zu gewähren. Diese Anzeige ist nicht umgesetzt, weil sie eine Produktentscheidung ist. Weder Phaser noch der KI-Hilfslehrer bekommt dafür ein Recht.

## D-4 – Installer-Signatur vor Veröffentlichung

`signExecutable` steht auf false. Die interne QA-Vorschau braucht kein Authenticode. Vor einer öffentlichen Windows-Auslieferung ist zwischen eigenem Zertifikat und einem verwalteten Signierdienst zu entscheiden. Kosten und Zertifikat liegen beim Commander.

## Zurückgestellt

- Bestätigungsdialog für `storage-clear` im Hauptprozess. Erst, wenn Abbruch ohne Datenverlust und ein nicht blockierender Headless-Lauf nachgewiesen sind.
- Kein globaler Netzwerkfilter, keine pauschale Sperre von `ACADEMY_`-Variablen und keine Dateiausschlüsse im Paket.

## Nicht Teil dieser Mission

Der fortschrittsabhängige Wiedereinstieg ist in `WIEDEREINSTIEG-ANFORDERUNG.md` beschrieben und nicht implementiert. Volle Bearbeitung ist kein fachliches Bestehen.
