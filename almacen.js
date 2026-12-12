const almacen = {
  modo: "servidor"
};

const CLAVE_DATOS = "turno-evento-v1";
const CLAVE_SESION = "turno-sesion";

function isoQuitoLocal(ms) {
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

function enLocal(minutos) {
  return isoQuitoLocal(Date.now() + minutos * 60000);
}

function semillaLocal() {
  const marca = (por, minutos) => ({ por, en: enLocal(minutos) });
  const cuenta = (id, nombre, rol, clave) => ({ id, nombre, rol, clave });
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
        limite: enLocal(-90),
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
        limite: enLocal(20),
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
        limite: enLocal(180),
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
        limite: enLocal(240),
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
        limite: enLocal(360),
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
        limite: enLocal(-30),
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
        limite: enLocal(-120),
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
      { en: enLocal(-40), quien: "Andrés Vela", tareaId: "cronograma", texto: "Confirmó la tarea después de la hora límite." },
      { en: enLocal(-70), quien: "Andrés Vela", tareaId: "kits", texto: "Confirmó la tarea." },
      { en: enLocal(-40), quien: "Camila Ruiz", tareaId: "jurado", texto: "Marcó «Tener listas las credenciales»." },
      { en: enLocal(-35), quien: "Camila Ruiz", tareaId: "sonido", texto: "Marcó «Hacer la prueba de micrófono»." }
    ]
  };
}

function leerLocal() {
  try {
    const crudo = localStorage.getItem(CLAVE_DATOS);
    if (!crudo) throw new Error("vacio");
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos.personas) || !Array.isArray(datos.tareas)) throw new Error("roto");
    return datos;
  } catch {
    const datos = semillaLocal();
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
    return datos;
  }
}

function escribirLocal(datos) {
  localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
}

function publica(persona, verClave) {
  const visible = {
    id: persona.id,
    nombre: persona.nombre,
    rol: persona.rol,
    correo: persona.correo || "",
    debeCambiarClave: Boolean(persona.debeCambiarClave)
  };
  if (verClave && persona.claveTemporal) visible.claveTemporal = persona.claveTemporal;
  return visible;
}

function estadoVisible(datos, persona) {
  const tareas = persona.rol === "admin"
    ? datos.tareas
    : datos.tareas.filter((t) => t.responsables.includes(persona.nombre));
  const ids = new Set(tareas.map((t) => t.id));
  const personas = persona.rol === "admin" ? datos.personas : datos.personas.filter((p) => p.id === persona.id);
  return {
    personas: personas.map((p) => publica(p, persona.rol === "admin")),
    tareas,
    historial: datos.historial.filter((h) => persona.rol === "admin" || ids.has(h.tareaId))
  };
}

function personaSesion() {
  const id = sessionStorage.getItem(CLAVE_SESION);
  if (!id) return null;
  return leerLocal().personas.find((p) => p.id === id) || null;
}

function aplicarLocal(persona, cuerpo) {
  if (!Array.isArray(cuerpo.tareas) || !Array.isArray(cuerpo.historial)) {
    throw new Error("Faltan las tareas o el historial");
  }
  const actual = leerLocal();
  if (persona.rol === "admin") {
    actual.tareas = cuerpo.tareas;
    actual.historial = cuerpo.historial;
    escribirLocal(actual);
    return actual;
  }
  const propias = new Set(actual.tareas.filter((t) => t.responsables.includes(persona.nombre)).map((t) => t.id));
  for (const tarea of cuerpo.tareas) {
    if (!propias.has(tarea.id)) continue;
    const previa = actual.tareas.find((t) => t.id === tarea.id);
    if (tarea.titulo !== previa.titulo || tarea.lugar !== previa.lugar || tarea.limite !== previa.limite || JSON.stringify(tarea.responsables) !== JSON.stringify(previa.responsables)) {
      throw new Error("Solo un administrador cambia la ficha");
    }
    if (!Array.isArray(tarea.pasos) || tarea.pasos.length !== previa.pasos.length) {
      throw new Error("Solo un administrador cambia los pasos");
    }
    tarea.pasos.forEach((paso, i) => {
      if (paso.id !== previa.pasos[i].id || paso.texto !== previa.pasos[i].texto) {
        throw new Error("Un paso marcado no se edita");
      }
    });
    if (previa.confirmada && !tarea.confirmada) throw new Error("Solo un administrador reabre la tarea");
    if (!previa.confirmada && tarea.confirmada) {
      if (tarea.confirmada.por !== persona.nombre || tarea.pasos.some((p) => !p.marca)) {
        throw new Error("Falta un paso por marcar");
      }
    }
    previa.pasos = previa.pasos.map((paso, i) => ({ ...paso, marca: tarea.pasos[i].marca || null }));
    previa.confirmada = tarea.confirmada || null;
    previa.observacion = typeof tarea.observacion === "string" ? tarea.observacion : "";
  }
  const ya = new Set(actual.historial.map((h) => `${h.en}|${h.quien}|${h.tareaId}|${h.texto}`));
  const nuevos = cuerpo.historial.filter((h) => !ya.has(`${h.en}|${h.quien}|${h.tareaId}|${h.texto}`));
  for (const evento of nuevos) {
    if (evento.quien !== persona.nombre || !propias.has(evento.tareaId)) throw new Error("Ese movimiento no es tuyo");
  }
  actual.historial = [...nuevos, ...actual.historial];
  escribirLocal(actual);
  return actual;
}

