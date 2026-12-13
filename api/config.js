function clavePublica(clave) {
  if (!clave || clave.startsWith("sb_secret_")) return false;
  const partes = String(clave).split(".");
  if (partes.length !== 3) return clave.startsWith("sb_publishable_");
  try {
    const cuerpo = JSON.parse(Buffer.from(partes[1], "base64url").toString("utf8"));
    return cuerpo.role === "anon";
  } catch {
    return false;
  }
}

function urlPublica(valor) {
  try {
    const url = new URL(valor);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

module.exports = function config(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).json({ error: "Método no permitido" });
    return;
  }
  const supabaseUrl = String(process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const supabaseAnonKey = String(process.env.SUPABASE_ANON_KEY || "");
  if (!urlPublica(supabaseUrl) || !clavePublica(supabaseAnonKey)) {
    res.status(404).json({ error: "Supabase no está configurado" });
    return;
  }
  if (req.method === "HEAD") {
    res.status(200).end();
    return;
  }
  res.status(200).json({ supabaseUrl, supabaseAnonKey });
};
