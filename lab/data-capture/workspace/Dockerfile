# Build it from the root of this repository:
#
#   docker build -f lab/data-capture/workspace/Dockerfile .
#
# The learner workspace for the Kotlin FHIR Data Capture codelab.
#
# It holds a JDK, the codelab checkout, a warm Gradle cache and code-server,
# which is VS Code served to a browser. The web target needs no Android SDK
# and no Android Studio.

FROM eclipse-temurin:21-jdk

ARG CODE_SERVER_VERSION=4.145.2
# amd64 or arm64, set by docker build for the machine it builds for.
ARG TARGETARCH

# libatomic1 is needed by the Node.js binary that the Kotlin Gradle plugin
# downloads. Without it the Wasm build stops with exit code 127.
RUN apt-get update \
 && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      ca-certificates curl git inotify-tools less libatomic1 nano vim \
 && curl -fsSL -o /tmp/code-server.deb \
      "https://github.com/coder/code-server/releases/download/v${CODE_SERVER_VERSION}/code-server_${CODE_SERVER_VERSION}_${TARGETARCH}.deb" \
 && DEBIAN_FRONTEND=noninteractive apt-get install -y /tmp/code-server.deb \
 && rm -rf /tmp/code-server.deb /var/lib/apt/lists/*

# One unprivileged account with uid 1000. The base image may already use that
# uid for an account named ubuntu, which is removed first.
RUN (id ubuntu >/dev/null 2>&1 && userdel -r ubuntu || true) \
 && useradd --create-home --uid 1000 --shell /bin/bash learner \
 && chmod 755 /home/learner

USER learner
WORKDIR /home/learner
ENV CODELAB_DIR=/home/learner/codelabs/data-capture

# The codelab, copied from this repository, in a git repository of its own so
# that step reset can return to the starter.
#
# The lab turns on incremental Wasm builds in gradle.properties. A build after
# a small edit then rebuilds only what the edit changed. Kotlin marks the
# switch as experimental. If a build ever gives a stale app, remove that line
# here and the lines that add it again in bin/workspace-entrypoint.
COPY --chown=learner:learner data-capture /home/learner/codelabs/data-capture
RUN cd /home/learner/codelabs \
 && git init -q -b codelab \
 && printf '.vscode/\nkotlin-js-store/\n.step-backups/\nbuild/\n.gradle/\n.kotlin/\nlocal.properties\n' >> .git/info/exclude \
 && printf '\n# Added by the lab. Rebuilds only what an edit changed.\nkotlin.incremental.wasm=true\n' >> data-capture/gradle.properties \
 && git add -A \
 && git -c user.name="Codelab lab" -c user.email="lab@localhost" \
      commit -q -m "The Kotlin FHIR Data Capture codelab starter"

COPY --chmod=755 tools/step /usr/local/bin/step

# Warm the Gradle cache. The finished codelab is built first so everything it
# pulls in is already downloaded. The starter is built last so the App preview
# tab shows it as soon as the lab starts.
RUN cd "$CODELAB_DIR" \
 && step 7 >/dev/null \
 && ./gradlew --no-daemon --console=plain -q :webApp:wasmJsBrowserDevelopmentExecutableDistribution \
 && step reset >/dev/null \
 && rm -rf .step-backups \
 && ./gradlew --no-daemon --console=plain -q :webApp:wasmJsBrowserDevelopmentExecutableDistribution \
 && { test -z "$(git status --porcelain)" || { git status --porcelain; exit 1; }; }

# Kotlin colouring for the editor. It is a grammar only, with no language
# server, so it costs no memory.
RUN code-server --install-extension mathiasfrohlich.Kotlin

COPY --chown=learner:learner lab/data-capture/workspace/ide/settings.json /home/learner/.local/share/code-server/User/settings.json
COPY --chown=learner:learner lab/data-capture/workspace/ide/bashrc        /home/learner/.bashrc.codelab
RUN echo '. ~/.bashrc.codelab' >> /home/learner/.bashrc

# The guide extension opens the course manual beside the code. The JDK's jar
# tool makes the VSIX package, which is a plain zip file. The package is kept
# so the entry point can install it into a volume made by an older image.
USER root
COPY lab/data-capture/workspace/ide/codelab-guide /opt/codelab/guide-ext
RUN jar --create --no-manifest --file /opt/codelab/codelab-guide.vsix -C /opt/codelab/guide-ext . \
 && chmod 644 /opt/codelab/codelab-guide.vsix \
 && mkdir -p /opt/codelab/guide
USER learner
RUN code-server --install-extension /opt/codelab/codelab-guide.vsix

# A second copy of the editor settings, outside the home folder. The entry
# point uses it to bring a volume made by an older image up to date.
COPY lab/data-capture/workspace/ide/settings.json /opt/codelab/settings.json

COPY --chmod=755 lab/data-capture/workspace/bin/ /usr/local/bin/

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/workspace-entrypoint"]
