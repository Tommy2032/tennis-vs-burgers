# План переименования (после релиза 2 ноября)

Статус: **не выполнено**. Проект возвращён к состоянию бэкапа от 2026-10-23 (`Scroll to Fit_backups\2026-10-23`). Выполнять по одному разделу, после каждого — сборка bob и проверка в HTML5.

## 1. Что переименовываем

| Сейчас | Станет | Что это |
|---|---|---|
| `main/intro/` | `main/cutscenes/intro/` | катсцена 1 (комната Тома, молния) |
| `main/level1/l1_cutscene2.lua`, `l1_inset2.*` | `main/cutscenes/level1_cutscene2/` | катсцена 2 (бургеры у машины, врезка с ключом) |
| `main/level1/l1_inset.*`, `l1_inset_frame.atlas`, `l1_diag_inset.lua` | `main/cutscenes/level1_inset/` | врезка стадии 2 (два бургера в кабине) |
| `main/level1/l1_finish.lua`, `l1_ending.lua`, `l1_finale_art.lua`, `l1_finale.atlas` | `main/levels/level1/finale/` | финал Level 1: финиш у цели и побег в лес |
| `main/level1/` | `main/levels/level1/` | Level 1 |
| `main/level2/` | `main/levels/level2/` | Level 2 |
| `level1_config.lua`, `level1_director.script`, `level1_spawner.lua` | `l1_config.lua`, `l1_director.script`, `l1_spawner.lua` | префикс `l1_` |
| `level2.atlas`, `level2.collection`, `level2.collectionproxy` | `l2.atlas`, `l2.collection`, `l2.collectionproxy` | префикс `l2_` |
| `level2_config.lua`, `level2_director.script` | `l2_config.lua`, `l2_director.script` | префикс `l2_` |
| `main/story/story_intro.atlas` | `main/levels/level1/l1_sprites.atlas` | общий атлас спрайтов Level 1 (см. раздел 4) |
| `main/story/` (остальное) | удалить | старая ночная вступительная сцена (см. раздел 4) |
| `game_mode.STORY`, `is_story()`, `STORY_LEVELS` | `game_mode.CAMPAIGN`, `is_campaign()`, `CAMPAIGN_LEVELS` | режим спавна «Сюжет» (не путать с кнопкой меню) |
| `start_points` id `cutscene1`, label `start_cutscene1` | `intro`, `start_intro` | тестовое меню |

Не переименовываем: сообщения лоадеру (`show_intro`, `show_level1`, `show_level2`, `show_menu`), id `level2_proxy` и `story_button`, папку `assets/` (включая `assets/story/`), имена `*_art.lua` и `*.gui` катсцены 1, тулзы в `tools/` (их имена, только пути внутри них).

## 2. Ссылки, которые надо поменять

Все ссылки — в текстовых файлах. Порядок замен важен: сначала конкретные файлы, потом папки, потом префиксы.

1. **Defold-пути** (`/main/...`) в `.collection`, `.go`, `.gui`, `.gui_script`, `.script`, `.lua`, `.material`, `.atlas`, `.collectionproxy`, `game.project`. Пример: `/main/level1/l1_inset.atlas` → `/main/cutscenes/level1_inset/l1_inset.atlas`.
2. **Lua-require** (`main.level1.x`): `main.intro.` → `main.cutscenes.intro.`; `main.level1.l1_inset` → `main.cutscenes.level1_inset.l1_inset`; `main.level1.` → `main.levels.level1.`; то же для `level2`. Внимание: `l1_inset` и `l1_inset2` — разные файлы, границу имени проверять.
3. **Генераторы в `tools/`**, которые пишут файлы в `main/`:
   - строки путей с `/` (`main/level1/...`) — заменяются как обычный текст;
   - `path.join(ROOT, 'main', 'level1', 'l1_inset.atlas')` и подобные (`render_level1.js` строки ~1171–1172, `render_level1_finale.js` строки ~333–334) — **вручную**, потому что пути разбиты по аргументам;
   - `render_intro.js` (`main/intro/...`) — только комментарии и строка `console.log`.
