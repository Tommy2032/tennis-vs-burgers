-- localization.lua: UI strings (en / ru), language choice and change notifications.
--
--   local L = require "main.localization"
--   L.t("hud_combo", { count = 3 })          -- "x3 PERFECT!" / "x3 ИДЕАЛЬНО!"
--   L.subscribe()                             -- in init(): receive "language_changed" messages
--   L.unsubscribe()                           -- in final()
--   L.set_language("ru")                      -- saves the choice and notifies subscribers
--
-- A screen fills its texts in init() and again on the "language_changed" message.
-- A key missing in the current language falls back to English (with a warning in debug builds).
-- Placeholders: {name} is replaced by params.name.
local M = {}

M.LANGUAGES = { "en", "ru" }
M.MESSAGE = hash("language_changed")

local SAVE_APP, SAVE_NAME = "scroll_to_fit", "save"   -- same file as best_score and the skin
local SAVE_KEY = "language"

local STRINGS = {
    en = {
        -- main menu
        menu_subtitle    = "OUTRUN THE HUNGRY BURGERS!",
        menu_play        = "PLAY",
        menu_story       = "STORY",
        menu_continue    = "CONTINUE",
        menu_test        = "TEST",
        menu_free_play   = "FREE PLAY",
        shop_skins       = "SKINS",
        story_skip_hint  = "Tap to skip",
        menu_shop        = "SKIN SHOP",
        menu_soon        = "SOON",
        menu_skin        = "SKIN",
        -- settings
        settings_title   = "SETTINGS",
        settings_lang    = "LANGUAGE",
        settings_replay_intro = "REPLAY INTRO",
        common_back      = "BACK",
        -- test-mode start menu (main/start_points.lua)
        start_title           = "TEST MENU",
        test_subtitle         = "SELECT SCENE OR LEVEL TO LAUNCH",
        test_tab_levels       = "LEVELS (6)",
        test_tab_cutscenes    = "CUTSCENES (6)",
        test_info_hint        = "TEST MODE: TAP ANY CARD FOR INSTANT LAUNCH",
        test_reset_progress   = "RESET PROGRESS",
        test_btn_back         = "BACK TO MENU",
        test_card_play        = "START",

        tag_escape            = "ESCAPE",
        tag_drive             = "GETAWAY",
        tag_runner            = "3D RUNNER",
        tag_shooter           = "SHOOTER",
        tag_defense           = "DEFENSE",
        tag_arcade            = "ARCADE",
        tag_intro             = "PROLOGUE",
        tag_ambush            = "AMBUSH",
        tag_cabin             = "CABIN",
        tag_dialogue          = "DIALOGUE",
        tag_invasion          = "INVASION",
        tag_bakery            = "BAKERY",

        desc_level1_escape    = "100m sprint on the highway dodging traffic",
        desc_level1_drive     = "High-speed red car getaway on the highway",
        desc_level2_forest    = "Night 3D forest runner, jumping logs & sliding",
        desc_level4_flashback = "Bob with shotgun blasting fast-food hordes",
        desc_level5_bakery    = "45s gallery defense inside bakery with shotgun & swipe reload",
        desc_free_play        = "Classic endless beach runner with obstacles",

        desc_cutscene1        = "Tom on the court meets the first talking burger",
        desc_cutscene2        = "Night mob ambush and Tom's abduction",
        desc_cutscene3_cabin  = "Cabin hideout, locker jump scare & meeting Bob",
        desc_cutscene4_tea    = "Cozy tea by the fireplace & Bob's story",
        desc_cutscene5_flashback = "Morning of Nov 13th: sirens, safe & shotgun",
        desc_cutscene6_bakery = "Bob retreats to the old bakery, repels the horde, and bolts the heavy doors",

        start_cutscene1       = "1. CUTSCENE: TOM & BURGER",
        start_cutscene2       = "2. CUTSCENE: BLACK CAR",
        start_level1_escape   = "LEVEL 1: TRUNK ESCAPE",
        start_level1_drive    = "LEVEL 2: RED CAR GETAWAY",
        start_level2_forest   = "LEVEL 3: FOREST RUN",
        start_level4          = "LEVEL 4: BOB'S FLASHBACK",
        start_level5_bakery   = "LEVEL 5: BAKERY DEFENSE",
        start_cutscene3_cabin = "3. CUTSCENE: CABIN ARRIVAL",
        start_cutscene4_tea   = "4. CUTSCENE: TEA & BOB'S STORY",
        start_cutscene5_flashback = "5. CUTSCENE: BOB'S FLASHBACK",
        start_cutscene6_bakery = "6. CUTSCENE: BAKERY SANCTUARY",
        start_free_play       = "FREE PLAY",
        start_level1          = "LEVEL 1",
        start_level2          = "LEVEL 2 (FOREST)",
        level1_stub_title = "LEVEL 1",
        level1_stub_hint = "Placeholder. Tap to go back",
        -- intro cutscene
        speaker_tom      = "TOM",
        intro_line_1     = "I'll tell you my story.",
        intro_line_2     = "Just listen carefully... and keep quiet.",
        intro_line_3     = "They are everywhere...",
        -- Level 1 opening (main/level1/): the burger at the wheel
        speaker_burger   = "BURGER",
        l1_line_tennis   = "That tennis guy could still come in handy...",
        -- Level 1 end (main/level1/): boarding hint, cutscene 2 (the engine won't start), the end screen
        speaker_hero     = "TOM",
        l1_board_hint    = "GET IN THE CAR!",
        l1_cs2_try1      = "Come on...",
        l1_cs2_try2      = "Come on, come on!",
        l1_cs2_go        = "Yes! Let's go!",
        l1_complete_title = "LEVEL 1 COMPLETE!",
        skip_hint        = "Hold {key} to skip",
        intro_key_button = "the button",
        -- skin screen
        skin_title       = "SKIN",
        skin_select      = "SELECT",
        skin_selected    = "SELECTED",
        skin_locked      = "LOCKED",
        skin_tom         = "TOM",
        skin_bob7        = "BOB #7",
        skin_stacey      = "STACEY",
        skin_mode_all    = "STORY & FREE PLAY",
        skin_mode_free   = "FREE PLAY ONLY",
        skin_locked_hint = "Coming soon",
        skin_unlock_cond = "Run {m} m in Free Play",
        skin_record      = "Record: {best} / {m} m",
        skin_unlocked_banner = "New skin unlocked: {name}!",
        skin_equip       = "EQUIP",
        shop_new         = "NEW",
        shop_progress    = "{best} / {m} m",
        -- Free Play lock, tutorial-complete screen (Story = the tutorial)
        menu_free_locked = "Finish the tutorial in Story",
        menu_free_toast  = "Finish the tutorial in Story to unlock Free Play",
        tutorial_done_title = "TUTORIAL COMPLETE!",
        tutorial_done_sub   = "The story continues in future updates",
        tutorial_btn_free   = "FREE PLAY",
        -- first-launch hints in the main menu (main/onboarding.lua)
        onb_lang         = "You can change the language here",
        onb_skins        = "Pick a skin here. New skins unlock with records in Free Play",
        onb_free         = "Free Play opens after you finish the tutorial in Story",
        onb_skip         = "SKIP",
        onb_tap          = "Tap to continue",
        -- test menu only
        test_reset_progress = "RESET PROGRESS",
        -- HUD
        hud_balls        = "x{count} BALLS",
        hud_combo        = "x{count} PERFECT!",
        hud_distance     = "{distance} / {total} m",
        l2_resume        = "CONTINUE",
        l2_close         = "CLOSE!",
        float_water      = "-0.5 KG",
        -- game over / victory
        over_title       = "GAME OVER",
        go_title_car     = "RUN OVER!",
        go_sub_car       = "Should have looked both ways",
        go_title_pizza   = "EATEN BY PIZZA!",
        go_sub_pizza     = "Extra cheese, extra dead",
        go_title_fries   = "HOOKED BY FRIES!",
        go_sub_fries     = "Caught on a fishing line",
        go_title_burger  = "BURGERS ARE HUNGRY!",
        go_sub_burger    = "You were on the menu",
        go_title_l4_overrun = "FLASHBACK FAILED!",
        go_title_l4_pizza   = "BLASTED BY PIZZA!",
        go_title_l4_car     = "MAFIA ROADBLOCK!",
        go_title_l4_firecracker = "BLOWN UP BY FIRECRACKERS!",
        go_title_l1_escape  = "ESCAPE FAILED!",
        go_sub_l1_escape    = "The mafia cut off the alley — Tom was caught!",
        go_btn_l1_escape    = "RETRY ESCAPE",
        go_title_l1_drive   = "CAR CRASHED!",
        go_sub_l1_drive     = "The getaway sedan was totaled on the highway!",
        go_btn_l1_drive     = "RETRY CHASE",
        go_title_l2_forest  = "CAUGHT IN THE FOREST!",
        go_sub_l2_forest    = "The shadows closed in — Tom didn't make it to the cabin!",
        go_dist_label_l2    = "DISTANCE TO CABIN",
        go_btn_l2_forest    = "RETRY FOREST RUN",
        go_btn_l4           = "RECALL AGAIN",
        go_dist_label_escape= "TO GETAWAY CAR",
        go_dist_label_drive = "CHASE DISTANCE",
        go_dist_label_l4    = "MEMORY DISTANCE",
        go_sub_l4_burger    = "Bob couldn't fall that day — recall the memory again!",
        go_sub_l4_pizza     = "Watch out for armored pizza tanks on the flanks!",
        go_sub_l4_car       = "The mafia sedan blocked the road. Maneuver around it!",
        go_sub_l4_firecracker = "Stay clear of sizzling fuses — they detonate fast!",
        go_distance_prog    = "{dist} / {total} M ({pct}%)",
        over_score       = "FINAL SCORE",
        over_again       = "PLAY AGAIN",
        over_menu        = "MAIN MENU",
        win_title        = "LEVEL PASSED!",
        win_distance     = "DISTANCE REACHED",
        win_value        = "{distance} M",
        -- Level 2 Cabin Cutscene (main/cutscenes/level2_cabin/)
        l2cabin_speaker  = "TOM",
        l2cabin_line_1   = "...I think I lost them.",
        l2cabin_speaker_fatguy = "FAT GUY FROM THE WARDROBE",
        l2cabin_line_bob = "BOO-O-O!",
        l2cabin_line_calm = "Gotcha! Don't be afraid, the door is bolted...\nCare for some tea?",
        l2cabin_speaker_bob = "BOB",
        l2cabin_line_bob_name = "My name is Bob.",
        l2cabin_line_scream = "AAAAAAAAAAAAAGH!!!",
        l2cabin_tbc_title = "TO BE CONTINUED",
        l2cabin_tbc_sub   = "Chapter 3 coming soon",
        l2cabin_btn_menu  = "MAIN MENU",
        l2cabin_skip      = "Tap to skip",
        -- Cutscene 4 (main/cutscenes/cutscene4/)
        l4_speaker_bob   = "BOB",
        l4_speaker_tom   = "TOM",
        l4_line_1        = "November 13th, like everyone else, I was getting ready for work thinking it would be an ordinary day...",
        l4_line_1a       = "November 13th, like everyone else, I was getting ready for work...",
        l4_line_1b       = "...thinking it would be just an ordinary day.",
        l4_line_2        = "...how terribly wrong I was.",
        l4_tbc_title     = "TO BE CONTINUED",
        l4_tbc_sub       = "Chapter 3 coming soon",
        -- Cutscene 5 (main/cutscenes/cutscene5/)
        l5_speaker_bob   = "BOB",
        l5_line_1a       = "November 13th, 07:00 AM. Just a regular morning.",
        l5_line_1b       = "Alarm, a quick workout, then off to work...",
        l5_line_2a       = "Then suddenly — screeching tires and terrified screams!",
        l5_line_2b       = "The street swarmed with them... giant burgers!",
        l5_line_2c       = "Edith... she's in the bakery!",
        l5_line_2d       = "I have to get to her.",
        l5_line_3a       = "Edith was waiting in the bakery. I couldn't leave her alone.",
        l5_line_3b       = "The emergency safe is jammed! Tap it 5 times!",
        l5_safe_prompt   = "TAP THE SAFE: %d/5",
        l5_line_3c       = "My trusty old double-barrel. Never lets me down.",
        l5_door_prompt   = "TAP THE DOOR!",
        l5_line_4a       = "I kicked open the door and stepped into the madness.",
        l5_line_4b       = "I'll reach Edith, no matter how many burgers stand in my way!",
        l5_tbc_title     = "TO BE CONTINUED",
        l5_tbc_sub       = "Chapter 3 coming soon",
        l5_btn_menu      = "MAIN MENU",
        start_level4     = "Level 4: Bob's Flashback",
        start_level5     = "Level 4: Bob's Flashback",
        l5_start_level   = "START LEVEL 4",
        l4_complete_title= "LEVEL 4 COMPLETE",
        l5_complete_title= "LEVEL 4 COMPLETE",
    },
    ru = {
        menu_subtitle    = "УБЕГИ ОТ ГОЛОДНЫХ БУРГЕРОВ!",
        menu_play        = "ИГРАТЬ",
        menu_story       = "СЮЖЕТ",
        menu_continue    = "ПРОДОЛЖИТЬ",
        menu_test        = "ТЕСТ",
        menu_free_play   = "СВОБОДНАЯ ИГРА",
        shop_skins       = "СКИНЫ",
        story_skip_hint  = "Нажми, чтобы пропустить",
        menu_shop        = "МАГАЗИН СКИНОВ",
        menu_soon        = "СКОРО",
        menu_skin        = "СКИНЫ",
        settings_title   = "НАСТРОЙКИ",
        settings_lang    = "ЯЗЫК",
        settings_replay_intro = "ПЕРЕСМОТРЕТЬ ВСТУПЛЕНИЕ",
        common_back      = "НАЗАД",
        start_title           = "ТЕСТОВОЕ МЕНЮ",
        test_subtitle         = "ВЫБЕРИТЕ СЦЕНУ ИЛИ УРОВЕНЬ ДЛЯ СТАРТА",
        test_tab_levels       = "УРОВНИ (6)",
        test_tab_cutscenes    = "КАТСЦЕНЫ (6)",
        test_info_hint        = "РЕЖИМ ТЕСТА: НАЖМИТЕ КАРТОЧКУ ДЛЯ ЗАПУСКА",
        test_reset_progress   = "СБРОС ПРОГРЕССА",
        test_btn_back         = "НАЗАД В МЕНЮ",
        test_card_play        = "СТАРТ",

        tag_escape            = "ПОБЕГ",
        tag_drive             = "ПОГОНЯ",
        tag_runner            = "3D РАННЕР",
        tag_shooter           = "ШУТЕР",
        tag_defense           = "ОБОРОНА",
        tag_arcade            = "АРКАДА",
        tag_intro             = "ПРОЛОГ",
        tag_ambush            = "ЗАСАДА",
        tag_cabin             = "ХИЖИНА",
        tag_dialogue          = "ДИАЛОГ",
        tag_invasion          = "ВТОРЖЕНИЕ",
        tag_bakery            = "ПЕКАРНЯ",

        desc_level1_escape    = "Бег по шоссе 100 м, лавирование между машинами",
        desc_level1_drive     = "Погоня на красной машине, объезд пробок и обочины",
        desc_level2_forest    = "Ночной 3D-раннер в лесу, прыжки через бревна и подкаты",
        desc_level4_flashback = "Боб с дробовиком, отстрел орд бургеров и боссов",
        desc_level5_bakery    = "Оборона пекарни 45 сек: стрельба из окна и свайп-перезарядка",
        desc_free_play        = "Классический бесконечный режим на пляже",

        desc_cutscene1        = "Том на корте и первый контакт с говорящим бургером",
        desc_cutscene2        = "Ночная засада бандитов и похищение Тома",
        desc_cutscene3_cabin  = "Том в хижине лесничего, шкаф и испуг от Боба",
        desc_cutscene4_tea    = "Уютный разговор за чаем у камина и рассказ Боба",
        desc_cutscene5_flashback = "Утро 13 ноября: сирены за окном, сейф и дробовик",
        desc_cutscene6_bakery = "Боб укрывается в старой пекарне, дает отпор орде и запирает дубовые двери",

        start_cutscene1       = "1. КАТСЦЕНА: ТОМ И БУРГЕР",
        start_cutscene2       = "2. КАТСЦЕНА: ЧЁРНАЯ МАШИНА",
        start_level1_escape   = "УРОВЕНЬ 1: ПОБЕГ ИЗ БАГАЖНИКА",
        start_level1_drive    = "УРОВЕНЬ 2: КРАСНАЯ МАШИНА",
        start_level2_forest   = "УРОВЕНЬ 3: БЕГ ПО ЛЕСУ",
        start_level4          = "УРОВЕНЬ 4: ВОСПОМИНАНИЯ БОБА",
        start_level5_bakery   = "УРОВЕНЬ 5: ОБОРОНА ПЕКАРНИ",
        start_cutscene3_cabin = "3. КАТСЦЕНА: ПРИБЕЖАЛИ В ДОМ",
        start_cutscene4_tea   = "4. КАТСЦЕНА: ЧАЙ И ИСТОРИЯ БОБА",
        start_cutscene5_flashback = "5. КАТСЦЕНА: ВОСПОМИНАНИЯ БОБА",
        start_cutscene6_bakery = "6. КАТСЦЕНА: УБЕЖИЩЕ В ПЕКАРНЕ",
        start_free_play       = "СВОБОДНАЯ ИГРА",
        start_level1          = "УРОВЕНЬ 1",
        start_level2          = "УРОВЕНЬ 2 (ЛЕС)",
        level1_stub_title = "УРОВЕНЬ 1",
        level1_stub_hint = "Заглушка. Нажми, чтобы вернуться",
        speaker_tom      = "ТОМ",
        intro_line_1     = "Я тебе расскажу свою историю.",
        intro_line_2     = "Только слушай внимательно и не шуми.",
        intro_line_3     = "Они повсюду...",
        -- Вступление уровня 1 (main/level1/): бургер за рулём
        speaker_burger   = "БУРГЕР",
        l1_line_tennis   = "Этот теннисист нам ещё пригодится...",
        -- Конец уровня 1 (main/level1/): подсказка посадки, катсцена 2 (мотор не заводится), финальный экран
        speaker_hero     = "ТОМ",
        l1_board_hint    = "САДИСЬ В МАШИНУ!",
        l1_cs2_try1      = "Ну же...",
        l1_cs2_try2      = "Давай же, давай!",
        l1_cs2_go        = "Есть! Поехали!",
        l1_complete_title = "УРОВЕНЬ 1 ПРОЙДЕН!",
        skip_hint        = "Удерживай {key}, чтобы пропустить",
        intro_key_button = "кнопку",
        skin_title       = "СКИН",
        skin_select      = "ВЫБРАТЬ",
        skin_selected    = "ВЫБРАН",
        skin_locked      = "ЗАКРЫТ",
        skin_tom         = "ТОМ",
        skin_bob7        = "БОБ №7",
        skin_stacey      = "СТЕЙСИ",
        skin_mode_all    = "СЮЖЕТ И СВОБОДНАЯ ИГРА",
        skin_mode_free   = "ТОЛЬКО ДЛЯ СВОБОДНОЙ ИГРЫ",
        skin_locked_hint = "Скоро в продаже",
        skin_unlock_cond = "Пробеги {m} м в свободной игре",
        skin_record      = "Рекорд: {best} / {m} м",
        skin_unlocked_banner = "Новый скин открыт: {name}!",
        skin_equip       = "НАДЕТЬ",
        shop_new         = "НОВЫЙ",
        shop_progress    = "{best} / {m} м",
        menu_free_locked = "Пройди обучение в сюжете",
        menu_free_toast  = "Пройди обучение в сюжете, чтобы открыть свободную игру",
        tutorial_done_title = "ОБУЧЕНИЕ ПРОЙДЕНО!",
        tutorial_done_sub   = "Сюжет продолжится в следующих обновлениях",
        tutorial_btn_free   = "СВОБОДНАЯ ИГРА",
        onb_lang         = "Здесь можно сменить язык",
        onb_skins        = "Здесь можно выбрать скин. Новые скины открываются за рекорды в свободной игре",
        onb_free         = "Свободная игра откроется после прохождения обучения в сюжете",
        onb_skip         = "ПРОПУСТИТЬ",
        onb_tap          = "Нажми, чтобы продолжить",
        test_reset_progress = "СБРОСИТЬ ПРОГРЕСС",
        hud_balls        = "МЯЧИ x{count}",
        hud_combo        = "x{count} ИДЕАЛЬНО!",
        hud_distance     = "{distance} / {total} м",
        l2_resume        = "ПРОДОЛЖИТЬ",
        l2_close         = "ЧУТЬ-ЧУТЬ!",
        float_water      = "-0,5 КГ",
        over_title       = "КОНЕЦ ИГРЫ",
        go_title_car     = "СБИЛ ГРУЗОВИК!",
        go_sub_car       = "Надо было смотреть по сторонам",
        go_title_pizza   = "ТЕБЯ СЪЕЛА ПИЦЦА!",
        go_sub_pizza     = "Двойной сыр, двойной конец",
        go_title_fries   = "КАРТОШКА ПОЙМАЛА НА УДОЧКУ!",
        go_sub_fries     = "Клюнул на крючок",
        go_title_burger  = "БУРГЕРЫ ГОЛОДНЫ!",
        go_sub_burger    = "Ты был в меню",
        go_title_l4_overrun = "ВОСПОМИНАНИЕ ПРЕРВАНО!",
        go_title_l4_pizza   = "РАССТРЕЛЯН ПИЦЦЕЙ!",
        go_title_l4_car     = "ЗАСТАВА МАФИИ!",
        go_title_l4_firecracker = "ПОДОРВАН НА ПЕТАРДАХ!",
        go_title_l1_escape  = "ПОБЕГ ПРОВАЛЕН!",
        go_sub_l1_escape    = "Мафия перекрыла переулок — Тома схватили!",
        go_btn_l1_escape    = "СБЕЖАТЬ ЗАНОВО",
        go_title_l1_drive   = "АВАРИЯ!",
        go_sub_l1_drive     = "Красный седан разбит вдребезги на трассе!",
        go_btn_l1_drive     = "ПОВТОРИТЬ ПОГОНЮ",
        go_title_l2_forest  = "СХВАЧЕН В ЛЕСУ!",
        go_sub_l2_forest    = "Тени сомкнулись — Том не успел добежать до домика!",
        go_dist_label_l2    = "ДИСТАНЦИЯ ДО ДОМИКА",
        go_btn_l2_forest    = "ПРОБЕЖАТЬ ЗАНОВО",
        go_btn_l4           = "ВСПОМНИТЬ ЗАНОВО",
        go_dist_label_escape= "ДО МАШИНЫ",
        go_dist_label_drive = "ДИСТАНЦИЯ ПОГОНИ",
        go_dist_label_l4    = "ДИСТАНЦИЯ ПАМЯТИ",
        go_sub_l4_burger    = "Боб не мог погибнуть в тот день — давай вспомним ещё раз!",
        go_sub_l4_pizza     = "Остерегайся бронированных пицц по флангам!",
        go_sub_l4_car       = "Мафиозный седан перекрыл трассу. Огибай препятствие!",
        go_sub_l4_firecracker = "Смотри под ноги — петарды взрываются за секунду!",
        go_distance_prog    = "{dist} / {total} М ({pct}%)",
        over_score       = "ИТОГОВЫЙ СЧЁТ",
        over_again       = "ЕЩЁ РАЗ",
        over_menu        = "В МЕНЮ",
        win_title        = "ПОБЕДА!",
        win_distance     = "ПРОЙДЕНО",
        win_value        = "{distance} М",
        -- Level 2 Cabin Cutscene (main/cutscenes/level2_cabin/)
        l2cabin_speaker  = "ТОМ",
        l2cabin_line_1   = "...Кажется, оторвался.",
        l2cabin_speaker_fatguy = "ТОЛСТЯК ИЗ ШКАФА",
        l2cabin_line_bob = "БУ-У-У!",
        l2cabin_line_calm = "Попался! Да не бойся ты, дверь на засове...\nЧайку хочешь?",
        l2cabin_speaker_bob = "БОБ",
        l2cabin_line_bob_name = "Меня зовут Боб.",
        l2cabin_line_scream = "А-А-А-А-А-А-А-А-А!!!",
        l2cabin_tbc_title = "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
        l2cabin_tbc_sub   = "Глава 3 скоро появится",
        l2cabin_btn_menu  = "В МЕНЮ",
        l2cabin_skip      = "Нажмите, чтобы пропустить",
        -- Cutscene 4 (main/cutscenes/cutscene4/)
        l4_speaker_bob   = "БОБ",
        l4_speaker_tom   = "ТОМ",
        l4_line_1        = "13 ноября, как все, я собирался на работу и думал, что это будет обычный день...",
        l4_line_1a       = "13 ноября, как все, я собирался на работу...",
        l4_line_1b       = "...и думал, что это будет самый обычный день.",
        l4_line_2        = "...как же я тогда ошибался.",
        l4_tbc_title     = "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
        l4_tbc_sub       = "Глава 3 скоро появится",
        -- Cutscene 5 (main/cutscenes/cutscene5/)
        l5_speaker_bob   = "БОБ",
        l5_line_1a       = "13 ноября, 07:00. Самое обычное утро.",
        l5_line_1b       = "Будильник, зарядка, портфель — и на работу...",
        l5_line_2a       = "И вдруг за окном — визг шин и крики ужаса!",
        l5_line_2b       = "Улицу заполонили они... гигантские бургеры!",
        l5_line_2c       = "Эдит... Она в пекарне!",
        l5_line_2d       = "Я должен успеть к ней.",
        l5_line_3a       = "Эдит ждала меня в пекарне. Я не мог оставить её одну.",
        l5_line_3b       = "Аварийный сейф заклинило! Нажми 5 раз!",
        l5_safe_prompt   = "НАЖМИ НА СЕЙФ: %d/5",
        l5_line_3c       = "Старая добрая двустволка. Она не подведёт.",
        l5_door_prompt   = "НАЖМИ НА ДВЕРЬ!",
        l5_line_4a       = "Я вышиб дверь и шагнул в этот кошмар.",
        l5_line_4b       = "Я доберусь до Эдит, сколько бы бургеров ни встало на пути!",
        l5_tbc_title     = "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
        l5_tbc_sub       = "Глава 3 скоро появится",
        l5_btn_menu      = "В МЕНЮ",
        start_level4     = "Уровень 4: Воспоминания Боба",
        start_level5     = "Уровень 4: Воспоминания Боба",
        l5_start_level   = "В БОЙ! (УРОВЕНЬ 4)",
        l4_complete_title= "УРОВЕНЬ 4 ПРОЙДЕН",
        l5_complete_title= "УРОВЕНЬ 4 ПРОЙДЕН",
    },
}

-- Languages whose speakers are offered Russian on the first launch
local RUSSIAN_SYSTEM_LANGS = { ru = true, be = true, kk = true }

local current   -- cached language code
local subscribers = {}   -- tostring(url) -> url

local function is_debug()
    local ok, info = pcall(sys.get_engine_info)
    return ok and info and info.is_debug
end

local function load_data()
    local ok, data = pcall(function() return sys.load(sys.get_save_file(SAVE_APP, SAVE_NAME)) end)
    if ok and type(data) == "table" then return data end
    return {}
end

local function valid(lang)
    return STRINGS[lang] ~= nil
end

-- Language from the system settings (first launch)
local function detect()
    local ok, info = pcall(sys.get_sys_info)
    local lang = ok and info and info.language or ""
    return RUSSIAN_SYSTEM_LANGS[lang] and "ru" or "en"
end

function M.get_language()
    if not current then
        local saved = load_data()[SAVE_KEY]
        current = valid(saved) and saved or detect()
    end
    return current
end

-- Selects and saves a language, then tells every subscriber. Other keys of the save file stay.
function M.set_language(lang)
    if not valid(lang) then return false end
    if lang == M.get_language() then return true end
    current = lang
    local data = load_data()
    data[SAVE_KEY] = lang
    pcall(sys.save, sys.get_save_file(SAVE_APP, SAVE_NAME), data)
    for _, url in pairs(subscribers) do
        pcall(msg.post, url, M.MESSAGE, { language = lang })
    end
    return true
end

-- String by key; {name} placeholders come from params
function M.t(key, params)
    local lang = M.get_language()
    local s = STRINGS[lang][key]
    if s == nil then
        if is_debug() then print("[Localization] missing '" .. tostring(key) .. "' for '" .. lang .. "'") end
        s = STRINGS.en[key]
        if s == nil then
            if is_debug() then print("[Localization] unknown key '" .. tostring(key) .. "'") end
            return tostring(key)
        end
    end
    if params then
        s = s:gsub("{(%w+)}", function(name)
            local v = params[name]
            if v == nil then return nil end   -- keep the placeholder as is
            return tostring(v)
        end)
    end
    return s
end

-- The calling script (or gui script) receives "language_changed" until it unsubscribes
function M.subscribe()
    local url = msg.url()
    subscribers[tostring(url)] = url
end

function M.unsubscribe()
    subscribers[tostring(msg.url())] = nil
end

-- Unscaled text metrics of a gui text node ({ width, height, ... }); nil if unavailable.
-- (gui.get_text_metrics_from_node no longer exists in Defold 1.13: the metrics come from the font resource.)
function M.metrics(node)
    local ok, m = pcall(function()
        if gui.get_text_metrics_from_node then return gui.get_text_metrics_from_node(node) end
        local font = gui.get_font_resource(gui.get_font(node))
        return resource.get_text_metrics(font, gui.get_text(node))
    end)
    if ok then return m end
end

-- Shrinks a text node so its width fits max_width (never above base_scale). Call after gui.set_text.
function M.fit(node, base_scale, max_width)
    local m = M.metrics(node)
    local ok = m ~= nil
    local s = base_scale
    if ok and m and m.width > 0 then
        s = math.min(base_scale, max_width / m.width)
    end
    gui.set_scale(node, vmath.vector3(s, s, 1))
    return s
end

return M
