# OHS Foundation codelabs

Step-by-step codelabs for building with the Open Health Stack Foundation libraries.

| Codelab | What you build | Start here |
|---|---|---|
| [Kotlin FHIR Data Capture](data-capture/) | A Kotlin Multiplatform app that shows a FHIR Questionnaire, collects the answers and extracts FHIR resources from them | [data-capture/README.md](data-capture/README.md) |
| [Kotlin FHIR Engine](engine/) | A Kotlin Multiplatform app that keeps patients in a local FHIR store, syncs them with a FHIR server and runs a workflow | [engine/README.md](engine/README.md) |

## Three ways to do a codelab

Every codelab is one project and one manual. You write the same code whichever way you
choose, because it lives in shared Kotlin Multiplatform code that runs unchanged on Android,
iOS, desktop and the web.

| Way | You need | Best for |
|---|---|---|
| **Android Studio** | Android Studio, and Docker for the Engine codelab's FHIR server | Developers who will build apps with the libraries |
| **In the browser, with GitHub Codespaces** | A web browser and a GitHub account. It is free within GitHub's monthly allowance for personal accounts. | Trying a codelab with nothing to install |
| **In the browser, on your own computer** | Docker | Working offline from a codespace, or without a GitHub account |

Organisers who run a course can also put the browser lab on [Heropa](heropa/README.md).

Open a codelab in Codespaces:

- [Kotlin FHIR Data Capture](https://codespaces.new/ohs-foundation/codelabs?devcontainer_path=.devcontainer/data-capture/devcontainer.json)
- [Kotlin FHIR Engine](https://codespaces.new/ohs-foundation/codelabs?devcontainer_path=.devcontainer/engine/devcontainer.json)

The browser lab gives you an editor, a build that runs on every save, and the app in a
second browser tab. Each codelab ends with a step that takes your code into Android Studio.

## Get the code

```shell
git clone https://github.com/ohs-foundation/codelabs.git
```

Then open the codelab's folder, such as `data-capture`, in Android Studio, and follow its
README.

## If you fall behind

Each codelab has a `solutions/step-N/` folder with the code as it stands at the end of
step N. From a codelab folder, `../tools/step N` puts your code at the end of step N and
`../tools/step reset` takes it back to the starter. The files it replaces are saved in
`.step-backups/` first.

## Repository layout

| Path | What it holds |
|---|---|
| `data-capture/`, `engine/` | The codelabs. Each is a Kotlin Multiplatform project with its manual as `README.md` and its step solutions in `solutions/`. |
| `tools/` | `step`, and `check-solutions`, which CI uses to compile the starter and every step |
| `lab/` | The browser lab: one workspace image, nginx front and start script for each codelab. See [lab/README.md](lab/README.md). |
| `.devcontainer/` | The Codespaces setup for each codelab |
| `heropa/` | Running the browser lab on Heropa. See [heropa/README.md](heropa/README.md). |

## Contributing

Each codelab depends on the published libraries from Maven Central, not on their source.
To move a codelab to a new library version, change the version in the codelab's
`gradle/libs.versions.toml` or in the step that adds it, and in every `solutions/step-N/`
file that has it, and update the manual to match. CI compiles the starter and every step.

The browser lab was first built by Simon Njoroge in `qiarie/heropa-data-capture-codelab`
and `qiarie/heropa-fhir-engine-codelab`.
