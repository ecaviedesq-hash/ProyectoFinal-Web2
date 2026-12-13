const CLAVE_NUBE = "turno-supabase-sesion";
const PREFIJO_OBS = "Dejó una observación: ";

function regla(mensaje) {
  const error = new Error(mensaje);
  error.regla = true;
  return error;
}

function esUuid(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(id || ""));
}

function uuidv7() {
  const bytes = new Uint8Array(16);
  const aleatorio = globalThis.crypto;
  if (!aleatorio || !aleatorio.getRandomValues) throw regla("Este navegador no puede crear la tarea.");
  aleatorio.getRandomValues(bytes);
  const ms = BigInt(Date.now());
  bytes[0] = Number((ms >> 40n) & 255n);
  bytes[1] = Number((ms >> 32n) & 255n);
  bytes[2] = Number((ms >> 24n) & 255n);
  bytes[3] = Number((ms >> 16n) & 255n);
  bytes[4] = Number((ms >> 8n) & 255n);
  bytes[5] = Number(ms & 255n);
  uuidv7.seq = ((uuidv7.seq || 0) + 1) & 0xfff;
  bytes[6] = 0x70 | ((uuidv7.seq >> 8) & 0x0f);
  bytes[7] = uuidv7.seq & 0xff;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function subDelToken(token) {
  try {
    const parte = String(token || "").split(".")[1] || "";
    const json = JSON.parse(atob(parte.replace(/-/g, "+").replace(/_/g, "/")));
    return json.sub || "";
  } catch {
    return "";
  }
}

function leerGuardada() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_NUBE) || "null");
  } catch {
    return null;
  }
}

function guardarSesion(data) {
  let expira = Number(data.expires_at || 0);
  if (expira && expira < 1e12) expira *= 1000;
  if (!expira) expira = Date.now() + Number(data.expires_in || 3600) * 1000;
  const guardada = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: expira,
    user_id: (data.user && data.user.id) || subDelToken(data.access_token),
    email: (data.user && data.user.email) || ""
  };
  localStorage.setItem(CLAVE_NUBE, JSON.stringify(guardada));
  almacen.token = guardada.access_token;
  almacen.usuarioId = guardada.user_id;
  if (guardada.email) almacen.correo = guardada.email;
}

function limpiarSesion() {
  localStorage.removeItem(CLAVE_NUBE);
  almacen.token = "";
  almacen.usuarioId = "";
  almacen.correo = "";
  almacen.foto = null;
}

function mensajeAuth(cuerpo) {
  const texto = String((cuerpo && (cuerpo.error_description || cuerpo.msg || cuerpo.message || cuerpo.error)) || "");
  if (/invalid login|invalid_grant|invalid_credentials/i.test(texto)) return "El correo o la contraseña no coinciden.";
  if (/email not confirmed/i.test(texto)) return "El correo todavía no está confirmado. Revisa la bandeja o el panel de Supabase.";
  if (/password/i.test(texto)) return "La contraseña nueva tiene al menos 8 caracteres.";
  if (texto && !/jwt|token/i.test(texto)) return texto;
  return "No se pudo completar. Revisa el correo y la contraseña.";
}

function mensajeRegla(status, cuerpo) {
  const texto = String((cuerpo && (cuerpo.message || cuerpo.msg || cuerpo.error_description || cuerpo.details)) || "");
  const codigo = String((cuerpo && cuerpo.code) || "");
  if (codigo === "23503") return "Esa cuenta no existe en Authentication. Créala en el panel de Supabase y vuelve a guardar la ficha.";
  if (codigo === "23505") return "Esa persona ya está registrada.";
  if (codigo === "42501" || /row-level security|permission denied/i.test(texto)) return "No tienes permiso para ese cambio.";
  if (texto && !/^invalid /i.test(texto) && !/jwt/i.test(texto)) return texto;
  if (status === 401) return "La sesión venció. Entra de nuevo.";
  return "No se pudo guardar el cambio.";
}

