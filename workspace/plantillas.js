
const TPL_LIB_CATS={
  code:'💻 Código', web:'🌐 Web', sis:'🛠️ Sistemas', datos:'📊 Datos',
  doc:'📄 Documentos', texto:'✍️ Escribir', analisis:'🔍 Análisis',
  trabajo:'💼 Trabajo', aprender:'🎓 Aprender', crear:'🎭 Crear',
  imagen:'🖼️ Imagen', vida:'🏠 Vida',
  pixel:'🎨 Pixel y vídeo', audio:'🎧 Audio y música', juego:'🎮 Videojuegos', oraculo:'🔮 Oráculo y relatos', escuela:'🎓 Escuela y OCR', casa:'🏠 Casa y autoempleo',
  mios:'⭐ Mías'
};
const TPL_LIB=[
  {i:'📖',n:'Explicar',d:'Paso a paso',c:'code',p:'Explica paso a paso qué hace este código:\n\n```\n{CODE}\n```'},
  {i:'♻️',n:'Refactorizar',d:'Mejorar legibilidad',c:'code',p:'Refactoriza mejorando legibilidad sin cambiar comportamiento:\n\n```\n{CODE}\n```'},
  {i:'🧪',n:'Tests TDD',d:'Suite unittest',c:'code',p:'Escribe suite COMPLETA de tests unittest:\n\n```\n{CODE}\n```'},
  {i:'⚡',n:'Optimizar',d:'Rendimiento',c:'code',p:'Optimiza para rendimiento:\n\n```\n{CODE}\n```'},
  {i:'🐛',n:'Bugs',d:'Encontrar errores',c:'code',p:'Encuentra TODOS los bugs y edge cases:\n\n```\n{CODE}\n```'},
  {i:'📝',n:'Documentar',d:'Docstrings',c:'code',p:'Añade docstrings, type hints y comentarios:\n\n```\n{CODE}\n```'},
  {i:'🔄',n:'Convertir',d:'A otro lenguaje',c:'code',p:'Convierte a JavaScript moderno:\n\n```\n{CODE}\n```'},
  {i:'🎯',n:'Type hints',d:'PEP 484',c:'code',p:'Añade type hints completos:\n\n```\n{CODE}\n```'},
  {i:'🔒',n:'Seguridad',d:'Auditoría',c:'code',p:'Audita seguridad del código:\n\n```\n{CODE}\n```'},
  {i:'🚀',n:'Ejemplos',d:'Casos de uso',c:'code',p:'Escribe 5 ejemplos prácticos:\n\n```\n{CODE}\n```'},
  {i:'📊',n:'Big-O',d:'Complejidad',c:'code',p:'Analiza complejidad temporal y espacial:\n\n```\n{CODE}\n```'},
  {i:'🧠',n:'Simple',d:'Como a un niño',c:'code',p:'Explícame como si tuviera 5 años:\n\n```\n{CODE}\n```'},

  // ── Documentos ────────────────────────────────────────────────────
  {i:'📑',n:'Revisar contrato',d:'Riesgos y plazos',c:'doc',p:'Revisa este texto como si fueras un abogado revisor. Dame, en este orden:\n1. Plazos y fechas clave (con la cita literal del párrafo donde aparecen).\n2. Importes, formas de pago y penalizaciones.\n3. Cláusulas de riesgo para MI parte: renovación automática, responsabilidad ilimitada, resolución, propiedad intelectual, confidencialidad.\n4. Lo que FALTA y debería estar.\n5. Preguntas concretas que le haría a la otra parte antes de firmar.\n\nSi algo no está en el texto, di «no consta»: NO lo supongas.\n\nTEXTO:\n{TEXTO}'},
  {i:'🧾',n:'Extraer datos',d:'A tabla',c:'doc',p:'Extrae de este texto todos los datos concretos y devuélvelos en una tabla Markdown con las columnas: dato | valor | dónde aparece (cita literal).\n\nReglas: solo lo que esté escrito. Si un campo no aparece, pon «no consta». No redondees ni conviertas unidades.\n\nTEXTO:\n{TEXTO}'},
  {i:'📃',n:'Resumir',d:'Con lo esencial',c:'doc',p:'Resume este texto en:\n- 3 frases con lo esencial.\n- Una lista de los datos concretos (cifras, fechas, nombres, importes).\n- Lo que el texto NO dice y sería necesario saber.\n\nTEXTO:\n{TEXTO}'},
  {i:'⚖️',n:'Comparar versiones',d:'Qué cambia',c:'doc',p:'Compara estas dos versiones y dime:\n1. Qué se ha añadido.\n2. Qué se ha quitado.\n3. Qué se ha modificado y cómo me afecta.\n4. Si algún cambio es desfavorable para mi parte.\n\nCita literalmente cada cambio.\n\nVERSIÓN A:\n{TEXTO}\n\nVERSIÓN B:\n(pega aquí la otra)'},
  {i:'🔎',n:'Encontrar errores',d:'Cifras y fechas',c:'doc',p:'Revisa este texto buscando SOLO errores objetivos: cifras que no cuadran con su propio total, fechas imposibles o contradictorias, nombres escritos de dos formas distintas, referencias cruzadas rotas («véase el punto 5» cuando no hay punto 5), importes en palabras que no coinciden con la cifra.\n\nLista cada hallazgo con la cita literal. Si no encuentras nada, dilo: no inventes problemas.\n\nTEXTO:\n{TEXTO}'},

  // ── Textos ────────────────────────────────────────────────────────
  {i:'✍️',n:'Corregir',d:'Sin reescribir',c:'texto',p:'Corrige este texto: ortografía, gramática y puntuación. NO cambies el estilo ni reescribas las frases; toca lo mínimo necesario.\n\nDevuelve:\n1. El texto corregido.\n2. Una lista de los cambios y por qué.\n\nTEXTO:\n{TEXTO}'},
  {i:'🎚️',n:'Cambiar el tono',d:'Más formal / más claro',c:'texto',p:'Reescribe este texto en un tono profesional y claro, sin adornos ni palabras vacías. Mantén todos los datos exactos. Máximo la misma longitud que el original.\n\nTEXTO:\n{TEXTO}'},
  {i:'🌐',n:'Traducir',d:'ES ⇄ EN, fiel',c:'texto',p:'Traduce este texto. Reglas:\n- Fidelidad antes que elegancia: no añadas ni quites información.\n- Mantén la terminología técnica y los nombres propios sin traducir.\n- Si una frase es ambigua en el original, tradúcela y márcala con [ambiguo: …].\n\nTEXTO:\n{TEXTO}'},
  {i:'✂️',n:'Acortar',d:'A la mitad',c:'texto',p:'Reduce este texto a la mitad de su longitud conservando TODOS los datos concretos (cifras, fechas, nombres). Di al final qué has quitado y por qué.\n\nTEXTO:\n{TEXTO}'},

  // ── Análisis ──────────────────────────────────────────────────────
  {i:'🥇',n:'Pros y contras',d:'Con veredicto',c:'analisis',p:'Analiza esto y dame:\n1. Tres argumentos a favor, del más fuerte al más débil.\n2. Tres en contra, igual.\n3. Qué información me falta para decidir.\n4. Tu recomendación y con qué confianza (alta/media/baja) y por qué.\n\nASUNTO:\n{TEXTO}'},
  {i:'🌧️',n:'Abogado del diablo',d:'Rómpeme el plan',c:'analisis',p:'Te voy a contar un plan y quiero que lo ataques. No me des la razón ni suavices: dime exactamente dónde falla, qué estoy dando por supuesto sin comprobarlo, y cuál es la forma más probable de que esto salga mal.\n\nPLAN:\n{TEXTO}'},
  {i:'🧮',n:'Causa raíz',d:'5 porqués',c:'analisis',p:'Aplica la técnica de los 5 porqués a este problema. Empieza por el síntoma y ve preguntando por qué hasta llegar a una causa que se pueda cambiar con una acción concreta. Termina con: causa raíz, acción correctiva y cómo sabré que ha funcionado.\n\nPROBLEMA:\n{TEXTO}'},

  // ── Trabajo ───────────────────────────────────────────────────────
  {i:'📧',n:'Correo a un cliente',d:'Corto y claro',c:'trabajo',p:'Escribe un correo profesional y corto (máximo 150 palabras) a partir de estas notas. Asunto concreto, sin «Espero que se encuentre bien», sin relleno. Termina con una petición clara y con fecha si la hay.\n\nNOTAS:\n{TEXTO}'},
  {i:'🙋',n:'Pedir ayuda al jefe',d:'Sin sonar a queja',c:'trabajo',p:'Redacta un mensaje a mi responsable para pedir ayuda con esto. Tono: directo, profesional, sin queja y sin dramatismo. Estructura: qué necesito, por qué (con datos), qué he probado ya, y qué propongo. Máximo 120 palabras.\n\nSITUACIÓN:\n{TEXTO}'},
  {i:'📆',n:'Estado del proyecto',d:'Informe semanal',c:'trabajo',p:'Convierte estas notas en un informe de estado con estas secciones: Hecho esta semana / En curso / Bloqueado (y quién lo desbloquea) / Plan próxima semana / Riesgos. Frases cortas, con cifras donde las haya. Fecha del informe: {HOY}.\n\nNOTAS:\n{TEXTO}'},
  {i:'🗣️',n:'Preparar una reunión',d:'Orden del día',c:'trabajo',p:'Prepara esta reunión: orden del día con tiempos, qué decisión hay que salir tomando de cada punto, quién debe estar y por qué, y qué información hay que llevar preparada. Señala los puntos que se pueden resolver por correo y no merecen reunión.\n\nREUNIÓN:\n{TEXTO}'},
  {i:'💼',n:'Responder a una queja',d:'Firme y educado',c:'trabajo',p:'Redacta una respuesta a esta queja de un cliente. Reconoce lo que haya ido mal sin admitir responsabilidades que no estén probadas, explica qué se va a hacer, y da un plazo concreto. Tono firme y educado, nada de excusas. Máximo 180 palabras.\n\nQUEJA:\n{TEXTO}'},

  // ── Aprender ──────────────────────────────────────────────────────
  {i:'🎓',n:'Explícamelo',d:'De cero, con ejemplo',c:'aprender',p:'Explícame este concepto asumiendo que no sé nada del tema:\n1. La idea en dos frases.\n2. Una analogía de la vida real.\n3. Un ejemplo mínimo paso a paso.\n4. Los dos errores típicos de principiante.\n5. Qué aprender justo después.\n\nCONCEPTO:\n{TEXTO}'},
  {i:'❓',n:'Hazme preguntas',d:'Para ver si lo sé',c:'aprender',p:'Sobre este tema, hazme 5 preguntas de dificultad creciente. NO me des las respuestas todavía: espera a que conteste y entonces corrígeme diciéndome qué está mal y por qué.\n\nTEMA:\n{TEXTO}'},
  {i:'🃏',n:'Fichas de repaso',d:'Pregunta / respuesta',c:'aprender',p:'Convierte este texto en fichas de repaso: 10 pares pregunta/respuesta cortas y autocontenidas, en formato Markdown, listas para pasarlas a Anki. Que cada pregunta tenga UNA sola respuesta clara.\n\nTEXTO:\n{TEXTO}'},

  // ── Datos ─────────────────────────────────────────────────────────
  {i:'📊',n:'Datos a tabla',d:'Markdown',c:'datos',p:'Convierte estos datos en una tabla Markdown. Elige tú las columnas que tengan sentido y dime por qué has elegido esas. Si hay datos que no encajan en la tabla, lístalos aparte en vez de descartarlos.\n\nDATOS:\n{TEXTO}'},
  {i:'🧮',n:'Comprobar cuentas',d:'Rehaz los cálculos',c:'datos',p:'Rehaz por tu cuenta todos los cálculos de este texto: sumas, porcentajes, medias, totales y conversiones de unidades. Compara con lo que dice el texto y lista cada discrepancia con tu cálculo y el suyo. Si todo cuadra, dilo explícitamente.\n\nTEXTO:\n{TEXTO}'},
  // ══ AÑADIDAS AHORA · para TODO uso, no solo documentos ══════════

  // ── Código (más) ────────────────────────────────────────────────
  {i:'🐞',n:'Arreglar este error',d:'Pega error y código',c:'code',p:'Tengo este error. Dame:\n1. La causa exacta (no genérica: qué línea y por qué).\n2. El código corregido completo, listo para pegar.\n3. Qué he hecho mal, en una frase, para no repetirlo.\n4. Un test mínimo que habría detectado el fallo.\n\nERROR:\n{TEXTO}\n\nCÓDIGO:\n{CODE}'},
  {i:'🧵',n:'Leer un traceback',d:'De abajo arriba',c:'code',p:'Explícame este traceback de abajo arriba: dónde se ha producido realmente el error, por dónde ha ido subiendo, y qué tengo que mirar primero. Si el mensaje es engañoso, dímelo.\n\n{TEXTO}'},
  {i:'🔤',n:'Regex',d:'Con casos de prueba',c:'code',p:'Necesito una expresión regular para esto. Dame:\n1. La regex.\n2. Qué hace cada parte.\n3. 5 cadenas que SÍ debe casar y 5 que NO.\n4. Los casos límite donde falla.\n\n{TEXTO}'},
  {i:'🗃️',n:'Consulta SQL',d:'Con explicación',c:'datos',p:'Escribe la consulta SQL para esto (dame también las tablas y columnas que supones, para poder corregirte). Explica el plan en lenguaje llano y señala dónde haría falta un índice.\n\n{TEXTO}'},
  {i:'🐚',n:'Comando de terminal',d:'Qué hace y cómo deshacerlo',c:'code',p:'Dame el comando de terminal para esto y explícame:\n1. Qué hace exactamente, parte por parte.\n2. Qué puede romper (archivos, permisos, red).\n3. Cómo se deshace si sale mal.\n4. La versión segura primero (sin -f, con copia previa).\n\n{TEXTO}'},
  {i:'🔌',n:'Diseñar una API',d:'Rutas y ejemplos',c:'code',p:'Diseña una API REST para esto: rutas con verbo y camino, parámetros, códigos de estado que devuelve cada una, formato de error común y paginación. Termina con un ejemplo real de petición y respuesta en JSON.\n\n{TEXTO}'},
  {i:'🧱',n:'Función concreta',d:'Firma y casos límite',c:'code',p:'Escribe esta función. Reglas: firma clara con tipos, docstring, manejo de casos límite (vacío, None, duplicados, límites), y 5 pruebas al final que se puedan ejecutar. Nada de pseudocódigo.\n\n{TEXTO}'},
  {i:'🔁',n:'A pseudocódigo',d:'Para entender la lógica',c:'code',p:'Convierte este código a pseudocódigo numerado, línea a línea, sin nombres de funciones del lenguaje. Quiero ver la lógica desnuda para explicársela a alguien.\n\n```{CODE}```'},
  {i:'👀',n:'Revisión de código',d:'Como un senior',c:'code',p:'Haz una revisión de este código como un senior exigente pero constructivo. Ordena los hallazgos por gravedad (bloqueante / importante / menor / estilo). Para cada uno: qué, dónde, por qué importa y cómo se arregla. Si algo está bien, dilo también.\n\n```{CODE}```'},
  {i:'🧩',n:'Patrón de diseño',d:'Cuál y por qué',c:'code',p:'¿Qué patrón de diseño encaja aquí? Dame: el patrón, por qué encaja y por qué los alternativos no, un ejemplo mínimo en código, y qué gana y qué pierde mi código al aplicarlo.\n\n{TEXTO}'},
  {i:'🌱',n:'Lo mínimo que funcione',d:'MVP sin adornos',c:'code',p:'Escribe la versión MÍNIMA que funcione de esto: un solo archivo, sin dependencias externas si es posible, sin configuración, sin clases innecesarias. Al final lista qué he sacrificado y en qué orden lo añadiría después.\n\n{TEXTO}'},
  {i:'🧯',n:'Menos memoria',d:'Sin cambiar el resultado',c:'code',p:'Este código se come la memoria. Dime dónde está el pico, por qué, y dame la versión que haga lo mismo gastando menos (generadores, troceado, liberar referencias). Incluye cómo medir la mejora.\n\n```{CODE}```'},

  // ── Web ─────────────────────────────────────────────────────────
  {i:'🌐',n:'Página en un archivo',d:'HTML+CSS+JS',c:'web',p:'Escribe una página web COMPLETA en un solo archivo HTML (CSS y JS dentro, sin CDN). Debe abrirse con doble clic y funcionar. Requisitos: diseño limpio, responsive, texto real (no lorem ipsum) y comentarios en el código.\n\nQUÉ TIENE QUE HACER:\n{TEXTO}'},
  {i:'📱',n:'Hacerlo responsive',d:'Móvil primero',c:'web',p:'Este HTML/CSS se rompe en móvil. Dame los cambios concretos (solo lo que hay que tocar, con el selector y el valor): breakpoints, tipografía fluida, imágenes, tablas y menús. Explica cada cambio en una línea.\n\n```{CODE}```'},
  {i:'♿',n:'Accesibilidad',d:'WCAG AA',c:'web',p:'Audita la accesibilidad de esto contra WCAG 2.1 AA. Lista cada fallo con: qué falla, a quién perjudica, cómo se arregla (código) y qué herramienta lo detecta. Ordena por impacto real, no por la norma.\n\n```{CODE}```'},
  {i:'🎨',n:'Estilo de un elemento',d:'CSS listo para pegar',c:'web',p:'Dame el CSS para este elemento: propiedades con su porqué, variables para colores y espaciados, estado hover/focus/activo, y versión para móvil. Sin frameworks.\n\n{TEXTO}'},
  {i:'⚡',n:'Web más rápida',d:'Qué quito y qué aplazo',c:'web',p:'Esta página va lenta. Dame un plan de rendimiento en orden de impacto/effort: qué quitar, qué aplazar (lazy), qué comprimir, qué precargar. Para cada punto, cómo mido si ha mejorado.\n\n{TEXTO}'},
  {i:'🧪',n:'Probar en el navegador',d:'Snippet para la consola',c:'web',p:'Dame un fragmento de JavaScript para pegar en la consola del navegador que compruebe esto y me imprima un informe claro de qué pasa y qué no. Que no modifique la página: solo leer y contar.\n\n{TEXTO}'},
  {i:'📧',n:'Correo HTML',d:'Que se vea en Gmail',c:'web',p:'Escribe una plantilla de correo HTML que se vea bien en Gmail, Outlook y Apple Mail: tablas para la maquetación, estilos en línea, ancho máximo 600 px, versión texto plano al final y sin JavaScript. Asunto y preencabezado incluidos.\n\nCONTENIDO:\n{TEXTO}'},
  {i:'🚀',n:'Landing que venda',d:'Estructura y textos',c:'web',p:'Escribe la estructura y los textos completos de una landing para esto: titular (3 opciones), subtítulo, prueba social, beneficios en 3 bloques, objeciones resueltas, llamada a la acción y pie. Textos reales, no plantillas vacías.\n\nPRODUCTO O SERVICIO:\n{TEXTO}'},

  // ── Sistemas / DevOps ───────────────────────────────────────────
  {i:'🐚',n:'Script bash',d:'Seguro y comentado',c:'sis',p:'Escribe un script bash para esto con set -euo pipefail, variables entrecomilladas, mensajes de progreso, comprobación de requisitos al inicio, limpieza con trap y comentarios. Al final: cómo se prueba en seco sin tocar nada.\n\n{TEXTO}'},
  {i:'🐳',n:'Dockerfile',d:'Imagen pequeña',c:'sis',p:'Escribe el Dockerfile para este proyecto: imagen base justificada, capas en orden de cambio frecuente, usuario sin root, multi-etapa si reduce tamaño, y healthcheck. Al final, el tamaño aproximado y cómo comprobarlo.\n\n{TEXTO}'},
  {i:'⏰',n:'Tarea programada',d:'cron / systemd timer',c:'sis',p:'Quiero que esto se ejecute solo. Dame la entrada de cron exacta (explicando cada campo), el script que llama, cómo registro la salida, qué pasa si se solapan dos ejecuciones y cómo lo desactivo.\n\n{TEXTO}'},
  {i:'🔄',n:'CI con GitHub Actions',d:'yaml listo',c:'sis',p:'Escribe el workflow de GitHub Actions para este proyecto: disparadores, instalación con caché, pruebas, y qué artefacto sube. Comenta cada bloque y dime cuánto tardará y qué puede fallar en la primera ejecución.\n\n{TEXTO}'},
  {i:'🗄️',n:'Copia de seguridad',d:'Con verificación',c:'sis',p:'Diseña una copia de seguridad de esto: qué se copia, cada cuánto, cifrado, a cuántos sitios, rotación y —lo más importante— cómo se comprueba que la copia sirve de algo. Dame los comandos y el script de restauración.\n\n{TEXTO}'},
  {i:'🔐',n:'Endurecer un servidor',d:'Checklist por riesgo',c:'sis',p:'Dame un checklist de endurecimiento para este servidor, ordenado por riesgo real: SSH, firewall, actualizaciones, servicios expuestos, logs y copias. Para cada punto el comando concreto y cómo verifico que ha quedado bien.\n\n{TEXTO}'},
  {i:'📜',n:'Analizar un log',d:'Qué ha pasado',c:'sis',p:'Analiza este registro y dime: qué ha fallado, a qué hora empezó, qué lo provocó (con las líneas exactas citadas), si hay síntomas previos que lo anunciaban y qué miro ahora para confirmarlo.\n\nLOG:\n{TEXTO}'},
  {i:'🌿',n:'Git: cómo hago esto',d:'Y cómo lo deshago',c:'sis',p:'Quiero hacer esto con Git. Dame los comandos en orden, qué hace cada uno, qué estado queda, y —sobre todo— cómo deshacerlo si me equivoco. Si hay dos formas, dime cuál es más segura y por qué.\n\n{TEXTO}'},

  // ── Datos (más) ─────────────────────────────────────────────────
  {i:'🧹',n:'Limpiar estos datos',d:'Y dame el código',c:'datos',p:'Estos datos vienen sucios. Dime: qué está mal (tipos mezclados, fechas en varios formatos, duplicados, vacíos), cómo lo arreglarías y POR QUÉ eliges eso, y dame el código Python para hacerlo. Que el código se pueda ejecutar con el botón ▶.\n\nDATOS:\n{TEXTO}'},
  {i:'🐼',n:'Receta de pandas',d:'Código ejecutable',c:'datos',p:'Dame el código pandas para esto, en un solo bloque python ejecutable, con datos de ejemplo creados en el propio código para poder probarlo con ▶ sin tener mis archivos. Explica cada paso en una línea.\n\n{TEXTO}'},
  {i:'📈',n:'Qué gráfico uso',d:'Y el código',c:'datos',p:'Tengo estos datos y quiero mostrar esto. Dime qué gráfico es el correcto y por qué, cuál NO usaría y por qué engaña, y dame el código para generarlo.\n\n{TEXTO}'},
  {i:'🔢',n:'Estadística sin mentir',d:'Qué dicen los números',c:'datos',p:'Calcula sobre estos datos: n, media, mediana, desviación, mínimo, máximo y cuartiles. Después interpreta: ¿la media representa o está sesgada por valores extremos? ¿Qué comparación sería engañosa? Haz los cálculos en un bloque python que yo pueda ejecutar con ▶ para verificarlos, no de cabeza.\n\nDATOS:\n{TEXTO}'},
  {i:'🔎',n:'SQL sobre mis datos',d:'Consultas listas',c:'datos',p:'A partir de esta estructura de datos, dame: el CREATE TABLE, 5 consultas útiles ordenadas de simple a compleja, y qué índice añadiría. Que se pueda probar en sqlite con ▶.\n\n{TEXTO}'},

  // ── Documentos (más) ────────────────────────────────────────────
  {i:'📝',n:'Informe desde notas',d:'Estructura formal',c:'doc',p:'Convierte estas notas en un informe con: título, fecha ({HOY}), resumen de 5 líneas al principio, contexto, hallazgos con datos, conclusiones y recomendaciones numeradas con responsable y plazo. Tono neutro y profesional.\n\nNOTAS:\n{TEXTO}'},
  {i:'📋',n:'Acta de reunión',d:'Con acuerdos y plazos',c:'doc',p:'Redacta el acta de esta reunión: asistentes, puntos tratados, ACUERDOS (con responsable y fecha de cada uno), temas aplazados y próxima convocatoria. Solo lo que se dijo: si algo no consta, no lo inventes.\n\nNOTAS:\n{TEXTO}'},
  {i:'🧮',n:'Presupuesto',d:'Partidas y total',c:'doc',p:'Elabora un presupuesto para esto con tabla de partidas (concepto, cantidad, precio unitario, importe), subtotal, impuestos y total. Suma tú los importes y comprueba que cuadran; deja visible el cálculo. Marca qué partidas son estimadas.\n\n{TEXTO}'},
  {i:'✉️',n:'Carta formal',d:'Administración o banco',c:'doc',p:'Redacta una carta formal dirigida a {TEXTO}. Estructura: mis datos, fecha ({HOY}), asunto, cuerpo en párrafos cortos, petición explícita al final y despedida. Tono respetuoso y firme, sin rodeos ni fórmulas vacías. Deja huecos [ENTRE CORCHETES] donde falten datos míos.'},
  {i:'🎯',n:'CV a medida',d:'De una oferta',c:'doc',p:'Adapta mi CV a esta oferta. Dime: qué palabras clave de la oferta debo incluir y dónde, qué experiencias reordenar o ampliar, qué quitar por irrelevante, y reescribe el perfil profesional en 3 líneas. No inventes experiencia que no tenga.\n\nOFERTA:\n{TEXTO}'},
  {i:'🤝',n:'Propuesta comercial',d:'Con precio y plazos',c:'doc',p:'Escribe una propuesta comercial para esto: problema que resuelvo, qué propongo exactamente, qué NO incluye (para evitar malentendidos), plazos por fases, precio y forma de pago, y qué necesito del cliente para empezar. Una página como máximo.\n\n{TEXTO}'},
  {i:'🗂️',n:'Procedimiento paso a paso',d:'Que lo siga otro',c:'doc',p:'Convierte esto en un procedimiento que pueda seguir alguien que no sabe del tema: requisitos previos, pasos numerados con qué hacer y qué se debe ver tras cada paso, puntos donde la gente se equivoca, y qué hacer si falla.\n\n{TEXTO}'},

  // ── Escribir (más) ──────────────────────────────────────────────
  {i:'🖋️',n:'Escribir desde cero',d:'Dime qué necesitas',c:'texto',p:'Quiero un texto sobre esto. Antes de escribirlo, hazme las 3 preguntas imprescindibles que necesites (audiencia, objetivo, extensión). Si te contesto, escríbelo. Si no, escribe la versión más razonable y dime qué has supuesto.\n\n{TEXTO}'},
  {i:'📰',n:'Diez titulares',d:'Distintos ángulos',c:'texto',p:'Dame 10 titulares sobre esto, cada uno con un ángulo distinto (dato, pregunta, beneficio, urgencia, contraste). Máximo 8 palabras cada uno. Señala cuál usarías y por qué.\n\n{TEXTO}'},
  {i:'📄',n:'Resumen ejecutivo',d:'Para quien no lee',c:'texto',p:'Resume esto en UNA página para alguien con poco tiempo y poder de decisión: situación en 3 líneas, el problema, qué propongo, qué cuesta, qué pasa si no se hace nada, y la decisión que hay que tomar. Sin relleno.\n\n{TEXTO}'},
  {i:'🎤',n:'Guion para hablar',d:'Con tiempos',c:'texto',p:'Convierte esto en un guion para hablar en público: apertura que enganche en 15 segundos, 3 ideas con un ejemplo cada una, cierre con una petición. Marca los tiempos y dónde hacer pausa. Lenguaje oral, no escrito: frases cortas.\n\n{TEXTO}'},
  {i:'🎚️',n:'Más largo o más corto',d:'Sin perder datos',c:'texto',p:'Reescribe este texto {TEXTO}\n\nReglas: no pierdas ningún dato concreto, no añadas información nueva, y al final dime qué has añadido o quitado y por qué.'},
  {i:'📣',n:'Nota de prensa',d:'Formato estándar',c:'texto',p:'Redacta una nota de prensa con formato estándar: titular, subtítulo, ciudad y fecha ({HOY}), entradilla con las 5W, dos párrafos de contexto, una cita textual entrecomillada y datos de contacto con huecos [ENTRE CORCHETES].\n\nHECHO:\n{TEXTO}'},
  {i:'👥',n:'Adaptar al público',d:'Mismo contenido',c:'texto',p:'Reescribe este texto para este público, manteniendo exactamente la misma información: sin tecnicismos que no entienda, con los ejemplos que le sean cercanos, y con el nivel de detalle que necesita. Di qué has cambiado.\n\nPÚBLICO: (indícalo aquí)\nTEXTO:\n{TEXTO}'},

  // ── Análisis (más) ──────────────────────────────────────────────
  {i:'🧭',n:'Elegir entre opciones',d:'Matriz con pesos',c:'analisis',p:'Tengo que elegir entre estas opciones. Construye una matriz: criterios con su peso justificado, puntuación de cada opción, total, y sensibilidad (¿cambia el ganador si cambio un peso?). Termina con tu recomendación y qué dato la haría cambiar.\n\n{TEXTO}'},
  {i:'⚠️',n:'Mapa de riesgos',d:'Probabilidad e impacto',c:'analisis',p:'Haz un mapa de riesgos de esto: tabla con riesgo, probabilidad (alta/media/baja), impacto, señal de alarma temprana y medida preventiva. Ordena por gravedad. Termina con los 3 que atendería esta semana.\n\n{TEXTO}'},
  {i:'📊',n:'DAFO',d:'Con acciones',c:'analisis',p:'Haz un DAFO de esto. Pero no te quedes en la lista: cruza cada debilidad con una oportunidad y propón una acción concreta para ese par. Al final, las 3 acciones prioritarias.\n\n{TEXTO}'},
  {i:'💶',n:'Estimar coste y tiempo',d:'Con supuestos visibles',c:'analisis',p:'Estima el coste y el tiempo de esto. Escribe TODOS los supuestos que uses (son lo más importante): qué incluyo, qué dejo fuera, qué precios doy por hechos. Da un rango optimista-realista-pesimista y di qué es lo que más puede desviar la estimación.\n\n{TEXTO}'},
  {i:'🕵️',n:'Comprobar si es verdad',d:'Qué mirar y dónde',c:'analisis',p:'No puedo navegar por internet, así que NO verifiques nada tú solo: dime cómo lo verifico yo. Para esta afirmación, lista: qué fuentes primarias buscar, qué datos concretos pedir, qué preguntas hacer, y qué señales indican que es falsa o exagerada.\n\nAFIRMACIÓN:\n{TEXTO}'},

  // ── Trabajo (más) ───────────────────────────────────────────────
  {i:'💰',n:'Negociar el sueldo',d:'Con datos y guion',c:'trabajo',p:'Ayúdame a negociar esto. Dame: los argumentos ordenados del más fuerte al más débil (basados en lo que he hecho, no en lo que necesito), la cifra y el rango que pediría y por qué, las 3 objeciones que me pondrán y mi respuesta a cada una, y el guion de la conversación en 8 frases.\n\nMI SITUACIÓN:\n{TEXTO}'},
  {i:'🎙️',n:'Preparar entrevista',d:'Preguntas y respuestas',c:'trabajo',p:'Prepárame para esta entrevista: las 8 preguntas más probables, qué busca quien pregunta en cada una, y cómo estructurar mi respuesta con datos de mi experiencia. Incluye 3 preguntas inteligentes que haría yo al final y qué evito decir.\n\nPUESTO Y CONTEXTO:\n{TEXTO}'},
  {i:'📣',n:'Presentar mi trabajo',d:'Demo en 5 minutos',c:'trabajo',p:'Prepara una presentación de 5 minutos sobre esto: qué problema resuelve (30 s), demostración en vivo (2 min), qué he medido y qué ha mejorado (1 min), siguiente paso que pido (30 s). Escribe el guion literal de lo que digo.\n\n{TEXTO}'},
  {i:'🗓️',n:'Planificar la semana',d:'Por bloques reales',c:'trabajo',p:'Organiza esta semana: agrupa las tareas por contexto, pon las que requieren cabeza en las primeras horas, deja hueco para imprevistos (un 20 %) y marca qué NO haré y por qué. Formato: día por día, con bloques de tiempo.\n\nTAREAS:\n{TEXTO}'},
  {i:'🎯',n:'Objetivos medibles',d:'OKR trimestral',c:'trabajo',p:'Convierte esto en objetivos del trimestre: 2 o 3 objetivos cualitativos y, para cada uno, 3 resultados medibles con cifra y fecha. Que sea algo que yo pueda influir, no suerte. Señala qué resultado es el que de verdad importa.\n\n{TEXTO}'},
  {i:'🙏',n:'Pedir feedback',d:'Que sirva de algo',c:'trabajo',p:'Redacta un mensaje para pedir feedback sobre esto a una persona ocupada. Que sea fácil de responder: 3 preguntas concretas y cerradas, no un «¿qué te parece?». Máximo 100 palabras.\n\n{TEXTO}'},

  // ── Aprender (más) ──────────────────────────────────────────────
  {i:'🗺️',n:'Ruta de aprendizaje',d:'Semana a semana',c:'aprender',p:'Quiero aprender esto partiendo de lo que ya sé. Dame una ruta por semanas: qué estudiar en cada una, con qué recurso, qué ejercicio práctico hacer y cómo sé que puedo pasar a la siguiente. Marca lo que NO hace falta aprender ahora.\n\nTEMA Y MI NIVEL:\n{TEXTO}'},
  {i:'📚',n:'Resumir este texto largo',d:'Con lo discutible',c:'aprender',p:'Resume este texto: tesis principal, los 5 argumentos que la sostienen (con su ejemplo), qué datos aporta y de dónde salen, y —lo más valioso— qué afirmaciones son discutibles o no están probadas.\n\n{TEXTO}'},
  {i:'🧠',n:'Técnica Feynman',d:'Explícamelo simple',c:'aprender',p:'Explícame esto con la técnica Feynman: como si tuviera 12 años, sin jerga, con una analogía cotidiana y un ejemplo numérico. Después dime qué partes son una simplificación que me morderá más adelante.\n\n{TEXTO}'},
  {i:'🏋️',n:'Ejercicios progresivos',d:'Del 1 al 10',c:'aprender',p:'Dame 10 ejercicios sobre esto, del más fácil al más difícil, cada uno con su solución oculta al final (no justo debajo). Que cada ejercicio añada UNA dificultad nueva. Empieza por algo que pueda resolver en 2 minutos.\n\n{TEXTO}'},
  {i:'📝',n:'Preparar un examen',d:'Simulacro',c:'aprender',p:'Hazme un simulacro de examen sobre esto: 10 preguntas mezclando tipo test, respuesta corta y un caso práctico, con la puntuación de cada una y tiempo total. No me des las soluciones hasta que yo te diga «corrige».\n\n{TEXTO}'},

  // ── Crear ───────────────────────────────────────────────────────
  {i:'📖',n:'Relato corto',d:'Con conflicto real',c:'crear',p:'Escribe un relato corto sobre esto. Reglas: un protagonista que quiere algo concreto, un obstáculo, una decisión y un cambio al final. Muestra en vez de explicar, diálogos que suenen a gente real, nada de moraleja explícita. Entre 600 y 900 palabras.\n\n{TEXTO}'},
  {i:'🎬',n:'Guion de vídeo',d:'Con planos y tiempos',c:'crear',p:'Escribe el guion de un vídeo sobre esto: tabla con tiempo | imagen | texto en pantalla | voz en off. Gancho en los 3 primeros segundos, un solo mensaje principal, llamada a la acción al final. Duración total: la que le indiques aquí.\n\n{TEXTO}'},
  {i:'🎵',n:'Letra de canción',d:'Con estructura',c:'crear',p:'Escribe una letra sobre esto con estructura verso-estribillo-verso-estribillo-puente-estribillo. Métrica constante, rimas que no sean obvias, imágenes concretas en vez de sentimientos abstractos. Indica el tempo y el estilo.\n\n{TEXTO}'},
  {i:'🏷️',n:'Nombres',d:'20 opciones con criterio',c:'crear',p:'Dame 20 nombres para esto en 4 grupos: descriptivos, evocadores, inventados y cortos. Para cada uno, una línea de por qué funciona. Al final, los 3 que elegirías y qué dominio o disponibilidad comprobaría antes de decidirme.\n\n{TEXTO}'},
  {i:'📢',n:'Eslogan',d:'Corto y memorable',c:'crear',p:'Escribe 10 eslóganes para esto: máximo 5 palabras, que se puedan decir en voz alta sin tropezar, sin clichés («tu mejor aliado», «líderes en»). Explica en una línea la idea de cada uno.\n\n{TEXTO}'},
  {i:'🌍',n:'Mundo o personaje',d:'Con contradicciones',c:'crear',p:'Desarrolla esto: reglas del mundo o biografía del personaje, qué quiere y qué se lo impide, una contradicción interna que lo haga interesante, tres detalles sensoriales concretos y una escena corta donde se vea todo eso en acción.\n\n{TEXTO}'},
  {i:'💡',n:'Lluvia de ideas',d:'20, sin filtro',c:'crear',p:'Dame 20 ideas sobre esto. Reglas: las 10 primeras razonables, las 5 siguientes arriesgadas, las 5 últimas deliberadamente absurdas (a veces sale algo útil de ahí). Nada de explicaciones hasta el final, donde marcarás las 3 que desarrollarías.\n\n{TEXTO}'},
  {i:'🎭',n:'Diálogo creíble',d:'Dos personas reales',c:'crear',p:'Escribe un diálogo entre estos dos personajes sobre esto. Cada uno con su forma de hablar (vocabulario, longitud de frase, muletillas), los dos con razón en algo, sin que ninguno sea un cliché, y con lo importante dicho entre líneas.\n\n{TEXTO}'},

  // ── Imagen (prompts listos para /imagen) ────────────────────────
  {i:'📷',n:'Foto realista',d:'Prompt para /imagen',c:'imagen',p:'Escribe UN prompt en inglés, de una sola línea, para generar una foto realista de esto. Incluye: sujeto y acción, encuadre, tipo de luz, objetivo y apertura, entorno y hora del día. Sin comillas ni explicaciones, solo el prompt.\n\n{TEXTO}'},
  {i:'🎨',n:'Ilustración',d:'Prompt para /imagen',c:'imagen',p:'Escribe UN prompt en inglés, de una sola línea, para una ilustración de esto. Indica estilo (plana, acuarela, vectorial, tinta), paleta de colores, composición y fondo. Solo el prompt, sin explicaciones.\n\n{TEXTO}'},
  {i:'🔷',n:'Logo',d:'Prompt para /imagen',c:'imagen',p:'Escribe UN prompt en inglés, de una sola línea, para un logotipo de esto: símbolo simple, una o dos tintas, fondo blanco, vectorial, sin texto, legible a 32 px. Solo el prompt.\n\n{TEXTO}'},
  {i:'🖌️',n:'En un estilo',d:'Prompt para /imagen',c:'imagen',p:'Escribe UN prompt en inglés, de una sola línea, de esto en este estilo artístico: {TEXTO}\n\nReglas: nombra el estilo, la técnica, la paleta y la época. Solo el prompt.'},
  {i:'🚫',n:'Qué evitar',d:'negative prompt',c:'imagen',p:'Dame el negative_prompt para esta imagen: qué defectos quiero evitar (texto, marcas de agua, manos deformes, saturación, grano). Devuélvelo como una sola línea separada por comas, lista para pegar.\n\n{TEXTO}'},
  {i:'🎲',n:'Variaciones',d:'5 versiones distintas',c:'imagen',p:'Dame 5 prompts en inglés, de una línea cada uno, para 5 versiones distintas de esta imagen: cambia el encuadre, la luz o el ambiente, pero mantén el sujeto reconocible. Numéralos.\n\n{TEXTO}'},

  // ── Vida ────────────────────────────────────────────────────────
  {i:'💶',n:'Presupuesto mensual',d:'Con números reales',c:'vida',p:'Organiza mi economía doméstica con estos datos: tabla de ingresos y gastos fijos, cuánto queda, qué porcentaje se va en cada bloque, tres recortes concretos que no duelan y cuánto suman. Sin sermones: números.\n\n{TEXTO}'},
  {i:'🛒',n:'Comparar antes de comprar',d:'Qué miro y qué pregunto',c:'vida',p:'Voy a comprar esto. Dime: qué especificaciones importan de verdad y cuáles son marketing, qué preguntas hago antes de pagar, qué letra pequeña mirar (garantía, devoluciones, consumibles), y en qué casos NO me compensa el modelo caro.\n\n{TEXTO}'},
  {i:'🍲',n:'Menú semanal',d:'Con la lista de la compra',c:'vida',p:'Prepara un menú semanal con estas condiciones: 7 comidas y 7 cenas, aprovechando ingredientes de un día para otro para no tirar nada, y la lista de la compra agrupada por secciones del supermercado. Marca qué se puede cocinar el domingo.\n\nCONDICIONES (personas, presupuesto, lo que no como):\n{TEXTO}'},
  {i:'📮',n:'Reclamación',d:'Con base y plazo',c:'vida',p:'Redacta una reclamación formal sobre esto: hechos con fechas, qué incumplimiento o fallo ha habido, qué pido exactamente (cantidad, cambio o devolución), plazo para responderme y qué vía usaré si no responden. Tono firme, sin insultos y sin amenazas vacías.\n\n{TEXTO}'},
  {i:'🧾',n:'Entender una factura',d:'Qué me están cobrando',c:'vida',p:'Explícame esta factura o nómina línea por línea: qué es cada concepto, cuáles son obligatorios y cuáles opcionales, qué me están cobrando de más o duplicado, y qué puedo reclamar o negociar.\n\n{TEXTO}'},
  {i:'📅',n:'Plan de estudio',d:'Realista con mi tiempo',c:'vida',p:'Hazme un plan de estudio para esto con el tiempo real del que dispongo: qué días, cuántas horas, qué materia en cada bloque, repasos espaciados y una prueba cada semana para saber si voy bien. Incluye qué hago si una semana se tuerce.\n\n{TEXTO}'},
  {i:'🧳',n:'Planificar un viaje',d:'Día a día con costes',c:'vida',p:'Planifica este viaje: itinerario día a día con distancias y tiempos reales de desplazamiento, qué hay que reservar con antelación y cuándo, presupuesto por bloques, lista de equipaje según el clima y qué hago si llueve.\n\n{TEXTO}'},
  {i:'💪',n:'Rutina a mi medida',d:'Progresión semanal',c:'vida',p:'Diseña una rutina con este equipo, tiempo y nivel: ejercicios, series, repeticiones y descanso, progresión semana a semana y cómo sé que toca subir. Si algo de lo que pido no es seguro, dímelo y propón la alternativa. No sustituye a un profesional: si tengo alguna lesión o condición, avísame de que lo consulte.\n\n{TEXTO}'},
  {i:'🗣️',n:'Conversación difícil',d:'Qué digo y qué no',c:'vida',p:'Tengo que tener esta conversación. Ayúdame a prepararla: qué quiero conseguir realmente, cómo la empiezo sin que se cierre, las frases que digo y las que evito (con el porqué), cómo respondo si se enfada o si cambia de tema, y con qué acuerdo concreto la termino.\n\n{TEXTO}'},


  // ── Pixel y vídeo (forjas) ────────────────────
  {i:'🖼️',n:'Hoja de sprites',d:'Atlas listo para cargar',c:'pixel',f:'pixel',p:'Diseña la hoja de sprites para {TEXTO}: tamaño de celda, paleta limitada (máximo 16 colores con su hex), animaciones con número de fotogramas (reposo, andar, atacar), orden en la hoja y nombres de archivo. Dame también el JSON del atlas listo para cargar en el juego.'},
  {i:'🧩',n:'Tileset de un mundo',d:'Bloques que encajan',c:'pixel',f:'pixel',p:'Define el tileset de este mundo: {TEXTO}. Tamaño de baldosa, lista de baldosas (suelo, pared, borde, esquina, decoración), reglas de encaje entre ellas y una paleta coherente. Termina con un mapa de ejemplo de 12x8 en texto.'},
  {i:'🎞️',n:'Storyboard de vídeo',d:'Plano a plano con tiempos',c:'pixel',f:'video',p:'Haz el storyboard de este vídeo: {TEXTO}. Tabla con número de plano, duración en segundos, qué se ve, qué se oye, texto en pantalla y transición. La suma de tiempos tiene que cuadrar con la duración total que te indique.'},
  {i:'✂️',n:'Lista de cortes',d:'Para montar sin dudar',c:'pixel',f:'video',p:'Con este material {TEXTO} prepara la lista de cortes para montarlo: orden de clips, punto de entrada y salida de cada uno, dónde entra la música, dónde se baja, y qué clips sobran. Si falta algo para cerrar el montaje, dímelo al final.'},
  {i:'🎬',n:'Corto con fotos',d:'Movimiento y ritmo',c:'pixel',f:'video',p:'Convierte estas fotos {TEXTO} en un corto: cuánto dura cada foto, movimiento suave de cámara (acercar, alejar, desplazar), transiciones, texto y música. Dame los tiempos exactos y el orden que cuente una historia.'},
  {i:'🃏',n:'Pack de iconos coherentes',d:'Mismo estilo siempre',c:'pixel',f:'pixel',p:'Diseña un pack de iconos o cartas con un estilo único para {TEXTO}: reglas de trazo, grosor, esquinas, paleta y márgenes, lista de piezas con nombre de archivo y un texto breve que describa cada una para dibujarlas sin ambigüedad.'},
  {i:'🌈',n:'Paleta y estilo',d:'Colores con motivo',c:'pixel',f:'pixel',p:'Propón una paleta para {TEXTO}: 6 colores con hex, para qué sirve cada uno (fondo, texto, acento, aviso), contraste mínimo legible, versión clara y oscura, y qué colores nunca debo mezclar.'},
  {i:'📱',n:'Pieza para redes',d:'Tres formatos de una vez',c:'pixel',f:'pixel',p:'Prepara esta pieza para redes: {TEXTO}. Entrégala pensada para 4:5, 1:1 y 9:16: qué texto cabe en cada una, zonas seguras, titular, cuerpo corto y llamada a la acción. Sin promesas que no pueda cumplir.'},
  {i:'📦',n:'Entrega de arte al cliente',d:'Qué recibe y con qué derechos',c:'pixel',f:'pixel',p:'Redacta la entrega de este trabajo de arte: {TEXTO}. Lista de archivos con formato y tamaño, qué incluye y qué no, cuántas revisiones entran, a quién pertenece cada cosa y qué uso puede hacer el cliente. Lenguaje claro, sin letra pequeña.'},
  {i:'🔁',n:'Animación en bucle',d:'Que no se note el salto',c:'pixel',f:'video',p:'Diseña una animación en bucle perfecto para {TEXTO}: duración, fotogramas por segundo, qué se mueve en cada fotograma, cómo conectar el último con el primero sin salto y cómo exportarla ligera (formato y peso).'},

  // ── Audio y música (forjas) ────────────────────
  {i:'🎼',n:'Compón por secciones',d:'Intro, tema, cierre',c:'audio',f:'musica',p:'Compón esto por secciones: {TEXTO}. Para cada sección: compases, tonalidad, tempo, instrumentos, qué hace la melodía y cómo se pasa a la siguiente. Dame la partitura en texto (notas y duraciones) para tocarla o pasarla al compositor.'},
  {i:'🥁',n:'Ritmo y batería',d:'Patrón de 16 pasos',c:'audio',f:'musica',p:'Escribe el patrón rítmico para {TEXTO}: rejilla de 16 pasos por instrumento (bombo, caja, charles), variación cada 4 compases, un relleno de cierre y el tempo recomendado. Preséntalo en una tabla que se pueda copiar.'},
  {i:'🎹',n:'Progresión de acordes',d:'Con grados y tonalidad',c:'audio',f:'musica',p:'Dame una progresión de acordes para {TEXTO}: tonalidad, grados en números romanos, acordes con nombre, cuántos compases dura cada uno, dos variantes (más tensa y más abierta) y qué sensación da cada una.'},
  {i:'🎙️',n:'Guion de locución',d:'Con pausas y ritmo',c:'audio',f:'audio',p:'Convierte este texto {TEXTO} en un guion de locución: frases cortas, marcas de pausa, palabras a enfatizar, ritmo en palabras por minuto y duración total estimada. Señala las palabras difíciles de pronunciar.'},
  {i:'🔊',n:'Limpiar y masterizar',d:'Cadena con ffmpeg',c:'audio',f:'audio',p:'Dame la cadena para limpiar y masterizar este audio con ffmpeg: quitar ruido, recortar silencios, igualar volumen a -16 LUFS, limitar picos y exportar en WAV y MP3. Los comandos completos, uno por paso, y cómo comprobar el resultado.'},
  {i:'🗣️',n:'Voz de personaje',d:'Timbre y frases de prueba',c:'audio',f:'audio',p:'Define la voz de este personaje: {TEXTO}. Edad aparente, timbre, velocidad, acento, tono en calma y en tensión, 5 frases de prueba para comprobarla y qué ajustes de tono y velocidad pedir a la herramienta de voz.'},
  {i:'🎧',n:'Banda sonora por escenas',d:'Un tema, varias caras',c:'audio',f:'musica',p:'Plantea la banda sonora de {TEXTO}: un motivo principal y cómo cambia en cada escena (instrumentación, tempo, tonalidad). Tabla con escena, emoción, versión del motivo y duración.'},
  {i:'🧪',n:'Efectos de sonido',d:'Lista y cómo hacerlos',c:'audio',f:'audio',p:'Haz la lista de efectos de sonido para {TEXTO}: nombre de archivo, duración, descripción, y cómo generarlo con herramientas libres (síntesis, grabación casera o mezcla). Marca los 5 imprescindibles.'},
  {i:'📻',n:'Episodio de podcast',d:'Estructura con tiempos',c:'audio',f:'audio',p:'Estructura un episodio de podcast sobre {TEXTO}: gancho de 30 segundos, bloques con tiempos, preguntas o puntos clave, momento de pausa, cierre y llamada a la acción. Duración total ajustada a lo que te pida.'},
  {i:'💿',n:'Entrega de audio',d:'Formatos, nombres y licencia',c:'audio',f:'audio',p:'Prepara la entrega de este trabajo de audio: {TEXTO}. Formatos y calidad, nombres de archivo, metadatos, versión sin voz si procede, y una nota clara de licencia y uso permitido para el cliente.'},

  // ── Videojuegos (forjas) ────────────────────
  {i:'🎮',n:'De idea a prototipo',d:'Bucle central en una página',c:'juego',f:'videojuegos',p:'Convierte esta idea {TEXTO} en un prototipo jugable: el bucle central en 3 verbos, qué se ve y qué se controla, condiciones de ganar y perder, y la lista mínima de piezas para tenerlo funcionando en un día. Deja fuera todo lo que no sea imprescindible.'},
  {i:'⚔️',n:'Equilibrado de números',d:'Tabla coherente',c:'juego',f:'videojuegos',p:'Equilibra los números de {TEXTO}: tabla de vida, daño, coste y recompensa por nivel, curva de dificultad, y las 3 comprobaciones que detectan un número roto. Cada cifra con su motivo.'},
  {i:'🗺️',n:'Diseño de nivel',d:'Plano, ritmo y dificultad',c:'juego',f:'videojuegos',p:'Diseña un nivel para {TEXTO}: plano en texto, dónde enseña, dónde aprieta y dónde descansa, enemigos u obstáculos con su posición, objetos y un camino alternativo. Indica el tiempo esperado de partida.'},
  {i:'🤖',n:'IA de enemigo',d:'Estados y transiciones',c:'juego',f:'videojuegos',p:'Diseña la IA de este enemigo: {TEXTO}. Estados (patrulla, alerta, ataque, huida), qué dispara cada cambio, tiempos, distancias y un pseudocódigo corto. Añade cómo hacerlo justo para el jugador.'},
  {i:'🧱',n:'Colisiones y física simple',d:'Cajas y gravedad',c:'juego',f:'videojuegos',p:'Explica y dame el código para colisiones con cajas (AABB) y gravedad simple en {TEXTO}: detección, resolución por ejes, suelo, saltos y los 3 fallos típicos (atravesar paredes, temblar, pegarse al borde) con su arreglo.'},
  {i:'📜',n:'Diálogos ramificados',d:'Con consecuencias',c:'juego',f:'videojuegos',p:'Escribe un diálogo ramificado para {TEXTO}: nodos numerados, opciones del jugador, consecuencias que se recuerdan más adelante y dos finales. Formato JSON listo para cargar.'},
  {i:'🎲',n:'Reglas de mesa o cartas',d:'Claras y probables',c:'juego',f:'videojuegos',p:'Escribe las reglas de este juego de mesa o cartas: {TEXTO}. Material, preparación, turno paso a paso, cómo se gana, casos raros resueltos y una partida de ejemplo corta. Que se entienda en 5 minutos.'},
  {i:'🧪',n:'Plan de pruebas de juego',d:'Qué romper antes de publicar',c:'juego',f:'videojuegos',p:'Haz el plan de pruebas de este juego: {TEXTO}. Lista de casos por área (controles, guardado, límites, pausa, pantallas pequeñas), qué resultado se espera y cómo anotar cada fallo para repetirlo.'},
  {i:'🕹️',n:'Controles táctil y teclado',d:'Misma jugabilidad',c:'juego',f:'videojuegos',p:'Define los controles de {TEXTO} para teclado, ratón y pantalla táctil: qué hace cada tecla o gesto, tamaño mínimo de botones, zona muerta, y cómo mantener la misma jugabilidad en las tres formas.'},
  {i:'📦',n:'Empaquetar y publicar',d:'Web o tienda gratuita',c:'juego',f:'videojuegos',p:'Dame los pasos para empaquetar y publicar este juego: {TEXTO}. Versión web que funcione sin servidor, página de la tienda gratuita (título, descripción, capturas, etiquetas), licencias de lo que uso y una lista final de comprobación.'},

  // ── Oráculo y relatos (forjas) ────────────────────
  {i:'🔮',n:'Lectura de tirada',d:'Tres cartas, sin fatalismo',c:'oraculo',f:'oraculo',p:'Haz una lectura de esta tirada: {TEXTO}. Para cada carta: qué muestra, su luz y su sombra, y cómo se relaciona con la siguiente. Cierra con una pregunta útil para quien consulta y una acción pequeña. Es una herramienta de reflexión, sin predecir el futuro ni dar consejos médicos o legales.'},
  {i:'🃏',n:'Diseñar una carta nueva',d:'Nombre, símbolo, luz y sombra',c:'oraculo',f:'oraculo',p:'Diseña una carta nueva para el mazo: {TEXTO}. Nombre, número, símbolo visual, qué significa derecha y qué significa invertida, su luz, su sombra, una pregunta que plantea y con qué otras cartas dialoga. Que encaje con las existentes.'},
  {i:'📖',n:'Capítulo desde una tirada',d:'Las cartas mandan la trama',c:'oraculo',f:'narrativa',p:'Escribe un capítulo a partir de esta tirada: {TEXTO}. Cada carta marca una escena o un giro; mantén un solo punto de vista y una voz constante, termina con un gancho y dime qué cartas has usado para qué.'},
  {i:'🧭',n:'Personaje con herida y deseo',d:'Con contradicción',c:'oraculo',f:'narrativa',p:'Crea un personaje para {TEXTO}: lo que desea, lo que necesita, su herida, su contradicción, cómo habla, un gesto que lo delata y lo que haría si nadie mirase. Evita los tópicos.'},
  {i:'🌍',n:'Mundo en una página',d:'Reglas que dan historias',c:'oraculo',f:'narrativa',p:'Describe el mundo de {TEXTO} en una página: geografía mínima, quién manda y por qué, qué cuesta caro, tres reglas que no se rompen y tres conflictos que ya existen antes de que llegue el protagonista.'},
  {i:'🎭',n:'Escena con conflicto y giro',d:'Que pase algo',c:'oraculo',f:'narrativa',p:'Escribe esta escena: {TEXTO}. Dos personajes que quieren cosas incompatibles, un obstáculo claro, un giro en la mitad y un cierre que cambie algo. Diálogo vivo, sin explicar lo que ya se ve.'},
  {i:'🕯️',n:'Formular bien la pregunta',d:'Para consultar el oráculo',c:'oraculo',f:'oraculo',p:'Ayúdame a formular bien la pregunta para el oráculo sobre {TEXTO}: reescríbela de 3 maneras (abierta, concreta, de acción), quita lo que da una respuesta de sí o no, y dime cuál usaría yo.'},
  {i:'🧵',n:'Hilos abiertos',d:'Continuidad de la historia',c:'oraculo',f:'narrativa',p:'Revisa este texto {TEXTO} y haz la lista de hilos abiertos: promesas hechas al lector, objetos y personajes sin resolver, datos que se contradicen. Para cada hilo propón dónde y cómo cerrarlo.'},
  {i:'🗂️',n:'Ficha de saga (cánon)',d:'Lo que no se contradice',c:'oraculo',f:'narrativa',p:'Construye la ficha de cánon de esta saga: {TEXTO}. Cronología, personajes con edades y relaciones, lugares, reglas del mundo, términos propios con su definición y una sección de dudas pendientes por decidir.'},
  {i:'✨',n:'Pulir sin cambiar la voz',d:'Sin reescribir mi estilo',c:'oraculo',f:'narrativa',p:'Pule este texto {TEXTO}\n\nReglas: conserva mi voz, mis palabras raras y mi ritmo; corrige solo erratas, repeticiones y frases confusas; y marca lo que cambias para que yo decida.'},

  // ── Escuela y OCR (forjas) ────────────────────
  {i:'📷',n:'De PDF escaneado a texto',d:'OCR paso a paso',c:'escuela',f:'ocr',p:'Dame el procedimiento para pasar este PDF escaneado a texto editable: {TEXTO}. Preparación de imágenes (giro, contraste, 300 ppi), herramienta libre de OCR con el comando completo, idioma, revisión de errores típicos y cómo guardar el resultado con la página de origen.'},
  {i:'🧹',n:'Corregir un OCR',d:'Errores típicos',c:'escuela',f:'ocr',p:'Corrige este texto sacado de un OCR {TEXTO}. Arregla letras confundidas, palabras partidas por el guion de fin de línea, cabeceras y números de página repetidos. No cambies el sentido ni lo modernices, y lista las dudas que no puedas resolver.'},
  {i:'📑',n:'Índice y capítulos',d:'Para orientarse',c:'escuela',f:'escuela',p:'Con este texto {TEXTO} haz un índice con capítulos y apartados, un resumen de dos líneas por capítulo y las ideas que se repiten. Respeta el orden original.'},
  {i:'🧠',n:'Resumen por niveles',d:'Una línea, un párrafo, una página',c:'escuela',f:'escuela',p:'Resume esto {TEXTO} en tres niveles: una línea, un párrafo y una página. Cada nivel se debe entender sin leer los otros, y ninguno añade datos que no estén en el original.'},
  {i:'🎓',n:'Curso en 5 lecciones',d:'Con ejercicios',c:'escuela',f:'escuela',p:'Diseña un curso corto sobre {TEXTO}: 5 lecciones con objetivo, contenido en 5 puntos, un ejercicio práctico con solución y cómo saber que se ha aprendido. Pensado para quien empieza de cero.'},
  {i:'❓',n:'Test de comprensión',d:'Con respuestas y motivo',c:'escuela',f:'escuela',p:'Crea un test de 10 preguntas sobre este contenido {TEXTO}: mezcla de tipo test y respuesta corta, cada una con la respuesta correcta y la explicación en una línea. Nada que no esté en el texto.'},
  {i:'🗒️',n:'Fichas con repaso espaciado',d:'Pregunta y respuesta',c:'escuela',f:'escuela',p:'Convierte esto {TEXTO} en fichas de repaso: pregunta por delante, respuesta corta por detrás, ordenadas de lo básico a lo difícil, con un repaso espaciado de 1, 3 y 7 días.'},
  {i:'👥',n:'Taller para un grupo',d:'Agenda y dinámicas',c:'escuela',f:'escuela',p:'Prepara un taller de {TEXTO} para un grupo: duración, agenda por bloques con tiempos, dinámicas (individual, parejas, todos), material, qué se llevan al terminar y cómo recoger lo aprendido.'},
  {i:'🧑‍🏫',n:'Explicar a su nivel',d:'Sin hablar por encima',c:'escuela',f:'escuela',p:'Explica esto {TEXTO} a alguien con este nivel: lo que ya sabe y lo que no. Usa un ejemplo de su vida diaria, un paso cada vez y una comprobación al final para ver si lo ha entendido.'},
  {i:'🏅',n:'Evaluación y rúbrica',d:'Criterios claros',c:'escuela',f:'escuela',p:'Haz una rúbrica para evaluar este trabajo: {TEXTO}. Criterios, niveles de logro con descripción observable, peso de cada criterio y un ejemplo de comentario para cada nivel.'},

  // ── Casa y autoempleo (forjas) ────────────────────
  {i:'🧰',n:'Encargo a presupuesto',d:'Alcance antes de empezar',c:'casa',f:'casa',p:'Prepara el presupuesto de este encargo: {TEXTO}. Qué entrego exactamente, qué no incluyo, horas estimadas con margen, precio por hora y total, calendario, cuántas revisiones entran y qué pasa si el cliente cambia el alcance.'},
  {i:'🧾',n:'Borrador de factura',d:'Revísalo con tu gestor',c:'casa',f:'casa',p:'Redacta el borrador de una factura simple para {TEXTO}: datos de quien factura y de quien paga, número, fecha ({HOY}), concepto, base, impuesto aplicable, total y forma de pago. Es un borrador: dime qué campos debo confirmar con mi gestor.'},
  {i:'🤝',n:'Reparto entre IAs',d:'Cada una con su parte',c:'casa',f:'casa',p:'Reparte este trabajo entre varias IAs: {TEXTO}. Divídelo en tareas con entrada, salida y criterio de hecho; indica cuál conviene a una IA local y cuál a una en la nube; y qué debe comprobar un humano antes de entregarlo.'},
  {i:'🖥️',n:'Tarea en bash con copia',d:'Sin root y reversible',c:'casa',f:'terminal',p:'Haz esto en el bash de mi usuario, sin root: {TEXTO}. Antes de tocar nada, copia lo que vayas a cambiar; ejecuta paso a paso y enseña el resultado de cada comando; al final comprueba que funciona y dime cómo volver atrás.'},
  {i:'🔁',n:'Revisar las copias',d:'Qué hay y qué falta',c:'casa',f:'terminal',p:'Revisa mis copias de seguridad con comandos de solo lectura: qué carpetas hay en ~/.mdv-respaldos, fechas, tamaños, qué cosas importantes no tienen copia y cuánto espacio ocupan. Propón qué conservar sin borrar nada.'},
  {i:'🌐',n:'Tarea para la sala P2P',d:'Sin claves ni archivos personales',c:'casa',f:'nexo',p:'Prepara esta tarea para enviarla por la sala P2P: {TEXTO}. Redáctala solo con lo necesario para que otro la haga, sin claves, sin certificados, sin rutas personales ni archivos privados; y dime qué resultado debe devolver y en qué formato.'},
  {i:'📆',n:'Semana de autoempleo',d:'Realista con mi tiempo',c:'casa',f:'casa',p:'Organiza mi semana de autoempleo con este tiempo y estos encargos: {TEXTO}. Bloques por día, prioridad según plazo y dinero, margen para imprevistos, cuándo cobrar o reclamar, y qué dejar fuera si no llego.'},
  {i:'🛠️',n:'Diagnóstico de un fallo',d:'Pruebas antes de tocar',c:'casa',f:'terminal',p:'Diagnostica este fallo: {TEXTO}. Lista las causas posibles de más a menos probable, el comando de solo lectura que confirma o descarta cada una, y solo entonces el arreglo mínimo. No cambies nada hasta tener una causa comprobada.'},
  {i:'📒',n:'Nota de trabajo para la memoria',d:'Que otra IA continúe',c:'casa',f:'casa',p:'Escribe la nota de trabajo de lo que hemos hecho en {TEXTO}: objetivo, qué está hecho y probado, qué falta, decisiones tomadas y por qué, y archivos tocados. Sin claves ni datos personales. Que otra IA pueda continuar sin preguntarme.'},
  {i:'🏫',n:'Montar un grupo de trabajo',d:'Escuela, taller o cooperativa',c:'casa',f:'nexo',p:'Ayúdame a montar un grupo de trabajo para {TEXTO}: quién hace qué, cómo se reparten encargos y cobros, normas de convivencia, cómo se comparte lo que se aprende y qué se mantiene privado de cada persona.'},
];

