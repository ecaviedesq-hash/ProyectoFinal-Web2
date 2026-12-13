const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const raiz = path.join(__dirname, "..");

function memoria() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
    removeItem: (k) => datos.delete(k)
  };
}

function cargar(location, fetch) {
  const contexto = {
    console,
    fetch,
    localStorage: memoria(),
    sessionStorage: memoria(),
    location,
    URLSearchParams,
    URL,
    crypto,
    Intl,
    Date,
    JSON,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Math,
    Error,
    Promise,
    BigInt,
    Uint8Array,
    parseInt,
    decodeURIComponent,
    atob,
    Headers
  };
  vm.createContext(contexto);
  vm.runInContext(fs.readFileSync(path.join(raiz, "almacen.js"), "utf8"), contexto);
  vm.runInContext(fs.readFileSync(path.join(raiz, "nube.js"), "utf8"), contexto);
  vm.runInContext("this.almacen = almacen;", contexto);
  return contexto;
}

function respuesta(status, cuerpo, tipo = "application/json") {
  const texto = cuerpo == null ? "" : JSON.stringify(cuerpo);
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: { get: (nombre) => (nombre.toLowerCase() === "content-type" ? tipo : "") },
    text: async () => texto,
    json: async () => JSON.parse(texto || "null")
  };
}

function extraer(src, nombre) {
  const inicio = src.indexOf(`function ${nombre}(`);
  if (inicio < 0) throw new Error(`No está ${nombre}`);
  let nivel = 0;
  for (let i = src.indexOf("{", inicio); i < src.length; i += 1) {
    if (src[i] === "{") nivel += 1;
    else if (src[i] === "}") {
      nivel -= 1;
      if (nivel === 0) return src.slice(inicio, i + 1);
    }
  }
  throw new Error(`No cierra ${nombre}`);
}

async function pruebaModos() {
  const github = cargar({ hostname: "ecaviedesq-hash.github.io", protocol: "https:", search: "", hash: "" }, async () => {
    throw new Error("GitHub Pages no debe pedir la configuración");
  });
  await github.almacen.preparar();
  assert.strictEqual(github.almacen.modo, "navegador");

  const local = cargar({ hostname: "127.0.0.1", protocol: "http:", search: "", hash: "" }, async (url) => {
    if (String(url).includes("/api/config")) return respuesta(404, { error: "Supabase no está configurado" });
    if (String(url).includes("/api/sesion")) return respuesta(401, { error: "Entra con tu cuenta." });
    throw new Error(`URL inesperada ${url}`);
  });
  await local.almacen.preparar();
  assert.strictEqual(local.almacen.modo, "servidor");

  const caido = cargar({ hostname: "127.0.0.1", protocol: "http:", search: "", hash: "" }, async (url) => {
    if (String(url).includes("/api/config")) return respuesta(404, { error: "no" });
    if (String(url).includes("/api/sesion")) return respuesta(404, { error: "No existe" });
    throw new Error(url);
  });
  await caido.almacen.preparar();
  assert.strictEqual(caido.almacen.modo, "navegador");
}

