function isoQuito(fecha) {
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(fecha).map((p) => [p.type, p.value]));
  const hora = partes.hour === "24" ? "00" : partes.hour;
  return `${partes.year}-${partes.month}-${partes.day}T${hora}:${partes.minute}:${partes.second}-05:00`;
}

function marcaAhora() {
  return isoQuito(new Date());
}

const LUGARES = [
  "Salon azul",
  "Casa Blanca",
  "Potion Interno da vinci",
  "Teatro Shakeaspeare",
  "Teatro Calderon de la barca"
];

let PERSONAS = [];
let tareas = [];
let historial = [];

const estado = {
  usuarioId: "",
  vista: "entrada",
  tareaId: null,
  sinWifi: false,
  aviso: null,
  filtro: "todas",
  usuarioNuevo: "",
  usuarioError: "",
  busqueda: "",
  fichaId: "",
  fichaNombre: "",
  fichaRol: "estudiante",
  fichaError: "",
  cuentaId: "",
  cuentaNombre: "",
  cuentaRol: "estudiante",
  cuentaError: "",
  claveError: ""
};

const ICONOS = {
  pendiente: "i-pendiente",
  proxima: "i-proxima",
  ejecucion: "i-ejecucion",
  vencida: "i-vencida",
  completada: "i-completada"
};

const NOMBRES = {
  pendiente: "Pendiente",
  proxima: "Próxima a vencer",
  ejecucion: "En ejecución",
  vencida: "Vencida",
  completada: "Completada"
};

function usuario() {
  return PERSONAS.find((p) => p.id === estado.usuarioId);
}

function esAdmin() {
  const persona = usuario();
  return Boolean(persona && persona.rol === "admin");
}

function estudiantes() {
  return PERSONAS.filter((p) => p.rol === "estudiante");
}

function estadoTiempo(tarea) {
  if (tarea.confirmada) return "completada";
  const falta = new Date(tarea.limite) - Date.now();
  if (falta <= 0) return "vencida";
  if (falta <= 30 * 60 * 1000) return "proxima";
  if (tarea.pasos.some((p) => p.marca)) return "ejecucion";
  return "pendiente";
}

function sinResponsables(tarea) {
  return !tarea.confirmada && tarea.responsables.length === 0;
}

function tarde(tarea) {
  return Boolean(tarea.confirmada && new Date(tarea.confirmada.en) > new Date(tarea.limite));
}

function pasosHechos(tarea) {
  return tarea.pasos.filter((p) => p.marca).length;
}

function rango(tarea) {
  return { vencida: 0, proxima: 1, ejecucion: 2, pendiente: 3, completada: 4 }[estadoTiempo(tarea)];
}

function ordenadas(lista) {
  return [...lista].sort((a, b) => rango(a) - rango(b) || new Date(a.limite) - new Date(b.limite));
}

function visibles() {
  const persona = usuario().nombre;
  let lista = esAdmin() ? tareas : tareas.filter((t) => t.responsables.includes(persona));
  const q = estado.busqueda.trim().toLowerCase();
  if (q) lista = lista.filter((t) => `${t.titulo} ${t.lugar || ""}`.toLowerCase().includes(q));
  if (estado.filtro !== "todas") lista = lista.filter((t) => estadoTiempo(t) === estado.filtro);
  return ordenadas(lista);
}

function partesQuito(iso) {
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  if (partes.hour === "24") partes.hour = "00";
  return partes;
}

function fmtFecha(iso) {
  const p = partesQuito(iso);
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${Number(p.day)} ${meses[Number(p.month) - 1]} ${p.year}, ${p.hour}:${p.minute}`;
}

function fmtHora(iso) {
  const p = partesQuito(iso);
  return `${p.hour}:${p.minute}`;
}

function el(tag, attrs, ...hijos) {
  const nodo = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (v == null || v === false) return;
    if (k === "class") nodo.className = v;
    else if (k === "text") nodo.textContent = v;
    else if (k.startsWith("on")) nodo.addEventListener(k.slice(2), v);
    else if (v === true) nodo.setAttribute(k, "");
    else nodo.setAttribute(k, v);
  });
  hijos.flat().forEach((h) => {
    if (h == null || h === false) return;
    nodo.append(h.nodeType ? h : document.createTextNode(h));
  });
  return nodo;
}

function icono(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

function insignia(tipo) {
  return el("span", { class: `insignia e-${tipo}` }, icono(ICONOS[tipo]), NOMBRES[tipo]);
}

function insigniasDe(tarea) {
  const grupo = el("div", { class: "insignias" });
  grupo.append(insignia(estadoTiempo(tarea)));
  return grupo;
}

function metaDe(tarea) {
  const hechos = pasosHechos(tarea);
  const quienes = tarea.responsables.length ? tarea.responsables.join(", ") : "Sin responsables";
  const hora = estadoTiempo(tarea) === "vencida"
    ? el("span", {}, "Hora límite ", el("span", { class: "hora-vencida", text: fmtFecha(tarea.limite) }))
    : `Hasta el ${fmtFecha(tarea.limite)}`;
  const extra = tarea.confirmada ? ` · Confirmada por ${tarea.confirmada.por}, ${fmtHora(tarea.confirmada.en)}` : "";
  const nodo = el("p", { class: "meta" }, hora, ` · ${tarea.lugar || "Sin lugar"} · ${hechos} de ${tarea.pasos.length} pasos · ${quienes}${extra}`);
  if (tarde(tarea)) nodo.append(el("span", { class: "tarde", text: "Completada después de la hora límite" }));
  return nodo;
}

function avisoNodo(tipo, texto, role) {
  const icon = tipo === "exito" ? "i-completada" : tipo === "advertencia" ? "i-proxima" : "i-vencida";
  return el("div", { class: `aviso a-${tipo}`, role }, icono(icon), el("span", { text: texto }));
}

function puedeEditar(tarea) {
  if (tarea.confirmada) return false;
  if (esAdmin()) return true;
  return tarea.responsables.includes(usuario().nombre);
}

function anotar(tareaId, texto) {
  historial.unshift({ en: marcaAhora(), quien: usuario().nombre, tareaId, texto });
}

function tituloTarea(id) {
  const tarea = tareas.find((t) => t.id === id);
  return tarea ? tarea.titulo : "Tarea eliminada";
}

function avisoSinConexion() {
  estado.aviso = {
    tipo: "error",
    texto: "No hay conexión. Este cambio no se guardó. Márcalo de nuevo cuando vuelva el wifi."
  };
}

async function guardar(cambio) {
  if (estado.sinWifi) {
    avisoSinConexion();
    pintar();
    return false;
  }
  const copiaTareas = JSON.stringify(tareas);
  const copiaHistorial = JSON.stringify(historial);
  cambio();
  try {
    const datos = await almacen.guardar(tareas, historial);
    tareas = datos.tareas;
    historial = datos.historial;
    PERSONAS = datos.personas;
    return true;
  } catch (error) {
    let sincronizo = false;
    if (almacen.modo === "supabase") {
      try {
        const datos = await almacen.leer();
        tareas = datos.tareas;
        historial = datos.historial;
        PERSONAS = datos.personas;
        sincronizo = true;
      } catch {
        sincronizo = false;
      }
    }
    if (!sincronizo) {
      tareas = JSON.parse(copiaTareas);
      historial = JSON.parse(copiaHistorial);
    }
    if (error && error.regla) estado.aviso = { tipo: "error", texto: error.message };
    else avisoSinConexion();
    pintar();
    return false;
  }
}

function debeCambiar() {
  return Boolean(usuario() && usuario().debeCambiarClave);
}

function ir(vista, tareaId) {
  if (!usuario()) vista = "entrada";
  if (debeCambiar()) vista = "clave";
  estado.vista = vista;
  estado.tareaId = tareaId || null;
  estado.aviso = vista === "entrada" ? estado.aviso : null;
  const hash = vista === "nueva" ? "#/nueva" : vista === "historial" ? "#/historial" : vista === "usuarios" ? "#/usuarios" : vista === "detalle" ? `#/tarea/${tareaId}` : "#/";
  if (vista !== "entrada" && location.hash !== hash) history.pushState(null, "", hash);
  pintar();
}

