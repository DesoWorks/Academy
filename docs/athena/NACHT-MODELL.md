# Modellwahl, Nachtmission

Stand: lokal auf `feature/athena`, nach `94ece8c`. Keine Produktfreigabe. Die Live-Anmeldung bleibt hinter dem Dev-Tor.

## Belegte Auswahl

Gelesen am 28.12.2026:

- https://developers.openai.com/api/docs/models.md nennt GPT-6.2 Sol als Ausgleich zwischen Leistung und Kosten, GPT-6.3 Astra als Flaggschiff.
- https://developers.openai.com/api/docs/guides/model-selection.md sagt: für die meisten API-Abläufe mit GPT-6.2 Sol und mittlerer Reasoning-Stufe beginnen. Dieselbe Seite belegt für Sol die Stufen Low, Medium, High und Extra high. Max steht dort bei Astra, nicht bei Sol.
- https://developers.openai.com/api/docs/models/gpt-6.2-sol.md: die API lehnt `reasoning.effort` `none` ab.
- https://developers.openai.com/api/docs/models/gpt-6.3-astra.md: `low`, `medium`, `high`, `xhigh`, `max`.
- https://developers.openai.com/api/docs/models/gpt-6-luna.md: `none` bis `max`, Standard `medium`.
- https://developers.openai.com/api/docs/models/chat-latest.md: Instant-Modell. Keine Reasoning-Stufe belegt, das Feld wird nicht gesendet.

Ein Modell aus `/v1/models`, das nicht in dieser Liste steht, wird nicht still verwendet. Fehlt Sol im Konto, wird Astra nicht als Ersatz eingesetzt.

## Nutzung

Übernommen werden nur Zahlen, die in `response.usage` stehen: `input_tokens`, `output_tokens`, `total_tokens`, `output_tokens_details.reasoning_tokens`. Fehlende Zahlen bleiben leer. Das ist keine Anzeige des ChatGPT-Plankontingents. Die Lernfrage wird nicht in `nutzung.json` geschrieben.

## Business-Befund

Der Commander hat eine Anmeldung mit einem ChatGPT-Business-Konto durchgeführt. Die erste Ablehnung fiel nach der organisatorischen Freigabe der Plan-Nutzung für Open-Source-Software. Das ist ein Befund für dieses Konto und diesen Workspace, keine Garantie für andere Workspaces. Die 6.651 Tokens unter GPT-6.3 Astra in der Workspace-Statistik sind der Academy nicht zugeordnet.
