const fs = require("fs");
const path = require("path");

function leerEntrada() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function archivos(texto, argv) {
  const lista = argv.slice(2);
  const vistos = texto.match(/docs\/specs\/\d{2}-[a-z0-9-]+\.md/g) || [];
  return [...new Set([...lista, ...vistos])];
}

function revisar(archivo) {
  if (!fs.existsSync(archivo)) return `${archivo}: no existe`;
  const texto = fs.readFileSync(archivo, "utf8");
  const faltan = ["## Historia", "## Reglas", "DADO", "CUANDO", "ENTONCES", "## Verificación", "## Pendientes"]
    .filter((marca) => !texto.includes(marca));
  if (!/R\d+/.test(texto)) faltan.push("una regla R del PRD");
  return faltan.length ? `${archivo}: falta ${faltan.join(", ")}` : "";
}

const problemas = archivos(leerEntrada(), process.argv)
  .filter((archivo) => /docs[\\/]specs[\\/]\d{2}-[^\\/]+\.md$/.test(archivo.replaceAll("\\", "/")))
  .map((archivo) => revisar(path.normalize(archivo)))
  .filter(Boolean);

if (problemas.length) {
  console.error(problemas.join("\n"));
  process.exit(2);
}
process.exit(0);