function pintarSesion() {
  const caja = document.getElementById("perfiles");
  caja.replaceChildren();
  const persona = usuario();
  if (!persona) return;
  caja.append(el("span", { class: "pequeno", text: persona.nombre }));
  caja.append(el("button", { type: "button", text: "Salir", onclick: salir }));
}

async function salir() {
  await almacen.salir();
  estado.usuarioId = "";
  PERSONAS = [];
  tareas = [];
  historial = [];
  estado.aviso = null;
  ir("entrada");
}

function vistaEntrada() {
  return el("section", { class: "panel entrada" },
    bloqueAviso(),
    el("h1", { text: "Entrar" }),
    el("p", { class: "suave", text: "Usa el correo de la cuenta. La contraseña se entrega en persona." }),
    el("form", {
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        if (estado.sinWifi) {
          avisoSinConexion();
          pintar();
          return;
        }
        const datos = new FormData(e.target);
        const entrada = await almacen.entrar(String(datos.get("nombre") || ""), String(datos.get("clave") || ""));
        if (!entrada.ok) {
          estado.aviso = { tipo: "error", texto: entrada.error };
          pintar();
          return;
        }
        await cargar();
        estado.aviso = null;
        ir("lista");
      }
    },
      el("div", { class: "campo" },
        el("label", { for: "nombre-sesion", text: "Correo" }),
        el("input", { id: "nombre-sesion", name: "nombre", type: "email", autocomplete: "username" })),
      el("div", { class: "campo" },
        el("label", { for: "clave-sesion", text: "Contraseña" }),
        el("input", { id: "clave-sesion", name: "clave", type: "password", autocomplete: "current-password" })),
      el("button", { type: "submit", class: "boton primario", text: "Entrar" })));
}

function vistaClave() {
  return el("section", { class: "panel entrada" },
    bloqueAviso(),
    debeCambiar() ? null : el("a", { class: "boton secundario", href: "#/", text: "Volver", style: "align-self:flex-start" }),
    el("h1", { text: "Nueva contraseña" }),
    el("p", { class: "suave", text: almacen.modo === "supabase"
      ? "Esta contraseña es la de tu sesión. La de otra persona se cambia en el panel de Supabase. Elige una de al menos 8 caracteres."
      : "La contraseña temporal se reemplaza ahora. Elige una de al menos 8 caracteres." }),
    el("form", {
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const datos = new FormData(e.target);
        const clave = String(datos.get("clave") || "");
        const repetida = String(datos.get("repetida") || "");
        if (clave !== repetida) {
          estado.aviso = { tipo: "error", texto: "Las dos contraseñas tienen que coincidir." };
          pintar();
          return;
        }
        const resultado = await almacen.cambiarClave(clave);
        if (!resultado.ok) {
          estado.aviso = { tipo: "error", texto: resultado.error };
          pintar();
          return;
        }
        await cargar();
        estado.aviso = { tipo: "exito", texto: "La contraseña quedó guardada." };
        ir("lista");
      }
    },
      el("div", { class: "campo" },
        el("label", { for: "clave-nueva", text: "Contraseña nueva" }),
        el("input", { id: "clave-nueva", name: "clave", type: "password", autocomplete: "new-password" })),
      el("div", { class: "campo" },
        el("label", { for: "clave-repetida", text: "Repetir contraseña" }),
        el("input", { id: "clave-repetida", name: "repetida", type: "password", autocomplete: "new-password" })),
      el("button", { type: "submit", class: "boton primario", text: "Guardar contraseña" })));
}

