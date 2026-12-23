# Manage FHIR resources using the Kotlin FHIR Engine

## 1. Before you begin

### What you'll build

In this codelab, you're going to build a Kotlin Multiplatform app with the Kotlin FHIR Engine. Your
app will use the engine to download FHIR resources from a FHIR server, and upload any local changes
to the server. You'll then add a registration form with Kotlin FHIR Data Capture, and use the Kotlin
FHIR Workflow library to propose the first tasks for each new patient. The same code runs on
Android, iOS, Desktop (JVM) and Web (Wasm).

You can do this codelab in two ways:

*   **In Android Studio** on your own computer. You run the app on Android, and also on Desktop,
    Web or iOS if you like.
*   **In the browser.** A lab gives you a code editor in a browser tab, builds the Web (Wasm)
    version of the app every time you save, and has a FHIR server with the test data already in
    it. You install nothing. The lab runs free in GitHub Codespaces or on your own computer with
    Docker, or on Heropa if a course organiser gives you a lab there.

The code you write goes into `commonMain`, the code that all platforms share. So you write the
same code either way. At the end of the codelab, step 12 shows browser learners how to run their
code on Android in Android Studio.

### What you'll learn

*   How to run a local HAPI FHIR server with Docker
*   How to integrate the Kotlin FHIR Engine into your Kotlin Multiplatform application
*   How to use the Sync API to download and upload FHIR resources
*   How to use the Search API
*   How to use the Data Access APIs to create, read, update, and delete FHIR resources locally
*   How to show a registration form and extract a Patient from it with Kotlin FHIR Data Capture
*   How to apply a PlanDefinition to a patient with the Kotlin FHIR Workflow library

### What you'll need

In Android Studio:

