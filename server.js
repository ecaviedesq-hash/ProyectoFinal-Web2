const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function cargarEntorno() {
  const ruta = path.join(__dirname, ".env.local");
  if (!fs.existsSync(ruta)) return;
  for (const linea of fs.readFileSync(ruta, "utf8").split(/\r?\n/)) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;
    const corte = limpia.indexOf("=");
    if (corte < 1) continue;
    const clave = limpia.slice(0, corte).trim();
    if (!process.env[clave]) process.env[clave] = limpia.slice(corte + 1).trim();
  }
}

cargarEntorno();

const puerto = Number(process.env.PORT) || 8777;
const host = "0.0.0.0";
const raiz = __dirname;
const archivoDatos = path.join(raiz, "data", "evento.json");
const sesiones = new Map();
const tipos = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".md": "text/plain; charset=utf-8"
};

function isoQuito(ms) {
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const hora = partes.hour === "24" ? "00" : partes.hour;
  return `${partes.year}-${partes.month}-${partes.day}T${hora}:${partes.minute}:${partes.second}-05:00`;
}

function en(minutos) {
  return isoQuito(Date.now() + minutos * 60000);
}

function hashClave(clave, sal) {
  return crypto.scryptSync(clave, sal, 32).toString("hex");
}

function cuenta(id, nombre, rol, clave, extra = {}) {
  const sal = crypto.randomBytes(16).toString("hex");
  return {
    id,
    nombre,
    rol,
    sal,
    claveHash: hashClave(clave, sal),
    correo: extra.correo || "",
    debeCambiarClave: Boolean(extra.debeCambiarClave)
  };
}

function semilla() {
  const marca = (por, minutos) => ({ por, en: en(minutos) });
  return {
    personas: [
      cuenta("admin", "Administrador", "admin", "turno-admin"),
      cuenta("camila", "Camila Ruiz", "estudiante", "camila-2027"),
      cuenta("diego", "Diego Mora", "estudiante", "diego-2027"),
      cuenta("mateo", "Mateo Lema", "estudiante", "mateo-2027"),
      cuenta("andres", "Andrés Vela", "estudiante", "andres-2027"),
      cuenta("sofia", "Sofía Navarro", "estudiante", "sofia-2027")
    ],
    tareas: [
      {
        id: "mesa",
        titulo: "Montar la mesa de registro",
        lugar: "Salon azul",
        limite: en(-90),
        responsables: [],
        confirmada: null,
        observacion: "",
        pasos: [
          { id: "m1", texto: "Armar el mantel", marca: marca("Lucía Paredes", -180) },
          { id: "m2", texto: "Colocar las escarapelas", marca: null },
          { id: "m3", texto: "Probar la impresora de gafetes", marca: null }
        ]
      },
      {
        id: "jurado",
        titulo: "Recibir al jurado en la entrada principal",
        lugar: "Teatro Calderon de la barca",
        limite: en(20),
        responsables: ["Camila Ruiz", "Diego Mora"],
        confirmada: null,
        observacion: "Llegan por la puerta lateral.",
        pasos: [
          { id: "j1", texto: "Tener listas las credenciales", marca: marca("Camila Ruiz", -40) },
          { id: "j2", texto: "Acompañar al jurado hasta el teatro", marca: null }
        ]
      },
      {
        id: "sonido",
        titulo: "Probar el sonido del teatro",
        lugar: "Teatro Shakeaspeare",
        limite: en(180),
        responsables: ["Camila Ruiz"],
        confirmada: null,
        observacion: "",
        pasos: [
          { id: "s1", texto: "Encender la consola", marca: marca("Camila Ruiz", -50) },
          { id: "s2", texto: "Hacer la prueba de micrófono", marca: marca("Camila Ruiz", -35) }
        ]
      },
      {
        id: "pitch",
        titulo: "Abrir la sala de pitch",
        lugar: "Salon azul",
        limite: en(240),
        responsables: ["Camila Ruiz", "Mateo Lema"],
        confirmada: null,
        observacion: "",
        pasos: [
          { id: "p1", texto: "Confirmar sillas y mesas", marca: marca("Mateo Lema", -30) },
          { id: "p2", texto: "Probar micrófono y proyector", marca: null },
          { id: "p3", texto: "Colocar la señalética de la puerta", marca: null }
        ]
      },
      {
        id: "cafe",
        titulo: "Abrir la estación de café",
        lugar: "Casa Blanca",
        limite: en(360),
        responsables: ["Mateo Lema", "Andrés Vela"],
        confirmada: null,
        observacion: "",
        pasos: [
          { id: "cf1", texto: "Llenar los termos", marca: null },
          { id: "cf2", texto: "Poner vasos y azúcar", marca: null }
        ]
      },
      {
        id: "kits",
        titulo: "Entregar kits de bienvenida al staff",
        lugar: "Potion Interno da vinci",
        limite: en(-30),
        responsables: ["Andrés Vela"],
        confirmada: marca("Andrés Vela", -70),
        observacion: "",
        pasos: [
          { id: "k1", texto: "Contar los kits", marca: marca("Andrés Vela", -100) },
          { id: "k2", texto: "Entregarlos en la mesa de staff", marca: marca("Andrés Vela", -70) }
        ]
      },
      {
        id: "cronograma",
        titulo: "Publicar el cronograma de la pared",
        lugar: "Casa Blanca",
        limite: en(-120),
        responsables: ["Andrés Vela"],
        confirmada: marca("Andrés Vela", -40),
        observacion: "",
        pasos: [
          { id: "c1", texto: "Imprimir la hoja del día", marca: marca("Andrés Vela", -150) },
          { id: "c2", texto: "Pegarla en la pared de la entrada", marca: marca("Andrés Vela", -40) }
        ]
      }
    ],
    historial: [
      { en: en(-40), quien: "Andrés Vela", tareaId: "cronograma", texto: "Confirmó la tarea después de la hora límite." },
      { en: en(-70), quien: "Andrés Vela", tareaId: "kits", texto: "Confirmó la tarea." },
      { en: en(-40), quien: "Camila Ruiz", tareaId: "jurado", texto: "Marcó «Tener listas las credenciales»." },
      { en: en(-35), quien: "Camila Ruiz", tareaId: "sonido", texto: "Marcó «Hacer la prueba de micrófono»." }
    ]
  };
}

