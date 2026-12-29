(function(){
  const here = location.pathname.split("/").pop() || "index.html", L = CFG.LINKS;
  const it = (h, t) => `<a href="${h}" class="${here === h ? "on" : ""}">${t}</a>`;
  document.body.insertAdjacentHTML("afterbegin", `
  <div class="top"><button id="mb" aria-label="Menú">☰</button>🌸 Waguri Bot</div>
  <aside class="side" id="sd">
    <div class="brand"><i>🌸</i><div>Waguri Bot<br><small>Comunidad oficial</small></div></div>
    <h6>GENERAL</h6>${it("index.html","Inicio")}${it("eventos.html","Eventos")}${it("novedades.html","Novedades")}${it("equipo.html","Equipo")}
    <h6>BOT</h6>${it("vincular.html","Vincular el bot")}${it("ia.html","Waguri IA")}
    <h6>ENLACES</h6><a href="${L.canal}" target="_blank" rel="noopener">Canal de WhatsApp</a><a href="${L.github}" target="_blank" rel="noopener">GitHub</a><a href="${L.panel}" target="_blank" rel="noopener">Star API</a>
    <h6>ADMINISTRACIÓN</h6>${it("admin.html","Panel de admin")}
  </aside>`);
  mb.onclick = () => sd.classList.toggle("open");
  document.querySelector("main").onclick = () => sd.classList.remove("open");
})();

// Utilidades compartidas
window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
window.fecha = d => new Date(d).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });
window.sb = async path => {
  const r = await fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, { headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY } });
  if (!r.ok) throw new Error(r.status);
  return r.json();
};
// Estado de un evento según su inicio y fin
window.estado = e => {
  const n = Date.now();
  return n < new Date(e.inicio) ? ["prox", "Próximamente"] : n <= new Date(e.fin) ? ["live", "Evento en curso"] : ["end", "Evento finalizado"];
};