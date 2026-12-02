const AHORA = new Date("2027-04-18T08:10:00");
const MARCA_AHORA = "2027-04-18T08:10:00";

const PERSONAS = [
  { id: "admin", nombre: "Administrador", rol: "admin" },
  { id: "camila", nombre: "Camila Ruiz", rol: "estudiante" },
  { id: "diego", nombre: "Diego Mora", rol: "estudiante" },
  { id: "mateo", nombre: "Mateo Lema", rol: "estudiante" },
  { id: "andres", nombre: "Andrés Vela", rol: "estudiante" },
  { id: "sofia", nombre: "Sofía Navarro", rol: "estudiante" }
];

const ESTUDIANTES = PERSONAS.filter((p) => p.rol === "estudiante" && p.id !== "sofia");

let tareas = [
  {
    id: "mesa",
    titulo: "Montar la mesa de registro",
    lugar: "Hall de entrada",
    limite: "2027-04-18T07:00:00",
    responsables: [],
    confirmada: null,
    pasos: [
      { id: "m1", texto: "Armar el mantel", marca: { por: "Lucía Paredes", en: "2027-04-18T06:40:00" } },
      { id: "m2", texto: "Colocar las escarapelas", marca: null },
      { id: "m3", texto: "Probar la impresora de gafetes", marca: null }
    ]
  },
  {
    id: "agua",
    titulo: "Reponer el agua de la sala de mentores",
    lugar: "Sala de mentores",
    limite: "2027-04-18T07:30:00",
    responsables: ["Diego Mora"],
    confirmada: null,
    pasos: [
      { id: "a1", texto: "Revisar los dispensadores", marca: null },
      { id: "a2", texto: "Avisar en la sala de mentores", marca: null }
    ]
  },
  {
    id: "jurado",
    titulo: "Recibir al jurado en la entrada principal",
    lugar: "Entrada principal",
    limite: "2027-04-18T08:30:00",
    responsables: ["Camila Ruiz", "Diego Mora"],
    confirmada: null,
    pasos: [
      { id: "j1", texto: "Tener listas las credenciales", marca: { por: "Camila Ruiz", en: "2027-04-18T07:50:00" } },
      { id: "j2", texto: "Acompañar al jurado hasta el teatro", marca: null }
    ]
  },
  {
    id: "pitch",
    titulo: "Abrir la sala de pitch",
    lugar: "Sala de pitch",
    limite: "2027-04-18T09:00:00",
    responsables: ["Camila Ruiz", "Mateo Lema"],
    confirmada: null,
    pasos: [
      { id: "p1", texto: "Confirmar sillas y mesas", marca: { por: "Mateo Lema", en: "2027-04-18T07:41:00" } },
      { id: "p2", texto: "Probar micrófono y proyector", marca: { por: "Camila Ruiz", en: "2027-04-18T07:55:00" } },
      { id: "p3", texto: "Colocar la señalética de la puerta", marca: null }
    ]
  },
  {
    id: "cronograma",
    titulo: "Publicar el cronograma de la pared",
    lugar: "Pared de la entrada",
    limite: "2027-04-18T07:00:00",
    responsables: ["Andrés Vela"],
    confirmada: { por: "Andrés Vela", en: "2027-04-18T07:15:00" },
    pasos: [
      { id: "c1", texto: "Imprimir la hoja del día", marca: { por: "Andrés Vela", en: "2027-04-18T06:50:00" } },
      { id: "c2", texto: "Pegarla en la pared de la entrada", marca: { por: "Andrés Vela", en: "2027-04-18T07:10:00" } }
    ]
  },
    {
    id: "kits",
    titulo: "Entregar kits de bienvenida al staff",
    lugar: "Mesa de staff",
    limite: "2027-04-18T08:00:00",
    responsables: ["Andrés Vela"],
    confirmada: { por: "Andrés Vela", en: "2027-04-18T07:15:00" },
    pasos: [
      { id: "k1", texto: "Contar los kits", marca: { por: "Andrés Vela", en: "2027-04-18T06:40:00" } },
      { id: "k2", texto: "Separar el de cada persona", marca: { por: "Andrés Vela", en: "2027-04-18T06:55:00" } },
      { id: "k3", texto: "Entregarlos en la mesa de staff", marca: { por: "Andrés Vela", en: "2027-04-18T07:15:00" } }
    ]
  },
  {
    id: "premios",
    titulo: "Preparar la mesa de premios",
    lugar: "Escenario",
    limite: "2027-04-18T08:20:00",
    responsables: [],
    confirmada: null,
    pasos: [
      { id: "pr1", texto: "Sacar los trofeos del almacén", marca: null },
      { id: "pr2", texto: "Cubrir la mesa del escenario", marca: null }
    ]
  },
  {
    id: "sonido",
    titulo: "Probar el sonido del teatro",
    lugar: "Teatro",
    limite: "2027-04-18T08:25:00",
    responsables: ["Camila Ruiz"],
    confirmada: null,
    pasos: [
      { id: "s1", texto: "Encender la consola", marca: { por: "Camila Ruiz", en: "2027-04-18T07:20:00" } },
      { id: "s2", texto: "Hacer la prueba de micrófono", marca: { por: "Camila Ruiz", en: "2027-04-18T07:35:00" } }
    ]
  },
  {
    id: "escenario",
    titulo: "Dejar listo el escenario",
    lugar: "Escenario",
    limite: "2027-04-18T07:45:00",
    responsables: ["Mateo Lema"],
    confirmada: null,
    pasos: [
      { id: "e1", texto: "Bajar las luces de ensayo", marca: { por: "Mateo Lema", en: "2027-04-18T07:10:00" } },
      { id: "e2", texto: "Marcar la posición del atril", marca: { por: "Mateo Lema", en: "2027-04-18T07:30:00" } }
    ]
  },
  {
    id: "fotos",
    titulo: "Cubrir la llegada de participantes",
    lugar: "Entrada de participantes",
    limite: "2027-04-18T10:30:00",
    responsables: ["Camila Ruiz", "Diego Mora", "Andrés Vela"],
    confirmada: null,
    pasos: [
      { id: "f1", texto: "Cargar las cámaras", marca: { por: "Diego Mora", en: "2027-04-18T07:05:00" } },
      { id: "f2", texto: "Ubicar al fotógrafo en la entrada", marca: null },
      { id: "f3", texto: "Pedir la lista de equipos", marca: null },
      { id: "f4", texto: "Subir las primeras fotos", marca: null }
    ]
  },
  {
    id: "cafe",
    titulo: "Abrir la estación de café",
    lugar: "Patio",
    limite: "2027-04-18T12:00:00",
    responsables: ["Mateo Lema", "Andrés Vela"],
    confirmada: null,
    pasos: [
      { id: "cf1", texto: "Llenar los termos", marca: null },
      { id: "cf2", texto: "Poner vasos y azúcar", marca: null },
      { id: "cf3", texto: "Dejar el letrero de la estación", marca: null }
    ]
  },
  {
    id: "sala-b",
    titulo: "Cerrar la sala B al mediodía",
    lugar: "Sala B",
    limite: "2027-04-18T15:00:00",
    responsables: ["Diego Mora"],
    confirmada: null,
    pasos: [
      { id: "b1", texto: "Apagar el proyector y cerrar la puerta", marca: null }
    ]
  }
];