function mundo(rol) {
  const llamadas = [];
  const adminId = "8fce4f29-79c3-46c0-916c-6897c889d7c5";
  const staffId = "e4203047-000e-4a4d-a4bb-e8d254f1a0d3";
  const yo = rol === "admin" ? adminId : staffId;
  const estado = {
    perfiles: [
      { id: adminId, nombre: "Administrador", rol: "admin" },
      { id: staffId, nombre: "Staff", rol: "estudiante" }
    ],
    tareas: []
  };
  const fetch = async (url, opciones = {}) => {
    const destino = String(url);
    const metodo = opciones.method || "GET";
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : null;
    llamadas.push({ destino, metodo, cuerpo });
    if (destino.endsWith("/api/config")) {
      return respuesta(200, { supabaseUrl: "https://ejemplo.supabase.co", supabaseAnonKey: "sb_publishable_prueba" });
    }
    if (destino.includes("/auth/v1/token?grant_type=password")) {
      if (cuerpo.password !== "correcta-123") return respuesta(400, { error: "invalid_grant", error_description: "Invalid login credentials" });
      return respuesta(200, {
        access_token: "aaa.bbb.ccc",
        refresh_token: "refresco",
        expires_in: 3600,
        user: { id: yo, email: cuerpo.email }
      });
    }
    if (destino.includes("/auth/v1/logout")) return respuesta(204, null);
    if (destino.includes("/auth/v1/user")) return respuesta(200, { id: yo });
    if (destino.includes("/rest/v1/perfiles?id=eq.")) {
      return respuesta(200, estado.perfiles.filter((p) => destino.includes(p.id) && (rol === "admin" || p.id === yo)));
    }
    if (destino.includes("/rest/v1/perfiles?")) {
      const visibles = rol === "admin" ? estado.perfiles : estado.perfiles.filter((p) => p.id === yo || estado.tareas.some((t) => (t.responsables || []).some((r) => r.perfil_id === yo) && (t.responsables || []).some((r) => r.perfil_id === p.id)));
      return respuesta(200, visibles);
    }
    if (metodo === "GET" && destino.includes("/rest/v1/tareas?")) {
      const filas = estado.tareas.filter((t) => rol === "admin" || (t.responsables || []).some((r) => r.perfil_id === yo));
      return respuesta(200, filas);
    }
    if (metodo === "POST" && destino.endsWith("/rest/v1/tareas")) {
      if (rol !== "admin") return respuesta(403, { code: "42501", message: "permission denied" });
      for (const fila of cuerpo) estado.tareas.push({ ...fila, confirmada_por: null, confirmada_en: null, pasos: [], responsables: [], historial: [] });
      return respuesta(201, null);
    }
    if (metodo === "POST" && destino.endsWith("/rest/v1/pasos")) {
      if (rol !== "admin") return respuesta(403, { code: "42501", message: "permission denied" });
      for (const paso of cuerpo) {
        const tarea = estado.tareas.find((t) => t.id === paso.tarea_id);
        tarea.pasos.push(paso);
      }
      return respuesta(201, null);
    }
    if (metodo === "POST" && destino.endsWith("/rest/v1/responsables")) {
      if (rol !== "admin") return respuesta(403, { code: "42501", message: "permission denied" });
      for (const fila of cuerpo) estado.tareas.find((t) => t.id === fila.tarea_id).responsables.push(fila);
      return respuesta(201, null);
    }
    if (metodo === "POST" && destino.endsWith("/rest/v1/historial")) {
      const filas = Array.isArray(cuerpo) ? cuerpo : [cuerpo];
      for (const fila of filas) {
        if (fila.quien !== yo) return respuesta(403, { code: "42501", message: "permission denied" });
        estado.tareas.find((t) => t.id === fila.tarea_id).historial.push(fila);
      }
      return respuesta(201, null);
    }
    if (metodo === "PATCH" && destino.includes("/rest/v1/pasos?")) {
      const id = decodeURIComponent(destino.split("id=eq.")[1]);
      for (const tarea of estado.tareas) {
        const paso = tarea.pasos.find((p) => p.id === id);
        if (!paso) continue;
        if (tarea.confirmada_en) return respuesta(403, { code: "42501", message: "permission denied" });
        Object.assign(paso, cuerpo);
      }
      return respuesta(204, null);
    }
    if (metodo === "PATCH" && destino.includes("/rest/v1/tareas?")) {
      const id = destino.split("id=eq.")[1];
      const tarea = estado.tareas.find((t) => t.id === id);
      if (cuerpo.confirmada_en && rol !== "admin" && !(tarea.responsables || []).some((r) => r.perfil_id === yo)) {
        return respuesta(403, { code: "P0001", message: "Solo un responsable confirma la tarea" });
      }
      if (cuerpo.confirmada_en && tarea.pasos.some((p) => !p.marcado_en)) {
        return respuesta(403, { code: "P0001", message: "Falta un paso por marcar" });
      }
      Object.assign(tarea, cuerpo);
      return respuesta(204, null);
    }
    if (metodo === "PATCH" && destino.includes("/rest/v1/perfiles?")) {
      if (rol !== "admin") return respuesta(403, { code: "42501", message: "permission denied" });
      const id = destino.split("id=eq.")[1];
      Object.assign(estado.perfiles.find((p) => p.id === id), cuerpo);
      return respuesta(204, null);
    }
    if (metodo === "POST" && destino.endsWith("/rest/v1/perfiles")) {
      if (rol !== "admin") return respuesta(403, { code: "42501", message: "permission denied" });
      if (cuerpo.id === "00000000-0000-4000-8000-000000000000") {
        return respuesta(409, { code: "23503", message: "insert or update on table perfiles violates foreign key constraint" });
      }
      estado.perfiles.push(cuerpo);
      return respuesta(201, null);
    }
    throw new Error(`Sin ruta ${metodo} ${destino}`);
  };
  return { llamadas, estado, fetch, adminId, staffId };
}