async function pedir(url, opciones) {
  try {
    return await fetch(url, opciones);
  } catch {
    throw new Error("red");
  }
}

async function leerJson(respuesta) {
  if (respuesta.status === 204) return null;
  const texto = await respuesta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    throw new Error("red");
  }
}

async function authFetch(metodo, camino, cuerpo, conBearer) {
  const headers = {
    apikey: almacen.clave,
    "Content-Type": "application/json",
    Accept: "application/json"
  };
  if (conBearer && almacen.token) headers.Authorization = `Bearer ${almacen.token}`;
  const respuesta = await pedir(`${almacen.url}/auth/v1/${camino}`, {
    method: metodo,
    headers,
    body: cuerpo == null ? undefined : JSON.stringify(cuerpo)
  });
  const data = await leerJson(respuesta);
  if (!respuesta.ok) throw regla(mensajeAuth(data || {}));
  return data || {};
}

let refrescando = null;

async function refrescarSesion() {
  if (!refrescando) {
    refrescando = (async () => {
      const guardada = leerGuardada();
      if (!guardada || !guardada.refresh_token) throw regla("La sesión venció. Entra de nuevo.");
      const data = await authFetch("POST", "token?grant_type=refresh_token", { refresh_token: guardada.refresh_token }, false);
      if (!data.refresh_token) data.refresh_token = guardada.refresh_token;
      if (!data.user) data.user = { id: guardada.user_id, email: guardada.email };
      else if (!data.user.email) data.user.email = guardada.email;
      if (!data.user.id) data.user.id = guardada.user_id;
      guardarSesion(data);
    })().finally(() => {
      refrescando = null;
    });
  }
  await refrescando;
}

async function asegurarToken() {
  const guardada = leerGuardada();
  if (!guardada || !guardada.access_token) throw regla("Entra con tu cuenta.");
  if (guardada.expires_at > Date.now() + 30000) {
    almacen.token = guardada.access_token;
    almacen.usuarioId = guardada.user_id || subDelToken(guardada.access_token);
    almacen.correo = guardada.email || almacen.correo || "";
    return;
  }
  await refrescarSesion();
}

async function rest(metodo, camino, cuerpo, opts = {}) {
  await asegurarToken();
  const headers = {
    apikey: almacen.clave,
    Authorization: `Bearer ${almacen.token}`,
    Accept: "application/json"
  };
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (opts.prefer) headers.Prefer = opts.prefer;
  const respuesta = await pedir(`${almacen.url}/rest/v1/${camino}`, {
    method: metodo,
    headers,
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo)
  });
  if (respuesta.status === 401 && !opts.reintento) {
    await refrescarSesion();
    return rest(metodo, camino, cuerpo, { ...opts, reintento: true });
  }
  const data = await leerJson(respuesta);
  if (!respuesta.ok) throw regla(mensajeRegla(respuesta.status, data || {}));
  return data;
}

function firmaEvento(evento) {
  return `${evento.en}|${evento.quien}|${evento.tareaId}|${evento.texto}`;
}

function mismos(listaA, listaB) {
  if (listaA.length !== listaB.length) return false;
  const set = new Set(listaB);
  return listaA.every((item) => set.has(item));
}

function idPorNombre(nombre, personas) {
  const encontrados = personas.filter((p) => p.nombre === nombre);
  if (encontrados.length !== 1) throw regla(`No hay una sola ficha para ${nombre}. Revisa el nombre en Usuarios.`);
  return encontrados[0].id;
}

function observacionDe(eventos) {
  const ordenados = [...eventos].sort((a, b) => new Date(b.en) - new Date(a.en) || String(b.id || "").localeCompare(String(a.id || "")));
  for (const evento of ordenados) {
    if (evento.texto === "Borró la observación.") return "";
    if (String(evento.texto || "").startsWith(PREFIJO_OBS)) return evento.texto.slice(PREFIJO_OBS.length);
  }
  return "";
}