let historial = [
  { en: "2027-04-18T07:55:00", quien: "Camila Ruiz", tareaId: "pitch", texto: "Marcó «Probar micrófono y proyector»." },
  { en: "2027-04-18T07:50:00", quien: "Camila Ruiz", tareaId: "jurado", texto: "Marcó «Tener listas las credenciales»." },
  { en: "2027-04-18T07:41:00", quien: "Mateo Lema", tareaId: "pitch", texto: "Marcó «Confirmar sillas y mesas»." },
  { en: "2027-04-18T07:35:00", quien: "Camila Ruiz", tareaId: "sonido", texto: "Marcó «Hacer la prueba de micrófono»." },
  { en: "2027-04-18T07:30:00", quien: "Mateo Lema", tareaId: "escenario", texto: "Marcó «Marcar la posición del atril»." },
  { en: "2027-04-18T07:20:00", quien: "Camila Ruiz", tareaId: "sonido", texto: "Marcó «Encender la consola»." },
  { en: "2027-04-18T07:15:00", quien: "Andrés Vela", tareaId: "kits", texto: "Confirmó la tarea." },
  { en: "2027-04-18T07:15:00", quien: "Andrés Vela", tareaId: "kits", texto: "Marcó «Entregarlos en la mesa de staff»." },
  { en: "2027-04-18T07:15:00", quien: "Andrés Vela", tareaId: "cronograma", texto: "Confirmó la tarea después de la hora límite." },
  { en: "2027-04-18T07:10:00", quien: "Mateo Lema", tareaId: "escenario", texto: "Marcó «Bajar las luces de ensayo»." },
  { en: "2027-04-18T07:10:00", quien: "Andrés Vela", tareaId: "cronograma", texto: "Marcó «Pegarla en la pared de la entrada»." },
  { en: "2027-04-18T07:05:00", quien: "Diego Mora", tareaId: "fotos", texto: "Marcó «Cargar las cámaras»." },
  { en: "2027-04-18T07:05:00", quien: "Administrador", tareaId: "mesa", texto: "Quitó a Lucía Paredes. La tarea quedó por reasignar." },
  { en: "2027-04-18T06:55:00", quien: "Andrés Vela", tareaId: "kits", texto: "Marcó «Separar el de cada persona»." },
  { en: "2027-04-18T06:50:00", quien: "Andrés Vela", tareaId: "cronograma", texto: "Marcó «Imprimir la hoja del día»." },
  { en: "2027-04-18T06:40:00", quien: "Andrés Vela", tareaId: "kits", texto: "Marcó «Contar los kits»." },
  { en: "2027-04-18T06:40:00", quien: "Lucía Paredes", tareaId: "mesa", texto: "Marcó «Armar el mantel»." }
];