async function pruebaFlujo() {
  const admin = mundo("admin");
  const ctx = cargar({ hostname: "proyectofinal-web2.vercel.app", protocol: "https:", search: "", hash: "" }, admin.fetch);
  ctx.almacen.usuarioId = "";
  await ctx.almacen.preparar();
  assert.strictEqual(ctx.almacen.modo, "supabase");

  const malo = await ctx.almacen.entrar("revision.admin@interact2hack.test", "no-es");
  assert.strictEqual(malo.ok, false);
  assert.strictEqual(malo.error, "El correo o la contraseña no coinciden.");

  const bueno = await ctx.almacen.entrar("Revision.Admin@interact2hack.test", "correcta-123");
  assert.strictEqual(bueno.ok, true);
  const vacio = await ctx.almacen.leer();
  assert.deepStrictEqual(vacio.tareas, []);
  assert.strictEqual(vacio.personas.length, 2);

  const limite = "2026-12-13T04:30:00.000Z";
  const guardado = await ctx.almacen.guardar([
    {
      id: "t-nueva",
      titulo: "Abrir la sala",
      lugar: "Salon azul",
      limite,
      responsables: ["Staff"],
      confirmada: null,
      observacion: "",
      pasos: [{ id: "n0", texto: "Encender las luces", marca: null }]
    }
  ], [
    { en: "2026-12-13T10:00:00-05:00", quien: "Administrador", tareaId: "t-nueva", texto: "Creó la tarea y la asignó a Staff." }
  ]);
  assert.strictEqual(guardado.tareas.length, 1);
  assert.strictEqual(guardado.tareas[0].responsables[0], "Staff");
  assert.strictEqual(guardado.tareas[0].pasos[0].texto, "Encender las luces");
  assert.strictEqual(guardado.historial[0].texto, "Creó la tarea y la asignó a Staff.");
  const metodos = admin.llamadas.filter((l) => l.destino.includes("/rest/v1/") && l.metodo === "POST").map((l) => l.destino.split("/rest/v1/")[1]);
  assert.deepStrictEqual(metodos, ["tareas", "pasos", "responsables", "historial"]);

  const tarea = guardado.tareas[0];
  tarea.pasos[0].marca = { por: "Staff", en: "2026-12-13T11:00:00-05:00" };
  tarea.confirmada = { por: "Staff", en: "2026-12-13T11:05:00-05:00" };
  await assert.rejects(() => ctx.almacen.guardar([tarea], guardado.historial), (error) => error.regla && error.message === "Solo un responsable confirma la tarea.");

  const staff = mundo("estudiante");
  staff.estado.tareas = JSON.parse(JSON.stringify(admin.estado.tareas));
  const estudiante = cargar({ hostname: "proyectofinal-web2.vercel.app", protocol: "https:", search: "", hash: "" }, staff.fetch);
  await estudiante.almacen.preparar();
  await estudiante.almacen.entrar("revision.staff@interact2hack.test", "correcta-123");
  const suyas = await estudiante.almacen.leer();
  assert.strictEqual(suyas.tareas.length, 1);
  assert.ok(suyas.personas.every((p) => p.id === staff.staffId || p.nombre === "Administrador") === false || suyas.personas.some((p) => p.nombre === "Staff"));
  const copia = JSON.parse(JSON.stringify(suyas.tareas[0]));
  copia.titulo = "Título ajeno";
  await assert.rejects(() => estudiante.almacen.guardar([copia], suyas.historial), (error) => error.regla && /administrador/i.test(error.message));

  copia.titulo = suyas.tareas[0].titulo;
  copia.pasos[0].marca = { por: "Staff", en: "2026-12-13T11:00:00-05:00" };
  const marcada = await estudiante.almacen.guardar([copia], [
    ...suyas.historial,
    { en: "2026-12-13T11:00:00-05:00", quien: "Staff", tareaId: copia.id, texto: "Marcó «Encender las luces»." }
  ]);
  const parches = staff.llamadas.filter((l) => l.metodo === "PATCH").map((l) => l.destino);
  assert.ok(parches.some((d) => d.includes("/pasos?")));
  assert.ok(!parches.some((d) => d.includes("/tareas?")));
  const lista = JSON.parse(JSON.stringify(marcada.tareas[0]));
  lista.confirmada = { por: "Staff", en: "2026-12-13T11:05:00-05:00" };
  const hecha = await estudiante.almacen.guardar([lista], [
    ...marcada.historial,
    { en: "2026-12-13T11:05:00-05:00", quien: "Staff", tareaId: lista.id, texto: "Confirmó la tarea." }
  ]);
  assert.ok(hecha.tareas[0].confirmada);
  const orden = staff.llamadas.filter((l) => l.metodo === "PATCH").map((l) => (l.destino.includes("/pasos?") ? "paso" : "tarea"));
  assert.deepStrictEqual(orden, ["paso", "tarea"]);

  lista.pasos[0].marca = null;
  lista.observacion = "Falta el cable";
  const antes = staff.llamadas.length;
  await estudiante.almacen.guardar([{ ...hecha.tareas[0], observacion: "Falta el cable" }], [
    ...hecha.historial,
    { en: "2026-12-13T11:06:00-05:00", quien: "Staff", tareaId: lista.id, texto: "Dejó una observación: Falta el cable" }
  ]);
  assert.ok(staff.llamadas.slice(antes).some((l) => l.metodo === "POST" && l.destino.endsWith("/historial")));
  const otra = await estudiante.almacen.leer();
  assert.strictEqual(otra.tareas[0].observacion, "Falta el cable");

  const ficha = await ctx.almacen.crearFicha("00000000-0000-4000-8000-000000000000", "Nadie", "estudiante");
  assert.strictEqual(ficha.ok, false);
  assert.match(ficha.error, /Authentication/);
  const clave = await ctx.almacen.cambiarClave("corta");
  assert.strictEqual(clave.ok, false);
  assert.match(clave.error, /8 caracteres/);
  const ajena = await ctx.almacen.restablecer(staff.staffId);
  assert.strictEqual(ajena.ok, false);
  assert.match(ajena.error, /panel de Supabase/);
}

function pruebaHora() {
  const src = fs.readFileSync(path.join(raiz, "prototipo.js"), "utf8");
  const contexto = { Intl, Date, Number, String, Object };
  vm.createContext(contexto);
  vm.runInContext(`${extraer(src, "partesQuito")}\n${extraer(src, "fmtFecha")}\n${extraer(src, "fmtHora")}`, contexto);
  assert.strictEqual(contexto.fmtFecha("2026-12-13T04:30:00Z"), "12 dic 2026, 23:30");
  assert.strictEqual(contexto.fmtHora("2026-12-13T14:05:00Z"), "09:05");
  assert.strictEqual(contexto.fmtFecha("2027-04-18T14:00:00.000Z"), "18 abr 2027, 09:00");
}

(async () => {
  await pruebaModos();
  await pruebaFlujo();
  pruebaHora();
  console.log("nube: modos, tareas vacías, checklist, confirmación, hora de Quito");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
