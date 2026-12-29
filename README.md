# Kostenrechner für private 3D-Drucke

Kleine Webseite, die aus Filamentgewicht und Druckzeit den Preis berechnet.

Seite: https://asamedia.github.io/3d-druck/

## Preise ändern

1. In `preis.js` die Werte unter `PREISE` anpassen. Der Strompreis steht unter `STROM`.
2. In `index.html` die Tabelle „Preise“, die Texte bei der Filamentauswahl und den Hinweis zum Aufrunden angleichen. Dort auch die Versionsnummer in `preis.js?v=…` erhöhen, damit Browser die neuen Preise laden.
3. Mit `node --test` prüfen. Nach einer Preisänderung müssen auch die erwarteten Werte in `preis.test.js` angepasst werden.

## Stromrichtwert

0,2 kWh pro Druckstunde plus 0,1 kWh pro Druck. Der Hersteller gibt für den Snapmaker U1 je nach Material 0,12 bis 0,14 kWh pro Stunde an, der Rest ist Reserve.