const estado = {
  usuarioId: "admin",
  vista: "lista",
  tareaId: null,
  sinWifi: false,
  aviso: null,
  filtro: "todas",
  busqueda: ""
};

const ICONOS = {
  pendiente: "i-pendiente",
  proxima: "i-proxima",
  vencida: "i-vencida",
  completada: "i-completada",
  reasignar: "i-reasignar"
};

const NOMBRES = {
  pendiente: "Pendiente",
  proxima: "Próxima a vencer",
  vencida: "Vencida",
  completada: "Completada",
  reasignar: "Por reasignar"
};

function usuario() {
  return PERSONAS.find((p) => p.id === estado.usuarioId);
}

function esAdmin() {
  return usuario().rol === "admin";
}

function estadoTiempo(tarea) {
  if (tarea.confirmada) return "completada";
  const falta = new Date(tarea.limite) - AHORA;
  if (falta <= 0) return "vencida";
  if (falta <= 30 * 60 * 1000) return "proxima";
  return "pendiente";
}

function porReasignar(tarea) {
  return !tarea.confirmada && tarea.responsables.length === 0;
}

function tarde(tarea) {
  return Boolean(tarea.confirmada && new Date(tarea.confirmada.en) > new Date(tarea.limite));
}

function pasosHechos(tarea) {
  return tarea.pasos.filter((p) => p.marca).length;
}

function rango(tarea) {
  return porReasignar(tarea) ? 0 : { vencida: 1, proxima: 2, pendiente: 3, completada: 4 }[estadoTiempo(tarea)];
}

