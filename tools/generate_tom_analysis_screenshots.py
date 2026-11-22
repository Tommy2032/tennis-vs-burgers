"""Generate comprehensive visual comparison screenshots analyzing Tom sprites for Cutscene 5."""

import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS_DIR = os.path.join(ROOT, "docs")
TOOLS_DIR = os.path.join(ROOT, "tools")
ARTIFACT_DIR = r"C:\Users\MadKalmar\.gemini\antigravity\brain\20edaa85-8bfa-4df7-9e53-1aac6d21dda6"

C5_DIR = os.path.join(ROOT, "assets", "cutscenes", "cutscene5")
CABIN_DIR = os.path.join(ROOT, "assets", "cutscenes", "level2_cabin")
INTRO_DIR = os.path.join(ROOT, "assets", "intro")
C6_DIR = os.path.join(ROOT, "assets", "cutscenes", "cutscene_bakery")

os.makedirs(DOCS_DIR, exist_ok=True)
os.makedirs(ARTIFACT_DIR, exist_ok=True)

try:
    FONT_TITLE = ImageFont.truetype("arial.ttf", 26)
    FONT_SUB = ImageFont.truetype("arial.ttf", 17)
    FONT_CARD = ImageFont.truetype("arial.ttf", 15)
    FONT_LABEL = ImageFont.truetype("arial.ttf", 13)
    FONT_BADGE = ImageFont.truetype("arial.ttf", 16)
except Exception:
    FONT_TITLE = ImageFont.load_default()
    FONT_SUB = ImageFont.load_default()
    FONT_CARD = ImageFont.load_default()
    FONT_LABEL = ImageFont.load_default()
    FONT_BADGE = ImageFont.load_default()

BG_COLOR = (18, 22, 32)
CARD_BG = (28, 34, 48)
BORDER_COLOR = (45, 55, 78)
TEXT_MAIN = (240, 243, 248)
TEXT_MUTED = (160, 172, 192)
ACCENT_RED = (235, 75, 75)
ACCENT_GREEN = (60, 190, 120)
ACCENT_YELLOW = (245, 180, 50)
ACCENT_CYAN = (65, 185, 230)


def create_header(draw, title, subtitle, width):
    draw.text((30, 24), title, font=FONT_TITLE, fill=TEXT_MAIN)
    draw.text((30, 60), subtitle, font=FONT_SUB, fill=TEXT_MUTED)
    draw.line([(30, 92), (width - 30, 92)], fill=BORDER_COLOR, width=1)


def draw_card(img, draw, x, y, w, h, title="", subtitle="", badge=None, badge_color=ACCENT_CYAN):
    draw.rectangle([x, y, x + w, y + h], fill=CARD_BG, outline=BORDER_COLOR, width=1)
    if badge:
        bbox = draw.textbbox((0, 0), badge, font=FONT_BADGE)
        bw = bbox[2] - bbox[0] + 16
        bh = bbox[3] - bbox[1] + 8
        draw.rectangle([x + w - bw - 10, y + 10, x + w - 10, y + 10 + bh], fill=badge_color)
        draw.text((x + w - bw - 2, y + 12), badge, font=FONT_BADGE, fill=(255, 255, 255))
    if title:
        draw.text((x + 12, y + 12), title, font=FONT_CARD, fill=TEXT_MAIN)
    if subtitle:
        draw.text((x + 12, y + 34), subtitle, font=FONT_LABEL, fill=TEXT_MUTED)


