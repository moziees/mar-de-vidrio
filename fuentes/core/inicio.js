// Versión única de Mar de Vidrio: la ven el título, la barra y el manifiesto. Cambiarla aquí y en MANIFIESTO.json.
const MDV_VERSION = '3.70';

const $ = s => {
  if (s == null) return null;
  s = String(s);
  // id desnudo → getElementById
  if (/^[A-Za-z][\w-]*$/.test(s)) {
    const byId = document.getElementById(s);
    if (byId) return byId;
    try { return document.querySelector('#' + s.replace(/([.!#:\[\]\\])/g, '\\$1')); } catch(_){ return null; }
  }
  try { return document.querySelector(s); } catch(_){ return null; }
};
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const escA = s => esc(s).replace(/"/g,'&quot;');
/* Logo: luz que baja, cristal facetado y mar de vidrio (Ap 4,6) */
const LOGO_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 1.6 L12.6 7.4 L19.4 7.4 Z" fill="var(--accent)" opacity=".5"/><path d="M16 8.2 L21.6 14 L16 19.8 L10.4 14 Z" fill="var(--accent)" opacity=".3"/><path d="M16 8.2 L21.6 14 L16 14 Z" fill="var(--accent)" opacity=".52"/><path d="M16 8.2 L10.4 14 L16 14 Z" fill="var(--accent)" opacity=".4"/><path d="M10.4 14 L16 19.8 L16 14 Z" fill="var(--accent)" opacity=".6"/><path d="M16 14 L21.6 14 L16 19.8 Z" fill="var(--accent)" opacity=".22"/><path d="M16 8.2 L21.6 14 L16 19.8 L10.4 14 Z" stroke="var(--accent)" stroke-width="1" fill="none" opacity=".9"/><path d="M3.5 24.6 Q7 22.9 10.5 24.6 T17.5 24.6 T24.5 24.6 T28.6 24.6" stroke="var(--accent)" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".9"/><path d="M6.5 28.2 Q10 26.7 13.5 28.2 T20.5 28.2 T27 28.2" stroke="var(--accent)" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".45"/></svg>';
(function(){
  const fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#16324a"/><path d="M16 3 L13.4 7.6 L18.6 7.6 Z" fill="#d9ecff" opacity=".85"/><path d="M16 8.6 L21 14 L16 19.4 L11 14 Z" fill="#bfe3ff" opacity=".85"/><path d="M16 8.6 L21 14 L16 14 Z" fill="#eaf5ff" opacity=".9"/><path d="M11 14 L16 19.4 L16 14 Z" fill="#9fd0ff" opacity=".9"/><path d="M16 14 L21 14 L16 19.4 Z" fill="#7fb4e8" opacity=".85"/><path d="M4 24.5 Q7.5 23 11 24.5 T18 24.5 T25 24.5 T28.5 24.5" stroke="#8fc6f2" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M7 28 Q10.5 26.6 14 28 T21 28 T26.5 28" stroke="#8fc6f2" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".55"/></svg>';
  try{
    const l = document.createElement('link');
    l.rel = 'icon'; l.type = 'image/svg+xml';
    l.href = 'data:image/svg+xml,' + encodeURIComponent(fav);
    document.head.appendChild(l);
  }catch(_){}
})();
function toast(msg){
  const c = $('#toast-container');
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  c.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; setTimeout(()=>t.remove(),300); }, 2600);
}

/* SIDEBAR */
const sidebar = $('#sidebarLeft');
let sidebarCollapsed = localStorage.getItem('mdv_sidebar_collapsed') === 'true';
function applySidebar(){
  sidebar.classList.toggle('collapsed', sidebarCollapsed);
  const btn = $('#collapseBtn');
  if(btn){
    const label = sidebarCollapsed ? 'Expandir menú' : 'Contraer menú';
    btn.title = label;
    btn.setAttribute('aria-label',label);
    btn.setAttribute('aria-expanded',String(!sidebarCollapsed));
    btn.querySelector('.collapse-label').textContent = label;
    btn.querySelector('polyline').setAttribute('points',sidebarCollapsed ? '9 18 15 12 9 6' : '15 18 9 12 15 6');
  }
  if(sidebarCollapsed) closePanel();
}
function toggleSidebar(){
  sidebarCollapsed = !sidebarCollapsed;
  localStorage.setItem('mdv_sidebar_collapsed', sidebarCollapsed);
  applySidebar();
}

/* TEMA */
const ACCENTS = [
  ['', 'Original', ''],
  ['#2f6bff', 'Azul'], ['#8b5cf6', 'Violeta'], ['#10b981', 'Verde'],
  ['#ef4444', 'Rojo'], ['#f97316', 'Naranja'], ['#f59e0b', 'Ámbar'], ['#eab308', 'Amarillo'],
  ['#84cc16', 'Lima'], ['#22c55e', 'Menta'], ['#14b8a6', 'Turquesa'], ['#06b6d4', 'Cian'],
  ['#0ea5e9', 'Cielo'], ['#3b82f6', 'Azul cielo'], ['#6366f1', 'Índigo'], ['#a855f7', 'Morado'],
  ['#d946ef', 'Fucsia'], ['#ec4899', 'Rosa'], ['#f43f5e', 'Coral'], ['#fb7185', 'Salmón'],
  ['#94a3b8', 'Grafito'],
  ['#7f1d1d', 'Granate'], ['#b91c1c', 'Carmín'], ['#be123c', 'Rubí'],
  ['#9a3412', 'Terracota'], ['#d97706', 'Miel'], ['#ca8a04', 'Mostaza'],
  ['#854d0e', 'Bronce'], ['#713f12', 'Cobre'], ['#a16207', 'Ocre'],
  ['#4d7c0f', 'Oliva'], ['#365314', 'Musgo'], ['#166534', 'Bosque'],
  ['#047857', 'Esmeralda'], ['#0f766e', 'Jade'], ['#2f8471', 'Eucalipto'],
  ['#155e75', 'Petróleo'], ['#0e7490', 'Laguna'], ['#0369a1', 'Cerúleo'],
  ['#1d4ed8', 'Cobalto'], ['#1e3a8a', 'Marino'], ['#4338ca', 'Añil'],
  ['#6d28d9', 'Amatista'], ['#7e22ce', 'Uva'], ['#a21caf', 'Orquídea'],
  ['#86198f', 'Ciruela'], ['#9d174d', 'Frambuesa'], ['#db2777', 'Magenta'],
  ['#b76e79', 'Rosa antigua'], ['#475569', 'Pizarra'], ['#78716c', 'Piedra']
];
/* Fondos completos: id, nombre y variables. El inline gana al tema claro/oscuro. */
const BACKGROUNDS = [
  ['sepia', 'Sepia', {bg:'#faf8f5', side:'#ede2ca', hover:'#f1ebdf', border:'#beab84', text:'#25231d', muted:'#6a5e43', pattern:'arch'}],
  ['papel', 'Papel', {bg:'#f0f0ea', side:'#dcdcc1', hover:'#e7e7da', border:'#b0b091', text:'#23231f', muted:'#61614c', pattern:'arch'}],
  ['menta', 'Menta', {bg:'#dae7df', side:'#b0d9c0', hover:'#cbe1d4', border:'#8cb59d', text:'#1e2421', muted:'#496454', pattern:'lines'}],
  ['cielo', 'Cielo', {bg:'#f1f5f8', side:'#acc7e7', hover:'#d0ddec', border:'#809ec1', text:'#1d2126', muted:'#41556c', pattern:'diagonal'}],
  ['rosa', 'Rosa palo', {bg:'#eddee1', side:'#fbf4f5', hover:'#e2c5cb', border:'#bb8691', text:'#251d1f', muted:'#68454c', pattern:'lines'}],
  ['lavanda', 'Lavanda', {bg:'#f6f5fa', side:'#d4caec', hover:'#e4e0f0', border:'#9485bc', text:'#1f1d25', muted:'#4e4469', pattern:'lines'}],
  ['arena', 'Arena', {bg:'#f2efe8', side:'#e5d5b8', hover:'#ebe3d5', border:'#bca885', text:'#25221d', muted:'#695c44', pattern:'arch'}],
  ['niebla', 'Niebla', {bg:'#dedfe3', side:'#bcc2cd', hover:'#d2d5db', border:'#989ea9', text:'#202122', muted:'#51555c', pattern:'grid'}],
  ['crema', 'Crema', {bg:'#faf9f0', side:'#f3eba0', hover:'#f1eeca', border:'#cec674', text:'#28261b', muted:'#756f39', pattern:'diagonal'}],
  ['hielo', 'Hielo', {bg:'#d9e8f2', side:'#f1f9fd', hover:'#bad9ed', border:'#74aace', text:'#1b2228', muted:'#395d75', pattern:'band'}],
  ['jade', 'Jade', {bg:'#f4fbf8', side:'#c1f5dd', hover:'#dbf5e9', border:'#76cba3', text:'#1b2722', muted:'#3a7358', pattern:'lines'}],
  ['melocoton', 'Melocotón', {bg:'#f6eee4', side:'#f4d3a9', hover:'#f2e2ce', border:'#cea674', text:'#28221b', muted:'#755a39', pattern:'arch'}],
  ['lila', 'Lila suave', {bg:'#e0d2ef', side:'#c497f2', hover:'#d6beee', border:'#a174ce', text:'#211b28', muted:'#573975', pattern:'grid'}],
  ['perla', 'Perla', {bg:'#f5f5f5', side:'#c9c9c9', hover:'#dedede', border:'#a1a1a1', text:'#212121', muted:'#575757', pattern:'diagonal'}],
  ['trigo', 'Trigo', {bg:'#f1eada', side:'#fdfaf2', hover:'#ebdebc', border:'#cbb377', text:'#27241b', muted:'#73633b', pattern:'band'}],
  ['carbon', 'Carbón', {bg:'#111213', side:'#2b2d31', hover:'#3a3c40', border:'#585b5f', text:'#eff0f0', muted:'#b6b7ba', pattern:'lines'}],
  ['noche', 'Azul noche', {bg:'#171c24', side:'#24344c', hover:'#303e55', border:'#485770', text:'#eeeff1', muted:'#acb5c3', pattern:'lines'}],
  ['bosque', 'Bosque', {bg:'#202d24', side:'#2e4f38', hover:'#385741', border:'#4c6b56', text:'#eff1ef', muted:'#afc0b4', pattern:'grid'}],
  ['burdeos', 'Burdeos', {bg:'#1b1315', side:'#532f38', hover:'#5d3c44', border:'#6b4c54', text:'#f1efef', muted:'#c0afb3', pattern:'lines'}],
  ['obsidiana', 'Obsidiana', {bg:'#2c2c30', side:'#1a1a1e', hover:'#393941', border:'#575760', text:'#efeff0', muted:'#b5b5ba', pattern:'band'}],
  ['medianoche', 'Medianoche', {bg:'#0d1017', side:'#1a2742', hover:'#283653', border:'#435375', text:'#eeeff1', muted:'#a9b3c6', pattern:'arch'}],
  ['musgo', 'Musgo', {bg:'#18221c', side:'#294734', hover:'#34513f', border:'#4c6b58', text:'#eff1ef', muted:'#afc0b5', pattern:'lines'}],
  ['vino', 'Vino', {bg:'#301c21', side:'#572532', hover:'#5e313c', border:'#734550', text:'#f1eeef', muted:'#c4abb1', pattern:'grid'}],
  ['tinta', 'Tinta', {bg:'#151519', side:'#38384a', hover:'#444455', border:'#545464', text:'#efeff0', muted:'#b3b3bc', pattern:'diagonal'}],
  ['graphite', 'Graphite', {bg:'#2b2d31', side:'#1a1b1f', hover:'#393b42', border:'#575a61', text:'#eff0f0', muted:'#b5b6bb', pattern:'lines'}],
  ['abismo', 'Abismo', {bg:'#0e1016', side:'#1e283e', hover:'#2c364e', border:'#485470', text:'#eeeff1', muted:'#acb3c3', pattern:'grid'}],
  ['selva', 'Selva', {bg:'#18221b', side:'#294731', hover:'#34513b', border:'#4c6b54', text:'#eff1ef', muted:'#afc0b3', pattern:'arch'}],
  ['cobalto', 'Cobalto', {bg:'#1b2332', side:'#21365c', hover:'#2c4062', border:'#415477', text:'#eeeff2', muted:'#a8b3c7', pattern:'grid'}],
  ['ambar_oscuro', 'Ámbar oscuro', {bg:'#1e1810', side:'#604422', hover:'#6a502f', border:'#775f41', text:'#f2f0ee', muted:'#c7b9a8', pattern:'diagonal'}],
  ['pizarra', 'Pizarra', {bg:'#262e36', side:'#141c24', hover:'#303d4a', border:'#4c5c6b', text:'#eff0f1', muted:'#afb8c0', pattern:'band'}],
  ['arena_oscura', 'Arena oscura', {bg:'#15120f', side:'#3a3022', hover:'#4a3f30', border:'#6b5e4c', text:'#f1f0ef', muted:'#c0b9af', pattern:'lines'}],
  ['oceano', 'Océano', {bg:'#151e26', side:'#1f3a51', hover:'#2a445a', border:'#425e75', text:'#eef0f1', muted:'#a9b9c6', pattern:'arch'}],
  ['lavanda_oscura', 'Lavanda oscura', {bg:'#25202d', side:'#3a2e4f', hover:'#443857', border:'#584c6b', text:'#efeff1', muted:'#b5afc0', pattern:'grid'}],
  ['rosa_oscuro', 'Rosa oscuro', {bg:'#1b1316', side:'#532f3b', hover:'#5d3c47', border:'#6b4c57', text:'#f1efef', muted:'#c0afb5', pattern:'diagonal'}],
  ['menta_oscura', 'Menta oscura', {bg:'#253731', side:'#14241f', hover:'#2f4c42', border:'#4b6d61', text:'#eff1f0', muted:'#aec1bb', pattern:'band'}],
  ['crema_tostada', 'Crema tostada', {bg:'#f9f8f5', side:'#e9e0ce', hover:'#efeae1', border:'#b7a88a', text:'#24221e', muted:'#665c48', pattern:'lines'}],
  ['azul_polvo', 'Azul polvo', {bg:'#eaedf1', side:'#bfcfde', hover:'#d9e0e8', border:'#8ea1b3', text:'#1f2124', muted:'#4a5763', pattern:'lines'}],
  ['verde_salvia', 'Verde salvia', {bg:'#dbe6de', side:'#b5d4bc', hover:'#cedfd2', border:'#91b099', text:'#1f2320', muted:'#4c6151', pattern:'grid'}],
  ['terracota', 'Terracota', {bg:'#f8f4f2', side:'#e0c5b2', hover:'#e9dcd3', border:'#ba9c88', text:'#25201e', muted:'#675346', pattern:'diagonal'}],
  ['gris_calido', 'Gris cálido', {bg:'#e8e6e3', side:'#f8f8f6', hover:'#d8d5cf', border:'#a9a298', text:'#222120', muted:'#5c5851', pattern:'band'}],
  ['azul_hielo', 'Azul hielo', {bg:'#f5f8fa', side:'#cae0ec', hover:'#e0eaf0', border:'#85a8bd', text:'#1d2225', muted:'#445b69', pattern:'lines'}],
  ['malva', 'Malva', {bg:'#f0eaf0', side:'#dcc1dc', hover:'#e7dae7', border:'#b091b0', text:'#231f23', muted:'#614c61', pattern:'arch'}],
  ['beige', 'Beige', {bg:'#e7e0d9', side:'#d9c3af', hover:'#e1d5cb', border:'#b69f8c', text:'#24211e', muted:'#655649', pattern:'grid'}],
  ['verde_agua', 'Verde agua', {bg:'#f3f7f6', side:'#b7dcd1', hover:'#d5e7e2', border:'#8cb5a9', text:'#1e2422', muted:'#49645d', pattern:'diagonal'}],
  ['melon', 'Melón', {bg:'#f2e2d9', side:'#fdf6f1', hover:'#edcdba', border:'#ce9474', text:'#281f1b', muted:'#754f39', pattern:'band'}],
  ['lavanda_clara', 'Lavanda clara', {bg:'#f7f6f9', side:'#d9d0e7', hover:'#e7e2ee', border:'#9d8eb3', text:'#211e24', muted:'#544a63', pattern:'lines'}],
  ['gris_frio', 'Gris frío', {bg:'#ecedef', side:'#c8cfd5', hover:'#dde0e4', border:'#99a1a8', text:'#202122', muted:'#51575c', pattern:'lines'}],
  ['ambar_claro', 'Ámbar claro', {bg:'#efe7d2', side:'#f2d997', hover:'#eee1be', border:'#ceb574', text:'#28241b', muted:'#756439', pattern:'grid'}],
  ['rosa_niebla', 'Rosa niebla', {bg:'#f7f3f4', side:'#dbb8c1', hover:'#e6d6da', border:'#b48e97', text:'#241e20', muted:'#634a50', pattern:'lines'}],
  ['verde_lima_claro', 'Lima claro', {bg:'#e6ecdf', side:'#f8faf4', hover:'#d6e1c7', border:'#a4b88a', text:'#22241e', muted:'#596647', pattern:'band'}],
  ['alba', 'Alba', {bg:'#f9f8f6', side:'#e7e3cf', hover:'#eeece2', border:'#b4ae8d', text:'#24231e', muted:'#645f4a', pattern:'arch'}],
  ['lino', 'Lino', {bg:'#f0eeea', side:'#dcd3c1', hover:'#e7e2da', border:'#b0a691', text:'#23221f', muted:'#615a4c', pattern:'arch'}],
  ['marfil', 'Marfil', {bg:'#e8e6d8', side:'#ddd6ac', hover:'#e3e0c9', border:'#b9b288', text:'#25241e', muted:'#676246', pattern:'grid'}],
  ['limon', 'Limón suave', {bg:'#f7f7f2', side:'#dae0b3', hover:'#e5e8d3', border:'#b2b988', text:'#24251e', muted:'#626746', pattern:'diagonal'}],
  ['pistacho', 'Pistacho', {bg:'#e6eae1', side:'#f8faf5', hover:'#d6deca', border:'#a4b28f', text:'#22241f', muted:'#59624b', pattern:'lines'}],
  ['manzana', 'Manzana verde', {bg:'#f7f9f6', side:'#d9e6d1', hover:'#e7ede3', border:'#9db28f', text:'#21241f', muted:'#54624b', pattern:'lines'}],
  ['helecho', 'Helecho claro', {bg:'#ecf0ea', side:'#c8dcc1', hover:'#dde7da', border:'#99b091', text:'#20231f', muted:'#51614c', pattern:'arch'}],
  ['eucalipto', 'Eucalipto', {bg:'#dbe6df', side:'#b5d4bf', hover:'#cedfd3', border:'#91b09b', text:'#1f2320', muted:'#4c6153', pattern:'arch'}],
  ['brisa', 'Brisa', {bg:'#f6f9f8', side:'#b9dad3', hover:'#d6e5e2', border:'#8fb2ab', text:'#1f2423', muted:'#4b625e', pattern:'lines'}],
  ['laguna', 'Laguna clara', {bg:'#e1eaea', side:'#f5fafa', hover:'#cadede', border:'#8fb2b2', text:'#1f2424', muted:'#4b6262', pattern:'band'}],
  ['aqua', 'Aguamarina', {bg:'#f5f8f9', side:'#cce2ea', hover:'#e1ebef', border:'#88abb9', text:'#1e2325', muted:'#465e67', pattern:'arch'}],
  ['gaviota', 'Gaviota', {bg:'#eaeef0', side:'#c1d3dc', hover:'#dae2e7', border:'#91a6b0', text:'#1f2223', muted:'#4c5a61', pattern:'arch'}],
  ['azulejo', 'Azulejo claro', {bg:'#d8dfe8', side:'#acc1dd', hover:'#c9d4e3', border:'#889db9', text:'#1e2125', muted:'#465467', pattern:'grid'}],
  ['campanula', 'Campánula', {bg:'#f3f4f7', side:'#b9c0da', hover:'#d6d9e5', border:'#8f96b2', text:'#1f2024', muted:'#4b5062', pattern:'diagonal'}],
  ['glicina', 'Glicina', {bg:'#e2e0eb', side:'#f6f5fa', hover:'#ccc9df', border:'#938db4', text:'#1f1e24', muted:'#4e4a64', pattern:'band'}],
  ['amatista_clara', 'Amatista clara', {bg:'#f9f9fb', side:'#dbcfe7', hover:'#e8e2ee', border:'#a18db4', text:'#211e24', muted:'#574a64', pattern:'arch'}],
  ['orquidea', 'Orquídea clara', {bg:'#eeeaf1', side:'#d1c0dd', hover:'#e2d9e7', border:'#a48fb2', text:'#221f24', muted:'#594b62', pattern:'arch'}],
  ['petalo', 'Pétalo', {bg:'#e7dae5', side:'#d8b1d2', hover:'#e1ccdd', border:'#b48dae', text:'#241e23', muted:'#644a5f', pattern:'grid'}],
  ['rubor', 'Rubor', {bg:'#f9f6f7', side:'#dab9c6', hover:'#e5d6dc', border:'#b28f9d', text:'#241f21', muted:'#624b54', pattern:'diagonal'}],
  ['sandia', 'Sandía suave', {bg:'#eddee2', side:'#fbf4f6', hover:'#e2c5cc', border:'#bb8693', text:'#251d1f', muted:'#68454e', pattern:'band'}],
  ['arcilla', 'Arcilla clara', {bg:'#f9f6f5', side:'#ead5cc', hover:'#efe5e1', border:'#b99688', text:'#25201e', muted:'#675046', pattern:'lines'}],
  ['albaricoque', 'Albaricoque', {bg:'#f3ebe7', side:'#e9c6b4', hover:'#eddcd4', border:'#c09681', text:'#26201d', muted:'#6c5042', pattern:'arch'}],
  ['miel', 'Miel clara', {bg:'#ebe3d6', side:'#e5cba3', hover:'#e8dac5', border:'#c2a780', text:'#26221c', muted:'#6d5b41', pattern:'grid'}],
  ['avenas', 'Avena', {bg:'#f7f6f3', side:'#d8d1bb', hover:'#e5e1d7', border:'#b0a991', text:'#23221f', muted:'#615c4c', pattern:'diagonal'}],
  ['caliza', 'Caliza', {bg:'#e7e7e4', side:'#f8f8f7', hover:'#d6d6d1', border:'#a5a59d', text:'#222221', muted:'#595954', pattern:'lines'}],
  ['asfalto', 'Asfalto', {bg:'#111113', side:'#292c33', hover:'#383b42', border:'#565a62', text:'#eff0f0', muted:'#b4b6bb', pattern:'arch'}],
  ['granito', 'Granito', {bg:'#1b1f1f', side:'#323c3e', hover:'#3d4648', border:'#566062', text:'#eff0f0', muted:'#b4babb', pattern:'arch'}],
  ['grafeno', 'Grafeno', {bg:'#20212d', side:'#2e324f', hover:'#383c57', border:'#4c516b', text:'#efeff1', muted:'#afb1c0', pattern:'grid'}],
  ['eclipse', 'Eclipse', {bg:'#18131b', side:'#442f53', hover:'#4f3c5d', border:'#5e4c6b', text:'#f0eff1', muted:'#b9afc0', pattern:'diagonal'}],
  ['orion', 'Orión', {bg:'#222439', side:'#111327', hover:'#2a2d50', border:'#464a72', text:'#eeeef1', muted:'#abadc4', pattern:'band'}],
  ['zafiro', 'Zafiro', {bg:'#0c1017', side:'#182544', hover:'#263455', border:'#405177', text:'#eeeff2', muted:'#a8b1c7', pattern:'lines'}],
  ['indigo_nocturno', 'Índigo nocturno', {bg:'#161427', side:'#221d53', hover:'#2e295c', border:'#464077', text:'#eeeef2', muted:'#aba8c7', pattern:'arch'}],
  ['violeta_hondo', 'Violeta hondo', {bg:'#251c31', side:'#3a2459', hover:'#44305f', border:'#584474', text:'#efeef1', muted:'#b6aac5', pattern:'grid'}],
  ['ciruela', 'Ciruela', {bg:'#1a121c', side:'#502c56', hover:'#5a3960', border:'#694a6e', text:'#f1eef1', muted:'#bfadc2', pattern:'diagonal'}],
  ['mora', 'Mora', {bg:'#382333', side:'#261221', hover:'#4f2c45', border:'#704865', text:'#f1eef0', muted:'#c3acbd', pattern:'band'}],
  ['granate', 'Granate', {bg:'#170d0f', side:'#411b24', hover:'#522932', border:'#74444f', text:'#f1eeef', muted:'#c5aab0', pattern:'lines'}],
  ['rubí_oscuro', 'Rubí oscuro', {bg:'#271415', side:'#531d1f', hover:'#5c292a', border:'#774042', text:'#f2eeee', muted:'#c7a8a9', pattern:'arch'}],
  ['caoba', 'Caoba', {bg:'#2f211d', side:'#553228', hover:'#5c3c33', border:'#705148', text:'#f1efee', muted:'#c3b1ac', pattern:'grid'}],
  ['cobre', 'Cobre oscuro', {bg:'#1e1510', side:'#603922', hover:'#6a452f', border:'#775440', text:'#f2efee', muted:'#c7b3a8', pattern:'diagonal'}],
  ['cafe', 'Café', {bg:'#382e23', side:'#261c12', hover:'#4f3d2c', border:'#705c48', text:'#f1f0ee', muted:'#c3b8ac', pattern:'band'}],
  ['oliva', 'Oliva oscura', {bg:'#15150e', side:'#3b3a21', hover:'#4b4a2f', border:'#6c6a4b', text:'#f1f1ef', muted:'#c1c0ae', pattern:'lines'}],
  ['liquen', 'Liquen', {bg:'#1f2218', side:'#3c4729', hover:'#465134', border:'#606b4c', text:'#f0f1ef', muted:'#bac0af', pattern:'arch'}],
  ['pino', 'Pino', {bg:'#1f2d20', side:'#2c512e', hover:'#375839', border:'#4b6c4d', text:'#eff1ef', muted:'#aec1af', pattern:'grid'}],
  ['esmeralda', 'Esmeralda oscura', {bg:'#101e16', side:'#245e3d', hover:'#316849', border:'#427558', text:'#eef1ef', muted:'#a9c6b6', pattern:'diagonal'}],
  ['jardin', 'Jardín nocturno', {bg:'#253730', side:'#14241e', hover:'#2f4b40', border:'#4b6c5f', text:'#eff1f0', muted:'#aec1ba', pattern:'lines'}],
  ['petroleo', 'Azul petróleo', {bg:'#0d1616', side:'#1c403d', hover:'#2a504d', border:'#46726e', text:'#eef1f1', muted:'#abc4c2', pattern:'lines'}],
  ['fiordo', 'Fiordo', {bg:'#162225', side:'#22454e', hover:'#2e4e57', border:'#466972', text:'#eef1f1', muted:'#abbfc4', pattern:'arch'}],
  ['mar_profundo', 'Mar profundo', {bg:'#1c2731', side:'#244059', hover:'#30495f', border:'#445e74', text:'#eef0f1', muted:'#aab9c5', pattern:'grid'}],
  ['acero', 'Acero azul', {bg:'#13161b', side:'#2f3f53', hover:'#3c4a5d', border:'#4c5a6b', text:'#eff0f1', muted:'#afb6c0', pattern:'diagonal'}],
  ['nube_nocturna', 'Nube nocturna', {bg:'#262936', side:'#141824', hover:'#30354a', border:'#4c536b', text:'#efeff1', muted:'#afb2c0', pattern:'band'}],
  ['vidrio_mar', 'Vidrio de mar', {bg:'#e3f2ee', side:'#bfdfd6', hover:'#d2ebe4', border:'#84bdb0', text:'#1c2825', muted:'#3f6660', pattern:'arch'}],
  ['cristal_lago', 'Cristal de lago', {bg:'#e6f1f5', side:'#c3dbe8', hover:'#d5e8f1', border:'#79aec6', text:'#1b252b', muted:'#3d5a68', pattern:'band'}],
  ['nacre', 'Nácar', {bg:'#f4f0f4', side:'#e3d9ec', hover:'#ead9e4', border:'#b7a3c4', text:'#241f28', muted:'#5f5168', pattern:'diagonal'}],
  ['nebulosa', 'Nebulosa', {bg:'#1a1428', side:'#3a2358', hover:'#492f6a', border:'#6b4c96', text:'#f0eef5', muted:'#b3a6c9', pattern:'grid'}],
  ['fondo_abisal', 'Fondo abisal', {bg:'#0a1418', side:'#16333c', hover:'#20434e', border:'#3a6b78', text:'#edf3f4', muted:'#a4c2c8', pattern:'lines'}],
  ['atardecer_mar', 'Atardecer en el mar', {bg:'#1d1522', side:'#5e2a35', hover:'#713740', border:'#a05a4a', text:'#f3efee', muted:'#c9a8a2', pattern:'diagonal'}],
  ['luna_llena', 'Luna llena', {bg:'#141a20', side:'#28394a', hover:'#33455a', border:'#7d93aa', text:'#eef2f6', muted:'#a5b6c6', pattern:'arch'}],
  ['carta_tarot', 'Carta de tarot', {bg:'#120f0c', side:'#33291c', hover:'#403425', border:'#9c7c40', text:'#f2efe9', muted:'#c0b095', pattern:'grid'}],
  ['luz_cirio', 'Luz de cirio', {bg:'#1e1712', side:'#4a3726', hover:'#57432e', border:'#8a6f4d', text:'#f2efe9', muted:'#c4b39c', pattern:'band'}]
];
const MDV_FONDOS_VIDRIERA=[
  ['Azul catedral','recursos/vidrieras/vidriera_01_azul_catedral.png'],
  ['Rubí dorada','recursos/vidrieras/vidriera_02_rubi_dorada.png'],
  ['Esmeralda','recursos/vidrieras/vidriera_03_esmeralda.png'],
  ['Nocturna','recursos/vidrieras/vidriera_04_nocturna.png'],
  ['Lunar','recursos/vidrieras/vidriera_05_lunar.png'],
  ['Ámbar','recursos/vidrieras/vidriera_06_ambar.png'],
  ['Violeta','recursos/vidrieras/vidriera_07_violeta.png'],
  ['Aguamarina','recursos/vidrieras/vidriera_08_aguamarina.png'],
  ['Obsidiana','recursos/vidrieras/vidriera_09_obsidiana.png'],
  ['Joyas','recursos/vidrieras/vidriera_10_joyas.png'],
  ['Loto zafiro','recursos/vidrieras/vidriera_11_roseton.png'],
  ['Alba alpina','recursos/vidrieras/vidriera_12_sainte_chapelle.png'],
  ['Reino submarino','recursos/vidrieras/vidriera_13_gotica_colonia.png'],
  ['Luna y estrellas','recursos/vidrieras/vidriera_14_nacimiento.png'],
  ['Jardín esmeralda','recursos/vidrieras/vidriera_15_san_vitral.png'],
  ['Pavo real imperial','recursos/vidrieras/vidriera_16_flamenca.png'],
  ['Rosetón dorado','recursos/vidrieras/vidriera_17_grisaille.png'],
  ['Mandala celeste','recursos/vidrieras/vidriera_18_vidrio_al_sol.png'],
  ['Amanecer de cristal','recursos/vidrieras/vidriera_19_abside.png'],
  ['Claustro florido','recursos/vidrieras/vidriera_20_vitral_de_mar.png'],
  ['Valle alpino','recursos/vidrieras/vidriera_21_loto_zafiro.png'],
  ['Costa de fuego','recursos/vidrieras/vidriera_22_alba_alpina.png'],
  ['Cascada encantada','recursos/vidrieras/vidriera_23_reino_submarino.png'],
  ['Campos de lavanda','recursos/vidrieras/vidriera_24_luna_estrellas.png'],
  ['Caravana del desierto','recursos/vidrieras/vidriera_25_jardin_esmeralda.png'],
  ['Lago de invierno','recursos/vidrieras/vidriera_26_pavo_real_imperial.png'],
  ['Puente de otoño','recursos/vidrieras/vidriera_27_roseton_oro.png'],
  ['Bahía tropical','recursos/vidrieras/vidriera_28_mandala_celeste.png'],
  ['Lago a la luz de la luna','recursos/vidrieras/vidriera_29_amanecer_cristal.png'],
  ['Castillo del valle','recursos/vidrieras/vidriera_30_claustro_florido.png']
];
const MDV_PALETAS_CHAT=[
  ['Cobalto',224,66,267],['Menta',153,47,188],['Coral',14,76,331],['Lavanda',272,53,224],
  ['Ámbar',37,77,9],['Océano',193,71,236],['Cereza',344,65,291],['Oliva',76,45,42],
  ['Rosa antiguo',327,43,11],['Noche',234,29,282]
];
const MDV_TEMAS_CHAT={
  liso:['Niebla','Velo','Perla','Bruma','Luz','Puro','Medio','Sombra','Tinta','Medianoche'],
  degradado:['Diagonal','Halo','Franja','Aurora','Horizonte','Radial','Abanico','Valle','Destello','Océano'],
  imagen:['Cristal','Tinta en agua','Prisma','Constelación','Papel recortado','Órbitas','Dunas abstractas','Mosaico','Flores','Piedra pulida'],
  anime:['Ciudad nocturna','Calle al atardecer','Estación','Jardín de cerezos','Aula','Festival','Ciudad junto al mar','Templo','Horizonte futurista','Camino de verano'],
  paisaje:['Cordillera','Costa','Dunas','Bosque','Lago','Valle verde','Cañón','Islas','Tundra','Cielo nocturno'],
  patron:['Puntos','Rayas','Cuadrícula','Rombos','Tablero','Círculos','Líneas verticales','Trama cruzada','Arcos','Baldosas'],
  estrellas:['Serenidad','Perseidas','Vía Láctea','Cometa','Luna llena'],
  cristal:['Vitrina','Pátina','Vidrio soplado','Prisma','Geoda'],
  marmol:['Carrara','Tinta china','Ónice','Ámbar fluido','Granito']
};
let mdvChatFondoPagina=0;
let mdvChatFondoAplicado='';
function mdvFondoChatOpciones(tipo){
  if(tipo==='vidriera') return MDV_FONDOS_VIDRIERA.map(([nombre,recurso],modo)=>({
    id:'vidriera-'+modo, tipo:'vidriera', modo, nombre, recurso
  }));
  return (MDV_TEMAS_CHAT[tipo] || []).flatMap((tema,modo)=>MDV_PALETAS_CHAT.map((paleta,tono)=>({
    id:tipo+'-'+modo+'-'+tono, tipo, modo, tono, nombre:tema+' · '+paleta[0]
  })));
}
function mdvFondoChatCSS(f){
  if(f.tipo==='vidriera') return {color:'#0b1020',arte:'url("'+f.recurso+'") center / cover no-repeat'};
  const [,h,s,t]=MDV_PALETAS_CHAT[f.tono], n=f.modo;
  const c=(l,alpha=1)=>'hsl('+h+' '+s+'% '+l+'% / '+alpha+')';
  const d=(l)=>'hsl('+t+' '+Math.min(s+5,86)+'% '+l+'%)';
  if(f.tipo==='liso') return {color:c([96,90,82,74,65,55,45,35,25,15][n])};
  if(f.tipo==='degradado'){
    const a=c(23), b=d(65), k=c(53);
    return {color:a,arte:[
      'linear-gradient(135deg,'+a+','+b+')','radial-gradient(ellipse at 20% 30%,'+b+','+a+' 72%)',
      'linear-gradient(105deg,'+a+' 15%,'+k+' 48%,'+b+' 90%)',
      'radial-gradient(ellipse at 70% 0%,'+b+',transparent 64%),linear-gradient(160deg,'+a+','+k+')',
      'linear-gradient(0deg,'+a+' 6%,'+b+' 56%,'+k+')','radial-gradient(circle,'+b+','+k+' 40%,'+a+')',
      'conic-gradient(from 25deg at 50% 70%,'+a+','+b+','+k+','+a+')',
      'linear-gradient(34deg,'+a+','+k+' 48%,'+b+' 55%,'+a+')',
      'radial-gradient(ellipse at 85% 65%,'+b+',transparent 55%),radial-gradient(ellipse at 0% 0%,'+k+','+a+')',
      'linear-gradient(175deg,'+b+','+k+' 35%,'+a+' 88%)'
    ][n]};
  }
  if(f.tipo==='patron'){
    const marca=c(73,.48), suelo=c(25);
    return {color:suelo,arte:[
      'radial-gradient(circle at 8px 8px,'+marca+' 1.4px,transparent 2px) 0 0/16px 16px',
      'repeating-linear-gradient(135deg,transparent 0 9px,'+marca+' 9px 11px,transparent 11px 19px)',
      'linear-gradient('+marca+' 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,'+marca+' 1px,transparent 1px) 0 0/24px 24px',
      'repeating-linear-gradient(45deg,transparent 0 15px,'+marca+' 15px 16px),repeating-linear-gradient(-45deg,transparent 0 15px,'+marca+' 15px 16px)',
      'conic-gradient('+marca+' 25%,transparent 0 50%,'+marca+' 0 75%,transparent 0) 0 0/36px 36px',
      'radial-gradient(circle,transparent 8px,'+marca+' 9px,transparent 10px) 0 0/28px 28px',
      'repeating-linear-gradient(90deg,'+marca+' 0 2px,transparent 2px 11px)',
      'repeating-linear-gradient(30deg,'+marca+' 0 1px,transparent 1px 11px),repeating-linear-gradient(-30deg,'+marca+' 0 1px,transparent 1px 17px)',
      'radial-gradient(circle at 50% 0%,transparent 0 9px,'+marca+' 10px,transparent 11px) 0 0/20px 20px',
      'conic-gradient(from 45deg,transparent 25%,'+marca+' 0 50%,transparent 0 75%,'+marca+' 0) 0 0/28px 28px'
    ][n]};
  }
  return null;
}
function mdvPintarFondoChat(canvas,f){
  const ctx=canvas.getContext('2d');if(!ctx) return;
  const w=canvas.width,h=canvas.height,[,tono,sat,alterno]=MDV_PALETAS_CHAT[f.tono], n=f.modo;
  let semilla=123457+(1+n)*1009+(1+f.tono)*719;
  const azar=()=>{semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return semilla/4294967296;};
  const color=(t,l,a=1)=>'hsl('+t+' '+sat+'% '+l+'% / '+a+')';
  const disco=(x,y,r,t)=>{
    ctx.fillStyle=t;ctx.beginPath();ctx.arc(x*w,y*h,r*h,0,Math.PI*2);ctx.fill();
  };
  const silueta=(puntos,t)=>{
    ctx.fillStyle=t;ctx.beginPath();
    puntos.forEach(([x,y],i)=>i?ctx.lineTo(x*w,y*h):ctx.moveTo(x*w,y*h));
    ctx.closePath();ctx.fill();
  };
  const fondo=ctx.createLinearGradient(0,0,0,h);
  fondo.addColorStop(0,color(tono,f.tipo==='anime'?32:22));fondo.addColorStop(1,color(alterno,73));
  ctx.fillStyle=fondo;ctx.fillRect(0,0,w,h);
  if(f.tipo==='estrellas'){
    ctx.fillStyle=color(tono,10);ctx.fillRect(0,0,w,h);
    for(let i=0;i<30+n*55;i++) disco(azar(),azar()*.94,.0008+azar()*.0022,color(alterno,92,.35+azar()*.65));
    if(n===2){const via=ctx.createLinearGradient(0,0,w,h);via.addColorStop(0,'transparent');via.addColorStop(.5,color(alterno,65,.16));via.addColorStop(1,'transparent');ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-.5);ctx.fillStyle=via;ctx.fillRect(-w,-h/6,2*w,h/3);ctx.restore();}
    if(n===3){ctx.strokeStyle=color(40,90,.7);ctx.lineWidth=Math.max(1,h/220);ctx.beginPath();ctx.moveTo(.55*w,.3*h);ctx.lineTo(.85*w,.12*h);ctx.stroke();disco(.85,.12,.012,color(45,95,1));}
    if(n===4) disco(.76,.2,.06,color(48,30,.96));
    for(let plano=0;plano<3;plano++){
      const base=.74+plano*.1,puntos=[];
      for(let i=0;i<=24;i++){const x=i/24,relieve=(Math.sin(x*(5+n)*Math.PI+plano*2)+1)*.03+azar()*.04;puntos.push([x,base-relieve]);}
      silueta([...puntos,[1,1],[0,1]],color(plano%2?tono:alterno,10+plano*8));
    }
    return;
  }
  if(f.tipo==='cristal'){
    ctx.fillStyle=color(tono,84);ctx.fillRect(0,0,w,h);
    for(let i=0;i<7+n*3;i++){
      const cx=azar(),cy=azar(),lado=.12+azar()*.3,lados=5+Math.floor(azar()*3),rot=azar()*Math.PI;
      ctx.save();ctx.translate(cx*w,cy*h);ctx.rotate(rot);ctx.beginPath();
      for(let k=0;k<lados;k++){const an=Math.PI*2*k/lados,r=lado*(.6+azar()*.5);const px=Math.cos(an)*r*w,py=Math.sin(an)*r*h;k?ctx.lineTo(px,py):ctx.moveTo(px,py);}
      ctx.closePath();
      ctx.fillStyle=color(alterno,55,.09+azar()*.13);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,'+(.18+azar()*.2)+')';ctx.lineWidth=Math.max(1,h/240);ctx.stroke();
      ctx.restore();
    }
    for(let i=0;i<9;i++) disco(azar(),azar(),.004+azar()*.01,'rgba(255,255,255,'+(.35+azar()*.5)+')');
    return;
  }
  if(f.tipo==='marmol'){
    ctx.fillStyle=color(alterno,90);ctx.fillRect(0,0,w,h);
    for(let i=0;i<6;i++) disco(azar(),azar(),.2+azar()*.3,color(i%2?tono:alterno,46,.07+azar()*.06));
    for(let i=0;i<7+n*5;i++){
      const x0=azar();
      ctx.strokeStyle=color(tono,18,.16+azar()*.3);
      ctx.lineWidth=(.4+azar()*2.6)*h/150;
      ctx.beginPath();ctx.moveTo(x0*w,0);
      ctx.bezierCurveTo((x0-.16+azar()*.32)*w,h*.35,(x0-.12+azar()*.24)*w,h*.7,(x0-.08+azar()*.16)*w,h);
      ctx.stroke();
    }
    return;
  }
  if(f.tipo==='imagen'){
    for(let i=0;i<62;i++){
      const x=azar(),y=azar(),r=.024+azar()*.22,t=color(i%2?tono:alterno,38+azar()*52,.17+azar()*.46);
      if([1,3,5,8].includes(n)) disco(x,y,n===3?r*.18:r,t);
      else if([0,2,7].includes(n)) silueta([[x-r,y],[x,y-r],[x+r,y+r*.2],[x,y+r]],t);
      else{
        ctx.strokeStyle=t;ctx.lineWidth=(.4+azar()*4)*h/90;
        ctx.beginPath();ctx.moveTo((x-.6)*w,y*h);ctx.bezierCurveTo(x*w,(y+r)*h,(x+.4)*w,(y-r)*h,(x+.8)*w,(y+r)*h);ctx.stroke();
      }
    }
    return;
  }
  const anime=f.tipo==='anime';
  disco(.15+azar()*.72,.12+azar()*.19,.065+azar()*.065,color(alterno,89,.88));
  for(let i=0;i<(n===9?95:20);i++) disco(azar(),azar()*.48,.001+azar()*.003,color(tono,97,.45));
  const agua=!anime && [1,4,7].includes(n);
  for(let plano=0;plano<5;plano++){
    const base=.42+plano*.105, puntos=[];
    for(let i=0;i<=24;i++){
      const x=i/24, relieve=(Math.sin(x*(6+n)*Math.PI+plano)+1)*.026+azar()*(n===2?.026:.1);
      puntos.push([x,base-relieve]);
    }
    silueta([...puntos,[1,1],[0,1]],color(plano%2?tono:alterno,63-plano*10,1));
  }
  if(agua){
    ctx.fillStyle=color(tono,33);ctx.fillRect(0,h*.67,w,h*.33);
    for(let i=0;i<28;i++){
      ctx.fillStyle=color(alterno,71,.12+azar()*.27);ctx.fillRect(azar()*w,(.67+azar()*.33)*h,azar()*w*.16,Math.max(1,h/400));
    }
  }
  if(anime && [0,1,2,4,5,6,8].includes(n)){
    for(let i=0;i<24;i++){
      const x=i/24,alto=.06+azar()*(n===8?.47:.24),ancho=.018+azar()*.026, y=.70-alto;
      ctx.fillStyle=color(alterno,19+azar()*12);ctx.fillRect(x*w,y*h,ancho*w,alto*h);
      for(let v=1;v<alto/.035;v++){
        ctx.fillStyle=color(tono,85,.58);ctx.fillRect((x+.008)*w,(y+v*.031)*h,ancho*w*.48,Math.max(1,h*.006));
      }
    }
    silueta([[0,.89],[.43,.64],[.59,.64],[1,.9],[1,1],[0,1]],color(tono,18));
  }else if(anime || [3,5,8].includes(n)){
    for(let i=0;i<21;i++){
      const x=azar(), y=.69+azar()*.26, alto=.035+azar()*.18;
      silueta([[x-.016,y],[x,y-alto],[x+.018,y]],color(tono,15+azar()*16));
      if(anime && n===3) disco(x,y-alto,.02+azar()*.04,color(alterno,76,.9));
    }
  }
  if(anime) for(let i=0;i<20;i++) disco(azar(),azar(),.001+azar()*.006,color(alterno,89,.6));
}
function mdvAplicarFondoChat(){
  const chat=document.getElementById('chatScroll');
  if(!chat) return;
  const root=document.documentElement;
  const id=localStorage.getItem('mdv_fondo_chat') || '';
  if(mdvChatFondoAplicado===id) return;
  root.style.removeProperty('--mdv-page-fondo');
  root.style.removeProperty('--mdv-page-arte');
  root.style.removeProperty('--mdv-page-luz');
  delete root.dataset.pageArt;
  const [tipo]=id.split('-');
  const fondo=mdvFondoChatOpciones(tipo).find(f=>f.id===id);
  if(!fondo){
    chat.style.removeProperty('--mdv-fondo-chat');chat.style.removeProperty('--mdv-arte-chat');
    delete chat.dataset.fondoPropio;mdvChatFondoAplicado=id;return;
  }
  if(fondo.tipo==='vidriera'){
    // Solo una imagen en el fondo general; el chat no pinta una segunda copia.
    chat.style.removeProperty('--mdv-fondo-chat');chat.style.removeProperty('--mdv-arte-chat');
    delete chat.dataset.fondoPropio;
    root.style.setProperty('--mdv-page-fondo','#0b1020');
    root.style.setProperty('--mdv-page-arte','url("'+fondo.recurso+'")');
    root.dataset.pageArt='1';mdvChatFondoAplicado=id;return;
  }
  const css=mdvFondoChatCSS(fondo);
  if(css){
    chat.style.setProperty('--mdv-fondo-chat',css.color);
    if(css.arte) chat.style.setProperty('--mdv-arte-chat',css.arte);
    else chat.style.removeProperty('--mdv-arte-chat');
  }else{
    const lienzo=document.createElement('canvas');lienzo.width=960;lienzo.height=540;
    mdvPintarFondoChat(lienzo,fondo);
    chat.style.setProperty('--mdv-fondo-chat','transparent');
    chat.style.setProperty('--mdv-arte-chat','url("'+lienzo.toDataURL('image/webp',.86)+'") center / cover fixed');
  }
  chat.dataset.fondoPropio='';mdvChatFondoAplicado=id;
}
function mdvMostrarFondosChat(){
  const host=$('#chatFondoMuestras');
  if(!host) return;
  const q=($('#chatFondoBuscar')?.value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const opciones=mdvFondoChatOpciones($('#chatFondoTipo').value);
  const coincide=opciones.filter(f=>f.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));
  const paso=20, paginas=Math.max(1,Math.ceil(coincide.length/paso));
  mdvChatFondoPagina=Math.max(0,Math.min(mdvChatFondoPagina,paginas-1));
  const seleccionado=localStorage.getItem('mdv_fondo_chat') || '';
  host.replaceChildren(...coincide.slice(mdvChatFondoPagina*paso,(mdvChatFondoPagina+1)*paso).map(f=>{
    const boton=document.createElement('button');boton.type='button';boton.className='mini-btn';
    boton.setAttribute('aria-pressed',String(f.id===seleccionado));
    const css=mdvFondoChatCSS(f);
    if(css){
      const mini=document.createElement('span');mini.className='chat-fondo-mini';
      mini.style.backgroundColor=css.color;if(css.arte) mini.style.background=css.arte+' '+css.color;
      boton.appendChild(mini);
    }else{
      const mini=document.createElement('canvas');mini.width=128;mini.height=72;
      mdvPintarFondoChat(mini,f);boton.appendChild(mini);
    }
    boton.append(f.nombre);
    boton.addEventListener('click',()=>{
      localStorage.setItem('mdv_fondo_chat',f.id);mdvAplicarFondoChat();
      host.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
      boton.setAttribute('aria-pressed','true');
    });
    return boton;
  }));
  $('#chatFondoTotal').textContent=coincide.length+' de '+opciones.length+' · página '+(mdvChatFondoPagina+1)+' de '+paginas;
  $('#chatFondoAnterior').disabled=mdvChatFondoPagina===0;
  $('#chatFondoSiguiente').disabled=mdvChatFondoPagina+1>=paginas;
}
const BG_VARS = ['--bg-app','--bg-sidebar','--bg-hover','--border','--text-main','--text-muted'];
function skinLuminance(hex){
  const channels = hex.slice(1).match(/../g).map(c => parseInt(c,16)/255);
  const [r,g,b] = channels.map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126*r + .7152*g + .0722*b;
}
function skinContrast(a,b){
  const x = skinLuminance(a), y = skinLuminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
function skinReadable(color, surfaces, dark){
  const target = dark ? 255 : 0;
  const channels = color.slice(1).match(/../g).map(c => parseInt(c,16));
  for(let i=0; i<=100; i++){
    const candidate = '#' + channels.map(c => Math.round(c+(target-c)*i/100).toString(16).padStart(2,'0')).join('');
    if(surfaces.every(bg => skinContrast(candidate,bg) >= 4.5)) return candidate;
  }
  return dark ? '#ffffff' : '#000000';
}
function applyTheme(){
  const saved = localStorage.getItem('mdv_theme');
  const t = BACKGROUNDS.find(x => x[0] === localStorage.getItem('mdv_bg'));
  const systemDark = !['light','dark'].includes(saved) && matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = t ? skinLuminance(t[2].bg) < .179 : saved === 'dark' || systemDark;
  document.documentElement.classList.toggle('dark', dark);
}
function setTheme(dark){
  localStorage.setItem('mdv_theme', dark ? 'dark' : 'light');
  localStorage.setItem('mdv_bg', '');
  applyBg();
  renderApariencia();
}
function applyBg(){
  applyTheme();
  const id = localStorage.getItem('mdv_bg') || '';
  const root = document.documentElement.style;
  const t = BACKGROUNDS.find(x => x[0] === id);
  if(t){
    const v = t[2];
    const dark = document.documentElement.classList.contains('dark');
    /* Solo cuenta el fondo: la barra lateral toma el mismo fondo (sin color ni motivo propio). */
    const muted = skinReadable(v.muted, [v.bg,v.hover], dark);
    [v.bg,v.bg,v.hover,v.border,v.text,muted].forEach((value,i) => root.setProperty(BG_VARS[i],value));
    document.documentElement.dataset.skinPattern = v.pattern;
    root.setProperty('--skin-mark',dark?'rgba(255,255,255,.065)':'rgba(0,0,0,.055)');
  }else{
    BG_VARS.forEach(v => root.removeProperty(v));
    delete document.documentElement.dataset.skinPattern;
    root.removeProperty('--skin-mark');
  }
  applyFinish();
  mdvAplicarFondoChat();
}
function setBg(id){
  localStorage.setItem('mdv_bg', BACKGROUNDS.some(x => x[0] === id) ? id : '');
  applyBg();
  renderApariencia();
  const t = BACKGROUNDS.find(x => x[0] === id);
  toast(t ? 'Fondo: ' + t[1] : 'Fondo del tema normal');
}
function skinSavedAccent(){
  const a = localStorage.getItem('mdv_accent') || '';
  const legacy = new Map([['azul','#2f6bff'],['violeta','#8b5cf6'],['verde','#10b981']]);
  return legacy.get(a) || (/^#[0-9a-f]{6}$/i.test(a) ? a.toLowerCase() : '');
}
function applyAccent(){ applyFinish(); }
function setAccent(a){ localStorage.setItem('mdv_accent', a); applyAccent(); renderApariencia(); }

/* Acabados de color: brillante, mate y pulido */
const FINISHES = [['', 'Normal'], ['brillante', 'Brillante'], ['mate', 'Mate'], ['pulido', 'Pulido']];
function hexToHsl(hex){
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
  if(!m) return null;
  const n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if(d){
    if(mx === r) h = ((g - b) / d) % 6;
    else if(mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  const l = (mx + mn) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return {h: ((h * 60) + 360) % 360, s: s * 100, l: l * 100};
}
function hslToHex(h, s, l){
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function finishAccent(hex, finish){
  const c = hexToHsl(hex);
  if(!c) return null;
  let {h, s, l} = c;
  if(finish === 'mate'){ s = Math.round(s * 0.45); l = Math.max(0, Math.min(100, l - 4)); }
  else if(finish === 'brillante'){ s = Math.min(100, Math.round(s * 1.2)); l = Math.min(92, Math.round(l + 8)); }
  else if(finish === 'pulido'){ s = Math.max(8, Math.round(s * 0.92)); l = Math.max(6, Math.round(l - 6)); }
  return hslToHex(Math.round(h), Math.round(s), Math.round(l));
}
function applyFinish(){
  const root = document.documentElement;
  const f = localStorage.getItem('mdv_finish') || '';
  if(f && FINISHES.some(([id]) => id === f)) root.setAttribute('data-finish', f);
  else root.removeAttribute('data-finish');
  const dark = root.classList.contains('dark');
  const t = BACKGROUNDS.find(x => x[0] === localStorage.getItem('mdv_bg'));
  const surfaces = t ? [t[2].bg,t[2].side,t[2].hover] : dark ? ['#141618','#1b1e22','#23272c'] : ['#ffffff','#f9f9f9','#eeeeee'];
  const raw = skinSavedAccent();
  const accent = skinReadable(raw && f ? finishAccent(raw,f) : raw || (dark ? '#ffffff' : '#000000'), surfaces, dark);
  const ink = skinLuminance(accent) > .179 ? '#000000' : '#ffffff';
  root.removeAttribute('data-accent');
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-ink', ink);
  root.style.setProperty('--accent-sheen', ink === '#000000' ? '#ffffff' : '#000000');
}
function setFinish(f){
  localStorage.setItem('mdv_finish', FINISHES.some(x => x[0] === f) ? f : '');
  applyFinish();
  renderApariencia();
  const t = FINISHES.find(x => x[0] === f);
  toast(t && f ? 'Acabado: ' + t[1] : 'Acabado normal');
}
const SKIN_TEXT_SIZES = {small:13,medium:15,large:17,extra:19,max:22};
const SKIN_OPTIONS = {font:['sans','human','serif','book','mono'],type:Object.keys(SKIN_TEXT_SIZES),density:['compact'],corners:['square','round'],motion:['off']};
function skinExportOptions(){
  return {...Object.fromEntries(Object.keys(SKIN_OPTIONS).map(name=>[name,localStorage.getItem('mdv_skin_'+name)||''])),
    border:skinBorderColor()};
}
function skinImportOptions(options){
  if(!options || typeof options !== 'object') return;
  for(const [name,choices] of Object.entries(SKIN_OPTIONS)){
    if(options[name] === '' || choices.includes(options[name])) localStorage.setItem('mdv_skin_'+name,options[name]);
  }
  if(options.border === '' || skinIsColor(options.border)) localStorage.setItem('mdv_skin_border',options.border);
  skinApplyOptions();
}
function skinIsColor(value){ return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value); }
function skinBorderColor(){
  const saved = localStorage.getItem('mdv_skin_border');
  return skinIsColor(saved) ? saved : '';
}
function skinApplyBorder(){
  const root = document.documentElement;
  const theme = BACKGROUNDS.find(([id]) => id === localStorage.getItem('mdv_bg'));
  const custom = skinBorderColor();
  const border = custom || theme?.[2].border;
  if(border) root.style.setProperty('--border',border);
  else root.style.removeProperty('--border');
  const input = $('#skinBorderColor');
  if(input){
    input.value = border || (root.classList.contains('dark') ? '#2a2f35' : '#e5e7eb');
    input.disabled = !custom;
  }
  const enabled = $('#skinBorderCustom');
  if(enabled) enabled.checked = !!custom;
}
function skinAppearanceData(){
  return {app:'mar-de-vidrio',kind:'apariencia',version:1,theme:localStorage.getItem('mdv_theme')||'',
    bg:localStorage.getItem('mdv_bg')||'',accent:skinSavedAccent(),finish:localStorage.getItem('mdv_finish')||'',
    skinOptions:skinExportOptions()};
}
function skinRestoreAppearance(data){
  if(!data || data.app !== 'mar-de-vidrio' || data.kind !== 'apariencia' || data.version !== 1) return false;
  if(['','light','dark'].includes(data.theme)) localStorage.setItem('mdv_theme',data.theme);
  if(data.bg === '' || BACKGROUNDS.some(([id])=>id===data.bg)) localStorage.setItem('mdv_bg',data.bg);
  if(data.accent === '' || skinIsColor(data.accent)) localStorage.setItem('mdv_accent',data.accent);
  if(FINISHES.some(([id])=>id===data.finish)) localStorage.setItem('mdv_finish',data.finish);
  skinImportOptions(data.skinOptions);
  applyBg(); renderApariencia();
  return true;
}
function skinApplyOptions(){
  const root = document.documentElement;
  for(const [name,choices] of Object.entries(SKIN_OPTIONS)){
    const saved = localStorage.getItem('mdv_skin_'+name);
    const value = choices.includes(saved) ? saved : '';
    const attribute = 'data-skin-'+name;
    if(value) root.setAttribute(attribute,value);
    else root.removeAttribute(attribute);
    const control = $('#skinOptions')?.querySelector('[data-skin-option="'+name+'"]');
    if(control) control.value = value;
  }
  const text = root.getAttribute('data-skin-type');
  if(text) root.style.setProperty('--skin-text-size',SKIN_TEXT_SIZES[text]+'px');
  else root.style.removeProperty('--skin-text-size');
  const corners = root.getAttribute('data-skin-corners');
  if(corners) root.style.setProperty('--skin-radius', corners === 'square' ? '3px' : '20px');
  else root.style.removeProperty('--skin-radius');
  skinApplyBorder();
}
function skinThemeSystem(){
  localStorage.removeItem('mdv_theme');
  localStorage.removeItem('mdv_bg');
  applyBg();
  renderApariencia();
}
function skinRenderBackgrounds(){
  const host = $('#bgSwatches');
  if(!host) return;
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const query = normalize($('#skinSearch')?.value || '');
  const filter = $('#skinFilter')?.value || '';
  const active = localStorage.getItem('mdv_bg') || '';
  const matches = BACKGROUNDS.filter(([,name,v]) =>
    (!filter || filter === (skinLuminance(v.bg)<.179 ? 'dark' : 'light')) && normalize(name).includes(query));
  host.innerHTML = matches.map(([id,name,v]) => `<button type="button" class="skin-choice" data-bg="${escA(id)}" aria-pressed="${active===id}">
    <span class="bg-swatch" aria-hidden="true" style="background:${v.bg};--skin-preview-card:${v.hover};--skin-preview-border:${v.border}"></span>${escA(name)}</button>`).join('');
  const count = $('#skinCount');
  if(count) count.textContent = matches.length ? matches.length+' de '+BACKGROUNDS.length+' fondos' : 'No hay fondos que coincidan.';
}
function renderApariencia(){
  const dark = document.documentElement.classList.contains('dark');
  const customBg = BACKGROUNDS.find(([id]) => id === localStorage.getItem('mdv_bg'));
  const theme = localStorage.getItem('mdv_theme');
  for(const [id,active] of [['thLight',theme==='light'],['thDark',theme==='dark'],['thSystem',!['light','dark'].includes(theme)]]){
    const btn = $('#'+id);
    if(btn){ btn.classList.toggle('active', !customBg && active); btn.setAttribute('aria-pressed',String(!customBg && active)); }
  }
  const curAcc = skinSavedAccent();
  const sw = $('#swatches');
  if(sw) sw.innerHTML = ACCENTS.map(([v,name]) =>
    `<button type="button" class="swatch${curAcc===v?' sel':''}" data-v="${escA(v)}" aria-pressed="${curAcc===v}" aria-label="${escA(name)}" title="${escA(name)}" style="background:${v || 'linear-gradient(135deg,#111 50%,#eee 50%)'}"></button>`
  ).join('');
  const curF = localStorage.getItem('mdv_finish') || '';
  const fw = $('#finishRow');
  if(fw) fw.innerHTML = FINISHES.map(([id,name]) =>
    `<button type="button" class="mini-btn finish-btn${curF===id?' active':''}" data-f="${escA(id)}" aria-pressed="${curF===id}">${escA(name)}</button>`
  ).join('');
  const previewName = $('#skinPreviewName');
  if(previewName) previewName.textContent = customBg?.[1] || (dark ? 'Tema oscuro' : 'Tema claro');
  const previewInfo = $('#skinPreviewInfo');
  if(previewInfo) previewInfo.textContent = (ACCENTS.find(([id])=>id===curAcc)?.[1] || curAcc) + ' · ' + (FINISHES.find(([id])=>id===curF)?.[1] || 'Normal');
  const custom = $('#skinAccentCustom');
  if(custom) custom.value = curAcc || (dark ? '#ffffff' : '#000000');
  skinApplyOptions();
  skinRenderBackgrounds();
  mdvMostrarFondosChat();
}
$('#swatches')?.addEventListener('click', e=>{ const b=e.target.closest('button[data-v]'); if(b) setAccent(b.dataset.v); });
$('#finishRow')?.addEventListener('click', e=>{ const b=e.target.closest('button[data-f]'); if(b) setFinish(b.dataset.f); });
$('#bgSwatches')?.addEventListener('click', e=>{ const b=e.target.closest('button[data-bg]'); if(b) setBg(b.dataset.bg); });
$('#skinSearch')?.addEventListener('input', skinRenderBackgrounds);
$('#skinFilter')?.addEventListener('change', skinRenderBackgrounds);
$('#chatFondoTipo')?.addEventListener('change',()=>{mdvChatFondoPagina=0;mdvMostrarFondosChat();});
$('#chatFondoBuscar')?.addEventListener('input',()=>{mdvChatFondoPagina=0;mdvMostrarFondosChat();});
$('#chatFondoAnterior')?.addEventListener('click',()=>{mdvChatFondoPagina--;mdvMostrarFondosChat();});
$('#chatFondoSiguiente')?.addEventListener('click',()=>{mdvChatFondoPagina++;mdvMostrarFondosChat();});
$('#chatFondoQuitar')?.addEventListener('click',()=>{localStorage.removeItem('mdv_fondo_chat');mdvAplicarFondoChat();mdvMostrarFondosChat();});
$('#skinUseAccent')?.addEventListener('click', ()=>{ const input=$('#skinAccentCustom'); if(input) setAccent(input.value); });
$('#skinBorderColor')?.addEventListener('input', e=>{
  if(skinIsColor(e.target.value)){ localStorage.setItem('mdv_skin_border',e.target.value); skinApplyBorder(); }
});
$('#skinBorderCustom')?.addEventListener('change', e=>{
  if(e.target.checked) localStorage.setItem('mdv_skin_border',$('#skinBorderColor').value);
  else localStorage.removeItem('mdv_skin_border');
  skinApplyBorder();
});
$('#skinSaveLook')?.addEventListener('click', ()=>{
  const json = JSON.stringify(skinAppearanceData(),null,2);
  downloadBlob(new Blob([json],{type:'application/json'}),'Mar_de_Vidrio_Apariencia.json');
});
$('#skinLoadLook')?.addEventListener('click', ()=>$('#skinLookFile')?.click());
$('#skinLookFile')?.addEventListener('change', async e=>{
  const file = e.target.files[0];
  if(!file) return;
  try{
    if(file.size > 65536 || !skinRestoreAppearance(JSON.parse(await file.text()))) throw new Error('formato');
    toast('Apariencia cargada');
  }catch(_){ toast('El archivo no es una configuración de Apariencia válida'); }
  finally{ e.target.value = ''; }
});
$('#skinOptions')?.addEventListener('change', e=>{
  const name = e.target.dataset.skinOption;
  if(!Object.hasOwn(SKIN_OPTIONS,name)) return;
  localStorage.setItem('mdv_skin_'+name,e.target.value);
  skinApplyOptions();
});
$('#skinReset')?.addEventListener('click', ()=>{
  for(const key of ['theme','bg','accent','finish','skin_border',...Object.keys(SKIN_OPTIONS).map(name=>'skin_'+name)]) localStorage.removeItem('mdv_'+key);
  $('#skinSearch').value = '';
  $('#skinFilter').value = '';
  applyBg(); renderApariencia();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', ()=>{
  if(!localStorage.getItem('mdv_theme') && !localStorage.getItem('mdv_bg')){ applyBg(); renderApariencia(); }
});

/* PANEL */
const panel = $('#panelLeft');
const TITLES = {oraculo:'Oráculo', funciones:'Ajustes y seguridad', mesa:'Mesa Redonda', agentes:'Agentes por tema', biblioteca:'Biblioteca', estudio:'Estudio (audio y vídeo)', red:'Redes sociales', escuela:'Escuela (cursos y taller)', trabajo:'Trabajo por turnos', perfiles:'Perfiles', hf:'Hugging Face', forjas:'Forjas', workspace:'Archivos del PC', consola:'Consola', apariencia:'Apariencia'};
let openSection = null;
function openPanel(name){
  if(sidebarCollapsed){ sidebarCollapsed=false; localStorage.setItem('mdv_sidebar_collapsed','false'); applySidebar(); }
  openSection = name;
  panel.classList.add('open');
  document.querySelectorAll('[id^="sec-"]').forEach(el => { el.hidden = (el.id !== 'sec-'+name); });
  $('#panelTitle').textContent = TITLES[name] || 'Menú';
  document.querySelectorAll('.side-section-btn[data-sec]').forEach(b => b.classList.toggle('active', b.dataset.sec===name));
  renderPanelTabs();
  if(name==='mesa'){ renderMesaSelect(); scanLocals().then(renderMesaSelect); }
  if(name==='agentes'){ renderAgentPanel(); }
  if(name==='biblioteca'){ renderBiblioEstado(); }
  if(name==='estudio'){ renderEstudio(); }
  if(name==='oraculo' && typeof renderOraculo==='function'){ renderOraculo(); }
  if(name==='trabajo'){ renderJobPanel(); }
  if(name==='perfiles'){ renderProfilePanel(); }
  if(name==='hf'){ renderHfCatalog(); }
  if(name==='workspace'){ renderWsPanel(); refreshWsList(); }
  if(name==='red'){ renderRed(); }
  if(name==='escuela'){ renderEscuela(); }
  if(name==='forjas'){ renderForjas(); }
}
function togglePanel(name){ (openSection===name) ? closePanel() : openPanel(name); }
function closePanel(){
  panel.classList.remove('open'); openSection = null;
  document.querySelectorAll('.side-section-btn[data-sec]').forEach(b => b.classList.remove('active'));
}
/* Pestañas rápidas: todas las secciones a un clic dentro del panel */
const PANEL_SECS = [['oraculo','Oráculo'],['mesa','Mesa'],['agentes','Agentes'],['biblioteca','Biblioteca'],['estudio','Estudio'],['trabajo','Trabajo'],['perfiles','Perfiles'],['workspace','Archivos'],['hf','HF'],['consola','Consola'],['funciones','Ajustes'],['apariencia','Apariencia']];
function renderPanelTabs(){
  const box = $('#panelTabs'); if(!box) return;
  box.innerHTML = PANEL_SECS.map(([n, lbl]) =>
    `<button class="panel-tab${openSection===n?' on':''}" data-sec="${n}" type="button">${lbl}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('.panel-tab'); if(b) openPanel(b.dataset.sec); };
}

/* ===== CONSOLA MULTI-LENGUAJE ===== */
const termOutput = $('#termOutput');
/* Nube: vigilante de conexión muerta, no un límite de trabajo. Solo salta si en 3 minutos no llega NI UN byte
   (red del móvil caída, proveedor colgado); entonces se reintenta una vez y, si sigue callado, se avisa y se libera el chat.
   Mientras llegan datos no corta nunca. Los modelos locales (Ollama, LM Studio…) siguen sin límite: localNet. */
let CHAT_FIRST_MS = 180000, CHAT_IDLE_MS = 180000;
/* Red local: tiempo de espera y pausa de reconexión antes de saltar a otro modelo.
   Config permanente en localStorage (mdv_local_net_v1), igual que perfiles y motores. */
const LOCAL_NET_KEY = 'mdv_local_net_v1';
const LOCAL_NET_DEF = {firstMs:0, idleMs:0, pauseMs:8000, retries:0};
let localNet = Object.assign({}, LOCAL_NET_DEF);
function loadLocalNet(){
  try{ const o = JSON.parse(localStorage.getItem(LOCAL_NET_KEY) || '{}'); if(o && typeof o === 'object') localNet = Object.assign({}, LOCAL_NET_DEF, o); }catch(_){ localNet = Object.assign({}, LOCAL_NET_DEF); }
  for(const k in LOCAL_NET_DEF) localNet[k] = Math.max(0, Math.round(Number(localNet[k]) || 0));
}
function saveLocalNet(){ try{ localStorage.setItem(LOCAL_NET_KEY, JSON.stringify(localNet)); }catch(_){} }
function isLocalModel(m){
  if(!m) return false;
  if(m.group === 'local' || m.type === 'ollama') return true;
  return /^(https?:\/\/)?(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/i.test(String(m.url || ''));
}
/* «En mi casa»: el modelo corre en tu equipo o en tu red (aunque se llame «nube»). Lo privado solo viaja a estos. */
function mdvEnMiCasa(m){
  if(!m) return false;
  if(isLocalModel(m) || m.enMiCasa === true || m.group === 'casa') return true;
  let h = '';
  try{ h = new URL(/^[a-z]+:\/\//i.test(String(m.url || '')) ? String(m.url) : 'http://' + String(m.url || '')).hostname.toLowerCase().replace(/^\[|\]$/g, ''); }catch(_){ return false; }
  if(!h) return false;
  if(/^(10\.|192\.168\.|169\.254\.)/.test(h)) return true;
  if(/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if(/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h)) return true;
  if(/(^|\.)(local|lan|home|internal|localhost|ts\.net)$/.test(h)) return true;
  if(/^(fc|fd|fe80)/.test(h) && h.includes(':')) return true;
  return false;
}
/* Qué fallos merecen esperar y reintentar: en locales casi todo (carga lenta, red,
   respuesta vacía, 5xx, 429); en la nube solo el 429 (límite de peticiones). */
function localNetRetryable(m, e){
  if(!e || e.name === 'AbortError') return false;
  if(isLocalModel(m)){
    if(e.status === 400 || e.status === 401 || e.status === 403 || e.status === 404) return false;
    return true;
  }
  return e.status === 429;
}
const mesaSignals=new WeakSet();
async function mesaPeticion(m,signal,ejecutar){
 const ctl=new AbortController(),cancel=()=>ctl.abort(),ms=isLocalModel(m)?localNet.firstMs:CHAT_FIRST_MS;
 let timer,agotado=false,rejectWait;
 const fin=new Promise((_,reject)=>{rejectWait=reject});
 const cortar=()=>{cancel();rejectWait(new DOMException('Detenido','AbortError'))};
 const renovar=(espera)=>{clearTimeout(timer);timer=null;if(!(Number(espera)>0))return;timer=setTimeout(()=>{agotado=true;cancel();rejectWait(new Error('Tiempo de espera agotado en '+m.name))},espera)};
 if(signal.aborted)throw new DOMException('Detenido','AbortError');
 signal.addEventListener('abort',cortar,{once:true});renovar(ms);
 try{return await Promise.race([fin,ejecutar(ctl.signal,()=>renovar(isLocalModel(m)?localNet.idleMs:CHAT_IDLE_MS))])}
 catch(e){if(agotado)throw new Error('Tiempo de espera agotado en '+m.name);throw e}
 finally{clearTimeout(timer);signal.removeEventListener('abort',cortar)}
}
async function mesaSintesis(candidatos,prompt,signal){
 const errores=[];
 for(const m of candidatos){
  if(signal.aborted)throw new DOMException('Detenido','AbortError');
  try{mesaSignals.add(signal);const txt=stripThinking(await chatStreamOrCall(m,[{role:'user',content:prompt}],false,false,null,signal,false));
   if(!txt.trim())throw Error('Respuesta vacía');return {m,txt}}
  catch(e){if(signal.aborted)throw e;errores.push(m.name+' · '+humanError(e,m))}
 }
 throw Error(errores.join(' / '));
}
async function withLocalRetry(m, fn, signal){
  const local = isLocalModel(m);
  let last = null, i = 0;
  while(true){
    if(signal && signal.aborted) throw new DOMException('Detenido', 'AbortError');
    if(i > 0){
      const e = last;
      const espera = (e && e.retrySeconds) ? 1000*Math.min(120, Math.max(3, e.retrySeconds))
        : local ? localNet.pauseMs
        : [15000, 30000, 45000, 60000, 90000, 120000][Math.min(i - 1, 5)];
      toast('⏳ Reconexión automática de «' + m.name + '»: intento ' + (i + 1) + ' en ' + Math.round(espera / 1000) + ' s · seguirá hasta completar la respuesta (puedes detenerla)');
      await new Promise((resolve,reject)=>{const abort=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);reject(new DOMException('Detenido','AbortError'))};const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve()},espera);if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});});
      if(signal && signal.aborted) throw new DOMException('Detenido', 'AbortError');
    }
    try{
      const out = await fn();
      if(typeof out === 'string' && !out.trim()) throw new Error('Respuesta vacía');
      return out;
    }catch(e){
      if(e && e.name === 'AbortError') throw e;
      last = e;
      if(!reconexionTotal(e)) throw e;
      // Sin cobertura (móvil, wifi caído): no se gastan intentos; se espera a que vuelva la red y se sigue solo.
      if(typeof navigator !== 'undefined' && navigator.onLine === false){
        if(typeof appendWebActivity === 'function') appendWebActivity('Sin conexión: «' + m.name + '» seguirá en cuanto vuelva la red.', '📶 ');
        await mdvEsperarRed(signal);
        i = Math.max(i, 1); last = Object.assign(new Error('red recuperada'), {retrySeconds: 3});
        continue;
      }
      i++;
      // Un proveedor que responde pero se queda callado o falla no puede dejar el chat varado para siempre.
      const tope = local ? MDV_RECONEXIONES_LOCAL : MDV_RECONEXIONES_NUBE;
      if(i > tope){
        const fin = new Error('«' + m.name + '» no ha respondido tras ' + tope + ' reconexiones automáticas. Lo recibido se conserva: escribe «continúa» para retomarlo o elige otro modelo.');
        fin.mdvFinal = true; fin.partial = e && e.partial; fin.idle = !!(e && e.idle);
        throw fin;
      }
    }
  }
}
const MDV_RECONEXIONES_NUBE = 4, MDV_RECONEXIONES_LOCAL = 10;
function mdvEsperarRed(signal){
  return new Promise((resolve, reject) => {
    if(typeof navigator === 'undefined' || navigator.onLine !== false) return resolve();
    const listo = () => { limpiar(); resolve(); };
    const abort = () => { limpiar(); reject(new DOMException('Detenido', 'AbortError')); };
    const limpiar = () => { window.removeEventListener('online', listo); signal?.removeEventListener('abort', abort); };
    window.addEventListener('online', listo, {once:true});
    if(signal?.aborted) abort(); else signal?.addEventListener('abort', abort, {once:true});
  });
}
function reconexionTotal(e){
  if(!e || e.mdvFinal) return false;
  if(e.status) return e.status === 429 || e.status >= 500;
  if(e.idle || e.retrySeconds) return true;
  return /Failed to fetch|NetworkError|Load failed|tardó más|no respondió|dejó de responder|Respuesta vacía|Sin respuesta/i.test(e.message || '');
}
function renderLocalNetInputs(){
  const f = document.getElementById('lnFirst'); if(!f) return;
  f.value = Math.round(localNet.firstMs/1000);
  document.getElementById('lnIdle').value = Math.round(localNet.idleMs/1000);
  document.getElementById('lnPause').value = Math.round(localNet.pauseMs/1000);
  const rr=document.getElementById('lnRetries'); if(rr) rr.value = localNet.retries;
}
function setLocalNet(k, v, mul){
  const n = Math.round(Number(v));
  if(!n || n < 0) return;
  localNet[k] = k === 'retries' ? n : n * (mul || 1);
  saveLocalNet(); renderLocalNetInputs();
  toast('Red local guardada: ' + k + ' = ' + (mul === 1000 ? Math.round(localNet[k]/1000) + ' s' : localNet[k]));
}
let aiConsoleBuf = null;
const termState = { filter:'all', format:'auto', wrap:true, scroll:true, time:false };
let termEntries = [];
// El historial completo se conserva; la vista se virtualiza bajo presión de memoria.
function termLevel(cls){ return cls==='err'?'error':cls==='warn'?'warn':cls==='ok'?'info':cls==='dim'?'debug':cls==='cmd'?'input':'log'; }
function termKindOf(data){
  if(Array.isArray(data) && data.length && data.every(x=>x && typeof x==='object' && !Array.isArray(x))) return 'table';
  if(data && typeof data==='object') return 'json';
  return 'text';
}
function escTerm(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function jsonHighlight(obj){
  const raw = escTerm(JSON.stringify(obj, null, 2));
  return raw.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, m=>{
    let cls='n';
    if(/^"/.test(m)) cls = /:$/.test(m) ? 'k' : 's';
    else if(/^(true|false|null)$/.test(m)) cls='b';
    return '<span class="'+cls+'">'+m+'</span>';
  });
}
function termBody(e){
  const fmt = termState.format==='auto' ? e.kind : termState.format;
  if(fmt==='table' && e.kind==='table'){
    const rows=e.data; const cols=[...new Set(rows.flatMap(r=>Object.keys(r)))];
    return '<table class="term-table"><thead><tr>'+cols.map(c=>'<th>'+escTerm(c)+'</th>').join('')+'</tr></thead><tbody>'
      + rows.map(r=>'<tr>'+cols.map(c=>'<td>'+escTerm(r[c]!==null && typeof r[c]==='object'?JSON.stringify(r[c]):r[c])+'</td>').join('')+'</tr>').join('')
      + '</tbody></table>';
  }
  if(fmt==='json' && e.data!==undefined) return '<pre class="term-json">'+jsonHighlight(e.data)+'</pre>';
  if(fmt==='text' && e.data!==undefined) return escTerm(JSON.stringify(e.data));
  return escTerm(e.text);
}
function termNode(e){
  const el=document.createElement('div');
  el.className='term-line lvl-'+e.level+(e.cls?' '+e.cls:'');
  const gut = termState.time ? '<span class="term-gutter">'+new Date(e.t).toLocaleTimeString('es-ES',{hour12:false})+'</span>' : '';
  el.innerHTML = gut + termBody(e);
  return el;
}
function termVisible(e){
  if(termState.filter==='error') return e.level==='error';
  if(termState.filter==='warn') return e.level==='warn'||e.level==='error';
  if(termState.filter==='log') return e.level==='log'||e.level==='info'||e.level==='input';
  return true;
}
function termCount(){ const c=$('#termCount'); if(c) c.textContent=termEntries.length+' líneas'; }
function mdvTermVisibleEntries(){
  const visibles=termEntries.filter(termVisible),p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;
  if(!p?.cachePressure)return {items:visibles,hidden:0};
  const rows=Math.max(80,Math.ceil((termOutput?.clientHeight||480)/18)*12),start=Math.max(0,visibles.length-rows);
  return {items:visibles.slice(start),hidden:start};
}
function renderTerm(){
  termOutput.innerHTML='';
  termOutput.style.whiteSpace = termState.wrap ? 'pre-wrap' : 'pre';
  const {items,hidden}=mdvTermVisibleEntries(),frag=document.createDocumentFragment();
  if(hidden){const n=document.createElement('div');n.className='term-line dim';n.textContent='Vista aligerada por presión de memoria · '+hidden+' línea(s) anteriores conservadas y disponibles al copiar/exportar.';frag.appendChild(n);}
  for(const e of items) frag.appendChild(termNode(e));
  termOutput.appendChild(frag);termCount();if(termState.scroll)termOutput.scrollTop=termOutput.scrollHeight;
}
function termPush(e){
  termEntries.push(e);
  const p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;
  if(p?.cachePressure)renderTerm();
  else if(termVisible(e)){termOutput.appendChild(termNode(e));if(termState.scroll)termOutput.scrollTop=termOutput.scrollHeight;}
  termCount();
}
function print(text, cls){
  const s=String(text);
  termPush({t:Date.now(), level:termLevel(cls), cls:cls||'', kind:'text', text:s});
  if(aiConsoleBuf) aiConsoleBuf.push(s);
}
function printRich(data, cls){
  const kind=termKindOf(data);
  const s = typeof data==='string' ? data : JSON.stringify(data);
  termPush({t:Date.now(), level:termLevel(cls), cls:cls||'', kind, data, text:s});
  if(aiConsoleBuf) aiConsoleBuf.push(s);
}
function clearTerm(){ termEntries=[]; termOutput.innerHTML=''; termCount(); }
function copyTerm(){
  const lines = termEntries.filter(termVisible).map(e=> (e.data!==undefined && termState.format!=='text') ? JSON.stringify(e.data) : e.text).join('\n');
  if(!lines.trim()){ toast('No hay salida que copiar'); return; }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(lines).then(()=>toast('Salida copiada')).catch(()=>toast('No se pudo copiar'));
  }else{ toast('Este navegador no permite copiar'); }
}
function setTermFilter(f){ termState.filter=f; syncTermToolbar(); renderTerm(); }
function setTermFormat(f){ termState.format=f; syncTermToolbar(); renderTerm(); }
function toggleTermOpt(k){ termState[k]=!termState[k]; syncTermToolbar(); renderTerm(); }
function syncTermToolbar(){
  document.querySelectorAll('[data-tfilter]').forEach(b=>b.classList.toggle('on', b.dataset.tfilter===termState.filter));
  document.querySelectorAll('[data-tformat]').forEach(b=>b.classList.toggle('on', b.dataset.tformat===termState.format));
  document.querySelectorAll('[data-topt]').forEach(b=>b.classList.toggle('on', !!termState[b.dataset.topt]));
}
syncTermToolbar();
/* La barra de escribir lleva el mismo fondo que el chat (foto fija a toda la ventana), así la imagen se ve entera detrás. */
(function(){
  const enlazar = () => {
    const chat = document.getElementById('chatScroll');
    const barra = chat && chat.parentElement && chat.parentElement.querySelector('.input-container');
    if(!chat || !barra || barra._mdvFondo) return;
    barra._mdvFondo = true;
    const copiar = () => {
      ['--mdv-fondo-chat','--mdv-arte-chat'].forEach(k => {
        const v = chat.style.getPropertyValue(k);
        if(v) barra.style.setProperty(k, v); else barra.style.removeProperty(k);
      });
      if(chat.hasAttribute('data-fondo-propio')) barra.setAttribute('data-fondo-propio',''); else barra.removeAttribute('data-fondo-propio');
    };
    new MutationObserver(copiar).observe(chat, {attributes:true, attributeFilter:['style','data-fondo-propio']});
    copiar();
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enlazar); else enlazar();
})();
