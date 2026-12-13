# Research: Ansichtsprüfung des Tagesbriefings

Die Frage steht oben auf jeder Karte. Direkt darunter stehen die Empfehlung des Operators und die messbare Auswirkung. Die beiden Antworten schließen die Karte ab. Nach dem Klick zeigt dieselbe Stelle die Wahl und bietet eine Korrektur an. So lässt sich auch nach der fünften Antwort nachvollziehen, was entschieden wurde.

Als Vorlagen dienten das bestehende Decision Card Panel für Empfehlung und Antwortzustand, die Wiki-Lesefläche für Farben und Schriftkontrast und der Admin-Leitfaden für flache Flächen und eine seitliche Gliederung. Das helle Feld hinter der Entscheidungsnummer mischt acht Prozent des Studio-Informationsakzents in die Kartenfläche. Gelb kennzeichnet die verweigerte Abnahme.

## Sichtprüfung

| Kriterium, jeweils von 5 | Erste Runde | Abgabe | Beobachtung |
| --- | ---: | ---: | --- |
| Inhalt | 4 | 5 | Die Auslieferungskarte nennt jetzt das Integrations- und das Meldeereignis. Die Hostkarte zeigt bereits vor dem Öffnen des Protokolls die 28 neuen Karten. Unbekannte Wartezeiten sind lesbar. |
| Eigenständigkeit | 4 | 4 | Die nummerierte Entscheidungsliste mit Auswirkung und Antwortfortschritt lässt sich in anderer Reihenfolge abarbeiten. Die fünfzehn Striche der ersten Karte entsprechen den fünfzehn verweigerten Abnahmen. |
| Gestaltung | 4 | 4 | Frage, Begründung, Zahlenfeld und Antwortreihe behalten in beiden Farbschemata ihre Hierarchie. Auf dem Telefon nimmt das Zahlenfeld eine Zeile ein, längere Messwerte dürfen umbrechen. |
| Bedienung | 3 | 4 | In Runde eins fehlte auf dem Telefon der direkte Sprung zu einem Thema. „Themen“ erreicht jetzt alle fünf Karten und das Protokoll. Das Kürzen der Beschriftung hält bei 390 Pixeln auch den Zähler in einer Zeile. Die Tastatur erreicht nach einer Antwort direkt „Antwort ändern“. |
| Technische Ausführung | 5 | 5 | Vier Aufnahmen ohne Seiten- oder Konsolenfehler, fehlgeschlagene Ressourcen oder horizontales Überlaufen. Fünf eingebettete Schriftschnitte wurden geladen. |

[Erste Runde mit vier Ansichten](ansichten/erste-runde.jpg)

| Gerät | Helle Ansicht | Dunkle Ansicht |
| --- | --- | --- |
| Desktop, 1440 × 900 CSS-Pixel | [Desktop hell](ansichten/desktop-light.png) | [Desktop dunkel](ansichten/desktop-dark.png) |
| Telefon, 390 × 844 CSS-Pixel | [Telefon hell](ansichten/phone-light.png) | [Telefon dunkel](ansichten/phone-dark.png) |

Die beantwortete Karte zeigt die Wahl „Korrektur abwarten“. Vier Fragen bleiben offen. [Ansicht nach der ersten Antwort](ansichten/antwort.png)

## Funktionsprüfung

Playwright öffnete das lokale HTML in Chromium bei abgeschaltetem Netzwerk. Geprüft wurden 320, 390, 768 und 1440 CSS-Pixel Breite in beiden Farbschemata. Jeweils wurden alle zehn Antworten einzeln gewählt und zurückgenommen, anschließend alle fünf empfohlenen Antworten gemeinsam gesetzt. Die Zähler erreichten fünf, vier und null offene Entscheidungen wie erwartet. Die vier Protokollabschnitte waren anfangs geschlossen und ließen sich per Eingabe- und Leertaste bedienen. Geprüft wurden außerdem Themensprung, manueller Wechsel des Farbschemas und Rücksetzung beim erneuten Öffnen. Es gab keine HTTP-Anfrage.

Die Bilder stammen aus der Browseremulation. Eine Messung der tatsächlichen Entscheidungszeit des Inhabers liegt nicht vor.