function leerDatos() {
  if (!fs.existsSync(archivoDatos)) {
    fs.mkdirSync(path.dirname(archivoDatos), { recursive: true });
    const datos = semilla();
    fs.writeFileSync(archivoDatos, JSON.stringify(datos, null, 2));
    return asegurarRevision(datos);
  }
  return asegurarRevision(JSON.parse(fs.readFileSync(archivoDatos, "utf8")));
}

function asegurarRevision(datos) {
  const defs = [
    ["ADMIN_CORREO", "ADMIN_CLAVE", "ADMIN_NOMBRE", "admin", "revision-admin", "Administrador de revisión"],
    ["STAFF_CORREO", "STAFF_CLAVE", "STAFF_NOMBRE", "estudiante", "revision-staff", "Staff de revisión"]
  ];
  let cambio = false;
  for (const [envCorreo, envClave, envNombre, rol, id, nombreBase] of defs) {
    const correo = String(process.env[envCorreo] || "").trim().toLowerCase();
    const clave = String(process.env[envClave] || "");
    if (!correo || !clave) continue;
    const nombre = String(process.env[envNombre] || nombreBase).trim();
    if (!datos.personas.some((p) => (p.correo || "").toLowerCase() === correo)) {
      datos.personas.push(cuenta(id, nombre, rol, clave, { correo, debeCambiarClave: false }));
      cambio = true;
    }
    if (rol === "estudiante") {
      for (const tareaId of ["cafe", "sonido"]) {
        const tarea = datos.tareas.find((t) => t.id === tareaId);
        if (tarea && !tarea.responsables.includes(nombre)) {
          tarea.responsables.push(nombre);
          cambio = true;
        }
      }
    }
  }
  if (cambio) escribirDatos(datos);
  return datos;
}

function escribirDatos(datos) {
  fs.mkdirSync(path.dirname(archivoDatos), { recursive: true });
  fs.writeFileSync(archivoDatos, JSON.stringify(datos, null, 2));
}