function pintarReloj() {
  const texto = new Intl.DateTimeFormat("es-EC", {
    timeZone: "America/Guayaquil",
    weekday: "long",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(new Date());
  document.getElementById("reloj").textContent = `${texto} · hora de Quito`;
}

function bloqueAviso() {
  if (!estado.aviso) return null;
  return avisoNodo(estado.aviso.tipo, estado.aviso.texto, estado.aviso.tipo === "error" ? "alert" : "status");
}

function indicadores(lista) {
  const grupos = [
    ["vencidas", "Vencidas", "Ninguna vencida", lista.filter((t) => estadoTiempo(t) === "vencida").length],
    ["proximas", "Próximas a vencer", "Ninguna próxima a vencer", lista.filter((t) => estadoTiempo(t) === "proxima").length],
    ["ejecucion", "En ejecución", "Ninguna en ejecución", lista.filter((t) => estadoTiempo(t) === "ejecucion").length],
    ["pendientes", "Pendientes", "Ninguna pendiente", lista.filter((t) => estadoTiempo(t) === "pendiente").length],
    ["completadas", "Completadas", "Ninguna completada", lista.filter((t) => estadoTiempo(t) === "completada").length]
  ];
  const valorDe = { vencidas: "vencida", proximas: "proxima", ejecucion: "ejecucion", pendientes: "pendiente", completadas: "completada" };
  return el("div", { class: "rejilla", role: "group", "aria-label": "Filtrar por estado" }, grupos.map(([clase, plural, cero, n]) => {
    const valor = valorDe[clase];
    const activo = estado.filtro === valor;
    return el("button", {
      type: "button",
      class: `indicador ${clase}${activo ? " activo" : ""}`,
      "aria-pressed": activo ? "true" : "false",
      onclick: () => {
        estado.filtro = activo ? "todas" : valor;
        pintar();
      }
    },
      el("div", { class: "numero", text: String(n) }),
      el("div", { class: "pequeno etiqueta-estado", text: n === 0 ? cero : plural }));
  }));
}

function cajaObservacion(tarea) {
  return el("div", { class: "campo observacion" },
    el("label", { for: `obs-${tarea.id}`, text: "Observación" }),
    el("textarea", {
      id: `obs-${tarea.id}`,
      rows: "3",
      placeholder: "Si hay algo que anotar",
      text: tarea.observacion || "",
      onfocus: (e) => { e.target.dataset.previo = tarea.observacion || ""; },
      onblur: async (e) => {
        const texto = e.target.value.trim();
        const previo = e.target.dataset.previo || "";
        if (texto === previo) return;
        e.target.dataset.previo = texto;
        const ok = await guardar(() => {
          tarea.observacion = texto;
          anotar(tarea.id, texto ? `Dejó una observación: ${texto}` : "Borró la observación.");
          estado.aviso = null;
        });
        if (!ok) {
          e.target.value = previo;
          e.target.dataset.previo = previo;
        }
      }
    }));
}

function tarjeta(tarea) {
  const tiempo = estadoTiempo(tarea);
  return el("article", { class: `tarjeta ${tiempo} con-nota` },
    el("div", {},
      insigniasDe(tarea),
      el("h2", { text: tarea.titulo, style: "margin-top:8px" }),
      metaDe(tarea),
      el("div", { class: "fila", style: "margin-top:12px" },
        el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Ver tarea" }))),
    cajaObservacion(tarea)
  );
}

function filaPaso(tarea, paso) {
  const marcado = Boolean(paso.marca);
  const detalle = marcado
    ? `Marcado por ${paso.marca.por}, ${fmtHora(paso.marca.en)}`
    : "Sin marcar";
  const cuerpo = el("span", {}, paso.texto, el("span", { class: "quien", text: detalle }));
  const casilla = el("span", { class: "casilla", "aria-hidden": "true" }, marcado ? icono("i-check") : null);
  if (!puedeEditar(tarea)) {
    return el("div", { class: `paso texto${marcado ? " marcado" : ""}` }, casilla, cuerpo);
  }
  return el("button", {
    type: "button",
    class: `paso${marcado ? " marcado" : ""}`,
    onclick: async () => {
      const ok = await guardar(() => {
        paso.marca = marcado ? null : { por: usuario().nombre, en: marcaAhora() };
        anotar(tarea.id, marcado ? `Desmarcó «${paso.texto}».` : `Marcó «${paso.texto}».`);
        estado.aviso = null;
      });
      if (ok) pintar();
    }
  }, casilla, cuerpo);
}

function vistaLista() {
  const lista = visibles();
  const titulo = esAdmin() ? "Tablero de cumplimiento" : "Mis tareas";
  const vacio = esAdmin()
    ? (tareas.length
      ? el("div", { class: "vacio" }, el("h2", { text: "No hay tareas con ese filtro" }), el("p", { class: "suave pequeno", text: "Prueba otro estado o limpia la búsqueda." }))
      : el("div", { class: "vacio" }, el("h2", { text: "Todavía no hay tareas" }), el("p", { class: "suave pequeno", text: "Cuando crees la primera, va a aparecer en el tablero." })))
    : el("div", { class: "vacio" }, el("h2", { text: "No tienes tareas" }), el("p", { class: "suave pequeno", text: "Cuando un administrador te asigne una, va a aparecer aquí." }));

  const filtros = esAdmin() ? el("div", { class: "fila" },
    el("div", { class: "campo" },
      el("label", { for: "buscar", text: "Buscar por título o lugar" }),
      el("input", { id: "buscar", value: estado.busqueda, oninput: (e) => { estado.busqueda = e.target.value; pintar(); } })),
    el("div", { class: "campo" },
      el("label", { for: "filtro", text: "Estado" }),
      el("select", { id: "filtro", onchange: (e) => { estado.filtro = e.target.value; pintar(); } },
        [["todas", "Todas"], ["vencida", "Vencida"], ["proxima", "Próxima a vencer"], ["ejecucion", "En ejecución"], ["pendiente", "Pendiente"], ["completada", "Completada"]]
          .map(([valor, nombre]) => el("option", { value: valor, selected: estado.filtro === valor ? true : null, text: nombre }))))
  ) : null;

  const cuerpo = !lista.length ? vacio : esAdmin()
    ? el("div", { class: "tabla-scroll" }, tabla(lista))
    : el("div", { class: "lista-tarjetas" }, lista.map(tarjeta));

  return el("section", {},
    bloqueAviso(),
    el("div", { class: "encabezado" },
      el("h1", { text: titulo }),
      el("div", { class: "fila" },
        el("a", { class: "boton secundario", href: "#/historial", text: "Historial" }),
        almacen.modo === "supabase" ? el("button", {
          type: "button", class: "boton secundario", text: "Contraseña",
          onclick: () => { estado.vista = "clave"; estado.aviso = null; estado.claveError = ""; pintar(); }
        }) : null,
        esAdmin() ? el("a", { class: "boton secundario", href: "#/usuarios", text: "Usuarios" }) : null,
        esAdmin() ? el("a", { class: "boton primario", href: "#/nueva", text: "Nueva tarea" }) : null)),
    esAdmin() ? indicadores(tareas) : null,
    filtros,
    cuerpo
  );
}

function tabla(lista) {
  const filas = lista.map((tarea) => {
    const hora = estadoTiempo(tarea) === "vencida"
      ? el("span", { class: "hora-vencida", text: fmtFecha(tarea.limite) })
      : fmtFecha(tarea.limite);
    const accion = sinResponsables(tarea)
      ? el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Asignar" })
      : el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Ver tarea" });
    return el("tr", {},
      el("td", { text: tarea.titulo }),
      el("td", { text: tarea.lugar || "Sin lugar" }),
      el("td", { text: tarea.responsables.length ? tarea.responsables.join(", ") : "Sin responsables" }),
      el("td", {}, cajaObservacion(tarea)),
      el("td", {}, hora),
      el("td", {}, insigniasDe(tarea), tarde(tarea) ? el("span", { class: "tarde", text: "Completada después de la hora límite" }) : null),
      el("td", {}, accion));
  });
  return el("table", {},
    el("thead", {}, el("tr", {}, ["Tarea", "Lugar", "Responsables", "Observación", "Hora límite", "Estado", ""].map((t) => el("th", { text: t })))),
    el("tbody", {}, filas));
}

function eventosDe(persona) {
  if (!persona || persona.rol === "admin") return historial;
  const ids = new Set(tareas.filter((t) => t.responsables.includes(persona.nombre)).map((t) => t.id));
  return historial.filter((h) => ids.has(h.tareaId));
}

function bloqueHistorial(lista, titulo) {
  const cuerpo = lista.length
    ? el("div", { class: "historial" }, lista.map((h) => el("article", { class: "evento" },
      el("span", { class: "pequeno suave", text: fmtHora(h.en) }),
      el("p", { style: "margin:0" }, el("b", { text: h.quien }), ` · ${tituloTarea(h.tareaId)}. ${h.texto}`))))
    : el("div", { class: "vacio" }, el("h2", { text: "Todavía no hay movimientos" }), el("p", { class: "suave pequeno", text: "Cuando alguien marque un paso, va a quedar anotado aquí." }));
  return el("section", {}, titulo ? el("h2", { text: titulo, style: "margin-bottom:12px" }) : null, cuerpo);
}

function vistaHistorial() {
  const lista = eventosDe(usuario());
  return el("section", {},
    bloqueAviso(),
    el("div", { class: "encabezado" },
      el("h1", { text: esAdmin() ? "Historial del evento" : "Historial de mis tareas" }),
      el("a", { class: "boton secundario", href: "#/", text: "Volver" })),
    el("p", { class: "suave", text: "Quién hizo qué, y a qué hora. Lo más reciente está arriba." }),
    bloqueHistorial(lista, "")
  );
}

function vistaDetalle() {
  const tarea = tareas.find((t) => t.id === estado.tareaId);
  if (!tarea || (!esAdmin() && !tarea.responsables.includes(usuario().nombre))) {
    return el("section", {}, el("h1", { text: "Esta tarea no está en tu lista" }), el("a", { class: "boton secundario", href: "#/", text: "Volver" }));
  }
  const tiempo = estadoTiempo(tarea);
  const hechos = pasosHechos(tarea);
  const completa = hechos === tarea.pasos.length;
  const puedeConfirmar = !tarea.confirmada && tarea.responsables.includes(usuario().nombre);
  const pasos = el("div", {}, tarea.pasos.map((p) => {
    const fila = filaPaso(tarea, p);
    if (esAdmin() && !tarea.confirmada && !p.marca && tarea.pasos.length > 1) {
      return el("div", {}, fila, el("button", {
        type: "button", class: "boton peligro", text: "Quitar paso",
        onclick: async () => {
          const ok = await guardar(() => {
            tarea.pasos = tarea.pasos.filter((x) => x.id !== p.id);
            anotar(tarea.id, `Quitó el paso «${p.texto}».`);
            estado.aviso = null;
          });
          if (ok) pintar();
        }
      }));
    }
    return fila;
  }));

  return el("section", { class: "pila" },
    bloqueAviso(),
    el("a", { class: "boton secundario", href: "#/", text: "Volver", style: "align-self:flex-start" }),
    el("article", { class: `tarjeta ${tiempo}` },
      el("div", { class: "con-nota" },
        el("div", {},
          insigniasDe(tarea),
          el("h1", { text: tarea.titulo, style: "margin-top:8px" }),
          metaDe(tarea),
          tiempo === "proxima" ? el("div", { style: "margin-top:12px" }, avisoNodo("advertencia", "Faltan menos de 30 minutos para la hora límite.", "status")) : null),
        cajaObservacion(tarea)),
      pasos,
      esAdmin() && !tarea.confirmada ? formularioEditar(tarea) : null,
      esAdmin() && !tarea.confirmada ? formularioPaso(tarea) : null,
      puedeConfirmar ? el("div", { class: "fila", style: "margin-top:12px" },
        el("button", {
          type: "button", class: "boton primario", disabled: completa ? null : true, text: "Confirmar tarea",
          onclick: async () => {
            if (!completa) return;
            const ok = await guardar(() => {
              tarea.confirmada = { por: usuario().nombre, en: marcaAhora() };
              anotar(tarea.id, tarde(tarea) ? "Confirmó la tarea después de la hora límite." : "Confirmó la tarea.");
              estado.aviso = { tipo: "exito", texto: `Tarea confirmada. ${tarea.titulo} quedó completada.` };
            });
            if (ok) pintar();
          }
        }),
        completa ? null : el("span", { class: "mensaje", text: "Falta un paso por marcar." })
      ) : null,
      esAdmin() && tarea.confirmada ? el("button", {
        type: "button", class: "boton secundario", text: "Reabrir", style: "margin-top:12px;align-self:flex-start",
        onclick: async () => {
          const ok = await guardar(() => {
            tarea.confirmada = null;
            anotar(tarea.id, "Reabrió la tarea. Los pasos siguen marcados.");
            estado.aviso = { tipo: "exito", texto: `${tarea.titulo} volvió a abrirse. Los pasos siguen marcados.` };
          });
          if (ok) pintar();
        }
      }) : null,
      esAdmin() && sinResponsables(tarea) ? formularioReasignar(tarea) : null,
      bloqueHistorial(historial.filter((h) => h.tareaId === tarea.id).slice(0, 6), "Historial de esta tarea")
    )
  );
}

function formularioEditar(tarea) {
  const fecha = String(tarea.limite || "").slice(0, 10);
  const hora = String(tarea.limite || "").slice(11, 16);
  const marcados = new Set(tarea.responsables);
  return el("form", {
    class: "pila",
    novalidate: true,
    onsubmit: async (e) => {
      e.preventDefault();
      const datos = new FormData(e.target);
      const titulo = String(datos.get("titulo") || "").trim();
      const lugar = String(datos.get("lugar") || "");
      const limite = armarLimite(String(datos.get("fecha") || ""), String(datos.get("hora") || ""));
      const responsables = datos.getAll("responsables");
      if (!titulo || !LUGARES.includes(lugar) || !limite) {
        estado.aviso = { tipo: "error", texto: "La ficha necesita título, lugar y hora límite." };
        pintar();
        return;
      }
      const ok = await guardar(() => {
        tarea.titulo = titulo;
        tarea.lugar = lugar;
        tarea.limite = limite;
        tarea.responsables = [...responsables];
        anotar(tarea.id, "Actualizó la ficha de la tarea.");
        estado.aviso = { tipo: "exito", texto: `${titulo} quedó actualizada.` };
      });
      if (ok) pintar();
    }
  },
    el("h2", { text: "Editar ficha" }),
    el("div", { class: "campo" },
      el("label", { for: "titulo-editar", text: "Título" }),
      el("input", { id: "titulo-editar", name: "titulo", value: tarea.titulo })),
    el("div", { class: "campo" },
      el("label", { for: "lugar-editar", text: "Lugar" }),
      el("select", { id: "lugar-editar", name: "lugar" },
        LUGARES.map((nombre) => el("option", { value: nombre, selected: tarea.lugar === nombre ? true : null, text: nombre })))),
    el("div", { class: "fila" },
      el("div", { class: "campo" },
        el("label", { for: "fecha-editar", text: "Fecha límite" }),
        el("input", { id: "fecha-editar", name: "fecha", type: "date", lang: "en-GB", value: fecha })),
      el("div", { class: "campo" },
        el("label", { for: "hora-editar", text: "Hora límite" }),
        el("input", { id: "hora-editar", name: "hora", type: "time", lang: "en-GB", step: "60", value: hora }))),
    el("fieldset", { class: "checks", style: "border:0;padding:0;margin:0" },
      el("legend", { class: "pequeno suave", text: "Responsables" }),
      estudiantes().map((p) => el("label", {},
        el("input", { type: "checkbox", name: "responsables", value: p.nombre, checked: marcados.has(p.nombre) ? true : null }),
        p.nombre))),
    el("button", { type: "submit", class: "boton secundario", text: "Guardar ficha" }));
}

function formularioPaso(tarea) {
  return el("form", {
    class: "fila",
    onsubmit: async (e) => {
      e.preventDefault();
      const texto = new FormData(e.target).get("paso").trim();
      if (!texto) return;
      const ok = await guardar(() => {
        tarea.pasos.push({ id: `${tarea.id}-${Date.now()}`, texto, marca: null });
        anotar(tarea.id, `Agregó el paso «${texto}».`);
        estado.aviso = null;
      });
      if (ok) pintar();
    }
  },
    el("div", { class: "campo" },
      el("label", { for: "paso-nuevo", text: "Agregar paso" }),
      el("input", { id: "paso-nuevo", name: "paso" })),
    el("button", { type: "submit", class: "boton secundario", text: "Agregar" }));
}

function formularioReasignar(tarea) {
  return el("form", {
    class: "fila",
    onsubmit: async (e) => {
      e.preventDefault();
      const nombre = new FormData(e.target).get("persona");
      const ok = await guardar(() => {
        if (!tarea.responsables.includes(nombre)) tarea.responsables.push(nombre);
        anotar(tarea.id, `Asignó la tarea a ${nombre}.`);
        estado.aviso = { tipo: "exito", texto: `${tarea.titulo} quedó con ${nombre}.` };
      });
      if (ok) pintar();
    }
  },
    el("div", { class: "campo" },
      el("label", { for: "persona", text: "Nuevo responsable" }),
      el("select", { id: "persona", name: "persona" }, estudiantes().map((p) => el("option", { value: p.nombre, text: p.nombre })))),
    el("button", { type: "submit", class: "boton primario", text: "Reasignar" }));
}

function armarLimite(fecha, hora) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return "";
  const partes = /^(\d{2}):(\d{2})/.exec(hora);
  if (!partes) return "";
  const iso = `${fecha}T${partes[1]}:${partes[2]}:00-05:00`;
  const momento = new Date(iso);
  return Number.isNaN(momento.getTime()) ? "" : iso;
}

function opcionRol(valor, actual, texto) {
  return el("option", { value: valor, selected: actual === valor ? true : null, text: texto });
}

function panelCuentasNube() {
  if (!estado.fichaId || !PERSONAS.some((p) => p.id === estado.fichaId)) {
    const primera = PERSONAS[0];
    estado.fichaId = primera ? primera.id : "";
    estado.fichaNombre = primera ? primera.nombre : "";
    estado.fichaRol = primera ? primera.rol : "estudiante";
  }
  return el("div", { class: "pila" },
    el("form", {
      class: "panel",
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        if (!estado.fichaId) return;
        if (estado.sinWifi) {
          avisoSinConexion();
          pintar();
          return;
        }
        const cuerpo = await almacen.actualizarPerfil(estado.fichaId, estado.fichaNombre, estado.fichaRol);
        if (!cuerpo.ok) {
          estado.fichaError = cuerpo.error || "No se pudo guardar la ficha.";
          pintar();
          return;
        }
        PERSONAS = cuerpo.personas;
        if (cuerpo.tareas) tareas = cuerpo.tareas;
        if (cuerpo.historial) historial = cuerpo.historial;
        const guardada = PERSONAS.find((p) => p.id === estado.fichaId);
        if (guardada) {
          estado.fichaNombre = guardada.nombre;
          estado.fichaRol = guardada.rol;
        }
        estado.fichaError = "";
        estado.aviso = {
          tipo: "exito",
          texto: guardada && guardada.id === estado.usuarioId && guardada.rol !== "admin"
            ? "La ficha quedó guardada. Si ya no eres administrador, al recargar verás solo tus tareas."
            : "La ficha quedó guardada."
        };
        pintar();
      }
    },
      el("h2", { text: "Nombre y rol" }),
      el("p", { class: "suave pequeno", text: estado.fichaId ? `Id de Authentication: ${estado.fichaId}` : "Todavía no hay fichas." }),
      PERSONAS.length ? el("div", { class: "campo" },
        el("label", { for: "ficha-persona", text: "Ficha" }),
        el("select", {
          id: "ficha-persona",
          onchange: (e) => {
            const persona = PERSONAS.find((p) => p.id === e.target.value);
            if (!persona) return;
            estado.fichaId = persona.id;
            estado.fichaNombre = persona.nombre;
            estado.fichaRol = persona.rol;
            estado.fichaError = "";
            pintar();
          }
        }, PERSONAS.map((p) => el("option", { value: p.id, selected: p.id === estado.fichaId ? true : null, text: p.nombre })))) : null,
      el("div", { class: `campo${estado.fichaError ? " error" : ""}` },
        el("label", { for: "ficha-nombre", text: "Nombre" }),
        el("input", { id: "ficha-nombre", value: estado.fichaNombre, oninput: (e) => { estado.fichaNombre = e.target.value; } }),
        estado.fichaError ? el("p", { class: "mensaje", text: estado.fichaError }) : null),
      el("div", { class: "campo" },
        el("label", { for: "ficha-rol", text: "Rol" }),
        el("select", { id: "ficha-rol", onchange: (e) => { estado.fichaRol = e.target.value; } },
          opcionRol("admin", estado.fichaRol, "Administrador"),
          opcionRol("estudiante", estado.fichaRol, "Staff"))),
      el("button", { type: "submit", class: "boton primario", text: "Guardar ficha", disabled: PERSONAS.length ? null : true })),
    el("form", {
      class: "panel",
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const datos = new FormData(e.target);
        estado.cuentaId = String(datos.get("id") || "").trim();
        estado.cuentaNombre = String(datos.get("nombre") || "");
        estado.cuentaRol = String(datos.get("rol") || "estudiante");
        if (estado.sinWifi) {
          avisoSinConexion();
          pintar();
          return;
        }
        const cuerpo = await almacen.crearFicha(estado.cuentaId, estado.cuentaNombre, estado.cuentaRol);
        if (!cuerpo.ok) {
          estado.cuentaError = cuerpo.error || "No se pudo guardar la ficha.";
          pintar();
          return;
        }
        PERSONAS = cuerpo.personas;
        estado.cuentaId = "";
        estado.cuentaNombre = "";
        estado.cuentaRol = "estudiante";
        estado.cuentaError = "";
        estado.fichaId = "";
        estado.aviso = { tipo: "exito", texto: "La ficha ya está en el staff. La contraseña sigue siendo la de Authentication." };
        pintar();
      }
    },
      el("h2", { text: "Ficha de una cuenta ya creada" }),
      el("p", { class: "suave pequeno", text: "El id se copia de Authentication, en el panel de Supabase. Sin esa cuenta, la ficha no se puede guardar." }),
      el("div", { class: `campo${estado.cuentaError ? " error" : ""}` },
        el("label", { for: "cuenta-id", text: "Id de la cuenta" }),
        el("input", { id: "cuenta-id", name: "id", value: estado.cuentaId, autocomplete: "off" }),
        el("label", { for: "cuenta-nombre", text: "Nombre" }),
        el("input", { id: "cuenta-nombre", name: "nombre", value: estado.cuentaNombre }),
        el("label", { for: "cuenta-rol", text: "Rol" }),
        el("select", { id: "cuenta-rol", name: "rol" },
          opcionRol("estudiante", estado.cuentaRol, "Staff"),
          opcionRol("admin", estado.cuentaRol, "Administrador")),
        estado.cuentaError ? el("p", { class: "mensaje", text: estado.cuentaError }) : null),
      el("button", { type: "submit", class: "boton primario", text: "Agregar ficha" })),
    el("form", {
      class: "panel",
      novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const datos = new FormData(e.target);
        const clave = String(datos.get("clave") || "");
        const repetida = String(datos.get("repetida") || "");
        if (clave !== repetida) {
          estado.claveError = "Las dos contraseñas tienen que coincidir.";
          pintar();
          return;
        }
        if (estado.sinWifi) {
          avisoSinConexion();
          pintar();
          return;
        }
        const resultado = await almacen.cambiarClave(clave);
        if (!resultado.ok) {
          estado.claveError = resultado.error || "No se pudo cambiar la contraseña.";
          pintar();
          return;
        }
        estado.claveError = "";
        estado.aviso = { tipo: "exito", texto: "La contraseña quedó guardada." };
        pintar();
      }
    },
      el("h2", { text: "Cambiar mi contraseña" }),
      el("p", { class: "suave pequeno", text: "Solo cambia la contraseña de quien está en esta sesión. La de otra persona se restablece en el panel de Supabase." }),
      el("div", { class: `campo${estado.claveError ? " error" : ""}` },
        el("label", { for: "clave-propia", text: "Contraseña nueva" }),
        el("input", { id: "clave-propia", name: "clave", type: "password", autocomplete: "new-password" }),
        el("label", { for: "clave-propia-2", text: "Repetir contraseña" }),
        el("input", { id: "clave-propia-2", name: "repetida", type: "password", autocomplete: "new-password" }),
        estado.claveError ? el("p", { class: "mensaje", text: estado.claveError }) : null),
      el("button", { type: "submit", class: "boton primario", text: "Guardar contraseña" })));
}