4. **Комментарии и документация** (`PROGRESS.md`, `CLAUDE.md`, шапки файлов): пути и имена в тексте. Не влияют на сборку, но путают при поиске.
5. **Внутренние имена** в коде: `level1_intro.script` упоминается в `skins.lua` (комментарий) — после удаления старой сцены поправить комментарий.

Проверка после каждого раздела: скрипт, который обходит все `require "main...."` и `"/main/..."` и проверяет, что файл существует. Его нужно написать (см. раздел 5).

## 3. Что затрагивает сохранения игроков

**Не затрагивает.** Сохранения лежат в одном файле `scroll_to_fit/save` (`sys.get_save_file("scroll_to_fit", "save")`), и имя файла не меняем. Ключи сохранения (`language`, `skin`, `skins_unlocked`, `skins_seen`, `best_score`, `intro_seen`, `progress.*`) тоже не меняем.

Проверено по коду: в сохранение не пишутся пути к ресурсам и имена модулей. Значения режимов (`"story"`, `"free"`, `"level1"`) живут только в памяти (`game_mode.lua`, сохранения не касаются). Поэтому переименование `STORY` → `CAMPAIGN` и вынос файлов не меняют сохранения.

Единственное, что повлияет на игроков — если в будущем кто-то решит переименовать ключи сохранения. Этого в плане нет.

## 4. Мёртвый код, который уберём отдельно (перед переносом)

Список на подтверждение, см. ответ в чате. Кратко:

- `main/story/level1_intro.*` и `intro_*.go` — **не используются** (только loader и `controller.collection` через `story_proxy`, и `show_story` никто не шлёт).
- `main/story/story_intro.atlas` — **используется** спрайтами Level 1 (`l1_cage.go`, `l1_fries.go`, `l1_fx.go`, `l1_vehicle.go`). Поэтому переносим, а не удаляем.
- `show_story`, `story_proxy`, `load_story` / `unload_story`, `STORY_GUI` и ветки `story_intro_done` / `story_intro_release` в `loader.script` — удаляются вместе с папкой.
- Ветка `tutorial` в `game_over.gui_script` (строки ~172–184, 250, 288–290, 353–354) — `tutorial = true` больше нигде не посылается (после переноса Level 1 в `l1_drive.lua` и `weight_manager.script` шлёт `show_level_complete` без флага).
- Ключи `tutorial_done_title`, `tutorial_done_sub`, `tutorial_btn_free` в `localization.lua` (обе таблицы) — используются только этой веткой.
- Вызов `progression.set_tutorial_done()` в `game_over.gui_script:290` — мёртвый, живой вызов в `l1_drive.lua:195`.

## 5. Порядок выполнения (после релиза)

1. Снять мёртвый код (раздел 4), сборка, проверка Level 1 → Level 2 и меню.
2. Перенести `story_intro.atlas` в `levels/level1/l1_sprites.atlas`, поправить ссылки, сборка, проверка спрайтов Level 1.
3. Переименовать `level1_*` / `level2_*` файлы и ссылки на них, сборка.
4. Перенести папки `intro`, `level1`, `level2` и катсцены, сборка.
5. `STORY` → `CAMPAIGN` в `game_mode.lua` и `menu.gui_script`, `start_points` (`cutscene1` → `intro`), локализация `start_cutscene1` → `start_intro` в обеих таблицах, сборка.
6. Поправить комментарии, `PROGRESS.md`, `CLAUDE.md`.
7. Скрипт проверки ссылок (раздел 2) — должен не найти ни одной битой ссылки.

Перед каждым шагом — копия текущего состояния папки `main/` в `Scroll to Fit_backups\<дата>\`.

## 6. Инструменты проверки

- Сборка: `bob` (в проекте есть HTML5-сборка; см. память `defold-html5-build-test`).
- Скрипт проверки ссылок — писать отдельно (Node), обход `main/`, `common/`, `tools/` (кроме `node_modules`).
- Lua в окружении не установлен, поэтому синтаксис проверяем сборкой.
