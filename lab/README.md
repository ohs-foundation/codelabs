# The browser lab

The browser lab runs a codelab of this repository in a web browser. Learners do not install Android Studio, an emulator, a JDK or anything else. The same lab runs in GitHub Codespaces, with Docker on a learner's own computer, and on Heropa.

The lab was first built by Simon Njoroge in [qiarie/heropa-data-capture-codelab](https://github.com/qiarie/heropa-data-capture-codelab) and [qiarie/heropa-fhir-engine-codelab](https://github.com/qiarie/heropa-fhir-engine-codelab).

This guide is for the people who maintain the lab. Learners follow the codelab's own `README.md`, which the lab shows beside the code. A Heropa administrator also reads [`../heropa/README.md`](../heropa/README.md).

## How it works

Each codelab is a Kotlin Multiplatform app. Everything a learner writes goes into shared code, and the starter project already has a web target. The lab builds that web target in a container and serves it to the learner's browser, so the machine needs no screen. The engine lab also runs the FHIR server the app syncs with.

`lab/data-capture/` and `lab/engine/` each hold the lab of one codelab. The two are built the same way. The engine lab adds a FHIR server and a few pages and commands for it.

| Container | Codelab | What it does |
|---|---|---|
| `sdc-workspace`, `engine-workspace` | Both | Holds the JDK, the codelab, a warm Gradle cache and code-server, which is VS Code in a browser. A watcher rebuilds the app after every save. |
| `engine-hapi` | Engine | The HAPI FHIR server, with the database built into its image. It is not published on the machine. |
| `engine-seed` | Engine | Loads the test data whenever the server is up and does not have it. That is the three test patients, and the PlanDefinition with its two ActivityDefinitions. |
| `sdc-nginx`, `engine-nginx` | Both | The only published service. It serves HTTPS, or plain HTTP on localhost and in Codespaces, and gives each part of the lab a path. |

| Path | Codelab | What the learner sees |
|---|---|---|
| `/` | Both | A start page with links to the parts below |
| `/ide/` | Both | The editor. It shows the code, the build log and the manual side by side. |
| `/preview/` | Both | The app the learner is building, with a status bar, a refresh button and an output strip around it. The engine one also has a **Clear app data** button. This is the learner's App preview tab. |
| `/fhir/` | Engine | The FHIR server. Learners open `/fhir/Patient` to check its data. |
| `/app/` | Both | The app with nothing around it |
| `/buildlog/` | Both | A page that follows the build log. The editor embeds this page. |
| `/output/` | Both | A page that shows what the app printed. The editor embeds this page too. |
| `/build.log` | Both | The build log as plain text, which the build log page reads |
| `/app-status.json` | Both | The state of the build watcher, which the preview page polls |
| `/qr/` | Both | The QR picture the start page shows |

The learner loop is short. They save a file and wait for `BUILD OK` in the build log under the code. The App preview tab then reloads automatically. Builds need no command, because a watcher in the workspace starts one after every save. A learner can also start one by hand with the **Build now** button or the `build` command.

Learners work in two browser tabs, the Editor and the App preview, in the same browser. The editor opens in a fixed layout, so nobody has to arrange panes.

| Area | Where | What it shows |
|---|---|---|
| Code | Top centre, about three fifths of the width | The files the manual changes, open as tabs in the order the steps use them. Data Capture opens `shared/build.gradle.kts`, `App.kt` and `questionnaire.json`. Engine opens seven files with `FhirEngineSetup.kt` in front. |
| Build log | Under the code | Each build, its errors, plain advice for the common ones and, for the engine, the steps still to do |
| Output | A tab next to the build log | What the app prints. For Data Capture that is the QuestionnaireResponse and the extracted Bundle, with the JSON formatted. For the engine it is each request to the FHIR server and the reason when a sync fails. |
| Terminal | A tab next to the output | An ordinary shell |
| Guide | Right, at full height | The codelab's `README.md`, rendered |

### Why the web target

| Target | Why it is or is not used |
|---|---|
| Web with Wasm | Used. It runs in the learner's own browser, so the machine needs no display. |
| Android | Not used. It needs an emulator with nested virtualisation and a screen to show it on. |
| Desktop on the JVM | Not used. It opens a window, and the machine has no desktop. |
| iOS | Not used. It needs a Mac. |

Building the web target needs no Android SDK. Gradle configures the Android modules without one and never compiles them.

### What differs from Android Studio

| In Android Studio | In the lab |
|---|---|
| Download the code | Already in the workspace |
| Run `docker compose up -d` to start a FHIR server (engine) | Already running |
| Open `http://localhost:8080/fhir/Patient` (engine) | Open the lab address followed by `/fhir/Patient` |
| Stop and start the server to reset it (engine) | Type `reset-server` in the editor terminal |
| Import the app into Android Studio | Open the Editor tab |
| Sync Project with Gradle Files | Nothing. Every build reads the Gradle files. |
| Click **Run** | Save the file and wait for `BUILD OK`. The App preview tab reloads automatically. |
| Read Logcat | Read the Output tab in the editor, next to the build log |
| Android Studio prompts you to add an import | Type or paste the import. The manual lists each one, and `fix-imports` adds them. |
| On Android the sync runs in the background through WorkManager (engine) | On the web it runs in the foreground, while the App preview tab is open |

The starter code in this repository already carries what the lab needs, so the image changes nothing in it.

| What | Where | Why |
|---|---|---|
| Numbered import comments, such as `// 4 Imports for the Questionnaire composable` or `// 5.2 Imports for the sync task` | The files the steps change | Each step says to replace that comment with a block that starts with the same comment, the way the code steps already do. The **Insert** button finds the comment. |
| The FHIR server address is read from the page's own address, as `/fhir/` | `engine/shared/src/wasmJsMain/kotlin/dev/ohs/fhir/codelab/Main.kt` | `http://localhost:8080/fhir/` in a learner's browser is their own computer, not the lab |
| A failed sync prints its exception, as a line that starts with `Sync failed` | `engine/shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/ForegroundSyncLauncher.kt` | Without it the app shows only `Sync Failed` with no reason |

### The FHIR server

This part is for the engine lab only.

| Fact | Detail |
|---|---|
| Image | `hapiproject/hapi:v8.12.0-2`, the version the codelab's own `engine/docker-compose.yml` uses |
| Address | `/fhir/` on the lab address. The app and the server share one address, so the browser needs no cross site rules. |
| Access | Open, with no password. Anyone who reaches the lab address can read and write to it while the lab runs. It holds three made up patients, plus whatever learners register, and must never hold real data. |
| Links | HAPI builds the links inside a Bundle from the forwarded headers nginx sends, so they carry the lab address. `LAB_FHIR_HTTPS` tells it the scheme. |
| Memory | The heap is limited to 1 GB. |
| Data | Kept in memory, with no volume. See below. |
| Search cache | Off, as in the codelab's own compose file. With the default the server reuses a search answer for a minute, so a sync straight after the test data loads could miss it. |
| Expunge and multiple delete | Both on, so `reset-server` can empty the database. The server refuses that request unless both are. |

The server starts empty every time its container starts, which includes every restart of the machine. That is why the seeder keeps running. It checks every 20 seconds and loads every file in `engine/data/` whenever the first test patient or the PlanDefinition is missing. A learner who comes back after a stop therefore finds the three patients in their first state, while their browser may still hold changed copies. The manual's Troubleshooting table tells them to click **Clear app data** and then **Sync**.

The test data is `engine/data/patients.json` and `engine/data/registration-plan.json`, the same files the Android Studio route loads. The lab mounts that folder into the seed container and into the workspace, where `reset-server` reads it.

### The database in the browser

This part is for the engine lab only. The app keeps its data in SQLite inside the learner's browser, in the storage the browser calls OPFS.

| Consequence | What the lab does |
|---|---|
| The browser only allows it on a page that is isolated from other sites | nginx sends `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers on `/app/`, `/preview/` and the waiting page |
| Nothing on the machine can reach or reset it | The App preview tab has a **Clear app data** button, which unloads the app, deletes the stored files and reloads |
| Private windows may refuse the storage | The manual asks for an ordinary browser window |

## Where the lab runs

The lab is the same on every host. `lab-init.sh` decides the address, the certificate and the password, and starts the containers with Docker Compose.

| Host | Cost | How it starts | Address | Editor password |
|---|---|---|---|---|
| GitHub Codespaces | Free within the monthly allowance of a personal GitHub account, then paid by that account | Open a codespace with the codelab's dev container | The codespace's forwarded address for port 80 | None |
| Docker on your own computer | Free | `./lab-init.sh --local` | `http://localhost` | None |
| Heropa | Paid by the course organiser | `./lab-init.sh` on the VM | `https://<a-b-c-d>.sslip.io` | Ten random characters |

### GitHub Codespaces

`.devcontainer/data-capture/devcontainer.json` and `.devcontainer/engine/devcontainer.json` start the lab in a codespace. A learner picks one of them when they create a codespace on this repository.

- The container is Ubuntu 24.04 with Docker inside it, through the `docker-in-docker` feature.
- It asks for a machine with 4 cores and 16 GB of memory. A Wasm build needs about 6 GB.
- `postStartCommand` runs `cd lab/<codelab> && ./lab-init.sh --codespaces` every time the codespace starts.
- Port 80 is forwarded and opens the start page in a new browser tab.

`--codespaces` works only inside a codespace. It sets `LAB_HOST=localhost`, `LAB_CERT=none`, `IDE_AUTH=none` and `LAB_QR=off`. nginx serves plain HTTP inside the codespace, and GitHub serves it over HTTPS at `https://$CODESPACE_NAME-80.$GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN`, which becomes `LAB_URL`. The editor asks for no password because a forwarded port is private to the owner of the codespace. Leave the port private. A public port gives anyone with the address the editor and its terminal.

nginx reads the address the browser used from the `X-Forwarded-Proto` and `X-Forwarded-Host` headers when they are there, through the `$lab_proto` and `$lab_host` maps in `nginx/lab-http.conf.template`. Without them it uses the request's own.

The Codespaces route has not yet been tested end to end. Walk a whole codelab in a codespace before you send learners there.

### Docker on your own computer

Any machine with Docker, `curl` and `openssl` can run the lab. From a clone of this repository:

```bash
cd lab/data-capture    # or lab/engine
./lab-init.sh --local
```

Then open `http://localhost`. `--local` sets `LAB_HOST=localhost`, `LAB_CERT=none`, `IDE_AUTH=none`, `LAB_QR=off` and `LAB_BIND=127.0.0.1`. The lab has no password, so it answers on this machine only, not to others on the same network. Browsers treat `http://localhost` as a secure page, so the editor and the browser database work in full without a certificate.

If port 80 is taken, pick another, as in `LAB_HTTP_PORT=8080 ./lab-init.sh --local`, and open `http://localhost:8080`. The FHIR server is not published on the machine, so it never clashes with a port.

`LAB_CERT=self-signed` gives reduced mode, not the full editor. The editor's web views, including the Guide, need a service worker, and browsers refuse to register one on a certificate they do not trust, even after you accept the warning.

### Heropa

On a Heropa VM the administrator clones this repository, runs `heropa/provision-heropa.sh <codelab>` once, and saves the VM as a template. A learner runs `lab/<codelab>/lab-init.sh` with no option. The lab then gets a Let's Encrypt certificate for a name made from the VM's public IP, and the editor asks for a password. [`../heropa/README.md`](../heropa/README.md) has the whole procedure, the certificate fallbacks and reduced mode.

## Files

| Path | Purpose |
|---|---|
| `lab/<codelab>/lab-init.sh` | Works out the lab address, gets the certificate, creates the editor password and starts the lab |
| `lab/<codelab>/.env.example` | Every setting with its options and default. `lab-init.sh` copies it to `.env` on the first run. |
| `lab/<codelab>/docker-compose.yml` | The containers and the volume that holds the learner's work |
| `lab/<codelab>/workspace/Dockerfile` | The workspace image |
| `lab/<codelab>/workspace/bin/` | The build watcher, the build hints, the `build`, `build-log` and `fix-imports` helpers, `reset-server` for the engine, and the container entry point |
| `lab/<codelab>/workspace/ide/` | Editor settings, the shell settings for the Terminal and the small extension that lays out the code, build log and manual |
| `lab/<codelab>/nginx/` | The HTTPS and plain HTTP fronts, the path routes and the static pages, which are the start page, the app preview, the build log, the output and the waiting page |
| `<codelab>/README.md` | The manual. The lab mounts it into the workspace as the Guide. |
| `<codelab>/images/` | The pictures the manual shows, mounted next to it |
| `<codelab>/solutions/step-N/` | The files a step changes, as they stand at the end of step N, in the same layout as the project |
| `engine/data/` | The FHIR server's test data |
| `tools/step` | The `step N` and `step reset` command, for every codelab |
| `tools/check-solutions` | Compiles the starter and every step of a codelab |
| `.devcontainer/<codelab>/devcontainer.json` | Starts the lab in GitHub Codespaces |
| `.github/workflows/lab-images.yml` | Builds and publishes the workspace images |
| `heropa/` | The Heropa provisioning script and the manual converter |

A lab also makes four things at run time in `lab/<codelab>/`. They are `.env` with the settings and password of this machine, `certs/` with the certificate and the certbot logs, `letsencrypt/` with the state of certbot, and `nginx/html/qr/` with the QR picture. Do not commit them.

## The editor

VS Code has no setting that opens files or pages when it starts, so a small extension in `workspace/ide/codelab-guide/` builds the layout. It is packaged into the image at build time and needs no marketplace.

| Area | How it is made |
|---|---|
| Guide | The Markdown preview that ships with the editor, opened on the codelab's `README.md`. The extension adds a Copy button to each code block except sample output, an Insert button to the blocks the manual marks, and shows one step at a time. |
| Build log | A web view that frames `/buildlog/` |
| Output | A web view that frames `/output/` |
| Terminal | An ordinary terminal, placed in a tab next to the output |

The Guide treats each second level heading of the manual as one step. A bar at the top has **Back**, **Next**, a list of the steps and a **Show all** switch, and the same two buttons sit under the text. The step on screen is remembered in the learner's browser. `preview/steps.js` in the extension does this by hiding the other steps, so the manual needs no markup for it. A new second level heading becomes a new step on its own. Searching the Guide finds text in the step on screen only, unless **Show all** is on.

The status bar has seven buttons. **Open app preview** opens `/preview/` in a new browser tab. **Save all** saves every open file, which starts a build when something changed. **Build now** saves every open file and starts a build. **Guide**, **Build log** and **Output** reopen an area that was closed. **Fix imports** runs the `fix-imports` helper. The layout comes back after a page reload.

The app runs in one browser tab and the Output tab sits in another, so the output has to travel between them. No server is involved. The preview page listens to the app's console and saves each printed line in the browser's local storage for the lab address. The `/output/` page reads that storage and asks the editor to bring the Output tab to the front when something new arrives. This works because both pages come from the same address, and it means the two tabs must be open in the same browser. The engine preview page drops the line the database worker prints for every query, which would bury everything else.

The preview page knows when to reload because the build watcher writes its state to `/app-status.json`. The page polls it every second and a half. It can show what the app prints because it frames the app from the same address, which lets it listen to the app's console.

The app, the FHIR server, the build log and the status file are served without a password. Only the editor asks for one, and only on Heropa by default. The build log holds compiler output and nothing secret.

To change the default sizes of the areas, edit `LAYOUT` near the top of `extension/extension.js` and rebuild the image.

### The stand-ins

The editor colours Kotlin but has no code completion, no import prompts and no error underlining. These make up for them.

| Stand-in | Codelab | What it does |
|---|---|---|
| Build hints | Both | After a failed build, the Build log prints a **What to do** list that names the missing or wrong import in plain words. `workspace/bin/codelab-hints` holds the rules. |
| `build` | Both | Starts a build without a save. The build watcher runs it, so it shows in the build log like any other. The **Build now** button saves every open file and then runs it. |
| Still to do | Engine | After a good build, the Build log lists every numbered codelab comment and every `TODO()` still in the seven files. A `TODO()` left in `AppFhirSyncTask.kt` builds without error and fails only when the learner clicks **Sync**. The Output tab then shows `NotImplementedError`, and the preview page adds a line saying which step to finish. |
| `fix-imports` | Both | Adds the imports the code needs and repairs the common wrong ones, which are `Questionnaire` for Data Capture and `String` and `Questionnaire` for the engine. The **Fix imports** button runs it. It copies the files to `~/backups` first. |
| `step N` | Both | Replaces the files the steps change with the code at the end of step N, from 3 to 7 for Data Capture and from 4 to 11 for the engine |
| `step reset` | Both | Puts those files back to the starter |
| `reset-server` | Engine | Empties the FHIR server and loads the test data again |

`step` is `tools/step` from the root of this repository, copied into the image. It reads `solutions/step-N/` in the codelab folder, which has the same layout as the project, and copies those files over the code. `step reset` takes every file that any step changes back to the starter with git, so the image puts the codelab in a git repository of its own. Both copy the files they replace to `.step-backups/` in the codelab folder first.

The most common mistakes are importing `dev.ohs.fhir.model.r4.Questionnaire` in step 4 of Data Capture, where the form and the FHIR model class share that name, and importing `dev.ohs.fhir.model.r4.String` in step 6 of the engine without `as FhirString`. Android Studio would have offered the choice. The hints and `fix-imports` cover both.

### The Insert button

A code block in the Guide gets an **Insert** button when the manual has a marker on the line above it. The button puts the block into the learner's file, so copy and paste becomes optional. The marker is an HTML comment, which the Guide and GitHub do not show.

```markdown
<!-- codelab-insert file="shared/build.gradle.kts" after="// 3 Add the dependency for Kotlin FHIR Data Capture" -->
```

| Part | Meaning |
|---|---|
| `file` | The file the code goes into, counted from the codelab folder, such as `data-capture/` |
| `after` | The code goes on a new line under the line with this text |
| `replace` | The code takes the place of the line with this text |
| `then` | Used with `replace`. The next line is removed too when it starts with this text. |
| `through` | Used with `replace`. Every line down to the one with this text is removed too. |

The marker needs `file` and one of `after` and `replace`, and it must be the line just before the code fence. It may be indented, for a block inside a list. A line of the file matches when its text is the same once the spaces around it are dropped. The new code takes the indent of that line. The file is left unsaved, and the learner saves it to start the build.

The button looks for text and never for a line number, so it still works when the learner's file has moved by a few lines. When the text is gone it says so and points to **Copy**. When the block is in the file already it selects it and changes nothing.

The Markdown preview gives a page inside it no way to call an extension, so the button works in a roundabout way. The extension writes one small signal file for each marked block under `~/.codelab/insert/`, and the button is a link to that file. The preview opens the link, the extension sees the new tab, closes it at once and makes the edit. The code is in `extension/insert.js`.

`heropa/manual-to-html.py` drops the markers, so they never reach a Heropa page. In reduced mode the Guide is plain text and has no buttons.

## The workspace image

The image is built from the root of this repository, because it needs the codelab folder, `tools/step` and its own `lab/` folder.

```bash
docker build -f lab/data-capture/workspace/Dockerfile .
```

The build does these things in order.

1. Installs code-server and `libatomic1` on a JDK 21 image. It picks the code-server package for the machine it builds on, amd64 or arm64.
2. Copies the codelab folder to `/home/learner/codelabs/<codelab>`, adds `kotlin.incremental.wasm=true` to its `gradle.properties`, and commits it all to a new git repository. That commit is the starter `step reset` returns to.
3. Builds the last step and then the starter, so the Gradle cache holds everything the codelab pulls in and the App preview shows the starter as soon as the lab starts. The build stops if this leaves the checkout changed.
4. Installs the Kotlin colouring extension and the guide extension, and copies in the helpers from `workspace/bin/`.

The manual is not in the image. `docker-compose.yml` mounts `<codelab>/README.md` and `<codelab>/images/` read only. After editing the manual, run `docker compose restart workspace` in `lab/<codelab>/` and reload the Editor tab.

`.github/workflows/lab-images.yml` builds both images. A pull request that touches a codelab, `lab/`, `tools/step` or `.dockerignore` builds them for amd64 to check they still build, and publishes nothing. A push to `main` builds them for amd64 and arm64 and publishes `ghcr.io/ohs-foundation/codelabs-<codelab>-workspace` with the tags `latest` and the first 12 characters of the commit.

`docker-compose.yml` names that image with `pull_policy: missing`. Docker pulls it the first time, and builds it from this repository when it cannot pull it, which takes ten to fifteen minutes. It does not pull a newer `latest` on its own. To move a machine to a newer image, run `docker pull ghcr.io/ohs-foundation/codelabs-<codelab>-workspace:latest` and then `./lab-init.sh`. To test a change that is not on `main` yet, build it under the same name.

```bash
docker build -t ghcr.io/ohs-foundation/codelabs-engine-workspace:latest -f lab/engine/workspace/Dockerfile .
```

A new image does not change a learner's code. Docker fills the volume from the image only the first time the volume is used, so a lab that already ran keeps its old checkout until `./lab-init.sh --reset`. The guide extension and, for Data Capture, the editor settings are brought up to date by the entry point on every start.

## Settings

Every setting of a lab lives in `lab/<codelab>/.env`, next to `lab-init.sh`. The script copies `.env.example` to `.env` on its first run, and the comments in that file describe each setting and its options, so `.env` documents itself.

- To change a setting on one lab, edit `.env` and run `./lab-init.sh` again.
- To change a default for every lab started from a Heropa template, edit `.env.example` before saving the template, because `--clean` removes `.env`.
- To change a setting for one run only, put it in front of the command, as in `LAB_CERT=self-signed ./lab-init.sh`. The script writes `IDE_AUTH`, `IDE_PASSWORD`, `LAB_CERT` and the two ports back to `.env`, so those stay for later runs. Any other setting given this way lasts for that run only.

`--local` and `--codespaces` work the same way. They set their values only where the environment has none, and `LAB_HOST`, `LAB_CERT` and `IDE_AUTH` then stay in `.env`, so a later plain `./lab-init.sh` on the same machine starts the same lab. In a codespace the forwarded address is worked out again on every run, so keep using `--codespaces` there. The dev container does.

Every value goes inside double quotes.

The addresses in this document and in the manuals, such as `203-0-113-10.sslip.io` and `203.0.113.10`, are placeholders from an address range reserved for examples. The password `4827` is a placeholder too.

### Settings you may change

| Setting | Options | Default | What it does |
|---|---|---|---|
| `IDE_AUTH` | `password` or `none` | `password` | Whether the editor asks for a password |
| `IDE_PASSWORD` | Empty, or a password of your own | Empty | The code the editor asks for. Empty means the script makes one of ten random characters and writes it here. |
| `LAB_CERT` | `letsencrypt`, `self-signed` or `none` | `letsencrypt` | How the lab gets its certificate |
| `LAB_HOST` | Empty, `localhost` or another name | Empty | The name the lab answers on. Empty means a name made from the public IP. |
| `LAB_BIND` | Empty, `0.0.0.0` or `127.0.0.1` | Empty | The address nginx publishes its ports on. Empty means `127.0.0.1` when `IDE_AUTH` is `none`, so a lab without an editor password is reachable from that machine only, and `0.0.0.0` otherwise. The script works this out on every run and writes it to `.env` as `LAB_BIND_EFFECTIVE`. |
| `PUBLIC_IP` | Empty, or an IPv4 address | Empty | The public IP of the machine. Empty means it is read from the AWS metadata service on every run. |
| `LAB_HTTP_PORT` | A port number | `80` | The HTTP port nginx publishes |
| `LAB_HTTPS_PORT` | A port number | `443` | The HTTPS port nginx publishes |
| `CERTBOT_EMAIL` | Empty, or an email address | Empty | An address for the Let's Encrypt account |
| `LAB_ACME_SERVER` | Empty, or a directory URL | Empty | The service asked for certificates. Empty means the real Let's Encrypt. |
| `LAB_QR` | `on` or `off` | `on` | Whether the summary prints a QR code for the App preview |

### The options of IDE_AUTH

| Value | What the editor does | When to use it |
|---|---|---|
| `password` | Asks for the code in `IDE_PASSWORD` | On Heropa, and whenever you are unsure |
| `none` | Opens with no password | On your own machine, in a codespace with a private port, or on Heropa where the inbound rules let in one trusted network and nothing else |

With `none` the summary shows `none needed` instead of the password. The code stays in `.env`, so setting `IDE_AUTH` back to `password` brings the same one back.

Leave it on `password` on any public address. The editor includes a terminal, so without a password anyone who reaches the address has a shell on the machine. The address is not a secret. It is made from the public IP, which scanners probe all day, and every Let's Encrypt certificate is listed in public logs under the lab's exact name within minutes. `./lab-init.sh` prints a warning whenever `none` is used with a `LAB_HOST` other than `localhost`.

### The options of IDE_PASSWORD

| Value | Result |
|---|---|
| Empty | The script makes ten random hexadecimal characters on its first run, and keeps them for the life of the machine |
| A value of your own | Used as given. It may be any length. It must not hold a quote, a dollar sign, a backtick or a backslash. |

The editor includes a terminal, so the password guards a shell on a public address. Ten random characters cannot be guessed in the life of a lab. Learners type it once, and the browser can remember it. To change the password of a running lab, edit the value and run `./lab-init.sh`.

### The options of LAB_CERT

| Value | Certificate | Mode | When to use it |
|---|---|---|---|
| `letsencrypt` | From Let's Encrypt, trusted by browsers. Falls back to a self-signed one when it cannot get one. | Full, or reduced after a fallback | On Heropa |
| `self-signed` | Made by the lab, not trusted by browsers | Reduced | To see what a learner gets after a fallback |
| `none` | None. The lab serves plain HTTP. | Full | Only with `LAB_HOST` set to `localhost`, which `--local` and `--codespaces` do |

[`../heropa/README.md`](../heropa/README.md) explains the tries, the fallback and reduced mode under **Certificates and reduced mode**.

### The options of LAB_HOST and PUBLIC_IP

| `LAB_HOST` | `PUBLIC_IP` | Lab address |
|---|---|---|
| Empty | Empty | Made from the IP that the metadata service reports, as in `https://203-0-113-10.sslip.io`. This is the Heropa case. |
| Empty | An IP | Made from that IP, for a machine with no metadata service |
| `localhost` | Ignored | `http://localhost`, with `LAB_CERT` set to `none`. In a codespace the address is the forwarded one instead. |
| Another name | Ignored | That name, which must already point at the machine |

### The QR code and the options of LAB_QR

`./lab-init.sh` and `./lab-init.sh --info` print one QR code under the addresses, under the line `Scan the QR code to preview the app on your phone`. The start page shows the same code. A learner scans it with a phone or tablet to open the App preview there without typing the address. The Editor has no code, because the codelab needs a keyboard and a wide screen.

| Value | What the summary shows | When to use it |
|---|---|---|
| `on` | The addresses, then the code | On Heropa, unless the terminal cannot draw it |
| `off` | The addresses alone | When the terminal shows the code as broken characters. `--local` and `--codespaces` set it. |

- The code needs the `qrencode` package, which `provision-heropa.sh` installs. Without it the lab works and shows no code.
- The code in the terminal is drawn with block characters. It appears only when the output goes to a terminal, so a log file stays clean.
- The code on the start page is a picture, so `LAB_QR` does not affect it. The script draws it again on every run that starts the lab, in `nginx/html/qr/`.
- A lab on `localhost` gets no code, because a phone cannot reach that address.

### Values the script writes

Do not edit these, because the next run replaces them.

| Setting | Values | What it holds |
|---|---|---|
| `LAB_URL` | An address | The address the Editor and App preview addresses are built on. It changes when the public IP changes. |
| `LAB_MODE` | `full` or `reduced` | Whether browsers trust the certificate in use |
| `LAB_NGINX_CONF` | `lab-https` or `lab-http` | Which nginx front is in use. `lab-http` goes with `LAB_CERT` set to `none`. |
| `LAB_FHIR_HTTPS` | `true` or `false` | Engine only. The scheme the FHIR server writes into the links it returns. `false` goes with an `http://` lab address. |

## Resetting the lab

From the lightest to the heaviest. None of them rebuilds an image.

| Command or button | Codelab | Where | What it resets | What it keeps |
|---|---|---|---|---|
| `step reset` | Both | Editor terminal | The files the steps change, back to the starter | Every other file, and a copy of the replaced files in `.step-backups/` |
| `reset-server` | Engine | Editor terminal | The whole FHIR server. It is emptied and the test data is loaded again, so registered patients and their tasks are gone. | Nothing on the server |
| **Clear app data** | Engine | Top of the App preview tab | The app's own database in that browser | The code and the server |
| `./lab-init.sh --reset` | Both | Machine terminal | The whole learner volume and, for the engine, the FHIR server. The lab then starts again from the image. | `.env` with the password, the certificate and the images |
| `./lab-init.sh --clean` | Both | Machine terminal | Everything `--reset` does, plus `.env`, the password and the certificate. The lab stays stopped. | The images and the `letsencrypt` folder |

The engine lab keeps its state in three places, which are the code, the FHIR server and the browser. To get a lab that looks as if nobody has used it, without restarting anything, reset all three.

```bash
step reset
reset-server    # engine only
```

Then, for the engine, click **Clear app data** in the App preview tab. The app rebuilds to the starter on its own.

Use `./lab-init.sh --reset` when a learner changed files `step reset` does not cover, or to pick up a new image. No command on the machine can reach a browser, so click **Clear app data** after it as well.

Use `./lab-init.sh --clean` only before saving a Heropa VM as a template. `./lab-init.sh --info` resets nothing. It prints the addresses and the password again.

## Changing the codelab or the library version

The lab no longer pins a commit of another repository. The image copies the codelab from this repository, so a change to the codelab is a change to the lab.

1. Change the codelab: its code, its `README.md` and, when a step's code changes, the files in `solutions/step-N/`. A library version change goes in the codelab's Gradle files, and usually in every step that touches those files.
2. Keep the numbered import comments in the starter and the `codelab-insert` markers in the manual pointing at text that is still in the files.
3. Check the names and imports in `workspace/bin/fix-imports` and `workspace/bin/codelab-hints`, and the file lists in `extension/extension.js`.
4. For the engine, keep `engine/data/` and the HAPI image version in `lab/engine/docker-compose.yml` and `heropa/provision-heropa.sh` in line with `engine/docker-compose.yml`.
5. Run `tools/check-solutions <codelab>` with a clean working tree. It compiles the starter and every step. The `Codelabs` workflow runs it on every pull request, and the `Lab images` workflow checks the image still builds.
6. Walk the manual in the lab before merging. Build the image under the published name as shown above, then run `./lab-init.sh --local`.
7. Once the change is on `main`, CI publishes the new image. Machines pick it up as described under **The workspace image**. On Heropa, prepare and save the template again.

## Incremental Wasm builds

The image adds `kotlin.incremental.wasm=true` to the codelab's `gradle.properties`. It is not in the codelab itself. A build after a small edit then rebuilds only what the edit changed, which on a test machine with 16 cores took the engine from about 38 seconds to about 13. Kotlin marks the setting as experimental.

If a build ever leaves a stale app in the App preview tab, remove that line from `workspace/Dockerfile` and build the image again. The Data Capture entry point, `workspace/bin/workspace-entrypoint`, also adds the line to a volume that lacks it, so remove those lines there too. A lab that already ran keeps the line in its volume, so run `./lab-init.sh --reset` there.

## Troubleshooting

| Symptom | Fix |
|---|---|
| The Guide shows `Could not register service worker` | The page is on a certificate the browser does not trust, and the editor did not start in reduced mode. Run `./lab-init.sh` again so the mode and the certificate agree. On your own machine use `--local`. |
| The lab starts in `REDUCED MODE` | See **Certificates and reduced mode** in [`../heropa/README.md`](../heropa/README.md). |
| The App preview tab stays on the waiting page | Read the build with `docker exec sdc-workspace build-log` or `docker exec engine-workspace build-log`. |
| The first start takes ten minutes or more | The workspace image could not be pulled and is being built. Check that the machine can reach `ghcr.io`. |
| `/fhir/Patient` says the FHIR server is still starting | It takes two to three minutes. If it lasts longer, read `docker compose logs hapi`. |
| `/fhir/Patient` shows a `total` of 0 | Read `docker compose logs seed`. To load the patients by hand, run `docker exec engine-workspace reset-server`. |
| The engine app loads but never shows its first screen | The isolation headers are missing. Check them with `curl -sI <lab address>/app/`. |
| A build stops with `returns 127` | `libatomic1` is missing from the image. The Dockerfile installs it, so the image was changed. |
| On a laptop, `./lab-init.sh` stops with `Could not read a public IPv4 address` or `LAB_CERT=none only works with LAB_HOST=localhost` | It was run without `--local`. Run `./lab-init.sh --local`. |
| `--codespaces only works inside a GitHub codespace` | The script did not find `CODESPACE_NAME` and `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN`. Use `--local` outside a codespace. |
| The editor asks for a password nobody has | Run `./lab-init.sh --info`. It prints the addresses and the password without restarting anything. |
| A learner broke their code beyond repair | In the editor terminal run `step reset`, or on the machine run `./lab-init.sh --reset`. |
| Builds are killed or the machine swaps | The machine has less than 16 GB. Use a larger one. |