function vistaUsuarios() {
  if (!esAdmin()) return vistaLista();
  const filas = PERSONAS.map((p) => el("tr", {},
    el("td", { text: p.nombre }),
    el("td", { text: p.correo || (almacen.modo === "supabase" ? "En Authentication" : "Sin correo") }),
    el("td", { text: p.rol === "admin" ? "Administrador" : "Staff" }),
    el("td", { text: almacen.modo === "supabase" ? "En el panel de Supabase" : (p.claveTemporal ? p.claveTemporal : "Ya ingresó") }),
    el("td", {}, p.rol === "admin" ? null : el("div", { class: "fila" },
      el("button", {
        type: "button", class: "boton secundario", text: "Restablecer",
        onclick: async () => {
          const cuerpo = await almacen.restablecer(p.id);
          if (!cuerpo.ok) {
            estado.aviso = { tipo: "error", texto: cuerpo.error };
            pintar();
            return;
          }
          PERSONAS = cuerpo.personas;
          estado.aviso = { tipo: "exito", texto: `${p.nombre} tiene una contraseña temporal nueva. Díselo en persona: ${cuerpo.persona.claveTemporal}.` };
          pintar();
        }
      }),
      el("button", {
        type: "button", class: "boton peligro", text: "Sacar del staff",
        onclick: async () => {
          const cuerpo = await almacen.sacar(p.id);
          if (!cuerpo.ok) {
            estado.aviso = { tipo: "error", texto: cuerpo.error };
            pintar();
            return;
          }
          PERSONAS = cuerpo.personas;
          tareas = cuerpo.tareas;
          historial = cuerpo.historial;
          estado.aviso = { tipo: "exito", texto: cuerpo.aviso || `${p.nombre} ya no está en el staff. Lo que marcó sigue con su nombre.` };
          pintar();
        }
      })))));
  return el("section", {},
    bloqueAviso(),
    el("div", { class: "encabezado" },
      el("h1", { text: "Administrar usuarios" }),
      el("a", { class: "boton secundario", href: "#/", text: "Volver" })),
    el("p", { class: "suave", text: almacen.modo === "supabase"
      ? "La cuenta (correo y contraseña) se crea en el panel de Supabase, en Authentication, y la contraseña se dice en persona. Aquí se guarda la ficha: nombre y rol. Restablecer la contraseña de otra persona, o borrar su acceso, también se hace en ese panel."
      : "Solo el administrador crea las cuentas de staff. No hay registro propio. La contraseña temporal se dice en persona." }),
    el("div", { class: "rejilla-usuarios" },
      el("div", { class: "panel" },
        el("h2", { text: "Usuarios registrados", style: "margin-bottom:12px" }),
        el("div", { class: "tabla-scroll" },
          el("table", {},
            el("thead", {}, el("tr", {}, ["Nombre", "Correo", "Tipo", "Contraseña temporal", ""].map((t) => el("th", { text: t })))),
            el("tbody", {}, filas)))),
      almacen.modo === "supabase" ? panelCuentasNube() : el("form", {
        class: "panel",
        novalidate: true,
        onsubmit: async (e) => {
          e.preventDefault();
          const formulario = new FormData(e.target);
          const nombre = String(formulario.get("nombre") || "").trim().replace(/\s+/g, " ");
          const correo = String(formulario.get("correo") || "").trim().toLowerCase();
          if (!nombre) {
            estado.usuarioNuevo = "";
            estado.usuarioError = "Escribe el nombre. Sin él no se puede crear la cuenta.";
            pintar();
            return;
          }
          if (!correo.includes("@")) {
            estado.usuarioNuevo = nombre;
            estado.usuarioError = "Escribe el correo. Sin él no se puede entrar.";
            pintar();
            return;
          }
          if (estado.sinWifi) {
            avisoSinConexion();
            pintar();
            return;
          }
          const cuerpo = await almacen.crearUsuario(nombre, correo);
          if (!cuerpo.ok) {
            estado.usuarioNuevo = nombre;
            estado.usuarioError = cuerpo.error || "No se pudo crear la cuenta.";
            pintar();
            return;
          }
          PERSONAS = cuerpo.personas;
          estado.usuarioNuevo = "";
          estado.usuarioError = "";
          estado.aviso = { tipo: "exito", texto: `${nombre} ya está en el staff. Dile la contraseña temporal en persona: ${cuerpo.persona.claveTemporal}.` };
          pintar();
        }
      },
        el("h2", { text: "Nuevo usuario de staff" }),
        el("div", { class: `campo${estado.usuarioError ? " error" : ""}` },
          el("label", { for: "nombre-usuario", text: "Nombre" }),
          el("input", { id: "nombre-usuario", name: "nombre", value: estado.usuarioNuevo }),
          el("label", { for: "correo-usuario", text: "Correo" }),
          el("input", { id: "correo-usuario", name: "correo", type: "email" }),
          estado.usuarioError ? el("p", { class: "mensaje", text: estado.usuarioError }) : null),
        el("button", { type: "submit", class: "boton primario", text: "Crear cuenta" })))
  );
}