function mapearEstado(perfiles, filas) {
  const nombres = new Map((perfiles || []).map((p) => [p.id, p.nombre]));
  const nombreDe = (id) => (id && nombres.get(id)) || (id ? "Staff" : "");
  const tareas = (filas || []).map((fila) => {
    const pasos = (fila.pasos || []).slice().sort((a, b) => String(a.id).localeCompare(String(b.id))).map((paso) => ({
      id: paso.id,
      texto: paso.texto,
      marca: paso.marcado_en ? { por: nombreDe(paso.marcado_por), en: paso.marcado_en } : null
    }));
    const responsables = (fila.responsables || []).map((r) => nombres.get(r.perfil_id)).filter(Boolean);
    const eventos = (fila.historial || []).map((h) => ({
      en: h.en,
      quien: nombreDe(h.quien),
      tareaId: fila.id,
      texto: h.texto
    }));
    return {
      id: fila.id,
      titulo: fila.titulo,
      lugar: fila.lugar,
      limite: fila.limite,
      responsables,
      confirmada: fila.confirmada_en ? { por: nombreDe(fila.confirmada_por), en: fila.confirmada_en } : null,
      observacion: observacionDe(eventos),
      pasos,
      _eventos: eventos
    };
  });
  const historial = tareas.flatMap((t) => t._eventos).sort((a, b) => new Date(b.en) - new Date(a.en));
  const personas = (perfiles || []).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    rol: p.rol,
    correo: p.id === almacen.usuarioId ? (almacen.correo || "") : "",
    debeCambiarClave: false
  })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const limpias = tareas.map(({ _eventos, ...tarea }) => tarea);
  return { personas, tareas: limpias, historial };
}

async function leerNube() {
  const perfiles = await rest("GET", "perfiles?select=id,nombre,rol&order=nombre.asc");
  const filas = await rest("GET", "tareas?select=id,titulo,lugar,limite,confirmada_por,confirmada_en,pasos(id,texto,marcado_por,marcado_en),responsables(perfil_id),historial(quien,texto,en)&order=limite.asc");
  const estado = mapearEstado(perfiles, filas);
  almacen.foto = JSON.parse(JSON.stringify(estado));
  return estado;
}

