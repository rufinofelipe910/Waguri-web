// ⚙️ Configuración — edita solo este archivo
window.CFG = {
  SUPABASE_URL: "https://vtegmoqcfhcddqjzqqmm.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0ZWdtb3FjZmhjZGRxanpxcW1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2NDk5ODQsImV4cCI6MjExNDIyNTk4NH0.8B_ik6e6fkVzolC9Tr4Oxwzx7EHC9BJaV0RfY1KiSiA",

  LINKS: {
    canal: "https://whatsapp.com/channel/0029Vb7yiF1I7BeC4d3Wbp1K",
    github: "https://github.com/rufinofelipe910",
    panel: "https://starapi-rosy.vercel.app"
  },

  // Tipos de administrador del reclutamiento (agrega los que quieras)
  ROLES: [
    { id: "moderador", name: "Moderador" },
    { id: "programador", name: "Programador" }
  ],

  // Número del bot con código de país y sin "+" (ej: "240222000000"). Vacío = sin botón de WhatsApp.
  BOT_NUMBER: "",

  // Equipo: "foto" es opcional (si falta o no carga, se muestra "av")
  TEAM: [
    { nombre: "Rey Rufino", rol: "Fundador y creador", av: "👑",
      foto: "https://files.evogb.win/4sgl30.jpg",
      bio: "Desarrollador de Waguri Bot y de Star API.",
      links: [{ t: "GitHub", u: "https://github.com/rufinofelipe910" }] },
    { nombre: "Ander", rol: "Colaborador", av: "A", pais: "🇵🇪 Perú",
      foto: "https://github.com/ANDERSONTELLO.png",
      bio: "Colabora en el desarrollo de Waguri Bot.",
      links: [{ t: "GitHub", u: "https://github.com/ANDERSONTELLO" }] },
    { nombre: "Duarte", rol: "Colaborador", av: "D", pais: "🇨🇴 Colombia",
      foto: "https://github.com/DuarteXV.png",
      bio: "Colabora en el desarrollo de Waguri Bot.",
      links: [{ t: "GitHub", u: "https://github.com/DuarteXV" }] }
  ]
};