almacen.preparar = async function preparar() {
  const forzar = new URLSearchParams(location.search).has("local");
  const pagina = location.hostname.endsWith("github.io") || location.protocol === "file:";
  if (forzar || pagina) {
    almacen.modo = "navegador";
    leerLocal();
    return;
  }
  try {
    const respuesta = await fetch("/api/sesion");
    almacen.modo = respuesta.status === 404 ? "navegador" : "servidor";
  } catch {
    almacen.modo = "navegador";
  }
  if (almacen.modo === "navegador") leerLocal();
};

almacen.sesion = async function sesion() {
  if (almacen.modo === "navegador") {
    const persona = personaSesion();
    return persona ? publica(persona, false) : null;
  }
  const respuesta = await fetch("/api/sesion");
  if (!respuesta.ok) return null;
  return respuesta.json();
};

almacen.entrar = async function entrar(nombre, clave) {
  if (almacen.modo === "navegador") {
    const entrada = String(nombre || "").trim().toLowerCase();
    const persona = leerLocal().personas.find((p) => p.nombre.toLowerCase() === entrada || (p.correo || "").toLowerCase() === entrada);
    if (!persona || persona.clave !== String(clave || "")) {
      return { ok: false, error: "El nombre o la contraseña no coinciden." };
    }
    sessionStorage.setItem(CLAVE_SESION, persona.id);
    return { ok: true };
  }
  const respuesta = await fetch("/api/sesion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, clave })
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) return { ok: false, error: cuerpo.error || "El nombre o la contraseña no coinciden." };
  return { ok: true };
};

almacen.salir = async function salir() {
  if (almacen.modo === "navegador") {
    sessionStorage.removeItem(CLAVE_SESION);
    return;
  }
  await fetch("/api/sesion", { method: "DELETE" });
};

almacen.leer = async function leer() {
  if (almacen.modo === "navegador") {
    const persona = personaSesion();
    if (!persona) throw new Error("Entra con tu cuenta.");
    return estadoVisible(leerLocal(), persona);
  }
  const respuesta = await fetch("/api/estado");
  if (!respuesta.ok) throw new Error("no se guardó");
  return respuesta.json();
};

almacen.guardar = async function guardar(tareas, historial) {
  if (almacen.modo === "navegador") {
    const persona = personaSesion();
    if (!persona) throw new Error("Entra con tu cuenta.");
    const actual = aplicarLocal(persona, { tareas, historial });
    return estadoVisible(actual, persona);
  }
  const respuesta = await fetch("/api/estado", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tareas, historial })
  });
  if (!respuesta.ok) throw new Error("no se guardó");
  return respuesta.json();
};

