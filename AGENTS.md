# How To Implement File Based DB

SportWatch codelab that stores records as JSON files with `@system.file` and lists them page by page. One page: "Add +" saves the current time as a record, the arrows move between pages of 10 records, newest first. Part of the [Explore-In-HMOS sample catalog](https://github.com/Explore-In-HMOS/hmos-index).

## Project

| | |
|---|---|
| Platform | SportWatch, `deviceType: ["liteWearable"]` in `entry/src/main/config.json` |
| Language | JavaScript with HML and CSS (lite JS framework, FA model). Not ArkTS: there is no `.ets` code and no `module.json5` |
| SDK | HarmonyOS 6.0.1(21) target, 4.0.0(10) compatible (`build-profile.json5`) |
| System modules | `@system.file` (`mkdir`, `writeText`, `readText`, `delete`), `@ohos.router` (`replace`) |
| Permissions | None |
| Devices | Listed as supported in the README: Huawei Watch GT 4/5/6, GT 4/5 Pro, Watch Fit 3/4, Watch D2, Watch Ultimate |

## Layout

| Path | Role |
|---|---|
| `entry/src/main/config.json` | Bundle name, device type, ability, page list |
| `entry/src/main/js/MainAbility/common/rdb.js` | Storage layer: `addRecord`, `getRecords(page)`, `deleteRecord(name)` |
| `entry/src/main/js/MainAbility/pages/index/index.js` | Loads a page of records, adds records, changes page |
| `entry/src/main/js/MainAbility/pages/index/index.hml` | Add button, record list, page controls (inline styles) |

## Data model

- Each record is one file: `internal://app/match/<timestamp>.json`, named from `Date.now()`.
- `internal://app/fileNames.txt` is the index: file names in insertion order, each followed by a comma. The trailing comma matters, because readers drop the last empty element.
- `getRecords(page)` starts at page 1 and returns `[records, nextPageExists]`. It asks for 11 names to learn whether another page exists. The page size 10 is hard-coded in `getRecords` and `getFileNames`.
- Each returned record gets a `name` field with its file name; pass that to `deleteRecord`. The function exists, but no button calls it.
- The code returns values right after the `@system.file` calls, so it relies on their callbacks having run by then. Keep this in mind before moving it to another platform.
- The index is read with one `readText` call without `length`, which reads up to 4096 bytes by default (about 215 names). For more records, read in chunks as in `sportwatch-how-to-read-large-text-files`.
- Changing page calls `router.replace` on the same page with a `page` parameter, which replaces the default `page: 1`.

## Build and run

1. Open the repository root in DevEco Studio 6.0.1 or later and let it sync.
2. Signing: `signingConfigs` in `build-profile.json5` is empty. Set it up under File > Project Structure > Signing Configs before installing on a watch.
3. Build: Build > Build Hap(s), or `hvigorw assembleHap --mode module -p product=default` with the DevEco command line tools.
4. Needs file storage: use the emulator or a SportWatch. Setup: [Previewer and emulator](https://github.com/Explore-In-HMOS/hmos-index/blob/main/docs/GETTING_STARTED.md#4-previewer-and-emulator), [Run on a SportWatch](https://github.com/Explore-In-HMOS/hmos-index/blob/main/docs/GETTING_STARTED.md#6-run-on-a-sportwatch).

## Conventions

- Lite JS only: no `@kit.*` imports, no ArkUI components.
- Keep file access in `common/rdb.js`. Despite its name it is not a relational database.
- Write "SportWatch" in this repo, not "Lite Wearable". Keep `liteWearable` in `config.json` and `lite_wearable` in the bundle name: they are identifiers.
- Write "HarmonyOS", never "HarmonyOS NEXT" or "Harmony OS".
- The first line of text in `README.md` is the catalog index note; keep it first. README titles use "How To ..." with every word capitalized.
- Never commit signing material (`*.p12`, `*.cer`, `*.p7b`).
- License: MIT, `Copyright (c) <year> Explore-In-HMOS`.
