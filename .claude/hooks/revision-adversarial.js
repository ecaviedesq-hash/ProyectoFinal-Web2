const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..", "..");
const prohibido = /service_role|SERVICE_ROLE/;
const hallazgos = [];

function caminar(dir) {
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entrada.name === "node_modules" || entrada.name === ".git") continue;
    const completo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) caminar(completo);
    else if (/\.(js|html|css|md|sql|json|example)$/.test(entrada.name)) {
      const texto = fs.readFileSync(completo, "utf8");
      if (prohibido.test(texto) && !completo.endsWith(`${path.sep}revision-adversarial.js`) && !completo.endsWith(`${path.sep}AGENTS.md`) && !completo.endsWith(`${path.sep}README.md`) && !completo.endsWith(".env.example")) {
        hallazgos.push(`Aparece service_role en ${path.relative(raiz, completo)}.`);
      }
    }
  }
}

caminar(raiz);

const agents = fs.readFileSync(path.join(raiz, "AGENTS.md"), "utf8");
if (!agents.includes("DESIGN.md")) hallazgos.push("AGENTS.md no obliga a leer DESIGN.md antes de la interfaz.");

const specs = path.join(raiz, "docs", "specs");
if (fs.existsSync(specs)) {
  for (const nombre of fs.readdirSync(specs)) {
    if (!nombre.endsWith(".md")) continue;
    const texto = fs.readFileSync(path.join(specs, nombre), "utf8");
    if (!texto.includes("DADO") || !texto.includes("ENTONCES")) {
      hallazgos.push(`${nombre} no tiene criterios DADO / ENTONCES.`);
    }
  }
}

console.log("Revisión adversarial");
if (!hallazgos.length) {
  console.log("Sin hallazgos que bloqueen: no hay service_role en el código, AGENTS.md apunta a DESIGN.md y las specs tienen criterios.");
  console.log("Preguntas que igual hay que responder antes de dar por cerrada una spec:");
  console.log("- ¿Un estudiante puede ver una tarea que no es suya?");
  console.log("- ¿Se puede confirmar con un paso sin marcar?");
  console.log("- ¿Un cambio sin conexión queda guardado?");
  console.log("- ¿El color nuevo está en DESIGN.md sección 5?");
  process.exit(0);
}

console.error(hallazgos.join("\n"));
process.exit(2);