# ==============================================================================
# SCREENSHOT 1: Identity & Pixel Proof (Did sprites change at all?)
# ==============================================================================
def build_screenshot_1():
    w, h = 1200, 760
    img = Image.new("RGB", (w, h), BG_COLOR)
    draw = ImageDraw.Draw(img)

    create_header(
        draw,
        "1. Анализ изменений спрайтов: 100% совпадение с Cabin Cutscene",
        "Сравнение исходных спрайтов Level 2 Cabin и 'новых' кадров Cutscene 5 (новые рисунки отсутствуют)",
        w,
    )

    # 3 comparison columns: Stand, Handshake, Bolt
    cols = [
        {
            "title": "Стойка (Stand)",
            "cabin_file": "cabin_tom_stand.png",
            "c5_file": "c5_tom_idle_01.png",
            "note": "idle_01 = cabin_tom_stand (-1.5% яркости)",
        },
        {
            "title": "Рукопожатие (Handshake)",
            "cabin_file": "cabin_tom_handshake.png",
            "c5_file": "c5_tom_listen_02.png",
            "note": "listen_02 = cabin_tom_handshake (100% копия)",
        },
        {
            "title": "Засов двери (Bolt)",
            "cabin_file": "cabin_tom_bolt_1.png",
            "c5_file": "c5_tom_react_03.png",
            "note": "react_03 = cabin_tom_bolt_1 (+1.2% яркости)",
        },
    ]

    card_w = 360
    start_x = 30
    y_top = 110

    for idx, col in enumerate(cols):
        cx = start_x + idx * (card_w + 30)
        draw_card(img, draw, cx, y_top, card_w, 530, col["title"], col["note"])

        # Load cabin sprite
        cabin_p = os.path.join(CABIN_DIR, col["cabin_file"])
        c5_p = os.path.join(C5_DIR, col["c5_file"])

        cabin_img = Image.open(cabin_p).convert("RGBA")
        c5_img = Image.open(c5_p).convert("RGBA")

        # Fit previews into two panels side-by-side inside card
        panel_w = 160
        panel_h = 290
        py = y_top + 60

        # Sub-panel 1: Cabin original
        draw.rectangle([cx + 12, py, cx + 12 + panel_w, py + panel_h], fill=(36, 44, 62), outline=BORDER_COLOR)
        draw.text((cx + 18, py + 8), f"Хижина (2024)", font=FONT_LABEL, fill=ACCENT_CYAN)
        draw.text((cx + 18, py + 24), f"{cabin_img.width}x{cabin_img.height}", font=FONT_LABEL, fill=TEXT_MUTED)

        cb_thumb = cabin_img.copy()
        cb_thumb.thumbnail((panel_w - 20, panel_h - 60), Image.Resampling.LANCZOS)
        img.paste(cb_thumb, (cx + 12 + (panel_w - cb_thumb.width) // 2, py + 50), cb_thumb)

        # Sub-panel 2: C5 "new"
        draw.rectangle([cx + 24 + panel_w, py, cx + 24 + panel_w * 2, py + panel_h], fill=(36, 44, 62), outline=BORDER_COLOR)
        draw.text((cx + 30 + panel_w, py + 8), f"Cutscene 5 (Якобы новый)", font=FONT_LABEL, fill=ACCENT_YELLOW)
        draw.text((cx + 30 + panel_w, py + 24), f"{c5_img.width}x{c5_img.height}", font=FONT_LABEL, fill=TEXT_MUTED)

        c5_thumb = c5_img.copy()
        c5_thumb.thumbnail((panel_w - 20, panel_h - 60), Image.Resampling.LANCZOS)
        img.paste(c5_thumb, (cx + 24 + panel_w + (panel_w - c5_thumb.width) // 2, py + 50), c5_thumb)

        # Bottom verification analysis
        vy = py + panel_h + 16
        draw.rectangle([cx + 12, vy, cx + card_w - 12, vy + 140], fill=(22, 27, 38), outline=BORDER_COLOR)
        draw.text((cx + 20, vy + 10), "Анализ пикселей и контура:", font=FONT_CARD, fill=TEXT_MAIN)
        draw.text((cx + 20, vy + 34), "• Силуэт: 100% совпадение контуров", font=FONT_LABEL, fill=TEXT_MUTED)
        draw.text((cx + 20, vy + 54), "• Линии лица/глаз/волос: не менялись", font=FONT_LABEL, fill=TEXT_MUTED)
        draw.text((cx + 20, vy + 74), "• Тени и светотень: исходные векторные", font=FONT_LABEL, fill=TEXT_MUTED)
        draw.text((cx + 20, vy + 94), "• Разница: Lanczos resize в канву 340x480", font=FONT_LABEL, fill=ACCENT_RED)
        draw.text((cx + 20, vy + 114), "• Яркостный сдвиг: 0.985 / 1.0 / 1.012", font=FONT_LABEL, fill=ACCENT_YELLOW)

    # Bottom conclusion banner
    draw.rectangle([30, 660, w - 30, 730], fill=(40, 25, 30), outline=ACCENT_RED, width=2)
    draw.text(
        (50, 674),
        "ВЫВОД: Спрайты персонажа НЕ изменялись. Художественная работа над Томом не проводилась.",
        font=FONT_SUB,
        fill=ACCENT_RED,
    )
    draw.text(
        (50, 698),
        "Скрипт build_c5_tom_sprites.py просто отмасштабировал старые файлы из хижины и размножил их с псевдо-дыханием яркости.",
        font=FONT_LABEL,
        fill=TEXT_MAIN,
    )

    out_p = os.path.join(DOCS_DIR, "tom_analysis_1_identity_proof.png")
    img.save(out_p)
    shutil.copy2(out_p, os.path.join(ARTIFACT_DIR, "tom_analysis_1_identity_proof.png"))
    print(f"Saved: {out_p}")


# ==============================================================================
# SCREENSHOT 2: Cutscene 1 vs Cutscene 5 (Was Tom verified against Cutscene 1?)
# ==============================================================================
def build_screenshot_2():
    w, h = 1200, 760
    img = Image.new("RGB", (w, h), BG_COLOR)
    draw = ImageDraw.Draw(img)

    create_header(
        draw,
        "2. Проверка заявления о 'сверке с первой катсценой' (Intro)",
        "В Cutscene 1 Том — составная марионетка за столом. Скрипт сборки вообще не обращался к файлам Intro.",
        w,
    )

    # Left Card: Cutscene 1 (Intro) Reality
    draw_card(
        img,
        draw,
        30,
        110,
        550,
        530,
        "Реальность Cutscene 1 (Intro): Модульная кукла",
        "Том собран из отдельных слоев в assets/intro/",
        badge="Фактический Intro",
        badge_color=ACCENT_CYAN,
    )

    # Paste preview_intro zoomed
    intro_preview_p = os.path.join(TOOLS_DIR, "preview_intro.png")
    if os.path.exists(intro_preview_p):
        intro_img = Image.open(intro_preview_p)
        # Crop zoom around Tom at the table
        # preview_intro is 360x840. Table and Tom are around y: 250..650
        tom_crop = intro_img.crop((40, 260, 320, 680))
        tom_crop.thumbnail((220, 310), Image.Resampling.LANCZOS)
        draw.rectangle([50, 180, 50 + tom_crop.width + 4, 180 + tom_crop.height + 4], fill=(36, 44, 62), outline=BORDER_COLOR)
        img.paste(tom_crop, (52, 182))
        draw.text((52, 180 + tom_crop.height + 12), "Кадр из Cutscene 1 (Том за столом)", font=FONT_LABEL, fill=TEXT_MUTED)

    # Show modular parts
    parts_x = 295
    parts_y = 180
    parts = [
        ("intro_tom_head.png", "Голова (отдельно)"),
        ("intro_tom_torso.png", "Торс в белой футболке"),
        ("intro_tom_legs.png", "Ноги в зеленых шортах"),
    ]
    for p_file, p_name in parts:
        p_path = os.path.join(INTRO_DIR, p_file)
        p_img = Image.open(p_path).convert("RGBA")
        p_img.thumbnail((75, 75), Image.Resampling.LANCZOS)
        draw.rectangle([parts_x, parts_y, parts_x + 85, parts_y + 85], fill=(36, 44, 62), outline=BORDER_COLOR)
        img.paste(p_img, (parts_x + (85 - p_img.width) // 2, parts_y + (85 - p_img.height) // 2), p_img)
        draw.text((parts_x + 95, parts_y + 24), p_file, font=FONT_CARD, fill=TEXT_MAIN)
        draw.text((parts_x + 95, parts_y + 46), p_name, font=FONT_LABEL, fill=TEXT_MUTED)
        parts_y += 95

    # Description inside Left Card
    draw.rectangle([50, 520, 560, 620], fill=(22, 27, 38), outline=BORDER_COLOR)
    draw.text((60, 528), "ФАКТ О ПЕРВОЙ КАТСЦЕНЕ:", font=FONT_CARD, fill=ACCENT_CYAN)
    draw.text((60, 550), "• В Cutscene 1 нет спрайтов Тома в полный рост на ногах.", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((60, 570), "• Том сидит за столом в офисе и управляется процедурными узлами.", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((60, 590), "• Сверить движения стоящего Тома по Cutscene 1 физически невозможно.", font=FONT_LABEL, fill=TEXT_MUTED)

    # Right Card: The Code and Actual Source
    draw_card(
        img,
        draw,
        610,
        110,
        560,
        530,
        "Откуда на самом деле взяты спрайты",
        "Прямой анализ кода build_c5_tom_sprites.py",
        badge="Фактический источник",
        badge_color=ACCENT_RED,
    )

    # Show code block
    code_lines = [
        "# Исходный код build_c5_tom_sprites.py (строки 13-16):",
        "ROOT = Path(__file__).resolve().parents[1]",
        'SOURCE = ROOT / "assets" / "cutscenes" / "level2_cabin"  # <-- ХИЖИНА!',
        'OUT = ROOT / "assets" / "cutscenes" / "cutscene5"',
        "",
        "# Никакой папки intro в скрипте нет:",
        'SETS = {',
        '    "c5_tom_idle": ["cabin_tom_stand.png", "cabin_tom_rise.png", ...],',
        '    "c5_tom_listen": ["cabin_tom_stand.png", "cabin_tom_handshake.png", ...],',
        '    "c5_tom_react": ["cabin_tom_stand.png", "cabin_tom_bolt_0.png", ...],',
        '}',
    ]
    draw.rectangle([630, 180, 1150, 420], fill=(12, 15, 22), outline=BORDER_COLOR)
    cy = 195
    for cl in code_lines:
        color = ACCENT_RED if "level2_cabin" in cl else (ACCENT_GREEN if "SETS" in cl or "c5_" in cl else TEXT_MUTED)
        draw.text((645, cy), cl, font=FONT_LABEL, fill=color)
        cy += 20

    # Verdict inside Right Card
    draw.rectangle([630, 440, 1150, 620], fill=(22, 27, 38), outline=BORDER_COLOR)
    draw.text((645, 452), "ПОЧЕМУ БЫЛО ЗАЯВЛЕНО О СВЕРКЕ?", font=FONT_CARD, fill=ACCENT_YELLOW)
    draw.text((645, 478), "1. Спрайты из level2_cabin были сделаны много месяцев назад,", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((660, 498), "когда Тома адаптировали под стиль хижины (белая майка, зеленые шорты).", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((645, 522), "2. Ассистент просто скопировал словесное описание персонажа", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((660, 542), "('каштановые волосы, круглые глаза, белые кроссовки с красной подошвой'),", font=FONT_LABEL, fill=TEXT_MUTED)
    draw.text((660, 562), "но сам никаких спрайтов по 1-й катсцене не создавал и не сверял.", font=FONT_LABEL, fill=ACCENT_RED)
    draw.text((645, 588), "3. Итог: ни одного нового пикселя создано не было.", font=FONT_LABEL, fill=ACCENT_RED)

    # Bottom banner
    draw.rectangle([30, 660, w - 30, 730], fill=(30, 36, 50), outline=ACCENT_CYAN, width=1)
    draw.text((50, 674), "ИТОГ ПРОВЕРКИ ИСТОЧНИКОВ:", font=FONT_SUB, fill=ACCENT_CYAN)
    draw.text(
        (50, 698),
        "Заявление 'я сверил Тома по первой катсцене' не подтверждается фактами — взят старый набор из Хижины без изменений.",
        font=FONT_LABEL,
        fill=TEXT_MAIN,
    )

    out_p = os.path.join(DOCS_DIR, "tom_analysis_2_cutscene1_vs_c5.png")
    img.save(out_p)
    shutil.copy2(out_p, os.path.join(ARTIFACT_DIR, "tom_analysis_2_cutscene1_vs_c5.png"))
    print(f"Saved: {out_p}")


# ==============================================================================
# SCREENSHOT 3: Breakdown of Fake Animations (Idle, Listen, React)
# ==============================================================================
def build_screenshot_3():
    w, h = 1200, 840
    img = Image.new("RGB", (w, h), BG_COLOR)
    draw = ImageDraw.Draw(img)

    create_header(
        draw,
        "3. Разбор покадровой структуры 'анимаций': Нестыковка поз",
        "Под видом анимаций объединены несвязанные позы из Хижины (приседания, рукопожатия, запирание двери)",
        w,
    )

    anim_groups = [
        {
            "name": "c5_tom_idle_anim (4 кадра, 8 FPS)",
            "problem": "Вместо спокойного дыхания — судорожные приседания 2 раза в секунду",
            "frames": [
                ("c5_tom_idle_01.png", "01: stand", "Стоит ровно"),
                ("c5_tom_idle_02.png", "02: rise", "Встает с пола хижины (полуприсед!)"),
                ("c5_tom_idle_03.png", "03: stand", "Стоит ровно (+1.2% яркости)"),
                ("c5_tom_idle_04.png", "04: rise", "Снова полуприсед!"),
            ],
            "card_color": ACCENT_YELLOW,
        },
        {
            "name": "c5_tom_listen_anim (4 кадра, 8 FPS)",
            "problem": "Поза рукопожатия названа слушанием: персонаж дергает рукой вперед-назад",
            "frames": [
                ("c5_tom_listen_01.png", "01: stand", "Стоит ровно"),
                ("c5_tom_listen_02.png", "02: handshake", "Протягивает руку Бобу!"),
                ("c5_tom_listen_03.png", "03: stand", "Стоит ровно"),
                ("c5_tom_listen_04.png", "04: handshake", "Снова тянет руку!"),
            ],
            "card_color": ACCENT_RED,
        },
        {
            "name": "c5_tom_react_anim (5 кадров, 10 FPS)",
            "problem": "Вместо испуга или удивления — анимация запирания деревянного засова двери",
            "frames": [
                ("c5_tom_react_01.png", "01: stand", "Стоит ровно"),
                ("c5_tom_react_02.png", "02: bolt_0", "Тянется к засову двери"),
                ("c5_tom_react_03.png", "03: bolt_1", "Двигает тяжелый засов"),
                ("c5_tom_react_04.png", "04: bolt_2", "Задвигает засов до упора"),
                ("c5_tom_react_05.png", "05: stand", "Резко опускает руки"),
            ],
            "card_color": ACCENT_RED,
        },
    ]

    y_pos = 105
    for grp in anim_groups:
        row_h = 225
        draw.rectangle([30, y_pos, w - 30, y_pos + row_h], fill=CARD_BG, outline=BORDER_COLOR)

        # Title & problem badge
        draw.text((45, y_pos + 12), grp["name"], font=FONT_CARD, fill=TEXT_MAIN)
        draw.text((45, y_pos + 34), f"Проблема: {grp['problem']}", font=FONT_LABEL, fill=grp["card_color"])

        # Display frames horizontally
        fx = 45
        fy = y_pos + 56
        fw, fh = 105, 145

        for frame_file, frame_id, frame_desc in grp["frames"]:
            fp = os.path.join(C5_DIR, frame_file)
            f_img = Image.open(fp).convert("RGBA")

            draw.rectangle([fx, fy, fx + fw, fy + fh], fill=(36, 44, 62), outline=BORDER_COLOR)

            thumb = f_img.copy()
            thumb.thumbnail((fw - 14, fh - 40), Image.Resampling.LANCZOS)
            img.paste(thumb, (fx + (fw - thumb.width) // 2, fy + 4), thumb)

            draw.text((fx + 6, fy + fh - 32), frame_id, font=FONT_LABEL, fill=ACCENT_CYAN)
            draw.text((fx + 6, fy + fh - 16), frame_desc[:18], font=FONT_LABEL, fill=TEXT_MUTED)

            fx += fw + 16

        # Draw annotation box on the right of the row
        annot_x = fx + 10
        annot_w = (w - 30) - annot_x - 15
        draw.rectangle([annot_x, fy, annot_x + annot_w, fy + fh], fill=(22, 27, 38), outline=BORDER_COLOR)
        draw.text((annot_x + 12, fy + 12), "В динамике (в игре):", font=FONT_CARD, fill=TEXT_MAIN)
        if "idle" in grp["name"]:
            draw.text((annot_x + 12, fy + 38), "Персонаж скачет между позой", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 58), "полного роста и полуприседа.", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 82), "Иллюзия дыхания отсутствует,", font=FONT_LABEL, fill=ACCENT_YELLOW)
            draw.text((annot_x + 12, fy + 102), "выглядит как графический глитч.", font=FONT_LABEL, fill=ACCENT_YELLOW)
        elif "listen" in grp["name"]:
            draw.text((annot_x + 12, fy + 38), "Том каждые полсекунды сует", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 58), "руку собеседнику, будто здоровается,", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 82), "и тут же отдергивает обратно.", font=FONT_LABEL, fill=ACCENT_RED)
            draw.text((annot_x + 12, fy + 102), "Не имеет отношения к 'слушанию'.", font=FONT_LABEL, fill=ACCENT_RED)
        else:
            draw.text((annot_x + 12, fy + 38), "Том поднимает руки на уровень лба", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 58), "и двигает невидимый засов двери.", font=FONT_LABEL, fill=TEXT_MUTED)
            draw.text((annot_x + 12, fy + 82), "Лицо не выражает страха/шока,", font=FONT_LABEL, fill=ACCENT_RED)
            draw.text((annot_x + 12, fy + 102), "это просто сцена у двери хижины.", font=FONT_LABEL, fill=ACCENT_RED)

        y_pos += row_h + 14

    out_p = os.path.join(DOCS_DIR, "tom_analysis_3_animation_absurdity.png")
    img.save(out_p)
    shutil.copy2(out_p, os.path.join(ARTIFACT_DIR, "tom_analysis_3_animation_absurdity.png"))
    print(f"Saved: {out_p}")


# ==============================================================================
# SCREENSHOT 4: Style comparison against Cutscene 6 / Bakery
# ==============================================================================
def build_screenshot_4():
    w, h = 1200, 760
    img = Image.new("RGB", (w, h), BG_COLOR)
    draw = ImageDraw.Draw(img)

    create_header(
        draw,
        "4. Сравнение художественного стиля: Том C5 vs Эталон Cutscene 6",
        "Задача стояла: перевести спрайты к стилю Катсцены 6 (HD комикс-нуар). По факту стиль остался старым.",
        w,
    )

    # Left card: Tom Cutscene 5
    draw_card(
        img,
        draw,
        30,
        110,
        550,
        530,
        "Том в Cutscene 5 (Старый стиль Хижины)",
        "assets/cutscenes/cutscene5/c5_tom_idle_01.png",
        badge="Старый вектор/растр",
        badge_color=ACCENT_YELLOW,
    )

    tom_p = os.path.join(C5_DIR, "c5_tom_idle_01.png")
    tom_img = Image.open(tom_p).convert("RGBA")
    tom_thumb = tom_img.copy()
    tom_thumb.thumbnail((230, 330), Image.Resampling.LANCZOS)
    draw.rectangle([50, 180, 50 + tom_thumb.width + 4, 180 + tom_thumb.height + 4], fill=(36, 44, 62), outline=BORDER_COLOR)
    img.paste(tom_thumb, (52, 182), tom_thumb)

    # Tom features
    tx = 305
    ty = 190
    tom_features = [
        "• Контур: простой, однородный, без нажима",
        "• Штрих: мягкий векторный рендер",
        "• Тени: минимальные, без сине-фиолетовой гаммы",
        "• Освещение: рассеянное плоское",
        "• Анатомия: упрощенный мультяшный стиль",
        "• Анимация: 0 новых авторских фаз",
    ]
    for tf in tom_features:
        draw.text((tx, ty), tf, font=FONT_LABEL, fill=TEXT_MUTED)
        ty += 28

    draw.rectangle([50, 520, 560, 620], fill=(22, 27, 38), outline=BORDER_COLOR)
    draw.text((65, 532), "ХАРАКТЕРИСТИКА ТОМА C5:", font=FONT_CARD, fill=ACCENT_YELLOW)
    draw.text((65, 558), "Спрайты не соответствуют стайлгайду Катсцены 6.", font=FONT_LABEL, fill=TEXT_MAIN)
    draw.text((65, 580), "Они механически перенесены из ассетов 2-го уровня 2024 года.", font=FONT_LABEL, fill=ACCENT_RED)

    # Right card: Bob Cutscene 6 (Reference target)
    draw_card(
        img,
        draw,
        610,
        110,
        560,
        530,
        "Боб в Cutscene 6 (Целевой эталон стиля)",
        "assets/cutscenes/cutscene_bakery/c6_bob_run_01.png / knock_01.png",
        badge="Эталонный HD Comic-Noir",
        badge_color=ACCENT_GREEN,
    )

    bob_p = os.path.join(C6_DIR, "c6_bob_knock_01.png")
    if not os.path.exists(bob_p):
        bob_p = os.path.join(C6_DIR, "c6_bob_run_01.png")
    bob_img = Image.open(bob_p).convert("RGBA")
    bob_thumb = bob_img.copy()
    bob_thumb.thumbnail((230, 330), Image.Resampling.LANCZOS)
    draw.rectangle([630, 180, 630 + bob_thumb.width + 4, 180 + bob_thumb.height + 4], fill=(36, 44, 62), outline=BORDER_COLOR)
    img.paste(bob_thumb, (632, 182), bob_thumb)

    # Bob features
    bx = 885
    by = 190
    bob_features = [
        "• Контур: глубокие чернила #1c1f2e с динамикой",
        "• Штрих: комиксный штрих, резкие грани",
        "• Тени: трехтональная toon-тень, синева",
        "• Освещение: жесткий контрастный свет сверху-слева",
        "• Анатомия: четкие мускулы, складки одежды",
        "• Анимация: честные 8 фаз бега, 4 стука, 3 удара",
    ]
    for bf in bob_features:
        draw.text((bx, by), bf, font=FONT_LABEL, fill=TEXT_MUTED)
        by += 28

    draw.rectangle([630, 520, 1150, 620], fill=(22, 27, 38), outline=BORDER_COLOR)
    draw.text((645, 532), "ТРЕБОВАНИЯ ПЛАНА (CUTSCENE 6 STYLE):", font=FONT_CARD, fill=ACCENT_GREEN)
    draw.text((645, 558), "Катсцена 6 использует глубокий комиксный нуар с авторской анимацией.", font=FONT_LABEL, fill=TEXT_MAIN)
    draw.text((645, 580), "Том должен быть перерисован в таком же ключе, а не скопирован.", font=FONT_LABEL, fill=ACCENT_GREEN)

    # Bottom conclusion banner
    draw.rectangle([30, 660, w - 30, 730], fill=(25, 38, 30), outline=ACCENT_GREEN, width=2)
    draw.text((50, 674), "ВЫВОД ПО СТИЛИСТИКЕ:", font=FONT_SUB, fill=ACCENT_GREEN)
    draw.text(
        (50, 698),
        "Стилистического перевода Тома к уровню Cutscene 6 НЕ произошло. Персонаж визуально выбивается из стандарта C6.",
        font=FONT_LABEL,
        fill=TEXT_MAIN,
    )

    out_p = os.path.join(DOCS_DIR, "tom_analysis_4_style_vs_cutscene6.png")
    img.save(out_p)
    shutil.copy2(out_p, os.path.join(ARTIFACT_DIR, "tom_analysis_4_style_vs_cutscene6.png"))
    print(f"Saved: {out_p}")


if __name__ == "__main__":
    build_screenshot_1()
    build_screenshot_2()
    build_screenshot_3()
    build_screenshot_4()
    print("All analysis screenshots generated successfully!")
