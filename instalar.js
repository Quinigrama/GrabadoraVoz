/* Mi Voz · botón «Instalar» de todas las páginas.
   Se coloca solo, el primero de la cabecera, y siempre se ve: si la app ya está abierta como programa, lo dice. */
(() => {
  const hosted = location.hostname.endsWith('github.io') || location.hostname === 'localhost';
  if ('serviceWorker' in navigator && hosted) navigator.serviceWorker.register('sw.js').catch(() => {});
  const css = document.createElement('style');
  css.textContent = '#instalar{display:grid;gap:8px;justify-items:start;margin:4px 0 8px}#instalar button{background:var(--accent);border:1px solid var(--accent);color:var(--surface);font:600 15px/1.2 var(--body);padding:12px 18px;border-radius:999px;cursor:pointer}#instalar .ya{font:600 13px/1.3 var(--body);color:var(--ok,#2C8A57)}#instalar p{margin:0;padding:12px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--accent-soft);color:var(--ink);font-size:14px;line-height:1.5;max-width:60ch}';
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'instalar';
  const h1 = document.querySelector('header h1'); if (!h1) return; h1.before(box);
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), movil = /android/i.test(ua), edge = /edg\//i.test(ua), chrome = /chrome\//i.test(ua);
  const ayuda = ios ? 'Abre esta página en <b>Safari</b>, pulsa el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba) y elige <b>«Añadir a pantalla de inicio»</b>.'
    : movil ? 'Abre el menú <b>⋮</b> de Chrome y elige <b>«Añadir a pantalla de inicio»</b> o <b>«Instalar aplicación»</b>.'
    : edge ? 'Abre el menú <b>⋯</b> de Edge → <b>Aplicaciones</b> → <b>«Instalar este sitio como una aplicación»</b>.'
    : chrome ? 'Abre el menú <b>⋮</b> de Chrome → <b>«Enviar, guardar y compartir»</b> → <b>«Instalar página como aplicación»</b>.'
    : 'Este navegador no puede instalarla. Abre esta misma dirección en <b>Chrome</b> o en <b>Edge</b>.';
  let listo = null;
  const ya = t => { box.innerHTML = '<span class="ya">✅ ' + t + '</span>'; };
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true){ ya('App instalada'); return; }
  const b = document.createElement('button'), p = document.createElement('p');
  b.type = 'button'; b.textContent = '📲 Instalar la app'; p.hidden = true; p.setAttribute('role', 'status');
  p.innerHTML = ayuda + ' Si ya la instalaste antes, búscala como <b>«Mi Voz»</b> entre tus aplicaciones.';
  box.append(b, p);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); listo = e; p.hidden = true; });
  addEventListener('appinstalled', () => ya('¡Instalada! Búscala como «Mi Voz» entre tus aplicaciones'));
  b.onclick = async () => {
    if (!listo){ p.hidden = !p.hidden; return; }
    const e = listo; listo = null; e.prompt(); await e.userChoice.catch(() => {});
  };
})();
