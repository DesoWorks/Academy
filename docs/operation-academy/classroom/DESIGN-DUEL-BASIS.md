# CLASSROOM – DESIGN DUEL, Ausgangsbasis

Stand vor den beiden Entwürfen. Kein Push, kein Merge, keine Installation.

| | Wert |
| --- | --- |
| Ausgangscommit | `7572942a701eb702f4faec8da03e8bead16de80d` |
| Ausgangsbranch | `feature/operation-classroom` |
| Arbeitsbaum der Basis | `D:\\Desoworks\\Workspace\\Academy` |
| Entwurf A | `feature/classroom-design-jarvis` in `D:\\Desoworks\\Workspace\\Academy-classroom-jarvis` |
| Entwurf B | `feature/classroom-design-terminus` in `D:\\Desoworks\\Workspace\\Academy-classroom-terminus` |

Die Basis selbst bleibt auf `feature/operation-classroom`. Untracked Berichte in diesem Arbeitsbaum gehören nicht zur Ausgangsbasis und wurden nicht in die Entwurfsbranches übernommen.

Installierte Academy und das Profil `%APPDATA%\\DesoWorks\\Academy` werden nicht verwendet.
Das bestehende QA-Profil `Academy-CLASSROOM` bleibt unangetastet.

Die einzige gemeinsame Abweichung von `7572942` vor der Gestaltung ist die Vorschau-Infrastruktur: parallele Instanz nur mit `ACADEMY_ALLOW_PARALLEL=1`, Fenstertitel und DEV-Kennung nur über Umgebungsvariablen, eigenes QA-Profil je Entwurf.
