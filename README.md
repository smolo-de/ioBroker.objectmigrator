<img src="admin/objectmigrator.png" width="96" alt="Object Migrator">

# ioBroker.objectmigrator

[![NPM version](https://img.shields.io/npm/v/iobroker.objectmigrator.svg)](https://www.npmjs.com/package/iobroker.objectmigrator)
[![Downloads](https://img.shields.io/npm/dm/iobroker.objectmigrator.svg)](https://www.npmjs.com/package/iobroker.objectmigrator)

[![NPM](https://nodei.co/npm/iobroker.objectmigrator.png?downloads=true)](https://nodei.co/npm/iobroker.objectmigrator/)

**Tests:** [![Test and Release](https://github.com/smolo-de/ioBroker.objectmigrator/workflows/Test%20and%20Release/badge.svg)](https://github.com/smolo-de/ioBroker.objectmigrator/actions/workflows/test-and-release.yml)

> **Disclaimer:** This is a private project, developed in my spare time. It is not an official ioBroker product and not affiliated with the ioBroker GmbH. Use it at your own risk – there is no warranty and no guaranteed support. Questions and bug reports are welcome as [GitHub issues](https://github.com/smolo-de/ioBroker.objectmigrator/issues).

**A device gets a new adapter – and its history and settings should come along.** Object Migrator moves **history values** and **object settings** (history, Lovelace, rooms, …) from the objects of one adapter to **aliases** or to the objects of another adapter. You see everything before it happens: nothing is written before "Write", and every run can be rolled back.

> Status: **in development**. The adapter changes objects and writes history data – **make a full backup before the first "Write"** (e.g. with BackItUp, including the data of the history adapter).

Documentation: [Deutsch](doc/de/README.md) · [English](doc/en/README.md)

![Object Migrator](doc/img/en/uebersicht.png)

## Features

**View and check first**

- **Before/after** of every adapter setting at the target: new, changed (with the old value in the field) or switched off
- **Check** (dry run): warnings such as double logging, which settings go where, how many history values per target
- **History preview** of source, target and the result in one chart
- **References**: where the old IDs are still used (scripts, adapter configurations, Lovelace, aliases, rooms, VIS)

**Move**

- **Adapter change directly**: old state → new state, history and settings, without an alias
- **Switch to an alias**: create aliases (create mode, templates) that read live from the source and get its history and settings
- **Re-point an alias**: several sources per target with overlap rules (switch, all, prefer, cut); separate read/write IDs
- **Conversion** per source: type, factor/offset, decimals, invert, value table or own formula – live for aliases, also for the copied history

**Change and clean up**

- **Rename** the ID of own objects (`alias.0`, `0_userdata.0`) – value, history, aliases and rooms come along
- **DB name** of the history adapter (alias ID), optionally moving the values
- **History & adapters**: count, delete a period, thin out, restore from a backup, switch adapters off
- **Delete** objects as part of a run

**Safe**

- Nothing changes at the source by default; every run is backed up and can be **rolled back** in "History of runs"
- Plans can be saved, exported and imported; a run goes on when the admin is closed

The history is transferred with the **history adapter**. History in SQL or InfluxDB is not transferred – their **settings** at the object are.

## Settings

- **History instance** – the history adapter instance used for the history (default `history.0`)
- **Values per storeState chunk / pause between chunks** – how fast the history is written
- **Default base path for create mode** – e.g. `alias.0`
- **Copy settings of not installed adapters** – also take over settings of adapters that are not installed here

## More documents

- [doc/security.md](doc/security.md) – security check: attack surface, formula rules, dependencies
- [doc/requirements/](doc/requirements/README.md) – requirements (German): use cases, settings and history migration, alias model, UI, architecture
- [doc/development.md](doc/development.md) – building, tests, local test system, CI
- [GUIDELINES.md](GUIDELINES.md) and [RELEASING.md](RELEASING.md) – rules for every change and the release checklist

## Disclaimer

- The adapter changes objects and their settings and writes history data in your ioBroker
  installation. **Make a full backup before the first "Write"** (e.g. with BackItUp, including the
  data of the history adapter).
- **No warranty:** the software is provided "as is", without warranty of any kind, express or
  implied, including but not limited to the warranties of merchantability, fitness for a particular
  purpose and non-infringement.
- **No liability:** you use it at your own risk. To the extent permitted by law, the authors are not
  liable for any damage, in particular loss of data (objects, settings, history values) or downtime.
  Liability that cannot be excluded by law (e.g. for intent or gross negligence) remains unaffected.
- The [MIT License](LICENSE) applies.
- This personal project is developed in spare time and has no business goal; it is not an official
  ioBroker project. All product and company names or logos are trademarks™ or registered® trademarks
  of their respective holders. Use of them does not imply any affiliation with or endorsement by them.

## Changelog

<!--
    Placeholder for the next version (at the beginning of the line):
    ### **WORK IN PROGRESS**
-->

### **WORK IN PROGRESS**

- (smolo-de) initial release

## License

MIT License

Copyright (c) 2026 smolo-de <smolo-dev@mail.de>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