*   Docker with Docker Compose ([get Docker](https://docs.docker.com/get-docker/)), for the FHIR
    server
*   A recent version of [Android Studio](https://developer.android.com/studio)
*   [Android Emulator](https://developer.android.com/studio/run/emulator) or a physical Android
    device running Android 8.0 (API 26) or later
*   JDK 21. This is enough to run the Desktop (JVM) and Web (Wasm) versions from a terminal.
*   Optional: a Mac with [Xcode](https://developer.apple.com/xcode/) 26 or later to run the iOS app

In the browser:

*   A recent Chrome, Edge, Firefox or Safari, in an ordinary window. The app keeps its data in the
    browser, which private or incognito windows may not allow.
*   A GitHub account for Codespaces, or Docker on your own computer, or a lab on Heropa from your
    course organiser

Either way:

*   Basic knowledge of Kotlin and [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)

This codelab is focused on the
[Kotlin FHIR Engine](https://github.com/ohs-foundation/kotlin-fhir-engine), with a short look at
[Kotlin FHIR Data Capture](https://github.com/ohs-foundation/kotlin-fhir-data-capture) and
[Kotlin FHIR Workflow](https://github.com/ohs-foundation/kotlin-fhir-workflow) at the end. Concepts
and code that are not about these libraries are glossed over and provided for you to copy and
paste. If you haven't built a Kotlin Multiplatform app before, you can start by
[creating your first Compose Multiplatform app](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-create-first-app.html).

## 2. Get set up

Follow the part for the way you chose, then read "Code for each step" at the end of this step.

### In Android Studio

#### Download the code

```shell
git clone https://github.com/ohs-foundation/codelabs.git
```

The starter project for this codelab is in the `engine` folder.

#### Start a local FHIR server with test data

[HAPI FHIR](https://hapifhir.io/hapi-fhir/) is a popular open source FHIR server. The app in this
codelab connects to a local HAPI FHIR server.

The `engine` folder includes a Docker Compose file that starts a HAPI FHIR server and loads three
test patients into it, together with the PlanDefinition you'll use in step 10. Go to the `engine`
folder and start the server:

```shell
cd codelabs/engine
docker compose up -d
```

The first run downloads the HAPI FHIR image, which can take a few minutes. After that, the server
starts in about half a minute. You can carry on while it starts.

To check that the test data is on the server, open `http://localhost:8080/fhir/Patient` in a
browser. You should see a FHIR Bundle as the search result, with a `total` count of 3.

![Test data on server](images/image5.png "Test data on server")

The test data is in the `data` folder. The patients are in `data/patients.json`. To reset the
server to them, for example to run the update step again, run `docker compose down` and then
`docker compose up -d`. The app keeps its own copy of the patients, so tap **Sync** in the app after
a reset, before you tap **Update** again. The server keeps its data in memory, so a restart of Docker
or of the server alone leaves it empty. Run `docker compose up -d` again to load the test data.
`docker compose restart` reloads the test data too, but anything you uploaded is lost. When you're
done with the codelab, stop the server with `docker compose down`.

#### Open the project

Open Android Studio, select **Open** and choose the `engine` folder in the `codelabs` folder you
cloned. To be sure that all dependencies are available, select **Sync Project with Gradle Files**
from the Android Studio toolbar.

#### Run the starter app

Connect your Android device to your computer over USB, or
[start the Android Studio emulator](https://developer.android.com/studio/run/emulator). Select the
`androidApp` run configuration and click **Run** in the Android Studio toolbar. You can also install
the app from the command line, in the `engine` folder:

```shell
./gradlew :androidApp:installDebug
```

If you run it without opening the project in Android Studio first, set the `ANDROID_HOME`
environment variable to your Android SDK folder.

Because the FHIR Engine is not initialized yet, the app shows a `Hello World!` screen. There isn't
much here yet, so step 4 gets right into creating the FHIR Engine.

<img src="images/image6.png" alt="Hello World app" width="400">

#### Run the app on other platforms

Because the app is built with Kotlin Multiplatform, you can run it on other platforms too, at any
step of the codelab. Run the Gradle commands in the `engine` folder:

| Platform      | Command or action                                                                    |
|:--------------|:-------------------------------------------------------------------------------------|
| Desktop (JVM) | `./gradlew :shared:run`                                                              |
| Web (Wasm)    | `./gradlew :shared:wasmJsBrowserDevelopmentRun`, which opens `http://localhost:8081` |
| iOS           | Open `iosApp/iosApp.xcodeproj` in Xcode, select a simulator, and click **Run**.      |

The web app calls the FHIR server at `/fhir/` on its own address, `http://localhost:8081/fhir/`.
The Web dev server forwards these calls to the HAPI FHIR server on `http://localhost:8080`.

The Web dev server doesn't rebuild when you change the code. To see a change, stop it with Ctrl+C
and run the command again. If another app already uses port 8081 on your computer, the browser may
show that app instead. Change the port in `shared/webpack.config.d/dev-server-port.js`.

On iOS, Xcode builds the `shared` framework with Gradle. To run on a real device, see
[`iosApp/README.md`](iosApp/README.md).

### In the browser with GitHub Codespaces

[Open the lab in GitHub Codespaces](https://codespaces.new/ohs-foundation/codelabs?devcontainer_path=.devcontainer/engine/devcontainer.json).
Sign in to GitHub if it asks you, and click **Create codespace**.

*   Codespaces is free within GitHub's monthly allowance for personal accounts. The lab uses a
    4-core machine, so it uses the allowance four times as fast as a 2-core one.
*   The first start pulls the lab and takes a few minutes.
*   When the lab is ready, its start page opens in a new tab. It has links to the **Editor**, the
    **App preview** and the FHIR server. If your browser blocks the new tab, allow it.

When you're done, stop the codespace, so that it doesn't use your allowance. On
[github.com/codespaces](https://github.com/codespaces), open the menu next to the codespace and
choose **Stop codespace**. Your code stays in the codespace until you delete it.

Then read "Using the browser lab" below.

### In the browser on your own computer

You need Docker, with about 8 GB of memory for it. In Docker Desktop, set this under
**Settings** > **Resources**.

```shell
git clone https://github.com/ohs-foundation/codelabs.git
cd codelabs/lab/engine
./lab-init.sh --local
```

The first run downloads and builds the lab, which takes a while. When it is ready, it prints the
addresses of the lab. Open `http://localhost` in your browser. The start page has links to the
**Editor**, the **App preview** and the FHIR server.

Then read "Using the browser lab" below.

### In the browser on Heropa

Heropa is a paid platform. Your course organiser gives you a lab there, on a
virtual machine (VM).

1. Open the terminal of your lab VM in Heropa.
2. Run `./lab-init.sh` in the lab folder. It takes two to three minutes, and then prints the
    addresses of the lab and the editor password.
3. Open the **Editor** address in your browser and enter the password.

If you lose the addresses or the password, run `./lab-init.sh --info` in the VM terminal. It
prints them again. If the tabs stop loading after the VM was stopped, run `./lab-init.sh` again. It
keeps your code, and tells you if the addresses changed.

Then read "Using the browser lab" below.

### Using the browser lab

The part of an address before `/ide/` or `/preview/` is your **lab address**, for example
`http://localhost` or the address of your codespace. The FHIR server is at your lab address
followed by `/fhir/`. Where this manual says `http://localhost:8080/fhir/Patient`, open
`<lab address>/fhir/Patient` instead.

The FHIR server already has the test data, so you run no Docker command. To reset it to the test
data, type `reset-server` in the Terminal.

You work in two browser tabs, the **Editor** and the **App preview**. Open both in the same
browser, because the app's output travels between them through that browser. In the bar at the
very bottom of the Editor, **Open app preview** opens the second tab.

The Editor has these areas:

| Area      | What it is for                                                                                                  |
|:----------|:----------------------------------------------------------------------------------------------------------------|
| Explorer  | The project files, on the left. The project is the `engine` folder.                                             |
| Code      | The file you are changing. The seven files you change are already open, in the order the steps use them.        |
| Build log | Under the code. Shows each build, whether it worked, and which steps are still to do.                            |
| Output    | The tab next to Build log. Shows what the app prints, such as each request to the FHIR server.                  |
| Terminal  | The tab next to Output. For commands such as `step`, `fix-imports` and `reset-server`.                          |
| Guide     | This manual, one step at a time, on the right. **Back** and **Next** move between steps.                        |

**How to run the app.** There is no Run button. Do this for every step:

1. Change a file in the Code area.
2. Save it with Ctrl+S, or Cmd+S on a Mac. Saving starts a build.
3. Watch the Build log. It prints `Building the app` and then, after up to a minute, `BUILD OK`.
4. Look at the App preview tab. It reloads by itself and shows the new version.

A change you have not saved is not built. A white dot on a file's tab marks unsaved changes. If the
Build log prints `BUILD FAILED`, read the errors above it and the **What to do** list under them,
fix the file and save again. The App preview keeps showing the last version that worked.

Some steps change more than one file. A build in between may fail because the other files are not
done yet. The build after your last save is the one that counts.

**Copy or Insert.** Each code block in the Guide has a **Copy** button. Many blocks also have an
**Insert** button, which puts the code into your file at the place the step names, and selects it.
**Insert** does not save the file, so press Ctrl+S afterwards. Ctrl+Z takes the code out again. If
**Insert** cannot find the place, it says so. Use **Copy** then. To find a numbered comment
yourself, press Ctrl+F, or Cmd+F on a Mac, and type its start, such as `// 5.3`.

**What this editor does not do for you.** The editor is simpler than Android Studio. It colours the
code, but it doesn't add imports, complete names, or underline mistakes. Mistakes show in the Build
log after you save. Each step gives the import lines it needs, under a numbered comment such as
`// 5.2 Imports for the sync task`. Copy them exactly.

The most common mistake is in step 6. Two different types are called `String`: Kotlin's own text
type, and the FHIR text type. The FHIR one must be imported with a second name:

```kotlin
import dev.ohs.fhir.model.r4.String as FhirString
```

If a file imports `dev.ohs.fhir.model.r4.String` without `as FhirString`, every `String` in the file
means the FHIR one, and the build fails with type mismatch errors. In the same way, step 8 needs
the form `dev.ohs.fhir.datacapture.Questionnaire`, and step 9 needs the FHIR resource
`dev.ohs.fhir.model.r4.Questionnaire`.

If you are stuck on imports, click **Fix imports** at the bottom of the Editor, or type
`fix-imports` in the Terminal. It adds the imports your code needs and repairs the `String` and
`Questionnaire` imports.

**Sync on the web.** On the web, a sync runs in the foreground, in the App preview tab. It runs only
while that tab is open.

The App preview has a **Clear app data** button, which empties the database the app keeps in your
browser. The appendix at the end of this manual lists all the lab's buttons and commands.

The pictures in this manual show the app on an Android phone. The web app has the same parts and
looks slightly different.

### Code for each step

The `solutions/step-N/` folder holds the code as it is at the end of step N, for each step from 4
to 11. Its files are laid out like the project, so you can compare a file with yours.

To put your code at the end of a step, run this from the `engine` folder, for example for step 5:

```shell
../tools/step 5
```

`../tools/step reset` puts the code back to the starter. Your previous files are copied to
`.step-backups/` first, so nothing you wrote is lost. In the browser lab, type `step 5` or
`step reset` in the Terminal. It saves your previous files the same way.

## 3. Look around the project

### Project structure

| Module       | Contents                                                                                                                                                    |
|:-------------|:------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `shared`     | Kotlin Multiplatform module. `commonMain` holds the engine setup, sync, view model and UI. The other source sets hold each platform's entry point and sync. |
| `androidApp` | Android application. `FhirApplication` initializes the engine and `MainActivity` shows `App()`.                                                             |
| `iosApp`     | Xcode project for iOS. It shows `App()` through `MainViewController()` in `shared/src/iosMain`.                                                            |

The platform entry points are already written for you. Everything you'll write in this codelab goes
into seven files in `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/`:

*   `FhirEngineSetup.kt`
*   `DownloadWorkManagerImpl.kt`
*   `AppFhirSyncTask.kt`
*   `PatientListViewModel.kt`
*   `PatientListScreen.kt`
*   `RegistrationScreen.kt`
*   `EngineWorkflowRepository.kt`

The same folder holds `App.kt`, `ForegroundSyncLauncher.kt` and `SyncLauncher.kt`. You don't change
those. The registration form is in `shared/src/commonMain/composeResources/files/questionnaire.json`.

Each place you'll change is marked with a numbered comment, such as
`// 4 Replace with code from the codelab to initialize the FHIR Engine.` The number tells you which
step of the codelab adds the code.

Each file that needs new imports also has a numbered comment under its import lines, such as
`// 4 Imports for the FHIR Engine`. Each step gives its import lines in a block that starts with
that comment. Replace the comment with the block, so the imports end up right under the comment.
In Android Studio, you can also let the IDE add the imports when it prompts you. The order of
import lines doesn't matter.

### The library dependencies

For your convenience, the Kotlin FHIR Engine, Data Capture and Workflow dependencies have already
been added to the `commonMain` source set of `shared/build.gradle.kts`:

```kotlin
kotlin {
  sourceSets {
    commonMain.dependencies {
      api("dev.ohs.fhir:fhir-engine:2.0.0-alpha05")
      api("dev.ohs.fhir:fhir-model-r4:1.0.0-rc03")
      implementation("dev.ohs.fhir:fhir-data-capture:2.0.0-alpha05")
      implementation("dev.ohs.fhir:fhir-workflow:2.0.0-alpha01")
      // ...
    }
  }
}
```

Because the dependencies are in `commonMain`, Gradle picks the right artifact for each target
platform.

The FHIR model is [Kotlin FHIR](https://github.com/ohs-foundation/kotlin-fhir), not HAPI. Kotlin
FHIR resources are immutable. To change a resource, make a copy with `copy(...)`.

## 4. Create the FHIR Engine instance

In this step, you'll initialize the FHIR Engine with the address of your local FHIR server.

Open `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/FhirEngineSetup.kt`.

### Add the imports

Replace the `// 4 Imports for the FHIR Engine` comment with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/FhirEngineSetup.kt" replace="// 4 Imports for the FHIR Engine" -->
```kotlin
// 4 Imports for the FHIR Engine
import dev.ohs.fhir.engine.DatabaseErrorStrategy
import dev.ohs.fhir.engine.FhirEngineConfiguration
import dev.ohs.fhir.engine.FhirEngineProvider
import dev.ohs.fhir.engine.ServerConfiguration
import dev.ohs.fhir.engine.sync.remote.HttpLogger
```

### Initialize the engine

Find the `// 4 Replace with code from the codelab to initialize the FHIR Engine.` comment in
`initFhirEngine` and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/FhirEngineSetup.kt" replace="// 4 Replace with code from the codelab to initialize the FHIR Engine." -->
```kotlin
// 4 Initialize the FHIR Engine
FhirEngineProvider.init(
  FhirEngineConfiguration(
    databaseErrorStrategy = DatabaseErrorStrategy.RECREATE_AT_OPEN,
    serverConfiguration =
      ServerConfiguration(
        baseUrl = baseUrl,
        httpLogger =
          HttpLogger(if (debug) HttpLogger.Level.BODY else HttpLogger.Level.BASIC),
      ),
    storageDirectory = storageDirectory,
  ),
  platformContext,
)
```

Notes:

* `platformContext`: the application `Context` on Android, `Unit` on other platforms.
* `baseUrl`: the FHIR server's base URL.
* `httpLogger`: logs the requests to the server. The logs show up in Logcat on Android, the
  Xcode console on iOS, the terminal on Desktop and the browser console on Web.
* `storageDirectory`: where the database is stored. Only the Desktop entry point sets it.
* `RECREATE_AT_OPEN`: if the database fails to open, the engine deletes it and makes a new one.
* `enableEncryption = true` encrypts the database with SQLCipher. It is supported on Android
  only.

> **In the browser:** the lab copies what the app logs in the browser console into the **Output**
> tab of the Editor.

### Call it at startup

Each platform calls `initFhirEngine` once at startup. The starter already has these calls. On
Android, `FhirApplication.onCreate()` calls it:

```kotlin
initFhirEngine(this, baseUrl = "http://10.0.2.2:8080/fhir/", debug = BuildConfig.DEBUG)
```

`10.0.2.2` is the host machine's `localhost` as seen from the Android emulator. Learn
[more](https://developer.android.com/studio/run/emulator-networking). The Desktop and iOS entry
points call it with `Unit` and `http://localhost:8080/fhir/`. The Web entry point, in
`shared/src/wasmJsMain/kotlin/dev/ohs/fhir/codelab/Main.kt`, calls it with `/fhir/` on the address
the page came from:

```kotlin
initFhirEngine(Unit, baseUrl = "${pageOrigin()}/fhir/", debug = true)
```

So the web app works both with the Web dev server on your computer and in the browser lab.

On a physical Android device, `10.0.2.2` doesn't reach your computer. Connect the device over
USB, run `adb reverse tcp:8080 tcp:8080`, and change the `baseUrl` in `FhirApplication` to
`http://localhost:8080/fhir/`. Run `adb reverse` again whenever you reconnect the device.

You can get the engine anywhere with `FhirEngineProvider.getInstance(platformContext)`.

### Run the app

Now that the engine is initialized, run the app again. Instead of the `Hello World!` screen, you
should see the patient list, with **Sync** and **Update** buttons, a **Search by name** field and
a **Register** button. The list stays empty until you sync with the server in the next step.

> **In the browser:** save `FhirEngineSetup.kt`, wait for `BUILD OK` in the Build log, and look at
> the App preview tab.

<img src="images/image7.png" alt="Empty patient list" width="400">

## 5. Sync data with the FHIR server

In this step, you'll download patients from the FHIR server into the local database, and upload
local changes back to the server. This step changes four files. Save each file when you finish its
part. The app works once all four parts are in.

### Step 1: Define which resources to download

Open `DownloadWorkManagerImpl.kt` in `commonMain`. Replace the
`// 5.1 Import for the download manager` comment with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/DownloadWorkManagerImpl.kt" replace="// 5.1 Import for the download manager" -->
```kotlin
// 5.1 Import for the download manager
import dev.ohs.fhir.model.r4.Bundle
```

In `getNextRequest()`, replace the `// 5.1 Replace with code from the codelab ...` comment and the
`return null` line below it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/DownloadWorkManagerImpl.kt" replace="// 5.1 Replace with code from the codelab to return the next download request." then="return null" -->
```kotlin
// 5.1 Return the next download request
val url = urls.removeFirstOrNull() ?: return null
return DownloadRequest.of(url)
```

In `processResponse()`, replace the `// 5.1 Replace with code from the codelab ...` comment and the
`return emptyList()` line below it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/DownloadWorkManagerImpl.kt" replace="// 5.1 Replace with code from the codelab to extract the resources from the response." then="return emptyList()" -->
```kotlin
// 5.1 Extract the resources from the response
if (response is Bundle && response.type.value == Bundle.BundleType.Searchset) {
  return response.entry.mapNotNull { it.resource }
}
return emptyList()
```

The class now looks like this. Leave the `// 10.1` comment and the `urls` line below it as they
are, because step 10 changes them.

```kotlin
class DownloadWorkManagerImpl : DownloadWorkManager {
  // 10.1 Replace the line below with code from the codelab to download the PlanDefinition too.
  private val urls = ArrayDeque(listOf("Patient"))

  override suspend fun getNextRequest(): DownloadRequest? {
    // 5.1 Return the next download request
    val url = urls.removeFirstOrNull() ?: return null
    return DownloadRequest.of(url)
  }

  override suspend fun getSummaryRequestUrls() = mapOf<ResourceType, String>()

  override suspend fun processResponse(response: Resource): Collection<Resource> {
    // 5.1 Extract the resources from the response
    if (response is Bundle && response.type.value == Bundle.BundleType.Searchset) {
      return response.entry.mapNotNull { it.resource }
    }
    return emptyList()
  }
}
```

This class has a queue of URLs to download. It extracts the resources from each returned bundle,
and the engine saves them in the local database.

### Step 2: Define how the app syncs

Open `AppFhirSyncTask.kt` in `commonMain`. Replace the `// 5.2 Imports for the sync task` comment
with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/AppFhirSyncTask.kt" replace="// 5.2 Imports for the sync task" -->
```kotlin
// 5.2 Imports for the sync task
import dev.ohs.fhir.engine.FhirEngineProvider
import dev.ohs.fhir.engine.sync.AcceptLocalConflictResolver
import dev.ohs.fhir.engine.sync.upload.HttpCreateMethod
import dev.ohs.fhir.engine.sync.upload.HttpUpdateMethod
```

Then replace the
`// 5.2 Replace the functions below with code from the codelab to define how the app syncs.`
comment and the four functions below it with the following code. Keep the closing brace of the
class.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/AppFhirSyncTask.kt" replace="// 5.2 Replace the functions below with code from the codelab to define how the app syncs." through="override fun getUploadStrategy(): UploadStrategy = TODO()" -->
```kotlin
// 5.2 Define the download manager, conflict resolver, FHIR Engine and upload strategy
override fun getDownloadWorkManager(): DownloadWorkManager = DownloadWorkManagerImpl()

override fun getConflictResolver(): ConflictResolver = AcceptLocalConflictResolver

override fun getFhirEngine(): FhirEngine = FhirEngineProvider.getInstance(platformContext)

override fun getUploadStrategy(): UploadStrategy =
  UploadStrategy.forBundleRequest(
    methodForCreate = HttpCreateMethod.PUT,
    methodForUpdate = HttpUpdateMethod.PATCH,
    squash = true,
    bundleSize = 500,
  )
```

Code that ends in `TODO()` builds without error, and fails only when the app runs. Check that no
`TODO()` is left in the file.

Here, we've defined which download manager, conflict resolver, and FHIR Engine instance to use for
syncing. All platforms use this class.

Shared code starts a sync through the `SyncLauncher` interface. Each platform has its own
implementation, which is already in the starter:

* **Android:** `AndroidSyncLauncher` enqueues `AppFhirSyncWorker` with WorkManager, so the sync
  continues in the background. The worker delegates to `AppFhirSyncTask`.

  ```kotlin
  class AndroidSyncLauncher(private val context: Context) : SyncLauncher {
    override suspend fun oneTimeSync() = Sync.oneTimeSync<AppFhirSyncWorker>(context)
  }
  ```

* **Desktop, Web, and iOS:** `ForegroundSyncLauncher` runs `AppFhirSyncTask` with `runSync` in the
  app's coroutine. The sync stops if the app closes. If the sync fails, it prints a line that
  starts with `Sync failed.`, followed by the reason.

> **In the browser:** the web app uses `ForegroundSyncLauncher`, so a sync runs only while the App
> preview tab is open.

### Step 3: Start the sync

Open `PatientListViewModel.kt`. Find the
`// 5.3 Replace with code from the codelab to start the sync.` comment in `triggerOneTimeSync()`
and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 5.3 Replace with code from the codelab to start the sync." -->
```kotlin
// 5.3 Start the sync
scope.launch { syncLauncher.oneTimeSync().collect { _pollState.emit(it) } }
```

This coroutine starts a one-time sync with the FHIR server, and forwards the state of the sync to
the UI. This part needs no new import.

### Step 4: Show when the sync finishes

Open `PatientListScreen.kt`. Find the
`// 5.4 Replace with code from the codelab to show a message when the sync completes.` comment in
`handleSyncJobStatus` and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListScreen.kt" replace="// 5.4 Replace with code from the codelab to show a message when the sync completes." -->
```kotlin
// 5.4 Show a message when the sync completes
when (syncJobStatus) {
  is CurrentSyncJobStatus.Succeeded -> {
    viewModel.refreshPatients()
    snackbarHostState.showSnackbar("Sync Finished")
  }
  is CurrentSyncJobStatus.Failed -> snackbarHostState.showSnackbar("Sync Failed")
  else -> {}
}
```

Here, when the sync finishes, the app reloads the patients from the local database with
`refreshPatients()`, which is already in the starter, and shows a message to the user.

Now that everything is set up, run your app and tap **Sync**. If everything works correctly, you
should see the patients from your local FHIR server being downloaded and displayed in the app, and
`Sync Finished` for a few seconds.

If the sync fails, for example because the FHIR server isn't running, the app shows `Sync Failed`.
Check that `http://localhost:8080/fhir/Patient` opens in your browser, then tap **Sync** again. To
find the reason, read the HTTP log in Logcat on Android. On Desktop, Web and iOS, also look for the
`Sync failed.` line in the terminal, the browser console or the Xcode console.

> **In the browser:** save the files, wait for `BUILD OK`, and click **Sync** in the App preview
> tab. The **Output** tab shows the requests the app sent and, if the sync fails, the `Sync failed.`
> line. `NotImplementedError` means a `TODO()` is still in `AppFhirSyncTask.kt`.

<img src="images/image8.png" alt="Patient list after sync" width="400">

## 6. Modify and upload patient data

In this step, you'll swap the address cities of patients in `Wakefield` and `Taunton`, then upload
the changes to the FHIR server. All the code in this step goes in the `PatientListViewModel` class
in `PatientListViewModel.kt`.

### Add the imports

Open `PatientListViewModel.kt`. Replace the `// 6 Imports for changing patient data` comment with
the following code. Leave the `// 9 Imports` and `// 11 Imports` comments below it for later steps.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 6 Imports for changing patient data" -->
```kotlin
// 6 Imports for changing patient data
import dev.ohs.fhir.engine.search.StringFilterModifier
import dev.ohs.fhir.model.r4.String as FhirString
```

Copy the second line exactly, with `as FhirString` at its end. The Kotlin FHIR `String` type has
the same name as Kotlin's own `String`, so it needs an alias. If you import
`dev.ohs.fhir.model.r4.String` without the alias, it hides Kotlin's `String` and parameters such as
`city: String` no longer compile. Android Studio doesn't add the alias for you.

### Step 1: Search for patients by city

Find the `// 6.1 Replace with code from the codelab to search for patients by city.` comment and
replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 6.1 Replace with code from the codelab to search for patients by city." -->
```kotlin
// 6.1 Search for patients by city
private suspend fun searchByCity(city: String): List<Patient> =
  fhirEngine
    .search<Patient> {
      filter(
        StringClientParam("address-city"),
        {
          modifier = StringFilterModifier.MATCHES_EXACTLY
          value = city
        },
      )
    }
    .map { it.resource }
```

There are no generated search parameter constants, so use the FHIR search parameter name, here
`address-city`.

### Step 2: Change the city of a patient

Find the `// 6.2 Replace with code from the codelab to change the city of a patient.` comment and
replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 6.2 Replace with code from the codelab to change the city of a patient." -->
```kotlin
// 6.2 Change the city of a patient
private fun Patient.withCity(city: String): Patient =
  copy(
    address =
      address.mapIndexed { index, address ->
        if (index == 0) address.copy(city = FhirString(value = city)) else address
      },
  )
```

Kotlin FHIR resources are immutable, so this function makes a copy of the patient with the new
city.

### Step 3: Update the patients, then sync

Find the `// 6.3 Replace with code from the codelab to update the patients and sync.` comment in
`triggerUpdate()` and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 6.3 Replace with code from the codelab to update the patients and sync." -->
```kotlin
// 6.3 Update the patients and sync
scope.launch {
  val patientsFromWakefield = searchByCity("Wakefield")
  val patientsFromTaunton = searchByCity("Taunton")

  patientsFromWakefield.forEach { fhirEngine.update(it.withCity("Taunton")) }
  patientsFromTaunton.forEach { fhirEngine.update(it.withCity("Wakefield")) }

  refreshPatients()
  triggerOneTimeSync()
}
```

After modifying the data locally, the app shows the change right away with `refreshPatients()`,
even without a connection. Then it triggers a one-time sync to upload the changes to the FHIR
server.

The code you added to `PatientListViewModel` should now look like this:

```kotlin
fun triggerOneTimeSync() {
  // 5.3 Start the sync
  scope.launch { syncLauncher.oneTimeSync().collect { _pollState.emit(it) } }
}

// 6.1 Search for patients by city
private suspend fun searchByCity(city: String): List<Patient> =
  fhirEngine
    .search<Patient> {
      filter(
        StringClientParam("address-city"),
        {
          modifier = StringFilterModifier.MATCHES_EXACTLY
          value = city
        },
      )
    }
    .map { it.resource }

// 6.2 Change the city of a patient
private fun Patient.withCity(city: String): Patient =
  copy(
    address =
      address.mapIndexed { index, address ->
        if (index == 0) address.copy(city = FhirString(value = city)) else address
      },
  )

/** Swaps the city of patients in Wakefield and Taunton, then syncs the changes. */
fun triggerUpdate() {
  // 6.3 Update the patients and sync
  scope.launch {
    val patientsFromWakefield = searchByCity("Wakefield")
    val patientsFromTaunton = searchByCity("Taunton")

    patientsFromWakefield.forEach { fhirEngine.update(it.withCity("Taunton")) }
    patientsFromTaunton.forEach { fhirEngine.update(it.withCity("Wakefield")) }

    refreshPatients()
    triggerOneTimeSync()
  }
}
```

### Step 4: Test the functionality

1. Run your app. If the list is empty, tap **Sync** first. Then tap **Update**. You should see the
    address cities for `Aaron697 Brekke496` and `Abby752 Kuvalis369` swapped. Each tap of
    **Update** swaps them again.
2. Open `http://localhost:8080/fhir/Patient/` in a browser. Verify that the address cities for
    `Aaron697 Brekke496` and `Abby752 Kuvalis369` are updated on the local FHIR server.

> **In the browser:** save the file, wait for `BUILD OK`, and click **Sync** and **Update** in the
> App preview tab. Then open `<lab address>/fhir/Patient`, or reload it if it is still open. To
> return the server to the test data, type `reset-server` in the Terminal, then click **Clear app
> data** and **Sync** in the App preview tab.

## 7. Search for patients by name

In this step, you'll filter the patient list by the name typed in the search field.

Find the `// 7 Replace with code from the codelab to filter the patients by name.` comment in
`refreshPatients()` and replace it with the following code. Leave the `sort(...)` line above it in
place. This step needs no new import, because `StringFilterModifier` came in with step 6.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 7 Replace with code from the codelab to filter the patients by name." -->
```kotlin
// 7 Filter the patients by name
if (nameQuery.isNotEmpty()) {
  filter(
    StringClientParam("name"),
    {
      modifier = StringFilterModifier.CONTAINS
      value = nameQuery
    },
  )
}
```

Here, if `nameQuery` is not empty, the search returns only the patients whose names contain it. The
starter already stores the text of the search field in `nameQuery` and calls `refreshPatients()`
each time it changes. Each letter you type starts a new search, so `refreshPatients()` cancels the
previous search first. Otherwise an older search, such as the one for the first letter, could
finish last and replace the result. Because the filter is part of `refreshPatients()`, the list
stays filtered after a sync too.

Run your app again. You should now be able to enter a name, or part of a name, in the search field
to filter the list of patients. For example, type `Abby`. The search reads the local database and
sends nothing to the server.

<img src="images/image9.png" alt="Patient list filtered by name" width="400">

## 8. Show a registration form

In this step, you'll add a patient registration form with
[Kotlin FHIR Data Capture](https://github.com/ohs-foundation/kotlin-fhir-data-capture). The form is
a FHIR Questionnaire, and the library renders it for you.

The starter already has what you need around the form:

*   A **Register** button on the patient list, which opens the screen in `RegistrationScreen.kt`
*   The questionnaire in `shared/src/commonMain/composeResources/files/questionnaire.json`, which
    asks for a name, a date of birth and a patient ID. `RegistrationScreen` reads it into
    `questionnaireJson`.
*   The Kotlin FHIR Data Capture dependency in `shared/build.gradle.kts`

Open `RegistrationScreen.kt`. Replace the `// 8 Imports for the registration form` comment with the
following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/RegistrationScreen.kt" replace="// 8 Imports for the registration form" -->
```kotlin
// 8 Imports for the registration form
import dev.ohs.fhir.datacapture.Questionnaire
import dev.ohs.fhir.datacapture.QuestionnaireConfig
import kotlinx.coroutines.launch
```

Copy the first line exactly. This file needs `Questionnaire` from Data Capture, which is the form
on screen. It is not the FHIR resource `dev.ohs.fhir.model.r4.Questionnaire`.

Find the `// 8 Replace with code from the codelab to display the registration form.` comment,
delete the `Text(...)` line below it, and add the following code in its place:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/RegistrationScreen.kt" replace="// 8 Replace with code from the codelab to display the registration form." then="Text(" -->
```kotlin
// 8 Display the registration form
questionnaireJson?.let { questionnaireJson ->
  Questionnaire(
    questionnaireJson = questionnaireJson,
    config =
      QuestionnaireConfig(showCancelButton = false, showSubmitAnywayWhenValidationFails = false),
    onSubmit = { getQuestionnaireResponse ->
      scope.launch {
        viewModel.registerPatient(questionnaireJson, getQuestionnaireResponse())
        onClose()
      }
    },
    onCancel = {},
  )
}
```

The `Questionnaire` composable shows the form with a **Submit** button. When you tap **Submit**,
`getQuestionnaireResponse()` checks the answers and returns them as a FHIR QuestionnaireResponse.
The first name, family name and date of birth are required. If one is missing or isn't valid, the
library lists it in a dialog and the form stays open. `showSubmitAnywayWhenValidationFails = false`
removes the dialog's option to submit anyway. Otherwise the app passes the response to
`registerPatient()` in the view model and goes back to the patient list.

Run the app and tap **Register**. Fill in the form and tap **Submit**. Type the date of birth in
the format shown in the field, with its slashes, such as `15/06/1990`. The app goes back to the
list, but the patient isn't saved yet, because `registerPatient()` is still empty. **Back** at the
top of the form returns to the list without submitting.

> **In the browser:** wait a second after the last key before you click **Submit**, so that the
> form takes in the last thing you typed.

<img src="images/image10.png" alt="Registration form" width="400">

To learn more about rendering forms, follow the [Data Capture codelab](../data-capture/README.md).

## 9. Save the registered patient

In this step, you'll turn the answers into a FHIR Patient and save it in the local database.
Turning answers into FHIR resources is called
[data extraction](https://hl7.org/fhir/uv/sdc/STU4/extraction.html). The questionnaire contains a
Patient template, and the `TemplateExtractionEngine` class of Kotlin FHIR Data Capture fills it in
with the answers.

Open `PatientListViewModel.kt`. Replace the `// 9 Imports for saving the patient` comment with the
following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 9 Imports for saving the patient" -->
```kotlin
// 9 Imports for saving the patient
import dev.ohs.fhir.datacapture.extraction.template.TemplateExtractionEngine
import dev.ohs.fhir.model.r4.Questionnaire
import kotlinx.serialization.json.Json
```

Copy the second line exactly. This file needs the FHIR resource named `Questionnaire`, not the form
you used in step 8.

In `registerPatient()`, find the
`// 9 Replace with code from the codelab to extract and save the patient.` comment and replace it
with the following code. Leave the `// 11` comment below it for step 11.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 9 Replace with code from the codelab to extract and save the patient." -->
```kotlin
// 9 Extract and save the patient
val questionnaire = Json.decodeFromString<Questionnaire>(questionnaireJson)
val bundle = TemplateExtractionEngine.extract(questionnaire, questionnaireResponse)
val extracted = bundle.entry.firstNotNullOf { it.resource as? Patient }
val patientId = fhirEngine.create(extracted).first()
val patient = extracted.copy(id = patientId)
```

*   `Json.decodeFromString()` turns the questionnaire JSON into a Kotlin FHIR `Questionnaire`.
*   `TemplateExtractionEngine.extract()` returns a transaction Bundle with the extracted resources.
    For this questionnaire, the Bundle holds one Patient.
*   `fhirEngine.create()` saves the patient in the local database. The extracted patient has no
    ID, so the engine creates one and returns it. You'll use the patient with its ID in step 11.

The starter already runs `registerPatient()` in a coroutine. If the code fails, it shows the error
as a message. When the code finishes, it reloads the patient list.

Run the app and register a patient. The new patient appears in the list, unless the search field
filters it out. Tap **Sync** to upload it, then open `http://localhost:8080/fhir/Patient` in a
browser to see it on the FHIR server.

> **In the browser:** open `<lab address>/fhir/Patient` to see the new patient on the FHIR server.

## 10. Connect the workflow library to the engine

In the next step, you'll use the
[Kotlin FHIR Workflow](https://github.com/ohs-foundation/kotlin-fhir-workflow) library to apply a
PlanDefinition to each new patient. A PlanDefinition lists actions to take for a patient, and rules
that decide which actions apply. In this step, you'll download the PlanDefinition to the device,
and give the workflow library access to the local database.

The FHIR server already has the PlanDefinition, from `data/registration-plan.json`. It has two
actions, and each points to an ActivityDefinition that describes a Task:

*   **First visit** applies to every new patient.
*   **Child health check** applies only to patients under 5. Its condition is the FHIRPath
    expression `(Patient.birthDate + 5 years) > %today`.

### Step 1: Download the PlanDefinition

Open `DownloadWorkManagerImpl.kt` and replace the `// 10.1` comment and the `urls` line below it
with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/DownloadWorkManagerImpl.kt" replace="// 10.1 Replace the line below with code from the codelab to download the PlanDefinition too." then="private val urls" -->
```kotlin
// 10.1 Download the PlanDefinition and ActivityDefinitions too
private val urls = ArrayDeque(listOf("Patient", "PlanDefinition", "ActivityDefinition"))
```

The next sync downloads the PlanDefinition and its ActivityDefinitions into the local database,
next to the patients. On the web, the local database is in the browser.

### Step 2: Give the workflow library access to the engine

The workflow library reads and writes resources through the `WorkflowRepository` interface. In
this codelab, the resources are in the FHIR Engine, so you'll implement the interface with the
engine.

Open `EngineWorkflowRepository.kt`. Replace the `// 10.2 Imports for the workflow repository`
comment with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/EngineWorkflowRepository.kt" replace="// 10.2 Imports for the workflow repository" -->
```kotlin
// 10.2 Imports for the workflow repository
import dev.ohs.fhir.engine.FhirEngine
import dev.ohs.fhir.engine.db.ResourceNotFoundException
import dev.ohs.fhir.engine.search.ReferenceClientParam
import dev.ohs.fhir.engine.search.Search
import dev.ohs.fhir.engine.search.UriClientParam
import dev.ohs.fhir.model.r4.Resource
import dev.ohs.fhir.model.r4.terminologies.ResourceType
import dev.ohs.fhir.workflow.WorkflowRepository
```

Then replace the two-line `// 10.2 Replace with code from the codelab ...` comment at the end of
the file with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/EngineWorkflowRepository.kt" replace="// 10.2 Replace with code from the codelab to let the workflow library read and write through the" then="// FHIR Engine." -->
```kotlin
// 10.2 Let the workflow library read and write through the FHIR Engine
class EngineWorkflowRepository(private val fhirEngine: FhirEngine) : WorkflowRepository {
  override suspend fun read(type: String, id: String): Resource? =
    try {
      fhirEngine.get(ResourceType.fromCode(type), id)
    } catch (e: ResourceNotFoundException) {
      null
    }

  override suspend fun create(resource: Resource): String = fhirEngine.create(resource).first()

  override suspend fun update(resource: Resource) = fhirEngine.update(resource)

  override suspend fun delete(type: String, id: String) =
    fhirEngine.delete(ResourceType.fromCode(type), id)

  override suspend fun searchByReferenceParam(
    type: String,
    param: String,
    referenceValue: String,
  ): List<Resource> =
    fhirEngine
      .search<Resource>(
        Search(ResourceType.fromCode(type)).apply {
          filter(ReferenceClientParam(param), { value = referenceValue })
        }
      )
      .map { it.resource }

  override suspend fun searchByUri(type: String, param: String, uri: String): List<Resource> =
    fhirEngine
      .search<Resource>(
        Search(ResourceType.fromCode(type)).apply { filter(UriClientParam(param), { value = uri }) }
      )
      .map { it.resource }
}
```

Each function uses a Data Access or Search API of the engine that you used in the earlier steps.
The workflow library gives the resource type as a string, so these functions build a `Search` for
that type, instead of using `search<Patient> { ... }`. The library finds the PlanDefinition by its
canonical URL with `searchByUri`.

Run the app. It looks the same as before, because nothing uses the new class until step 11. Tap
**Sync**. The HTTP log shows two more requests, one for `PlanDefinition` and one for
`ActivityDefinition`.

> **In the browser:** the HTTP log is in the **Output** tab.

## 11. Propose tasks with the PlanDefinition

In this step, you'll apply the PlanDefinition to each new patient, and save the Tasks it proposes.

Open `PatientListViewModel.kt`. Replace the `// 11 Imports for proposing tasks` comment with the
following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 11 Imports for proposing tasks" -->
```kotlin
// 11 Imports for proposing tasks
import dev.ohs.fhir.model.r4.Date
import dev.ohs.fhir.model.r4.FhirDate
import dev.ohs.fhir.workflow.FhirOperator
import kotlin.time.Clock
import kotlinx.datetime.TimeZone
import kotlinx.datetime.todayIn
```

In `registerPatient()`, find the
`// 11 Replace with code from the codelab to propose tasks for the patient.` comment, below the code
from step 9, and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/PatientListViewModel.kt" replace="// 11 Replace with code from the codelab to propose tasks for the patient." -->
```kotlin
// 11 Propose tasks for the patient
val today = Clock.System.todayIn(TimeZone.currentSystemDefault())
val carePlan =
  FhirOperator(EngineWorkflowRepository(fhirEngine))
    .generateCarePlan(
      planDefinitionCanonical = REGISTRATION_PLAN,
      subject = patient,
      variables = mapOf("today" to Date(value = FhirDate.fromString(today.toString()))),
      today = today,
    )
val tasks =
  carePlan.contained.filterIsInstance<Task>().map { it.copy(id = null, basedOn = emptyList()) }
fhirEngine.create(*tasks.toTypedArray())
```

*   `FhirOperator` is the entry point of the workflow library. It finds the PlanDefinition by its
    canonical URL, `REGISTRATION_PLAN`, which is already in the starter.
*   `generateCarePlan()` runs
    [`PlanDefinition/$apply`](https://hl7.org/fhir/R4/plandefinition-operation-apply.html) for the
    patient. It checks the condition of each action, and creates a Task with the intent `proposal`
    for each action that applies. It returns the Tasks inside a CarePlan, in `contained`.
*   `variables` makes `%today` available to the conditions. `generateCarePlan()` also takes
    `today`, but this version of the library doesn't pass it to the conditions, so the code passes
    today's date both ways.
*   The Tasks come with IDs from the PlanDefinition actions, which would be the same for every
    patient. Setting `id` to `null` lets the engine create a new ID for each Task. `basedOn` points
    into the CarePlan, which the app doesn't save, so the code removes it.
*   `fhirEngine.create()` saves the Tasks in the local database.

Run the app and tap **Sync**, so that the PlanDefinition is on the device. Then register a child
born less than 5 years ago, and an adult. Type the date in the format shown in the field, for
example dd/mm/yyyy. Each new patient shows its Tasks in the list. The child gets First visit and
Child health check, and the adult gets only First visit.

<img src="images/image11.png" alt="Patient list with proposed tasks" width="400">

Tap **Sync** again to upload the new patients and their Tasks. Open
`http://localhost:8080/fhir/Task` in a browser to see the Tasks on the FHIR server.

If you register a patient before the PlanDefinition is downloaded, the app shows a message that
starts with `Registration failed`. The patient is saved without Tasks. Tap **Sync** before you
register the next patient.

> **In the browser:** open `<lab address>/fhir/Task` to see the Tasks. To start again with only the
> three test patients, type `reset-server` in the Terminal, then click **Clear app data** and
> **Sync** in the App preview tab.

## 12. Take it to Android Studio

If you did the codelab in Android Studio, you can skim this step. Try the Web target too, with
`./gradlew :shared:wasmJsBrowserDevelopmentRun`, and see the same code run in a browser.

If you did the codelab in the browser, you built a Web app. The code you wrote is all in
`commonMain`, so the same code runs unchanged on Android. Real apps for health workers usually run
on Android, and you build them in Android Studio. This step shows you how to get there.

You need the tools listed for Android Studio in step 1.

1. Clone the codelabs repo, and start the FHIR server:

    ```shell
    git clone https://github.com/ohs-foundation/codelabs.git
    cd codelabs/engine
    docker compose up -d
    ```

2. Bring your code over. Do one of these:

    *   Download your seven files from the browser lab. In the Explorer, right-click each file in
        `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/` and choose **Download**. Put them in
        the same folder of your clone, in place of the starter files.
    *   Or use the finished code. In the `engine` folder, run `../tools/step 11`.

3. Open Android Studio, select **Open** and choose the `engine` folder. Select **Sync Project with
    Gradle Files**.

4. [Start the Android emulator](https://developer.android.com/studio/run/emulator), select the
    `androidApp` run configuration and click **Run**.

5. Tap **Sync**. The app downloads the three test patients from the FHIR server on your computer.
    The emulator reaches it at `10.0.2.2:8080`, as step 4 explains.

On Android, the sync runs in the background through WorkManager, with `AndroidSyncLauncher`. It
keeps going if the app goes to the background. On the web it ran in the foreground, in the App
preview tab. Your `AppFhirSyncTask` is the same on both. Only the launcher, which the starter
supplies, is different.

Now you have the full Android tools: import prompts, code completion and errors as you type, and
Logcat for the HTTP log. Try the other platforms in "Run the app on other platforms" in step 2.

## 13. Congratulations!

You have used the Kotlin FHIR Engine to manage FHIR resources in your app, together with Kotlin
FHIR Data Capture and Kotlin FHIR Workflow:

*   Use the Sync API to sync FHIR resources with a FHIR server
*   Use the Data Access API to create, read, update, and delete local FHIR resources
*   Use the Search API to search local FHIR resources
*   Show a FHIR Questionnaire and extract a Patient from the answers
*   Apply a PlanDefinition to a patient to propose Tasks

### What we've covered

*   How to run a local HAPI FHIR server with test data
*   How to add the Kotlin FHIR Engine to your Kotlin Multiplatform app
*   How to use the Sync API, Data Access API, and Search API of the Kotlin FHIR Engine
*   How to register patients with Kotlin FHIR Data Capture and save them with the engine
*   How to connect Kotlin FHIR Workflow to the engine and run `PlanDefinition/$apply`

### Next steps

*   Run the codelab on the other platforms: Android, Desktop, Web and iOS
*   Download the Tasks too, by adding `Task` to the `urls` queue in `DownloadWorkManagerImpl`, so
    that Tasks created on another device show up
*   Move a proposed Task through its lifecycle with `ActivityFlow` in the
    [Kotlin FHIR Workflow](https://github.com/ohs-foundation/kotlin-fhir-workflow) library
*   Add periodic sync. See [`engine-app`](https://github.com/ohs-foundation/kotlin-fhir-engine/tree/main/engine-app)
    for an example on every platform.
*   Explore the Search API.
    [Search the local store](https://ohs-foundation.github.io/ohs-docs/fhir-foundations/kotlin-fhir-engine/persist-and-search/)
    describes the search parameter types, modifiers and prefixes.

Some small changes to try:

*   In step 7, change `StringFilterModifier.CONTAINS` to `StringFilterModifier.STARTS_WITH`, and
    search for `by`.
*   In `refreshPatients()`, change `Order.ASCENDING` to `Order.DESCENDING`, and tap **Sync**.
*   Tap **Update**, then read the HTTP log to see the request the app sent for the two changed
    patients.

## 14. Troubleshooting

| Symptom | Fix |
|:--------|:----|
| `Unresolved reference` in a build error | An import is missing or misspelled. Compare your imports with the ones the step gives. In the browser lab, click **Fix imports**. |
| Type mismatch errors on `String`, or on `city` | The file imports `dev.ohs.fhir.model.r4.String` without `as FhirString` at the end. Add the ending. |
| `Unresolved reference 'searchByCity'` or `'withCity'` | Step 6.1 or 6.2 is missing. Step 6.3 calls both. |
| Errors on the line `Questionnaire(` in `RegistrationScreen.kt` | The file imports `dev.ohs.fhir.model.r4.Questionnaire`, the FHIR resource. It needs `dev.ohs.fhir.datacapture.Questionnaire`. |
| `Unresolved reference 'patient'` after step 11 | Step 9 is missing. It makes the value that step 11 uses. |
| `Unresolved reference 'EngineWorkflowRepository'` | Step 10.2 is missing. Step 11 uses the class it adds. |
| `is not abstract and does not implement abstract member` | A function was deleted from `DownloadWorkManagerImpl`, `AppFhirSyncTask` or `EngineWorkflowRepository`, or an import is missing in that file. Compare the class with the step. |
| `Expecting` or `Syntax error` | A bracket, brace or quote is missing or extra near the line number in the error. |
| The app still says `Hello World!` after step 4 | The build failed, or the `// 4 Replace` comment is still in `FhirEngineSetup.kt`. |
| The app shows `Sync Failed`, or **Sync** does nothing | Check that the FHIR server answers at `http://localhost:8080/fhir/Patient`. Read the `Sync failed.` line and the HTTP log. `NotImplementedError` means a `TODO()` is left in `AppFhirSyncTask.kt`. |
| An error with status 503 after **Sync** | The FHIR server is still starting. Wait a minute and tap **Sync** again. |
| **Sync** works but the list stays empty | Open `http://localhost:8080/fhir/Patient`. If `total` is 0, the server lost its data. Run `docker compose up -d` again, or `reset-server` in the browser lab, and sync again. |
| **Update** changed nothing, or the cities in the app and on the server don't match | The server was reset while the app kept its own copy. Reset the server, clear the app's data, and tap **Sync**, then **Update**. |
| **Submit** only lists fields in a dialog | A required answer is missing or the date isn't valid. Fill in the first name, the family name and the date of birth, in the format the field shows. |
| A new patient isn't in the list after **Submit** | Before step 9, that is expected. After it, clear the **Search by name** field, which may be hiding the patient. |
| A message starts with `Registration failed`, or a new patient has no Tasks | The PlanDefinition isn't in the app yet. Check that step 10.1 is in the code, tap **Sync**, then register the next patient. |
| The web app stays blank or never stops loading | Use a current Chrome, Edge, Firefox or Safari in an ordinary window, not a private one. In the browser lab, click **Clear app data**. |
| The Web dev server shows another app on `http://localhost:8081` | Another app uses port 8081. Change the port in `shared/webpack.config.d/dev-server-port.js`. |
| The code is in a state you can't fix | Run `../tools/step` with the number of the last step you finished, or `../tools/step reset`. In the browser lab, type `step 5` or `step reset` in the Terminal. |

The appendix lists more fixes for the browser lab.

## Appendix: the browser lab

### Commands

Type these in the **Terminal** tab of the Editor, and press Enter.

| Command | What it does |
|:--------|:-------------|
| `build` | Builds the app from the files as they were last saved. The **Build now** button at the bottom of the Editor saves every open file first, then builds. |
| `fix-imports` | Adds the imports the code in the seven files needs, and repairs the `String` and `Questionnaire` imports. The **Fix imports** button does the same. |
| `step 4` to `step 11` | Replaces the seven files with the code as it is at the end of that step |
| `step reset` | Puts the seven files back to the starter code |
| `reset-server` | Empties the FHIR server and loads the test data again |

`step` saves your files in `.step-backups/` in the codelab folder, and `fix-imports` saves them in
the `backups` folder in your home folder, before they change anything.

On Heropa, `./lab-init.sh` and `./lab-init.sh --info` run in the VM terminal in Heropa, not in the
Terminal tab. If the Terminal tab says `command not found` for `step`, or offers to install it, you
are in the VM terminal. Don't install anything. Use the Terminal tab of the Editor.

### Buttons in the Editor

The bar at the very bottom of the Editor has these buttons:

| Button | What it does |
|:-------|:-------------|
| **Open app preview** | Opens the App preview tab |
| **Save all** | Saves every open file, so a build starts when something changed |
| **Build now** | Saves every open file and builds the app straight away |
| **Guide**, **Build log**, **Output** | Bring back the area if you closed it |
| **Fix imports** | Adds the import lines your code needs |

After each good build, the Build log lists the numbered comments and `TODO()` calls still in the
seven files, under **Still to do**. It is a quick way to see where you are.

### The App preview

| Control | What it does |
|:--------|:-------------|
| Status dot | Green when the app matches your code, amber while a build runs, red when the last build failed |
| **Auto refresh** | When ticked, the app reloads after every good build |
| **Refresh** | Reloads the app now |
| **Clear app data** | Empties the database the app keeps in your browser, then reloads the app. The FHIR server is not changed. |
| Output strip | Shows what the app prints. The Output tab in the Editor shows the same. |

The app keeps its own copy of the data in your browser. After `reset-server`, or after a Heropa VM
restarts, click **Clear app data** and then **Sync**, so that the app and the server agree again.

### More fixes

| Symptom | Fix |
|:--------|:----|
| You saved and the Build log shows no new build | Check the file's tab for a white dot, which means it isn't saved. Then click **Build now**, or type `build`. |
| The App preview says the app is still building | Wait for `BUILD OK`. The page reloads by itself. |
| The App preview didn't change after a build | Check that **Auto refresh** is ticked, or click **Refresh**. Check that the Build log says `BUILD OK`. |
| You ran `step` and a file looks the same as before | The file had unsaved changes, and the Editor keeps showing them. Close the tab, choose **Don't Save**, and open the file again. |
| Nothing appears in the Output tab | Tap **Sync** after the app has reloaded. Step 4 must be built for anything to print. Open the Editor and the App preview in the same browser. |
| **Open app preview** does nothing | The browser blocked the new tab. Allow pop-ups for the lab address, or open the App preview from the start page. |
| The tasks of a patient are gone after **Clear app data** | The app doesn't download Tasks. They are still on the FHIR server at `<lab address>/fhir/Task`, if you tapped **Sync** after registering. |
| On Heropa, the tabs don't load after a break | Start the VM in Heropa and wait two to three minutes. Reload the tabs. If they still don't load, run `./lab-init.sh` in the VM terminal and open the addresses it prints. |
| On Heropa, the Editor asks for the password again | Run `./lab-init.sh --info` in the VM terminal. |
