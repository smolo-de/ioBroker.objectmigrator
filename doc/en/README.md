<img src="../../admin/objectmigrator.png" width="80" alt="Object Migrator">

# Object Migrator – documentation

The Object Migrator transfers **historized values** and **object settings** from one adapter
to alias objects or to the objects of another adapter. Typical case: a device is delivered by a new
adapter from now on. The alias should contain both histories without gaps, and all
settings (history, lovelace, telegram, influxdb …) should be kept.

[Deutsche Version](../de/README.md)

> **Disclaimer:** Object Migrator is a private project, developed in my spare time. It is not an official ioBroker product and not affiliated with the ioBroker GmbH. Use it at your own risk – there is no warranty and no guaranteed support. Questions and bug reports are welcome as [GitHub issues](https://github.com/smolo-de/ioBroker.objectmigrator/issues).

> **Principle:** Nothing is changed until you click **"Write"**. The sources are only
> read and stay unchanged unless you set something else. Every run can be rolled back in the
> **"History of runs"**.
>
> **Create a full backup before the first "Write".** Use is at your own
> risk and without warranty – see [Disclaimer](#disclaimer).

## Contents

- [Use cases](#use-cases)
- [Requirements](#requirements)
- [Layout](#layout)
- [Workflow](#workflow)
- [Creating new objects](#creating-new-objects)
- [Properties of a target value](#properties-of-a-target-value)
- [History preview (📈)](#history-preview-)
- [Templates](#templates)
- [Check and write](#check-and-write)
- [Reading in existing mappings](#reading-in-existing-mappings)
- [DB names](#db-names)
- [History of runs and rollback](#history-of-runs-and-rollback)
- [References](#references)
- [Draft](#draft)
- [Disclaimer](#disclaimer)

## Use cases

The images show one continuous example: an **old thermostat** (e.g. hm-rpc) with actual temperature, set temperature and
valve, 14 days of history, history and lovelace settings and a room; a **new thermostat** (e.g. zigbee)
that has been logging for 2 days; an alias `alias.0.Beispiel.Wohnzimmer.Temperatur` that still reads from the old thermostat;
and a script that uses the old ID.

| Purpose                 | Use case                                                                                                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **View and check**      | [Overview](#overview-source-lines-target) · [Before/after](#beforeafter-of-the-settings) · [Check](#check-before-writing) · [View history](#viewing-the-history) · [References](#where-is-the-old-id-still-used) |
| **Move**                | [Direct adapter switch](#direct-adapter-switch-without-alias) · [Switch to an alias](#switching-to-an-alias) · [Re-point an alias](#re-pointing-an-alias-to-the-new-source) · [Conversion](#conversion)          |
| **Change and clean up** | [Rename](#renaming-an-id) · [DB name](#changing-the-db-name) · [History & adapters](#history--adapters-tools) · [Delete](#deleting-objects)                                                                      |
| **Safety**              | [History of runs and undo](#history-of-runs-and-undo)                                                                                                                                                            |

### View and check

#### Overview: source, lines, target

The source is on the left, the target on the right, the lines in between. Clicking a value shows its
**"Properties"** on the right: at the top name, current value, ID (⧉ copies it) and features, below them the sections
_"Alias reference"_, _"Take from"_ or _"Alias source"_, _"History"_ and _"Adapter settings"_ (⊟/⊞ collapses or expands
all of them).

![Editor with source, lines and target](../img/en/uebersicht.png)

#### Before/after of the settings

Every adapter card says what happens when writing: **"new at the target"**, **"2 changed"** or **"is
switched off"**. When expanded, every changed field shows the old value on its right ("before: 0"),
and an orange bar on the left marks the change.

![Adapter settings with before values](../img/en/vorher-nachher.png)

#### Check before writing

**"Check"** is a dry run without changes: warnings (e.g. "source and target both log"), which
settings go where and how many history values are written per target – with period and
estimated duration. You can write directly from the dialog.

![Check dialog with warnings, settings and history](../img/en/pruefen.png)

#### Viewing the history

**📈 "Show history"** shows the source, the existing values of the target and the **"Result"** after writing
in one chart. A click into the chart sets a cut time or excludes a value.

![History of old and new source with result](../img/en/historie.png)

#### Where is the old ID still used?

**"References"** searches the old IDs in scripts, adapter configurations, lovelace, aliases,
rooms/functions and VIS – the linked sources automatically. "Copy replacement list (old;new)" returns old;new.
The adapter _Object Radar_ searches in more detail.

![References: script, alias and room use the old ID](../img/en/referenzen.png)

### Move

#### Direct adapter switch (without alias)

The new device should get the history and the settings of the old one. Drag the source on the left onto the target on the right.
The target is a normal state: it gets **history and settings, no live value** –
the section _"Alias reference"_ says so too. In the image [Overview](#overview-source-lines-target) the three
values are linked this way.

- Values in the period in which the target has already logged itself are not written twice.
- _"Settings at the source"_ decides whether the source keeps logging afterwards (default), is switched off or
  removed.

#### Switching to an alias

The value should run through an alias from now on. With **"Create mode"** or by dragging a device onto
an alias folder, the aliases are created as a **"Draft"** (italic); they read live from the source and get
settings and history. They are created only when writing.

![New aliases as a draft, linked to the old thermostat](../img/en/uc2-alias.png)

#### Re-pointing an alias to the new source

An existing alias gets a second source. The live value (`alias.id`) comes from the one marked as **live**,
the history from both – the **"Overlap"** decides how: _switch_ (every source until the
next one starts), _take all values_, _prefer_ one source or _cut at time_.

![Alias with old and new source](../img/en/uc3-umhaengen.png)

#### Conversion

Per source under _"Conversion"_ (collapsed; "set" shows that something is configured): data type,
decimals, _target = source × factor + offset_, invert yes/no, value table or own formula.
The preview calculates with the real value. For an alias it applies live and to the history, for a
normal state only to the copied history.

![Conversion with offset −0.5 and preview](../img/en/umrechnung.png)

### Change and clean up

#### Renaming an ID

**✎ "Rename"** changes the ID of own objects (`alias.0`, `0_userdata.0`): the object is created under the new
ID, value, history, aliases and rooms move along, the old one is deleted if you want. The list
shows what is changed.

![Rename assistant](../img/en/umbenennen.png)

#### Changing the DB name

Under _"History" → "Stored as"_ (✎) you set under which name the history adapter stores the
values. With **"Move the existing values"** the values move along – so the history continues across an
ID change. Only for the history adapter.

![Changing the DB name with moving the values](../img/en/db-name.png)

#### History & adapters (tools)

**🧹 … values** at the selected node: count entries, delete a period, thin (round, changes
only, one value per interval) and switch adapters off at the values – each with a preview and, if you
want, with a backup to restore.

![History & adapters](../img/en/werkzeuge.png)

#### Deleting objects

🗑 in the header of the properties marks an object for deletion; it is deleted when writing (backed up
first) and can be restored by rolling back the run.

### Safety

#### History of runs and undo

Every write is listed in the **"History of runs"** with a report. **"Rollback"** restores the objects as they were before the run,
deletes created objects and removes the written history – wherever the target
had no values of its own before.

![History of runs](../img/en/verlauf.png)

**Tested** (test server, example data above): direct adapter switch, switch to an alias, re-point an alias,
conversion, delete, DB name and rename – each with check, write, checking the result and
undo.

## Requirements

- Admin ≥ 7.6.20, js-controller ≥ 6.0.11
- history adapter ≥ 5.2.0 for the history (one instance, selectable in the instance configuration). History in
  SQL or InfluxDB is not transferred – their **settings** at the object are.

**Installation before the first release:** the adapter is not in an ioBroker repository yet. In the admin under
"Adapters" → GitHub icon → "Custom" enter `https://github.com/smolo-de/ioBroker.objectmigrator/tree/dev`
(the branch `dev` contains the built files), then add an instance.

## Layout
Admin → **"Object Migrator"**. At the top are the views **"Editor"**, **"History of runs"**, **"References"** and **"DB names"**.
The tab uses the language of the system (admin → system settings), in all 11 ioBroker languages.
next to them on the right the language **DE/EN**.

### Editor

| Area                 | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **"Source"** (left)  | Object tree from a freely chosen node ("Show from") or **"All objects"** (whole object tree; an adapter instance is loaded only when it is expanded). "↑" goes one level up, above an instance to "All objects"; when hovering, "⤓ show from here" appears at every node (or double-click). Ctrl/Shift-click selects several objects                                                                                                                                                                                                                                                                                                                                                |
| **Lines** (middle)   | Links source → target. Green = fits, orange = other unit/role, red = other type, grey = migrated, grey dashed = read in and unchanged, dotted with arrow = write ID (the alias writes there). Bundled with a count at collapsed nodes. If a row is selected, its lines are highlighted (for a node: those of the values below it) and the others are faded; **Esc** or a second click on the row clears the selection. Above the lines: switch **"All connections"** (off: with a selection only its lines are visible), **"↔ Read state/Write state/Individual"** (what dragging onto an alias sets, see below) and **"? Lines"** with the explanation of all line types and marks |
| **"Target"** (right) | Target tree with drafts (italic, "Draft") and existing objects. "✎ changed" marks existing objects with pending changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **"Properties"**     | Details of the selected row; at the top right ★ saves as a template and 🗑 removes from the draft                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

The width of the areas can be changed at the dividers.

## Workflow

1. **Choose the source:** on the left set "Show from", e.g. to the instance of the old adapter.
2. **Create mode:** set the base path (e.g. `alias.0.Geraete.Thermostat`) → "Mirror".
   The structure is created as a draft. With objects selected on the left, only the selection is
   mirrored. Under **"Link"** you choose which mirrored values get a line to their
   source right away:
    - **every mirrored value** (default)
    - **only values with adapter settings** (history, influxdb, lovelace …): with many values
      – e.g. 450 – only those are linked whose history and settings should be taken over
    - **none**: only the structure; linking is done afterwards by dragging

    Values without a link are created without a source (see "Creating new objects"). The browser
    remembers the choice.

3. **Link the new adapter:** drag a node on the left onto a node on the right (matched by path or
   name) or a state onto a state. Several sources per target are merged.

    **Read state or write state:** the selection **"↔"** above the lines decides what dragging onto
    an alias sets:
    - **"Read state mode"** (default): another source (`alias.id`), the history is merged
    - **"Write state mode"**: the alias keeps reading from its read state and writes to the dragged
      object (`alias.id = { read, write }`, e.g. separate data blocks for reading and writing).
      An existing alias that is not read in yet keeps its read state (its mapping
      is read in along the way). If the alias has no read state at all yet, the write state waits for the
      next one that is linked ("read state still missing"). If the dragged object is already the read
      state, it is skipped
    - **"Individual decision"**: when dragging onto an alias, the editor asks "Set as alias read state"
      or "Set as alias write state" (not if the object is already its read state);
      when dragging a node, the choice applies to all values

    The write state line (dotted with arrow) can be clicked and removed again with **Del** or
    **"✕ Remove write state"**.

    In the panel the write ID is shown below the read source ("✎ writes to …", 🔍 change, ✕ remove) or
    can be chosen there with **"✎ set write ID"**. It belongs to this read source: if another
    source becomes live, it no longer applies. The browser remembers the choice.

4. **Clean up:** on the right rename, move (drag), remove, create new values.
5. **"Check"** → **"Write"**.

## Creating new objects

In the panel of an alias node on the right: **"+ New value"**, **"+ New channel"**, **"+ New folder"**,
**"+ New device"**. Tooltips and the **"?"** next to them explain what each one creates:

- **Value** (state): type, role, unit, min/max, readable/writeable in the panel. It gets a source
  by dragging or by entering an ID under "Sources". **Without a source** it is created without `alias.id` –
  "Check" warns that it delivers no values until a source is linked later.
- **Channel**: groups the values of one function, e.g. "Heating circuit 1"; visualizations and
  voice assistants mostly recognize devices by a channel or device with fitting roles.
- **Folder**: structure only. **Device**: a physical device, e.g. "Thermostat".

Everything new is a draft and is created only by "Write"; a rollback deletes it again.

## Properties of a target value

- **Object:** ID, name, role, unit, type, min/max, readable/writeable (for drafts).
- **Sources:** all linked sources with compatibility. "live" marks the source from which
  the alias gets its value (`alias.id`, default: the last linked one, i.e. the new
  adapter). Enter a new source by ID or choose it with 🔍.
- **Conversion** per source: result type (number, text, boolean), factor/offset, decimals,
  invert, text after, value table (also from `common.states`) or own formula. This
  results in `alias.read/write`. **The same formula converts the migrated history.** The preview
  shows the current value before/after.
- **History:** migrate yes/no and the **"Overlap"**:
    - _Switch_ (default with several sources): every source until the next one starts
    - _take all values_
    - _prefer_: only one source in the overlapping period
    - _cut at time_: old before, new after
- **Adapter settings:** every installed adapter with settings per state appears with a
  switch and its own form – as in the object dialog of the admin. Adapters that were not set
  at the source can be switched on too.
- **Settings at the source:** _leave unchanged_ (default), _disable_ or _remove_.
  If the history stays active at the source, source and target both log – "Check" points this out.
- **Take over rooms/functions:** the memberships of the source are transferred to the target.

## History preview (📈)

Shows all sources, the existing target and the **"Result"** (overlap, conversion and
exclusions applied). For large series min/max per interval, raw values when zooming in.

- **Cut at time:** switch the mode on, click into the chart → overlap rule "cut".
- **Exclude value:** switch the mode on, click a raw value of a source (marked red);
  clicking again takes it back in.

## Templates

Save a node on the right as a template with ★. Texts like the device name are replaced by
placeholders (`Thermostat` → `{{name}}`). "★ From template" creates the structure with all
settings and conversions under a new path and asks for the placeholders. If a
node is selected on the left, the new values are linked to it by path/name.

## Check and write

**"Check"** shows without changing anything:

- errors and warnings, grouped by target
- objects to create
- settings per target with adapter icons
- changed alias mappings (before → new)
- per target and source the number of values, the period, the values existing at the target and how many
  are written at most, plus the estimated duration

If a node is selected on the right, **only this subtree** can be checked and written.

**"Write"** asks for confirmation and runs in the background: create objects → migrate history →
set settings and alias mappings → catch up on what the sources logged in the meantime.

During the run the **plan is locked**. At the bottom only two buttons are left:

- **"Stop"** stops after the current chunk. Another "Write" continues; values with an existing
  timestamp are skipped.
- **"Abort"** stops and rolls the run back (like "Rollback" in the "History of runs").

The **"Log"** below the editor shows live what happens: per target the written, already existing and
skipped values, for large targets the progress every 10 seconds. You change its height by dragging
its top edge; the browser remembers it. The same log is later shown in the
report under "History of runs".

**Settings at the source – disable:** history adapters are switched off
(`enabled: false`, the settings stay), all other adapter settings (e.g.
lovelace) are removed – the same way the admin does it when switching off. Only this way does a
lovelace entity move to the target and the dashboard keeps working without changes.

**Going elsewhere in between:** if you briefly switch to "Objects" or "Adapters" in the admin, you find
everything as you left it when you come back – plan, undo, selection, expanded nodes, filters,
scroll position, log. This applies in the same browser tab; a new tab starts with the saved plan.

### Example: adapter switch with an alias device

A thermostat used to come via `hm-rpc` and now comes via `zigbee` – the history should stay, the values
should come from the new adapter from now on:

1. On the right create a new **device** (e.g. "Heizung"), on the left select the old values (temperature, valve)
   and drag them onto the device. For both set "Settings at the source: disable" – then
   history and lovelace entity move to the alias.
2. **"Write"**: the alias gets the whole old history and keeps logging itself.
3. Afterwards (or right before the first write) set "Show from" on the left to the new adapter and
   drag its values (`local_temperature`, `pi_heating_demand`) onto the same alias values. By default the
   alias reads the **last linked** source.
4. **"Write"**: the alias now points to the new adapter, history and dashboard stay, new
   values keep being logged at the alias.

## Reading in existing mappings

An alias device that already exists (created by hand or from an earlier run) can be brought into the
editor: the icon **⇠** on the right of the row (or "⇠ read in" in the panel) – at every node
below which there are mappings that are not read in yet, also at the top node and at single values. Every `alias.id` becomes a line to its source.
The sources are expanded on the left; if they are outside "Show from" on the left, "Show from" is
widened until all of them are visible – for sources in several adapters up to **"All objects"**:

- **dashed grey** = read in and unchanged – "Write" does nothing for it
- formulas (`alias.read`/`alias.write`) appear as an expert conversion in the panel, a separate
  write ID (`alias.id = { read, write }`) is kept as long as the read source is live. It
  has a line of its own (dotted, arrow to the object that is written to); in the panel it is shown
  below the source ("✎ writes to …"), and the object on the left shows which alias writes to it
- history and settings are **off** at first for read-in values – just re-pointing
  needs no history migration. They can be switched on in the panel.

Change as usual: drag another source onto the alias (the last linked one becomes `alias.id`),
change the conversion, remove the link. The line is then drawn normally, "Check" shows exactly the
change. The panel of an alias always shows what it currently points to.

**Undo:** right after reading in, the message offers **"Undo"** (the widened
"Show from" on the left is reset too). Later use the icon **↶** in the row (at every value and node with read-in mappings) or
"↶ Undo read-in" in the panel:
the read-in mappings there and below leave the plan again. Ones changed since then stay
(the message says how many) – they can be removed one by one (select the line, Del). Ctrl+Z
works as for every action.

## DB names

The **history adapter** can store a state under **another name** via the setting "Alias ID".
Such states carry a purple **DB** in the trees, the panel
shows "stores as …" per instance. The view **"DB names"** lists all redirections with the number of
values under the name.

- **change**: new name; empty = under the own ID again
- **resolve**: back to the own ID
- **"Move the existing values"** (only for the history instance of the migrator): the values under the old
  name are copied to the new one via the history API. The data under the old name
  stays.

This runs as a normal run with log, report and rollback. The rollback restores the setting
and removes the moved values – unless the target already had values in the same period (then
they stay, because they cannot be separated safely; the report says so).

## History of runs and rollback

Every run appears in the **"History of runs"** with a report (written / already existing per target). The
**"Rollback"** shows beforehand what happens:

- objects are reset to the state before the run (later changes are lost)
- created objects are deleted, including their whole history (also what they logged themselves
  after the run)
- for targets that already existed, the written history is removed – only if they had no values in the
  period before

## References

Searches where the old IDs are still used: scripts, adapter configurations (e.g. telegram),
lovelace dashboards, aliases, rooms/functions and VIS projects. The replacement list (old;new) can
be copied.

## Draft

The draft is saved automatically in the adapter (not in the browser). If it was changed in another
window, the editor asks which version should apply. **"Clear plan"** removes all
drafts, links and changes (Ctrl+Z undoes it).

## Disclaimer

- The Object Migrator changes objects and their settings and writes historical values into your
  ioBroker installation. **Create a full backup before the first "Write"** (e.g. with
  BackItUp, including the data of the history adapter).
- **Disclaimer of warranty:** The software is provided "as is", **without any
  warranty** – neither express nor implied, in particular without warranty of
  freedom from errors, merchantability, fitness for a particular purpose or non-infringement of
  third-party rights.
- **Limitation of liability:** Use is **at your own risk**. To the extent permitted by law,
  no liability is accepted for damages, in particular not for data loss (objects, settings,
  historical values) or outages. Liability for intent and gross negligence
  and under mandatory statutory provisions remains unaffected.
- The [MIT License](../../LICENSE) applies; in case of differences the English license text prevails.
- Private project, developed in my spare time and without a commercial purpose; not an official
  ioBroker project. All product and company names and logos mentioned are trademarks™ or registered®
  trademarks of their respective owners. Their mention implies no affiliation with them and no
  endorsement by them.
