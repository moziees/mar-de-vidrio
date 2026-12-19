function mdvOrdenPubliForge(raw){
  const texto = raw.trim().replace(/[.!?]+$/, '').trim();
  const sala = texto.match(/^(?:abre|entra en|únete a) (?:la )?sala (?:de )?publiforge ([a-z0-9_-]{1,12})$/i);
  if(sala) return {room: sala[1].toUpperCase()};
  const juego = texto.match(/^(?:crea|haz|genera|exporta) (?:un )?(?:videojuego|juego) (?:2d )?(?:de )?(plataformas|carreras|tenis)(?: 2d)? en publiforge(?: (?:llamado|titulado) (.{1,80}))?$/i);
  if(juego) return {mode: juego[1].toLowerCase(), title: juego[2]?.trim() || ''};
  return null;
}

async function mdvEjecutarPubliForge(orden, signal){
  if(!['http:', 'https:'].includes(location.protocol) || !location.pathname.startsWith('/mar-de-vidrio/')){
    return 'Abre Mar de Vidrio con «ABRIR_FORJAS_PC» para conectar el chat al servidor de PubliForge.';
  }
  if(orden.room){
    const lobby = new URL('/', location.origin);
    lobby.searchParams.set('room', orden.room);
    return '[Entrar en la sala ' + orden.room + '](' + lobby.href + ')';
  }
  const descarga = new URL('/api/mdv/juego-2d', location.origin);
  descarga.searchParams.set('modo', orden.mode);
  descarga.searchParams.set('titulo', orden.title);
  try{
    const respuesta = await fetch(descarga, {method: 'HEAD', signal});
    if(!respuesta.ok || !respuesta.headers.get('content-disposition')) throw Error('Exportación no disponible');
    return 'PubliForge preparó el juego de ' + orden.mode + '. [Descargar juego completo](' +
      descarga.href.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';
  }catch(e){
    return e.name === 'AbortError' ? 'Exportación cancelada.' : 'PubliForge no pudo preparar el juego. Comprueba que su servidor está activo.';
  }
}