function planear(tareas, historial) {
  const foto = almacen.foto;
  if (!foto) throw regla("Entra con tu cuenta.");
  const yo = foto.personas.find((p) => p.id === almacen.usuarioId);
  if (!yo) throw regla("Tu cuenta no tiene ficha de staff.");
  const admin = yo.rol === "admin";
  const porId = new Map(foto.tareas.map((t) => [t.id, t]));
  const mapa = new Map();
  const plan = {
    admin,
    yo,
    tareasNuevas: [],
    pasosNuevos: [],
    pasosBorrar: [],
    pasosMarca: [],
    pasosTexto: [],
    reabrir: [],
    fichas: [],
    confirmar: [],
    responsablesAgregar: [],
    responsablesQuitar: [],
    historial: []
  };

  for (const tarea of tareas) {
    const previa = porId.get(tarea.id);
    if (!previa) {
      if (!admin) throw regla("Solo un administrador cambia la ficha.");
      const id = esUuid(tarea.id) ? tarea.id : uuidv7();
      mapa.set(tarea.id, id);
      const responsables = (tarea.responsables || []).map((nombre) => idPorNombre(nombre, foto.personas));
      plan.tareasNuevas.push({
        id,
        titulo: tarea.titulo,
        lugar: tarea.lugar,
        limite: tarea.limite
      });
      for (const perfilId of responsables) plan.responsablesAgregar.push({ tarea_id: id, perfil_id: perfilId });
      (tarea.pasos || []).forEach((paso) => {
        plan.pasosNuevos.push({ id: uuidv7(), tarea_id: id, texto: paso.texto, marca: paso.marca || null });
      });
      if (tarea.confirmada) {
        if ((tarea.pasos || []).some((p) => !p.marca)) throw regla("Falta un paso por marcar.");
        plan.confirmar.push({ id, en: tarea.confirmada.en });
      }
      continue;
    }
    mapa.set(tarea.id, tarea.id);
    const fichaCambio = tarea.titulo !== previa.titulo || tarea.lugar !== previa.lugar || tarea.limite !== previa.limite;
    const responsablesCambio = !mismos(tarea.responsables || [], previa.responsables || []);
    if (!admin && (fichaCambio || responsablesCambio)) throw regla("Solo un administrador edita la ficha.");
    if (admin && fichaCambio) {
      plan.fichas.push({ id: tarea.id, titulo: tarea.titulo, lugar: tarea.lugar, limite: tarea.limite });
    }
    if (admin && responsablesCambio) {
      const antes = new Set(previa.responsables || []);
      const despues = new Set(tarea.responsables || []);
      for (const nombre of despues) {
        if (!antes.has(nombre)) plan.responsablesAgregar.push({ tarea_id: tarea.id, perfil_id: idPorNombre(nombre, foto.personas) });
      }
      for (const nombre of antes) {
        if (!despues.has(nombre)) plan.responsablesQuitar.push({ tarea_id: tarea.id, perfil_id: idPorNombre(nombre, foto.personas) });
      }
    }
    const pasosAntes = new Map((previa.pasos || []).map((p) => [p.id, p]));
    const idsAhora = new Set((tarea.pasos || []).map((p) => p.id));
    for (const paso of previa.pasos || []) {
      if (idsAhora.has(paso.id)) continue;
      if (!admin) throw regla("Solo un administrador cambia los pasos.");
      if (paso.marca) throw regla("Un paso marcado no se edita.");
      plan.pasosBorrar.push(paso.id);
    }
    for (const paso of tarea.pasos || []) {
      const anterior = pasosAntes.get(paso.id);
      if (!anterior) {
        if (!admin) throw regla("Solo un administrador cambia los pasos.");
        plan.pasosNuevos.push({ id: esUuid(paso.id) ? paso.id : uuidv7(), tarea_id: tarea.id, texto: paso.texto, marca: paso.marca || null });
        continue;
      }
      if (paso.texto !== anterior.texto) {
        if (anterior.marca || paso.marca) throw regla("Un paso marcado no se edita.");
        if (!admin) throw regla("Solo un administrador cambia el texto de un paso.");
        plan.pasosTexto.push({ id: paso.id, texto: paso.texto });
      }
      const antesMarca = JSON.stringify(anterior.marca || null);
      const despuesMarca = JSON.stringify(paso.marca || null);
      if (antesMarca !== despuesMarca) {
        if (previa.confirmada && tarea.confirmada) throw regla("La tarea ya está confirmada.");
        plan.pasosMarca.push({ id: paso.id, marca: paso.marca || null });
      }
    }
    const estaba = Boolean(previa.confirmada);
    const queda = Boolean(tarea.confirmada);
    if (estaba && !queda) {
      if (!admin) throw regla("Solo un administrador reabre la tarea.");
      plan.reabrir.push(tarea.id);
    }
    if (!estaba && queda) {
      if ((tarea.pasos || []).some((p) => !p.marca)) throw regla("Falta un paso por marcar.");
      if (!(tarea.responsables || []).includes(yo.nombre)) throw regla("Solo un responsable confirma la tarea.");
      plan.confirmar.push({ id: tarea.id, en: tarea.confirmada.en });
    }
  }

  const ya = new Set((foto.historial || []).map(firmaEvento));
  for (const evento of historial || []) {
    if (ya.has(firmaEvento(evento))) continue;
    if (evento.quien !== yo.nombre) throw regla("Ese movimiento no es tuyo.");
    const tareaId = mapa.get(evento.tareaId) || (porId.has(evento.tareaId) ? evento.tareaId : "");
    if (!tareaId) throw regla("Ese movimiento no es tuyo.");
    plan.historial.push({
      tarea_id: tareaId,
      quien: almacen.usuarioId,
      texto: evento.texto,
      en: evento.en
    });
  }
  return plan;
}

