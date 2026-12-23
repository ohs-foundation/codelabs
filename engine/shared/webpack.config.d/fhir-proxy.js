// The web app calls the FHIR server at /fhir/ on its own address. Forward that path to the
// HAPI FHIR server that `docker compose up -d` starts on port 8080.
config.devServer = config.devServer || {};
config.devServer.proxy = [
  { context: ["/fhir"], target: "http://localhost:8080", changeOrigin: true },
];