/* ═══════════ Biblioteca de plantillas de prompt ═══════════
   Portada de Oberon MAX: 120 plantillas en 12 categorías + 60 de las Forjas en 6 categorías (180) + las tuyas.
   En el chat inserta el prompt en la caja; desde Forjas fija una «receta»
   que se añade a los pedidos de escritura. */
const TPL_LS_MIAS = 'mdv_tpl_mias_v1';
let tplDestino = 'chat', tplCat = '', tplLista = [];

function tplMiasLeer(){
  try{
    const a = JSON.parse(localStorage.getItem(TPL_LS_MIAS) || '[]');
    return Array.isArray(a) ? a.filter(x => x && x.p && x.n) : [];
  }catch(_){ return []; }
}
function tplMiasGuardar(a){
  try{ localStorage.setItem(TPL_LS_MIAS, JSON.stringify(a)); }
  catch(e){ toast('No se pudo guardar: ' + ((e && e.message) || e)); }
}
function tplTodas(){
  return TPL_LIB.concat(tplMiasLeer().map((t, i) => Object.assign({}, t, { _mia: i })));
}
function tplCatsDe(destino){
  const ids = destino === 'receta' ? ['crear', 'texto', 'doc', 'mios'] : Object.keys(TPL_LIB_CATS);
  return ids.map(id => ({ id: id, label: TPL_LIB_CATS[id] || id }));
}
function tplAbrir(destino){
  tplDestino = destino === 'receta' ? 'receta' : 'chat';
  tplCat = '';
  const m = document.getElementById('tplModal'); if(!m) return;
  const t = document.getElementById('tplTitulo');
  if(t) t.textContent = tplDestino === 'receta' ? 'Plantillas · receta para la Forja' : 'Biblioteca de plantillas';
  const ini = document.getElementById('tplPieIni');
  if(ini) ini.textContent = tplDestino === 'receta' ? 'Elige una plantilla para guiar la escritura de la Forja: se sumará a cada pedido.' : 'Elige una plantilla para rellenar el chat.';
  const b = document.getElementById('tplBuscar'); if(b) b.value = '';
  m.hidden = false;
  tplPintarCats(); tplPintar();
  if(b) b.focus();
}
function tplCerrar(){
  const m = document.getElementById('tplModal'); if(m) m.hidden = true;
}
function tplPintarCats(){
  const caja = document.getElementById('tplCats'); if(!caja) return;
  const cats = [{ id: '', label: 'Todas' }].concat(tplCatsDe(tplDestino));
  caja.innerHTML = cats.map(c =>
    '<button class="tpl-chip' + (c.id === tplCat ? ' sel' : '') + '" type="button" data-cat="' + c.id + '">' + c.label + '</button>'
  ).join('');
  caja.querySelectorAll('[data-cat]').forEach(btn => {
    btn.onclick = () => { tplCat = btn.dataset.cat; tplPintarCats(); tplPintar(); };
  });
}
function tplPintar(){
  const caja = document.getElementById('tplLista'); if(!caja) return;
  const busca = document.getElementById('tplBuscar');
  const q = ((busca && busca.value) || '').trim().toLowerCase();
  const todas = tplTodas();
  const base = tplCatsDe(tplDestino).map(c => c.id);
  tplLista = todas.filter(t => {
    if(base.indexOf(t.c) < 0) return false;
    if(tplCat && t.c !== tplCat) return false;
    if(!q) return true;
    return ((t.n || '') + ' ' + (t.d || '') + ' ' + (t.f || '') + ' ' + (t.p || '')).toLowerCase().indexOf(q) >= 0;
  });
  const cont = document.getElementById('tplContador');
  if(cont) cont.textContent = tplLista.length + ' de ' + todas.length;
  if(!tplLista.length){
    caja.innerHTML = '<div class="tpl-vacio">Ninguna plantilla coincide con la búsqueda.</div>';
    return;
  }
  caja.innerHTML = tplLista.map((t, i) =>
    '<button class="tpl-card" type="button" data-i="' + i + '">' +
      '<span class="tpl-ico">' + (t.i || '📄') + '</span>' +
      '<b>' + tplEsc(t.n || 'Plantilla') + '</b>' +
      '<small>' + tplEsc(t.d || (TPL_LIB_CATS[t.c] || '')) + '</small>' +
      (t._mia != null ? '<span class="tpl-del" data-del="' + i + '" title="Borrar esta plantilla">🗑</span>' : '') +
    '</button>'
  ).join('');
  caja.querySelectorAll('.tpl-card').forEach(card => {
    card.onclick = ev => {
      if(ev.target.closest('[data-del]')) return;
      const t = tplLista[+card.dataset.i]; if(t) tplUsar(t);
    };
  });
  caja.querySelectorAll('[data-del]').forEach(x => {
    x.onclick = ev => {
      ev.stopPropagation();
      const t = tplLista[+x.dataset.del]; if(t && t._mia != null) tplBorrarMia(t._mia);
    };
  });
}
function tplEsc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function tplCodigoActivo(){
  try{
    if(typeof syncActive === 'function') syncActive();
    if(typeof tabs !== 'undefined' && typeof activeTab !== 'undefined' && tabs[activeTab]) return tabs[activeTab].content || '';
  }catch(_){}
  const ta = document.getElementById('ideCode');
  return ta ? ta.value : '';
}
function tplRellenar(p, receta){
  let s = String(p || '');
  s = s.replace(/\{HOY\}/g, new Date().toLocaleDateString('es-ES'));
  if(receta) return s.replace(/\{CODE\}/g, '').replace(/\{TEXTO\}/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if(s.indexOf('{CODE}') >= 0) s = s.replace(/\{CODE\}/g, tplCodigoActivo() || '(abre el archivo en el editor del IDE)');
  return s;
}
function tplUsar(t){
  if(!t) return;
  if(tplDestino === 'receta'){
    if(typeof nfRecetaFijar !== 'function'){ toast('Abre Forjas y vuelve a intentarlo.'); return; }
    const txt = tplRellenar(t.p, true);
    if(!txt){ toast('La plantilla está vacía.'); return; }
    nfRecetaFijar(t.n || 'Plantilla', txt);
    tplCerrar();
    return;
  }
  const ta = document.getElementById('chatInput');
  if(!ta){ toast('Abre el chat para usar la plantilla.'); return; }
  let s = tplRellenar(t.p, false);
  if(s.indexOf('{TEXTO}') >= 0){
    const previo = (ta.value || '').trim();
    s = s.replace(/\{TEXTO\}/g, previo || '(pega aquí el texto)');
    ta.value = s;
  }else{
    ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + '\n\n' : '') + s;
  }
  ta.dispatchEvent(new Event('input'));
  ta.focus();
  tplCerrar();
  toast('Plantilla «' + (t.n || '') + '» insertada en el chat');
}
function tplGuardarMia(){
  const n = prompt('Nombre de la plantilla:');
  if(!n || !n.trim()) return;
  const p = prompt('Texto de la plantilla:\n\nMarcadores: {TEXTO} = lo escrito en la caja, {CODE} = archivo del IDE, {HOY} = fecha.');
  if(!p || !p.trim()) return;
  const mias = tplMiasLeer();
  mias.push({ i: '⭐', n: n.trim().slice(0, 60), d: 'Mía', c: 'mios', p: p.trim().slice(0, 8000) });
  tplMiasGuardar(mias);
  tplCat = 'mios'; tplPintarCats(); tplPintar();
  toast('Plantilla «' + n.trim() + '» guardada');
}
function tplBorrarMia(i){
  const mias = tplMiasLeer();
  const t = mias[i]; if(!t) return;
  if(!confirm('¿Borrar la plantilla «' + t.n + '»?')) return;
  mias.splice(i, 1);
  tplMiasGuardar(mias);
  tplPintar();
  toast('Plantilla borrada');
}

