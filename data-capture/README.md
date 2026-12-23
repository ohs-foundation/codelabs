# Capture and process health data with Kotlin FHIR Data Capture

## 1. Before you begin

### What you'll build

In this codelab, you build a Kotlin Multiplatform app with the
[Kotlin FHIR Data Capture](https://github.com/ohs-foundation/kotlin-fhir-data-capture) library.
Your app uses the library to render and process FHIR Questionnaires and responses. The same code
runs on Android, iOS, Desktop (JVM) and Web (Wasm and JS).

### What you'll learn

*   How to integrate Kotlin FHIR Data Capture into your Kotlin Multiplatform application
*   How to display a Questionnaire
*   How to get answers as a QuestionnaireResponse
*   How to extract FHIR resources from a QuestionnaireResponse
*   How to add validation and skip logic to a Questionnaire
*   How to design a question in a form builder and add it to a Questionnaire

### Two ways to do this codelab

You can do this codelab in Android Studio on your own computer, or in a browser lab that needs no
install. You write the same code either way, because everything you change is in the shared
`commonMain` code of the app.

| Route | What it is | What you'll need |
|:------|:-----------|:-----------------|
| Android Studio | You build and run the app on your own computer, on Android, Desktop, Web or iOS. | A recent version of [Android Studio](https://developer.android.com/studio), and the [Android Emulator](https://developer.android.com/studio/run/emulator) or a physical Android device. Optional: a Mac with [Xcode](https://developer.apple.com/xcode/) to run the iOS app. |
| Browser lab | You write the code in an editor in your browser. The app runs as a web page next to it and rebuilds each time you save. | A recent version of Chrome, Edge, Brave, Firefox or Safari, and one of these: a GitHub account (for GitHub Codespaces), Docker on your own computer, or a Heropa lab from your course organiser. |

Basic knowledge of Kotlin and [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)
helps, but every change is given in full.

This codelab is focused on Kotlin FHIR Data Capture. Concepts and code that are not relevant to
the library are glossed over and provided for you to copy and paste. If you haven't built a Kotlin
Multiplatform app before, you can start by
[creating your first Compose Multiplatform app](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-create-first-app.html).

Step 8 shows browser learners how to take the finished code into Android Studio and run it on
Android.

## 2. Get set up

Follow the part of this step for the route you chose. Then read **Project structure** and
**Catch up at any step**, which apply to everyone.

### In Android Studio

#### Download the code

Clone the codelabs repository:

```shell
git clone https://github.com/ohs-foundation/codelabs.git
```

The starter project for this codelab is in the `data-capture` folder.

#### Import the app into Android Studio

Open Android Studio, select **Open** and choose the `data-capture` folder in the repository you
cloned.

![Android Studio start screen](images/image1.png "Android Studio start screen")

#### Run the starter app

Connect your Android device to your computer over USB, or
[start the Android Studio emulator](https://developer.android.com/studio/run/emulator). Select the
`androidApp` run configuration and click **Run** in the Android Studio toolbar. You can also
install the app from the command line:

```shell
./gradlew :androidApp:installDebug
```

<p align="left">
<img src="images/image3.png" alt="Hello World app" width="500">
</p>

There isn't much here yet. You'll display a questionnaire in step 4.

#### Run the app on other platforms

Because the app is built with Kotlin Multiplatform, you can run it on other platforms too, at any
step of the codelab:

| Platform      | Command or action                                                               |
|:--------------|:--------------------------------------------------------------------------------|
| Desktop (JVM) | `./gradlew :desktopApp:run`                                                     |
| Web (Wasm)    | `./gradlew :webApp:wasmJsBrowserDevelopmentRun`                                 |
| Web (JS)      | `./gradlew :webApp:jsBrowserDevelopmentRun`                                     |
| iOS           | Open `iosApp/iosApp.xcodeproj` in Xcode, select a simulator, and click **Run**. |

On iOS, Xcode builds the `shared` framework with Gradle. To run on a real device, see
[`iosApp/README.md`](iosApp/README.md).

### In the browser with GitHub Codespaces

1.  Open this link:
    [https://codespaces.new/ohs-foundation/codelabs?devcontainer_path=.devcontainer/data-capture/devcontainer.json](https://codespaces.new/ohs-foundation/codelabs?devcontainer_path=.devcontainer/data-capture/devcontainer.json)
2.  Sign in to GitHub if it asks you to, and click **Create codespace**.
3.  Wait. The first start pulls the lab and takes a few minutes.
4.  The lab start page opens in a new tab. It has links to the **Editor** and the **App preview**.
    Open both.

Codespaces is free within GitHub's monthly allowance for personal accounts. This codespace uses a
4-core machine, which uses the allowance faster than the smallest machine. When you are done,
stop the codespace from [github.com/codespaces](https://github.com/codespaces) to save your
allowance. Your code stays in the codespace until you delete it.

Then read **Using the browser lab** below.

### In the browser on your own computer

You need [Docker](https://docs.docker.com/get-docker/) with about 8 GB of memory for it. In Docker
Desktop, set the memory in **Settings** > **Resources**.

1.  Get the code and start the lab:

    ```shell
    git clone https://github.com/ohs-foundation/codelabs.git
    cd codelabs/lab/data-capture
    ./lab-init.sh --local
    ```

2.  Wait until the command finishes. The first start downloads the lab and takes a few minutes.
3.  Open [http://localhost](http://localhost) in your browser. The start page has links to the
    **Editor** and the **App preview**. Open both. The lab on your own computer asks for no
    password.

Then read **Using the browser lab** below.

### In the browser on Heropa

Heropa is a paid lab platform. Your course organiser gives you access to a lab VM.

1.  Open the terminal of your lab VM in Heropa.
2.  Run `./lab-init.sh` in the lab folder. After about a minute it prints your **Editor**
    address, your **App preview** address and the editor password.
3.  Open the Editor address in a new tab and type the password. Then click **Open app preview** at
    the very bottom of the Editor.

The addresses and the password are your own. If you lose them, run `./lab-init.sh --info` to
print them again. If the tabs stop loading after a break, run `./lab-init.sh` again. It keeps your
code. For anything else about the VM, ask your course organiser.

### Using the browser lab

You work in two browser tabs: the **Editor** and the **App preview**. If you have room, put them
side by side.

The Editor is VS Code in the browser. It is open on the `data-capture` folder, and it has these
areas:

| Area | Where | What it is for |
|:-----|:------|:---------------|
| Explorer | Left | The project files |
| Code | Top centre | The file you are changing. The three files you work in are already open as tabs. |
| Build log | Bottom centre | Shows each build and whether it worked |
| Output | Bottom centre, next to Build log | Shows what the app prints when you click **Submit** |
| Terminal | Bottom centre, next to Output | For commands such as `step` and `fix-imports` |
| Guide | Right | This manual, one step at a time. **Back** and **Next** move between the steps. |

The App preview tab shows the Web (Wasm) version of the app. The lab builds only that version.

**Saving a file builds the app.** There is no Run button. For every step:

1.  Change a file in the Code area.
2.  Save it with Ctrl+S, or Cmd+S on a Mac.
3.  Watch the Build log. After up to a minute it prints `BUILD OK`.
4.  Look at the App preview tab. It reloads by itself and shows the new version.

A white dot on a file's tab means the file is not saved, so the app does not have that change yet.
If the Build log prints `BUILD FAILED`, the lines above it name the file, the line and the
problem. Fix the file and save again. The App preview keeps the last version that worked.

**Two ways to put code into a file.** A code block in the Guide has a **Copy** button. Many blocks
also have an **Insert** button, which puts the code into your file at the place the step names
and selects it. **Insert** does not save the file, so press Ctrl+S afterwards. Ctrl+Z takes the
code out again. If **Insert** cannot find the place, it says so; use **Copy** then.

#### What this editor does not do for you

The browser editor is simpler than Android Studio. Read this once, because it explains most of
the errors people hit.

*   **No import prompts.** Android Studio offers to add an import when you paste code. Here you
    add each import line yourself. Each step tells you which lines, and the starter code has a
    numbered comment for each step under the import lines at the top of `App.kt`, such as
    `// 4 Imports for the Questionnaire composable`. Paste the imports under it.
*   **No completion and no red underlines.** Copy the code from the step, or click **Insert**.
    Mistakes show in the Build log after you save.
*   **One name, two classes.** Two different things are called `Questionnaire`. Step 4 needs
    `import dev.ohs.fhir.datacapture.Questionnaire`, the form on the screen. Step 6 needs
    `import dev.ohs.fhir.model.r4.Questionnaire as FhirQuestionnaire`, the FHIR data behind it.
    If `App.kt` imports `dev.ohs.fhir.model.r4.Questionnaire` without the `as FhirQuestionnaire`
    ending, the build fails with `No parameter with name 'questionnaireJson' found`.
*   **Fix imports.** If a build fails with `Unresolved reference`, click **Fix imports** at the
    very bottom of the Editor, or type `fix-imports` in the Terminal. It adds the imports `App.kt`
    needs and removes the wrong `Questionnaire` import.

The appendix at the end of this manual lists the commands and the common problems.

### Project structure

| Module       | Contents                                                                                            |
|:-------------|:----------------------------------------------------------------------------------------------------|
| `shared`     | Kotlin Multiplatform module. `commonMain` holds the `App()` composable and the questionnaire.       |
| `androidApp` | Android application. `MainActivity` calls `setContent { App() }`.                                   |
| `desktopApp` | Desktop (JVM) application. `main()` opens a window that shows `App()`.                              |
| `webApp`     | Web application for Wasm and JS. `main()` shows `App()` in the browser page.                        |
| `iosApp`     | Xcode project for iOS. It shows `App()` through `MainViewController()` in `shared/src/iosMain`.     |

The platform modules are only entry points. Everything you write in this codelab goes into three
files of the `shared` module:

*   `shared/build.gradle.kts`
*   `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt`
*   `shared/src/commonMain/composeResources/files/questionnaire.json` (step 7 only)

Each place you change is marked with a numbered comment, such as
`// 4 Replace with code from the codelab to display the questionnaire.` The number tells you which
step of the codelab adds the code.

The questionnaire is stored as a
[Compose Multiplatform resource](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-resources.html)
at `shared/src/commonMain/composeResources/files/questionnaire.json`, so every platform can read it.

### Catch up at any step

The `solutions/step-N/` folders hold the changed files as they stand at the end of each step,
from step 3 to step 7. To put your code at the end of a step, run this from the `data-capture`
folder:

```shell
../tools/step 4
```

In the browser lab, type `step 4` in the Terminal. `step reset` puts the starter code back. Before
it changes anything, the command saves your previous files in `.step-backups/`.

## 3. Add Kotlin FHIR Data Capture to the project

### Add the dependency for Kotlin FHIR Data Capture

The Kotlin FHIR Data Capture dependency lets you use the library in your app.

1.  Open `shared/build.gradle.kts`. There are several files named `build.gradle.kts`; use the one
    in the `shared` folder.
2.  Find the `// 3 Add the dependency for Kotlin FHIR Data Capture` comment in the `commonMain`
    dependencies.
3.  Add this line below it:

    <!-- codelab-insert file="shared/build.gradle.kts" after="// 3 Add the dependency for Kotlin FHIR Data Capture" -->
    ```kotlin
    implementation("dev.ohs.fhir:fhir-data-capture:2.0.0-alpha05")
    ```

The block should now look like this. The `// ...` line stands for the lines that are already in
the file.

```kotlin
kotlin {
  sourceSets {
    commonMain.dependencies {
      // ...

      // 3 Add the dependency for Kotlin FHIR Data Capture
      implementation("dev.ohs.fhir:fhir-data-capture:2.0.0-alpha05")
    }
  }
}
```

Because the dependency is in `commonMain`, Gradle picks the right artifact for each target
platform. The `androidApp`, `desktopApp` and `webApp` modules get the library through their
dependency on `shared`.

The starter project already includes the [Kotlin FHIR](https://github.com/ohs-foundation/kotlin-fhir)
model and `kotlinx-serialization-json`, which you'll use later in the codelab.

### Sync your project with Gradle files

Select **Sync Project with Gradle Files** from the Android Studio toolbar so that all dependencies
are available to your app. You can also run the app again to check that the dependencies resolve.

> **In the browser:** Save the file. Saving does the sync. Wait for `BUILD OK` in the Build log.
> This build takes two to three minutes, because the library is compiled into the app for the
> first time. The App preview looks the same, because nothing uses the library yet.

## 4. Display a Questionnaire

In this step, you render a questionnaire in the starter app with the `Questionnaire` composable.

Open `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt`. The `App()` composable already
reads the questionnaire JSON from the resources into `questionnaireJson`, and creates a coroutine
`scope` that you'll use later in this step:

```kotlin
var questionnaireJson by remember { mutableStateOf<String?>(null) }
LaunchedEffect(Unit) {
  questionnaireJson = Res.readBytes("files/questionnaire.json").decodeToString()
}
val scope = rememberCoroutineScope()
```

### Add the imports

This step needs three imports. Find the `// 4 Imports for the Questionnaire composable` comment,
just under the import lines at the top of `App.kt`, and replace it with the following code. The
first line puts the comment back, so the imports end up under it.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 4 Imports for the Questionnaire composable" -->
```kotlin
// 4 Imports for the Questionnaire composable
import dev.ohs.fhir.datacapture.Questionnaire
import dev.ohs.fhir.datacapture.QuestionnaireConfig
import kotlinx.coroutines.launch
```

In Android Studio you can instead let the IDE add them when it prompts you. Either way, the
`Questionnaire` import must come from `dev.ohs.fhir.datacapture`. A different class,
`dev.ohs.fhir.model.r4.Questionnaire`, has the same short name and breaks this step. The
`dev.ohs.fhir.model.r4.QuestionnaireResponse` import that is already in the file is a different
class, and it stays.

### Add the Questionnaire composable

The `Questionnaire` composable renders a JSON encoded FHIR Questionnaire. You can look at the
`questionnaire.json` file if you want, but you don't need to know the structure of a FHIR
Questionnaire, or anything about FHIR, to render one. You'll look more closely at this file later
in the codelab.

1.  Find the `// 4 Replace with code from the codelab to display the questionnaire.` comment in
    `App()`.
2.  You don't need the `Hello World!` text, so delete the `Text(...)` line below the comment. You
    can also delete the `androidx.compose.ui.Alignment` import, which is no longer used.
3.  Add the following code in its place:

    <!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 4 Replace with code from the codelab to display the questionnaire." then="Text(" -->
    ```kotlin
    // 4 Display the questionnaire
    questionnaireJson?.let { questionnaireJson ->
      Questionnaire(
        questionnaireJson = questionnaireJson,
        config = QuestionnaireConfig(showCancelButton = false),
        onSubmit = {},
        onCancel = {},
      )
    }
    ```

The questionnaire appears as soon as `questionnaireJson` has been read. `QuestionnaireConfig`
customizes how the questionnaire is displayed. Here it hides the **Cancel** button, so only the
**Submit** button is shown and `onCancel` can stay empty.

Click **Run** in the Android Studio toolbar. You should see something similar to this:

<p align="left">
<img src="images/image2.png" alt="Questionnaire rendered in the emulator" width="500">
</p>

> **In the browser:** Save `App.kt`, wait for `BUILD OK`, then look at the App preview tab. If the
> build fails, click **Fix imports**.

Move through the questionnaire and enter some answers. The library picks a widget for each
question, such as a text field or a date picker, from the answer type in the FHIR Questionnaire.

That is all you need to render a questionnaire.

### Handle the Submit button

Nothing happens yet when you tap **Submit**. The library calls `onSubmit` when the button is
tapped. Find the line `onSubmit = {},` in the code you just added and replace it with the
following code. Leave the `onCancel = {},` line under it in place.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="onSubmit = {}," -->
```kotlin
onSubmit = { getQuestionnaireResponse ->
  // getQuestionnaireResponse() validates the answers first. If validation fails, the
  // library shows an error dialog and cancels this coroutine.
  scope.launch { submitQuestionnaire(questionnaireJson, getQuestionnaireResponse()) }
},
```

`getQuestionnaireResponse` is a suspend function, so it is called from a coroutine launched in
`scope`. That is why you added the `kotlinx.coroutines.launch` import. It validates the answers
before it returns the response. If any answers are invalid, the library shows a dialog that lists
them and cancels the coroutine, so you don't have to handle validation errors yourself.

The response is passed to `submitQuestionnaire()` at the end of `App.kt`, which is still empty.
You'll fill it in over the next two steps.

Your `App()` composable should now look like this:

```kotlin
@Composable
fun App() {
  val darkTheme = isSystemInDarkTheme()
  MaterialTheme(colorScheme = if (darkTheme) darkColorScheme() else lightColorScheme()) {
    Scaffold(topBar = { AppBar(darkTheme) }) { innerPadding ->
      Box(
        modifier = Modifier.fillMaxSize().padding(innerPadding).consumeWindowInsets(innerPadding)
      ) {
        var questionnaireJson by remember { mutableStateOf<String?>(null) }
        LaunchedEffect(Unit) {
          questionnaireJson = Res.readBytes("files/questionnaire.json").decodeToString()
        }
        val scope = rememberCoroutineScope()

        // 4 Display the questionnaire
        questionnaireJson?.let { questionnaireJson ->
          Questionnaire(
            questionnaireJson = questionnaireJson,
            config = QuestionnaireConfig(showCancelButton = false),
            onSubmit = { getQuestionnaireResponse ->
              // getQuestionnaireResponse() validates the answers first. If validation fails, the
              // library shows an error dialog and cancels this coroutine.
              scope.launch { submitQuestionnaire(questionnaireJson, getQuestionnaireResponse()) }
            },
            onCancel = {},
          )
        }
      }
    }
  }
}
```

The app looks the same as before, and **Submit** still shows nothing, because
`submitQuestionnaire()` is empty. A questionnaire isn't very helpful if you can't see the answers
that users enter, so the next step gets them as a QuestionnaireResponse.

## 5. Get a Questionnaire Response

In this step, you get the answers from the questionnaire as a QuestionnaireResponse.

### Add the import

This step needs one import. In `App.kt`, find the `// 5 Import for the JSON encoder` comment and
replace it with the following code. In Android Studio you can instead let the IDE add it.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 5 Import for the JSON encoder" -->
```kotlin
// 5 Import for the JSON encoder
import kotlinx.serialization.json.Json
```

### Configure the JSON encoder

Find the `// 5.1 Replace with code from the codelab to configure the JSON encoder.` comment above
`App()` and replace it with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 5.1 Replace with code from the codelab to configure the JSON encoder." -->
```kotlin
// 5.1 Configure the JSON encoder
private val json = Json {
  explicitNulls = false
  encodeDefaults = false
}
```

The Kotlin FHIR model classes are `kotlinx.serialization` classes, so a `Json` instance can encode
them to JSON and decode them back. `explicitNulls = false` and `encodeDefaults = false` leave out
empty fields, so the output looks like regular FHIR JSON.

### Print the questionnaire response

Find the `submitQuestionnaire()` function at the end of `App.kt` and replace the
`// 5.2 Replace with code from the codelab to print the questionnaire response.` comment with the
following code. Leave the `// 6 Replace ...` comment under it in place.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 5.2 Replace with code from the codelab to print the questionnaire response." -->
```kotlin
// 5.2 Print the questionnaire response
println("response: ${json.encodeToString(questionnaireResponse)}")
```

The `questionnaireResponse` passed to `submitQuestionnaire()` is a Kotlin FHIR
`QuestionnaireResponse`, which you can use directly or with other Kotlin FHIR libraries. This
codelab encodes it to a JSON string so that you can read it in the log. The `println` output
appears in Logcat on Android, the Xcode console on iOS, the terminal on Desktop and the browser
console on Web.

This prints health data so that you can learn how the library works. A real app must not log
patient data.

Run the app, answer the questions and tap **Submit**. Search Logcat for `response:` to see the
QuestionnaireResponse.

> **In the browser:** Save `App.kt` and wait for `BUILD OK`. In the App preview, fill in the form
> and click **Submit**. Then look at the **Output** tab of the Editor, next to the Build log. It
> shows an entry named `response`, with the JSON laid out for reading. The same output shows in a
> strip at the bottom of the App preview tab.

## 6. Extract FHIR Resources from a QuestionnaireResponse

The questionnaire in the starter project is a simple patient registration flow, so you will likely
want to turn its answers into a [FHIR Patient resource](https://www.hl7.org/fhir/R4/patient.html).
Converting a questionnaire response into FHIR resources is called
[data extraction](https://hl7.org/fhir/uv/sdc/STU4/extraction.html), and the
`TemplateExtractionEngine` class of Kotlin FHIR Data Capture does it for you.

### How the questionnaire describes extraction

A questionnaire must be authored with the information needed to extract data from it. The sample
questionnaire is set up for
[template-based extraction](https://hl7.org/fhir/uv/sdc/STU4/extraction.html#template-extract).
If you open `questionnaire.json`, you'll find:

*   A `Patient` resource with the ID `patient-template` in the `contained` array. This is the
    template for the extracted resource.
*   An `sdc-questionnaire-templateExtract` extension on the questionnaire, which points to the
    template with `#patient-template`.
*   An `sdc-questionnaire-templateExtractValue` extension on each template field that comes from an
    answer. It holds a FHIRPath expression that picks the answer, for example the family name:

    ```
    %resource.repeat(item).where(linkId='PR-name-family').answer.value.first()
    ```

*   Template fields without an extension, such as the identifier `system`, which are copied to the
    extracted resource unchanged.

The questionnaire also has `definition` elements and an `sdc-questionnaire-itemExtractionContext`
extension. These are for
[definition-based extraction](https://hl7.org/fhir/uv/sdc/STU4/extraction.html#definition-extract),
which the library doesn't support, so they are ignored.

You only read `questionnaire.json` in this step. Do not change it.

### Add the imports

This step needs two imports. In `App.kt`, find the `// 6 Imports for extracting FHIR resources`
comment and replace it with the following code.

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 6 Imports for extracting FHIR resources" -->
```kotlin
// 6 Imports for extracting FHIR resources
import dev.ohs.fhir.datacapture.extraction.template.TemplateExtractionEngine
import dev.ohs.fhir.model.r4.Questionnaire as FhirQuestionnaire
```

The second line imports the Kotlin FHIR `Questionnaire` model class. It has the same name as the
`Questionnaire` composable from step 4, so it gets the alias `FhirQuestionnaire`. Copy the line in
full, with its `as FhirQuestionnaire` ending. Android Studio cannot add an alias for you, so add
this line by hand even there.

### Extract a Patient resource

Find the `submitQuestionnaire()` function and replace the
`// 6 Replace with code from the codelab to extract FHIR resources from the questionnaire response.`
comment with the following code:

<!-- codelab-insert file="shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt" replace="// 6 Replace with code from the codelab to extract FHIR resources from the questionnaire response." -->
```kotlin
// 6 Extract FHIR resources from the questionnaire response
val questionnaire = json.decodeFromString<FhirQuestionnaire>(questionnaireJson)
val bundle = TemplateExtractionEngine.extract(questionnaire, questionnaireResponse)
println("extraction result: ${json.encodeToString(bundle)}")
```

`TemplateExtractionEngine.extract()` takes a Kotlin FHIR Questionnaire, which you create by
decoding the questionnaire JSON string, and the QuestionnaireResponse from the previous step. It
returns a transaction [Bundle](https://www.hl7.org/fhir/R4/bundle.html) with the extracted
resources. In this case the Bundle holds a single Patient resource.

Your `submitQuestionnaire()` function should now look like this:

```kotlin
private fun submitQuestionnaire(
  questionnaireJson: String,
  questionnaireResponse: QuestionnaireResponse,
) {
  // 5.2 Print the questionnaire response
  println("response: ${json.encodeToString(questionnaireResponse)}")

  // 6 Extract FHIR resources from the questionnaire response
  val questionnaire = json.decodeFromString<FhirQuestionnaire>(questionnaireJson)
  val bundle = TemplateExtractionEngine.extract(questionnaire, questionnaireResponse)
  println("extraction result: ${json.encodeToString(bundle)}")
}
```

Run the app, submit the questionnaire and search Logcat for `extraction result:` to see the
Bundle. It is a Bundle of type `transaction` that holds one Patient, with the names you typed.

> **In the browser:** Save `App.kt`, wait for `BUILD OK`, then fill in the form and click
> **Submit**. In the **Output** tab, the newest entry, `extraction result`, is on top.

## 7. Add validation and skip logic to the questionnaire

So far the form accepts whatever you type, and it always shows the same questions. In this step
you change both without touching the Kotlin code. Everything you add goes into
`questionnaire.json`. The library reads the file and does the rest.

This is the main idea behind a FHIR Questionnaire. The rules of a form live in the form's own
definition, so the same file behaves the same way in every app that shows it.

You add four rules by hand. At the end of the step you add one more question with a form builder,
a tool that writes the JSON for you.

| Rule | Where it goes | What it does in the app |
|:-----|:--------------|:------------------------|
| A required answer | First Name and Family Name | The form reports an error when a name is empty |
| A lowest allowed value | Date of Birth | A date before the year 1900 is refused |
| Skip logic | A new yes or no question, and a new Phone number question | Phone number is shown only after you answer Yes |
| A pattern the answer must match | Phone number | Anything other than ten digits is refused |

In FHIR the first rule is the `required` element and the third is the `enableWhen` element. The
second and the fourth are extensions, named
[minValue](https://hl7.org/fhir/R4/extension-minvalue.html) and
[regex](https://hl7.org/fhir/R4/extension-regex.html).

Open `shared/src/commonMain/composeResources/files/questionnaire.json`. Use Ctrl+F (Cmd+F on a Mac)
to find each line the steps name.

**Keep every comma.** JSON separates the parts of a list with commas, and one missing or extra
comma breaks the whole file. Each block below already has the commas it needs, so paste it as it
is. How far a line is indented does not matter.

### Make the two names required

1.  Find the line `"linkId": "PR-name-given",`. It belongs to the First Name question.
2.  Click at the end of that line, press Enter and paste this line:

    ```json
    "required": true,
    ```

3.  Find the line `"linkId": "PR-name-family",` and paste the same line under it.

### Set the earliest date of birth

1.  Find the line `"linkId": "PR-birthdate",`.
2.  Click at the end of that line, press Enter and paste this block:

    ```json
    "extension": [
      {
        "url": "http://hl7.org/fhir/StructureDefinition/minValue",
        "valueDate": "1900-01-01"
      }
    ],
    ```

### Add a question that is shown only when it is needed

1.  Find the line `"text": "Date of Birth"`. The line under it holds only `},` and closes the Date
    of Birth question.
2.  Click at the end of that `},` line, press Enter and paste this block. It adds two questions.

    ```json
    {
      "linkId": "PR-has-phone",
      "type": "boolean",
      "text": "Does the patient have a phone number?"
    },
    {
      "linkId": "PR-phone",
      "type": "string",
      "text": "Phone number",
      "required": true,
      "enableWhen": [
        {
          "question": "PR-has-phone",
          "operator": "=",
          "answerBoolean": true
        }
      ],
      "extension": [
        {
          "url": "http://hl7.org/fhir/StructureDefinition/regex",
          "valueString": "^[0-9]{10}$"
        }
      ]
    },
    ```

The first question is a yes or no question. The second one carries the skip logic in
`enableWhen`, which names the question to watch, `PR-has-phone`, and the answer that switches it
on, `true`. The pattern `^[0-9]{10}$` means exactly ten digits. Phone number is required as well,
and that rule applies only while the question is shown.

### Check your changes

The questions from Name down to Phone number now read as follows. The lines above and below them
are unchanged.

```json
{
  "linkId": "PR-name",
  "type": "group",
  "text": "Name",
  "definition": "http://hl7.org/fhir/StructureDefinition/Patient#Patient.name",
  "item": [
    {
      "linkId": "PR-name-given",
      "required": true,
      "definition": "http://hl7.org/fhir/StructureDefinition/Patient#Patient.name.given",
      "type": "string",
      "text": "First Name"
    },
    {
      "linkId": "PR-name-family",
      "required": true,
      "definition": "http://hl7.org/fhir/StructureDefinition/Patient#Patient.name.family",
      "type": "string",
      "text": "Family Name"
    }
  ]
},
{
  "linkId": "PR-birthdate",
  "extension": [
    {
      "url": "http://hl7.org/fhir/StructureDefinition/minValue",
      "valueDate": "1900-01-01"
    }
  ],
  "definition": "http://hl7.org/fhir/StructureDefinition/Patient#Patient.birthDate",
  "type": "date",
  "text": "Date of Birth"
},
{
  "linkId": "PR-has-phone",
  "type": "boolean",
  "text": "Does the patient have a phone number?"
},
{
  "linkId": "PR-phone",
  "type": "string",
  "text": "Phone number",
  "required": true,
  "enableWhen": [
    {
      "question": "PR-has-phone",
      "operator": "=",
      "answerBoolean": true
    }
  ],
  "extension": [
    {
      "url": "http://hl7.org/fhir/StructureDefinition/regex",
      "valueString": "^[0-9]{10}$"
    }
  ]
},
```

### Run it

Run the app again. The questionnaire is packed into the app, so a change to it needs a new build.

> **In the browser:** Save `questionnaire.json` and wait for `BUILD OK`.

1.  Leave the form empty and tap **Submit**. A box named **Errors found** lists First Name and
    Family Name. Tap **Fix questions**. Both fields are now marked in red with the words
    `Missing answer for required field.`
2.  In **Date of Birth**, enter `01011850`. The field turns red and says
    `Minimum value allowed is:1900-01-01`. Enter a date after 1900 and the message goes away.
3.  Under **Does the patient have a phone number?** tap **Yes**. The Phone number question
    appears. Tap **No** and it disappears. Tap **Yes** again.
4.  Enter `123` in **Phone number** and move to another field. The field turns red and says the
    answer does not match the regular expression. Enter ten digits, such as `0712345678`, and the
    message goes away.
5.  Enter a first name and a family name, then tap **Submit**.
6.  Look at the `response:` line in Logcat, or the `response` entry in the **Output** tab. It has
    two new answers, under `PR-has-phone` and `PR-phone`.

Look at the extraction result as well. The Patient has the names and the date of birth, and no
phone number. Extraction copies only what the template inside the questionnaire names, and that
template does not mention the phone yet.

### Add a question with a form builder

Writing JSON by hand works for a small change. A larger change is easier in a form builder, a
drag and drop page where you put a form together visually. You place a question in the form, then
edit its text, its choices and its rules in a settings panel beside it. The form builder writes
the JSON for you.

This part uses the [Aidbox form builder](https://form-builder.aidbox.app/), made by Health
Samurai. It runs in your browser and is free, and it needs an Aidbox account, which is free too.
You use it to add a Gender question with three choices.

The form builder takes your whole questionnaire and gives the whole questionnaire back. It keeps
the `contained` part, which holds the template step 6 uses to extract the Patient, so extraction
keeps working afterwards.

#### Open your questionnaire in the form builder

1.  Open [form-builder.aidbox.app](https://form-builder.aidbox.app/) in a new browser tab.
2.  Click **Sign in** at the top right. Sign in with your Aidbox account, or create one on the
    page that opens. The form builder comes back when you are done.
3.  In your editor, click anywhere in `questionnaire.json`, press Ctrl+A to select all of it and
    Ctrl+C to copy it.
4.  In the form builder, click **Import or convert**. A box opens.
5.  Click in the large grey area of the box, the one that says
    `Or paste Questionnaire json here`, and press Ctrl+V.
6.  Click **Submit**.

The form builder opens your questionnaire. It has three areas.

| Area | Where | What it shows |
|:-----|:------|:--------------|
| **Form elements** | Left | The questions as a list. A question inside a group sits a little to the right of the group. |
| The form | Middle | The form as a person filling it in sees it |
| Settings | Right | The settings of the question you clicked in the list |

You can see the rules you added by hand. First Name and Family Name carry a red star, which marks
a required answer. Click **Date of Birth** in the list and look for **Min** in the settings. It
holds the date you set. Phone number is not in the form in the middle, because its skip logic
hides it until the yes or no question is ticked. The row that shows `PR-name-id-url` is a question
the starter file hides from the form.

#### Add the Gender question

1.  In the **Form elements** list, click **Date of Birth**. A new question goes right under the
    one you clicked.
2.  Click **+ New Item** under the list. A box with the kinds of question opens.
3.  Click **Radio Button**. A row named Radio Button appears under Date of Birth, and its settings
    open on the right.
4.  In **Label**, replace the text with `Gender`.
5.  At the top right of the settings, click the text after **ID**. Replace it with `PR-gender` and
    press Enter. This is the `linkId` of the question.
6.  Scroll down in the settings to **Options**. Each row is one choice, with three boxes named
    **System**, **Code** and **Display**. Fill the row with `http://example.org/gender`, `female`
    and `Female`.
7.  Click **+ Add option** and fill the new row with `http://example.org/gender`, `male` and
    `Male`.
8.  Click **+ Add option** again and fill the new row with `http://example.org/gender`, `other`
    and `Other`.

The form in the middle now shows Gender with three choices under Date of Birth.

![The Gender question open in the Aidbox form builder, with its label, its ID and three options](images/form-builder-question.jpg)

#### Copy the questionnaire back into your file

1.  Click **Questionnaire** in the bar along the bottom of the form builder. A panel opens with the
    whole questionnaire as JSON.
2.  Click the copy button, which is the first of the two small buttons at the right end of that
    panel. The second one saves the JSON as a file instead.
3.  Go back to `questionnaire.json` in your editor. Click anywhere in the file and press Ctrl+A to
    select all of it.
4.  Press Ctrl+V. The questionnaire from the form builder takes the place of the old one.

![The Questionnaire panel open along the bottom of the form builder, with the copy button at its right end](images/form-builder-form.jpg)

The file is the one you had, with the Gender question added under Date of Birth. Find the line
`"text": "Gender"` to see it. The question reads like the block below, maybe with the same lines
in a different order.

```json
{
  "linkId": "PR-gender",
  "type": "choice",
  "text": "Gender",
  "extension": [
    {
      "url": "http://hl7.org/fhir/StructureDefinition/questionnaire-itemControl",
      "valueCodeableConcept": {
        "coding": [
          {
            "system": "http://hl7.org/fhir/ValueSet/questionnaire-item-control",
            "code": "radio-button"
          }
        ]
      }
    }
  ],
  "answerOption": [
    {
      "valueCoding": {
        "system": "http://example.org/gender",
        "code": "female",
        "display": "Female"
      }
    },
    {
      "valueCoding": {
        "system": "http://example.org/gender",
        "code": "male",
        "display": "Male"
      }
    },
    {
      "valueCoding": {
        "system": "http://example.org/gender",
        "code": "other",
        "display": "Other"
      }
    }
  ]
},
```

Three parts of the block do the work. The `type` of `choice` says the answer comes from a list.
Each entry under `answerOption` is one choice, with the `code` that is saved and the `display` text
shown on the form. The `questionnaire-itemControl` extension asks for radio buttons.

The form builder can also add a few lines of its own, such as a title or a
`questionnaire-choiceOrientation` extension, and tidy a few values. None of that affects the app.

#### Run it again

1.  Run the app again. In the browser, save `questionnaire.json` and wait for `BUILD OK`.
2.  A **Gender** question with three choices now sits under Date of Birth.
3.  Choose one, fill in the names and tap **Submit**.
4.  Look at the response. The Gender answer is a `valueCoding` that holds the `code` and the
    `display` of your choice.
5.  Look at the extraction result. The Patient still has the names, which shows the template came
    back from the form builder in working order.

The extraction result has no gender, for the same reason it has no phone number: the template
does not name it.

If the form does not appear, or the questions are not the ones described here, a comma or a
bracket is out of place in `questionnaire.json`. Compare your file with the block under
**Check your changes**, or run `../tools/step 7` (`step 7` in the browser lab) to get a working
version.

## 8. Take it to Android Studio

If you did this codelab in Android Studio, you are already here. You can skim this step. To see
the same code in a browser, run the web target:

```shell
./gradlew :webApp:wasmJsBrowserDevelopmentRun
```

If you did this codelab in the browser, you have built the web version of the app. The code you
wrote is in `commonMain`, so the same code runs unchanged on Android, iOS, desktop and web. A real
app that uses these libraries is built in an IDE such as Android Studio, so this step shows you
how to move there.

1.  Install [Android Studio](https://developer.android.com/studio) on your computer.
2.  Clone the codelabs repository:

    ```shell
    git clone https://github.com/ohs-foundation/codelabs.git
    ```

3.  In Android Studio, select **Open** and choose the `data-capture` folder.
4.  Get your code into the project. Do one of these:
    *   Copy your own files from the lab. In the Explorer of the browser editor, right-click a file
        and select **Download**. Do this for the three files you changed, and put each one at the
        same path in your clone:
        *   `shared/build.gradle.kts`
        *   `shared/src/commonMain/kotlin/dev/ohs/fhir/codelab/App.kt`
        *   `shared/src/commonMain/composeResources/files/questionnaire.json`
    *   Get the finished code. In a terminal, from the `data-capture` folder, run:

        ```shell
        ../tools/step 7
        ```

5.  Select **Sync Project with Gradle Files**.
6.  [Start the Android emulator](https://developer.android.com/studio/run/emulator), or connect an
    Android device. Select the `androidApp` run configuration and click **Run**.
7.  Fill in the form and tap **Submit**. In Logcat, search for `response:` and
    `extraction result:`.

The app on Android shows the same questionnaire, with the same rules, from the same code. You can
also run it on desktop with `./gradlew :desktopApp:run`, or on iOS from Xcode, as described in
step 2.

## 9. Congratulations!

You have used Kotlin FHIR Data Capture to process FHIR questionnaires and responses in your app:

*   Display a Questionnaire
*   Get a Questionnaire Response
*   Extract FHIR Resources from a QuestionnaireResponse
*   Add validation and skip logic to a Questionnaire

That is all you need to get it up and running!

### What we've covered

*   How to add Kotlin FHIR Data Capture to your Kotlin Multiplatform app
*   How to use the `Questionnaire` composable and `TemplateExtractionEngine` to work with FHIR
    questionnaires
*   How `required`, `enableWhen` and the `minValue` and `regex` extensions put the rules of a form
    in the Questionnaire itself

### Next Steps

*   Run the codelab on the other platforms: Android, Desktop, Web and iOS
*   Customize the look and feel of rendered questionnaires with `QuestionnaireConfig`. For
    example, change `showCancelButton = false` to `true` and see what the form gains.
*   Read the [conformance](https://github.com/ohs-foundation/kotlin-fhir-data-capture/blob/main/docs/conformance.md)
    document to see which Questionnaire and SDC features the library supports
*   Apply Kotlin FHIR Data Capture in your own app

## Appendix: the browser lab

### Commands

Type these in the **Terminal** tab of the Editor, under the code, and press Enter.

| Command | What it does |
|:--------|:-------------|
| `step 3` to `step 7` | Puts the code files and the questionnaire in the state they have at the end of that step. Use it to jump to a step, or to get past one that does not build. |
| `step reset` | Puts the code files and the questionnaire back to the starter versions |
| `build` | Builds the app from the files as they were last saved |
| `fix-imports` | Adds the imports the code in `App.kt` needs, and removes the wrong `Questionnaire` import. The **Fix imports** button does the same. |

The `step` commands save your previous files in `.step-backups/` before they change anything.

On Heropa, `./lab-init.sh` and `./lab-init.sh --info` run in the terminal of the lab VM, not in
the Terminal tab of the Editor. If the Terminal tab answers `command not found` for `step`, or
offers to install it, you are in the wrong terminal. Do not install anything.

### Buttons at the bottom of the Editor

| Button | What it does |
|:-------|:-------------|
| **Open app preview** | Opens the App preview tab |
| **Save all** | Saves every open file, so a build starts when something changed |
| **Build now** | Saves every open file and builds the app at once |
| **Guide**, **Build log**, **Output** | Bring back that area if you closed it |
| **Fix imports** | Adds the import lines your code needs |

The App preview tab has a status dot (green when the app matches your code, amber while a build
runs, red when the last build failed), an **Auto refresh** box, a **Refresh** button and an
**Output** strip along the bottom.

### Troubleshooting

| Symptom | Fix |
|:--------|:----|
| You saved a file and the Build log shows no new build | Check the file's tab for a white dot, which means it is not saved. Then click **Build now**, or type `build` in the Terminal. |
| You ran `step` and a file in the Editor looks the same as before | The file had unsaved changes, and the Editor keeps showing those. Close the tab, choose **Don't Save**, and open the file again. |
| The App preview did not change after a build | Check that **Auto refresh** is ticked, or click **Refresh**. Check that the Build log says `BUILD OK` and not `BUILD FAILED`. |
| The App preview is blank | Your browser is too old for this app. Use a current Chrome, Edge, Brave, Firefox or Safari. |
| `Unresolved reference` in the build output | An import is missing or misspelled. Click **Fix imports**, or compare your imports with the ones the step gives. |
| `No parameter with name 'questionnaireJson' found` or `No value passed for parameter 'status'` | `App.kt` imports the wrong `Questionnaire`. Delete `import dev.ohs.fhir.model.r4.Questionnaire` and add `import dev.ohs.fhir.datacapture.Questionnaire`, or click **Fix imports**. |
| `Conflicting import` or `Overload resolution ambiguity` on `Questionnaire` | The import in step 6 needs `as FhirQuestionnaire` at the end. |
| `Unresolved reference 'datacapture'` | Step 3 is not done or not saved. Check the line in `shared/build.gradle.kts`. |
| `Unresolved reference 'Alignment'` | The `Hello World!` line is still in the file. Step 4 replaces it. |
| `Unresolved reference 'json'` | The `// 5.1` code is missing. It creates the value that the `// 5.2` and `// 6` code use. |
| `Expecting` or `Syntax error` | A bracket, brace or quote is missing or extra near the line number in the error. |
| Nothing appears in the Output tab | Click **Submit** again after the app has reloaded. Step 5 must be built for anything to print. The App preview and the Editor must be open in the same browser. |
| After step 7 the form is missing, or the new questions are not there | A comma or a bracket is out of place in `questionnaire.json`. Compare the file with **Check your changes** in step 7, or type `step 7`. |
| **Open app preview** does nothing | The browser blocked the new tab. Allow pop-ups for the lab address, or open the App preview address yourself. |
| The code is in a state you cannot fix | Type `step reset`, or `step` with the number of the last step you finished. |
| On Heropa, the tabs do not load or you lost the password | Run `./lab-init.sh --info` in the terminal of the VM to print the addresses and password again. If the tabs still do not load, run `./lab-init.sh`. It keeps your code. |
