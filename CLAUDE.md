# Tennis vs Burgers (Defold 1.13.2, Lua)

Вертикальная мобильная игра (720x1280, портрет). Пухлый теннисист бежит по набережной, свайпом двигается между 4 полосами и автоматически подаёт мячи вверх. Сверху падают ряды ящиков с HP; ящик, который упёрся в игрока, толкает его вниз к ряду бургеров-монстров, касание бургера = смерть. Вода отодвигает от бургеров, пончик притягивает, бонус даёт 2–3 мяча, потом ускоряет подачу. Победа на 250 м (~71 с).

Цель: довести до релиза в Google Play (hybrid-casual).

## Git и работа с нескольких машин
Проект в приватном репозитории https://github.com/Tommy2032/tennis-vs-burgers (ветка `main`), разработка идёт с нескольких компьютеров. Установка на новой машине — `docs/SETUP.md`.

- **Начало каждой сессии:** `git status`, `git fetch`, `git pull --rebase` (или `scripts/sync.ps1` / `scripts/sync.sh`). Если есть незакоммиченные изменения, ветки разошлись или pull упал — ничего не чинить самостоятельно, сначала сообщить пользователю и разобраться вместе.
- **Коммиты:** маленькие и логичные, сообщение по-русски или по-английски, но понятное (что и зачем). Закончил единицу работы — коммит и `git push`, чтобы на других машинах изменения появлялись сразу.
- **Ветки:** новая фича — ветка `feature/<название>` (или `<машина>/<название>`), в `main` вливать через PR или fast-forward. В `main` не коммитить сломанное (проект должен собираться и запускаться).
- **Запрещено без явного разрешения пользователя:** `push --force`, `reset --hard`, `rebase` опубликованных коммитов, `commit --amend` запушенного, удаление веток на remote, `git clean`.
- **Файлы редактора Defold** (`.collection`, `.go`, `.gui`, `.atlas`, `.material`, `.particlefx`, `.tilemap` и т.п.) плохо мержатся. Не редактировать один и тот же такой файл параллельно с другой машиной; если не уверен — спросить пользователя, не работает ли с ним другая сессия.
- Не править `.collection`/`.gui` и другие редакторные файлы руками без необходимости. После ручной правки проверить, что файл остался валидным text protobuf (скобки, кавычки, экранирование `\"` во вложенных `data:`), и по возможности собрать проект.
- **Не коммитить:** `build/`, `.internal/`, `dist_html5/`, бандлы, ключи подписи (`*.keystore`, `*.jks`, `*.p12`…), `.env`, токены. Всё это в `.gitignore`; перед коммитом смотреть `git status`.
- Изменения в `game.project` и в зависимостях (`[project] dependencies`) явно упоминать в сообщении коммита — на другой машине после pull нужно сделать Project → Fetch Libraries.
- Генераторы ассетов (`tools/*.js`, `*.py`) переписывают много PNG разом — коммитить результат генерации отдельным коммитом вместе с изменением генератора.
- Текст — LF (задано в `.gitattributes`), файлы в UTF-8 без BOM. В PowerShell не писать файлы через `Set-Content`/`>` (ломает кодировку и съедает обратные кавычки) — только через Write/Edit.
- **Перед завершением работы:** всё закоммичено и запушено (`git status` чистый, `git log @{u}..HEAD` пустой) — или пользователю явно сказано, что осталось незапушенным.