/* ---------- receta de escritura para las Forjas ---------- */
function nfRecetaFijar(titulo, prompt){
  const txt = String(prompt || '').trim();
  if(!txt){ toast('La plantilla está vacía.'); return; }
  nf.relato.receta = { titulo: String(titulo || 'Plantilla').slice(0, 80), prompt: txt.slice(0, 4000) };
  nfPintarReceta(); nfBorrador();
  nfStat('Receta aplicada a las Forjas: «' + nf.relato.receta.titulo + '».');
  toast('Receta aplicada: ' + nf.relato.receta.titulo);
}
function nfRecetaQuitar(){
  delete nf.relato.receta;
  nfPintarReceta(); nfBorrador();
  nfStat('Receta quitada: las Forjas vuelven a escribir con sus reglas de serie.');
}
function nfRecetaTexto(){
  const r = nf.relato.receta;
  if(!r || !r.prompt) return '';
  const t = String(r.prompt)
    .replace(/\{HOY\}/g, new Date().toLocaleDateString('es-ES'))
    .replace(/\{TEXTO\}/g, '').replace(/\{CODE\}/g, '')
    .replace(/\n{3,}/g, '\n\n').trim();
  if(!t) return '';
  return 'Receta de escritura elegida por el autor («' + (r.titulo || 'plantilla') + '»). Aplícala al escribir; no la repitas ni comentes que la tienes:\n' + t;
}
function nfPintarReceta(){
  const caja = document.getElementById('nfReceta'); if(!caja) return;
  const r = nf.relato.receta;
  if(!r || !r.prompt){ caja.hidden = true; caja.textContent = ''; return; }
  caja.hidden = false; caja.textContent = '';
  caja.appendChild(document.createTextNode('📚 Receta: '));
  const b = document.createElement('b'); b.textContent = r.titulo || 'Plantilla';
  caja.appendChild(b);
  caja.appendChild(document.createTextNode(' · se añade a cada escritura. '));
  const q = document.createElement('button');
  q.type = 'button'; q.className = 'nf-mini'; q.textContent = 'quitar';
  q.addEventListener('click', nfRecetaQuitar);
  caja.appendChild(q);
}

