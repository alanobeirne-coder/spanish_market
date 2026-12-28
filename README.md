# En el Mercado — Spanish I market game (Canvas LTI 1.3)

A first-person market game for Spanish I (Level 1). The student walks up to three stalls
(Doña Lupe: verduras, Don Chuy: carnes y pescados, Doña Rosa: comida y bebidas), listens to the vendor,
and answers by **multiple choice** (nobody speaks or types). Missions give a shopping list and a pesos budget.
Each vendor says different lines depending on what is bought; totals and change are spoken in Spanish.

* Runs in Canvas as an LTI 1.3 tool (same pattern as the VVA chatbots), or opens by itself from `game/index.html`.
* **No student data is collected or stored.** Nothing is sent to OpenAI while students play.
* The vendor voices are mp3 files made **once** by `make-audio.php` (OpenAI text-to-speech) and then served as plain files.
  If a file is missing the game falls back to the browser's Spanish voice, so it still works.

## Folders

| Path | What it is | Goes on the server? |
|---|---|---|
| `game/` | The game: `index.html`, `style.css`, `art.js` (all pictures are SVG), `game.js`, `data.json`/`data.js`, `audio/` | yes |
| `*.php`, `.htaccess`, `icon.svg`, `storage/` | The LTI wrapper (login, launch, keys, Canvas config, checks) | yes |
| `config.php` | Your settings and secrets. **Created from `config.sample.php`; never committed** | yes (private) |
| `tools/build_data.py` | The script of every vendor line, prices, missions. Builds `game/data.json` + `data.js` + the spreadsheet | no |
| `docs/market-lines.xlsx` / `.csv` | Every line the vendors say, with its audio file name, for review | no |

## Put it on the server (same steps as the other VVA tools)

1. Unzip `lti-spanish-market.zip` and upload the folder to `/LTI/lti-spanish-market/` (FileZilla). Make `storage/` and `game/audio/` writable.
2. In `config.php` set `base_url` (`https://virtualvirginia.org/LTI/lti-spanish-market`), `admin_password` (12+ characters)
   and the OpenAI key (`openai` → `api_key`). The key is only used by `make-audio.php`.
3. Open `/setup.php`, copy the key line it shows into `config.php` (replace `'private_key' => '',`), save.
4. Open `/diag.php?x=1`. Fix anything marked FIX (Client ID / Deployment ID are filled in later; the 403 on the two self-checks can be ignored).
5. Open `/make-audio.php?x=1`, enter the admin password, press **Make the missing audio** (327 short lines, a few minutes).
   Listen to a few with the player. **Delete `make-audio.php`, `setup.php`, `diag.php`** from the server when done.
6. Canvas: Admin → Developer Keys → + Developer Key → LTI Key → Enter URL → `https://virtualvirginia.org/LTI/lti-spanish-market/canvas-config.php`,
   turn the key ON, copy the Client ID into `config.php`. Install at account level (Admin → Settings → Apps → + App → By Client ID),
   copy the Deployment ID into `config.php`.
7. Place it: edit a page → plug icon (editor button) → En el Mercado, or Module → + → External Tool, or Assignment → External Tool.

## Changing the script, prices or missions

1. Edit the text in `tools/build_data.py` (or ask Claude), then run `python3 tools/build_data.py`.
2. Upload the new `game/data.json` and `game/data.js`.
3. On the server version, in `make-audio.php?x=1`, press **Redo** on any line whose Spanish changed (or delete its mp3 and press Make the missing audio).
   Lines whose Spanish did not change keep their audio.

## GitHub setup (game on GitHub, tool still runs as an LTI in Canvas)

How the pieces fit:

* **GitHub** holds the source, makes the vendor voices (GitHub Actions) and puts the game online (GitHub Pages).
* **Your server** (virtualvirginia.org) only runs the small PHP part that Canvas talks to (login, launch, keys). It loads the game and the voices from GitHub Pages.
* Canvas needs the server part because LTI 1.3 needs PHP (or similar) to check the signed launch. GitHub Pages cannot do that.

Steps:

1. **Repository.** On github.com create a new repository named `vva-market-game` (Public; GitHub Pages on a private repository needs a paid plan, and nothing in this repository is secret). Unzip the repo zip and upload everything, folders included, with *Add file > Upload files*. The hidden `.github` folder must go too (on a Mac press Cmd+Shift+. in Finder to show it). If it will not upload, create the two files `.github/workflows/make-audio.yml` and `.github/workflows/pages.yml` with *Add file > Create new file* and paste their text.
2. **OpenAI key as a secret.** Repository *Settings > Secrets and variables > Actions > New repository secret*. Name: `OPENAI_API_KEY`. Value: your key. (Never put the key in a file.)
3. **Turn on Pages.** *Settings > Pages > Build and deployment > Source: GitHub Actions*.
4. **Make the voices.** *Actions* tab > *Make vendor audio* > *Run workflow*. It takes a few minutes, saves 327 mp3 files in `game/audio/`, and then *Publish the game* runs by itself. When it is green, the game is at `https://YOUR-NAME.github.io/vva-market-game/` (open it to try it, voices included).
5. **Server part.** Upload the deploy folder to `/LTI/lti-spanish-market/` as in the section above, but in `config.php` also set
   `'game_base_url' => 'https://YOUR-NAME.github.io/vva-market-game',` (no trailing slash). You do not need `admin_password`, the OpenAI key, or `make-audio.php` on the server in this setup (delete `make-audio.php`). Then do steps 3, 4, 6 and 7 of the server section (setup.php, diag.php, Developer Key, install, place it).
6. **Updating later.** Change a file in GitHub (or upload a new one) and the game republishes itself in about a minute; Canvas shows the new version within a few minutes. To change what a vendor says: edit `tools/build_data.py`, run it, upload the new `game/data.json` and `game/data.js`, then run *Make vendor audio* and type the changed line ids in the box (for example `lupe_greet_am`) so those lines are made again.

Do not commit the private key (`config.php`) or the OpenAI key. `.gitignore` already keeps `config.php` out. If a key is ever committed, replace it.

Command line (optional): `OPENAI_API_KEY=sk-... python3 tools/make_audio.py` makes the missing voices on your own computer.

## Not included (ideas for later)

* Grade passback to the Canvas gradebook (needs the LTI Assignment and Grade Services scopes). Today the student can copy a results summary.
* Real speech input. The game is read/listen/choose only.