async function ejecutar(plan) {
  const prefer = "return=minimal";
  if (plan.tareasNuevas.length) {
    await rest("POST", "tareas", plan.tareasNuevas.map((t) => ({
      id: t.id,
      titulo: t.titulo,
      lugar: t.lugar,
      limite: t.limite
    })), { prefer });
  }
  const pasos = plan.pasosNuevos.map((paso) => ({
    id: paso.id,
    tarea_id: paso.tarea_id,
    texto: paso.texto,
    marcado_por: paso.marca ? almacen.usuarioId : null,
    marcado_en: paso.marca ? paso.marca.en : null
  }));
  if (pasos.length) await rest("POST", "pasos", pasos, { prefer });
  for (const id of plan.pasosBorrar) await rest("DELETE", `pasos?id=eq.${id}`, undefined, { prefer });
  for (const id of plan.reabrir) {
    await rest("PATCH", `tareas?id=eq.${id}`, { confirmada_por: null, confirmada_en: null }, { prefer });
  }
  for (const paso of plan.pasosTexto) {
    await rest("PATCH", `pasos?id=eq.${paso.id}`, { texto: paso.texto }, { prefer });
  }
  for (const paso of plan.pasosMarca) {
    await rest("PATCH", `pasos?id=eq.${paso.id}`, {
      marcado_por: paso.marca ? almacen.usuarioId : null,
      marcado_en: paso.marca ? paso.marca.en : null
    }, { prefer });
  }
  if (plan.responsablesAgregar.length) await rest("POST", "responsables", plan.responsablesAgregar, { prefer });
  for (const fila of plan.responsablesQuitar) {
    await rest("DELETE", `responsables?tarea_id=eq.${fila.tarea_id}&perfil_id=eq.${fila.perfil_id}`, undefined, { prefer });
  }
  for (const ficha of plan.fichas) {
    await rest("PATCH", `tareas?id=eq.${ficha.id}`, {
      titulo: ficha.titulo,
      lugar: ficha.lugar,
      limite: ficha.limite
    }, { prefer });
  }
  for (const confirmada of plan.confirmar) {
    await rest("PATCH", `tareas?id=eq.${confirmada.id}`, {
      confirmada_por: almacen.usuarioId,
      confirmada_en: confirmada.en
    }, { prefer });
  }
  if (plan.historial.length) await rest("POST", "historial", plan.historial, { prefer });
}

function clavePublica(clave) {
  if (!clave || clave.startsWith("sb_secret_")) return false;
  const partes = String(clave).split(".");
  if (partes.length !== 3) return clave.startsWith("sb_publishable_");
  try {
    const cuerpo = JSON.parse(atob(partes[1].replace(/-/g, "+").replace(/_/g, "/")));
    return cuerpo.role === "anon";
  } catch {
    return false;
  }
}

async function leerConfig() {
  try {
    const respuesta = await fetch("/api/config", { cache: "no-store" });
    if (!respuesta.ok) return null;
    const tipo = respuesta.headers.get("content-type") || "";
    if (!tipo.includes("json")) return null;
    const cuerpo = await respuesta.json();
    const supabaseUrl = String(cuerpo.supabaseUrl || "").replace(/\/$/, "");
    const supabaseAnonKey = String(cuerpo.supabaseAnonKey || "");
    let urlOk = false;
    try {
      urlOk = new URL(supabaseUrl).protocol === "https:";
    } catch {
      urlOk = false;
    }
    if (!urlOk || !clavePublica(supabaseAnonKey)) return null;
    return { supabaseUrl, supabaseAnonKey };
  } catch {
    return null;
  }
}

const prepararBase = almacen.preparar.bind(almacen);
const sesionBase = almacen.sesion.bind(almacen);
const entrarBase = almacen.entrar.bind(almacen);
const salirBase = almacen.salir.bind(almacen);
const leerBase = almacen.leer.bind(almacen);
const guardarBase = almacen.guardar.bind(almacen);
const crearBase = almacen.crearUsuario.bind(almacen);
const claveBase = almacen.cambiarClave.bind(almacen);
const restablecerBase = almacen.restablecer.bind(almacen);
const sacarBase = almacen.sacar.bind(almacen);

