<img src="../../admin/objectmigrator.png" width="80" alt="Object Migrator">

# Object Migrator – Dokumentation

Der Object Migrator überträgt **historisierte Werte** und **Objekt-Einstellungen** von einem Adapter
auf Alias-Objekte oder auf die Objekte eines anderen Adapters. Typischer Fall: Ein Gerät wird künftig
von einem neuen Adapter geliefert. Der Alias soll beide Historien lückenlos enthalten, und alle
Einstellungen (History, lovelace, telegram, influxdb …) sollen erhalten bleiben.

[English version](../en/README.md)

> **Hinweis:** Der Object Migrator ist ein privates Projekt, entwickelt in meiner Freizeit. Es ist kein offizielles ioBroker-Produkt und gehört nicht zur ioBroker GmbH. Nutzung auf eigene Gefahr – ohne Gewährleistung und ohne zugesicherten Support. Fragen und Fehlermeldungen gerne als [GitHub-Issue](https://github.com/smolo-de/ioBroker.objectmigrator/issues).

> **Grundsatz:** Bis zum Klick auf **„Schreiben“** wird nichts verändert. Die Quellen werden nur
> gelesen und bleiben unverändert, solange du nichts anderes einstellst. Jeder Lauf kann im
> **Verlauf** zurückgesetzt werden.
>
> **Vor dem ersten „Schreiben“ eine vollständige Sicherung anlegen.** Die Nutzung erfolgt auf eigenes
> Risiko und ohne Gewährleistung – siehe [Haftungs- und Gewährleistungsausschluss](#haftungs--und-gewährleistungsausschluss).

## Inhalt

- [Anwendungsfälle](#anwendungsfälle)
- [Voraussetzungen](#voraussetzungen)
- [Aufbau](#aufbau)
- [Ablauf](#ablauf)
- [Neue Objekte anlegen](#neue-objekte-anlegen)
- [Eigenschaften eines Ziel-Werts](#eigenschaften-eines-ziel-werts)
- [History-Vorschau (📈)](#history-vorschau-)
- [Vorlagen](#vorlagen)
- [Prüfen und Schreiben](#prüfen-und-schreiben)
- [Bestehende Zuordnungen einlesen](#bestehende-zuordnungen-einlesen)
- [DB-Namen](#db-namen)
- [Verlauf und Rollback](#verlauf-und-rollback)
- [Referenzen](#referenzen)
- [Entwurf](#entwurf)
- [Haftungs- und Gewährleistungsausschluss](#haftungs--und-gewährleistungsausschluss)

## Anwendungsfälle

Die Bilder zeigen ein durchgehendes Beispiel: ein **Thermostat alt** (z. B. hm-rpc) mit Ist-, Soll-Temperatur und
Ventil, 14 Tagen Historie, History- und Lovelace-Einstellungen und einem Raum; ein **Thermostat neu** (z. B. zigbee),
das seit 2 Tagen loggt; ein Alias `alias.0.Beispiel.Wohnzimmer.Temperatur`, der noch vom alten Thermostat liest,
und ein Skript, das die alte ID benutzt.

| Zweck                    | Anwendungsfall                                                                                                                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sehen und prüfen**     | [Überblick](#überblick-quelle-linien-ziel) · [Vorher/Nachher](#vorhernachher-der-einstellungen) · [Prüfen](#prüfen-vor-dem-schreiben) · [Historie ansehen](#historie-ansehen) · [Referenzen](#wo-wird-die-alte-id-noch-benutzt) |
| **Umziehen**             | [Adapterwechsel direkt](#adapterwechsel-direkt-ohne-alias) · [Auf Alias umstellen](#auf-alias-umstellen) · [Alias umhängen](#alias-auf-die-neue-quelle-umhängen) · [Umrechnung](#umrechnung)                                    |
| **Ändern und aufräumen** | [Umbenennen](#id-umbenennen) · [DB-Name](#db-name-ändern) · [Historie & Adapter](#historie--adapter-werkzeuge) · [Löschen](#objekte-löschen)                                                                                    |
| **Sicherheit**           | [Verlauf und Rücknahme](#verlauf-und-rücknahme)                                                                                                                                                                                 |

### Sehen und prüfen

#### Überblick: Quelle, Linien, Ziel

Links die Quelle, rechts das Ziel, dazwischen die Linien. Ein Klick auf einen Wert zeigt rechts seine
**Eigenschaften**: oben Name, aktueller Wert, ID (⧉ kopiert sie) und Merkmale, darunter die Abschnitte
_Alias-Bezug_, _Übernehmen von_ bzw. _Alias-Quelle_, _Historie_ und _Adapter-Einstellungen_ (⊟/⊞ klappt alle
zu oder auf).

![Editor mit Quelle, Linien und Ziel](../img/de/uebersicht.png)

#### Vorher/Nachher der Einstellungen

Jede Adapter-Karte sagt, was beim Schreiben passiert: **neu am Ziel**, **2 geändert** oder **wird
abgeschaltet**. Aufgeklappt steht bei jedem geänderten Feld rechts im Feld der alte Wert („vorher: 0“),
links markiert ein oranger Balken die Änderung.

![Adapter-Einstellungen mit vorher-Werten](../img/de/vorher-nachher.png)

#### Prüfen vor dem Schreiben

**Prüfen** ist ein Probelauf ohne Änderung: Warnungen (z. B. „Quelle und Ziel loggen doppelt“), welche
Einstellungen wohin gehen und wie viele Historien-Werte je Ziel geschrieben werden – mit Zeitraum und
geschätzter Dauer. Aus dem Dialog heraus kann direkt geschrieben werden.

![Prüfen-Dialog mit Warnungen, Einstellungen und Historie](../img/de/pruefen.png)

#### Historie ansehen

**📈 Historie anzeigen** zeigt Quelle, vorhandene Werte des Ziels und das **Ergebnis** nach dem Schreiben
in einem Diagramm. Ein Klick ins Diagramm setzt einen Schnitt-Zeitpunkt oder schließt einen Wert aus.

![Historie von alter und neuer Quelle mit Ergebnis](../img/de/historie.png)

#### Wo wird die alte ID noch benutzt?

**Referenzen** sucht die alten IDs in Skripten, Adapter-Konfigurationen, Lovelace, Aliasen,
Räumen/Funktionen und VIS – die verknüpften Quellen automatisch. „Ersetzungsliste kopieren“ liefert alt;neu.
Ausführlicher sucht der Adapter _Object Radar_.

![Referenzen: Skript, Alias und Raum nutzen die alte ID](../img/de/referenzen.png)

### Umziehen

#### Adapterwechsel direkt (ohne Alias)

Das neue Gerät soll die Historie und die Einstellungen des alten bekommen. Quelle links auf das Ziel rechts
ziehen. Das Ziel ist ein normaler Datenpunkt: Es bekommt **Historie und Einstellungen, keinen Live-Wert** –
das sagt auch der Abschnitt _Alias-Bezug_. Im Bild [Überblick](#überblick-quelle-linien-ziel) sind die drei
Werte so verknüpft.

- Werte im Zeitraum, in dem das Ziel schon selbst geloggt hat, werden nicht doppelt geschrieben.
- _Einstellungen an der Quelle_ bestimmt, ob die Quelle danach weiter loggt (Standard), abgeschaltet oder
  entfernt wird.

#### Auf Alias umstellen

Der Wert soll künftig über einen Alias laufen. Mit **Erstellungsmodus** oder durch Ziehen eines Geräts auf
einen Alias-Ordner entstehen die Aliase als **Entwurf** (kursiv); sie lesen live von der Quelle und bekommen
Einstellungen und Historie. Angelegt wird erst beim Schreiben.

![Neue Aliase als Entwurf, verknüpft mit dem alten Thermostat](../img/de/uc2-alias.png)

#### Alias auf die neue Quelle umhängen

Ein bestehender Alias bekommt eine zweite Quelle. Der Live-Wert (`alias.id`) kommt von der als **live**
markierten, die Historie aus beiden – die **Überlappung** legt fest, wie: _Wechsel_ (jede Quelle bis zum
Beginn der nächsten), _alle Werte_, _eine Quelle bevorzugen_ oder _Schnitt zu einem Zeitpunkt_.

![Alias mit alter und neuer Quelle](../img/de/uc3-umhaengen.png)

#### Umrechnung

Je Quelle unter _Umrechnung_ (zugeklappt; „gesetzt“ zeigt, dass etwas eingestellt ist): Datentyp,
Nachkommastellen, _Ziel = Quelle × Faktor + Offset_, Ja/Nein umkehren, Wertetabelle oder eigene Formel.
Die Vorschau rechnet mit dem echten Wert. Bei einem Alias gilt sie live und für die Historie, bei einem
normalen Datenpunkt nur für die übernommene Historie.

![Umrechnung mit Offset −0,5 und Vorschau](../img/de/umrechnung.png)

### Ändern und aufräumen

#### ID umbenennen

**✎ Umbenennen** ändert die ID eigener Objekte (`alias.0`, `0_userdata.0`): Das Objekt wird unter der neuen
ID angelegt, Wert, Historie, Aliase und Räume ziehen mit, das alte wird auf Wunsch gelöscht. Die Liste
zeigt, was angepasst wird.

![Umbenennen-Assistent](../img/de/umbenennen.png)

#### DB-Name ändern

Unter _Historie → Gespeichert unter_ (✎) legt man fest, unter welchem Namen der history-Adapter die Werte
speichert. Mit **Vorhandene Werte mitnehmen** ziehen die Werte um – so läuft die Historie über einen
ID-Wechsel hinweg weiter. Nur für den history-Adapter.

![DB-Namen ändern mit Umzug der Werte](../img/de/db-name.png)

#### Historie & Adapter (Werkzeuge)

**🧹 … Werte** am markierten Knoten: Einträge zählen, einen Zeitraum löschen, ausdünnen (runden, nur
Änderungen, ein Wert je Intervall) und Adapter an den Werten abschalten – jeweils mit Vorschau und auf
Wunsch mit Sicherung zum Wiederherstellen.

![Historie & Adapter](../img/de/werkzeuge.png)

#### Objekte löschen

🗑 im Kopf der Eigenschaften markiert ein Objekt zum Löschen; es wird beim Schreiben gelöscht (vorher
gesichert) und lässt sich mit dem Lauf zurücknehmen.

### Sicherheit

#### Verlauf und Rücknahme

Jedes Schreiben steht im **Verlauf** mit Bericht. **Rollback** stellt die Objekte vom Stand vor dem Lauf
wieder her, löscht angelegte Objekte und entfernt die geschriebene Historie – überall dort, wo das Ziel
vorher keine eigenen Werte hatte.

![Verlauf der Läufe](../img/de/verlauf.png)

**Getestet** (Testserver, Beispieldaten oben): Adapterwechsel direkt, Auf Alias umstellen, Alias umhängen,
Umrechnung, Löschen, DB-Name und Umbenennen – jeweils Prüfen, Schreiben, Ergebnis kontrollieren und
Rücknahme.

## Voraussetzungen

- Admin ≥ 7.6.20, js-controller ≥ 6.0.11
- history-Adapter ≥ 5.2.0 für die Historie (eine Instanz, in der Instanz-Konfiguration wählbar). Historie in
  SQL oder InfluxDB wird nicht übertragen – deren **Einstellungen** am Objekt schon.

**Installation vor dem ersten Release:** Der Adapter ist noch in keinem ioBroker-Repository. Im Admin unter
„Adapter“ → GitHub-Symbol → „Benutzerdefiniert“ `https://github.com/smolo-de/ioBroker.objectmigrator/tree/dev`
eintragen (der Branch `dev` enthält die gebauten Dateien), danach eine Instanz anlegen.

## Aufbau
Admin → **„Object Migrator“**. Oben stehen die Ansichten **Editor**, **Verlauf**, **Referenzen** und **DB-Namen**.
Der Tab spricht die Sprache des Systems (Admin → System-Einstellungen), in allen 11 ioBroker-Sprachen.
rechts daneben die Sprache **DE/EN**.

### Editor

| Bereich            | Inhalt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Quelle** (links) | Objektbaum ab einem frei wählbaren Knoten („Anzeigen ab“) oder **„Alle Objekte“** (ganzer Objektbaum; eine Adapter-Instanz wird erst beim Aufklappen geladen). „↑“ geht eine Ebene hoch, über einer Instanz zu „Alle Objekte“; beim Darüberfahren erscheint an jedem Knoten „⤓ hier anzeigen ab“ (oder Doppelklick). Strg/Shift-Klick markiert mehrere Objekte                                                                                                                                                                                                                                                                                                                                                                                               |
| **Linien** (Mitte) | Verknüpfungen Quelle → Ziel. Grün = passt, orange = andere Einheit/Rolle, rot = anderer Typ, grau = migriert, grau gestrichelt = eingelesen und unverändert, gepunktet mit Pfeil = Schreib-ID (der Alias schreibt dorthin). Bei zugeklappten Knoten gebündelt mit Anzahl. Ist eine Zeile markiert, werden ihre Linien hervorgehoben (bei einem Knoten: die der Werte darunter) und die übrigen blasser; **Esc** oder ein zweiter Klick auf die Zeile hebt die Auswahl auf. Über den Linien: Schalter **„Alle Verbindungen“** (aus: bei einer Auswahl sind nur deren Linien zu sehen), **„↔ Read State/Write State/Individuell“** (was das Ziehen auf einen Alias setzt, siehe unten) und **„? Linien“** mit der Erklärung aller Linienarten und Markierungen |
| **Ziel** (rechts)  | Zielbaum mit Entwürfen (kursiv, „Entwurf“) und vorhandenen Objekten. „✎ geändert“ markiert vorhandene Objekte mit offenen Änderungen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Eigenschaften**  | Details der markierten Zeile; oben rechts ★ als Vorlage speichern und 🗑 aus dem Entwurf entfernen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

Die Breite der Bereiche lässt sich an den Trennern verschieben.

## Ablauf

1. **Quelle wählen:** links „Anzeigen ab“ setzen, z. B. die Instanz des alten Adapters.
2. **Erstellungsmodus:** Basispfad festlegen (z. B. `alias.0.Geraete.Thermostat`) → „Spiegeln“.
   Die Struktur wird als Entwurf angelegt. Mit markierten Objekten links wird nur die Auswahl
   gespiegelt. Unter **„Verknüpfen“** wählst du, welche gespiegelten Werte gleich eine Linie zu ihrer
   Quelle bekommen:
    - **jeden gespiegelten Wert** (Standard)
    - **nur Werte mit Adapter-Einstellungen** (Historie, influxdb, lovelace …): Bei vielen Werten
      – z. B. 450 – sind nur die verknüpft, deren Historie und Einstellungen übernommen werden sollen
    - **keine**: nur die Struktur; verknüpft wird danach per Ziehen

    Werte ohne Verknüpfung entstehen ohne Quelle (siehe „Neue Objekte anlegen“). Die Wahl merkt sich
    der Browser.

3. **Neuen Adapter verknüpfen:** Knoten links auf Knoten rechts ziehen (Zuordnung nach Pfad oder
   Name) oder State auf State. Mehrere Quellen pro Ziel werden zusammengeführt.

    **Read State oder Write State:** Die Auswahl **„↔“** über den Linien legt fest, was das Ziehen auf
    einen Alias setzt:
    - **Read-State-Modus** (Standard): eine weitere Quelle (`alias.id`), die Historie wird zusammengeführt
    - **Write-State-Modus**: der Alias liest weiter von seinem Read State und schreibt auf das gezogene
      Objekt (`alias.id = { read, write }`, z. B. getrennte Datenbausteine für Lesen und Schreiben).
      Ein bestehender Alias, der noch nicht eingelesen ist, behält seinen Read State (seine Zuordnung
      wird dabei eingelesen). Hat der Alias noch gar keinen Read State, wartet der Write State auf den
      nächsten, der verknüpft wird („Read State fehlt noch“). Ist das gezogene Objekt schon der Read
      State, wird es übersprungen
    - **Individuelle Entscheidung**: Beim Ziehen auf einen Alias fragt der Editor „Als Alias-Read-State
      setzen“ oder „Als Alias-Write-State setzen“ (nicht, wenn das Objekt schon sein Read State ist);
      beim Ziehen eines Knotens gilt die Auswahl für alle Werte

    Die Write-State-Linie (gepunktet mit Pfeil) lässt sich anklicken und mit **Entf** oder
    **„✕ Write State entfernen“** wieder entfernen.

    Im Panel steht die Schreib-ID unter der Lese-Quelle („✎ schreibt auf …“, 🔍 ändern, ✕ entfernen) oder
    lässt sich dort mit **„✎ Schreib-ID setzen“** auswählen. Sie gehört zu dieser Lese-Quelle: Wird eine
    andere Quelle live, gilt sie nicht mehr. Die Auswahl merkt sich der Browser.

4. **Aufräumen:** rechts umbenennen, verschieben (ziehen), entfernen, neue Werte anlegen.
5. **Prüfen** → **Schreiben**.

## Neue Objekte anlegen

Im Panel eines Alias-Knotens rechts: **„+ Neuer Wert“**, **„+ Neuer Kanal“**, **„+ Neuer Ordner“**,
**„+ Neues Gerät“**. Tooltips und das **„?“** daneben erklären, was jeweils entsteht:

- **Wert** (State): Typ, Rolle, Einheit, min/max, lesbar/schreibbar im Panel. Eine Quelle bekommt er
  durch Ziehen oder ID-Eingabe unter „Quellen“. **Ohne Quelle** wird er ohne `alias.id` angelegt –
  „Prüfen“ warnt, dass er keine Werte liefert, bis später eine Quelle verknüpft ist.
- **Kanal** (channel): bündelt die Werte einer Funktion, z. B. „Heizkreis 1“; Visualisierungen und
  Sprachassistenten erkennen Geräte meist an Kanal oder Gerät mit passenden Rollen.
- **Ordner** (folder): nur Gliederung. **Gerät** (device): ein physisches Gerät, z. B. „Thermostat“.

Alles Neue ist ein Entwurf und entsteht erst beim „Schreiben“; ein Rollback löscht es wieder.

## Eigenschaften eines Ziel-Werts

- **Objekt:** ID, Name, Rolle, Einheit, Typ, min/max, lesbar/schreibbar (bei Entwürfen).
- **Quellen:** alle verknüpften Quellen mit Kompatibilität. „live“ markiert die Quelle, von der
  der Alias seinen Wert bekommt (`alias.id`, Standard: die zuletzt verknüpfte, also der neue
  Adapter). Neue Quelle per ID eingeben oder mit 🔍 auswählen.
- **Umrechnung** je Quelle: Ergebnis-Typ (Zahl, Text, Logikwert), Faktor/Offset, Nachkommastellen,
  Invertieren, Text danach, Wertetabelle (auch aus `common.states`) oder eigene Formel. Daraus
  entstehen `alias.read/write`. **Dieselbe Formel rechnet die migrierte Historie um.** Die Vorschau
  zeigt den aktuellen Wert vorher/nachher.
- **Historie:** migrieren ja/nein und die **Überlappung**:
    - _Wechsel_ (Standard bei mehreren Quellen): jede Quelle bis zum Beginn der nächsten
    - _alle Werte übernehmen_
    - _bevorzugen_: im Überlappungszeitraum nur eine Quelle
    - _Schnitt bei Zeitpunkt_: vorher alt, danach neu
- **Adapter-Einstellungen:** jeder installierte Adapter mit Einstellungen je Datenpunkt erscheint mit
  Schalter und seinem eigenen Formular – wie im Objekt-Dialog des Admin. Auch Adapter, die an der
  Quelle nicht gesetzt waren, lassen sich einschalten.
- **Einstellungen an der Quelle:** _unverändert lassen_ (Standard), _deaktivieren_ oder _entfernen_.
  Bleibt die History an der Quelle aktiv, loggen Quelle und Ziel doppelt – „Prüfen“ weist darauf hin.
- **Räume/Funktionen übernehmen:** die Mitgliedschaften der Quelle werden auf das Ziel übertragen.

## History-Vorschau (📈)

Zeigt alle Quellen, das vorhandene Ziel und das **Ergebnis** (Überlappung, Umrechnung und
Ausschlüsse angewendet). Bei großen Reihen Min/Max je Intervall, beim Hineinzoomen Rohwerte.

- **Schnitt bei Zeitpunkt:** Modus einschalten, ins Diagramm klicken → Überlappungsregel „Schnitt“.
- **Wert ausschließen:** Modus einschalten, auf einen Rohwert einer Quelle klicken (rot markiert);
  erneuter Klick nimmt ihn wieder auf.

## Vorlagen

Einen Knoten rechts mit ★ als Vorlage speichern. Texte wie der Gerätename werden dabei durch
Platzhalter ersetzt (`Thermostat` → `{{name}}`). „★ Aus Vorlage“ legt die Struktur mit allen
Einstellungen und Umrechnungen unter einem neuen Pfad an und fragt die Platzhalter ab. Ist links ein
Knoten markiert, werden die neuen Werte nach Pfad/Name mit ihm verknüpft.

## Prüfen und Schreiben

**Prüfen** zeigt ohne etwas zu ändern:

- Fehler und Warnungen, nach Ziel gruppiert
- anzulegende Objekte
- Einstellungen je Ziel mit Adapter-Symbolen
- geänderte Alias-Zuordnungen (bisher → neu)
- je Ziel und Quelle die Anzahl der Werte, den Zeitraum, die am Ziel vorhandenen Werte und wie viele
  höchstens geschrieben werden, dazu die geschätzte Dauer

Ist rechts ein Knoten markiert, kann **nur dieser Teilbaum** geprüft und geschrieben werden.

**Schreiben** fragt nach und läuft im Hintergrund: Objekte anlegen → Historie migrieren →
Einstellungen und Alias-Zuordnungen setzen → nachholen, was die Quellen währenddessen geloggt haben.

Während des Laufs ist der **Plan gesperrt**. Unten stehen nur noch zwei Knöpfe:

- **Stop** hält nach dem aktuellen Block an. Erneutes „Schreiben“ setzt fort; Werte mit vorhandenem
  Zeitstempel werden übersprungen.
- **Abbruch** hält an und nimmt den Lauf zurück (wie „Zurücknehmen“ im Verlauf).

Das **Log** unter dem Editor zeigt live, was passiert: je Ziel geschriebene, schon vorhandene und
ausgelassene Werte, bei großen Zielen alle 10 Sekunden den Stand. Seine Höhe ändert man durch Ziehen
an der Oberkante; der Browser merkt sie sich. Dasselbe Log steht später im
Bericht unter „Verlauf“.

**Einstellungen an der Quelle – deaktivieren:** History-Adapter werden abgeschaltet
(`enabled: false`, die Einstellungen bleiben stehen), alle anderen Adapter-Einstellungen (z. B.
lovelace) werden entfernt – so wie der Admin es beim Abschalten macht. Nur so zieht eine
lovelace-Entität ans Ziel um und das Dashboard läuft ohne Änderung weiter.

**Zwischendurch woanders hin:** Wer im Admin kurz auf „Objekte“ oder „Adapter“ wechselt, findet beim
Zurückkommen alles wie verlassen vor – Plan, Rückgängig, Auswahl, aufgeklappte Knoten, Filter,
Scrollposition, Log. Das gilt im selben Browser-Tab; ein neuer Tab beginnt mit dem gespeicherten Plan.

### Beispiel: Adapterwechsel mit Alias-Gerät

Ein Thermostat kam bisher über `hm-rpc` und kommt jetzt über `zigbee` – die Historie soll bleiben, die Werte
sollen künftig vom neuen Adapter kommen:

1. Rechts ein neues **Gerät** anlegen (z. B. „Heizung“), links die alten Werte (Temperatur, Ventil)
   markieren und auf das Gerät ziehen. Bei beiden „Einstellungen an der Quelle: deaktivieren“ – dann
   ziehen Historie und lovelace-Entität zum Alias um.
2. **Schreiben**: Der Alias bekommt die ganze alte Historie und loggt selbst weiter.
3. Danach (oder gleich vor dem ersten Schreiben) links „Anzeigen ab“ auf den neuen Adapter stellen und
   dessen Werte (`local_temperature`, `pi_heating_demand`) auf dieselben Alias-Werte ziehen. Der
   Alias liest standardmäßig die **zuletzt verknüpfte** Quelle.
4. **Schreiben**: Der Alias zeigt jetzt auf den neuen Adapter, Historie und Dashboard bleiben, neue
   Werte werden am Alias weitergeloggt.

## Bestehende Zuordnungen einlesen

Ein Alias-Gerät, das es schon gibt (von Hand angelegt oder aus einem früheren Lauf), lässt sich in den
Editor holen: das Symbol **⇠** rechts in der Zeile (oder „⇠ einlesen“ im Panel) – an jedem Knoten,
unter dem es noch nicht eingelesene Zuordnungen gibt, auch am obersten Knoten und an einzelnen Werten. Jede `alias.id` wird zur Linie zu ihrer Quelle.
Links werden die Quellen aufgeklappt; liegen sie außerhalb von „Anzeigen ab“ links, wird „Anzeigen ab“ so weit
erweitert, dass alle zu sehen sind – bei Quellen in mehreren Adaptern bis **„Alle Objekte“**:

- **gestrichelt grau** = eingelesen und unverändert – „Schreiben“ macht dafür nichts
- Formeln (`alias.read`/`alias.write`) stehen als Experten-Umrechnung im Panel, eine getrennte
  Schreib-ID (`alias.id = { read, write }`) bleibt erhalten, solange die Lese-Quelle live ist. Sie
  hat eine eigene Linie (gepunktet, Pfeil zum Objekt, auf das geschrieben wird); im Panel steht sie
  unter der Quelle („✎ schreibt auf …“), und das Objekt links zeigt, welcher Alias dorthin schreibt
- Historie und Einstellungen sind bei eingelesenen Werten zunächst **aus** – für das reine Umhängen
  braucht es keine History-Migration. Im Panel lassen sie sich einschalten.

Ändern wie gewohnt: eine andere Quelle auf den Alias ziehen (die zuletzt verknüpfte wird `alias.id`),
Umrechnung ändern, Verknüpfung lösen. Die Linie wird dann normal gezeichnet, „Prüfen“ zeigt genau die
Änderung. Im Panel eines Alias steht immer, worauf er gerade zeigt.

**Zurücknehmen:** Direkt nach dem Einlesen bietet die Meldung **„Rückgängig“** an (auch die erweiterte
„Anzeigen ab“ links wird zurückgesetzt). Später das Symbol **↶** in der Zeile (an jedem Wert und Knoten mit eingelesenen Zuordnungen) oder
„↶ Einlesen zurücknehmen“ im Panel:
Die eingelesenen Zuordnungen dort und darunter verlassen den Plan wieder. Seitdem geänderte bleiben
(die Meldung nennt ihre Anzahl) – sie lassen sich einzeln lösen (Linie auswählen, Entf). Strg+Z
funktioniert wie bei jeder Aktion.

## DB-Namen

Der **history-Adapter** kann einen Datenpunkt per Einstellung „Alias-ID“ unter einem **anderen
Namen** speichern. Solche Datenpunkte tragen in den Bäumen ein lila **DB**, das Panel
zeigt je Instanz „speichert als …“. Die Ansicht **„DB-Namen“** listet alle Umleitungen mit der Zahl der
Werte unter dem Namen.

- **ändern**: neuer Name; leer = wieder unter der eigenen ID
- **auflösen**: zurück auf die eigene ID
- **Vorhandene Werte mitnehmen** (nur bei der history-Instanz des Migrators): die Werte unter dem alten
  Namen werden über die history-API unter den neuen kopiert. Die Daten unter dem alten Namen bleiben
  stehen.

Das läuft als normaler Lauf mit Log, Bericht und Rollback. Der Rollback stellt die Einstellung wieder
her und entfernt die umgezogenen Werte – außer, am Ziel lagen im selben Zeitraum schon Werte (dann
bleiben sie, weil sie sich nicht sicher trennen lassen; der Bericht sagt das).

## Verlauf und Rollback

Jeder Lauf erscheint im **Verlauf** mit Bericht (geschrieben / schon vorhanden je Ziel). Der
**Rollback** zeigt vorher, was passiert:

- Objekte werden auf den Stand vor dem Lauf zurückgesetzt (spätere Änderungen gehen verloren)
- angelegte Objekte werden gelöscht, samt ihrer ganzen Historie (auch was sie nach dem Lauf selbst
  geloggt haben)
- bei schon vorhandenen Zielen wird die geschriebene Historie entfernt – nur wenn sie vorher im
  Zeitraum keine Werte hatten

## Referenzen

Sucht, wo die alten IDs noch verwendet werden: Skripte, Adapter-Konfigurationen (z. B. telegram),
lovelace-Dashboards, Aliase, Räume/Funktionen und VIS-Projekte. Die Ersetzungsliste (alt;neu) lässt
sich kopieren.

## Entwurf

Der Entwurf wird automatisch im Adapter gespeichert (nicht im Browser). Ist er in einem anderen
Fenster geändert worden, fragt der Editor, welcher Stand gelten soll. **„Plan leeren“** entfernt alle
Entwürfe, Verknüpfungen und Änderungen (Strg+Z macht es rückgängig).

## Haftungs- und Gewährleistungsausschluss

- Der Object Migrator ändert Objekte und ihre Einstellungen und schreibt historische Werte in deine
  ioBroker-Installation. **Vor dem ersten „Schreiben“ eine vollständige Sicherung anlegen** (z. B. mit
  BackItUp, einschließlich der Daten des history-Adapters).
- **Gewährleistungsausschluss:** Die Software wird bereitgestellt, wie sie ist („as is“), **ohne jede
  Gewährleistung** – weder ausdrücklich noch stillschweigend, insbesondere ohne Gewähr für
  Fehlerfreiheit, Marktgängigkeit, Eignung für einen bestimmten Zweck oder die Nichtverletzung von
  Rechten Dritter.
- **Haftungsausschluss:** Die Nutzung erfolgt **auf eigenes Risiko**. Soweit gesetzlich zulässig, wird
  keine Haftung für Schäden übernommen, insbesondere nicht für Datenverlust (Objekte, Einstellungen,
  historische Werte) oder Ausfälle. Unberührt bleibt die Haftung für Vorsatz und grobe Fahrlässigkeit
  sowie nach zwingenden gesetzlichen Vorschriften.
- Es gilt die [MIT-Lizenz](../../LICENSE); bei Abweichungen geht der englische Lizenztext vor.
- Privates Projekt, in der Freizeit entwickelt und ohne geschäftliches Ziel; kein offizielles
  ioBroker-Projekt. Alle genannten Produkt- und Firmennamen sowie Logos sind Marken™ oder eingetragene®
  Marken ihrer jeweiligen Inhaber. Ihre Nennung bedeutet keine Verbindung zu ihnen und keine
  Unterstützung durch sie.