function personaPublica(persona, verClave) {
  const publica = {
    id: persona.id,
    nombre: persona.nombre,
    rol: persona.rol,
    correo: persona.correo || "",
    debeCambiarClave: Boolean(persona.debeCambiarClave)
  };
  if (verClave && persona.claveTemporal) publica.claveTemporal = persona.claveTemporal;
  return publica;
}

function estadoPublico(datos, usuario) {
  const tareas = usuario.rol === "admin"
    ? datos.tareas
    : datos.tareas.filter((t) => t.responsables.includes(usuario.nombre));
  const ids = new Set(tareas.map((t) => t.id));
  const personas = usuario.rol === "admin" ? datos.personas : datos.personas.filter((p) => p.id === usuario.id);
  return {
    personas: personas.map((p) => personaPublica(p, usuario.rol === "admin")),
    tareas,
    historial: datos.historial.filter((h) => usuario.rol === "admin" || ids.has(h.tareaId))
  };
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    const trozos = [];
    let tamano = 0;
    req.on("data", (trozo) => {
      tamano += trozo.length;
      if (tamano > 1_000_000) {
        reject(Object.assign(new Error("El pedido es demasiado grande"), { status: 413 }));
        req.destroy();
        return;
      }
      trozos.push(trozo);
    });
    req.on("end", () => {
      if (!trozos.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(trozos).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("El pedido no es JSON"), { status: 400 }));
      }
    });
  });
}