almacen.preparar = async function preparar() {
  const forzar = new URLSearchParams(location.search).has("local");
  const pagina = location.hostname.endsWith("github.io") || location.protocol === "file:";
  if (!forzar && !pagina) {
    const config = await leerConfig();
    if (config) {
      almacen.modo = "supabase";
      almacen.url = config.supabaseUrl;
      almacen.clave = config.supabaseAnonKey;
      return;
    }
  }
  return prepararBase();
};

almacen.sesion = async function sesion() {
  if (almacen.modo !== "supabase") return sesionBase();
  try {
    await asegurarToken();
    const filas = await rest("GET", `perfiles?id=eq.${almacen.usuarioId}&select=id,nombre,rol`);
    const perfil = filas && filas[0];
    if (!perfil) return null;
    return {
      id: perfil.id,
      nombre: perfil.nombre,
      rol: perfil.rol,
      correo: almacen.correo || "",
      debeCambiarClave: false
    };
  } catch {
    return null;
  }
};

almacen.entrar = async function entrar(correo, clave) {
  if (almacen.modo !== "supabase") return entrarBase(correo, clave);
  const email = String(correo || "").trim().toLowerCase();
  try {
    const data = await authFetch("POST", "token?grant_type=password", { email, password: String(clave || "") }, false);
    guardarSesion(data);
    const filas = await rest("GET", `perfiles?id=eq.${almacen.usuarioId}&select=id,nombre,rol`);
    if (!filas || !filas[0]) {
      await almacen.salir();
      return { ok: false, error: "Tu cuenta entra, pero no tiene ficha de staff. Un administrador tiene que registrarla en Usuarios, con el id de Authentication." };
    }
    return { ok: true };
  } catch (error) {
    if (error && error.regla) return { ok: false, error: error.message };
    return { ok: false, error: "No hay conexión. No se pudo entrar. Inténtalo de nuevo cuando vuelva el wifi." };
  }
};

almacen.salir = async function salir() {
  if (almacen.modo !== "supabase") return salirBase();
  try {
    if (almacen.token) await authFetch("POST", "logout", { scope: "local" }, true);
  } catch {
    /* La copia local de la sesión se borra igual. */
  }
  limpiarSesion();
};

almacen.leer = async function leer() {
  if (almacen.modo !== "supabase") return leerBase();
  return leerNube();
};

almacen.guardar = async function guardar(tareas, historial) {
  if (almacen.modo !== "supabase") return guardarBase(tareas, historial);
  const plan = planear(tareas, historial);
  await ejecutar(plan);
  return leerNube();
};

almacen.crearUsuario = async function crearUsuario(nombre, correo) {
  if (almacen.modo !== "supabase") return crearBase(nombre, correo);
  return {
    ok: false,
    error: "Con la clave pública no se crea la cuenta de Authentication. Créala en el panel de Supabase, dile la contraseña en persona y después agrega aquí la ficha con el id de esa cuenta."
  };
};

almacen.cambiarClave = async function cambiarClave(clave, actual) {
  if (almacen.modo !== "supabase") return claveBase(clave, actual);
  if (String(clave || "").length < 8) return { ok: false, error: "La contraseña nueva tiene al menos 8 caracteres." };
  try {
    await asegurarToken();
    await authFetch("PUT", "user", { password: String(clave) }, true);
    const filas = await rest("GET", `perfiles?id=eq.${almacen.usuarioId}&select=id,nombre,rol`);
    const perfil = filas && filas[0];
    return {
      ok: true,
      persona: perfil ? { id: perfil.id, nombre: perfil.nombre, rol: perfil.rol, correo: almacen.correo || "", debeCambiarClave: false } : null
    };
  } catch (error) {
    if (error && error.regla) return { ok: false, error: error.message };
    return { ok: false, error: "No hay conexión. La contraseña no se cambió. Inténtalo cuando vuelva el wifi." };
  }
};

