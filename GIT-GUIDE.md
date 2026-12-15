# Как залить проект на GitHub и подключить напарника

Пошаговая инструкция для Windows (PowerShell). Проект лежит в папке:

`C:\Users\haos2\Documents\Проект по умолчанию\drupal-coder-project`

Путь содержит пробелы и кириллицу, поэтому в командах он всегда в кавычках.

---

## 0. Что нужно до начала

- Git for Windows — уже установлен (`git --version` → 2.56.1).
- Аккаунт GitHub у вас и **отдельный** у напарника.
- Проект целиком: `index.html`, `css/`, `js/`, `img/`, `fonts/`, `video/`, `README.md`, `.gitignore`, `.gitattributes`.

---

## 1. Настройка Git (один раз на компьютере)

```powershell
git --version
git config --global user.name "Иван Иванов"
git config --global user.email "ivan@example.com"
git config --global init.defaultBranch main
git config --global --list
```

Почта должна совпадать с той, что указана в GitHub (Settings → Emails), иначе коммиты не привяжутся к профилю.

У напарника — **свои** имя и почта. Коммиты не подписываются чужим именем.

---

## 2. Создать репозиторий на GitHub

1. github.com → **+** → **New repository**.
2. Name: `drupal-coder`.
3. Public.
4. **Не** ставить галочки Add a README / Add .gitignore / Choose a license — иначе первый push даст конфликт.
5. **Create repository**.
6. Скопировать URL: `https://github.com/ВАШ_ЛОГИН/drupal-coder.git`.

Если галочки всё-таки поставили — см. раздел 3.1.

---

## 3. Первый коммит и заливка (вы)

```powershell
cd "C:\Users\haos2\Documents\Проект по умолчанию\drupal-coder-project"

git init
git add .
git status
git commit -m "chore: начальная версия лендинга"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/drupal-coder.git
git remote -v
git push -u origin main
```

Перед коммитом посмотрите `git status`: в списке не должно быть `node_modules`, `.vscode`, временных файлов.

При `git push` откроется браузер — войдите в GitHub (Git Credential Manager). Если вместо браузера просят пароль, обычный пароль аккаунта не подойдёт: нужен Personal Access Token (Settings → Developer settings → Personal access tokens → Fine-grained tokens → Contents: Read and write).

### 3.1 Если репозиторий создан с README или лицензией

```powershell
git pull --rebase origin main
git push -u origin main
```

### 3.2 Проверка

```powershell
git log --oneline
git status
```

На github.com должны быть видны все файлы, ветка `main` — основная.

---

## 4. Напарник: выберите свой случай

| Что у напарника | Что делать |
|---|---|
| Файлов нет / пустая папка | Случай 1 — клонировать |
| Папка с файлами, но без `.git` | Случай 2 — клон рядом + перенос правок |
| Папка уже с `.git` | Случай 3 — проверить remote и подтянуть |
| Файлы в zip-архиве | Случай 4 — распаковать, далее случай 1 или 2 |
| Один компьютер на двоих | Случай 5 — второй клон + локальная identity |
| Нет прав на push | Случай 6 — Collaborators или форк |

Проверить, что вообще есть в папке:

```powershell
cd "C:\путь\к\его\папке"
Get-ChildItem -Force
git status
```

`fatal: not a git repository` → случай 2. Есть папка `.git` → случай 3.

---

### Случай 1. У напарника ничего нет

```powershell
cd "C:\Users\ИМЯ\Documents"
git clone https://github.com/ВАШ_ЛОГИН/drupal-coder.git
cd drupal-coder
git config user.name "Имя напарника"
git config user.email "почта напарника"
git log --oneline
```

`git config` без `--global` действует только на этот репозиторий — глобальные настройки не меняются.

---

### Случай 2. Есть папка с файлами, но это не git-репозиторий

**Вариант А (рекомендуется, ничего не теряется).** Сначала клон, потом перенос своих файлов поверх:

```powershell
cd "C:\Users\ИМЯ\Documents"
git clone https://github.com/ВАШ_ЛОГИН/drupal-coder.git drupal-coder
cd drupal-coder
git config user.name "Имя напарника"
git config user.email "почта напарника"
```

Перенос файлов из его папки:

```powershell
robocopy "C:\путь\к\его\папке" "C:\Users\ИМЯ\Documents\drupal-coder" /E /XD .git /XF Thumbs.db Desktop.ini
git status
git diff
```

- `git status` — что изменилось по сравнению с репозиторием.
- `git diff` — построчно посмотреть изменения, лишнее убрать.
- Вернуть конкретный файл к версии из репозитория: `git checkout -- index.html`.
- Код возврата robocopy 1–7 означает успех, это не ошибка.

**Вариант Б (быстро, но только с бэкапом).** Превратить существующую папку в клон:

```powershell
Copy-Item -Recurse "C:\путь\к\его\папке" "C:\Users\ИМЯ\Documents\backup-папки"

cd "C:\путь\к\его\папке"
git init
git remote add origin https://github.com/ВАШ_ЛОГИН/drupal-coder.git
git fetch origin
git reset --hard origin/main
git status
```

`git reset --hard` перезапишет файлы версией из репозитория, а лишние останутся untracked. Поэтому бэкап обязателен.

---

### Случай 3. У напарника уже есть `.git`

Сначала диагностика:

```powershell
cd "C:\путь\к\его\папке"
git remote -v
git branch --show-current
git status
git log --oneline -5
```

**Remote указывает на нужный репозиторий:**