## Структура
- `game.project` — настройки; стартовая коллекция `main/controller.collection` (loader переключает proxy меню и игры).
- `main/menu.*` — меню; кнопки Shop и Settings пока пустые, кнопка звука только меняет иконку.
- `main/game.collection` — игровая сцена.
- `main/game_manager.script` — волны, HP ящиков, пончики между рядами, счёт, рекорд (`sys.save`).
- `main/weight_manager.script` — на самом деле дистанция и прокрутка мира (имя осталось от старой концепции).
- `main/player.script` — движение, стрельба, толчки вверх/вниз, смерть.
- `main/obstacle.script` — ящик: HP, лут, подсветка золотого ящика, замедление при толчке игрока.
- `main/traffic_car.*` — машины на полосах дороги: непробиваемые, сбивают игрока. Ящики и пончики спавнятся только на полосах 1–2 (пляж, тротуар), дорога — только для машин. Спавн в `game_manager` (`spawn_car`): полоса 3 — встречные сверху, полоса 4 — обгоняющие снизу. Значка «!» больше нет: машина при спавне шлёт `car_incoming` в `burger_manager`, бургер в её полосе делает замах и перепрыгивает её (`burger.script`).
- Спрайты машин генерирует `generate_realistic_cars.py`: `<тип>_normal` / `_damaged` (едет вверх, виден задний торец) и `<тип>_oncoming` (едет вниз, видна морда). Встречные машины не поворачиваются, а получают `_oncoming`-спрайт.
- `main/parked_car.*` + `parking_manager.script` — декоративные припаркованные машины на правой обочине.
- `main/ball.script`, `water*.script`, `junk_food.script`, `powerup.script` — мячи и подбираемые предметы.
- `main/game.gui_script` — HUD; `main/game_over.gui_script` — экраны поражения и победы.
- `FLAGS.md` — сводная таблица всех флагов, режимов тестирования и версий для быстрого переключения.
- `common/test_*` — режим тестирования (`[test] mode` в `game.project`, 0..4, подробнее в `FLAGS.md` и `common/test_config.lua`). `mode = 0` — релиз, `mode = 1` — мини-окно 360px + фильтр, `mode = 2` — Shorts 950px + меню тестов, `mode = 3` — мини-окно 360px + меню тестов, `mode = 4` — смартфон (полноэкранный + меню тестов).
- Python-скрипты в корне — генераторы ассетов (PIL) и звуков (синус); в сборку не входят.
- Объёмные спрайты игрока и бургеров: `tools/render_sprites.js` (Node + resvg, `cd tools && npm install && node render_sprites.js`) пишет `assets/sprites3d/*`, `main/player3d.atlas`, `main/burger3d.atlas` и превью `tools/preview_*.png`. Переключатель — `visual.SPRITES_3D` (false = старые спрайты из `main.atlas`).
- Локализация (en/ru): `main/localization.lua` — все строки по ключам, `L.t(key, {count=..})`, язык в сохранении (`language`), по умолчанию из `sys.get_sys_info().language` (ru/be/kk → ru). Экраны делают `L.subscribe()` в `init`, `L.unsubscribe()` в `final` и обновляют тексты по сообщению `L.MESSAGE`. Новая строка = ключ в обеих таблицах. Шрифты: `assets/fonts/bold_hp.font` и `ui_text.font` (оба на `NotoSans-Bold.ttf`, OFL, с кириллицей, без `all_chars`). `L.fit(node, scale, max_w)` ужимает текст под ширину.
- `main/features.lua` — флаги. `SHOP_ENABLED = true`: кнопка магазина активна (`false` = серая, «Скоро», без нажатий).
- `main/settings_screen.lua` — экран настроек (шестерёнка в меню): только выбор языка.
- Мёртвый код от прошлых концепций: `wall.script`, `city_manager.script`, `building.*`, `tire.*`, `main.collection`, `main.script`, `game.script`.

## Особенности кода
- Поле — 6 вертикальных зон на ширину 720 (море, пляж, тротуар, встречка, попутная, парковка); границы и свойства зон заданы только в `main/lanes.lua` (в процентах), остальные скрипты читают их оттуда.
- `main/visual_config.lua` — размеры объектов (от ширины полосы), зум камеры, Y-сортировка, тени, тинты, HUD. Масштаб — на game object, хитбоксы в `.go` заданы в пикселях арта (~85%). `ground.material` растягивает нарисованные полосы `coastal_bg.png` (лежит отдельно в `ground.atlas`, чтобы упаковщик не повернул) под ширины зон; если ремап недоступен — рисует плоские цвета зон из `lanes.lua`. `visual.DEBUG_ZONES = true` рисует границы зон и центры полос. Зум камеры — только через `orthographic_zoom`.
- Повсюду `pcall` и сообщения на несуществующие адреса (`main:/...`): ошибки глотаются, отлаживать трудно.