almacen.restablecer = async function restablecer(id) {
  if (almacen.modo !== "supabase") return restablecerBase(id);
  return {
    ok: false,
    error: "La contraseña de otra persona se restablece en el panel de Supabase, en Authentication. Dile la nueva en persona."
  };
};

almacen.crearFicha = async function crearFicha(id, nombre, rol) {
  if (almacen.modo !== "supabase") return { ok: false, error: "Esta copia no usa Supabase." };
  const limpio = String(nombre || "").trim().replace(/\s+/g, " ");
  const perfilRol = rol === "admin" ? "admin" : "estudiante";
  if (!esUuid(id)) return { ok: false, error: "El id tiene que ser el de Authentication, con formato de UUID." };
  if (!limpio) return { ok: false, error: "Escribe el nombre. Sin él no se puede crear la ficha." };
  try {
    await rest("POST", "perfiles", { id, nombre: limpio, rol: perfilRol }, { prefer: "return=minimal" });
    const estado = await leerNube();
    return { ok: true, personas: estado.personas };
  } catch (error) {
    if (error && error.regla) return { ok: false, error: error.message };
    return { ok: false, error: "No hay conexión. Este cambio no se guardó. Márcalo de nuevo cuando vuelva el wifi." };
  }
};

almacen.actualizarPerfil = async function actualizarPerfil(id, nombre, rol) {
  if (almacen.modo !== "supabase") return { ok: false, error: "Esta copia no usa Supabase." };
  const limpio = String(nombre || "").trim().replace(/\s+/g, " ");
  const perfilRol = rol === "admin" ? "admin" : "estudiante";
  if (!esUuid(id)) return { ok: false, error: "No encuentro esa ficha." };
  if (!limpio) return { ok: false, error: "Escribe el nombre. Sin él no se puede guardar la ficha." };
  try {
    await rest("PATCH", `perfiles?id=eq.${id}`, { nombre: limpio, rol: perfilRol }, { prefer: "return=minimal" });
    const estado = await leerNube();
    return { ok: true, personas: estado.personas, tareas: estado.tareas, historial: estado.historial };
  } catch (error) {
    if (error && error.regla) return { ok: false, error: error.message };
    return { ok: false, error: "No hay conexión. Este cambio no se guardó. Márcalo de nuevo cuando vuelva el wifi." };
  }
};

almacen.sacar = async function sacar(id) {
  if (almacen.modo !== "supabase") return sacarBase(id);
  if (!esUuid(id)) return { ok: false, error: "Elige una cuenta de staff." };
  try {
    const antes = await leerNube();
    const yo = antes.personas.find((p) => p.id === almacen.usuarioId);
    if (!yo || yo.rol !== "admin") return { ok: false, error: "Solo un administrador saca a alguien del staff." };
    const persona = antes.personas.find((p) => p.id === id);
    if (!persona || persona.rol === "admin") return { ok: false, error: "Elige una cuenta de staff." };
    const tarea = antes.tareas.find((t) => (t.responsables || []).includes(persona.nombre));
    await rest("DELETE", `responsables?perfil_id=eq.${id}`, undefined, { prefer: "return=minimal" });
    if (tarea) {
      await rest("POST", "historial", {
        tarea_id: tarea.id,
        quien: almacen.usuarioId,
        texto: `Sacó a ${persona.nombre} del staff. Lo que marcó sigue con su nombre.`,
        en: new Date().toISOString()
      }, { prefer: "return=minimal" });
    }
    const estado = await leerNube();
    return {
      ok: true,
      ...estado,
      aviso: `${persona.nombre} ya no está asignado a tareas. Lo que marcó sigue con su nombre. Para que no pueda volver a entrar, desactívalo en el panel de Supabase, en Authentication.`
    };
  } catch (error) {
    if (error && error.regla) return { ok: false, error: error.message };
    return { ok: false, error: "No hay conexión. Este cambio no se guardó. Márcalo de nuevo cuando vuelva el wifi." };
  }
};