function ordenadas(lista) {
  return [...lista].sort((a, b) => rango(a) - rango(b) || new Date(a.limite) - new Date(b.limite));
}

function visibles() {
  const persona = usuario().nombre;
  let lista = esAdmin() ? tareas : tareas.filter((t) => t.responsables.includes(persona));
  const q = estado.busqueda.trim().toLowerCase();
  if (q) lista = lista.filter((t) => `${t.titulo} ${t.lugar || ""}`.toLowerCase().includes(q));
  if (estado.filtro === "reasignar") lista = lista.filter(porReasignar);
  else if (estado.filtro !== "todas") lista = lista.filter((t) => estadoTiempo(t) === estado.filtro);
  return ordenadas(lista);
}

function fmtFecha(iso) {
  const d = new Date(iso);
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${d.getDate()} ${meses[d.getMonth()]} ${d.getFullYear()}, ${hh}:${mm}`;
}

function fmtHora(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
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
  if (porReasignar(tarea)) grupo.append(insignia("reasignar"));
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
  historial.unshift({ en: MARCA_AHORA, quien: usuario().nombre, tareaId, texto });
}

function tituloTarea(id) {
  const tarea = tareas.find((t) => t.id === id);
  return tarea ? tarea.titulo : "Tarea eliminada";
}

function guardar(cambio) {
  if (estado.sinWifi) {
    estado.aviso = {
      tipo: "error",
      texto: "No hay conexión. Este cambio no se guardó. Márcalo de nuevo cuando vuelva el wifi."
    };
    pintar();
    return false;
  }
  cambio();
  return true;
}

function ir(vista, tareaId) {
  estado.vista = vista;
  estado.tareaId = tareaId || null;
  estado.aviso = null;
  const hash = vista === "nueva" ? "#/nueva" : vista === "historial" ? "#/historial" : vista === "detalle" ? `#/tarea/${tareaId}` : "#/";
  if (location.hash !== hash) history.pushState(null, "", hash);
  pintar();
}

function pintarPerfiles() {
  const caja = document.getElementById("perfiles");
  caja.replaceChildren();
  PERSONAS.forEach((p) => {
    caja.append(el("button", {
      type: "button",
      "aria-pressed": p.id === estado.usuarioId ? "true" : "false",
      text: p.rol === "admin" ? "Administrador" : p.nombre,
      onclick: () => {
        estado.usuarioId = p.id;
        estado.filtro = "todas";
        estado.busqueda = "";
        ir("lista");
      }
    }));
  });
}

function pintarReloj() {
  document.getElementById("reloj").textContent = `Sábado ${fmtFecha(AHORA.toISOString())} · hora de Quito`;
}

function bloqueAviso() {
  if (!estado.aviso) return null;
  return avisoNodo(estado.aviso.tipo, estado.aviso.texto, estado.aviso.tipo === "error" ? "alert" : "status");
}

function indicadores(lista) {
  const grupos = [
    ["reasignar", "Por reasignar", "Ninguna por reasignar", lista.filter(porReasignar).length],
    ["vencidas", "Vencidas", "Ninguna vencida", lista.filter((t) => estadoTiempo(t) === "vencida").length],
    ["proximas", "Próximas a vencer", "Ninguna próxima a vencer", lista.filter((t) => estadoTiempo(t) === "proxima").length],
    ["pendientes", "Pendientes", "Ninguna pendiente", lista.filter((t) => estadoTiempo(t) === "pendiente").length],
    ["completadas", "Completadas", "Ninguna completada", lista.filter((t) => estadoTiempo(t) === "completada").length]
  ];
  return el("div", { class: "rejilla" }, grupos.map(([clase, plural, cero, n]) => (
    el("div", { class: `indicador ${clase}` },
      el("div", { class: "numero", text: String(n) }),
      el("div", { class: "pequeno etiqueta-estado", text: n === 0 ? cero : plural }))
  )));
}