function cookie(req, nombre) {
  const encabezado = req.headers.cookie || "";
  const par = encabezado.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${nombre}=`));
  return par ? decodeURIComponent(par.slice(nombre.length + 1)) : "";
}

function usuarioDe(req) {
  const token = cookie(req, "sesion");
  const sesion = sesiones.get(token);
  if (!sesion || sesion.expira < Date.now()) {
    if (token) sesiones.delete(token);
    return null;
  }
  return leerDatos().personas.find((p) => p.id === sesion.usuarioId) || null;
}

function enviar(res, codigo, dato, extra) {
  res.writeHead(codigo, { "Content-Type": "application/json; charset=utf-8", ...extra });
  res.end(JSON.stringify(dato));
}

function fallo(error) {
  const status = error.status || 500;
  return { status, cuerpo: { error: error.message || "No se pudo completar" } };
}

function aplicarEstado(usuario, cuerpo) {
  if (!Array.isArray(cuerpo.tareas) || !Array.isArray(cuerpo.historial)) {
    throw Object.assign(new Error("Faltan las tareas o el historial"), { status: 400 });
  }
  const actual = leerDatos();
  if (usuario.rol === "admin") {
    actual.tareas = cuerpo.tareas;
    actual.historial = cuerpo.historial;
    escribirDatos(actual);
    return actual;
  }
  const propias = new Set(actual.tareas.filter((t) => t.responsables.includes(usuario.nombre)).map((t) => t.id));
  for (const tarea of cuerpo.tareas) {
    if (!propias.has(tarea.id)) continue;
    const previa = actual.tareas.find((t) => t.id === tarea.id);
    if (tarea.titulo !== previa.titulo || tarea.lugar !== previa.lugar || tarea.limite !== previa.limite || JSON.stringify(tarea.responsables) !== JSON.stringify(previa.responsables)) {
      throw Object.assign(new Error("Solo un administrador cambia la ficha"), { status: 403 });
    }
    if (!Array.isArray(tarea.pasos) || tarea.pasos.length !== previa.pasos.length) {
      throw Object.assign(new Error("Solo un administrador cambia los pasos"), { status: 403 });
    }
    tarea.pasos.forEach((paso, i) => {
      if (paso.id !== previa.pasos[i].id || paso.texto !== previa.pasos[i].texto) {
        throw Object.assign(new Error("Un paso marcado no se edita"), { status: 403 });
      }
      const antes = previa.pasos[i].marca;
      const despues = paso.marca || null;
      const cambio = JSON.stringify(antes) !== JSON.stringify(despues);
      if (cambio && despues && despues.por !== usuario.nombre) {
        throw Object.assign(new Error("La marca queda a tu nombre"), { status: 403 });
      }
    });
    if (previa.confirmada && !tarea.confirmada) {
      throw Object.assign(new Error("Solo un administrador reabre la tarea"), { status: 403 });
    }
    if (!previa.confirmada && tarea.confirmada) {
      if (tarea.confirmada.por !== usuario.nombre || tarea.pasos.some((p) => !p.marca)) {
        throw Object.assign(new Error("Falta un paso por marcar"), { status: 403 });
      }
    }
    previa.pasos = previa.pasos.map((paso, i) => ({ ...paso, marca: tarea.pasos[i].marca || null }));
    previa.confirmada = tarea.confirmada || null;
    previa.observacion = typeof tarea.observacion === "string" ? tarea.observacion : "";
  }
  const ya = new Set(actual.historial.map((h) => `${h.en}|${h.quien}|${h.tareaId}|${h.texto}`));
  const nuevos = cuerpo.historial.filter((h) => !ya.has(`${h.en}|${h.quien}|${h.tareaId}|${h.texto}`));
  for (const evento of nuevos) {
    if (evento.quien !== usuario.nombre || !propias.has(evento.tareaId)) {
      throw Object.assign(new Error("Ese movimiento no es tuyo"), { status: 403 });
    }
  }
  actual.historial = [...nuevos, ...actual.historial];
  escribirDatos(actual);
  return actual;
}

async function api(req, res, ruta) {
  if (req.method === "POST" && ruta === "/api/sesion") {
    const cuerpo = await leerCuerpo(req);
    const datos = leerDatos();
    const entrada = String(cuerpo.nombre || cuerpo.correo || "").trim().toLowerCase();
    const persona = datos.personas.find((p) => p.nombre.toLowerCase() === entrada || (p.correo || "").toLowerCase() === entrada);
    const clave = String(cuerpo.clave || "");
    if (!persona || hashClave(clave, persona.sal) !== persona.claveHash) {
      enviar(res, 401, { error: "El nombre o la contraseña no coinciden." });
      return;
    }
    const token = crypto.randomBytes(24).toString("hex");
    sesiones.set(token, { usuarioId: persona.id, expira: Date.now() + 12 * 60 * 60 * 1000 });
    enviar(res, 200, personaPublica(persona, false), {
      "Set-Cookie": `sesion=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`
    });
    return;
  }

  if (req.method === "DELETE" && ruta === "/api/sesion") {
    sesiones.delete(cookie(req, "sesion"));
    enviar(res, 200, { ok: true }, { "Set-Cookie": "sesion=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" });
    return;
  }

  const usuario = usuarioDe(req);
  if (!usuario) {
    enviar(res, 401, { error: "Entra con tu cuenta." });
    return;
  }

  if (req.method === "GET" && ruta === "/api/sesion") {
    enviar(res, 200, personaPublica(usuario, false));
    return;
  }

  if (req.method === "GET" && ruta === "/api/estado") {
    enviar(res, 200, estadoPublico(leerDatos(), usuario));
    return;
  }

  if (req.method === "PUT" && ruta === "/api/estado") {
    const cuerpo = await leerCuerpo(req);
    const actual = aplicarEstado(usuario, cuerpo);
    enviar(res, 200, estadoPublico(actual, usuario));
    return;
  }

  if (req.method === "POST" && ruta === "/api/usuarios") {
    if (usuario.rol !== "admin") {
      enviar(res, 403, { error: "Solo un administrador crea cuentas." });
      return;
    }
    const cuerpo = await leerCuerpo(req);
    const nombre = String(cuerpo.nombre || "").trim().replace(/\s+/g, " ");
    const datos = leerDatos();
    if (!nombre) {
      enviar(res, 400, { error: "Escribe el nombre. Sin él no se puede crear la cuenta." });
      return;
    }
    if (datos.personas.some((p) => p.nombre.toLowerCase() === nombre.toLowerCase())) {
      enviar(res, 400, { error: "Esa persona ya está registrada." });
      return;
    }
    const correo = String(cuerpo.correo || "").trim().toLowerCase();
    if (!correo.includes("@") || correo.startsWith("@") || correo.endsWith("@")) {
      enviar(res, 400, { error: "Escribe el correo. Sin él no se puede entrar." });
      return;
    }
    if (datos.personas.some((p) => (p.correo || "").toLowerCase() === correo)) {
      enviar(res, 400, { error: "Ese correo ya está registrado." });
      return;
    }
    const clave = `staff-${crypto.randomInt(1000, 10000)}`;
    const nueva = cuenta(`u-${Date.now()}`, nombre, "estudiante", clave, { correo, debeCambiarClave: true });
    nueva.claveTemporal = clave;
    datos.personas.push(nueva);
    escribirDatos(datos);
    enviar(res, 201, { persona: personaPublica(nueva, true), personas: datos.personas.map((p) => personaPublica(p, true)) });
    return;
  }

  if (req.method === "POST" && ruta === "/api/clave") {
    const cuerpo = await leerCuerpo(req);
    const nueva = String(cuerpo.clave || "");
    if (nueva.length < 8) {
      enviar(res, 400, { error: "La contraseña nueva tiene al menos 8 caracteres." });
      return;
    }
    const datos = leerDatos();
    const persona = datos.personas.find((p) => p.id === usuario.id);
    if (!persona.debeCambiarClave && hashClave(String(cuerpo.actual || ""), persona.sal) !== persona.claveHash) {
      enviar(res, 400, { error: "La contraseña actual no coincide." });
      return;
    }
    persona.sal = crypto.randomBytes(16).toString("hex");
    persona.claveHash = hashClave(nueva, persona.sal);
    persona.debeCambiarClave = false;
    delete persona.claveTemporal;
    escribirDatos(datos);
    enviar(res, 200, personaPublica(persona, false));
    return;
  }

  if (req.method === "POST" && ruta === "/api/restablecer") {
    if (usuario.rol !== "admin") {
      enviar(res, 403, { error: "Solo un administrador restablece la contraseña." });
      return;
    }
    const cuerpo = await leerCuerpo(req);
    const datos = leerDatos();
    const persona = datos.personas.find((p) => p.id === cuerpo.id);
    if (!persona || persona.rol === "admin") {
      enviar(res, 400, { error: "Elige una cuenta de staff." });
      return;
    }
    const clave = `staff-${crypto.randomInt(1000, 10000)}`;
    persona.sal = crypto.randomBytes(16).toString("hex");
    persona.claveHash = hashClave(clave, persona.sal);
    persona.claveTemporal = clave;
    persona.debeCambiarClave = true;
    escribirDatos(datos);
    enviar(res, 200, { persona: personaPublica(persona, true), personas: datos.personas.map((p) => personaPublica(p, true)) });
    return;
  }

  if (req.method === "DELETE" && ruta === "/api/usuarios") {
    if (usuario.rol !== "admin") {
      enviar(res, 403, { error: "Solo un administrador saca a alguien del staff." });
      return;
    }
    const cuerpo = await leerCuerpo(req);
    const datos = leerDatos();
    const persona = datos.personas.find((p) => p.id === cuerpo.id);
    if (!persona || persona.rol === "admin") {
      enviar(res, 400, { error: "Elige una cuenta de staff." });
      return;
    }
    datos.personas = datos.personas.filter((p) => p.id !== persona.id);
    for (const tarea of datos.tareas) {
      tarea.responsables = tarea.responsables.filter((nombre) => nombre !== persona.nombre);
    }
    datos.historial.unshift({
      en: isoQuito(Date.now()),
      quien: usuario.nombre,
      tareaId: datos.tareas[0] ? datos.tareas[0].id : "mesa",
      texto: `Sacó a ${persona.nombre} del staff. Lo que marcó sigue con su nombre.`
    });
    escribirDatos(datos);
    enviar(res, 200, estadoPublico(datos, usuario));
    return;
  }

  enviar(res, 404, { error: "No existe" });
}

const servidor = http.createServer((req, res) => {
  const ruta = decodeURIComponent(req.url.split("?")[0]);
  if (ruta.startsWith("/api/")) {
    api(req, res, ruta).catch((error) => {
      const respuesta = fallo(error);
      if (!res.headersSent) enviar(res, respuesta.status, respuesta.cuerpo);
    });
    return;
  }
  const relativo = ruta === "/" ? "index.html" : ruta.replace(/^\/+/, "");
  if (relativo.startsWith("data/") || relativo.startsWith("data\\") || relativo.startsWith(".")) {
    res.writeHead(403);
    res.end("No permitido");
    return;
  }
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

servidor.listen(puerto, host, () => {
  leerDatos();
  console.log(`http://127.0.0.1:${puerto}/`);
});