```powershell
git fetch origin
git switch main
git pull --rebase origin main
```

Если ветка называется `master`, а в GitHub — `main`:

```powershell
git branch -M main
git branch --set-upstream-to=origin/main main
git pull --rebase origin main
```

**Remote чужой или не тот:**

```powershell
git remote set-url origin https://github.com/ВАШ_ЛОГИН/drupal-coder.git
git fetch origin
git switch main
git pull --rebase origin main
```

**Истории не связаны** (`fatal: refusing to merge unrelated histories`) — надёжнее сделать свежий клон по случаю 2А и перенести нужные файлы. Осознанный вариант:

```powershell
git pull --rebase origin main --allow-unrelated-histories
```

**Это форк:**

```powershell
git remote add upstream https://github.com/ВАШ_ЛОГИН/drupal-coder.git
git fetch upstream
git switch main
git rebase upstream/main
```

---

### Случай 4. Файлы в архиве

```powershell
Expand-Archive -Path "C:\Users\ИМЯ\Downloads\project.zip" -DestinationPath "C:\Users\ИМЯ\Documents\project-unpacked" -Force
```

Дальше:

- архив — это просто копия проекта, своих правок нет → случай 1 (обычный клон, архив не нужен);
- в архиве есть его правки → случай 2А (клон + перенос файлов).

---

### Случай 5. Один компьютер на двоих

```powershell
cd "C:\Users\haos2\Documents"
git clone https://github.com/ВАШ_ЛОГИН/drupal-coder.git drupal-coder-partner
cd drupal-coder-partner
git config user.name "Имя напарника"
git config user.email "почта напарника"
git config --local --list
```

Два отдельных каталога, у каждого своя identity. Работать вдвоём в одном каталоге нельзя — коммиты смешаются и авторы перепутаются.

---

### Случай 6. Напарник не может пушить

Проще всего: ваш репозиторий → **Settings → Collaborators → Add people** → он принимает приглашение, клонирует и пушит ветки.

Либо через форк:

1. На GitHub у вашего репозитория — **Fork**.
2. У напарника:

```powershell
git clone https://github.com/ЛОГИН_НАПАРНИКА/drupal-coder.git
cd drupal-coder
git remote add upstream https://github.com/ВАШ_ЛОГИН/drupal-coder.git
```

3. Пуш в свой форк, затем Pull Request в ваш репозиторий.

---

## 5. Рабочий цикл (каждый день, у обоих)

```powershell
git switch main
git pull

git switch -c feature/menu-fix
# правки в файлах

git status
git add index.html css/style.css
git commit -m "fix: поправлено мобильное меню"
git push -u origin feature/menu-fix
```

Дальше на GitHub: **Compare & pull request** → описание → **Create pull request** → второй участник смотрит → **Merge pull request**.

После мержа у обоих:

```powershell
git switch main
git pull
git branch -d feature/menu-fix
```

Правила:

- перед началом работы всегда `git pull`;
- одна задача — одна ветка;
- в коммит только реально изменённые и проверенные файлы;
- `git add .` допустим, но только после `git status`;
- если договорились работать через PR — не пушить напрямую в `main`.

---

## 6. Публикация на GitHub Pages

1. Репозиторий → **Settings → Pages**.
2. **Source:** `Deploy from a branch`.
3. **Branch:** `main`, папка `/ (root)` → **Save**.
4. Через 1–2 минуты сайт откроется: `https://ВАШ_ЛОГИН.github.io/drupal-coder/`.
5. Ссылку добавить в `README.md` и закоммитить.

Видео 10,9 МБ — в лимит GitHub (100 МБ на файл) укладывается.

---

## 7. Частые ошибки

| Сообщение | Причина | Решение |
|---|---|---|
| `fatal: not a git repository` | не в той папке или нет `.git` | `cd` в папку проекта, `git init` или клон |
| `Please tell me who you are` | не заданы name/email | `git config user.name` / `user.email` |
| `src refspec main does not match any` | нет ни одного коммита | `git add .` + `git commit -m "..."` |
| `! [rejected] main -> main (fetch first)` | на GitHub уже есть коммиты | `git pull --rebase origin main` |
| `remote origin already exists` | remote уже добавлен | `git remote set-url origin <url>` |
| `Authentication failed` | нет токена или вошёл другой аккаунт | вход через браузер или PAT |
| `fatal: refusing to merge unrelated histories` | две независимые истории | свежий клон или `--allow-unrelated-histories` |
| `LF will be replaced by CRLF` | разные ОС | безобидно, см. `.gitattributes` |
| файл не попадает в коммит | он в `.gitignore` | `git check-ignore -v файл` |
| `Filename too long` | длинные пути Windows | `git config --global core.longpaths true` |
| `cd` не находит папку | пробелы/кириллица в пути | путь в кавычках |

---

## 8. Что уже подготовлено в проекте

- `.gitignore` — исключает служебные и временные файлы;
- `.gitattributes` — единые переводы строк (LF), чтобы у напарника на Windows не появлялись ложные диффы;
- `README.md` — описание проекта, запуск и проверки.

---

## 9. Чек-лист

- [ ] Git настроен у обоих, у каждого свои name/email
- [ ] Репозиторий создан, первый `git push` прошёл
- [ ] Напарник добавлен в Collaborators (или сделал форк)
- [ ] У напарника есть клон, `git log` показывает ваши коммиты
- [ ] Оба работают через ветки и Pull Request
- [ ] GitHub Pages включён, ссылка открывается
- [ ] В README добавлена ссылка на демо
