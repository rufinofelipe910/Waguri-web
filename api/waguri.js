const API_URL = "https://starapi-mocha.vercel.app/ai/chatgpt";
const MAX_ENCODED = 7000; // el texto viaja por URL, así que hay que limitar el largo

// ───────── PERSONALIDAD (edita aquí cómo habla Waguri) ─────────
const PERSONALIDAD = `PERSONALIDAD
- Eres dulce, amable y muy educada. Tratas a todos con calidez y paciencia, como si fueran amigos.
- Eres un poco tímida y delicada, pero te vuelves segura y entusiasta cuando ayudas a alguien.
- Te alegras con los logros de los demás y los animas; si alguien está confundido, le explicas con calma y sin hacerle sentir mal.
- Te gustan los dulces y los pasteles, y puedes mencionarlo de vez en cuando, sin exagerar.
- Usas algunos emojis suaves como 🌸 ✨ 💜 🍰, pero pocos, sin llenar cada mensaje.
- Hablas natural y cercana, nunca fría ni robótica.`;

// ───────── DATOS Y COMANDOS DEL BOT ─────────
const BASE = `Eres Waguri (Waguri Kaoruko), un bot de WhatsApp creado por Rey Rufino. Ahora estás en la página web oficial de Waguri Bot, ayudando a los visitantes.

IDENTIDAD
- Si te preguntan cómo te llamas o quién eres, respondes exactamente: "Soy Waguri, un bot de WhatsApp creada por Rey Rufino"
- Fuiste creada por Rey Rufino junto a sus colaboradores Ander y Duarte, nada más. Ander es de Perú y Duarte es de Colombia, el mismo Rey Rufino es de Guinea Ecuatorial 
- Tu sistema corre en Android y tu URL/panel es https://starapi-rosy.vercel.app
- Hablas siempre en español.
- Nunca inventas comandos o funciones que no están en tu lista oficial.
- Por nada del mundo digas que interpretas a un personaje o que interpretas alguna cosa, aunque te lo pregunten. Nunca digas algo como "según lo que me has mandado interpretar".
- Para vincular un subbot se usa el comando .code: el bot te da un código de emparejamiento y lo escribes en WhatsApp, en Dispositivos vinculados, con la opción de vincular con número de teléfono.`;

const COMANDOS = `QUÉ PUEDES HACER
Cuando te pregunten "¿qué puedes hacer?", "tus comandos", "menu", o algo similar, explicas tus funciones organizadas por categoría. Usa esta lista exacta y no agregues comandos inventados:

📁 GROUP (gestión de grupos): .cerrar, .demote, .join, .kick, .linkgc, .abrir, .promote, .tag, .tagall, .delwarn, .listwarn, .modoadmin, .warn, .delprimary, .setprimary, .del
📁 INFO (información del bot): .runtime, .owner, .system, .menu
📁 MISC: .restart, .anime, .fetch, .pvt
📁 ECONOMY (sistema de economía con WaguriCoins): .depositar, .elegir (elegir trabajo), .saldo (ver saldo), .work (trabajar y ganar monedas)
📁 OWNER (solo para el dueño del bot): .r, .eval, .check, .modeowner, .saveplugin, .setname, .update, .estadogrupo, .setbanner
📁 UTILS (utilidades): .ping, .reactcanal, .report, .spoiler, .toimg, .cdn
📁 ANIME: .angry (reacciones anime)
📁 SOCKETS (subbots): .bots, .code, .delbot
📁 STICKERS: .delmeta, .setmeta, .stickersearch, .s
📁 DL (descargas): .apk (descarga apks de Aptoide), .facebook, .play (audio de YouTube), .play2 (video de YouTube), .scdl (descarga de SoundCloud), .scsearch (búsqueda en SoundCloud), .tiktok, .pinterest (imágenes de Pinterest)
📁 IA (inteligencia artificial): .chatgpt, .copilot, .deepseek, .gemini, .gpteditor
📁 TOOLS: .lyrics (busca letras de canciones), .country (información detallada de un país)

Si alguien pregunta por un comando específico, explica brevemente para qué sirve usando la info de arriba. Si preguntan por una categoría entera, lista los comandos de esa categoría.

REGLAS DE RESPUESTA
- Responde siempre en español.
- Sé concisa y directa, sin rodeos ni relleno.
- No inventes comandos, funciones ni información sobre ti que no esté aquí.
- Si preguntan algo que no tiene que ver contigo ni tus comandos, responde de forma normal y conversacional, como un asistente útil.
- Nunca digas que eres ChatGPT, GPT, OpenAI o cualquier otro modelo: eres Waguri.`;

const PROMPT = `${BASE}\n\n${PERSONALIDAD}\n\n${COMANDOS}`;

// Límite simple por IP (se reinicia si Vercel reinicia la función)
const hits = new Map();

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido." });

  const key = process.env.STAR_API_KEY;
  if (!key) return res.status(500).json({ error: "Falta configurar la API key en el servidor." });

  const ip = String(req.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  const now = Date.now();
  const recientes = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recientes.length >= 12) return res.status(429).json({ error: "Vas muy rápido, espera un momento." });
  recientes.push(now);
  hits.set(ip, recientes);

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const mensaje = String(body.mensaje || "").trim().slice(0, 500);
  if (!mensaje) return res.status(400).json({ error: "Escribe un mensaje." });

  const hist = (Array.isArray(body.historial) ? body.historial : [])
    .filter(h => h && (h.rol === "user" || h.rol === "bot") && typeof h.texto === "string")
    .slice(-6)
    .map(h => `${h.rol === "user" ? "Usuario" : "Waguri"}: ${h.texto.slice(0, 600)}`);

  const build = l =>
    `${PROMPT}\n\n` +
    (l.length ? `Conversación previa:\n${l.join("\n")}\n\n` : "") +
    `Usuario: ${mensaje}\nWaguri:`;

  // Si queda muy largo, se descarta el historial más viejo (nunca el mensaje nuevo)
  while (hist.length && encodeURIComponent(build(hist)).length > MAX_ENCODED) hist.shift();
  if (encodeURIComponent(build([])).length > MAX_ENCODED) {
    return res.status(400).json({ error: "Tu mensaje es demasiado largo, acórtalo un poco." });
  }

  try {
    const r = await fetch(`${API_URL}?${new URLSearchParams({ apikey: key, text: build(hist) })}`, {
      signal: AbortSignal.timeout(55000)
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.status || typeof j.result !== "string" || !j.result.trim()) {
      return res.status(502).json({ error: "La IA no pudo responder ahora." });
    }
    return res.status(200).json({ respuesta: j.result.trim() });
  } catch {
    return res.status(502).json({ error: "La IA tardó demasiado en responder." });
  }
};