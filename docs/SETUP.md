# Новая машина: как начать работать с проектом

Репозиторий: приватный, `https://github.com/Tommy2032/tennis-vs-burgers`.

## 1. Поставить инструменты

**Windows** (PowerShell):

```powershell
winget install --id Git.Git -e
winget install --id GitHub.cli -e
```

Git for Windows уже содержит Git LFS. LFS в проекте сейчас **не используется** (самый большой файл ~1 МБ, все ассеты ~40 МБ), ставить отдельно не нужно.

**macOS:** `brew install git gh`. **Linux:** `git` из пакетного менеджера, `gh` — по инструкции https://cli.github.com.

Ещё понадобятся: редактор Defold той же версии, что указана в `CLAUDE.md` (сейчас 1.13.2); для генераторов ассетов — Node.js и Python 3 с Pillow.

## 2. Представиться git (один раз на машину)

```bash
git config --global user.name "sevenom32"
git config --global user.email "tommy2032@bk.ru"
git config --global pull.rebase true
```

## 3. Авторизоваться в GitHub

Проще всего через gh (откроется браузер, войти в свой аккаунт):

```bash
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
```

Вариант с SSH-ключом вместо этого:

```bash
ssh-keygen -t ed25519 -C "tommy2032@bk.ru"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "<имя машины>"
```

(или вставить содержимое `~/.ssh/id_ed25519.pub` в GitHub → Settings → SSH and GPG keys) и клонировать по адресу `git@github.com:Tommy2032/tennis-vs-burgers.git`.

## 4. Склонировать

```bash
gh repo clone Tommy2032/tennis-vs-burgers "Scroll to Fit"
```

Имя папки может быть любым. Не клонируйте в папку, которую синхронизирует OneDrive/Dropbox: они конфликтуют с `.git`.

## 5. Открыть в Defold

1. Defold → Open Project → `game.project`.
2. Project → **Fetch Libraries** (подтянет зависимости из `[project] dependencies`, если они есть; делать после каждого pull, который менял `game.project`).
3. Project → Build — проект должен собраться без ошибок.

Папки `build/` и `.internal/` редактор создаст сам, в git их нет.

## 6. Инструменты (по необходимости)

```bash
cd tools
npm install
```

`node_modules` в git нет. Python-генераторы в корне требуют `pip install pillow`.

## Ежедневная работа

- Перед началом: `scripts/sync.ps1` (Windows) или `scripts/sync.sh` (macOS/Linux). Скрипт делает `fetch` и безопасный `pull --rebase`, ничего не трогает при незакоммиченных изменениях и не разрешает конфликты сам.

  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\sync.ps1
  ```

- После законченной части работы: `git add`, `git commit`, `git push`.
- Новая фича — в ветке `feature/<название>`, в `main` через PR или fast-forward.
- Не редактируйте одну и ту же коллекцию/GUI/атлас Defold одновременно на двух машинах: такие файлы плохо мержатся.
- Ключи подписи Android (`*.keystore`) в git не кладутся. Храните их отдельно (менеджер паролей, зашифрованный архив) и копируйте на машину вручную.