(function tplInit(){
  const b = document.getElementById('tplBuscar');
  if(b) b.addEventListener('input', tplPintar);
  const n = document.getElementById('tplNueva');
  if(n) n.addEventListener('click', tplGuardarMia);
  const r = document.getElementById('nfBtnReceta');
  if(r) r.addEventListener('click', () => tplAbrir('receta'));
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    const m = document.getElementById('tplModal');
    if(m && !m.hidden){ e.preventDefault(); tplCerrar(); }
  });
  nfPintarReceta();
})();

/* ═══════════ Plantillas desde el chat y para cualquier IA ═══════════
   `/plantilla` lista · `/plantilla nombre` o `/plantilla nombre: texto` la usa.
   Forja «plantillas-casa»: plantillas.listar / plantillas.usar (para cualquier IA). */
function mdvPlNorm(s){ return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
function mdvPlLista(o){
  o = o || {};
  const q = mdvPlNorm(o.q || o.consulta || o.buscar || '');
  const cat = mdvPlNorm(o.cat || o.categoria || o.forja || '');
  return tplTodas().filter(t =>
    (!cat || mdvPlNorm(t.c) === cat || mdvPlNorm(t.f) === cat || mdvPlNorm(TPL_LIB_CATS[t.c]).indexOf(cat) >= 0) &&
    (!q || mdvPlNorm((t.n || '') + ' ' + (t.d || '') + ' ' + (t.f || '') + ' ' + (t.p || '')).indexOf(q) >= 0));
}
function mdvPlBusca(rest){
  const r = String(rest || '').trim(), n = mdvPlNorm(r);
  if(!n) return null;
  const todas = tplTodas().slice().sort((a, b) => String(b.n).length - String(a.n).length);
  for(const t of todas){
    const tn = mdvPlNorm(t.n);
    if(n === tn || n.indexOf(tn) === 0 && /^[\s:,.;\-–—]/.test(n.slice(tn.length))){
      return { t: t, texto: r.slice(String(t.n).length).replace(/^[\s:,.;\-–—]+/, '') };
    }
  }
  const parc = todas.filter(t => mdvPlNorm(t.n).indexOf(n) >= 0);
  if(parc.length === 1) return { t: parc[0], texto: '' };
  return { t: null, candidatos: parc.length ? parc : mdvPlLista({ q: r }) };
}
function mdvPlExpande(t, texto){
  const tx = String(texto || '').trim();
  let s = String(t.p || '').replace(/\{HOY\}/g, new Date().toLocaleDateString('es-ES'));
  let t2 = tx;
  const pre = /(?:^|\s)(sobre|de|para|con|en|a)\s+\{TEXTO\}/.exec(s);
  if(pre && t2) t2 = t2.replace(new RegExp('^' + pre[1] + '\\s+', 'i'), '');
  s = s.replace(/\{TEXTO\}/g, t2 || '(pega aquí el texto)');
  s = s.replace(/\{CODE\}/g, tx || (typeof tplCodigoActivo === 'function' ? tplCodigoActivo() : '') || '(abre el archivo en el editor del IDE)');
  return s;
}
/* Si el mensaje es «/plantilla nombre [texto]» devuelve el prompt ya relleno; si no, null. */
function mdvPlantillaExpande(raw){
  const m = /^\/plantillas?\s+([\s\S]+)$/i.exec(String(raw || '').trim());
  if(!m) return null;
  const f = mdvPlBusca(m[1]);
  return f && f.t ? mdvPlExpande(f.t, f.texto) : null;
}
async function mdvChatActualizar(raw){
  const m = /^\/actualiz(?:a|ar|ate|arse)(?:\s+(ver|forzar))?\s*$/i.exec(String(raw || '').trim());
  if(!m) return false;
  const flag = m[1] ? ' --' + m[1].toLowerCase() : '';
  let texto;
  try{
    if(!(window.mdvTerminal && mdvTerminal.puedeEjecutar && mdvTerminal.puedeEjecutar())) throw Error('La terminal no está conectada. Abre Mar de Vidrio con el enlace del lanzador (el que acaba en #terminal=…).');
    const r = await mdvTerminal.ejecutar('node herramientas/actualizar.js' + flag, { origen: 'usuario' });
    texto = '**Actualizar**\n\n```\n' + String(r.salida || '').trim().slice(0, 6000) + '\n```';
  }catch(e){ texto = 'No pude actualizar: ' + (e && e.message || e); }
  appendMsg('assistant', texto, { modelName: 'Actualizar' });
  mdvHistoryAdd({ role: 'assistant', content: texto, modelName: 'Actualizar' });
  try{ saveCurrentChat(); }catch(_){}
  return true;
}
globalThis.mdvChatActualizar = mdvChatActualizar;
async function mdvChatPlantilla(raw){
  if(await mdvChatActualizar(raw)) return true;
  /* Con o sin barra: «plantillas» o «/plantillas». */
  const m = /^\/?plantillas?(?:\s+([\s\S]*))?$/i.exec(String(raw || '').trim());
  if(!m) return false;
  const rest = (m[1] || '').trim();
  let texto;
  if(!rest){
    const todas = tplTodas(), cuenta = {};
    todas.forEach(t => { cuenta[t.c] = (cuenta[t.c] || 0) + 1; });
    texto = '**' + todas.length + ' plantillas.** Úsalas escribiendo `/plantilla nombre` o `/plantilla nombre: tu texto`; con `/plantilla palabra` busco.\n\n' +
      Object.keys(cuenta).map(c => '- ' + (TPL_LIB_CATS[c] || c) + ' (' + cuenta[c] + ')').join('\n');
  }else{
    const f = mdvPlBusca(rest);
    const c = (f && f.candidatos) || [];
    texto = c.length
      ? '**' + c.length + (c.length === 1 ? ' plantilla** coincide' : ' plantillas** coinciden') + ' con «' + rest + '»:\n\n' + c.slice(0, 20).map(t => '- `' + t.n + '` — ' + (t.d || '')).join('\n') + (c.length > 20 ? '\n- … y ' + (c.length - 20) + ' más' : '') + '\n\nEscribe `/plantilla nombre exacto: tu texto` para usar una.'
      : 'Ninguna plantilla coincide con «' + rest + '». Escribe `/plantilla` para ver las categorías.';
  }
  appendMsg('assistant', texto, { modelName: 'Plantillas' });
  mdvHistoryAdd({ role: 'assistant', content: texto, modelName: 'Plantillas' });
  try{ saveCurrentChat(); }catch(_){}
  return true;
}
globalThis.MDVPlantillas = {
  listar(i){
    i = i || {};
    const l = mdvPlLista(i);
    const lim = (i.q || i.consulta || i.cat || i.categoria || i.forja) ? 60 : 200;
    return { total: l.length, plantillas: l.slice(0, lim).map(t => ({ nombre: t.n, descripcion: t.d || '', categoria: t.c, forja: t.f || '' })) };
  },
  usar(i){
    i = i || {};
    const f = mdvPlBusca(String(i.nombre || i.plantilla || '') + (i.texto ? ': ' + i.texto : ''));
    if(!f || !f.t) return { ok: false, motivo: 'plantilla no encontrada', candidatos: ((f && f.candidatos) || []).slice(0, 15).map(t => t.n) };
    return { ok: true, nombre: f.t.n, prompt: mdvPlExpande(f.t, i.texto != null && i.texto !== '' ? i.texto : f.texto) };
  }
};
function mdvPlRegistraForja(){
  try{
    const F = globalThis.MDVForjaOro;
    if(F && typeof F.register === 'function' && !F.get('plantillas-casa')){
      F.register({ id: 'plantillas-casa', name: 'Plantillas de la casa', file: 'workspace/plantillas.js', description: '180 plantillas de trabajo (Forjas, autoempleo, escuela, código…) para cualquier IA', capabilities: [
        { id: 'plantillas.listar', label: 'Listar o buscar plantillas', handler: 'MDVPlantillas.listar', tags: ['plantillas', 'listar', 'buscar'], inputs: ['q?', 'cat?'], outputs: ['json'], cost: 'low' },
        { id: 'plantillas.usar', label: 'Usar una plantilla y recibir su prompt relleno', handler: 'MDVPlantillas.usar', tags: ['plantillas', 'usar', 'prompt'], inputs: ['nombre', 'texto?'], outputs: ['json'], cost: 'low' }
      ] });
    }
  }catch(_){}
}
mdvPlRegistraForja();
if(typeof document !== 'undefined'){ document.addEventListener('DOMContentLoaded', () => setTimeout(mdvPlRegistraForja, 0), { once: true }); window.addEventListener('load', () => setTimeout(mdvPlRegistraForja, 0), { once: true }); }
