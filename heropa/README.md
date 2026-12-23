# Running a codelab on Heropa

Heropa gives each learner a VM of their own. This guide sets up a Heropa course that runs one codelab of this repository, Data Capture or Engine, as a browser lab on a headless VM. Learners need only a browser. They do not install Android Studio, an emulator, a JDK, Docker or anything else.

The lab was first built by Simon Njoroge in [qiarie/heropa-data-capture-codelab](https://github.com/qiarie/heropa-data-capture-codelab) and [qiarie/heropa-fhir-engine-codelab](https://github.com/qiarie/heropa-fhir-engine-codelab).

This guide is for the Heropa administrator who builds and maintains the course. How the lab itself works, its settings and how to reset it are in [`../lab/README.md`](../lab/README.md). Heropa is a paid platform. The same lab runs free in GitHub Codespaces or with Docker on a learner's own computer, as that guide describes.

In this guide `<codelab>` is `data-capture` or `engine`. Each Heropa template serves one codelab.

| Path | Purpose |
|---|---|
| `heropa/provision-heropa.sh` | Installs Docker on the VM and gets the images for one codelab |
| `heropa/manual-to-html.py` | Turns a codelab's `README.md` into HTML for the Heropa course editor |
| `heropa/html/<codelab>/` | The output of that script. Do not edit it by hand. |
| `lab/<codelab>/lab-init.sh` | Starts the lab on the VM. The administrator runs it once, and each learner runs it at the start. |

## Step 1 · Get a VM image

Ask the Heropa team for an Ubuntu 24.04 LTS server image in your region, or import your own. Use these settings.

| Setting | Value |
|---|---|
| OS type | Linux |
| Connection type | The terminal connection Heropa offers for Linux servers |
| Instance type | 4 vCPU and 16 GB memory on amd64, for example `m5.xlarge` |
| Storage | 30 GB |

`provision-heropa.sh` stops on any architecture other than amd64, and warns when the VM has less than about 14 GB. A Data Capture build peaked near 6 GB in a test container limited to 4 CPUs and 8 GB, before the editor was added. In a local test the engine workspace used about 5.6 GB after building every step, and the FHIR server about 1.3 GB. 16 GB leaves room for these and the browser sessions the editor serves. 8 GB has not been tested with the full lab.

## Step 2 · Create the template

1. In the Heropa portal open **Templates** and click **Add**.
2. Give it a title such as `Data Capture codelab` or `FHIR Engine codelab`, pick the same region as the image and click **Create**.
3. On the **Details** tab click **Add VM** and add the image from Step 1.
4. Open the VM's row action menu and choose **Edit network**.
   1. Tick **Allocate a permanent public IP address**. The lab address is made from this IP. With the box ticked the VM keeps its IP across a stop, so a learner's addresses keep working. Without it every start gives a new IP and new addresses. The section **When a learner comes back** below explains both cases.
   2. Add inbound rules for TCP 80 and TCP 443 from `0.0.0.0/0`. Let's Encrypt checks over port 80 from addresses it does not publish, so that rule cannot be narrowed.

   Leave outbound traffic allowed. Provisioning needs it for the images, and anything a learner adds beyond the codelab is downloaded.

Learners open the lab in tabs of their own browser, not in Heropa interface tabs. A Heropa Website tab takes one fixed URL, and each learner's address is different.

## Step 3 · Prepare the VM

Launch an environment from the template and open the VM's terminal.

1. Put this repository on the VM and run the provisioning script for the codelab.

   ```bash
   git clone https://github.com/ohs-foundation/codelabs.git ~/codelabs
   cd ~/codelabs
   sudo heropa/provision-heropa.sh data-capture    # or engine
   ```

   It upgrades the system packages, installs Docker, `git`, `openssl` and `qrencode`, and adds your account to the `docker` group. It pulls nginx and certbot, and for the engine also HAPI FHIR and curl. Then it pulls the workspace image that CI publishes from `main`. When it cannot pull it, it builds it on the VM, which downloads every dependency and compiles the app twice, so allow ten to fifteen minutes. A second run is safe.

   | Setting | What it does |
   |---|---|
   | `BUILD_WORKSPACE=1` | Builds the workspace image on the VM even when it could be pulled, for example to test a change that is not on `main` yet. Check out that branch first. |
   | `LEARNER_USER` | The account added to the `docker` group. The default is the account that ran `sudo`. |
   | `SKIP_UPGRADE=1` | Skips `apt-get upgrade` |
   | `SKIP_BUILD=1` | Installs Docker only and leaves the images alone |

   Put a setting after `sudo`, as in `sudo BUILD_WORKSPACE=1 heropa/provision-heropa.sh engine`.

2. Pick up the new group, then start the lab once.

   ```bash
   newgrp docker
   cd ~/codelabs/lab/data-capture    # or lab/engine
   ./lab-init.sh
   ```

   Logging out and back in also picks up the group. `./lab-init.sh` prints the Editor address, the editor password and the App preview address, and for the engine the FHIR server address. The password is ten random letters and digits, made once for each VM.

3. Open the Editor and App preview addresses in your own browser and walk the manual from start to finish.

4. Remove everything that belongs to this one VM, keeping the images.

   ```bash
   ./lab-init.sh --clean
   docker image ls
   ```

   `--clean` stops the lab, deletes the volume with your test edits, and the FHIR server with its data for the engine, and removes `.env` and the certificate. Without it every learner would share one editor password and start from your code. It keeps the `letsencrypt` folder, which is harmless in the template because each learner's VM has a different address and asks for its own certificate. Do not run `./lab-init.sh` again after it, or the template carries a password and a volume.

5. If the provisioning summary said a reboot is pending, reboot now. Then save the environment as a new template and use that saved template in the course.

Learners start the lab with `cd ~/codelabs/lab/<codelab> && ./lab-init.sh` in the VM terminal. The manual tells them how.

To update a template after a change on `main`, launch it, run `git pull` in `~/codelabs`, run `sudo heropa/provision-heropa.sh <codelab>` again, then repeat items 2 to 5. The provisioning script pulls the newer workspace image.

### What the learner's first run costs

`./lab-init.sh` on a fresh VM takes about a minute for Data Capture and two to three minutes for the engine. Most of it is the certificate request, Docker copying the checkout and the Gradle cache into the learner's volume, and for the engine the FHIR server starting. The App preview tab then shows the starter app as soon as the first build finishes, which is quick because the image already built it.

## Step 4 · Create the policy

| Setting | Value |
|---|---|
| Access period | 3 hours |
| Limit Active time | On, 2 hours |
| Idle action | Stop the VMs after 30 minutes idle |

A stopped VM keeps its disk, so the learner's code is still in the volume, and every container starts again with the VM. The engine's FHIR server needs two to three minutes after a restart, and it comes back with the three test patients in their first state.

### When a learner comes back

What a returning learner has to do depends on the **Allocate a permanent public IP address** box from Step 2.

| | Box ticked | Box not ticked |
|---|---|---|
| IP after a stop and start | The same | A new one |
| Editor and App preview addresses | Keep working | Stop working, since they are made from the IP |
| What the learner does | Starts the VM and reloads the tabs | Starts the VM, runs `./lab-init.sh` and opens the new addresses |
| Certificate requests | One, at the first start | One at every start |

Tick the box. It spares learners the extra step, and it keeps the lab away from the certificate limits described below.

`./lab-init.sh` handles both cases, and a learner can run it at any time. It reads the IP again on every run and compares the address with the one from the last run. Its closing summary is written for the learner to act on. It always gives the addresses and the password, and the lines under **Since the last run** say what changed.

```text
Since the last run
  Address    CHANGED. It was https://203-0-113-10.sslip.io
             Close the old Editor and App preview tabs. They no longer work.
             Open the two addresses above.
  Password   The same as before.
  Your code  Kept as you left it.
```

| Line | What it can say |
|---|---|
| Address | The same as before, or `CHANGED` with the old address and what to do |
| Password | Always the same. It is made once and kept in `.env`. With `IDE_AUTH=none` the line says no password is asked for. |
| Your code | Kept, or replaced with the starter after `--reset` |
| Server | Engine only. Shown only after `--reset`, which puts the FHIR server back to the three test patients. |
| Mode | Shown only when the lab moved from reduced mode back to full mode |

A first run has no last run to compare with, so it prints **First steps** instead. A run where nothing changed makes no certificate request and takes a few seconds. For the engine it can take up to three minutes right after a restart, because it waits for the FHIR server to answer. A run after an IP change takes about a minute, and it recreates the workspace container so the editor learns the new address. The code is in the volume and is not touched.

`./lab-init.sh --info` prints the addresses and the password again without starting or changing anything. It does not read the IP again, so after an IP change it still shows the old address.

### Certificates and reduced mode

Every new IP means a new certificate, so `./lab-init.sh` makes up to three tries and stops at the first that works.

| Try | Certificate | Lab address | Mode |
|---|---|---|---|
| 1 | Let's Encrypt, for the sslip.io name | `https://203-0-113-10.sslip.io` | Full |
| 2 | Let's Encrypt, for the bare IP | `https://203.0.113.10` | Full |
| 3 | Self-signed | `https://203-0-113-10.sslip.io` | Reduced |

Try 1 counts against a limit that every sslip.io name in the world shares. Let's Encrypt has raised it to 250,000, so a refusal is rare but possible. Try 2 is counted per IP, apart from that limit. Its certificates last six days, which is longer than a lab.

In reduced mode the browser shows a warning page once, and the editor has no Guide, Build log or Output pane. Browsers refuse the editor's web views on an untrusted certificate, even after the warning is accepted. The Build log and Output buttons open browser pages instead, the guide opens as plain text, and a notice in the editor says why. The summary says `REDUCED MODE` in its first line and ends with a part headed `Why reduced mode`, which names the cause and lists the pages to use. It tells the learner to read the guide in the Heropa course, which is one reason to publish the whole manual and not only `get-started.html`.

The script avoids needless requests.

- A certificate that still fits the current address and has two days left is kept, and nothing is asked.
- When Let's Encrypt refuses a request for being over a limit, the time it gives is saved in `certs/retry-after`. No request for that name or IP goes out before then. Delete the file to ask at once.
- A lab in reduced mode asks again on every later run outside that wait, and goes back to full mode automatically.
- The output of the last request is kept in `certs/certbot-name.log` and `certs/certbot-ip.log`.

A failed request does not leave the lab down. To see reduced mode without waiting for a failure, start a test lab with `LAB_CERT=self-signed`. To test the requests without touching the real limits, set `LAB_ACME_SERVER` to the Let's Encrypt staging directory, `https://acme-staging-v02.api.letsencrypt.org/directory`.

## Step 5 · Add the content

The manual is the codelab's own `README.md`, the same file the lab shows in the Guide and that Android Studio learners read on GitHub. There is no separate Heropa manual.

Heropa's course editor takes HTML and keeps inline styles only, so the manual is converted before it is pasted in. Run this from the root of the repository after every change to the manual.

```bash
python3 heropa/manual-to-html.py data-capture    # or engine
```

It needs the `python3-markdown-it` package. It writes these files to `heropa/html/<codelab>/`.

| File | What it holds |
|---|---|
| `course-manual.html` | The whole manual |
| `sections/NN-<title>.html` | One file for each second level heading. The first holds the title and the introduction above step 1. |
| `get-started.html` | Everything up to the end of **Get set up**, then a note that sends the learner to the Guide in the Editor for the remaining steps |

It drops the `codelab-insert` markers, so they never reach a Heropa page.

The manual maps onto Heropa content as one Section, with one Exercise for each file in `sections/`, in order. Publish `get-started.html` alone when the Heropa course should stop after the setup and leave the rest to the Guide.

Load it as Custom content by pasting the HTML of each exercise into the source view of the Heropa editor, not the visual view, so the editor keeps the markup as written. Or publish it through GitBook and add it as External content.

The pictures in the manual point at `images/` next to it. The Guide shows them, because the lab mounts that folder, but a Heropa page cannot reach them there. Upload the pictures the pasted sections use to Heropa and point their `img` tags at the uploaded copies.

## Step 6 · Create and publish the course

Create a course that ties together the template saved in Step 3, the policy from Step 4 and the content from Step 5, then publish it.

## Troubleshooting

[`../lab/README.md`](../lab/README.md) has the full table. These are the ones that belong to Heropa.

| Symptom | Fix |
|---|---|
| `provision-heropa.sh` stops with `Usage: sudo ... data-capture\|engine` | Name the codelab after the script. |
| `provision-heropa.sh` stops on the architecture | The image is not amd64. Use an amd64 instance type. |
| `./lab-init.sh` says it cannot talk to Docker | Run `newgrp docker`, or log out and back in. |
| `Could not read a public IPv4 address` | The VM has no public IP. Check **Edit network** in the template. |
| The lab starts in `REDUCED MODE` | Read the reason in the message. For port 80, check the inbound rules for TCP 80 and 443 and that the VM has a public IP. For a limit, wait until the time given. The details are in `certs/certbot-name.log` and `certs/certbot-ip.log`. Then run `./lab-init.sh` again. |
| The editor asks for a password nobody has | Run `./lab-init.sh --info`. It prints the addresses and the password without restarting anything. |
| Every learner has the same password or your test code | The template was saved without `./lab-init.sh --clean`. Launch it, run `--clean`, and save it again. |
| Builds are killed or the VM swaps | The VM has less than 16 GB. Use a larger instance type. |