function vistaNueva() {
  if (!esAdmin()) return vistaLista();
  return el("section", {},
    bloqueAviso(),
    el("div", { class: "encabezado" },
      el("h1", { text: "Nueva tarea" }),
      el("a", { class: "boton secundario", href: "#/", text: "Volver" })),
    formNueva({}, {})
  );
}

function formNueva(errores, valores) {
  return el("form", {
    class: "panel",
    novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      enviarNueva(new FormData(e.target));
    }
  }, camposNueva(errores, valores));
}

function pintarNueva(errores, valores) {
  document.getElementById("contenido").replaceChildren(el("section", {},
    el("div", { class: "encabezado" },
      el("h1", { text: "Nueva tarea" }),
      el("a", { class: "boton secundario", href: "#/", text: "Volver" })),
    formNueva(errores, valores)
  ));
}

async function enviarNueva(datos) {
  const titulo = String(datos.get("titulo") || "").trim();
  const lugar = String(datos.get("lugar") || "").trim();
  const fecha = String(datos.get("fecha") || "");
  const hora = String(datos.get("hora") || "");
  const limite = armarLimite(fecha, hora);
  const pasos = String(datos.get("pasos") || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const responsables = datos.getAll("responsables");
  const errores = {
    titulo: titulo ? "" : "Escribe el título de la tarea.",
    lugar: LUGARES.includes(lugar) ? "" : "Elige el lugar. Solo valen los del evento.",
    limite: limite ? "" : "Escribe la fecha y la hora límite. Sin ellas no se sabe cuándo vence.",
    pasos: pasos.length ? "" : "Escribe al menos un paso."
  };
  if (errores.titulo || errores.lugar || errores.limite || errores.pasos) {
    pintarNueva(errores, { titulo, lugar, fecha, hora, pasos: String(datos.get("pasos") || ""), responsables });
    return;
  }
  const ok = await guardar(() => {
    const id = `t-${Date.now()}`;
    tareas.push({
      id,
      titulo,
      lugar,
      limite,
      responsables: [...responsables],
      confirmada: null,
      observacion: "",
      pasos: pasos.map((texto, i) => ({ id: `n${i}-${Date.now()}`, texto, marca: null }))
    });
    anotar(id, responsables.length ? `Creó la tarea y la asignó a ${responsables.join(", ")}.` : "Creó la tarea sin responsables.");
    estado.aviso = { tipo: "exito", texto: `${titulo} ya está en el tablero.` };
    estado.vista = "lista";
    estado.tareaId = null;
    history.pushState(null, "", "#/");
  });
  if (ok) pintar();
}

function camposNueva(errores, valores) {
  const marcados = new Set(valores.responsables || []);
  return [
    el("div", { class: `campo${errores.titulo ? " error" : ""}` },
      el("label", { for: "titulo", text: "Título de la tarea" }),
      el("input", { id: "titulo", name: "titulo", value: valores.titulo || "" }),
      errores.titulo ? el("p", { class: "mensaje", text: errores.titulo }) : null),
    el("div", { class: `campo${errores.lugar ? " error" : ""}` },
      el("label", { for: "lugar", text: "Lugar" }),
      el("select", { id: "lugar", name: "lugar" },
        el("option", { value: "", text: "Elige el lugar" }),
        LUGARES.map((nombre) => el("option", { value: nombre, selected: valores.lugar === nombre ? true : null, text: nombre }))),
      errores.lugar ? el("p", { class: "mensaje", text: errores.lugar }) : null),
    el("div", { class: "fila" },
      el("div", { class: `campo${errores.limite ? " error" : ""}` },
        el("label", { for: "fecha", text: "Fecha límite" }),
        el("input", { id: "fecha", name: "fecha", type: "date", lang: "en-GB", value: valores.fecha || "" })),
      el("div", { class: `campo${errores.limite ? " error" : ""}` },
        el("label", { for: "hora", text: "Hora límite" }),
        el("input", { id: "hora", name: "hora", type: "time", lang: "en-GB", step: "60", value: valores.hora || "" }))),
    errores.limite ? el("p", { class: "mensaje", id: "limite-error", text: errores.limite }) : null,
    el("fieldset", { class: "checks", style: "border:0;padding:0;margin:0" },
      el("legend", { class: "pequeno suave", text: "Responsables. Puedes dejarla sin nadie. En el tablero se lee «Sin responsables»." }),
      estudiantes().map((p) => el("label", {},
        el("input", { type: "checkbox", name: "responsables", value: p.nombre, checked: marcados.has(p.nombre) ? true : null }),
        p.nombre))),
    el("div", { class: `campo${errores.pasos ? " error" : ""}` },
      el("label", { for: "pasos", text: "Pasos, uno por línea" }),
      el("textarea", { id: "pasos", name: "pasos", text: valores.pasos || "" }),
      errores.pasos ? el("p", { class: "mensaje", text: errores.pasos }) : null),
    el("button", { type: "submit", class: "boton primario", text: "Guardar tarea" })
  ];
}

function pintar() {
  const foco = document.activeElement;
  const buscar = foco && foco.id === "buscar" ? foco.selectionStart : null;
  pintarReloj();
  pintarSesion();
  const main = document.getElementById("contenido");
  const vista = !usuario()
    ? vistaEntrada()
    : (debeCambiar() || estado.vista === "clave") ? vistaClave()
    : estado.vista === "detalle" ? vistaDetalle()
      : estado.vista === "nueva" ? vistaNueva()
        : estado.vista === "historial" ? vistaHistorial()
          : estado.vista === "usuarios" ? vistaUsuarios()
            : vistaLista();
  main.replaceChildren(vista);
  if (buscar != null) {
    const campo = document.getElementById("buscar");
    if (campo) {
      campo.focus();
      campo.setSelectionRange(buscar, buscar);
    }
  }
}

function leerHash() {
  if (!usuario()) {
    estado.vista = "entrada";
    pintar();
    return;
  }
  if (debeCambiar()) {
    estado.vista = "clave";
    pintar();
    return;
  }
  const hash = location.hash;
  if (hash.startsWith("#/tarea/")) {
    estado.vista = "detalle";
    estado.tareaId = decodeURIComponent(hash.slice("#/tarea/".length));
  } else if (hash === "#/nueva") {
    estado.vista = "nueva";
    estado.tareaId = null;
  } else if (hash === "#/historial") {
    estado.vista = "historial";
    estado.tareaId = null;
  } else if (hash === "#/usuarios") {
    estado.vista = "usuarios";
    estado.tareaId = null;
  } else {
    estado.vista = "lista";
    estado.tareaId = null;
  }
  pintar();
}

document.getElementById("sin-wifi").addEventListener("change", (e) => {
  estado.sinWifi = e.target.checked;
  if (!estado.sinWifi && estado.aviso && estado.aviso.tipo === "error") estado.aviso = null;
  pintar();
});

async function cargar() {
  const yo = await almacen.sesion();
  if (!yo) {
    estado.usuarioId = "";
    return;
  }
  estado.usuarioId = yo.id;
  const datos = await almacen.leer();
  PERSONAS = datos.personas;
  tareas = datos.tareas;
  historial = datos.historial;
}

window.addEventListener("hashchange", leerHash);
window.addEventListener("popstate", leerHash);
function tonoOscuro(fase) {
  const tonos = [[5, 3, 7], [11, 6, 18], [26, 18, 40]];
  const x = ((fase % 1) + 1) % 1;
  const i = Math.floor(x * tonos.length) % tonos.length;
  const t = (x * tonos.length) % 1;
  const a = tonos[i];
  const b = tonos[(i + 1) % tonos.length];
  const m = a.map((canal, n) => Math.round(canal + (b[n] - canal) * t));
  return `rgb(${m[0]}, ${m[1]}, ${m[2]})`;
}

function pintarScroll() {
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alto = document.documentElement.scrollHeight - window.innerHeight;
  const avance = reducido || alto <= 0 ? 0 : Math.min(1, window.scrollY / alto);
  const raiz = document.documentElement.style;
  raiz.setProperty("--tono-cuerpo", tonoOscuro(avance));
  raiz.setProperty("--tono-cabecera", tonoOscuro(avance + 0.33));
  raiz.setProperty("--tono-pie", tonoOscuro(avance + 0.66));
}

document.addEventListener("click", (evento) => {
  const boton = evento.target.closest(".boton");
  if (!boton || boton.hasAttribute("disabled") || boton.classList.contains("peligro")) return;
  boton.classList.add("pintado");
  window.setTimeout(() => boton.classList.remove("pintado"), 700);
});

window.addEventListener("scroll", pintarScroll, { passive: true });
window.addEventListener("resize", pintarScroll);
pintarScroll();

almacen.preparar().then(cargar).then(leerHash);
setInterval(async () => {
  pintarReloj();
  if (!usuario() || estado.sinWifi || estado.vista !== "lista") return;
  let datos;
  try {
    datos = await almacen.leer();
  } catch {
    return;
  }
  tareas = datos.tareas;
  historial = datos.historial;
  PERSONAS = datos.personas;
  pintar();
}, 30000);