almacen.crearUsuario = async function crearUsuario(nombre, correo) {
  const limpio = String(nombre || "").trim().replace(/\s+/g, " ");
  const mail = String(correo || "").trim().toLowerCase();
  if (almacen.modo === "navegador") {
    const persona = personaSesion();
    if (!persona || persona.rol !== "admin") return { ok: false, error: "Solo un administrador crea cuentas." };
    if (!limpio) return { ok: false, error: "Escribe el nombre. Sin él no se puede crear la cuenta." };
    if (!mail.includes("@") || mail.startsWith("@") || mail.endsWith("@")) return { ok: false, error: "Escribe el correo. Sin él no se puede entrar." };
    const datos = leerLocal();
    if (datos.personas.some((p) => p.nombre.toLowerCase() === limpio.toLowerCase())) {
      return { ok: false, error: "Esa persona ya está registrada." };
    }
    if (datos.personas.some((p) => (p.correo || "").toLowerCase() === mail)) {
      return { ok: false, error: "Ese correo ya está registrado." };
    }
    const clave = `staff-${1000 + Math.floor(Math.random() * 9000)}`;
    const nueva = { id: `u-${Date.now()}`, nombre: limpio, rol: "estudiante", correo: mail, clave, claveTemporal: clave, debeCambiarClave: true };
    datos.personas.push(nueva);
    escribirLocal(datos);
    return { ok: true, persona: publica(nueva, true), personas: datos.personas.map((p) => publica(p, true)) };
  }
  const respuesta = await fetch("/api/usuarios", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: limpio, correo: mail })
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) return { ok: false, error: cuerpo.error || "No se pudo crear la cuenta." };
  return { ok: true, persona: cuerpo.persona, personas: cuerpo.personas };
};

almacen.cambiarClave = async function cambiarClave(clave, actual) {
  if (almacen.modo === "navegador") {
    const persona = personaSesion();
    if (!persona) return { ok: false, error: "Entra con tu cuenta." };
    if (String(clave || "").length < 8) return { ok: false, error: "La contraseña nueva tiene al menos 8 caracteres." };
    if (!persona.debeCambiarClave && persona.clave !== String(actual || "")) return { ok: false, error: "La contraseña actual no coincide." };
    const datos = leerLocal();
    const guardada = datos.personas.find((p) => p.id === persona.id);
    guardada.clave = String(clave);
    guardada.debeCambiarClave = false;
    delete guardada.claveTemporal;
    escribirLocal(datos);
    return { ok: true, persona: publica(guardada, false) };
  }
  const respuesta = await fetch("/api/clave", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clave, actual })
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) return { ok: false, error: cuerpo.error || "No se pudo cambiar la contraseña." };
  return { ok: true, persona: cuerpo };
};

almacen.restablecer = async function restablecer(id) {
  if (almacen.modo === "navegador") {
    const admin = personaSesion();
    if (!admin || admin.rol !== "admin") return { ok: false, error: "Solo un administrador restablece la contraseña." };
    const datos = leerLocal();
    const persona = datos.personas.find((p) => p.id === id);
    if (!persona || persona.rol === "admin") return { ok: false, error: "Elige una cuenta de staff." };
    const clave = `staff-${1000 + Math.floor(Math.random() * 9000)}`;
    persona.clave = clave;
    persona.claveTemporal = clave;
    persona.debeCambiarClave = true;
    escribirLocal(datos);
    return { ok: true, persona: publica(persona, true), personas: datos.personas.map((p) => publica(p, true)) };
  }
  const respuesta = await fetch("/api/restablecer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) return { ok: false, error: cuerpo.error || "No se pudo restablecer." };
  return { ok: true, persona: cuerpo.persona, personas: cuerpo.personas };
};

almacen.sacar = async function sacar(id) {
  if (almacen.modo === "navegador") {
    const admin = personaSesion();
    if (!admin || admin.rol !== "admin") return { ok: false, error: "Solo un administrador saca a alguien del staff." };
    const datos = leerLocal();
    const persona = datos.personas.find((p) => p.id === id);
    if (!persona || persona.rol === "admin") return { ok: false, error: "Elige una cuenta de staff." };
    datos.personas = datos.personas.filter((p) => p.id !== id);
    for (const tarea of datos.tareas) tarea.responsables = tarea.responsables.filter((nombre) => nombre !== persona.nombre);
    datos.historial.unshift({
      en: new Date().toISOString(),
      quien: admin.nombre,
      tareaId: datos.tareas[0] ? datos.tareas[0].id : "mesa",
      texto: `Sacó a ${persona.nombre} del staff. Lo que marcó sigue con su nombre.`
    });
    escribirLocal(datos);
    return { ok: true, ...estadoVisible(datos, admin) };
  }
  const respuesta = await fetch("/api/usuarios", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) return { ok: false, error: cuerpo.error || "No se pudo sacar del staff." };
  return { ok: true, ...cuerpo };
};