## Уже сделано (ребаланс, октябрь 2026)
- Из ящиков выпадает только полезный лут; пончики спавнятся отдельно, между рядами.
- Пончик толкает игрока временно (не снижает `default_y`); вода на полной высоте даёт +25 очков.
- Таймер волн не сбрасывается при разбитом ящике; сложность растёт по волнам; HP зависит от номера волны.
- Узкий веер мячей; после 3 мячей бонус ускоряет подачу.
- Ящик, упёршийся в игрока, падает медленнее; вес зависит от текущего HP: 45% скорости при ≤3 HP, 85% при 25+ HP.
- Дистанция набирается со скоростью 3.5 м/с (250 м ≈ 71 с).
- Золотой ящик подсвечивается; «сланцевый» скин ящика убран.
- Экран победы показывает метры.
- Ввод: нажатие и отпускание в одном кадре обрабатываются корректно.

## Что осталось (по приоритету)
1. Ближе к финишу ящики на 20+ HP почти всегда убивают при контакте.
2. Над водой всплывает надпись «-0.5 KG».
3. Отцентровать поле; учесть вырез камеры (safe area); крупнее HUD; показывать рекорд.
4. Мета: уровни, валюта, апгрейды, скины; Shop и Settings; рабочая кнопка звука.
5. Релиз:
   - заменить `assets/fonts/arialbd.ttf` (Arial нельзя встраивать) на шрифт с лицензией OFL;
   - своя иконка;
   - задать `[android] package`;
   - звуки в OGG; почистить атлас;
   - реклама, аналитика, политика конфиденциальности;
   - закрытый тест (12 тестеров × 14 дней).

- Пицца на лодке (угроза с моря): main/boat.*, константы в main/balance.lua (там же CRATE_HP_MULT), спрайты рисует `tools/render_boat.js` (`node tools/render_boat.js` из корня) -> `assets/boat/*`, `main/boat.atlas`, `new_sprites_preview.png`.

- Море: один спрайт `/water` (`main/water.material/.vp/.fp`, z −0.95) под всем, от левого края вьюпорта до берега; размер подгоняет `background.script` (window listener), волны от мировых координат по тайлящейся `assets/water/water_noise.png` (`node tools/gen_water_tex.js`). Море в `ground.fp` прозрачное, песок проявляется через `SHORE_BLEND`. Параметры — `WATER_*` в `visual_config.lua`. Левые колонны `side_sea_*` больше не создаются.