function tarjeta(tarea) {
  const tiempo = estadoTiempo(tarea);
  return el("article", { class: `tarjeta ${tiempo}` },
    insigniasDe(tarea),
    el("h2", { text: tarea.titulo, style: "margin-top:8px" }),
    metaDe(tarea),
    el("div", { class: "fila", style: "margin-top:12px" },
      el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Ver tarea" }))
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
    onclick: () => {
      const ok = guardar(() => {
        paso.marca = marcado ? null : { por: usuario().nombre, en: MARCA_AHORA };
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
    ? el("div", { class: "vacio" }, el("h2", { text: "No hay tareas con ese filtro" }), el("p", { class: "suave pequeno", text: "Prueba otro estado o limpia la búsqueda." }))
    : el("div", { class: "vacio" }, el("h2", { text: "No tienes tareas" }), el("p", { class: "suave pequeno", text: "Cuando un administrador te asigne una, va a aparecer aquí." }));

  const filtros = esAdmin() ? el("div", { class: "fila" },
    el("div", { class: "campo" },
      el("label", { for: "buscar", text: "Buscar por título o lugar" }),
      el("input", { id: "buscar", value: estado.busqueda, oninput: (e) => { estado.busqueda = e.target.value; pintar(); } })),
    el("div", { class: "campo" },
      el("label", { for: "filtro", text: "Estado" }),
      el("select", { id: "filtro", onchange: (e) => { estado.filtro = e.target.value; pintar(); } },
        [["todas", "Todas"], ["reasignar", "Por reasignar"], ["vencida", "Vencida"], ["proxima", "Próxima a vencer"], ["pendiente", "Pendiente"], ["completada", "Completada"]]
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
    const accion = porReasignar(tarea)
      ? el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Reasignar" })
      : el("a", { class: "boton secundario", href: `#/tarea/${tarea.id}`, text: "Ver tarea" });
    return el("tr", {},
      el("td", { text: tarea.titulo }),
      el("td", { text: tarea.lugar || "Sin lugar" }),
      el("td", { text: tarea.responsables.length ? tarea.responsables.join(", ") : "Sin responsables" }),
      el("td", {}, hora),
      el("td", {}, insigniasDe(tarea), tarde(tarea) ? el("span", { class: "tarde", text: "Completada después de la hora límite" }) : null),
      el("td", {}, accion));
  });
  return el("table", {},
    el("thead", {}, el("tr", {}, ["Tarea", "Lugar", "Responsables", "Hora límite", "Estado", ""].map((t) => el("th", { text: t })))),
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
        onclick: () => guardar(() => {
          tarea.pasos = tarea.pasos.filter((x) => x.id !== p.id);
          anotar(tarea.id, `Quitó el paso «${p.texto}».`);
          estado.aviso = null;
        }) && pintar()
      }));
    }
    return fila;
  }));

  return el("section", { class: "pila" },
    bloqueAviso(),
    el("a", { class: "boton secundario", href: "#/", text: "Volver", style: "align-self:flex-start" }),
    el("article", { class: `tarjeta ${tiempo}` },
      insigniasDe(tarea),
      el("h1", { text: tarea.titulo, style: "margin-top:8px" }),
      metaDe(tarea),
      tiempo === "proxima" ? el("div", { style: "margin-top:12px" }, avisoNodo("advertencia", "Faltan menos de 30 minutos para la hora límite.", "status")) : null,
      pasos,
      esAdmin() && !tarea.confirmada ? formularioPaso(tarea) : null,
      puedeConfirmar ? el("div", { class: "fila", style: "margin-top:12px" },
        el("button", {
          type: "button", class: "boton primario", disabled: completa ? null : true, text: "Confirmar tarea",
          onclick: () => {
            if (!completa) return;
            const ok = guardar(() => {
              tarea.confirmada = { por: usuario().nombre, en: MARCA_AHORA };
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
        onclick: () => guardar(() => {
          tarea.confirmada = null;
          anotar(tarea.id, "Reabrió la tarea. Los pasos siguen marcados.");
          estado.aviso = { tipo: "exito", texto: `${tarea.titulo} volvió a abrirse. Los pasos siguen marcados.` };
        }) && pintar()
      }) : null,
      esAdmin() && porReasignar(tarea) ? formularioReasignar(tarea) : null,
      bloqueHistorial(historial.filter((h) => h.tareaId === tarea.id).slice(0, 6), "Historial de esta tarea")
    )
  );
}

function formularioPaso(tarea) {
  return el("form", {
    class: "fila",
    onsubmit: (e) => {
      e.preventDefault();
      const texto = new FormData(e.target).get("paso").trim();
      if (!texto) return;
      const ok = guardar(() => {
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
    onsubmit: (e) => {
      e.preventDefault();
      const nombre = new FormData(e.target).get("persona");
      const ok = guardar(() => {
        if (!tarea.responsables.includes(nombre)) tarea.responsables.push(nombre);
        anotar(tarea.id, `Asignó la tarea a ${nombre}.`);
        estado.aviso = { tipo: "exito", texto: `${tarea.titulo} quedó con ${nombre}.` };
      });
      if (ok) pintar();
    }
  },
    el("div", { class: "campo" },
      el("label", { for: "persona", text: "Nuevo responsable" }),
      el("select", { id: "persona", name: "persona" }, ESTUDIANTES.map((p) => el("option", { value: p.nombre, text: p.nombre })))),
    el("button", { type: "submit", class: "boton primario", text: "Reasignar" }));
}

function armarLimite(fecha, hora) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return "";
  const partes = /^(\d{2}):(\d{2})/.exec(hora);
  if (!partes) return "";
  const iso = `${fecha}T${partes[1]}:${partes[2]}:00`;
  const momento = new Date(iso);
  return Number.isNaN(momento.getTime()) ? "" : iso;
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

function enviarNueva(datos) {
  const titulo = String(datos.get("titulo") || "").trim();
  const lugar = String(datos.get("lugar") || "").trim();
  const fecha = String(datos.get("fecha") || "");
  const hora = String(datos.get("hora") || "");
  const limite = armarLimite(fecha, hora);
  const pasos = String(datos.get("pasos") || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const responsables = datos.getAll("responsables");
  const errores = {
    titulo: titulo ? "" : "Escribe el título de la tarea.",
    lugar: lugar ? "" : "Escribe el lugar. Sin él no se sabe dónde se hace.",
    limite: limite ? "" : "Escribe la fecha y la hora límite. Sin ellas no se sabe cuándo vence.",
    pasos: pasos.length ? "" : "Escribe al menos un paso."
  };
  if (errores.titulo || errores.lugar || errores.limite || errores.pasos) {
    pintarNueva(errores, { titulo, lugar, fecha, hora, pasos: String(datos.get("pasos") || ""), responsables });
    return;
  }
  const ok = guardar(() => {
    const id = `t-${Date.now()}`;
    tareas.push({
      id,
      titulo,
      lugar,
      limite,
      responsables: [...responsables],
      confirmada: null,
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
      el("input", { id: "lugar", name: "lugar", value: valores.lugar || "" }),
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
      el("legend", { class: "pequeno suave", text: "Responsables. Puedes dejarla sin nadie y queda por reasignar." }),
      ESTUDIANTES.map((p) => el("label", {},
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
  pintarPerfiles();
  const main = document.getElementById("contenido");
  const vista = estado.vista === "detalle" ? vistaDetalle() : estado.vista === "nueva" ? vistaNueva() : estado.vista === "historial" ? vistaHistorial() : vistaLista();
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

const perfilPedido = new URLSearchParams(location.search).get("como");
if (PERSONAS.some((p) => p.id === perfilPedido)) estado.usuarioId = perfilPedido;

window.addEventListener("hashchange", leerHash);
window.addEventListener("popstate", leerHash);
pintarReloj();
leerHash();
