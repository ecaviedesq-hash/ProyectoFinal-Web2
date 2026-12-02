const http = require("http");
const fs = require("fs");
const path = require("path");

const puerto = Number(process.env.PORT) || 8777;
const raiz = __dirname;
const tipos = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".md": "text/plain; charset=utf-8"
};

const servidor = http.createServer((req, res) => {
  const pedido = decodeURIComponent(req.url.split("?")[0]);
  const relativo = pedido === "/" ? "index.html" : pedido.replace(/^\/+/, "");
  const archivo = path.normalize(path.join(raiz, relativo));
  if (archivo !== raiz && !archivo.startsWith(raiz + path.sep)) {
    res.writeHead(403);
    res.end("No permitido");
    return;
  }
  fs.readFile(archivo, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("No encontrado");
      return;
    }
    res.writeHead(200, { "Content-Type": tipos[path.extname(archivo)] || "application/octet-stream" });
    res.end(data);
  });
});

servidor.listen(puerto, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${puerto}/`);
});