- Звуки лодки/рыбалки/люка: `node tools/gen_sfx.js` (синтез на чистом Node) -> assets/audio/*.wav; компоненты на объекте `/sfx` в game.collection, API в `main/sfx.lua` (play / loop / release, лупы затухают при balance.active=false); вызовы в boat.script и manhole.script.

- Режимы: `main/game_mode.lua` (`free` / `story` + уровень), меню ставит режим перед загрузкой. Тюнинг спавнера (`FREE` = значения Free Play, `STORY_LEVELS[n]` переопределяют) читает `game_manager` в `init`. Story: катсцена (если положена) -> `main/story/level1_intro.*` (ночное вступление, свой proxy `story_proxy`, таймлайн `STATES` + константы `T` в `level1_intro.script`) -> игра. Сообщения лоадеру: `show_story`, `story_intro_done`, `story_intro_release`.
- Скины: `main/skins.lua` (tom / bob7 / stacey, `locked`, `anims` с фолбэком через `anim_table`, `hitbox`, `skins.unlock(id)` — TODO-хук покупки). Магазин `main/shop_screen.lua` -> кнопка Skins -> `skin_screen.lua`.
- Маскот меню: `main/menu/mascot.lua` (слои или флипбук `FLIPBOOK`), атлас `main/menu/mascot.atlas`. Плейсхолдеры маскота и вступления: `gen_story_placeholders.py` -> `assets/menu_mascot/*`, `assets/story/*`.
- Level 1 (открытие): `main/level1/level1_director.script` (таймлайн STATES: load → drive → inset → fade → repair → climb → burgers_out → look → flip_run), числа в `level1_config.lua`. Весь арт рисует `node tools/render_level1.js` (машина сверху 256x512: кузов/с домкратом, крышка багажника 12 углов, колёса, фары/стопы/аварийка; врезка: водитель и пассажир 512x512 + лобовое; ремонт колеса 32 кадра; вылезание из багажника 120 кадров A–D с ракеткой и без) → `assets/level1/*`, атласы `main/level1/l1_*.atlas`, СГЕНЕРИРОВАННЫЕ `main/level1/l1_car.go` и `l1_art.lua` (якоря, root motion, смещения обрезки — руками не править). Кадры обрезаются по непрозрачной области (Defold пакует целый прямоугольник). Машина, врезка, вылезание и атлас без ракетки грузятся динамическими фабриками на `/level1_director` только в Level 1 и выгружаются после использования. Композиты и листы для просмотра: `assets/level1/delivery/`, `tools/preview_level1_*.png`.
- Препятствия погони Level 1: `level1_spawner.lua` (чанки + проверка проходимости с моделью героя `level1_config HERO`, правила в шапке файла), картошка в окне машины `l1_fries_hazard.script` (блок `FRIES`, арт `node tools/render_fries_window.js`, сгенерированный `l1_fries_art.lua`), пицца из люка — тот же `main/manhole.script` с `profile = level1` (блок `PIZZA`, остальное из `balance.MANHOLE`). Трафик езды — чистый модуль `l1_traffic.lua`. Статистика: `node tools/level1_spawner_sim.js 1000` (бег + езда).
- Без ракетки: `render_sprites.js` пишет те же id анимаций без ракетки в `main/player3d_noracket.atlas`; `player.script` подменяет атлас по `set_noracket_atlas` (skins.lua `noracket_art`), обратно по `set_racket`. `level1_config CLIMB.WITH_RACKET` — вылезает ли герой с ракеткой.


- Level 2 (ночной лесной раннер, как Temple Run): `main/level2/` — своя прокси `level2_proxy` (`show_level2`), рендер в родном разрешении (`l2_mode` в `tvb.render_script`, единицы — «дизайн-пиксели», 180 по ширине; виньетка `main/render/l2_post.fp`), правила в чистом Lua `l2_run.lua` / `l2_rules.lua` (ими же пользуется `node tools/level2_sim.js`), числа только в `level2_config.lua`, арт — вектор в стиле Level 1 (`docs/art_style.md`): `node tools/l2gfx/build.js` (генерирует `l2_art.lua`, атласы `level2` / `l2_world_b` / `l2_hero` / `l2_chaser` / `l2_hud`, мипмапы через `main/level2/l2.texture_profiles` — руками не править; ещё не перерисованные спрайты берутся из `tools/l2gfx/legacy_manifest.json`, старый генератор `tools/render_level2.js` удалить после перерисовки всего), звуки `python tools/sfx/gen_level2_sfx.py` -> `assets/audio/l2_*` (микс — `SOUND` в `level2_config.lua`). Статус и что осталось — `main/level2/PROGRESS.md`.
- Прогресс и меню (октябрь 2026): пороги и ключи сохранения — только в `main/progression_config.lua`, логика в `main/progression.lua` (`save.progress = { tutorial_done, onboarding_done, free_best_m }`, недостающие поля берутся из DEFAULTS). Меню: Сюжет / Свободная игра / Магазин скинов + кнопка языка в углу (`lang_button`); свободная игра закрыта до `tutorial_done`. Сюжет = обучение; в конце Level 1 (`l1_drive.complete_level`) экран «Обучение пройдено» в `game_over.gui_script` (`tutorial = true`). Скины bob7/stacey открываются по рекорду одного забега в свободной игре (250/500 м); `weight_manager` пишет `progression.run.distance`, `game_manager` на смерти зовёт `finish_free_run`; плашка «Новый скин открыт» в `game_over.gui_script`. `FREE_ENDLESS = true`: свободная игра больше не заканчивается победой на 250 м (иначе 500 м недостижимы). Онбординг первого входа: `main/onboarding.lua` (подсветка по реальным нодам меню). `shop_screen.lua`, `settings_screen.lua`, `features.SHOP_ENABLED` из меню больше не используются. «Сбросить прогресс» — кнопка только в тестовом меню (`start_points_screen.lua`). Код собирался, но в игре не проверялся (см. `main/level1/PROGRESS.md`).
