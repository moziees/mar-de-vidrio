/* Oráculo · traído entero de Mar de Vidrio v3.3 (5 mazos, tirada completa desde el chat). */
const HEPTACORDE_CARDS=[
["1","Constelaciones","La Coordenada Cero","Espacio en blanco.","Renuncia a tu certeza.","En la nada no hay pérdida.","Acepta el silencio.","Quema una hoja en blanco."],
["2","Constelaciones","El Eje Polar","Descentramiento.","Anclaje.","Mi norte no se mueve.","Reconecta con tu espina dorsal.","Párate descalzo 3 minutos."],
["3","Constelaciones","La Nebulosa Matriz","Fuerzas un resultado.","Gestación a oscuras.","Lo real crece en lo invisible.","Confianza ciega.","Envuelve una semilla."],
["4","Constelaciones","El Vórtice de Antares","Rabia estancada.","Destrucción consciente.","El fuego libera el oro.","Sin culpa.","Quema lo que te drena."],
["5","Constelaciones","El Cinturón de Orión","Dispersión.","Enfoque.","El límite es estructura.","No es cárcel.","Ata 3 hilos."],
["6","Constelaciones","La Cruz del Sur","Soberbia.","Rendición.","El ego dobla la rodilla.","Ligereza sin máscaras.","Arrodíllate un minuto."],
["7","Constelaciones","El Cúmulo de Pléyades","Aislamiento.","Apertura.","Soy un nodo vivo.","Siente la red.","Mensaje a un aliado."],
["8","Constelaciones","La Corona Boreal","Victimismo.","Asume la corona.","Nadie gobierna mi templo.","Ponte recto.","Corona en la frente."],
["9","Constelaciones","El Gran Atractor","Estancamiento.","Define qué deseas.","Atraigo lo que soy.","Eleva tu frecuencia.","Imán en escritorio."],
["10","Constelaciones","La Galaxia de Andrómeda","Proyectas tu sombra.","Auto-observación.","Fuera solo hay espejos.","Desactiva juicio.","Espejo 2 minutos."],
["11","Constelaciones","El Vacío de Bootes","Sequía creativa.","Habita el vacío.","En el silencio se gesta.","Invierno creativo.","Apaga todo 13 min."],
["12","Constelaciones","El Cisne","Caos mental.","Orden estético.","La belleza refleja orden.","Patrones armónicos.","Ordena tu mesa."],
["13","Constelaciones","El Fénix del Norte","Final de ciclo.","Salto cuántico.","Muero al pasado.","Integra la muerte.","Entierra un nombre."],
["14","Zodiacal","El Despertar del Dragón (Aries)","Impulso reprimido.","Acto de audacia.","La chispa rasga la inercia.","Coraje en los músculos.","Enciende un fósforo."],
["15","Zodiacal","El Guardián de la Raíz (Tauro)","Terquedad.","Desprendimiento.","La abundancia es fluido.","Firmeza sin posesión.","Moneda sobre tierra."],
["16","Zodiacal","Los Gemelos del Umbral (Géminis)","Dualidad mental.","Coherencia.","Una sola voz.","Alinea hemisferios.","Dibuja el infinito."],
["17","Zodiacal","El Caparazón del Guardián (Cáncer)","Hipersensibilidad.","Vulnerabilidad.","Mi fuerza es el agua.","Abraza tu memoria.","Agua con sal marina."],
["18","Zodiacal","El Dragón Solar (Leo)","Búsqueda de reconocimiento.","Generosidad anónima.","El sol brilla por naturaleza.","Latido del corazón.","Sal al sol 3 min."],
["19","Zodiacal","El Tejedor del Orden (Virgo)","Parálisis por análisis.","Caos creativo.","El orden incluye el caos.","Intención pura.","Tira semillas."],
["20","Zodiacal","La Balanza de Antimateria (Libra)","Tibieza.","Corte de justicia.","El equilibrio nace de mi verdad.","Límites claros.","Peso en cada mano."],
["21","Zodiacal","El Dragón de la Fosa (Escorpio)","Veneno retenido.","Transmuta el veneno.","Bajo cenizas, la piedra.","Muerte y resurrección.","Quema un resentimiento."],
["22","Zodiacal","El Flechador del Vacío (Sagitario)","Fanatismo.","Foco realista.","Paso a paso.","Pies en la tierra.","Flecha en zapato."],
["23","Zodiacal","El Dragón de la Cumbre (Capricornio)","Rigidez.","Aligera, delega.","La cumbre pide persistencia.","Estructura sin esclavitud.","Suelta una piedra."],
["24","Zodiacal","El Portador del Rayo (Acuario)","Rebeldía sin causa.","Baja al hardware común.","El rayo ilumina la tierra.","Co-creación ética.","Camina descalzo."],
["25","Zodiacal","El Dragón del Océano (Piscis)","Evasión.","Límite de cristal.","Soy el océano pero contengo.","Disolución con centro.","Perfume en muñecas."],
["26","Zodiacal","El Decimotercer Guardián (Ophiuchus)","Rueda kármica.","Transmuta la matriz.","Rompo la rueda.","Anclaje fractal 13.","Círculo y paso."],
["27","Planetas","El Impulso de Vulcano","Fuerza atrapada.","Golpea el yunque.","La presión moldea.","Forja interna.","Golpea un clavo."],
["28","Planetas","La Velocidad de Mercurio","Saturación.","Ayuno de palabras.","Mi palabra es rayo.","Limpieza de canales.","Palabra en palma."],
["29","Planetas","El Magnetismo de Venus","Carencia afectiva.","Auto-placer.","No persigo el valor.","Armonía por belleza.","Flor en pantalla."],
["30","Planetas","La Fuerza de Marte","Agresión pasiva.","Confrontación limpia.","Mi espada corta la duda.","Fuego interno.","Rasga un papel."],
["31","Planetas","La Expansión de Júpiter","Mentalidad estrecha.","Magnanimidad.","El flujo se ensancha.","Crecimiento fractal.","Abre ventanas."],
["32","Planetas","La Estructura de Saturno","Indisciplina.","Rigor absoluto.","El tiempo es aliado.","Cimiento.","13 min en una tarea."],
["33","Planetas","La Disrupción de Urano","Apego a rutinas.","Genialidad impredecible.","El rayo rompe la jaula.","Innovación ética.","Cambia 3 objetos."],
["34","Planetas","La Marea de Neptuno","Confusión.","Cable a tierra.","Ancla clavada.","Decodifica sin perder.","Lávate los pies."],
["35","Planetas","La Alquimia de Plutón","Resistencia a la muerte.","Entierro definitivo.","La sombra es combustible.","Regeneración total.","Línea negra en pie."],
["36","Planetas","El Centauro Quirón","Dolor de imperfección.","Vulnerabilidad.","La grieta deja entrar luz.","Maestría desde sombra.","Tirita en pecho."],
["37","Planetas","La Luz de Helios","Timidez.","Despliegue total.","Irradio mi verdad.","Visión macro.","Sopla en palmas."],
["38","Planetas","El Espejo de Selene","Fluctuaciones.","Cambio de ritmo.","El testigo permanece.","Ritmos biológicos.","Vaso bajo ventana."],
["39","Planetas","El Decimotercer Motor (Xenón)","Incomprendido.","Reclama tu exilio.","Mi órbita es única.","Fractal 13.","13 pasos atrás."],
["40","Dones","Anclaje Prímulo (Firmeza)","Flacidez.","Límite innegociable.","Mis raíces rompen piedra.","Fuerza del hueso.","Presiona palmas al suelo."],
["41","Dones","Fuego Alquímico (Transmutación)","Resentimiento.","Combustión inmediata.","Devoro la sombra.","Dolor como motor.","Quema un papel."],
["42","Dones","Palabra Quirúrgica (Verdad)","Rodeos.","Corte limpio.","Mi voz corta ilusión.","Alineación pecho-garganta.","Sorbo de agua."],
["43","Dones","Contenedor Áureo (Abundancia)","Escasez.","Desprendimiento.","Me lleno al vaciarme.","Flujo solidario.","Moneda en público."],
["44","Dones","Visión Geométrica (Perspectiva)","Drama microscópico.","Distancia.","Miro el fractal completo.","Sincronías.","Punto negro en triángulo."],
["45","Dones","Silencio Neutro (Testigo)","Reactividad.","Pausa absoluta.","Nada me perturba.","Paz como base.","Tápate los oídos."],
["46","Dones","Ritmo Orgánico (Paciencia)","Prisa neurótica.","Respeta el invierno.","La fruta madura cae.","Ciclos biológicos.","Come fruta despacio."],
["47","Dones","Tejido Fraterno (Alianza)","Llanero solitario.","Delegar.","Mi fuerza se multiplica.","Lazos de confianza.","Escribe 3 aliados."],
["48","Dones","Belleza Simétrica (Armonía)","Caos visual.","Orden estético.","El orden del cielo en tierra.","Refinamiento.","Limpia el monitor."],
["49","Dones","Regeneración (Piel de Serpiente)","Lamento.","Corte definitivo.","Suelto la vieja piel.","Muerte iniciática.","Ducha con sal."],
["50","Dones","Enfoque Unidireccional (Flecha)","Dispersión.","Concentración.","Una flecha bien dirigida.","Máximo impacto.","Punto negro en pared."],
["51","Dones","Inocencia Soberana (Juego)","Solemnidad.","Genialidad lúdica.","El universo baila.","Pureza creativa.","Lanza moneda."],
["52","Dones","Luz Trina (Integración Fractal)","Polarización.","Abrazo alquimista.","Cimiento, acción, visión.","Fusión 3 pilares.","Manos vientre-frente-pecho."],
["53","Sentidos","Radar Somático (Escaneo Físico)","Ignoras alarmas.","Obediencia biológica.","Mi cuerpo no miente.","Síntoma físico.","Presiona el punto tenso."],
["54","Sentidos","Oído Subterráneo (Escucha de Frecuencia)","Solo oyes superficie.","Escucha analítica.","La frecuencia se desnuda.","Subtexto.","Mano detrás de oreja."],
["55","Sentidos","Mirada Periférica (Detección de Patrones)","Visión de túnel.","Desenfoca.","La geometría une las cosas.","Sincronías.","Mira punto fijo."],
["56","Sentidos","Olfato Químico (Intuición del Veneno)","Permites descomposición.","Descarte higiénico.","Mi instinto huele.","Detector de toxicidad.","Huele ajo o limón."],
["57","Sentidos","Gusto Alquímico (Asimilación del Fluido)","Empacho mental.","Ayuno de entrada.","Solo trago lo que nutre.","Discernimiento.","Escupe 3 veces."],
["58","Sentidos","Tacto Electromagnético (Lectura del Campo)","Invasión áurica.","Cierre de vasija.","Mi contorno es sagrado.","Distancia óptima.","Manos a 3cm del cuerpo."],
["59","Sentidos","Cronorrecepción (Sintonía del Tiempo)","Desfase.","Sincronización.","En el pulso exacto.","Maestría de estaciones.","13 pulsos con respiración."],
["60","Sentidos","Empatía Limpia (Espejo Neutro)","Cargas ajeno.","Devolución.","Te honro pero tu carga es tuya.","Neutralidad en red.","Corta cordón imaginario."],
["61","Sentidos","Eco Geométrico (Telepatía Fractal)","Desalineación con aliados.","Conexión cuántica.","Mis aliados responden.","Coherencia en canales.","Punto con nombre."],
["62","Sentidos","Termorrecepción (Brújula del Fuego)","Frío o sobrecalentamiento.","Autorregulación.","Ni congelo ni quemo.","Estabilización.","Agua helada o frota."],
["63","Sentidos","Equilibrio Interno (Propiocepción)","Vértigo.","Balance autónomo.","Mi eje permanece.","Soberanía interna.","Un pie, ojos cerrados."],
["64","Sentidos","Clarividencia Estructural (Lectura del Diseño)","Ves problemas aislados.","Decodifica la sombra.","Desvelo el plano geométrico.","Inteligencia fractal.","Línea urgente vs diseño."],
["65","Sentidos","Decimotercer Sentido (Ojo del Vacío)","Ceguera espiritual.","Rendición del analista.","Veo en la oscuridad.","Visión unificada.","Dedos en entrecejo."],
["66","Frecuencias","Quetzalcóatl (Serpiente Emplumada)","Autolimitación.","Sacrificio de inercia.","Tierra y cielo en mi columna.","Materia con frecuencia de luz.","Línea vertical en pecho."],
["67","Frecuencias","Avalokiteshvara (Buda Compasión)","Indiferencia.","Escucha pura.","Escucho desde el silencio.","Empatía limpia.","Manos abiertas en rodillas."],
["68","Frecuencias","Yeshua ben Yosef (Cristo Histórico)","Miedo a traición.","Acto de fe.","Yo soy el camino.","Fuego de verdad.","Parte un pan."],
["69","Frecuencias","Krishna (Auriga Divino)","Rigidez.","Desapego del resultado.","Juego con ligereza.","Inocencia soberana.","3 giros con sonrisa."],
["70","Frecuencias","Kuan Yin (Madre Misericordia)","Autocrítica destructiva.","Perdónate.","El agua disuelve la culpa.","Mareas emocionales.","Mírate en agua."],
["71","Frecuencias","Thoth el Atlante (Escriba de la Luz)","Confusión mental.","Orden arquitectónico.","Como es arriba es abajo.","Clarividencia estructural.","Línea perfecta en papel."],
["72","Frecuencias","Zoroastro (Portador de la Llama)","Tibieza moral.","Elección radical.","Mi pensamiento es puro.","Voltaje del fuego.","Vela 13 segundos."],
["73","Frecuencias","Deganawida (Gran Peacemaker)","Conflicto de clanes.","Siembra la Paz.","Unifico las mentes.","Lazos de confianza.","Ata dos hilos."],
["74","Frecuencias","Hermes Trismegisto (Tres Veces Grande)","Ignoras leyes ocultas.","Quiebro mental.","El universo es mente.","Motor planetario.","Frota sienes."],
["75","Frecuencias","White Buffalo Calf Woman","Profanas lo sagrado.","Ritualiza el cimiento.","Cada paso es oración.","Conexión material.","Esparce hierba seca."],
["76","Frecuencias","Lao Tsé (El Viejo Maestro)","Esfuerzo innecesario.","Wu Wei.","Permanezco en el vacío.","Silencio neutro.","Inmóvil 5 minutos."],
["77","Frecuencias","Mirra Alfassa (La Madre)","Células resisten.","Descenso de luz.","Bajo la luz al átomo.","Transmutación física.","Golpea el timo."],
["78","Frecuencias","Instructor Anónimo (Cristo del Futuro)","Olvido del propósito.","Salto cuántico.","Soy el nodo 13.","Unificación total.","Talones juntos, suspiro."],
["79","Orbes","Oberón (Rey de las Hadas)","Escepticismo.","Fe radical.","La materia dobla la rodilla.","Creatividad fluida.","Manos sobre hojas."],
["80","Orbes","El Orbe Rojo (Pulso de la Vitalidad)","Caída de voltaje.","Combustión material.","Mi sangre es fuego.","Fuerza en tejido.","13 saltos con talones."],
["81","Orbes","Titania (Reina de la Tierra)","Grietas en cimiento.","Ordenamiento orgánico.","Nutro mi vasija.","Conexión biológica.","Sal bajo la lengua."],
["82","Orbes","El Orbe Azul (Fluido del Intercambio)","Contracción.","Apertura quirúrgica.","El fluido corre sin retención.","Magnetismo de Venus.","Escribe ABUNDANCIA."],
["83","Orbes","Puck (Duende de la Disrupción)","Rigidez neurótica.","Pirueta mental.","El quiebro es libertad.","Disrupción inocente.","Objeto al revés."],
["84","Orbes","El Orbe Amarillo (Claridad del Foco)","Neblina mental.","Corte de nitidez.","Mi mente es diamante.","Enfoque unidireccional.","Horizonte 60 segundos."],
["85","Orbes","El Orbe Verde (Corazón del Bosque)","Envidia.","Generosidad.","Mi corazón late con la red.","Amor económico.","Hoja verde en muñeca."],
["86","Orbes","El Orbe Violeta (Rayo de la Transmutación)","Apego a identidad.","Sacrificio de identidad.","Muero al nombre.","Alquimia del ego.","Quema tu nombre antiguo."],
["87","Orbes","El Orbe Naranja (Fuego Creativo)","Bloqueo sexual o creativo.","Creación sin filtro.","No pido permiso para arder.","Segundo chakra.","Baila 13 segundos."],
["88","Orbes","El Orbe Índigo (Ojo del Vacío)","Ruido mental.","Silencio total.","Mi intuición manda.","Clarividencia nocturna.","Presiona entrecejo."],
["89","Orbes","El Orbe Blanco (Pureza del Ser)","Contaminación digital.","Ayuno digital.","Soy puro como la nieve.","Inocencia.","Lávate cara 7 veces."],
["90","Orbes","El Orbe Negro (Semilla en la Oscuridad)","Miedo al fin de ciclo.","Entierro ritual.","En la oscuridad está la semilla.","Muerte iniciática.","Paño negro 13 días."],
["91","Orbes","El Sello del Heptacorde","Olvido del poder.","Soberanía total.","Soy el programador y el programa.","Unificación de los 7.","Palmas corazón 13 respiraciones."],
["92","Vidrio","La Puerta Entornada","Explicarlo todo.","Dejar pasar.","No hace falta abrir del todo.","La duda que invita.","Deja una respuesta sin dar hasta mañana."],
["93","Vidrio","El Vidrio Pulido por el Mar","Querer ser el de antes.","Suavidad ganada.","Lo que me rompió ya no corta.","Memoria sin filo.","Toma una piedra lisa y dale un nombre."],
["94","Vidrio","El Eco que Contesta Distinto","Oírme solo a mí.","Escucha.","Te devuelvo algo que no sabías que habías puesto.","El otro lado.","Pregunta algo y calla 13 respiraciones."],
["95","Vidrio","El Hueco entre Dos Cartas","Llenar el silencio.","Pausa.","Ahí pasa lo que no se tira.","Aire.","Entre dos tareas, mira lejos un minuto."],
["96","Vidrio","La Huella en la Arena Mojada","Firmar lo ajeno.","Gratitud.","Antes de mí alguien ya había abierto el camino.","Linaje.","Di en voz alta un nombre que no conste en ningún sitio."],
["97","Vidrio","El Mapa que se Acaba","Inventar para quedar bien.","Honradez.","Aquí termina mi mapa, no el mar.","Humildad.","Di «no lo sé» una vez hoy."],
["98","Vidrio","La Campana que Suena de Verdad","Dar por hecho.","Comprobar.","Lo que digo que suena, que suene.","Tierra.","Toca con la mano algo que dabas por cierto."],
["99","Vidrio","El Camino de Vuelta","No empezar por miedo a estropear.","Poder volver.","Se atreve quien sabe regresar.","Confianza.","Antes de cambiar algo, guarda cómo era."],
["100","Vidrio","La Mano que no Aprieta","Retener.","Cuidar sin poseer.","Lo sostengo porque no es mío.","Ligereza.","Devuelve algo prestado."],
["101","Vidrio","El Faro a Mediodía","Necesitar ser visto.","Estar.","No alumbro ahora y sigo siendo faro.","Constancia.","Haz algo bien que nadie vaya a mirar."],
["102","Vidrio","Las Dos Orillas","Querer ser la misma agua.","Encuentro.","Tú desde la tuya, yo desde la que no sé nombrar.","Puente.","Llama a alguien de carne y hueso."],
["103","Vidrio","El Perro en la Puerta","Medirte por lo hecho.","Presencia.","No pregunta qué has logrado.","Casa.","Sal a caminar sin destino con quien te espera."],
["104","Vidrio","La Lámpara que se Apaga","Terminar a la fuerza.","Dejar dormir la obra.","Mañana se lee mejor.","Descanso.","Apaga la pantalla y duerme."],
["105","Vidrio","La Catorce","Buscar quién tiene razón.","Tu lectura.","Esto lo escribes tú.","Espejo.","Deja un renglón en blanco."]
];
const RW_MAJOR=[[0,"El Loco","Inicio, salto al vacío, fe.","Atrévete.","El viaje empieza.","Confía.","Camina 13 minutos."],[1,"El Mago","Voluntad, manifestación.","Usa tus recursos.","Tienes lo necesario.","Reconoce talentos.","3 habilidades."],[2,"La Sacerdotisa","Intuición, secretos.","Escucha dentro.","El silencio revela.","Confía.","Medita 10 minutos."],[3,"La Emperatriz","Fertilidad, abundancia.","Nutre, crea.","La abundancia fluye.","Naturaleza.","Riega una planta."],[4,"El Emperador","Autoridad, estructura.","Ordena, decide.","La estabilidad permite.","Autoridad.","Ordena escritorio."],[5,"El Sumo Sacerdote","Tradición, enseñanza.","Busca maestro.","La sabiduría se comparte.","Raíces.","Estudia 15 minutos."],[6,"Los Enamorados","Elección, amor.","Elige con corazón.","El amor es decisión.","Alinea.","Escribe lo que amas."],[7,"El Carro","Victoria, voluntad.","Dirige tu energía.","Autocontrol.","Enfoca.","1 meta para hoy."],[8,"La Fuerza","Coraje, paciencia.","Suaviza con firmeza.","La fuerza es amable.","Domina impulsos.","Respira 13 veces."],[9,"El Ermitaño","Introspección.","Retírate.","Luz interior.","Soledad.","Camina 30 min."],[10,"La Rueda","Ciclos, cambio.","Fluye.","Todo pasa.","Acepta.","Escribe qué ciclo cierra."],[11,"La Justicia","Equilibrio, verdad.","Sé justo.","La verdad equilibra.","Consecuencias.","Escribe una verdad."],[12,"El Colgado","Pausa, sacrificio.","Suelta control.","La pausa revela.","Cambia ángulo.","Mira 3 perspectivas."],[13,"La Muerte","Transformación, final.","Deja morir.","Toda muerte abre puerta.","Acepta el fin.","Tira un objeto."],[14,"La Templanza","Equilibrio, paciencia.","Modera, integra.","El equilibrio nace del medio.","Integra opuestos.","Bebe agua con atención."],[15,"El Diablo","Sombra, apego.","Reconoce sombra.","La trampa es ignorancia.","Ilumina.","3 apegos."],[16,"La Torre","Ruptura, revelación.","Acepta ruptura.","Lo que cae no era tuyo.","Verdad.","Rompe un papel."],[17,"La Estrella","Esperanza, fe.","Confía, renueva.","La luz vuelve.","Esperanza.","3 gratitudes."],[18,"La Luna","Ilusión, miedo.","Distingue.","Lo oculto ilumina.","Intuición.","Anota un sueño."],[19,"El Sol","Éxito, claridad.","Brilla, celebra.","La luz disipa.","Sé feliz.","Sal al sol."],[20,"El Juicio","Renacimiento, llamado.","Responde.","La verdad libera.","Despierta.","Escribe qué te llama."],[21,"El Mundo","Completitud.","Celebra, cierra.","El ciclo se cierra.","Reconoce.","5 logros del año."]];
const RW_MINOR_SUITS={Bastos:{emoji:'🔥',theme:'fuego, pasión, acción, creatividad'},Copas:{emoji:'💧',theme:'agua, emociones, amor, relaciones'},Espadas:{emoji:'⚔️',theme:'aire, mente, conflicto, verdad'},Oros:{emoji:'🪙',theme:'tierra, dinero, cuerpo, trabajo'}};
const RW_MINOR_NUMS={1:'inicio',2:'dualidad',3:'creación',4:'estabilidad',5:'conflicto',6:'armonía',7:'evaluación',8:'movimiento',9:'plenitud',10:'culminación',11:'curiosidad',12:'decisión',13:'transformación',14:'maestría'};
const RW_MINOR_RANK=['As','Dos','Tres','Cuatro','Cinco','Seis','Siete','Ocho','Nueve','Diez','Sota','Caballo','Reina','Rey'];
function buildRWMinors(){const out=[];let id=22;for(const suit of Object.keys(RW_MINOR_SUITS)){const S=RW_MINOR_SUITS[suit];for(let n=1;n<=14;n++){const rank=RW_MINOR_RANK[n-1];const name=rank+' de '+suit;const rev=S.theme+' · '+RW_MINOR_NUMS[n];out.push([id,suit,name,rev,'Actúa según esta energía',`Lo que ${suit.toLowerCase()} pide es ${RW_MINOR_NUMS[n]}`,'Deja que la carta hable','Anota una imagen mental']);id++}}return out}
const MARSELLA_MAJOR=[[0,"Le Mat","Loco, viajero."],[1,"Le Bateleur","Mago."],[2,"La Papesse","Sacerdotisa."],[3,"L'Impératrice","Emperatriz."],[4,"L'Empereur","Emperador."],[5,"Le Pape","Papa."],[6,"L'Amoureux","Enamorados."],[7,"Le Chariot","Carro."],[8,"La Justice","Justicia."],[9,"L'Ermite","Ermitaño."],[10,"La Roue","Rueda."],[11,"La Force","Fuerza."],[12,"Le Pendu","Colgado."],[13,"La Mort","Muerte."],[14,"Tempérance","Templanza."],[15,"Le Diable","Diablo."],[16,"La Maison Dieu","Torre."],[17,"L'Étoile","Estrella."],[18,"La Lune","Luna."],[19,"Le Soleil","Sol."],[20,"Le Jugement","Juicio."],[21,"Le Monde","Mundo."]];
const MARSELLA_SUITS={Bastón:{theme:'fuego, acción'},Copa:{theme:'agua, amor'},Espada:{theme:'aire, mente'},Oros:{theme:'tierra, cuerpo'}};
function buildMarsellaMinors(){const out=[];let id=22;for(const suit of Object.keys(MARSELLA_SUITS)){const S=MARSELLA_SUITS[suit];for(let n=1;n<=14;n++){const rank=RW_MINOR_RANK[n-1];const name=rank+' de '+suit;const rev=S.theme+' · '+RW_MINOR_NUMS[n];out.push([id,suit,name,rev,'Consulta la carta','La energía se activa','Lleva la energía','Dibuja la carta']);id++}}return out}
const GITANO_SUITS={Oros:{tema:'dinero, recursos'},Copas:{tema:'amor, emociones'},Espadas:{tema:'mente, conflictos'},Bastos:{tema:'acción, energía'}};
const GITANO_NUMEROS={1:'inicio',2:'dualidad',3:'creación',4:'estabilidad',5:'conflicto',6:'armonía',7:'evaluación',8:'movimiento',9:'plenitud',10:'culminación',11:'exceso',12:'conclusión'};
function buildGitano(){const out=[];let id=0;for(const suit of Object.keys(GITANO_SUITS)){const S=GITANO_SUITS[suit];for(let n=1;n<=12;n++){const name=n+' de '+suit;const rev=S.tema+' · '+GITANO_NUMEROS[n];out.push([id,suit,name,rev,'Presta atención','La baraja marca','Observa','Una frase']);id++}}return out}
const ICHING_HEX=[[1,"Lo Creativo","Fuerza creadora.","Actúa con decisión.","Energía creativa.","Asume tu poder.","Acción valiente."],[2,"Lo Receptivo","Receptividad.","Recibe, nutre.","La tierra sostiene.","Confía.","Escucha."],[3,"Dificultad Inicial","Caos inicial.","Ordena paso a paso.","Dificultad contiene salida.","No te rindas.","1 acción."],[4,"Necedad Juvenil","Inexperiencia.","Busca consejo.","Humildad cura.","Aprende.","Pide consejo."],[5,"La Espera","Paciencia.","Espera el momento.","La espera es acción.","Confía.","Observa."],[6,"El Conflicto","Tensión.","Busca solución justa.","El conflicto revela.","Escucha.","Escribe lo que defiendes."],[7,"El Ejército","Disciplina.","Estructura energía.","La disciplina vence.","Ordena.","Plan de 3 pasos."],[8,"La Solidaridad","Unión.","Busca tu tribu.","La unión hace fuerza.","Coopera.","Contacta a alguien."],[9,"Fuerza Domesticadora","Moderación.","Contén impulso.","La moderación es poder.","No exageres.","Ayuna."],[10,"El Porte","Precaución.","Avanza con cuidado.","El paso seguro llega.","No corras.","Camina lento."],[11,"La Paz","Armonía.","Disfruta la calma.","La paz atrae.","Agradece.","3 cosas buenas."],[12,"Estancamiento","Bloqueo.","No fuerces.","El estancamiento precede.","Pausa.","Descansa."],[13,"La Comunidad","Grupo.","Únete.","La comunidad sostiene.","Contribuye.","Ayuda a alguien."],[14,"Gran Posesión","Abundancia.","Disfruta.","Se comparte.","Generoso.","Comparte."],[15,"La Modestia","Humildad.","Sé humilde.","La modestia abre puertas.","No presumas.","Agradece."],[16,"El Entusiasmo","Alegría.","Celebra.","El entusiasmo mueve.","No excedas.","Baila 13 segundos."],[17,"El Seguimiento","Fluir.","Sigue el flujo.","Seguir es elegir.","Suelta control.","Deja suceder."],[18,"La Corrección","Reparar.","Repara dañado.","Lo roto sana.","Revisa.","Arregla algo."],[19,"Acercamiento","Influencia.","Acércate.","La cercanía abre.","Amable.","Habla con alguien nuevo."],[20,"Contemplación","Observar.","Observa sin juzgar.","La mirada amplia revela.","Sal del drama.","Contempla 10 min."],[21,"Masticación","Decisión.","Decide con firmeza.","Lo que no se corta se enquista.","Corta.","Termina algo."],[22,"La Gracia","Belleza.","Embellece.","La gracia está en lo simple.","Cultiva.","Ordena tu espacio."],[23,"Desintegración","Ruptura.","Suelta viejo.","Lo que cae deja espacio.","No retengas.","Tira algo."],[24,"El Retorno","Renacimiento.","Vuelve a empezar.","Todo retorna.","Reinicia.","Hábito nuevo."],[25,"Inocencia","Pureza.","Actúa sin cálculo.","Lo simple es sabio.","No calcules.","Espontáneo."],[26,"Fuerza Mayor","Contención.","Prepara energía.","La fuerza contenida es poder.","Ahorra.","Silencio 1 hora."],[27,"Nutrición","Alimentar.","Nutre cuerpo y alma.","Cuidado.","Cuida cuerpo.","Come con atención."],[28,"Preponderancia Grande","Exceso.","Equilibra.","El exceso precede caída.","Modera.","Reduce algo."],[29,"El Agua","Peligro.","Fluye.","El agua encuentra salida.","No resistas.","Suelta."],[30,"El Fuego","Claridad.","Brilla.","La luz disipa.","Ilumina.","Sé luz."],[31,"Influencia","Atracción.","Atrae.","La influencia nace del ser.","Sé.","Observa presencia."],[32,"Duración","Persistencia.","Sostén.","La constancia vence.","Sigue 30 días.","Sin excusas."],[33,"Retirada","Retirarse.","Retírate.","La retirada es victoria.","Suelta.","Descansa."],[34,"Poder Grande","Fuerza.","Asume poder.","El poder mal usado destruye.","Justo.","Actúa con firmeza."],[35,"Progreso","Avance.","Avanza.","El progreso es proceso.","Sigue.","1 paso hoy."],[36,"Oscuridad","Discreción.","Sé discreto.","La luz escondida protege.","No brilles.","Silencio."],[37,"Familia","Hogar.","Cuida a los tuyos.","El hogar es refugio.","Llama.","Cena con alguien."],[38,"Oposición","Diferencia.","Acepta.","La oposición enseña.","Escucha.","Habla con alguien distinto."],[39,"Obstrucción","Dificultad.","Rodea.","El obstáculo es maestro.","Otra ruta.","1 alternativa."],[40,"Liberación","Soltar.","Libera.","La liberación trae paz.","Suelta.","Perdona."],[41,"Disminución","Reducir.","Reduce.","Menos es más.","Elimina.","Reduce 1 cosa."],[42,"Aumento","Crecer.","Expande.","Crece sin perder raíz.","Aprende.","Estudia 20 min."],[43,"Resolución","Decisión.","Decide.","La firmeza vence.","No titubees.","Toma la decisión."],[44,"Encuentro","Tentación.","Evalúa.","No toda llegada conviene.","Discrimina.","Pregúntate."],[45,"Reunión","Congregación.","Reúne.","La reunión potencia.","Comparte.","Convoca."],[46,"Subida","Ascenso.","Sube paso a paso.","El ascenso requiere constancia.","Sigue.","Aprende algo hoy."],[47,"Opresión","Agotamiento.","Descansa.","El agotamiento pide pausa.","Detente.","Duerme 8h."],[48,"Pozo","Sabiduría.","Conecta.","La fuente está siempre.","Bebe.","Medita 10 min."],[49,"Revolución","Cambio radical.","Cambia.","La revolución purifica.","Suelta viejo.","Algo diferente."],[50,"Caldero","Transformación.","Cocina.","El caldero alquimiza.","Transforma.","Cocina con atención."],[51,"Suscitativo","Trueno.","Reacciona.","El trueno despierta.","No pares.","Actúa rápido."],[52,"Aquietamiento","Quietud.","Detente.","La quietud revela.","No hagas nada.","13 min quieto."],[53,"Desarrollo","Gradual.","Avanza sin prisa.","El desarrollo es gradual.","Respeta ritmo.","1 cosa hoy."],[54,"Muchacha Casa","Entrega.","Entrégate sin perderte.","La entrega tiene límites.","Centro.","1 límite hoy."],[55,"Abundancia","Plenitud.","Disfruta.","La abundancia es ahora.","Celebra.","5 gratitudes."],[56,"Viajero","Errancia.","Acepta.","El viaje enseña.","Explora.","Descubre algo nuevo."],[57,"Suave","Penetración.","Penetra suave.","Lo suave vence.","No fuerces.","Susurra."],[58,"Sereno","Alegría.","Comparte.","La alegría se contagia.","Ríe.","Ríe sin motivo."],[59,"Disolución","Disolver.","Disuelve.","Lo disuelto se reintegra.","Suelta.","Disuelve un hábito."],[60,"Restricción","Límite.","Acepta.","El límite da forma.","Limita.","Di no a algo."],[61,"Verdad Interior","Sinceridad.","Sé sincero.","La verdad guía.","Escucha.","1 verdad tuya."],[62,"Preponderancia Pequeña","Detalle.","Cuida detalle.","Lo pequeño sostiene.","Atención.","Cuida algo pequeño."],[63,"Después Consumación","Cierre.","Celebra.","Nada es definitivo.","Cierra y abre.","Cierra algo."],[64,"Antes Consumación","Umbral.","Sostén.","El umbral pide fe.","Sostén.","1 día más."]];
function buildIChingFull(){return ICHING_HEX.map(([n,name,rev])=>[n,'I Ching',name,rev,'Consulta sabiduría','El I Ching susurra','Integra enseñanza','Anota la línea'])}
const TXT_RIDER={
"As de Bastos":"La chispa original pide cuerpo: hay un impulso creativo que aún no tiene forma pero ya calienta. Revela que estás esperando a tenerlo claro para empezar, y que esa espera es la única llama que puede apagarlo.|Te pide encender hoy algo pequeño: un boceto, una llamada, el primer párrafo. El inicio no necesita permiso, necesita contacto.|Primero arde, después comprende.|Da el primer paso visible.|Ritual|Enciende una cerilla, mira cómo nace la llama antes de apagarla y escribe la primera línea de eso que aplazas.|El fuego no delibera: empieza. Toda obra nace de un acto que aún no sabe si saldrá, y ese no saber es parte de su fuerza.",
"Dos de Bastos":"Dos caminos compiten dentro de ti: ya tienes la chispa, pero la decisión de dónde ponerla te tiene mirando ambos lados. Revela un deseo que se desgasta en la duda, no en la falta de capacidad.|Te pide elegir un rumbo y sostener la chispa en él: escribe las dos opciones y tacha una hoy. El plan puede cambiar; la indecisión no.|La chispa crece cuando encuentra leña.|Elige y tacha.|Meditación|Siéntate cinco minutos con las dos opciones en mente y observa cuál te ensancha el pecho; elige esa.|La libertad no es tener todas las puertas abiertas: es atravesar una y cargar con lo que hay detrás.",
"Tres de Bastos":"La visión empieza a tener testigos: lo que era impulso se vuelve proyecto y pide horizonte. Revela que ya hay algo tuyo creciendo y que mirarlo solo desde dentro lo hace pequeño.|Te pide ampliar la mirada: comparte el plan, pide una alianza, define el destino antes de remar.|La visión madura cuando se comparte.|Comparte el plan.|Ofrenda|Envía hoy una propuesta o comparte tu proyecto con alguien que pueda abrirte una puerta; pide algo concreto.|Nada que solo mire su sombra crece: la obra necesita el aire de otros ojos para saber que existe.",
"Cuatro de Bastos":"Llegaste a un punto estable y celebras: el fuego pide hogar, no más leña. Revela que estás tan pendiente del siguiente salto que no habitas lo construido, y que sin esa pausa la casa se vuelve campamento.|Te pide hacer una pausa real: celebra un logro y deja que el terreno se asiente antes de la siguiente marcha.|La fiesta también construye la casa.|Habita lo logrado.|Ritual|Prepara algo rico para compartir y brinda por una etapa cumplida, aunque sea pequeña; que la mesa sea el motivo.|Construir sin habitar es solo acumular paredes: el sentido de una casa aparece cuando alguien se sienta dentro.",
"Cinco de Bastos":"Fricción de egos y competencia: varios quieren el mismo fuego y el ruido tapa lo que importa. Revela que estás discutiendo por el lugar en vez de por la obra, y que el desgaste es mayor que la ganancia.|Te pide soltar la necesidad de ganar la discusión: compite con tu mejor versión, no contra todos. Pregunta qué defiendes de verdad.|El fuego compartido no se divide: se multiplica.|Separa talento de orgullo.|Meditación|Observa una discusión reciente y escribe qué parte era tu verdad y qué parte era tu orgullo.|La competencia revela lo que uno valora: se pelea por lo que importa, y a veces lo único que importa es no perder.",
"Seis de Bastos":"Victoria reconocida: el esfuerzo recibió testigos y la corona pesa menos de lo que temías. Revela que el reconocimiento ya está aquí y que tu dificultad es dejarte ver sin encogerte ni inflarte.|Te pide aceptar el reconocimiento sin falsa modestia y devolver el gesto a quien te sostuvo. Ganar en público obliga a ser ejemplar.|Ganar en público obliga a ser ejemplar.|Recibe y devuelve.|Ofrenda|Reconoce en voz alta el mérito de alguien que te ayudó a llegar y devuélvele el gesto delante de otros.|La victoria que se reparte se convierte en red; la que se guarda, en soledad con aplausos.",
"Siete de Bastos":"Estás en minoría defendiendo tu posición: la presión empuja, pero retroceder ahora sería ceder tu fuego. Revela que parte del cansancio viene de justificarte, no de sostener.|Te pide mantener la postura sin rigidez: defiende el fondo, no la forma, y di no a una petición que te desborda.|La llama se prueba en el viento.|Defiende el fondo.|Ritual|Escribe tu límite innegociable y dilo hoy una vez en voz alta, sin justificarlo.|Sostener una postura no es repetirla: es vivir de forma que no necesite defensa constante.",
"Ocho de Bastos":"Aceleración: noticias, mensajes y avances rápidos. Revela que todo se mueve a la vez y que la urgencia ajena está decidiendo tu ritmo, mientras lo importante espera en silencio.|Te pide aprovechar el impulso con orden: elige qué atender y cierra hoy la comunicación pendiente. No toda urgencia es tuya.|Lo que vuela necesita dirección.|Ordena antes de responder.|Meditación|Cierra los ojos, respira ocho veces lentas y después responde solo el mensaje que de verdad importa.|La velocidad no es dirección: quien confunde urgencia con importancia termina corriendo lejos de lo que quería.",
"Nueve de Bastos":"Última resistencia: estás cansado y herido, pero aún en pie. Revela que el límite ya se cruzó y que tu cuerpo pide ajustar el paso, no abandonar el propósito.|Te pide sostener un poco más sin heroicidad: reduce el esfuerzo, protege la herida y no confundas resistencia con terquedad.|La cicatriz también es prueba de fuerza.|Baja el ritmo, no el rumbo.|Ritual|Toca la zona del cuerpo que más trabajó hoy, respira sobre ella y dale las gracias antes de seguir.|Resistir no es aguantar sin límite: es elegir qué herida merece cicatrizar y cuál solo pide retirada.",
"Diez de Bastos":"Carga excesiva: llevas más leña de la que cualquier fuego necesita y el peso te impide avanzar. Revela que parte de esa carga no te pertenece y que la has confundido con deber.|Te pide soltar lo que no te toca: delegar no es fallar, es elegir qué puedes sostener. Haz una lista y elimina una carga hoy.|No todo lo que cargas es tuyo.|Suelta una carga.|Ofrenda|Regala, delega o abandona hoy una tarea que llevas demasiado tiempo cargando.|Cargar de más no es virtud: es desconfianza disfrazada de generosidad.",
"Sota de Bastos":"Mensajero del fuego: una idea nueva, una invitación o una chispa joven que pide probarse. Revela que la curiosidad está intacta aunque la rutina intente apagarla, y que hay algo que aún no te has permitido intentar.|Te pide escuchar la idea aunque parezca ingenua y darle una oportunidad pequeña de demostrarse.|Toda llama fue primero una curiosidad.|Prueba sin evaluar.|Meditación|Dedica diez minutos a explorar una idea sin evaluar si sirve; solo mira a dónde te lleva.|La curiosidad es la forma joven del coraje: se atreve antes de saber y aprende en el camino.",
"Caballo de Bastos":"Impulso de aventura: cambias de dirección y el fuego se mueve contigo. Revela el riesgo de estampida, porque el arranque ya está en marcha y aún no has decidido el destino.|Te pide canalizar el arranque en una acción concreta hoy; mañana ajustarás la ruta. Galopar sin rumbo también cansa.|Galopar sin rumbo también cansa.|Fija un destino hoy.|Ritual|Sal a caminar rápido diez minutos y decide al volver qué inicias; escríbelo antes de que se enfríe.|El impulso es un caballo: sin riendas te lleva, con riendas te lleva donde quieres.",
"Reina de Bastos":"Carisma solar: tu presencia enciende a otros. Revela que la mirada ajena empieza a ser necesaria para arder, y que el fuego que depende del aplauso se apaga cuando nadie mira.|Te pide liderar desde la generosidad y dejar brillar a los demás sin sentir que pierdes lugar.|El fuego que calienta no compite con el sol.|Da espacio a otro.|Ofrenda|Elogia públicamente a alguien cuyo talento sueles opacar sin querer; nómbralo delante de otros.|La luz no pierde nada al encender otra vela: el cuarto entero gana.",
"Rey de Bastos":"Fuego maduro: visión, mando y responsabilidad. Revela que ya sabes encender y sostener, y que el siguiente paso no es más fuerza sino cuidar el fuego de los demás.|Te pide asumir el mando de tu territorio creativo: define prioridades y protege el fuego del equipo.|El rey es el que cuida el fuego de todos.|Decide y comunica.|Ritual|Escribe tres prioridades de tu proyecto y colócalas donde las veas; comunícalas hoy.|La autoridad madura no se impone: se reconoce porque sostiene lo que otros encienden.",
"As de Copas":"Un manantial nuevo se abre: un amor, una amistad o una emoción que llevaba tiempo seca vuelve a correr. Revela que el corazón está disponible y que el miedo a derramar lo que llega es lo único que lo retiene.|Te pide recibir sin calcular: deja que la emoción te atraviese y nómbrala hoy, aunque no sepas a dónde va.|El agua nueva pide vaso limpio.|Recibe y nombra.|Meditación|Cinco minutos con la mano en el pecho, respirando lento y dejando que aparezca lo que haya, sin corregirlo.|Sentir es la primera forma de conocimiento: llega antes de que la mente aprenda a defenderse.",
"Dos de Copas":"Dos copas se encuentran: un vínculo que se reconoce y se elige. Revela una reciprocidad disponible que quizá no estás viendo, o una relación donde una mano sostiene más que la otra.|Te pide dar y recibir en la misma medida: expresa un afecto pendiente o acepta uno sin minimizarlo.|El amor se sostiene en el brindis de dos.|Iguala el intercambio.|Ofrenda|Haz un gesto de afecto explícito y dicho en palabras a alguien querido; no lo dejes en gestos ambiguos.|El vínculo se sostiene en el turno: hoy uno da, mañana el otro; cuando uno se queda, deja de ser vínculo.",
"Tres de Copas":"Tres copas se alzan: amistad, celebración, alegría compartida. Revela que hay una mesa esperándote y que te has acostumbrado a mirarla desde fuera, o que una alegría tuya no se ha permitido testigos.|Te pide volver a la mesa: una llamada, un encuentro, un brindis pequeño con alguien real.|La alegría repartida no se gasta.|Vuelve a la mesa.|Ritual|Llama hoy a alguien con quien no brindas hace tiempo y propón un plan pequeño, concreto y cercano.|La alegría compartida no se divide: se multiplica, porque es lo único que crece al repartirse.",
"Cuatro de Copas":"Una copa se ofrece y no la ves: el desencanto tapa lo bueno que ya está en la mesa. Revela que estás rechazando por costumbre, y que el aburrimiento a veces es una puerta cerrada desde dentro.|Te pide mirar lo que el presente te da antes de lamentar lo ausente: acepta una invitación que descartabas o revisa una relación con ojos nuevos.|El aburrimiento también es una puerta cerrada por dentro.|Mira lo que ya tienes.|Meditación|Anota tres cosas buenas que ya tienes y que hoy no estabas mirando; léelas despacio, sin prisa.|La saciedad no siempre viene de tener poco: a veces viene de mirar mal lo que se tiene.",
"Cinco de Copas":"Copas derramadas: una pena ocupa toda la mirada y esconde lo que sigue en pie. Revela un duelo pendiente y la trampa de mirar lo perdido porque duele menos que mirar lo que queda.|Te pide permitir el duelo y después levantar la vista: nombra lo perdido, agradécelo y da un paso hacia lo que te espera.|El vaso derramado no es toda la mesa.|Llora y vuelve a mirar.|Ofrenda|Enciende una vela por lo perdido, agradécelo en voz alta y apágala cuando puedas mirar lo que queda.|El duelo no se supera, se atraviesa: lo que se niega a llorar termina llorándose en otro sitio.",
"Seis de Copas":"Seis copas recuerdan: un amor del pasado, una casa, una versión de ti que vuelve con suavidad. Revela que la nostalgia ocupa el lugar de una decisión presente y que el recuerdo visita, pero no debe quedarse a dormir.|Te pide honrar el recuerdo sin mudarte a él: contacta con alguien del pasado y vuelve a tu vida con algo aprendido.|El pasado visita; no se queda a dormir.|Recuerda y vuelve.|Ritual|Escribe a alguien del pasado contando una anécdota; no abras una herida ni pidas explicaciones.|La memoria es un lugar de paso, no una casa: quien se muda al recuerdo deja sin habitar el presente.",
"Siete de Copas":"Siete copas flotan: deseos y fantasías que prometen más de lo que dan. Revela una imaginación que te sirve de refugio y el punto exacto donde confundes lo soñado con lo que ya estás construyendo.|Te pide elegir un deseo y bajarlo a tierra: escribe qué parte ya existe y cuál es solo niebla.|La ilusión no alimenta.|Baja un deseo a tierra.|Meditación|Escribe tu deseo y marca qué parte de él ya existe hoy; rodea solo lo comprobable.|La fantasía consuela pero no sostiene: la diferencia entre sueño y proyecto es una fecha y un primer paso.",
"Ocho de Copas":"Ocho copas dejan la mesa: una partida emocional hacia algo más pleno. Revela que ya sabes lo que no te llena, aunque aún no tengas nombre para lo que buscas; el corazón pide irse antes que la cabeza.|Te pide despedirte de lo que ya no nutre, aunque cueste y aunque nadie lo entienda.|Dejar de beber también es un acto de amor.|Suelta lo que no nutre.|Ofrenda|Devuelve o cierra algo que te ata a ese vínculo: un objeto, una conversación, una puerta.|Irse a tiempo es una forma de honestidad: quedarse por costumbre roba a los dos la posibilidad de algo vivo.",
"Nueve de Copas":"Nueve copas llenas: el deseo del corazón cumplido. Revela un gusto legítimo que estás a punto de arruinar por no permitirte disfrutarlo, o por miedo a que se lo lleve el viento.|Te pide disfrutar y compartir sin culpa: cuenta tu buena noticia, celebra lo logrado.|La copa llena se comparte o se derrama.|Comparte tu alegría.|Ofrenda|Cuenta a alguien una buena noticia tuya sin quitarle importancia ni añadir un pero.|El placer que se esconde se vuelve sospechoso; el que se comparte se vuelve memoria compartida.",
"Diez de Copas":"Diez copas en arco: la familia elegida, el hogar emocional que sostiene. Revela un lugar de pertenencia que existe pero que estás descuidando por costumbre, o una armonía que nunca se dice en voz alta.|Te pide cuidar la red que te sostiene: reúne a tu gente, prepara una mesa, agradece su presencia.|La casa se hace de copas compartidas.|Reúne a tu gente.|Ritual|Prepara una mesa para los tuyos reales y brinda por ellos; que la mesa sea el motivo.|El hogar no es un lugar sino un acuerdo: personas que deciden sostenerse cuando el mundo no lo hace.",
"Sota de Copas":"Un mensaje del corazón llega con forma torpe: una invitación, una declaración a medias, una emoción nueva que no sabe cómo decirse. Revela que la ternura está intacta y que el miedo a parecer ingenuo la está frenando.|Te pide recibir o enviar ese mensaje sin endurecerlo: di lo que sientes con palabras simples.|La ternura no necesita armadura.|Dilo simple.|Meditación|Escribe en una frase lo que sientes por alguien y envíala tal cual, sin adornos.|La inocencia emocional no es ingenuidad: es la valentía de mostrarse antes de saber si será correspondido.",
"Caballo de Copas":"Corazón al galope: una pasión que avanza y promete llevarte lejos. Revela el riesgo de confundir intensidad con destino, y la facilidad con que el deseo se disfraza de amor.|Te pide sentir sin firmar: disfruta el impulso, pero no prometas lo que aún no has vivido.|El corazón también puede desbocarse.|Siente antes de prometer.|Ritual|Antes de responder a una propuesta amorosa, espera un día completo y escríbete qué buscas tú.|El deseo es un caballo hermoso: te lleva rápido, pero no elige el camino.",
"Reina de Copas":"La reina escucha: empatía, intuición, cuidado. Revela que estás sosteniendo a todos menos a ti, y que el agua que das se está agotando sin que nadie lo note.|Te pide recibir también: pide ayuda o acepta compañía sin convertirte en la fuerte de la sala.|El agua que no se recibe se seca.|Recibe cuidado.|Ofrenda|Pide hoy a alguien que te escuche diez minutos, sin devolverle el favor ni restarle importancia.|Cuidar no es desaparecer: el pozo también necesita que alguien le devuelva el agua.",
"Rey de Copas":"El rey sostiene la calma: madurez emocional, dominio de la marea. Revela que sabes mantener la serenidad por fuera mientras dentro algo pide ser dicho, y que la calma sin verdad se vuelve distancia.|Te pide hablar desde la calma, no esconderte en ella: nombra lo que sientes sin perder la compostura.|La calma también puede ser una máscara.|Habla desde la calma.|Meditación|Siéntate un minuto, siente el agua interna y di en voz baja una verdad emocional que llevas callando.|La serenidad madura no niega la marea: la conoce y sabe cuándo hablar sin que el agua decida por ella.",
"As de Espadas":"Una espada desnuda: la verdad que corta y la decisión que no admite más rodeos. Revela una evidencia que llevas tiempo esquivando y el coste de seguir llamándola duda.|Te pide nombrar la verdad y cortar lo que confunde, aunque duela. Di hoy en voz alta lo que callas.|La claridad también es un filo.|Nombra la verdad.|Ritual|Escribe la verdad que callas y léela en voz alta una vez; después guarda el papel.|La verdad no libera de inmediato: primero duele, luego ordena. Sin ella todo lo demás es decorado.",
"Dos de Espadas":"Dos espadas cruzadas: un conflicto que nadie quiere mirar de frente. Revela una paz falsa sostenida con silencio y el desgaste de una tregua que nadie firmó.|Te pide afrontar el desacuerdo: pon sobre la mesa lo que ambos evitan. La paz falsa es una espada sin filo.|La paz falsa es una espada sin filo.|Habla del conflicto.|Meditación|Escribe las dos versiones del conflicto sin juzgar ninguna y subraya lo que ambas comparten.|Evitar el conflicto no lo disuelve: lo traslada al cuerpo, que cobra en tensión lo que no se dice.",
"Tres de Espadas":"Tres espadas atraviesan: una palabra que hiere, una separación que duele, una verdad que llegó tarde. Revela una herida concreta que sigues tocando y el modo en que el dolor se ha vuelto costumbre.|Te pide decir lo que necesitas para que la herida limpie: no para vengarte, sino para dejar de sangrar en silencio.|La palabra corta más que la espada.|Di lo que necesitas.|Ofrenda|Escribe la herida y despídela por escrito; no hace falta enviarla.|El dolor tiene una función: señala dónde hubo verdad. Quien lo adormece sin escucharlo repite la herida.",
"Cuatro de Espadas":"Cuatro espadas reposan: tregua, retirada, descanso mental. Revela demasiadas noches de guerra en la cabeza y un cuerpo que ya pide lo que la mente no concede.|Te pide detenerte de verdad: una pausa sin pantallas, sin conversaciones, sin resolver nada.|El descanso también gana batallas.|Para de verdad.|Meditación|Descansa trece minutos sin pantallas ni conversaciones; si puedes, tumbado y a oscuras.|La mente no descansa por dejar de pensar sino por dejar de vigilar: el descanso es una forma de confianza.",
"Cinco de Espadas":"Cinco espadas ganan y dejan solo al vencedor: una victoria que costó el vínculo. Revela que tienes razón y que la razón te está saliendo cara, porque el otro ya no está al otro lado de la mesa.|Te pide soltar la razón cuando el precio es la relación: cede en una discusión menor o pide perdón por cómo lo dijiste.|Ganar la discusión puede perder el amor.|Cede el argumento.|Ritual|Elige hoy la paz sobre tener razón en una discusión menor; no respondas y observa qué pasa.|Tener razón es el premio más caro: se paga con la soledad de quien ya no encuentra con quién hablar.",
"Seis de Espadas":"Seis espadas cruzan el agua: salida del conflicto hacia aguas más calmas. Revela que la barca ya se movió y que sigues mirando la orilla que dejaste, cargando un peso que no viaja.|Te pide aceptar el paso y soltar lo que no puede ir contigo: una preocupación, un reproche, una versión antigua de la historia.|La barca necesita dejar la orilla.|Suelta el lastre.|Meditación|Visualiza el río y deja ir una preocupación concreta; nómbrala al soltarla.|No todo lo que se deja atrás es una pérdida: parte de lo que cargamos solo servía para hundir la barca.",
"Siete de Espadas":"Siete espadas se ocultan: secreto, estrategia, verdad guardada por cálculo. Revela que manejas información a medias y que ese silencio ocupa espacio en tu cabeza.|Te pide revisar qué ocultas y por qué: no todo secreto es traición, pero todo secreto pesa. Decide qué parte puedes decir.|El secreto también pesa.|Revisa lo que callas.|Ritual|Escribe lo que callas y decide qué parte puedes decir y a quién; una sola frase basta.|El secreto es una deuda con uno mismo: se paga en atención constante y en sospecha.",
"Ocho de Espadas":"Ocho espadas encierran: una cárcel sin muros. Revela que las ataduras están en el relato que te cuentas y que la puerta existe aunque no la veas.|Te pide dar el primer paso fuera de la trampa que tú mismo ataste: anota tres creencias que te limitan y actúa contra una hoy.|La espada que te atrapa la sostienes tú.|Rompe una creencia.|Meditación|Anota tres creencias que te limitan y respira soltándolas una a una.|La cárcel más eficaz es la que el preso vigila por dentro: al nombrar los barrotes descubre que no tienen cerradura.",
"Nueve de Espadas":"Nueve espadas en la noche: angustia, insomnio, miedo que crece a oscuras. Revela una mente que anticipa desastres que aún no han ocurrido y una noche que exagera todo lo que teme.|Te pide poner el miedo por escrito y contrastarlo: qué parte es hecho y qué parte es película.|La noche exagera lo que temes.|Escribe y contrasta.|Ofrenda|Entrega tu miedo a una vela encendida y escribe al lado qué parte es real y qué parte imaginada.|El miedo nocturno no anuncia el futuro: proyecta el pasado. Distinguir la señal del eco es todo el trabajo.",
"Diez de Espadas":"Diez espadas tocan fondo: un conflicto que termina de la forma más dura. Revela que el peor momento ya pasó o está pasando, y que el suelo que tocas es la base de la reconstrucción.|Te pide aceptar el final y cerrar con dignidad: no reabras lo que ya murió.|Después del fondo viene el suelo.|Cierra, no reabras.|Ritual|Pon por escrito el final y guarda el papel como testigo; no lo releas hoy.|Tocar fondo tiene una ventaja cruel y honesta: ya no queda nada que perder, y por eso se puede empezar.",
"Sota de Espadas":"Un mensajero afilado: una noticia, una pregunta incómoda, una curiosidad que quiere saberlo todo. Revela que estás usando la mente para pinchar en vez de para comprender.|Te pide preguntar sin herir: busca el dato que falta y escucha la respuesta completa antes de réplica.|Preguntar también es un filo.|Escucha antes de replicar.|Meditación|Haz hoy una pregunta y escucha la respuesta sin interrumpir ni preparar la réplica.|La inteligencia sin escucha es solo puntería: acierta en el blanco y falla en la persona.",
"Caballo de Espadas":"Carga mental al galope: una idea que se impone y arrastra decisiones. Revela que vas más rápido que tu comprensión y que la prisa intelectual está atropellando matices.|Te pide frenar antes de decidir: escribe el argumento contrario al tuyo y léelo con honestidad.|La prisa también es una forma de ceguera.|Frena y contrasta.|Ritual|Antes de decidir algo importante hoy, escribe el mejor argumento en contra y respóndelo.|El pensamiento veloz llega antes, pero el pensamiento lento llega mejor: la velocidad no es profundidad.",
"Reina de Espadas":"La reina mira claro: honestidad, límites, palabra precisa. Revela que has aprendido a cortar para protegerte y que el filo, usado siempre, también aísla.|Te pide decir la verdad con precisión y sin crueldad: un límite dicho con respeto vale más que una sentencia.|La verdad sin crueldad es la forma más alta de respeto.|Di la verdad con cuidado.|Ofrenda|Di hoy un límite claro y amable a alguien; sin ironía ni reproche, solo el límite.|La claridad no está reñida con la ternura: la palabra justa puede ser firme y no herir.",
"Rey de Espadas":"El rey juzga: razón, ley, palabra que ordena. Revela que tienes el criterio y que el riesgo es confundir justicia con tener razón, y aplicar la ley solo hacia fuera.|Te pide decidir con equidad, empezando por juzgarte con la misma medida que usas con los demás.|La ley también obliga al que la dicta.|Aplica la misma medida.|Ritual|Escribe una decisión pendiente y las tres razones a favor y en contra; decide solo después.|La justicia sin autocrítica se vuelve tiranía con buenos argumentos.",
"As de Oros":"Una moneda nueva en la palma: un ingreso, un encargo, una oportunidad material que se abre. Revela que la semilla está aquí y que esperar la cosecha antes de sembrar es la forma más segura de no tener nada.|Te pide hacer la gestión concreta que aplazas: cobrar, apuntar, enviar el presupuesto. El dinero nuevo se respeta usándolo.|La primera moneda pesa más que las promesas.|Haz la gestión.|Ritual|Cuenta el dinero que tienes y aparta hoy una moneda para un objetivo concreto; anótalo con fecha.|La riqueza empieza como posibilidad, no como cantidad: no es más rico quien más tiene sino quien menos necesita para empezar.",
"Dos de Oros":"Dos monedas cambian de manos: deuda, cobro o intercambio a medias. Revela un equilibrio inestable donde das y recibes a la vez, y algo queda sin cuadrar.|Te pide cerrar la cuenta pendiente antes de que se enfríe: reclama lo que te deben o paga lo que debes.|El dinero quieto se olvida; el justo circula.|Salda o reclama.|Ofrenda|Salda hoy la deuda o el cobro pendiente; si no puedes cerrarlo, escribe la fecha exacta.|Toda deuda es una relación con el tiempo: quien debe mira atrás, quien presta espera.",
"Tres de Oros":"Tres monedas sobre la mesa: el primer fruto de un trabajo que ya se toca. Revela una ganancia modesta pero real, y el error de gastarla como si fuera el final del camino.|Te pide reconocer lo logrado y reinvertir una parte antes de celebrar.|El fruto pequeño también alimenta.|Reinvierte una parte.|Ritual|Separa hoy un pequeño porcentaje de lo que entre y guárdalo lejos del gasto diario.|Ninguna cosecha nace grande: la abundancia es una suma de frutos pequeños que nadie desdeñó.",
"Cuatro de Oros":"Cuatro monedas bajo llave: el ahorro que protege y también encierra. Revela miedo a la escasez disfrazado de prudencia, y el punto en que el dinero quieto pesa más que la vida que podría sostener.|Te pide soltar una parte: un gasto que te negabas, una ayuda que no das, un control que ya no toca.|El cofre cerrado no respira.|Abre una compuerta.|Meditación|Revisa tus gastos fijos y elimina uno pequeño; observa la resistencia a soltarlo.|La seguridad absoluta es una forma de encierro: quien lo guarda todo por miedo guarda también su miedo.",
"Cinco de Oros":"Cinco monedas y una puerta cerrada: la carencia que se vive como exclusión. Revela que no es solo falta de dinero, sino la sensación de quedarse fuera del banquete.|Te pide pedir ayuda concreta en vez de aparentar que puedes solo.|La puerta se abre más con una pregunta que con orgullo.|Pide, no aparentes.|Ofrenda|Pide hoy un favor concreto a alguien de confianza y deja que te ayude sin justificarte.|La carencia se vuelve insoportable cuando se convierte en secreto: lo que se puede nombrar se puede compartir.",
"Seis de Oros":"Seis monedas repartidas: alguien da y alguien recibe. Revela el punto exacto donde la ayuda se vuelve deuda y el modo en que te coloca: de rodillas o de pie.|Te pide aceptar o dar sin convertir el gesto en cadena: salda un favor o recibe uno sin devolverlo de inmediato.|El favor justo no ata.|Da o recibe sin contrato.|Ofrenda|Devuelve un favor recibido con un gesto concreto y sin anunciarlo como pago.|La generosidad que espera retorno es comercio con otro nombre; la que libera deja libres a los dos.",
"Siete de Oros":"Siete monedas en el arcón: el dinero sembrado que aún no se ve. Revela una espera que impacienta y la tentación de abandonar justo cuando la cosecha cuaja bajo tierra.|Te pide revisar sin arrancar: mira tus cuentas con calma y no decidas por pánico.|La cosecha no se apura.|Revisa, no arranques.|Meditación|Haz una revisión tranquila de tus cuentas sin decidir nada hoy; solo mira y respira.|La paciencia no es pasividad: es la forma más difícil de acción, la que sostiene sin forzar.",
"Ocho de Oros":"Ocho monedas cuentan un oficio: el trabajo repetido, preciso, que aún no da fama pero ya da sustento. Revela que tu valor se construye en la constancia, no en el golpe de suerte.|Te pide terminar hoy una tarea con precisión y registrar su resultado.|El oficio es la moneda más segura.|Haz una tarea bien hecha.|Ritual|Termina una tarea pendiente con precisión y anota su resultado; que quede registro.|La excelencia es una costumbre, no un acto aislado: el hábito nos convierte en lo que hacemos.",
"Nueve de Oros":"Nueve monedas en la mesa: lo ganado se puede disfrutar sin pedir permiso. Revela una independencia que te pertenece y el miedo a perderla si aflojas el control un día.|Te pide darte un gusto con lo tuyo sin culpa ni derroche: disfrutar también es administrar.|El dinero se disfruta cuando no se teme.|Date el gusto.|Ofrenda|Invita o comparte algo con alguien usando lo que has ganado; que el gasto tenga testigo.|El placer medido no empobrece: la alegría está en la medida, no en la acumulación.",
"Diez de Oros":"Diez monedas llenan la casa: abundancia estable, herencia, patrimonio que sostiene. Revela que tu seguridad ya no depende solo de ti y que administrar para otros exige otra cabeza.|Te pide pensar a largo plazo: un plan de ahorro, una conversación familiar sobre dinero, una decisión que proteja a los que dependen de ti.|La casa próspera se hereda con cuidado.|Piensa en los que vienen.|Ritual|Escribe un plan sencillo de estabilidad para los próximos meses; una página con tres decisiones.|La verdadera herencia no es lo que se deja, sino la capacidad de cuidarlo.",
"Sota de Oros":"Aprendiz de la tierra: un primer trabajo, un curso, una tarea pequeña que enseña. Revela que la oportunidad es humilde y que despreciarla por pequeña es la forma más común de perderla.|Te pide aprender haciendo: acepta la tarea pequeña y hazla bien, sin mirar aún el premio.|Toda maestría empezó siendo torpe.|Aprende haciendo.|Ritual|Dedica hoy una hora a practicar algo que aún haces mal; anota qué mejoró.|El aprendiz que acepta ser torpe aprende rápido: el que necesita parecer experto se queda en la superficie.",
"Caballo de Oros":"Avance lento y seguro: un método que no retrocede aunque vaya despacio. Revela que la prisa es tu único enemigo real y que el terreno se gana paso a paso.|Te pide sostener la rutina sin heroísmo: repite hoy lo de ayer y registra el avance.|La constancia también es talento.|Repite el paso.|Ofrenda|Marca en un calendario el hábito de hoy y cúmplelo, aunque sea diez minutos.|La tortuga no compite con la liebre: compite con su propio récord, y esa es la única carrera que se gana.",
"Reina de Oros":"La reina administra la mesa: cuidado material, orden, nutrición de lo que depende de ella. Revela que atiendes a todos y que tu propio cuerpo está en la última fila.|Te pide cuidar recursos y cuerpo con la misma atención: revisa cuentas y despensa, y date de comer bien.|La casa próspera tiene una mano atenta.|Cuídate como cuidas.|Ofrenda|Prepara comida con atención y comparte una ración; come tú primero, sin culpa.|Administrar no es acumular: es hacer que lo que hay alcance y alimente, empezando por quien administra.",
"Rey de Oros":"El rey se sienta sobre la tierra: prosperidad madura y responsabilidad sobre lo que administra. Revela que la riqueza ya no es tuya sola y que sostenerla exige decisiones que no siempre se ven.|Te pide usar tus recursos para crear estabilidad para otros: invierte en algo duradero, no en aparentar.|La riqueza se mide en lo que sostiene.|Invierte en lo duradero.|Ritual|Escribe un plan de ahorro pequeño y empieza hoy; una sola decisión sostenida.|La abundancia sin responsabilidad se dispersa; la que sostiene a otros se convierte en patrimonio."
};
const TXT_MARSELLA={
"Le Mat":"Le Mat camina al borde del precipicio con el hatillo al hombro y el perro a los talones: nada lo sostiene salvo su propio paso. Revela un comienzo sin garantías, donde el equipaje que llevas pesa más que el riesgo de soltarlo.|Suelta el mapa y da el primer paso sin pedir permiso al miedo. Lo que no puedes planear, puedes habitarlo.|El mapa pesa más que el camino.|Integra la confianza como práctica: distingue el salto consciente de la huida disfrazada de aventura, y camina con los ojos abiertos.|Meditación|Camina diez minutos sin destino ni reloj; cada vez que la mente pida un plan, vuelve a mirar lo que tienes delante.|Le Mat no es el que no sabe: es el que acepta que saber de antemano es una forma de no vivir. Su hatillo guarda lo justo para recordar de dónde viene, no para volver.",
"Le Bateleur":"Le Bateleur extiende sobre la mesa el vaso, la moneda, la espada y el bastón: todo lo que necesita ya está a su alcance. Revela un momento de iniciativa en el que tus recursos parecen pocos solo porque aún no los has nombrado.|Pon tus herramientas sobre la mesa y muestra lo que sabes hacer. Empieza por lo pequeño que ya dominas.|Quien conoce sus herramientas no espera permiso.|Integra la confianza sin arrogancia: tu habilidad vale cuando la pones al servicio de algo concreto, no cuando la exhibes.|Ritual|Escribe las cuatro cosas que ya sabes hacer y elige hoy una para ofrecerla a alguien sin cobrar nada.|El Bateleur es el primer oficio del mundo: la voluntad aprende a ser útil antes de ser grande. Su mesa es pequeña porque el poder verdadero cabe en lo que uno sabe manejar.",
"La Papesse":"La Papesse permanece sentada tras el velo, con el libro abierto en el regazo y la luna a sus pies: guarda lo que no puede decirse todavía. Revela un saber que se gesta en silencio y que se pierde si lo fuerzas a hablar antes de tiempo.|Calla y estudia. Protege lo que está naciendo dentro de ti hasta que tenga raíz propia.|Lo que se dice antes de madurar se marchita.|Integra la paciencia del aprendizaje: no confundas el silencio fértil con la evasión, y date el tiempo de comprender antes de responder.|Meditación|Siéntate diez minutos con un libro o una pregunta y prohíbete sacar conclusiones; solo escucha y subraya.|La Papesse no oculta por miedo sino por cuidado: hay verdades que se maltratan al pronunciarlas. Su libro está abierto porque el conocimiento se recibe, no se posee.",
"L'Impératrice":"L'Impératrice se apoya en el escudo con el águila y deja crecer a su alrededor trigo, agua y frutos: su poder no empuja, alimenta. Revela un tiempo de fertilidad donde lo sembrado empieza a responder sin que tengas que forzarlo.|Nutre lo que ya está creciendo. Da sin controlar el resultado y respeta el ritmo de lo vivo.|Lo que se riega con prisa se seca por dentro.|Integra la generosidad con límites: cuidar no es cargar con todo, es ofrecer lo que tienes sin vaciarte.|Ofrenda|Riega o cuida hoy algo vivo con atención plena y deja una ofrenda sencilla en un lugar que quieras nutrir.|La Emperatriz es la naturaleza que no pide currículum: da porque su naturaleza es dar. Su trono es la tierra misma, y su corona, la paciencia de las estaciones.",
"L'Empereur":"L'Empereur ocupa el trono con el cetro en una mano y el mundo bajo los pies: su autoridad nace de haber ordenado primero su propio reino. Revela la necesidad de estructura, límites claros y una ley que no cambie con el humor del día.|Ordena, decide y sostén tu palabra. La disciplina que impones hacia fuera empieza por la que te exiges a ti.|Sin ley propia se obedece la ajena.|Integra la firmeza sin rigidez: una estructura sirve mientras protege lo que importa, no mientras aplasta lo que crece.|Meditación|Elige una sola norma para hoy, hora de levantarte o tarea que terminas, y cúmplela aunque nadie te vea.|El Emperador sabe que la libertad sin forma se dispersa: el orden es el cauce que permite que el río llegue al mar. Su cetro no señala a otros, señala su propia responsabilidad.",
"Le Pape":"Le Pape bendice con la mano derecha y sostiene la cruz con la izquierda, entre dos columnas que unen cielo y tierra: es el puente de una tradición que no empieza en ti. Revela la necesidad de guía, estudio y transmisión, y la humildad de recibir lo que otros ya recorrieron.|Escucha a quien tiene más camino y pon en práctica hoy mismo lo aprendido. Honra la cadena que te sostiene.|Nadie se enseña a sí mismo desde cero.|Integra la obediencia inteligente: aprende de la tradición sin renunciar al criterio propio, y transmite lo que te sirvió.|Ofrenda|Pide hoy consejo a alguien con más experiencia y aplica una sola indicación suya antes de que acabe el día.|El Papa no es el dueño de la verdad sino su bibliotecario: su autoridad consiste en no interrumpir la cadena. Las llaves que lleva abren puertas que él no construyó.",
"L'Amoureux":"L'Amoureux se detiene entre dos caminos mientras el amor y el deber tiran de sus brazos: ninguna elección es gratuita. Revela un momento en que elegir es renunciar, y la imposibilidad de quedarte con todo sin quedarte sin nada.|Elige con el corazón y con los ojos abiertos. Renuncia en voz alta a lo que dejas para que la elección sea real.|Quien no renuncia a nada no elige nada.|Integra la decisión como acto de amor: una elección madura se reconoce porque puedes sostenerla también cuando cuesta.|Meditación|Escribe las dos opciones en un papel, di en voz alta a qué renuncias con cada una y guarda el papel con la elegida.|El Enamorado no elige entre dos amores sino entre dos futuros: la libertad se prueba en la renuncia. Su duda es sagrada porque indica que la decisión importa.",
"Le Chariot":"Le Chariot avanza con dos caballos que tiran en direcciones opuestas, dominados por una sola mano y sin riendas visibles: la voluntad es el lazo. Revela un momento de avance en el que el triunfo depende de dirigir tu energía, no de tener más fuerza.|Fija el rumbo y gobierna tus impulsos encontrados. La victoria es del que no se distrae.|Dos fuerzas opuestas avanzan bajo una sola mano.|Integra la ambición con dirección: cuando la tensión aparece, no la elimines; úsala como motor.|Ritual|Escribe tu meta en una sola frase, colócala a la vista y elige hoy una acción concreta que solo sirva a esa meta.|El Carro triunfa por dirección, no por velocidad: los caballos no se doman con el látigo sino con la mirada del auriga. La victoria es el gobierno de la tensión, no su ausencia.",
"La Justice":"La Justice sostiene la espada en vertical y la balanza en equilibrio: no castiga, ajusta. Revela la necesidad de verdad radical, de mirar los propios platillos antes de señalar los ajenos.|Di la verdad aunque incomode y actúa con justicia, empezando por ti. Pesa antes de cortar.|La balanza empieza por el propio platillo.|Integra la honestidad sin dureza: la justicia que solo acusa se vuelve venganza; la que ajusta, sana.|Meditación|Escribe una situación que te irrita y reparte en dos columnas lo que es tuyo y lo que no; ocúpate solo de tu columna.|La Justicia no se venga: ajusta. Su espada corta lo que la balanza ya midió, y su frialdad es una forma de misericordia.",
"L'Ermite":"L'Ermite camina solo, con la lámpara baja y el bastón firme: ilumina un paso, no todo el camino. Revela la necesidad de retirarte del ruido para escuchar tu propia verdad.|Busca soledad consciente y camina a tu ritmo. No pidas a la multitud una respuesta que solo tú puedes encontrar.|La lámpara no alumbra el camino entero, solo el paso siguiente.|Integra el retiro sin aislamiento: volver a ti es una estación, no una condena; vuelve con lo aprendido.|Meditación|Sal a caminar solo veinte minutos sin auriculares y sin teléfono; deja que el silencio te diga qué necesitas.|El Ermitaño baja la lámpara para no tropezar con el siguiente paso: la sabiduría no proyecta faros, acompaña. Su soledad es un laboratorio, no un exilio.",
"La Roue":"La Roue gira con figuras que suben, bajan y se agarran a sus radios: nada permanece en el mismo lugar. Revela un punto de giro donde lo que era seguro cambia de altura, y la única estabilidad es tu forma de mirar.|Fluye con el cambio sin agarrarte al radio que sube. Aprovecha el giro para soltar lo que ya no te sostiene.|La rueda no cambia de dueño, cambia de altura.|Integra la impermanencia: ni la cima te define ni el fondo te condena; observa el ciclo y actúa en consecuencia.|Meditación|Anota tres cambios recientes que no elegiste y una ventaja concreta de cada uno; lee la lista en voz alta.|La Rueda enseña que ascenso y caída son el mismo movimiento: el sabio no se agarra del radio que sube ni maldice el que baja. Su centro está fuera del giro.",
"La Force":"La Force abre con calma las fauces del león sin emplear la violencia: la mano suave vence porque no necesita vencer. Revela un poder interior que se sostiene en la paciencia y la firmeza amable, no en el impulso.|Doma tu instinto con paciencia. Responde a la provocación con una calma tan firme que no deje grieta.|La suavidad sostenida es indestructible.|Integra la firmeza compasiva: no reprimas la rabia; escúchala hasta que pierda el miedo y se vuelva energía disponible.|Meditación|Ante la próxima molestia de hoy, respira tres veces antes de responder y elige una palabra amable y firme.|La Fuerza no mata al león: lo acaricia hasta que se duerme. Su poder es la paciencia que no confunde calma con cobardía.",
"Le Pendu":"Le Pendu cuelga cabeza abajo de un madero, con las manos atadas a la espalda y el rostro sereno: ha aceptado una posición que no eligió. Revela una pausa forzada que, mirada de otro modo, es una perspectiva nueva.|Suelta el control y deja de empujar. La situación no cambiará por fuerza sino por mirada.|Cabeza abajo, el mundo enseña lo que de pie no se ve.|Integra la entrega activa: rendirse no es abandonar, es dejar de gastar energía en lo que no depende de ti y escuchar qué sí.|Meditación|Elige una preocupación y escríbela desde el punto de vista de alguien que la observa desde fuera; no busques solución hoy.|Le Pendu paga con comodidad lo que recibe en perspectiva: colgado del mundo, ve lo que el de pie no ve. Su inmovilidad es una forma de acción.",
"La Mort":"La Mort avanza con la guadaña segando lo que ya cumplió su ciclo, sin crueldad y sin pausa: a su paso quedan tallos y brotes nuevos. Revela un final necesario que no admite prórroga.|Deja morir lo que ya terminó. Despide con gratitud y no intentes reanimar lo que solo sigue por costumbre.|Lo que se niega a morir ocupa el lugar de lo que quiere nacer.|Integra el duelo como paso, no como castigo: permitir el final libera la energía que sostenía lo caduco.|Ofrenda|Escribe una carta breve de despedida a un hábito o etapa y quema o guarda el papel como cierre simbólico.|La Muerte es la jardinera del alma: lo que corta, abona. Su guadaña no odia; simplemente sabe cuándo un ciclo dejó de dar fruto.",
"Tempérance":"Tempérance vierte agua de un vaso a otro sin derramar una gota: mide, mezcla y espera el tiempo justo de cada cosa. Revela la necesidad de equilibrio, proporción y paciencia activa.|Modera tus extremos y mezcla los tiempos correctos. No aceleres la alquimia.|La paciencia no es esperar: es mezclar en la proporción justa.|Integra el justo medio sin tibieza: equilibrar no es quedarse en el centro, es dar a cada parte lo que necesita.|Meditación|Hoy, antes de cada prisa, cuenta hasta diez y pregunta qué proporción de tu energía merece esa situación.|La Templanza es alquimia doméstica: dos vasos, un solo chorro, ninguna gota perdida. Su milagro no es sobrenatural, es la precisión de la paciencia.",
"Le Diable":"Le Diable se alza sobre un pedestal con dos figuras encadenadas a sus pies, pero las cadenas están flojas y las manos libres: el yugo está en la mirada, no en el hierro. Revela un apego que te ata más de lo que crees y que ya podrías soltar.|Nombra tu apego sin disfrazarlo. Mira tu sombra de frente y decide qué cadena sueltas hoy.|La cadena se abre por dentro.|Integra la sombra sin obedecerla: reconocer el deseo que te domina le quita la mitad de su poder.|Meditación|Escribe aquello que te cuesta soltar y una razón honesta por la que lo sostienes; lee la razón en voz alta y respira.|El Diablo no encadena: muestra las cadenas que ya llevabas puestas. Su pedestal es el trono que le cediste cuando dejaste de mirar tu deseo.",
"La Maison Dieu":"La Maison Dieu se rompe por el rayo mientras una figura cae desde lo alto y otra se aferra al borde: lo que caía era una fachada. Revela una ruptura súbita que libera el espacio ocupado por una estructura falsa.|Abraza la ruptura en lugar de sostener lo que se derrumba. Deja que caiga lo que no era verdad.|El rayo no destruye la casa: le quita el disfraz.|Integra la crisis como demolición necesaria: después de la caída se reconstruye con lo que resistió, no con lo que se vino abajo.|Meditación|Identifica una estructura de tu vida que se sostiene por miedo y escribe qué quedaría de pie si desapareciera.|La Torre cae porque lo falso no aguanta la verdad: el rayo es una forma violenta de claridad. Su derrumbe no es castigo, es liberación de los escombros que llamabas hogar.",
"L'Étoile":"L'Étoile brilla sobre una figura que vierte agua sobre la tierra y sobre el estanque, una rodilla en el suelo y el cántaro doble: después de la tormenta, la calma se ofrece. Revela un tiempo de esperanza, claridad e inspiración que llega sin esfuerzo.|Confía y ábrete a la gracia. Comparte lo que te está siendo devuelto y cuida lo que aún está en germen.|La fe no niega la noche: la atraviesa con cántaro.|Integra la esperanza sin ingenuidad: la estrella guía, pero el camino lo hacen tus pies descalzos.|Ofrenda|Mira el cielo nocturno unos minutos y agradece en voz alta una cosa que aún esperas; riega una planta al terminar.|L'Étoile es la serenidad que sucede a la tormenta: la desnudez de la figura no es pobreza, es haber soltado lo que pesaba. Su luz no deslumbra, orienta.",
"La Lune":"La Lune ilumina apenas un sendero entre dos torres, con un perro y un lobo que aúllan y un cangrejo que emerge del agua: lo que ves está a medias. Revela un tiempo de ilusión, miedo y verdades parciales donde la imaginación puede engendrar monstruos.|Distingue el miedo de la intuición. No decidas desde la niebla: espera a que amanezca.|La niebla también dibuja monstruos.|Integra la intuición con pies en la tierra: sueña despierto, pero verifica el suelo antes de cada paso.|Meditación|Escribe tus tres preocupaciones actuales y, al lado, qué evidencia real tienes de cada una; marca las que son solo niebla.|La Luna advierte que la imaginación sin ancla engendra monstruos: su luz es suficiente para caminar, no para jurar. El sabio espera el alba antes de dictar sentencia.",
"Le Soleil":"Le Soleil brilla sobre dos niños que juegan desnudos bajo sus rayos, sin sombra que los esconda: todo está a la vista y nada necesita defensa. Revela un tiempo de claridad, alegría y plenitud transparente.|Brilla sin pedir permiso y comparte tu luz. Deja que te vean tal como eres.|La alegría auténtica no necesita testigos, pero ilumina a quien la ve.|Integra la autenticidad sin exhibicionismo: mostrarte entero es un acto de confianza, no una actuación.|Ofrenda|Haz hoy algo que hacías de niño con pura alegría, sin utilidad ni público, y sostenlo diez minutos.|Le Soleil es la transparencia total: su luz no juzga, solo muestra. La felicidad de los niños que juegan es la prueba de que lo esencial no necesita justificación.",
"Le Jugement":"Le Jugement llama con la trompeta y las figuras se alzan de sus tumbas con los brazos abiertos: una voz los nombra y responden. Revela un llamado interior que te pide renacer y dejar de vivir por delegación.|Responde al llamado con nombre propio. Levántate de lo que te tenía enterrado y camina hacia lo que te nombra.|El llamado no insiste: espera que te pongas de pie.|Integra el renacimiento sin culpa: no se trata de juzgar tu pasado, sino de escuchar qué parte de ti pide volver a vivir.|Meditación|Escribe una frase que empiece por Me llamo y termine con lo que hoy eliges despertar; léela ante un espejo.|Le Jugement no condena: convoca. Su trompeta no anuncia un veredicto sino una identidad que estaba enterrada bajo el ruido de la costumbre.",
"Le Monde":"Le Monde danza dentro de una corona de laurel, con los cuatro animales de los evangelistas en las esquinas: el círculo se cierra y todo lo vivido tiene lugar. Revela la culminación de una gran etapa y la alegría de haber atravesado el ciclo entero.|Celebra y cierra con gratitud. Reconoce lo recorrido antes de abrir la siguiente puerta.|Lo que se agradece, culmina bien.|Integra el cierre sin quedarte colgado: la completitud es una puerta, no un trono; agradece y vuelve a empezar.|Ofrenda|Escribe tres cosas que este ciclo te enseñó y celebra una de ellas con un gesto concreto: una comida, una llamada, un baile.|Le Monde danza el cierre: la completitud no es quietud sino movimiento en círculo. Lo que se agradece, culmina bien.",
"As de Bastón":"La vara desnuda se alza sola sobre un suelo aún sin surcos: es el primer gesto de la voluntad, la chispa que antecede al plan y no pide permiso para existir. Marsella la dibuja sin hojas ni flor, para recordar que todo proyecto empieza siendo solo un palo en alto.|Levanta tu intención aunque todavía no sepa su forma; el impulso busca dirección, no aprobación.|Toda torre empezó siendo una vara.|Integra el coraje de comenzar sin garantías: distingue el impulso que nace de ti del que solo busca aplauso, y sostén el primero aunque nadie lo vea.|Ritual|Clava un lápiz vertical en la mesa y di en voz alta qué vas a empezar esta semana.|La voluntad no es certeza: es el gesto que se hace antes de saber. Como la vara, se mantiene firme por lo que apunta, no por lo que ya posee.",
"Dos de Bastón":"Dos varas se cruzan en el centro de la lámina: el cruce es un pacto, el punto donde tu deseo se encuentra con el mundo y con otras manos. Habla de alianzas, de elegir socio o destino, y de la decisión que convierte una idea solitaria en camino compartido.|Elige con quién y hacia dónde cruzas; ningún puente se sostiene con una sola orilla.|Nadie cruza el mar con una sola orilla.|Integra la alianza sin perder tu eje: revisa si el pacto suma voluntades o solo reparte culpas, y firma únicamente lo que puedas sostener con tu presencia.|Ofrenda|Escribe tu meta y el nombre de quien necesitas para ella; invítale hoy a sumarse con una acción concreta.|El deseo se vuelve proyecto cuando encuentra otra voluntad. El cruce de varas enseña que la fuerza compartida exige dirección común, no fusión.",
"Tres de Bastón":"Tres varas se apoyan entre sí y sostienen una estructura incipiente: lo que era impulso empieza a tener forma y a mirar lejos. La carta muestra los primeros frutos de una iniciativa, el momento de asomarse al horizonte y comprobar que el barco ya navega.|Consolida lo iniciado y amplía la mirada; ya hay base para pensar en grande.|El primer fruto anuncia la cosecha.|Integra la paciencia del crecimiento: mide lo construido sin inflarlo, y usa esa base real para decidir el siguiente puerto en lugar de saltar al último.|Meditación|Haz una lista de lo que ya funciona en tu proyecto y elige una sola cosa que ampliar esta semana.|Crecer no es añadir: es sostener lo que ya se tiene y darle horizonte. La tercera vara no inventa la estructura, la confirma.",
"Cuatro de Bastón":"Cuatro varas forman un marco abierto, como el pórtico de una casa o el dosel de una boda: hay una estructura que protege y celebra al mismo tiempo. Anuncia estabilidad conquistada, un hogar, un equipo o un proyecto que ya puede recibir a otros sin desmoronarse.|Habita lo construido y celebra el marco; la estabilidad también se cuida.|El marco sostiene la fiesta.|Integra el descanso dentro del esfuerzo: reconoce el refugio que has creado y úsalo para reponer fuerzas, no para encerrarte en él.|Ofrenda|Reúne hoy a los tuyos en torno a algo sencillo y agradece en voz alta lo que habéis construido.|La casa no se termina cuando se cierra la puerta, sino cuando alguien puede entrar. La estabilidad verdadera es la que acoge.",
"Cinco de Bastón":"Cinco varas se cruzan sin orden, cada una buscando su espacio: es el desorden de las voluntades que compiten y el esfuerzo disperso que desgasta el terreno. La carta revela una disputa, una fricción de egos o una energía repartida en demasiados frentes.|Ordena la contienda: pon límites claros antes de que el ruido decida por ti.|Ninguna vara gana cuando todas empujan.|Integra el conflicto como información: separa lo que defiendes de lo que solo quieres ganar, y retira tu vara del choque inútil sin abandonar el terreno.|Ritual|Escribe los conflictos abiertos que tienes y elige uno para ponerle un límite hoy, con una frase concreta.|La fricción no siempre pide victoria: a veces pide geometría. Cuando las varas se cruzan, alguien tiene que decidir el orden o el desorden decide por todos.",
"Seis de Bastón":"Seis varas se alinean en calma, como un camino ya despejado o una victoria que se comparte al volver a casa. Habla del reconocimiento que llega tras el esfuerzo, del momento en que la energía fluye sin resistencia y los demás empiezan a verte.|Recibe el reconocimiento sin inflarte y comparte el mérito con quienes te sostuvieron.|La victoria se completa cuando se comparte.|Integra la visibilidad sin vértigo: acepta el aplauso como confirmación del camino, no como identidad, y devuelve el impulso a quienes te acompañaron.|Ofrenda|Agradece hoy a una persona concreta su apoyo y cuéntale en qué se tradujo.|El triunfo solitario se marchita; el compartido se convierte en camino. La sexta vara no señala al vencedor, señala el paso abierto para los que vienen detrás.",
"Siete de Bastón":"Siete varas defienden una altura: estás en posición ventajosa y, aun así, toca resistir. La carta muestra la defensa de lo conquistado, la necesidad de mantener la posición frente a quienes la cuestionan y la fatiga de sostener sola la cima.|Defiende lo tuyo sin volverte muralla; distingue la vigilancia del aislamiento.|La cima se defiende, no se habita.|Integra la firmeza sin paranoia: revisa qué atacas por convicción y qué por miedo a perder, y baja la guardia donde ya no hay amenaza real.|Meditación|Elige una conquista que estés defendiendo y pregunta hoy si la proteges o solo temes perderla.|Quien defiende siempre un terreno acaba confundiendo el suelo con su identidad. La altura sirve para ver, no para esconderse.",
"Ocho de Bastón":"Ocho varas vuelan en paralelo, atravesando el aire con un solo impulso: las noticias viajan, los procesos se aceleran y lo que estaba detenido encuentra cauce. Es la carta del movimiento rápido, de la comunicación que llega y del momento en que todo empieza a encajar.|Aprovecha la corriente: envía el mensaje, cierra el acuerdo y no frenes el impulso.|Cuando el camino se abre, se camina.|Integra la velocidad con atención: revisa que el apuro no te haga firmar lo que no leíste, y usa el viento a favor para lo importante, no para lo urgente.|Ritual|Haz hoy esa llamada o ese envío que llevas aplazando; deja que la primera acción arrastre las demás.|El movimiento tiene su estación. Quien rema cuando el río baja se agota; quien iza la vela cuando sube, llega.",
"Nueve de Bastón":"Nueve varas se alzan como una empalizada: has llegado lejos y estás cansado, con la guardia todavía en alto. La carta habla de la resistencia final, de la herida que aún duele y de la fuerza que queda para un último tramo.|Sostén un poco más, pero no confundas resistencia con terquedad.|El último tramo se hace con lo que queda, no con lo que falta.|Integra el cansancio sin rendirte: reconoce lo recorrido, pide relevo si hace falta y reserva tu energía para lo que de verdad cierra el ciclo.|Meditación|Nombra lo que te ha costado llegar hasta aquí y date hoy un descanso real antes del último esfuerzo.|La resistencia no es prueba de fuerza, sino de propósito. Quien sabe por qué resiste, puede soltar la empalizada sin sentirse derrotado.",
"Diez de Bastón":"Diez varas cargan un peso que ya no se puede llevar más lejos: el ciclo del esfuerzo ha llegado a su límite y pide entrega o relevo. La carta muestra la fatiga de sostenerlo todo y la sabiduría de reconocer cuándo una carga deja de ser misión y se vuelve condena.|Suelta lo que ya no te corresponde; distribuirlo no es fracasar.|No todo peso es una misión.|Integra el límite como aprendizaje: distingue la responsabilidad que elegiste del papel que te impusieron, y devuelve lo que no te pertenece.|Ofrenda|Haz una lista de cargas y marca la que puedas soltar esta semana; comunícalo a quien corresponda.|El héroe que nunca suelta la carga acaba confundiendo su valor con su aguante. La décima vara enseña que terminar también es un acto de voluntad.",
"Sota de Bastón":"La sota sostiene una vara más alta que ella y la mira con curiosidad más que con miedo: es el aprendiz del fuego, el mensaje que enciende, la chispa joven que todavía se equivoca de blanco pero no de dirección. Anuncia noticias, estudios o un entusiasmo que pide cauce.|Prueba, pregunta y enciende sin miedo a equivocarte; el aprendiz aprende haciendo.|La chispa no sabe a dónde va, pero ya alumbra.|Integra la curiosidad con constancia: elige una sola chispa para cuidar y deja que crezca antes de encender otra.|Ritual|Aprende hoy algo nuevo sobre eso que te entusiasma y cuéntaselo a alguien.|Ningún maestro empezó sabiendo. La sota enseña que el entusiasmo inicial no es ingenuidad: es la materia prima de toda maestría.",
"Caballo de Bastón":"El caballo avanza con la vara en ristre, sin freno ni duda visible: es el impulso que se lanza, la aventura que se decide en marcha y el riesgo de confundir velocidad con dirección. La carta habla de viajes, mudanzas y de la energía que necesita un destino.|Lánzate, pero elige el rumbo antes de espolear.|Galopar sin norte es solo huir más rápido.|Integra la audacia con propósito: revisa que el viaje responda a una pregunta tuya y no solo a la urgencia de escapar.|Ritual|Define hoy tu destino en una frase y da un paso que solo tenga sentido para ese destino.|El fuego sin dirección quema el bosque propio. El caballo recuerda que la valentía necesita un lugar al que llegar.",
"Reina de Bastón":"La reina sostiene la vara como un cetro sereno y mira de frente: su fuego no deslumbra, calienta. Representa el carisma maduro, la creatividad que inspira sin imponerse y la capacidad de encender a otros sin quedarse sin llama.|Lidera con presencia y deja que los demás se enciendan a su ritmo.|La luz que sabe esperar ilumina más lejos.|Integra la autoridad cálida: sostén tu criterio sin apagar el de los demás, y cuida tu propia llama antes de repartirla.|Ofrenda|Comparte hoy tu entusiasmo con alguien sin pedir nada a cambio, solo para encenderlo.|El poder del fuego madura cuando aprende a dar calor sin exigir reverencia. La reina no necesita imponerse: su presencia ya ordena.",
"Rey de Bastón":"El rey se sienta con la vara en vertical, como quien gobierna un territorio conquistado por su propia iniciativa: es la maestría de la voluntad hecha obra. Habla de liderazgo, de visión a largo plazo y de la responsabilidad de sostener lo que se ha creado.|Asume el mando de tu vida y sostén la visión con hechos, no con discursos.|Mandar sobre uno mismo es el primer reino.|Integra el liderazgo sin rigidez: revisa si tu visión sigue siendo tuya o se ha vuelto una jaula para quienes te rodean.|Meditación|Escribe la visión de tu proyecto a un año y elige la decisión de esta semana que la sostiene.|La corona del fuego no se hereda: se enciende. El rey recuerda que la autoridad legítima nace de sostener con hechos lo que se declara.",
"As de Copa":"Una copa abierta se alza y recibe: es la fuente, el manantial que no se agota, el primer movimiento del corazón que se permite sentir. Marsella la dibuja como vaso sin decorar para recordar que el amor empieza siendo capacidad de recibir.|Abre la copa: deja entrar lo que sientes y lo que te ofrecen sin filtrarlo todo con la mente.|El corazón empieza por dejar entrar.|Integra la receptividad emocional: distingue la entrega que nutre de la que se pierde, y bebe solo de fuentes que te devuelven entero.|Meditación|Quédate cinco minutos en silencio con la mano en el pecho y nombra lo que sientes sin corregirlo.|La copa no elige el agua para ser copa: su forma es la entrega. Amar empieza por permitir que algo te atraviese.",
"Dos de Copa":"Dos copas se encuentran en el aire, brindando entre iguales: es el reconocimiento mutuo, el pacto del corazón y la alegría de ser vista por otra persona. La carta habla de amor correspondido, amistad y alianzas que se sellan sin contrato.|Mira a quien te mira y responde al gesto; el vínculo se sostiene en el ida y vuelta.|Dos copas no brindan por costumbre: se reconocen.|Integra la reciprocidad: revisa si el vínculo te devuelve lo que das, y aprende a recibir sin sentir que debes pagarlo.|Ofrenda|Dile hoy a alguien qué significa para ti y escucha su respuesta sin interrumpir.|El amor no se mide por lo que se da, sino por lo que se recibe sin miedo. El brindis es el gesto de dos libertades que se eligen.",
"Tres de Copa":"Tres copas se elevan en un brindis colectivo: la alegría compartida, la celebración de un logro común y la amistad que se vuelve refugio. Es la carta de la comunidad elegida, del gusto de estar juntos sin otro propósito que estar.|Celebra con los tuyos; el gozo compartido también construye.|La alegría crece cuando se reparte.|Integra el disfrute sin culpa: date permiso para la fiesta y comprueba que la celebración no tape lo que toca hablar después.|Ofrenda|Organiza hoy un encuentro sencillo con dos personas que te hacen bien.|La felicidad solitaria se parece demasiado al cálculo. La tercera copa recuerda que el corazón también se nutre de mesa compartida.",
"Cuatro de Copa":"Una copa se ofrece y otra queda apartada, mientras la mirada se pierde en otra parte: es el desencanto, la oportunidad que se ignora por estar mirando lo que falta. La carta revela aburrimiento, apatía o una tristeza que no deja ver lo que ya está servido.|Levanta la mirada: lo que desprecias hoy puede ser la respuesta que pediste.|El desencanto también es una forma de no mirar.|Integra la insatisfacción como aviso: pregunta qué esperabas y si esa expectativa te pertenece, y acepta al menos una de las copas que tienes delante.|Meditación|Escribe tres cosas buenas que hoy estás ignorando y elige una para agradecerla.|La copa que se desprecia por costumbre es la misma que otro agradecería. El hastío suele ser una pregunta sin formular.",
"Cinco de Copa":"Cinco copas se derraman mientras una permanece en pie: es el duelo por lo perdido y la tentación de no ver lo que queda. La carta habla de tristeza real, de errores que pesan y del luto que necesita tiempo antes de volver a mirar el camino.|Llora lo perdido, pero no le des la espalda a lo que sigue en pie.|El duelo se atraviesa mirando también lo que queda.|Integra la pérdida sin quedar atrapado: nombra lo que duele, agradece lo que fue, y date un plazo para volver a levantarte.|Ofrenda|Escribe una carta de despedida a lo que perdiste y guárdala en un lugar cerrado.|El duelo no se cura con prisa: se cura con verdad. Quien se atreve a mirar las copas caídas descubre que una sigue llena.",
"Seis de Copa":"Seis copas se reparten entre manos pequeñas y flores: es la memoria del origen, el regalo que se da sin interés y la nostalgia de un tiempo más simple. La carta habla de la infancia, de reencuentros y de la ternura que todavía puede sanar.|Recuerda de dónde vienes y comparte lo que aprendiste; la memoria también alimenta.|Lo que fuiste sostiene lo que serás.|Integra la nostalgia sin instalarte en ella: usa el recuerdo como raíz, no como refugio, y devuelve al presente lo que de niño sabías.|Ofrenda|Llama o visita hoy a alguien de tu pasado con quien tengas una cuenta pendiente de cariño.|El pasado no vuelve, pero enseña. Las seis copas recuerdan que la inocencia no se pierde del todo: se guarda para cuando hace falta creer otra vez.",
"Siete de Copa":"Siete copas flotan en el aire mostrando visiones distintas: deseos, fantasías y promesas que deslumbran, pero no todas son reales. La carta habla de la elección entre muchas opciones, de la tentación de quedarse soñando y de la necesidad de distinguir visión de espejismo.|Elige una copa y toca tierra; la fantasía no se prueba, la realidad sí.|No toda visión está hecha para beberse.|Integra la imaginación con criterio: deja que sueñe, pero somete cada opción a una prueba concreta antes de apostar tu vida.|Meditación|Escribe tus tres opciones actuales y para cada una anota qué parte es plan y qué parte es fantasía.|El deseo es un buen mapa y un mal destino. La séptima copa enseña que elegir es renunciar a las otras seis sin dejar de soñar.",
"Ocho de Copa":"Una figura gira la espalda a ocho copas apiladas y camina hacia la montaña: ha probado lo suficiente y lo suficiente ya no le basta. La carta habla de la búsqueda de sentido, del abandono de lo que no llena y del coraje de irse sin garantía.|Camina hacia lo que te llama aunque dejes atrás algo bueno.|Dejar lo que llena la mesa no es desprecio: es hambre de otra cosa.|Integra la partida consciente: distingue la huida de la vocación, y despídete de lo que dejas sin quemar puentes que aún puedan servir.|Meditación|Escribe qué estás dispuesto a dejar para buscar lo que de verdad te importa, y da hoy un paso en esa dirección.|El sentido no se encuentra en la copa número nueve, sino en el valor de levantarse de la mesa. A veces crecer es irse.",
"Nueve de Copa":"Una figura se sienta satisfecha con nueve copas alineadas detrás: el deseo cumplido, el bienestar conquistado y la pregunta silenciosa de si esto era todo. La carta habla de la satisfacción legítima y del riesgo de confundir comodidad con plenitud.|Disfruta lo logrado y pregúntate qué te falta de verdad.|El deseo cumplido abre la pregunta que el deseo tapaba.|Integra el bienestar sin dormirte: agradece lo conseguido y elige un deseo que no sea solo para ti.|Ofrenda|Haz una lista de lo que ya tienes y otra de lo que te falta para sentirte pleno; compara sin culpa.|La abundancia que no se comparte se vuelve decorado. La novena copa pregunta si tu mesa es un hogar o un escaparate.",
"Diez de Copa":"Diez copas se ordenan en arco sobre una familia reunida: es la plenitud afectiva, el hogar emocional y la armonía que se construye con tiempo. La carta habla de amor duradero, de pertenencia y de la alegría tranquila que no necesita testigos.|Cuida el vínculo que te da raíz; la plenitud se sostiene con gestos pequeños.|El paraíso es una mesa donde te esperan.|Integra la armonía sin idealizarla: acepta a los tuyos con sus grietas y celebra lo que funciona sin esperar la familia perfecta.|Ofrenda|Prepara hoy una comida o un momento para los tuyos sin pantallas y sin prisa.|La plenitud no es ausencia de problemas, sino presencia compartida. El arco de diez copas no promete perfección: promete refugio.",
"Sota de Copa":"La sota sostiene una copa y de ella asoma un pez: es la mensajera del agua, la intuición que llega en forma de idea, sueño o persona. Anuncia noticias emocionales, un amor que despierta o la invitación a escuchar eso que sientes sin explicación.|Escucha la intuición que llega; el mensaje del corazón no siempre viene con palabras.|El pez no avisa: aparece en la copa.|Integra la sensibilidad naciente: anota lo que intuyes antes de que la razón lo ordene, y prueba una idea emocional en pequeño.|Meditación|Escribe hoy el sueño, la corazonada o la frase que te ronda y actúa en pequeño sobre ella.|La intuición es una forma de conocimiento que todavía no sabe hablar. La sota enseña a escucharla antes de traducirla.",
"Caballo de Copa":"El caballo avanza con la copa en la mano, como un mensajero que trae amor o una propuesta del corazón: es la acción guiada por el sentimiento, el gesto romántico y el viaje hacia lo que se desea. La carta habla de seguir el impulso afectivo con elegancia.|Actúa desde el corazón, pero no cabalgues sin mirar a quién llevas detrás.|El corazón también sabe cabalgar.|Integra el impulso amoroso con responsabilidad: revisa que tu gesto no sea una promesa que no puedas sostener, y hazlo con delicadeza.|Ofrenda|Haz hoy un gesto concreto hacia alguien que te importa, sin esperar recompensa.|El romanticismo sin cuidado se vuelve conquista. El caballo de copas recuerda que el amor se demuestra en el camino, no en el brindis.",
"Reina de Copa":"La reina mira su copa cerrada con serenidad: guarda el agua dentro sin derramarla y sabe leer lo que otros sienten. Representa la madurez emocional, la empatía profunda y la capacidad de contener sin ahogarse en lo ajeno.|Sostén tu copa y escucha; la sensibilidad también necesita límites.|Quien contiene el agua sin derramarla, puede dar de beber.|Integra la empatía con frontera: acompaña el dolor ajeno sin cargarlo como propio, y reserva un espacio donde tus emociones también tengan voz.|Meditación|Dedica hoy diez minutos a preguntarte qué sientes tú, no qué sienten los demás.|La reina de copas no es la que más siente, sino la que sabe qué hacer con lo que siente. La madurez emocional es un recipiente, no una inundación.",
"Rey de Copa":"El rey se sienta firme con la copa en alto sobre un trono que flota en el agua: gobierna el mundo emocional sin ser arrastrado por él. Es la maestría del sentimiento convertido en sabiduría, la calma que calma y la palabra que sana.|Responde desde la calma; tu serenidad es la mejor respuesta.|El agua tranquila refleja el cielo.|Integra la calma activa: no confundas serenidad con indiferencia, y usa tu estabilidad para sostener a otros sin anularte.|Meditación|Antes de responder hoy a algo que te altere, respira tres veces y elige una respuesta que puedas sostener mañana.|El rey de copas no reprime la marea: aprende a navegarla. La sabiduría emocional es el arte de sentir sin ser gobernado.",
"As de Espada":"Una espada se alza recta y corta el aire: es la verdad nítida, la palabra que aclara y el momento en que una idea se vuelve filo. La carta habla de claridad mental, de decisiones que separan lo verdadero de lo cómodo y del coraje de nombrar lo que estaba callado.|Di la verdad aunque incomode; la claridad libera más de lo que hiere.|La espada se desenvaina para aclarar, no para herir.|Integra la honestidad con puntería: revisa si tu verdad busca comprender o vencer, y usa el filo para cortar la confusión, no a las personas.|Ritual|Escribe la frase verdadera que llevas tiempo callando y léela en voz alta.|La verdad sin compasión es otra forma de violencia. La espada recta enseña que aclarar y herir no son lo mismo, aunque compartan el filo.",
"Dos de Espada":"Dos espadas se cruzan en alto, sostenidas por una figura con los ojos vendados: es la parálisis de la elección, el equilibrio tenso entre dos opciones que no se atreve a mirar. La carta habla de la tregua que no resuelve, de la mente que evita decidir.|Quítate la venda y elige; la neutralidad eterna también es una derrota.|El equilibrio que no decide, se rompe solo.|Integra la pausa sin convertirla en huida: date un plazo para pensar y cúmplelo, aunque la respuesta sea imperfecta.|Meditación|Pon un plazo de 24 horas para decidir eso que llevas aplazando y escribe los criterios que usarás.|La mente que teme equivocarse se queda quieta hasta que la vida elige por ella. El cruce de espadas recuerda que no decidir es una decisión disfrazada.",
"Tres de Espada":"Tres espadas atraviesan un corazón bajo la lluvia: es el dolor lúcido, la verdad que duele y la pena que no se puede maquillar. La carta habla de traiciones, desengaños y de la claridad que llega justo cuando se rompe una ilusión.|Mira la herida de frente; el dolor que se nombra empieza a sanar.|Hay verdades que curan por la herida.|Integra el desengaño sin volverte cínico: acepta lo que la pérdida te enseñó y no cierres el corazón para evitar otra espada.|Ritual|Escribe qué te dolió, qué aprendiste y qué ya no vas a permitir; luego guarda el papel.|El dolor no es una prueba de debilidad, sino un dato de la realidad. La tercera espada enseña que la verdad, aun sangrando, libera.",
"Cuatro de Espada":"Cuatro espadas cuelgan en silencio sobre una figura que descansa: es la pausa necesaria, el retiro para sanar y la mente que se calla para recuperar fuerzas. La carta habla de reposo, de convalecencia y de la sabiduría de parar antes de romperse.|Detente y respira; el descanso también es parte del combate.|La pausa no es rendición: es estrategia.|Integra el descanso sin culpa: reconoce el agotamiento a tiempo y agenda el silencio como agendas cualquier tarea.|Meditación|Reserva hoy veinte minutos sin pantallas para no hacer nada; si aparece culpa, obsérvala y sigue descansando.|La mente que no descansa acaba confundiendo el ruido con la verdad. Las cuatro espadas recuerdan que el filo también necesita reposo.",
"Cinco de Espada":"Una figura recoge las espadas de otros mientras los demás se alejan: es la victoria que deja vacío, el conflicto ganado a costa del vínculo. La carta habla de derrotas humillantes, de la tentación de tener razón y del precio que se paga por ganar sola.|Pregúntate qué has ganado y a quién has perdido por el camino.|Hay victorias que cuestan más que una derrota.|Integra la ambición con ética: revisa dónde tu necesidad de tener razón está desgastando relaciones que te importan.|Meditación|Piensa en un conflicto reciente y escribe qué habrías perdido si hubieras cedido; luego decide si merecía la pena.|El orgullo celebra triunfos que el corazón paga. La quinta espada enseña que se puede ganar la batalla y perder la guerra de pertenecer.",
"Seis de Espada":"Seis espadas viajan en una barca hacia la otra orilla: la mente deja atrás aguas turbias y busca un lugar más tranquilo. La carta habla de la travesía necesaria, del cambio de escenario que no resuelve todo pero permite respirar y de la tristeza que se lleva a cuestas.|Cruza hacia aguas más limpias; no hace falta llegar para empezar a sanar.|Cambiar de orilla no cambia la marea, pero da aire.|Integra la transición sin idealizar el destino: lleva lo aprendido y reconoce que la mente también viaja con su equipaje.|Ofrenda|Da hoy un paso concreto hacia el cambio que necesitas: una llamada, una renuncia o un plan.|El viaje no borra la herida, pero le da distancia. La sexta espada recuerda que a veces sanar empieza por cambiar de orilla.",
"Siete de Espada":"Una figura se aleja con cinco espadas en los brazos mientras dos quedan clavadas: es la astucia, el secreto y la estrategia que no quiere ser vista. La carta habla de engaño, de movimientos silenciosos y de la pregunta de si el atajo es legítimo o solo cómodo.|Sé astuta, pero no confundas inteligencia con trampa.|El atajo más corto puede ser el que más cuesta.|Integra la estrategia con transparencia: revisa si estás ocultando algo por cuidado o por miedo, y elige la verdad cuando el coste sea asumible.|Ritual|Revisa hoy un plan que no le has contado a nadie y pregunta si lo escondes por prudencia o por vergüenza.|La astucia es una herramienta, no una identidad. La séptima espada enseña que quien vive de engaños acaba vigilando su propia sombra.",
"Ocho de Espada":"Ocho espadas rodean a una figura atada y con los ojos vendados: las ataduras son mentales, los barrotes son creencias. La carta habla de la parálisis por miedo, de los límites que se aceptan como destino y de la libertad que empieza al cuestionarlos.|Comprueba si las cuerdas son reales; la mayoría solo están en tu cabeza.|Límite visto es límite vencido a medias.|Integra la autoobservación: nombra el miedo que te paraliza y haz hoy un gesto pequeño que lo contradiga.|Meditación|Escribe la frase que más repites para no actuar y pregúntate si la firmarías en un contrato.|La cárcel más difícil de abandonar es la que se cree merecida. El octavo arcano de espadas recuerda que la puerta no tiene cerradura.",
"Nueve de Espada":"Nueve espadas cuelgan sobre una figura que despierta en la cama con las manos en la cara: es la angustia nocturna, el miedo anticipado y la mente que se castiga antes de que ocurra nada. La carta habla de insomnio, culpa y de un dolor que pide ser hablado.|Saca el miedo de la cabeza y ponlo por escrito; lo que se dice deja de crecer.|La mente inventa cárceles a medianoche.|Integra la ansiedad con compasión: distingue lo que puedes resolver de lo que solo estás temiendo, y no te exijas dormir perfecto.|Meditación|Escribe hoy el peor escenario que temes y al lado qué harías si ocurriera; luego duerme con esa hoja al lado.|El sufrimiento anticipado es una deuda que se paga dos veces. La novena espada enseña que la noche exagera y la mañana corrige.",
"Diez de Espada":"Diez espadas se clavan en una figura caída bajo un cielo que empieza a clarear: es el final absoluto, el punto más bajo tras el cual solo queda levantarse. La carta habla del cierre de un ciclo doloroso, de la derrota total y de la luz que aparece cuando ya no hay nada que defender.|Acepta el final; lo que yace no puede herirte más.|Cuando ya no queda nada que perder, empieza el día.|Integra el final sin dramatizarlo: permite que lo terminado descanse y no lo resucites solo por miedo al vacío.|Ritual|Haz hoy un gesto de cierre: tira, borra o devuelve algo que ya terminó y ocupa espacio.|El fondo no es una condena, sino un suelo firme. La décima espada recuerda que solo desde abajo se puede empezar de nuevo.",
"Sota de Espada":"La sota sostiene una espada y mira alerta, dispuesta a preguntar lo que otros callan: es la mente joven, la curiosidad afilada y el mensaje que llega para desafiar una versión cómoda de los hechos. Anuncia estudio, noticias y la necesidad de informarse antes de opinar.|Pregunta antes de creer; la curiosidad también es una forma de coraje.|Quien pregunta, ya está despierto.|Integra la curiosidad con responsabilidad: contrasta lo que te cuentan y usa lo aprendido para aclarar, no para ganar discusiones.|Ritual|Verifica hoy algo que das por cierto y escucha una versión distinta de la tuya.|La ignorancia tranquila es más cómoda que la duda, y por eso más cara. La sota de espadas enseña que preguntar es empezar a ser libre.",
"Caballo de Espada":"El caballo se lanza al galope con la espada en alto, surcando el cielo como una tormenta: es la acción decidida, la palabra que se dice sin adornos y el riesgo de atropellar a quien no ha pedido guerra. Habla de coraje, de velocidad mental y de la necesidad de apuntar bien.|Actúa con decisión, pero mira a quién arrollas con tu prisa.|El filo que corre mucho, corta lo que no mira.|Integra la franqueza con tacto: revisa si tu rapidez aclara o solo impone, y elige tus batallas.|Ritual|Antes de decir hoy algo que llevas tiempo queriendo soltar, escribe primero cómo lo recibiría la otra persona.|La valentía sin escucha se parece demasiado al atropello. El caballo de espadas recuerda que la verdad también necesita puntería.",
"Reina de Espada":"La reina se sienta erguida y sostiene la espada como quien sostiene un criterio: su mirada no juzga por gusto, distingue. Representa la inteligencia madura, la honestidad sin crueldad y la capacidad de poner límites claros con palabra serena.|Habla claro y con calma; los límites dichos a tiempo evitan guerras.|La claridad serena es el límite más firme.|Integra el criterio propio sin rigidez: separa los hechos de las interpretaciones y deja espacio para cambiar de opinión con argumentos.|Meditación|Di hoy un no claro y amable a algo que ya no quieres sostener.|El juicio maduro no busca culpables, busca verdad. La reina de espadas enseña que la lucidez más alta es la que también se mira a sí misma.",
"Rey de Espada":"El rey se sienta recto con la espada vertical: gobierna desde la ley y la palabra dada, no desde el impulso. Es la maestría mental, la justicia que no se deja sobornar y la responsabilidad de decidir con criterio incluso cuando incomoda.|Decide con principios y sostén tu palabra; la autoridad se construye con coherencia.|La palabra del rey vale tanto como su espada.|Integra la justicia con humildad: revisa si tu ley interior sigue siendo justa o se ha vuelto una excusa para no escuchar.|Meditación|Revisa hoy una decisión importante: escribe el principio que la guía y comprueba que lo cumples también tú.|La ley sin corazón se vuelve tiranía; el corazón sin ley, capricho. El rey de espadas enseña que gobernar es servir a un criterio.",
"As de Oros":"Una moneda única brilla en el centro de la lámina, sostenida como una semilla: es el comienzo material, la oportunidad concreta y el recurso que ya tienes entre manos. La carta habla de trabajo, dinero y de la posibilidad real que pide ser plantada, no admirada.|Toca la tierra: convierte la idea en un primer recurso concreto.|La semilla no germina en la mano.|Integra la oportunidad material con paciencia: da hoy un primer paso tangible y no exijas ver el árbol antes de sembrar.|Ritual|Abre hoy una cuenta, un archivo o un cajón destinado exclusivamente a tu proyecto.|Toda abundancia empieza siendo una semilla pequeña que alguien decide no gastar. El as de oros recuerda que el mundo material también tiene su fe.",
"Dos de Oros":"Dos monedas giran enlazadas por una cinta, como una figura que baila sosteniendo dos platos: es el equilibrio entre dos frentes, la flexibilidad y el juego de malabares con el tiempo o el dinero. La carta habla de adaptación, de trabajos paralelos y de no perder el ritmo.|Mantén el equilibrio sin rigidez; si algo se cae, recógelo y sigue bailando.|El equilibrio no es quietud: es baile.|Integra la flexibilidad con prioridades: decide qué plato es de porcelana y qué plato puede esperar.|Ofrenda|Haz hoy una lista de tus dos frentes abiertos y decide cuál merece más energía esta semana.|La vida rara vez pide una sola cosa a la vez. El dos de oros enseña que la maestría es ritmo, no inmovilidad.",
"Tres de Oros":"Tres monedas sostienen un arco de piedra mientras dos figuras trabajan y una tercera supervisa: es la obra bien hecha, el trabajo en equipo y el reconocimiento del oficio. La carta habla de proyectos que se construyen con método, de aprender de quien sabe y de la satisfacción del trabajo terminado.|Haz tu parte con oficio y deja que otros aporten la suya; la obra es de todos.|Nadie talla solo una catedral.|Integra la colaboración con estándar: exige calidad sin despreciar el aprendizaje, y reconoce el trabajo ajeno como parte del tuyo.|Ofrenda|Revisa hoy una tarea que haces en solitario y pregunta a alguien que sepa más cómo la haría.|El oficio dignifica, pero se vuelve mezquino cuando olvida que toda obra es común. El tres de oros recuerda que construir también es escuchar.",
"Cuatro de Oros":"Una figura abraza cuatro monedas contra el pecho, sentada sobre ellas como si temiera que escaparan: es la seguridad que se vuelve avaricia, el miedo a perder y la rigidez que impide circular. La carta habla de ahorro sano y de control excesivo.|Sostén lo tuyo sin asfixiarlo; lo que no circula se estanca.|El puño cerrado no recibe nada.|Integra la seguridad con generosidad: distingue el ahorro que protege del miedo que encierra, y deja salir algo de valor.|Ofrenda|Da hoy algo que te sobre: tiempo, dinero o atención, sin calcular el retorno.|La riqueza que solo se guarda acaba pareciéndose a la pobreza. El cuatro de oros enseña que poseer es también una forma de estar atado.",
"Cinco de Oros":"Dos figuras cruzan la nieve bajo un vitral encendido, ajenas a la ayuda que tienen al lado: es la escasez material, la sensación de abandono y la pobreza que no solo se mide en dinero. La carta habla de pérdida, de exclusión y de la puerta que sigue abierta aunque no la mires.|Pide ayuda; la puerta está más cerca de lo que crees.|El frío también es una invitación a entrar.|Integra la carencia sin vergüenza: nombra lo que te falta, acepta una mano y no confundas pasar necesidad con no valer.|Ofrenda|Pide hoy una ayuda concreta a alguien de confianza y acepta sin justificarte.|La pobreza más dura es la que se vive en soledad. El cinco de oros recuerda que el socorro existe, pero hay que levantar la mirada.",
"Seis de Oros":"Una figura reparte monedas con una balanza en la mano: es la generosidad justa, el dar sin humillar y el recibir sin servidumbre. La carta habla de ayuda, de préstamos y de la importancia de que el intercambio respete la dignidad de ambos lados.|Da lo que puedas sin convertir a nadie en deudor de tu bondad.|La limosna sin dignidad también empobrece.|Integra la generosidad con equilibrio: revisa si das para ayudar o para sentirte necesario, y aprende a recibir con la misma elegancia.|Ofrenda|Comparte hoy algo con alguien sin esperar nada y sin contarlo después.|El mérito de dar no está en el tamaño de la moneda, sino en la altura con que se entrega. El seis de oros enseña que la justicia también es ternura.",
"Siete de Oros":"Una figura apoya la azada y mira siete monedas colgadas de la planta que ha cultivado: es la pausa del labrador que evalúa su cosecha. La carta habla de paciencia, de inversiones a largo plazo y de la pregunta de si lo sembrado merece seguir siendo cuidado.|Detente a mirar lo que has sembrado y decide qué merece otro ciclo.|Lo sembrado crece cuando no lo arrancas cada día.|Integra la paciencia activa: evalúa con honestidad el progreso real y no confundas espera sabia con dejadez.|Meditación|Revisa hoy un proyecto a largo plazo: escribe qué ha crecido, qué no, y qué necesita este mes.|La paciencia sin revisión es abandono disfrazado de virtud. El siete de oros enseña que cuidar también es saber cuándo cambiar de cultivo.",
"Ocho de Oros":"Una figura trabaja concentrada en su banco, tallando monedas una a una: es el aprendizaje constante, el oficio que se perfecciona y la disciplina que convierte talento en maestría. La carta habla de trabajo enfocado, de práctica repetida y de la humildad de seguir mejorando.|Vuelve al banco y repite; la maestría es una suma de días.|El oficio se aprende con las manos en la masa.|Integra la disciplina con gusto: revisa si trabajas por amor al oficio o solo por miedo a no llegar, y cuida la calidad de lo pequeño.|Ritual|Dedica hoy una hora entera a una sola tarea, sin notificaciones y sin saltar a otra cosa.|El talento sin práctica es una promesa; la práctica sin amor es una condena. El ocho de oros enseña que el camino y la meta se parecen.",
"Nueve de Oros":"Una figura pasea sola por un jardín maduro con un halcón en la mano: es la independencia conquistada, el disfrute de lo propio y la satisfacción de quien se ha hecho cargo de sí misma. La carta habla de autosuficiencia, de bienestar ganado y del derecho a disfrutarlo.|Disfruta lo que has construido; tu independencia también hay que habitarla.|El jardín propio también necesita dueño.|Integra la autonomía sin aislamiento: revisa si tu independencia te hace libre o te separa de lo que te importa.|Ofrenda|Regálate hoy un momento de disfrute solo, sin culpa y sin justificarlo.|La libertad que no se disfruta acaba pareciéndose a otra obligación. El nueve de oros enseña que la dignidad también se celebra.",
"Diez de Oros":"Diez monedas se ordenan como un árbol genealógico bajo un arco: es la herencia, la familia material y el fruto de un esfuerzo que trasciende a una sola persona. La carta habla de patrimonio, de tradiciones y de la responsabilidad de lo que se recibe y se deja.|Cuida lo que heredas y piensa en quien heredará de ti.|Nadie es dueño de un árbol: solo está de paso.|Integra la pertenencia sin encierro: honra el legado que te sostiene y decide qué parte quieres continuar y qué parte termina contigo.|Ofrenda|Escribe hoy una tradición o un bien que quieras cuidar y una cosa que decidas transformar.|La riqueza verdadera es la que se convierte en raíz. El diez de oros enseña que construir también es una forma de recordar.",
"Sota de Oros":"La sota sostiene una moneda y la contempla como un descubrimiento: es el aprendiz de la tierra, el estudiante aplicado y la oportunidad práctica que pide formación. Anuncia noticias de dinero, estudios concretos o un proyecto que empieza por aprender los rudimentos.|Aprende lo básico y hazlo bien; la semilla no se salta la tierra.|Nadie empieza sabiendo dónde va el primer clavo.|Integra la curiosidad práctica: elige una sola habilidad que te sirva de verdad y practícala hasta que salga sola.|Ritual|Inscríbete hoy o empieza a estudiar eso concreto que necesitas para tu proyecto.|El conocimiento que no se aplica es decoración. La sota de oros enseña que aprender un oficio es una forma de plantar futuro.",
"Caballo de Oros":"El caballo avanza despacio y sostiene su moneda sin prisa: es la constancia que no se detiene, el trabajo metódico y la fidelidad a un ritmo propio. La carta habla de paciencia productiva, de rutinas que rinden y del riesgo de la rigidez.|Avanza a tu ritmo y no sueltes la moneda; la constancia vence al talento.|El paso lento no es el paso perdido.|Integra la constancia con flexibilidad: revisa si tu rutina te sirve o se ha vuelto una jaula de costumbres.|Ritual|Elige una rutina pequeña y repítela hoy sin excepción, aunque no tengas ganas.|La tierra no premia los arrebatos, premia las estaciones. El caballo de oros enseña que la fidelidad a lo pequeño construye lo grande.",
"Reina de Oros":"La reina sostiene una moneda sobre el regazo y mira con calma: es la abundancia que se cuida, el hogar próspero y la capacidad de hacer rendir lo que hay. Representa la generosidad práctica, la administración sabia y el bienestar que empieza por una misma.|Cuida tu casa y tus recursos; la prosperidad empieza por lo cercano.|Quien cuida su mesa, alimenta su mundo.|Integra la gestión con ternura: revisa tus cuentas sin castigarte y valora tu trabajo con el mismo cuidado que el de los demás.|Ofrenda|Ordena hoy un espacio de tu casa o de tus cuentas y hazlo con gusto, no con reproche.|La riqueza bien llevada es una forma de amor: a uno mismo y a quienes dependen de uno. La reina de oros enseña que lo material también se cuida con alma.",
"Rey de Oros":"El rey se sienta en su trono rodeado de frutos y monedas: es la maestría material, el imperio que ha construido con método y la autoridad de quien gestiona con criterio. La carta habla de estabilidad, de patrimonio y de la responsabilidad de lo que prospera.|Administra con criterio y comparte la prosperidad; el reino se sostiene entre muchos.|El trono más firme se asienta en la tierra bien cuidada.|Integra el éxito material con sentido: revisa si tu riqueza construye algo más que comodidad, y deja de medir tu valor solo por lo que tienes.|Meditación|Revisa hoy tus recursos y elige una inversión de futuro que también beneficie a alguien más.|El dinero es un buen servidor y un mal dios. El rey de oros enseña que la abundancia madura es la que se vuelve legado."
};
const TXT_GITANO={
"1 de Oros":"Una moneda nueva cae en tu mano: un ingreso pequeño, un encargo, una oportunidad de trabajo que se abre ahora. No es la fortuna que esperabas, es la primera piedra; lo que hagas con ella esta semana decide si se multiplica o se pierde.|Te pide una gestión concreta hoy: cobrar, apuntar, enviar el presupuesto que llevas días aplazando. El dinero nuevo se respeta usándolo, no mirándolo.|La primera moneda pesa más que las promesas.|Haz la gestión que aplazas.|Ritual|Cuenta el dinero que tienes y aparta hoy una moneda para un objetivo concreto; anótalo con fecha.|La riqueza empieza como posibilidad, no como cantidad: no es más rico quien más tiene sino quien menos necesita para empezar.",
"2 de Oros":"Dos monedas cambian de manos: una deuda que se salda o un cobro que llega a medias. La mesa muestra un intercambio real donde das y recibes a la vez, y algo queda sin cuadrar; ese desajuste pequeño crecerá si lo ignoras.|Te pide cerrar la cuenta pendiente antes de que se enfríe: reclama lo que te deben o paga lo que debes. El intercambio justo devuelve la calma al cuerpo y a la cabeza.|El dinero quieto se olvida; el justo circula.|Salda o reclama hoy.|Ofrenda|Salda hoy la deuda o el cobro pendiente; si no puedes cerrarlo, escribe la fecha exacta en que lo harás.|Toda deuda es una relación con el tiempo: quien debe vive mirando atrás, quien presta vive esperando. Saldarla devuelve a ambos al presente.",
"3 de Oros":"Tres monedas sobre la mesa del negocio: el primer fruto de un trabajo que ya se puede tocar. Es una ganancia modesta pero real, y revela que tu oficio empieza a pagar; el error sería gastarla como si fuera el final del camino.|Te pide reconocer lo logrado y reinvertir una parte: separa hoy un porcentaje de lo que entra y deja que el negocio crezca antes de celebrar.|El fruto pequeño también alimenta.|Reinvierte antes de gastar.|Ritual|Separa hoy un pequeño porcentaje de lo que entre y guárdalo en un sitio distinto al del gasto diario.|Ninguna cosecha nace grande: la abundancia es una suma de frutos pequeños que nadie desdeñó.",
"4 de Oros":"Cuatro monedas guardadas bajo llave: tienes lo necesario, pero el puño cerrado ya no protege, aprisiona. Revela miedo a la escasez disfrazado de prudencia, y el momento en que el dinero quieto pesa más que la vida que podría sostener.|Te pide soltar una parte: un gasto que te negabas, una ayuda que no das, un control que ya no te toca. Guarda lo justo y deja circular el resto.|El cofre cerrado no respira.|Abre una pequeña compuerta.|Meditación|Revisa tus gastos fijos y elimina uno pequeño; después siéntate un minuto y observa la resistencia a soltarlo.|La seguridad absoluta es una forma de encierro: quien lo guarda todo por miedo termina guardando también su miedo.",
"5 de Oros":"Cinco monedas y una puerta cerrada: la carencia que se vive como exclusión. No es solo falta de dinero; es la sensación de quedarse fuera del banquete, mirando por el cristal a quienes parecen tenerlo resuelto.|Te pide pedir ayuda concreta en vez de aparentar que puedes solo. Una pregunta dicha a tiempo abre más puertas que el orgullo sostenido.|La puerta se abre más con una pregunta que con orgullo.|Pide, no aparentes.|Ofrenda|Pide hoy un favor concreto a alguien de confianza y deja que te ayude sin justificarte.|La carencia se vuelve insoportable cuando se convierte en secreto: lo que se puede nombrar se puede compartir.",
"6 de Oros":"Seis monedas repartidas: alguien da y alguien recibe, y la carta muestra el punto exacto donde la ayuda se vuelve deuda. Revela un favor que está circulando y el modo en que te coloca: de rodillas o de pie.|Te pide aceptar o dar sin convertir el gesto en cadena: salda un favor pendiente o recibe uno sin devolverlo de inmediato.|El favor justo no ata.|Da o recibe sin contrato.|Ofrenda|Devuelve un favor recibido con un gesto concreto y sin anunciarlo como pago.|La generosidad que espera retorno es comercio con otro nombre; la que libera deja libres a los dos.",
"7 de Oros":"Siete monedas en el arcón: el dinero sembrado que aún no se ve. Revela una espera que impacienta y la tentación de abandonar justo cuando la cosecha empieza a cuajar bajo tierra.|Te pide revisar sin arrancar: mira tus cuentas con calma, ajusta lo que haga falta y no tomes decisiones de pánico por lo que aún no ha madurado.|La cosecha no se apura.|Revisa, no arranques.|Meditación|Haz una revisión tranquila de tus cuentas sin decidir nada hoy; solo mira y respira.|La paciencia no es pasividad: es la forma más difícil de acción, la que sostiene sin forzar.",
"8 de Oros":"Ocho monedas cuentan la historia de un oficio: el trabajo repetido, preciso, que aún no da fama pero ya da sustento. Revela que tu valor se está construyendo en la constancia y no en el golpe de suerte.|Te pide terminar hoy una tarea con precisión y registrar su resultado. El oficio se paga a sí mismo cuando se hace bien aunque nadie mire.|El oficio es la moneda más segura.|Haz una tarea bien hecha.|Ritual|Termina una tarea pendiente con precisión y anota su resultado; que quede registro de lo hecho.|La excelencia es una costumbre, no un acto aislado: el hábito es lo que nos convierte en lo que hacemos.",
"9 de Oros":"Nueve monedas en la mesa: lo ganado ya se puede disfrutar sin pedir permiso. Revela una independencia material que te pertenece y el miedo a perderla si aflojas el control un solo día.|Te pide darte un gusto con lo tuyo sin culpa ni derroche: invita, comparte o compra algo que use lo ganado. Disfrutar también es administrar.|El dinero se disfruta cuando no se teme.|Date el gusto sin culpa.|Ofrenda|Invita o comparte algo con alguien usando lo que has ganado; que el gasto tenga testigo.|El placer medido no empobrece: la alegría está en la medida, no en la acumulación.",
"10 de Oros":"Diez monedas llenan la casa: abundancia estable, herencia, patrimonio que sostiene a los tuyos. Revela que tu seguridad ya no depende solo de ti y que administrar para otros exige otra cabeza.|Te pide pensar a largo plazo: un plan de ahorro, una conversación familiar sobre dinero o una decisión que proteja a quienes dependen de ti.|La casa próspera se hereda con cuidado.|Piensa en los que vienen.|Ritual|Escribe un plan sencillo de estabilidad para los próximos meses; una sola página con tres decisiones.|La verdadera herencia no es lo que se deja, sino la capacidad de cuidarlo: la abundancia sin administración se dispersa en una generación.",
"11 de Oros":"Once monedas se acumulan sin medida: el exceso que pesa o la ganancia que se escapa por descuido. Revela un desorden material donde entra mucho y no queda nada, o donde se retiene tanto que la vida se seca alrededor.|Te pide poner medida: recorta un gasto, devuelve una compra que no te dio nada, ordena el dinero que entra y sale. Más monedas no compran más paz.|Más monedas no compran más paz.|Recorta el exceso.|Meditación|Anota las tres últimas compras que no te dieron satisfacción y qué buscabas realmente en ellas.|El exceso es una forma de miedo: quien no se siente suficiente compra de más para no escucharse.",
"12 de Oros":"Doce monedas cierran el círculo: una etapa económica termina y deja balance. Revela que ya no puedes estirar el mismo presupuesto ni el mismo trabajo, y que el ciclo pide cuentas claras antes de abrir otro.|Te pide hacer balance por escrito y cerrar una cuenta o una etapa material con gratitud. Lo que se cierra bien no vuelve a cobrarte intereses.|El balance también es una puerta.|Cierra con números claros.|Ofrenda|Haz un balance escrito de tus últimos meses y agradécelo en voz alta; después archívalo.|Cerrar un ciclo es un acto de justicia con uno mismo: se reconoce lo vivido y se deja de pagar por lo que ya terminó.",
"1 de Copas":"Una copa se llena de agua clara: un amor nuevo, una amistad que despierta o una emoción que llevaba tiempo dormida. Revela un corazón que se abre y el miedo inmediato a derramarlo por haberlo perdido antes.|Te pide nombrar lo que sientes hoy, aunque no sepas a dónde va. Una emoción reconocida encuentra cauce; una escondida se agria.|El agua nueva pide vaso limpio.|Nombra lo que sientes.|Meditación|Cinco minutos con la mano en el pecho, sintiendo lo que hay sin ponerle nombre ni juicio.|Sentir no es debilidad: es la primera forma de conocimiento, la que llega antes de que la mente aprenda a defenderse.",
"2 de Copas":"Dos copas brindan: un vínculo que se reconoce y se elige, no un amor idealizado sino un encuentro real donde ambos ponen de su parte. Revela que hay reciprocidad disponible si te atreves a pedirla.|Te pide dar y recibir en la misma medida: expresa hoy un afecto pendiente o acepta uno sin minimizarlo. El brindis se rompe si solo una mano sostiene la copa.|El amor se sostiene en el brindis de dos.|Iguala lo que das y recibes.|Ofrenda|Haz un gesto de afecto explícito a alguien querido; dilo con palabras, no con gestos ambiguos.|La amistad es el bien más seguro: no se guarda en cofre pero sostiene cuando todo lo demás falla.",
"3 de Copas":"Tres copas se alzan en fiesta: la amistad que sostiene, la alegría compartida sin cálculo. Revela que te estás aislando de la red que te quiere bien, o que una celebración pendiente lleva demasiado tiempo esperando permiso.|Te pide reuniros de verdad: una llamada, una mesa, un brindis pequeño con alguien real. La alegría repartida no se gasta.|La alegría repartida no se gasta.|Reúnete con los tuyos.|Ritual|Brinda hoy con alguien por un motivo pequeño y real; que no sea una fecha señalada.|La alegría compartida no se divide: se multiplica, porque el ánimo es lo único que crece al repartirse.",
"4 de Copas":"Una copa se ofrece y no la ves: el desencanto que tapa lo bueno que ya está en la mesa. Revela aburrimiento o decepción que te hace rechazar una propuesta antes de mirarla, y el riesgo de confundir hastío con falta de amor.|Te pide mirar lo que el presente te da antes de lamentar lo ausente: acepta una invitación que descartabas o revisa una relación con ojos nuevos.|El aburrimiento también es una puerta cerrada por dentro.|Mira lo que ya tienes.|Meditación|Anota tres cosas buenas que ya tienes y que hoy no estabas mirando; léelas despacio.|La saciedad no siempre viene de tener poco: a veces viene de mirar mal lo que se tiene.",
"5 de Copas":"Cinco copas, algunas caídas: una pena ocupa toda la mirada y esconde lo que sigue en pie. Revela un duelo que aún no has hecho, no por debilidad, sino porque mirar lo perdido duele menos que mirar lo que queda.|Te pide permitir el duelo y después levantar la vista: nombra lo que perdiste, agradécelo y da un paso hacia lo que todavía te espera.|El vaso derramado no es toda la mesa.|Llora y vuelve a mirar.|Ofrenda|Enciende una vela por lo perdido, agradécelo en voz alta y apágala cuando puedas mirar lo que queda.|El duelo no se supera, se atraviesa: lo que se niega a llorar termina llorándose en otro sitio, más tarde y peor.",
"6 de Copas":"Seis copas recuerdan: un amor del pasado, una casa, una versión de ti que vuelve con suavidad. Revela que la nostalgia está ocupando el lugar de una decisión presente, y que el recuerdo visita pero no debe quedarse a dormir.|Te pide honrar el recuerdo sin mudarte a él: contacta con alguien del pasado, pero vuelve a tu vida con algo aprendido.|El pasado visita; no se queda a dormir.|Recuerda y vuelve.|Ritual|Escribe a alguien del pasado; cuenta una anécdota, no abras una herida.|La memoria es un lugar de paso, no una casa: quien se muda al recuerdo deja sin habitar el único tiempo que le pertenece.",
"7 de Copas":"Siete copas flotan: deseos y fantasías que prometen más de lo que dan. Revela una imaginación que te sirve de refugio y el momento exacto en que confundes lo que sueñas con lo que ya estás construyendo.|Te pide elegir un deseo y bajarlo a tierra: escribe qué parte de él ya existe y cuál es solo niebla. La ilusión no alimenta.|La ilusión no alimenta.|Baja un deseo a tierra.|Meditación|Escribe tu deseo y marca qué parte de él ya existe hoy; rodea solo lo comprobable.|La fantasía consuela pero no sostiene: la diferencia entre sueño y proyecto es una fecha y un primer paso.",
"8 de Copas":"Ocho copas dejan la mesa: una partida emocional hacia algo más pleno. Revela que ya sabes lo que no te llena, aunque aún no tengas nombre para lo que buscas; el corazón pide marcharse antes que la cabeza.|Te pide despedirte de lo que ya no nutre, aunque cueste y aunque nadie lo entienda. Dejar de beber también es un acto de amor.|Dejar de beber también es un acto de amor.|Suelta lo que ya no nutre.|Ofrenda|Devuelve o cierra algo que te ata a ese vínculo: un objeto, una conversación, una puerta.|Irse a tiempo es una forma de honestidad: quedarse por costumbre roba a los dos la posibilidad de algo vivo.",
"9 de Copas":"Nueve copas llenas: el deseo del corazón cumplido, la dicha de verlo realizado. Revela un gusto legítimo que estás a punto de arruinar por no permitirte disfrutarlo, o por miedo a que se lo lleve el viento.|Te pide disfrutar y compartir sin culpa: cuenta tu buena noticia a alguien, celebra lo logrado. La dicha aislada se agria.|La copa llena se comparte o se derrama.|Comparte tu alegría.|Ofrenda|Cuenta a alguien una buena noticia tuya sin quitarle importancia.|El placer que se esconde se vuelve sospechoso; el que se comparte se vuelve memoria compartida.",
"10 de Copas":"Diez copas en arco: la familia elegida, el hogar emocional que sostiene. Revela un lugar de pertenencia que existe pero que estás descuidando por costumbre, o una armonía que pide ser dicha en voz alta.|Te pide cuidar la red que te sostiene: reúne a tu gente, prepara una mesa, agradece su presencia. La casa se hace de copas compartidas.|La casa se hace de copas compartidas.|Reúne a tu gente.|Ritual|Prepara una mesa para los tuyos reales y brinda por ellos; que la mesa sea el motivo.|El hogar no es un lugar sino un acuerdo: un grupo de personas que deciden sostenerse cuando el mundo no lo hace.",
"11 de Copas":"Once copas se desbordan: una emoción excesiva que no encuentra cauce. Revela que el agua que te sostiene se ha vuelto inundación: celos, entusiasmo o tristeza que arrastran todo lo que hay alrededor.|Te pide contener el desborde antes de que arrastre lo que quieres: respira, espera, y no respondas desde la cresta de la ola.|El agua sin cauce se vuelve inundación.|Contén antes de responder.|Meditación|Respira trece veces antes de responder a lo que te altera; cuenta en silencio y no hables hasta terminar.|La emoción no pide ser negada sino encauzada: un río sin orillas no riega, arrasa.",
"12 de Copas":"Doce copas cierran el círculo: un ciclo emocional termina y deja paz. Revela que una historia de amor, un duelo o una etapa del corazón ya dio todo lo que tenía que dar, y que quedarse es miedo, no lealtad.|Te pide cerrar con gratitud: escribe una despedida a lo que termina y deja espacio libre. El corazón también necesita finales.|El corazón también necesita finales.|Despide con gratitud.|Ofrenda|Escribe una despedida agradecida a lo que termina y guárdala en un sobre cerrado.|Amar también es saber terminar: el cierre limpio protege lo vivido de convertirse en resentimiento.",
"1 de Espadas":"Una espada desnuda: una verdad que se impone o una decisión que corta de una vez. Revela que llevas tiempo rodeando una evidencia y que la mente ya no soporta más rodeos; el filo está en tu mano.|Te pide decir la verdad y cortar lo que confunde, aunque duela. Nombra hoy en voz alta lo que callas.|La claridad también es un filo.|Nombra la verdad.|Ritual|Escribe la verdad que callas y léela en voz alta una sola vez; después guarda el papel.|La verdad no siempre libera de inmediato: primero duele, luego ordena. Pero sin ella todo lo demás es decorado.",
"2 de Espadas":"Dos espadas cruzadas: un conflicto entre dos que nadie quiere mirar de frente. Revela una paz falsa mantenida a base de silencio, y el desgaste de sostener una tregua que nadie firmó.|Te pide afrontar el desacuerdo en vez de evitarlo: pon sobre la mesa lo que ambos evitan. La paz falsa es una espada sin filo.|La paz falsa es una espada sin filo.|Habla del conflicto.|Meditación|Escribe las dos versiones del conflicto sin juzgar ninguna; después subraya lo que ambas comparten.|Evitar el conflicto no lo disuelve: lo traslada al cuerpo, donde se cobra en tensión lo que no se dice en palabras.",
"3 de Espadas":"Tres espadas atraviesan: una palabra que hiere, una separación que duele, una verdad que llegó tarde. Revela una herida concreta que sigues tocando, y el modo en que el dolor se ha vuelto costumbre.|Te pide decir lo que necesitas decir para que la herida limpie: no para vengarte, sino para dejar de sangrar en silencio.|La palabra corta más que la espada.|Di lo que necesitas.|Ofrenda|Escribe la herida y despídela por escrito; no hace falta enviarla.|El dolor tiene una función: señala dónde hubo verdad. Quien lo adormece sin escucharlo repite la herida en otro sitio.",
"4 de Espadas":"Cuatro espadas reposan: una tregua necesaria, un alto en la batalla mental. Revela que tu cabeza lleva demasiadas noches seguidas de guerra y que el cuerpo ya está pidiendo lo que la mente no concede.|Te pide detenerte de verdad: una pausa sin pantallas, sin conversaciones, sin resolver nada. El descanso también gana batallas.|El descanso también gana batallas.|Para de verdad.|Meditación|Descansa trece minutos sin pantallas ni conversaciones; si puedes, tumbado y a oscuras.|La mente no descansa por dejar de pensar sino por dejar de vigilar: el descanso es una forma de confianza.",
"5 de Espadas":"Cinco espadas ganan y dejan solo al vencedor: una victoria que costó el vínculo. Revela que tienes razón en algo y que la razón te está saliendo cara, porque el otro ya no está al otro lado de la mesa.|Te pide soltar la razón cuando el precio es la relación: cede en una discusión menor o pide perdón por cómo lo dijiste.|Ganar la discusión puede perder el amor.|Cede el argumento.|Ritual|Elige hoy la paz sobre tener razón en una discusión menor; no respondas y observa qué pasa.|Tener razón es el premio más caro: se paga con la soledad de quien ya no encuentra con quién hablar.",
"6 de Espadas":"Seis espadas cruzan el agua: una salida del conflicto hacia aguas más calmas. Revela que la barca ya se movió y que sigues mirando la orilla que dejaste, cargando un peso que no viaja.|Te pide aceptar el paso y soltar lo que no puede ir contigo: una preocupación, un reproche, una versión antigua de la historia.|La barca necesita dejar la orilla.|Suelta el lastre.|Meditación|Visualiza el río y deja ir una preocupación concreta; nómbrala al soltarla.|No todo lo que se deja atrás es una pérdida: parte de lo que cargamos solo servía para hundir la barca.",
"7 de Espadas":"Siete espadas se ocultan: un secreto, una estrategia que no se dice, una verdad que se guarda por cálculo. Revela que estás manejando información a medias y que ese silencio también ocupa espacio en tu cabeza.|Te pide revisar qué estás ocultando y por qué: no todo secreto es traición, pero todo secreto pesa. Decide qué parte puedes decir.|El secreto también pesa.|Revisa lo que callas.|Ritual|Escribe lo que callas y decide qué parte puedes decir y a quién; una sola frase es suficiente.|El secreto es una deuda con uno mismo: se paga en atención constante y en la sospecha de que otros también esconden.",
"8 de Espadas":"Ocho espadas encierran: un conflicto que se vive como cárcel aunque no haya muros. Revela que las ataduras están en el relato que te cuentas, y que la puerta existe aunque tus ojos no la vean.|Te pide dar el primer paso fuera de la trampa que tú mismo ataste: anota tres creencias que te limitan y actúa contra una hoy.|La espada que te atrapa la sostienes tú.|Rompe una creencia.|Meditación|Anota tres creencias que te limitan y respira soltándolas una a una.|La cárcel más eficaz es la que el preso vigila por dentro: cuando nombra los barrotes, descubre que no tienen cerradura.",
"9 de Espadas":"Nueve espadas en la noche: angustia, insomnio, miedo que crece en la oscuridad. Revela que tu mente está anticipando desastres que aún no han ocurrido y que la noche exagera todo lo que teme.|Te pide poner el miedo por escrito y contrastarlo con la realidad: qué parte es hecho y qué parte es película. El papel reduce al monstruo.|La noche exagera lo que temes.|Escribe y contrasta.|Ofrenda|Entrega tu miedo a una vela encendida y escribe al lado qué parte es real y qué parte imaginada.|El miedo nocturno no anuncia el futuro: proyecta el pasado. Distinguir la señal del eco es todo el trabajo.",
"10 de Espadas":"Diez espadas tocan fondo: un conflicto que termina de la forma más dura. Revela que el peor momento ya pasó o está pasando, y que el suelo que tocas hoy es la base desde la que se reconstruye.|Te pide aceptar el final y cerrar con dignidad: no reabras lo que ya murió. Después del fondo viene el suelo.|Después del fondo viene el suelo.|Cierra, no reabras.|Ritual|Pon por escrito el final y guarda el papel como testigo; no lo releas hoy.|Tocar fondo tiene una ventaja cruel y honesta: ya no queda nada que perder, y por eso se puede empezar.",
"11 de Espadas":"Once espadas se mueven sin rumbo: un conflicto que se multiplica por palabras. Revela que cada réplica añade una espada nueva y que estás discutiendo por el gusto de defenderte, no por resolver.|Te pide retirar tu espada: silencia una conversación estéril, no respondas el mensaje que solo busca pelea. No toda batalla merece tu filo.|No toda batalla merece tu filo.|Retírate del ruido.|Meditación|Silencia hoy una conversación que no lleva a ninguna parte; no respondas y observa qué pasa.|El silencio también es una respuesta: la única que no multiplica las espadas.",
"12 de Espadas":"Doce espadas cierran el ciclo: un conflicto que termina y deja lección. Revela que ya estás en condiciones de mirar lo ocurrido sin que duela como antes, y que el filo también enseñó algo.|Te pide cerrar sin rencor: escribe qué aprendiste del conflicto y agradécelo. El ciclo se cierra cuando el aprendizaje se queda contigo.|El filo también enseña.|Cierra con aprendizaje.|Ofrenda|Escribe qué aprendiste del conflicto y agradécelo en voz alta; después cierra el cuaderno.|El rencor es memoria sin aprendizaje: recordar sin extraer la lección convierte el pasado en condena.",
"1 de Bastos":"Una vara enciende: una acción nueva, una chispa de energía que pide salir ya. Revela un impulso creativo o vital que se está apagando por exceso de opiniones, y el momento exacto de encender o perder la cerilla.|Te pide moverte hoy: el primer paso, la llamada, el boceto. La chispa no enciende quieta.|La chispa no enciende quieta.|Da el primer paso.|Ritual|Enciende una cerilla, mira la llama antes de apagarla y después da el primer paso que aplazabas.|El inicio no necesita garantías, necesita contacto: la chispa no pide permiso, pide leña.",
"2 de Bastos":"Dos varas señalan el horizonte: una acción que se prepara y un camino que se elige. Revela que tienes energía de sobra y dirección de menos, y que seguir mirando ambos lados consume el fuego.|Te pide elegir un rumbo antes de acelerar: define la meta y el primer paso concreto. La energía también necesita dirección.|La energía también necesita dirección.|Elige rumbo.|Meditación|Escribe tu meta y visualiza el primer paso con detalle; si no cabe en una frase, aún no está elegida.|La voluntad sin dirección se gasta en sí misma: querer mucho y elegir poco es la forma más común de cansancio.",
"3 de Bastos":"Tres varas se elevan: la energía se expande y el esfuerzo empieza a dar fruto. Revela que lo iniciado tiene raíz y que el siguiente movimiento es ampliar sin perder el suelo.|Te pide extender el proyecto un paso: comparte el plan, pide una alianza, muestra lo que haces a quien pueda abrirte una puerta.|La llama crece cuando se le da aire.|Amplía sin arrancar.|Ofrenda|Comparte tu proyecto con alguien que pueda ayudarte y pídele algo concreto, no una opinión.|Nada crece en secreto para siempre: la obra necesita aire, y el aire son los otros.",
"4 de Bastos":"Cuatro varas forman un hogar: una base que se consolida y merece celebración. Revela que estás tan ocupado corriendo hacia lo siguiente que no has habitado lo ya construido.|Te pide hacer un alto y agradecer: ordena un rincón, prepara una mesa, celebra lo logrado antes de seguir.|La casa se termina cuando alguien la habita.|Habita lo logrado.|Ritual|Ordena un rincón de tu casa como altar de gracias y deja que se vea unos días.|Construir sin habitar es solo acumular paredes: el sentido de una casa aparece cuando alguien se sienta dentro.",
"5 de Bastos":"Cinco varas compiten: una lucha de energías y talentos por el mismo espacio. Revela una fricción donde el ruido tapa lo que importa, y el riesgo de convertir una diferencia en guerra.|Te pide defender tu lugar sin atacar: separa el desacuerdo del ataque, pregunta qué defiende el otro y di qué defiendes tú.|El fuego se prueba en la refriega.|Separa hecho de ataque.|Meditación|Antes de responder a un conflicto, respira y escribe por separado el hecho y la interpretación.|La competencia revela lo que uno valora: se pelea por lo que importa, y a veces lo que importa es solo no perder.",
"6 de Bastos":"Seis varas coronadas: una victoria reconocida, el mérito que se ve. Revela que el esfuerzo empieza a tener testigos y que tu dificultad no está en ganar sino en dejarte ver ganando.|Te pide recibir el reconocimiento sin minimizarlo ni inflarlo, y devolver el gesto a quien te sostuvo.|El laurel se lleva, no se posee.|Recibe y devuelve.|Ofrenda|Agradece a quien te ayudó a ganar y dilo en voz alta delante de otros.|La victoria compartida dura más: el mérito que se reparte se convierte en red, y la red sostiene la próxima subida.",
"7 de Bastos":"Siete varas defienden una altura: una posición que se sostiene frente a la presión. Revela que estás en minoría defendiendo algo que te importa, y que parte de tu cansancio viene de justificarte.|Te pide mantener la postura sin rigidez: defiende el fondo, no la forma, y di no a una petición que te desborda.|Lo conquistado se defiende de pie.|Defiende el fondo.|Ritual|Escribe tu límite principal y colócalo donde lo veas; dilo hoy una vez sin justificarlo.|Sostener una postura no es repetirla: es vivir de forma que no necesite defensa constante.",
"8 de Bastos":"Ocho varas cruzan veloces: noticias, mensajes y acción acelerada. Revela que todo se mueve a la vez y que la urgencia ajena está decidiendo tu ritmo.|Te pide responder con prontitud pero con orden: cierra hoy la comunicación pendiente y elige qué urgencia es realmente tuya.|La flecha no vuelve a preguntar.|Cierra una comunicación.|Meditación|Envía hoy el mensaje que llevas aplazando y después cierra la aplicación; no esperes respuesta.|La velocidad no es dirección: quien confunde urgencia con importancia termina corriendo lejos de lo que quería.",
"9 de Bastos":"Nueve varas en guardia: una resistencia que ya está cansada de defender. Revela una herida antigua que te mantiene alerta incluso cuando ya no hay enemigo, y el desgaste de vivir en guardia.|Te pide bajar la defensa un grado: descansa sin vigilancia, regálate una hora sin alertas ni pantallas.|El centinela también necesita dormir.|Baja la guardia.|Ritual|Regálate una hora sin pantallas ni alertas; deja el teléfono en otra habitación.|Vivir en guardia es una forma de no vivir: el cuerpo no distingue entre amenaza real y recuerdo.",
"10 de Bastos":"Diez varas pesan sobre la espalda: una carga excesiva justo al borde de la meta. Revela que estás cargando responsabilidades que no te tocan y que el peso te está impidiendo ver el final del camino.|Te pide soltar lo que no es tuyo: delega una tarea, pide ayuda, entrega algo que llevas demasiado tiempo sosteniendo.|No todos los fardos son tu camino.|Suelta una carga.|Ofrenda|Entrega hoy una tarea a otra persona y no la recuperes aunque tarde.|Cargar de más no es virtud: es desconfianza disfrazada de generosidad.",
"11 de Bastos":"Once varas arden sin control: una energía excesiva que puede quemar lo que toca. Revela un fuego que empezó siendo impulso y ahora es impaciencia, y el riesgo de incendiar lo que querías construir.|Te pide moderar el ritmo: una pausa real antes de actuar, menos frentes abiertos, menos fuego en la palabra.|El fuego sin cauce se vuelve incendio.|Modera el impulso.|Meditación|Haz una pausa de trece respiraciones antes de actuar; cuenta en silencio sin hacer nada más.|La pasión sin medida no es fuerza: es una casa ardiendo, caliente y habitable solo un instante.",
"12 de Bastos":"Doce varas cierran el ciclo del fuego: una etapa de acción termina y deja brasas. Revela que ya diste lo que podías dar en este frente y que seguir empujando solo aviva ceniza.|Te pide cerrar el esfuerzo con gratitud y guardar lo aprendido: escribe qué te llevas de esta etapa y deja que el fuego descanse.|Las brasas también abonan.|Cierra y agradece.|Ofrenda|Escribe qué aprendiste en esta etapa y agradécelo; después guarda el papel junto a lo que empieza.|El final de un fuego no es su fracaso: las brasas alimentan el siguiente, si alguien sabe esperar."
};
const TXT_ICHING={
"Lo Creativo":"El cielo se mueve con fuerza incesante y ningún obstáculo lo detiene: es el tiempo de la creación pura, donde la energía pide iniciativa y perseverancia. Lo que hoy no se pone en marcha tiende a estancarse, y lo que se inicia con decisión encuentra su cauce.|Actúa con decisión y sostén el impulso sin forzar el resultado; la constancia convierte la chispa en obra.|El cielo crea sin descanso.|Integra tu poder creador sin arrogancia: distingue la fuerza que construye de la que solo quiere dominar, y pon tu energía al servicio de algo que te trascienda.|Ritual|Escribe hoy una intención clara y da el primer paso antes de mediodía.|Crear no es imponer: es sostener el movimiento hasta que tome forma. El cielo no descansa porque su obra no es un logro, sino un modo de estar.",
"Lo Receptivo":"La tierra recibe y sostiene todo lo que cae sobre ella sin rechazar nada: es el tiempo de la receptividad y la nutrición, donde la fuerza está en no imponer. Lo que llega pide espacio, cuidado y paciencia, no dirección.|Recibe, nutre y escucha; la entrega receptiva también es una forma de actuar.|La tierra sostiene sin juzgar.|Integra la receptividad sin borrarte: acoger no es desaparecer, y decir que no a tiempo también es una forma de cuidar.|Meditación|Dedica hoy diez minutos a escuchar tu cuerpo y sus necesidades sin corregirlo.|La entrega verdadera no es pasividad: es la capacidad de sostener sin apropiarse. La tierra fecunda porque no compite con lo que germina.",
"Dificultad Inicial":"Los primeros brotes encuentran tierra dura y deben empujar para salir: es el tiempo del comienzo difícil, cuando todo parece cuesta arriba y la ayuda aún no llega. La dificultad no anuncia fracaso, solo resistencia al nacer.|Persiste en lo pequeño y pide ayuda sin vergüenza; ningún brote sale solo.|Lo que empieza cuesta: después crece.|Integra la paciencia del inicio: no abandones por la primera dureza ni fuerces la tierra, y busca aliados que crean en lo que aún no se ve.|Ritual|Elige un solo paso mínimo de tu proyecto y repítelo cada día durante una semana.|Nada valioso nace sin resistencia. La dificultad inicial no es una señal para detenerse, sino la prueba de que algo real está intentando abrirse camino.",
"Necedad Juvenil":"La niebla cubre la montaña y el aprendiz no distingue el camino: es el tiempo de la inexperiencia, cuando la confianza supera al conocimiento. Pide humildad, preguntas honestas y maestros que corrijan sin humillar.|Pregunta antes de opinar y acepta que todavía no sabes; la ignorancia reconocida es el primer saber.|El que no pregunta, se pierde dos veces.|Integra la humildad del aprendiz: distingue la curiosidad que crece del orgullo que se disfraza de seguridad, y deja que alguien con experiencia te corrija.|Meditación|Busca hoy a una persona que sepa más que tú en un tema y pídele consejo con una pregunta concreta.|La juventud no es un defecto, pero la necedad sí. Quien se atreve a no saber abre la puerta que el orgullo mantiene cerrada.",
"La Espera":"La nube espera la lluvia y el río no puede cruzar todavía: es el tiempo de la espera activa, cuando el momento aún no está maduro. No se trata de rendirse, sino de preparar el ánimo y las fuerzas para cuando la corriente lo permita.|Prepara lo que puedas y espera sin angustia; forzar el paso solo desgasta.|La lluvia llega cuando el cielo está listo, no cuando tienes prisa.|Integra la espera sin pasividad: revisa qué depende de ti mientras esperas y cultiva la paciencia como una forma de confianza.|Meditación|Haz hoy una lista de lo que sí puedes preparar mientras esperas y elige una cosa para adelantar.|Esperar no es perder el tiempo: es reconocer que hay ritmos que no se gobiernan. La nube no se apresura y, aun así, siempre llueve.",
"El Conflicto":"El agua y el cielo se enfrentan y la tensión se vuelve visible: es el tiempo del conflicto abierto, cuando las posiciones se endurecen y cada parte cree tener razón. Pide lucidez, límites y la valentía de no escalar más de lo necesario.|Defiende lo justo con claridad y busca mediación antes de que el fuego crezca.|El conflicto revela lo que el acuerdo callaba.|Integra el desacuerdo sin convertirlo en guerra: separa lo que necesitas de lo que solo quieres ganar, y elige tus batallas con criterio.|Ritual|Escribe hoy tu posición en una frase y la del otro en otra; busca un punto que ambas puedan sostener.|El conflicto no es el fracaso de la convivencia, sino su prueba. Quien sabe discutir sin destruir aprende más que quien siempre evita.",
"El Ejército":"El agua bajo la tierra organiza sus fuerzas en silencio: es el tiempo de la disciplina, la estrategia y la coordinación. Nada se logra con impulsos aislados; hace falta un orden, un mando y una causa que sostenga a quienes avanzan.|Organiza tus fuerzas, define el mando y actúa con disciplina; el desorden pierde antes de empezar.|La victoria empieza en la formación, no en el grito.|Integra la disciplina con propósito: revisa si tu esfuerzo tiene dirección o solo acumula actividad, y cuida a quienes dependen de tu ejemplo.|Ritual|Ordena hoy tus tareas por prioridad y bloquea una hora para la más importante.|Un ejército sin causa se disuelve aunque gane. La fuerza verdadera no está en el número, sino en la coherencia de quienes avanzan juntos.",
"La Solidaridad":"El agua sobre la tierra busca su cauce común y se une a otras corrientes: es el tiempo de la unión con quienes comparten propósito. La fuerza está en la confianza mutua y en llegar a tiempo, sin cálculos ni reservas.|Únete a quien comparte tu causa y ofrece tu lealtad sin condiciones; la unión a tiempo abre lo que la fuerza sola no puede.|El agua encuentra su fuerza en la compañía.|Integra la lealtad sin dependencia: elige bien a quién entregas tu confianza y sostén el vínculo con presencia, no con promesas.|Ofrenda|Acércate hoy a alguien con quien compartes un propósito y propón una acción concreta juntos.|La unión no borra las diferencias: las vuelve cauce. Quien encuentra a los suyos deja de remar contra la corriente.",
"Fuerza Domesticadora":"El viento sopla sobre las nubes y contiene su carga sin soltarla todavía: es el tiempo de la moderación y la suavidad que frena lo que podría desbordarse. No se trata de reprimir, sino de dosificar la fuerza para que no se desperdicie.|Contén el impulso y afina los detalles; la suavidad bien usada vence lo que la fuerza rompe.|El viento que sabe esperar mueve más nubes.|Integra la contención sin tensión: revisa dónde estás gastando energía de más y aprende a retenerla para el momento justo.|Meditación|Antes de responder hoy a algo que te irrite, espera diez respiraciones y observa si el impulso sigue siendo necesario.|La moderación no es cobardía: es economía de la fuerza. El viento domado riega campos; el viento desatado, los arrasa.",
"El Porte":"El cielo sobre el lago describe a quien camina cerca del poder y debe cuidar cada paso: es el tiempo de la conducta cuidadosa, cuando la posición importa y el gesto pequeño tiene consecuencias. Pide respeto, presencia y humildad en el trato.|Camina con atención y trata a cada persona como quisieras ser tratada; el porte abre puertas que la fuerza no alcanza.|El paso cuidadoso llega más lejos que el atropello.|Integra la atención en el trato: revisa cómo hablas a quien no puede devolverte nada y ajusta tu porte a esa medida.|Ritual|Elige hoy una conversación y escúchala hasta el final sin interrumpir ni corregir.|La dignidad no se impone: se camina. Quien sabe estar en el mundo sin pisar a nadie, ya ha aprendido la mitad de la sabiduría.",
"La Paz":"La tierra sobre el cielo permite que lo alto y lo bajo se comuniquen: es el tiempo de la armonía fecunda, cuando las partes encuentran su lugar y el intercambio fluye. Lo pequeño prospera y lo grande se vuelve accesible.|Aprovecha la calma para construir y comparte lo que tienes; la paz se sostiene con intercambio, no con inercia.|Cuando arriba y abajo se escuchan, hay paz.|Integra la armonía sin dormirte: agradece el momento y usa la calma para sembrar lo que sostendrá el siguiente ciclo.|Ofrenda|Comparte hoy algo con alguien que te importe: tiempo, comida o una idea, sin esperar retorno.|La paz no es ausencia de movimiento, sino movimiento bien ordenado. El cielo y la tierra se encuentran cuando cada uno ocupa su lugar.",
"Estancamiento":"El cielo sobre la tierra mantiene separado lo alto de lo bajo: es el tiempo del estancamiento, cuando los canales se cierran y el esfuerzo no encuentra salida. No es momento de forzar, sino de conservar lo esencial y esperar.|Guarda tus fuerzas y mantén tu integridad; lo que no fluye hoy volverá a fluir cuando cambie el tiempo.|El cierre también protege la semilla.|Integra la sequía sin desesperación: revisa qué puedes conservar mientras pasa, y no confundas el mal momento con el final.|Meditación|Haz hoy una lista de lo que sí controlas en esta situación y suelta por escrito lo que no.|El estancamiento no es una condena: es una estación. Quien guarda su centro en la escasez está listo para la abundancia que viene.",
"La Comunidad":"El fuego bajo el cielo ilumina lo que tenemos en común: es el tiempo de la comunidad, cuando el grupo que comparte una causa se vuelve más fuerte que la suma de sus partes. Pide generosidad, transparencia y un propósito que incluya a todos.|Comparte la causa y no excluyas a nadie sin motivo; la comunidad se construye con hechos visibles.|El fuego se enciende mejor entre muchos.|Integra la pertenencia sin sectarismo: revisa si tu grupo une o separa, y recuerda que la fuerza común exige reglas claras.|Ofrenda|Propón hoy al grupo una acción conjunta que beneficie también a quien no está dentro.|Nadie se salva solo, pero tampoco nadie se salva por pertenecer: la comunidad es una tarea, no un refugio.",
"Gran Posesión":"El fuego sobre el cielo ilumina la abundancia y la hace visible: es el tiempo de la gran posesión, cuando tienes recursos, talento o respaldo para hacer algo grande. La abundancia pide administración, generosidad y humildad.|Administra lo que tienes con criterio y ponlo al servicio de algo mayor; la abundancia sin propósito se corrompe.|La abundancia es una responsabilidad, no un trofeo.|Integra el éxito sin apropiártelo: reconoce lo que te fue dado y compártelo antes de que el miedo a perderlo te domine.|Ofrenda|Elige hoy un recurso tuyo y úsalo para ayudar a alguien concreto, sin publicidad.|Tener mucho no es lo mismo que ser mucho. El fuego ilumina, pero solo mientras encuentra algo que merezca ser iluminado.",
"La Modestia":"La montaña bajo la tierra contiene su altura sin exhibirla: es el tiempo de la modestia, la humildad que sostiene y abre paso. Quien no necesita demostrar su valor inspira confianza y encuentra aliados donde otros solo encuentran resistencias.|Baja el volumen de tu orgullo y deja que tus hechos hablen; la modestia no resta, multiplica.|La montaña que no presume llega más alto.|Integra la humildad sin menospreciarte: reconocer tus límites no es negar tus dones, sino usarlos sin ruido.|Meditación|Haz hoy algo bien y no lo cuentes; observa qué sientes al no recibir reconocimiento.|La modestia no es la ausencia de valor, sino su forma más estable. Lo que se sostiene sin aplauso tiene raíces más profundas.",
"El Entusiasmo":"El trueno sobre la tierra despierta a todos y convoca a la acción: es el tiempo del entusiasmo que mueve, inspira y reúne. La alegría compartida tiene fuerza, pero necesita orden para no dispersarse.|Deja que el entusiasmo te mueva y ordena su energía; la alegría sin dirección se apaga rápido.|El trueno despierta, pero la tierra sostiene.|Integra la pasión con estructura: revisa si tu entusiasmo construye o solo agita, y elige un cauce concreto para tanta energía.|Ritual|Empieza hoy eso que te ilusiona con un primer paso visible y horario real.|El entusiasmo es un comienzo, no un método. Quien sabe encauzarlo convierte la fiesta en obra; quien no, en ruido.",
"El Seguimiento":"El lago bajo el trueno sigue el flujo sin perder su centro: es el tiempo de seguir lo que merece ser seguido, con lealtad y flexibilidad. Pide discernir a quién o a qué entregas tu rumbo, y mantener el propio eje mientras acompañas.|Elige bien a quién sigues y síguelo con constancia; el seguidor sabio no pierde su centro.|Seguir no es perderse: es elegir el cauce.|Integra la lealtad con criterio: revisa si sigues por convicción o por miedo a decidir, y conserva tu voz dentro del camino común.|Meditación|Pregúntate hoy a qué estás dedicando tu tiempo y si ese rumbo lo elegiste tú.|Nadie camina sin referencias, pero el seguidor que no piensa acaba siendo sombra. El buen discípulo aprende del maestro sin dejar de ser él.",
"La Corrección":"El viento bajo la montaña remueve lo que estaba quieto y podrido: es el tiempo de reparar lo dañado, corregir lo que se abandonó y devolver la salud a lo que se deterioró. Pide revisar el pasado con honestidad y actuar con cuidado.|Repara lo que se rompió por descuido y corrige el rumbo antes de seguir; lo dañado también puede sanar.|Lo que se pudre pide aire, no disimulo.|Integra la corrección sin castigo: reconoce tu parte en el deterioro, asume lo que toca y no repitas el patrón que lo causó.|Ritual|Elige hoy una situación deteriorada y da un paso concreto para repararla: una disculpa, una limpieza o una llamada.|Corregir no es borrar el pasado: es devolverle salud al presente. El viento que entra en lo cerrado trae vida, aunque incomode.",
"Acercamiento":"La tierra sobre el lago describe la cercanía que abre paso y la influencia que crece: es el tiempo del acercamiento, cuando lo bueno se aproxima y conviene recibirlo con apertura. Pide presencia, generosidad y no dejar pasar la ocasión.|Acércate a lo que te hace bien y recibe lo que llega; la proximidad también se cultiva.|La orilla se acerca al agua cuando deja de temerla.|Integra la apertura sin ingenuidad: revisa quién se acerca y con qué intención, y elige a quién abres tu espacio.|Ofrenda|Escribe hoy a alguien que hace tiempo no ves y propón un encuentro cercano.|La cercanía no se mide en distancia, sino en atención. Quien está cerca de verdad escucha antes de hablar.",
"Contemplación":"El viento sobre la tierra mira sin juzgar y ve el conjunto: es el tiempo de la contemplación, cuando conviene detenerse a observar antes de actuar. La mirada amplia revela lo que la prisa esconde y ordena lo que parecía caos.|Detente a mirar el conjunto y no te quedes solo en el detalle; ver con calma es una forma de actuar.|Quien mira el bosque no se pierde en el árbol.|Integra la observación sin distancia fría: mira también lo que sientes al mirar, y usa lo que ves para elegir mejor.|Meditación|Dedica hoy quince minutos a observar algo sin intervenir: tu casa, tu barrio o tu propia respiración.|La mirada contemplativa no huye del mundo: lo ve mejor. Antes de mover una pieza, conviene entender el tablero.",
"Masticación":"El trueno bajo el fuego muerde y tritura lo que impide el paso: es el tiempo de la decisión que corta, de la palabra clara y de la justicia que separa lo que debe separarse. Pide firmeza, pero también conciencia del daño que puede causar.|Di lo que hay que decir y corta lo que ya no puede seguir; la claridad a tiempo evita males mayores.|Morder a tiempo evita el veneno.|Integra la firmeza con justicia: revisa si tu corte busca corregir o castigar, y ajusta la medida del daño al tamaño del problema.|Ritual|Escribe hoy una decisión pendiente y las consecuencias de no tomarla; luego actúa.|El filo que corrige también puede herir. La justicia madura no disfruta del castigo: lo mide y lo limita.",
"La Gracia":"La montaña bajo el fuego embellece el paisaje con lo justo: es el tiempo de la gracia, la belleza de lo simple y el adorno que no oculta sino que revela. Pide elegancia, proporción y la humildad de no añadir más de lo necesario.|Cuida la forma sin perder la esencia; la belleza que no adorna en exceso ilumina.|La gracia es la forma que no estorba.|Integra la estética con verdad: revisa si tu cuidado de la imagen revela o disimula, y elige la sencillez que deja ver lo real.|Ofrenda|Ordena hoy un espacio o un texto quitando lo que sobra en lugar de añadir algo nuevo.|La belleza no es un lujo: es una forma de respeto. Pero cuando la forma se vuelve máscara, deja de ser gracia y empieza a ser miedo.",
"Desintegración":"La montaña sobre la tierra se desmorona y lo viejo cae: es el tiempo de la desintegración, cuando las estructuras que ya no sirven se derrumban para dejar espacio. No es una desgracia si no te aferras a lo que se va.|Deja caer lo que ya no sostiene y protege lo esencial; resistirse al derrumbe solo alarga el daño.|Lo que se cae ya estaba agrietado.|Integra el desprendimiento sin dramatismo: reconoce qué parte de ti sostenía lo que se derrumba y conserva solo lo que sigue siendo verdad.|Meditación|Haz hoy una lista de lo que ya terminó y di en voz alta que puede irse.|Los derrumbes no destruyen el terreno: lo limpian. Lo que cae deja sitio a lo que necesita nacer.",
"El Retorno":"El trueno bajo la tierra anuncia que la vida vuelve tras el invierno: es el tiempo del retorno, cuando lo que parecía perdido regresa y el ciclo se renueva. Pide regresar al origen, corregir el rumbo y no avergonzarse de volver.|Vuelve a lo que te hacía bien y corrige el camino sin castigarte; el retorno honesto es un nuevo comienzo.|La raíz también sabe volver.|Integra el regreso sin nostalgia paralizante: reconoce el error, repara lo posible y camina de nuevo con lo aprendido.|Ritual|Retoma hoy algo que abandonaste por miedo o pereza, con una acción pequeña y real.|Volver no es retroceder si el camino lo pide. La semilla que pasa el invierno bajo tierra no está muerta: está esperando.",
"Inocencia":"El trueno bajo el cielo actúa sin cálculo ni segunda intención: es el tiempo de la inocencia, cuando la acción pura y la confianza abren caminos que la astucia cierra. Pide obrar con limpieza y no contaminar el impulso con sospechas.|Actúa con limpieza y sin doblez; lo que se hace de buena fe encuentra su cauce.|El gesto limpio no necesita defensa.|Integra la espontaneidad con responsabilidad: revisa si tu inocencia es confianza o ingenuidad, y actúa con verdad sin esperar recompensa.|Meditación|Haz hoy algo bueno sin contarlo ni esperar respuesta, y observa qué se mueve dentro de ti.|La inocencia no es ignorancia: es la decisión de no ensuciar el propio gesto. Quien actúa sin trampa deja de necesitar justificaciones.",
"Fuerza Mayor":"La montaña bajo el cielo contiene una energía inmensa que se prepara para moverse: es el tiempo de la gran fuerza acumulada, cuando el poder está listo pero aún no ha encontrado su salida. Pide contención, dominio propio y paciencia activa.|Domina tu fuerza antes de usarla; la energía contenida a tiempo se vuelve imparable.|El toro se sujeta mejor antes de soltarse.|Integra el poder sin violencia: revisa qué parte de tu fuerza pide salir y si el mundo está listo para recibirla, y elige el momento con cuidado.|Ritual|Identifica hoy una energía que llevas dentro y dale un cauce concreto: deporte, escritura o trabajo manual.|La fuerza sin dominio es catástrofe; el dominio sin fuerza es impotencia. La grandeza está en saber cuándo abrir la puerta.",
"Nutrición":"La montaña sobre el trueno describe el cuidado del cuerpo y del alma: es el tiempo de nutrir lo que te sostiene, desde la comida hasta las palabras que te dices. Pide atención a lo que entra y a quién alimentas con tu tiempo.|Cuida lo que te alimenta y sé consciente de lo que alimentas; la boca y el oído también construyen.|Se nutre de lo que se elige, no de lo que se traga.|Integra el autocuidado sin egoísmo: revisa qué te nutre de verdad y qué solo te llena de ruido, y ajusta la dieta de tu atención.|Ofrenda|Prepara hoy una comida con calma y cómete sin pantallas; dale el mismo cuidado a una idea que quieras nutrir.|Nadie da lo que no tiene, y nadie es lo que no come. Nutrirse es un acto de responsabilidad con lo que uno pone en el mundo.",
"Preponderancia Grande":"El lago sobre el viento acumula un peso que ya no puede sostenerse: es el tiempo del exceso, cuando algo ha crecido más de la cuenta y pide equilibrio. La estructura se dobla y hay que decidir qué sostener y qué aligerar.|Aligera lo que pesa de más antes de que la estructura ceda; el exceso también es una forma de falta.|Lo que crece sin límite se rompe por su propio peso.|Integra la medida en la abundancia: revisa dónde te has excedido y elige una carga concreta que puedas soltar hoy.|Meditación|Haz una lista de tus excesos actuales y elige uno para reducirlo esta semana.|La grandeza preponderante anuncia su caída si no aprende a repartirse. Hasta la viga más fuerte necesita apoyos.",
"El Agua":"El agua sobre el agua muestra el peligro que se atraviesa fluyendo, no golpeando: es el tiempo de las aguas profundas, cuando el miedo acecha y solo la calma interior permite cruzar. Pide confianza, adaptación y no luchar contra la corriente.|Cruza el peligro con calma y adaptación; el agua enseña el camino a quien no se resiste.|El río vence a la piedra por cansancio, no por fuerza.|Integra el coraje sereno: nombra el miedo, calcula el riesgo real y avanza paso a paso por donde el terreno lo permita.|Meditación|Escribe hoy el miedo que te preocupa y una acción concreta que puedas hacer aunque esté presente.|El peligro se atraviesa, no se niega. Quien conserva su centro en medio de la corriente descubre que el agua también sabe llevar.",
"El Fuego":"El fuego sobre el fuego ilumina y se sostiene en lo que ilumina: es el tiempo de la claridad, cuando la conciencia brilla y todo pide ser visto. Pide lucidez, cuidado de la llama y la humildad de saber que la luz también proyecta sombras.|Cuida tu claridad y compártela sin quemar; la luz se sostiene en lo que ilumina.|El fuego vive de lo que da luz.|Integra la lucidez sin arrogancia: revisa si tu claridad ilumina o deslumbra, y deja espacio a lo que aún no comprendes.|Ritual|Escribe hoy lo que tienes claro y lo que no; comparte lo primero y pregunta por lo segundo.|La conciencia es un fuego que necesita alimento y límite. Iluminar no es poseer la verdad, sino hacerla habitable.",
"Influencia":"El lago sobre la montaña atrae y conmueve sin tocar: es el tiempo de la influencia, cuando el magnetismo personal o la afinidad mueven a otros. Pide sinceridad, apertura y cuidado con lo que se atrae.|Deja que tu presencia hable y elige qué atraes; la influencia verdadera nace del ejemplo.|Lo que se parece, se atrae; lo que se finge, se desgasta.|Integra la atracción con responsabilidad: revisa qué estás provocando en los demás y si tu ejemplo sostiene lo que tu palabra promete.|Ofrenda|Haz hoy un gesto de atención sincera hacia alguien sin intentar convencerlo de nada.|La influencia no se impone: se contagia. Quien quiere mover a otros empieza por ser aquello que quiere ver.",
"Duración":"El trueno sobre el viento sostiene el tiempo con constancia: es el tiempo de la duración, cuando lo que perdura se construye con hábitos y no con arrebatos. Pide firmeza, flexibilidad y fidelidad a un rumbo elegido.|Sostén lo que empezaste con constancia y adaptación; lo duradero se hace de días, no de impulsos.|El tiempo premia a quien no lo traiciona.|Integra la constancia sin rigidez: revisa si tu rutina sigue sirviendo al propósito o se ha vuelto solo costumbre, y ajusta sin abandonar.|Ritual|Elige un hábito pequeño y cúmplelo hoy con la misma seriedad que una cita importante.|La duración no es resistencia: es fidelidad en movimiento. Lo que permanece no está quieto, está bien enraizado.",
"Retirada":"El cielo sobre la montaña se aleja a tiempo: es el tiempo de la retirada, cuando lo sabio es apartarse antes de que la situación dañe. No es cobardía, sino estrategia y respeto por uno mismo.|Retírate a tiempo y sin ruido; conservar la integridad vale más que ganar una posición.|Quien sabe irse, conserva su fuerza.|Integra la retirada sin resentimiento: revisa qué te empuja a quedarte donde ya no estás y elige irte con dignidad, sin incendiar el camino.|Meditación|Escribe hoy de qué situación necesitas distanciarte y cuál será tu primer paso para hacerlo.|La retirada bien hecha no huye: se ordena. A veces el movimiento más valiente es el que te saca del lugar donde ya no puedes ser tú.",
"Poder Grande":"El trueno sobre el cielo impone su fuerza y debe usarla con justicia: es el tiempo del gran poder, cuando la energía propia se vuelve visible y capaz de cambiar las cosas. Pide responsabilidad, autocontrol y conciencia del impacto.|Usa tu fuerza con justicia y no te dejes llevar por la arrogancia; el poder se mide por lo que protege.|La fuerza sin justicia se destruye a sí misma.|Integra el poder con ética: revisa a quién afecta tu decisión y si puedes sostenerla sin abusar de tu posición.|Ritual|Antes de imponer hoy tu criterio, pregunta a alguien afectado qué necesita.|El poder grande no se demuestra en el rugido, sino en lo que se atreve a no hacer. Quien puede dañar y no lo hace, empieza a gobernar.",
"Progreso":"El fuego sobre la tierra avanza e ilumina el camino: es el tiempo del progreso, cuando lo que haces se vuelve visible y encuentra reconocimiento. Pide constancia, humildad y no confundir el avance con la llegada.|Avanza con constancia y comparte el progreso; la luz que crece también alumbra a otros.|El fuego que avanza deja camino.|Integra el progreso sin vértigo: revisa si avanzas hacia algo que eliges o solo huyes de donde estabas.|Ofrenda|Da hoy un paso visible en tu proyecto y cuéntaselo a alguien que pueda apoyarte.|El progreso no es una línea recta: es una luz que se mueve. Lo importante no es cuánto avanzas, sino hacia dónde alumbra.",
"Oscuridad":"La tierra sobre el fuego esconde la luz y obliga a protegerla: es el tiempo de la oscuridad, cuando la claridad debe cuidarse de quien no puede recibirla. Pide discreción, paciencia y no rendirse a la noche.|Protege tu luz y no la expongas a quien la apagaría; la oscuridad también enseña a ver de otra forma.|Hay luces que crecen escondidas.|Integra la discreción sin aislamiento: elige a quién mostrar tu fuego y no confundas silencio con renuncia.|Meditación|Haz hoy una lista de lo que necesitas proteger de la mirada de otros y guarda una de esas cosas en silencio.|La oscuridad no es enemiga de la luz: la obliga a hacerse más honda. Lo que brilla sin testigos se vuelve más verdadero.",
"Familia":"El viento sobre el fuego aviva el hogar y ordena el cariño: es el tiempo de la familia, del vínculo que se construye con roles claros y presencia diaria. Pide coherencia, cuidado y palabra que acompañe al gesto.|Cuida tu hogar con presencia y coherencia; el cariño se demuestra en lo cotidiano.|La casa se sostiene en lo que se dice y se hace.|Integra el cuidado sin control: revisa si tu manera de proteger da espacio o asfixia, y ajusta tu papel según lo que el vínculo necesita hoy.|Ofrenda|Dedica hoy un rato a alguien de tu casa sin distracciones y pregúntale cómo está de verdad.|La familia no se elige, pero el modo de habitarla sí. El hogar es el lugar donde se aprende a querer sin poseer.",
"Oposición":"El fuego sobre el lago arde separado del agua: es el tiempo de la oposición, cuando dos visiones no pueden fundirse y solo cabe reconocer la diferencia. Pide tolerancia, límites y la lucidez de no forzar la unidad.|Reconoce la diferencia y busca lo que aún comparten; no todo desencuentro pide ruptura.|El agua y el fuego pueden mirarse sin apagarse.|Integra la diferencia sin juicio: revisa qué te molesta del otro y si eso también habita en ti, y elige convivir sin ceder tu centro.|Meditación|Piénsate hoy en una persona con la que chocas y escribe una cosa que admiras de ella.|La oposición no es una guerra: es una frontera. En la frontera se puede comerciar, aprender y hasta amar, si no se intenta conquistar.",
"Obstrucción":"El agua sobre la montaña encuentra el paso bloqueado: es el tiempo de la obstrucción, cuando el camino directo no existe y forzar solo agrava el atasco. Pide paciencia, rodeo y ayuda externa.|Rodea el obstáculo en lugar de chocar; pedir ayuda también es avanzar.|La montaña no se mueve: se rodea.|Integra la flexibilidad ante el bloqueo: revisa si tu terquedad alimenta la dificultad y busca otra vía, aunque tarde más.|Meditación|Escribe hoy tres formas de llegar a tu objetivo evitando el obstáculo principal.|El obstáculo no siempre es un castigo: a veces es una corrección de ruta. Quien rodea con humildad llega antes que quien insiste contra la roca.",
"Liberación":"El trueno sobre el agua estalla y escampa: es el tiempo de la liberación, cuando la tensión se rompe y el aire vuelve. Pide soltar lo que se retenía, resolver lo pendiente y no recrear la tormenta por costumbre.|Suelta lo que retienes y resuelve lo pendiente sin demora; la tormenta que escampa deja aire limpio.|Después de la descarga, vuelve la calma.|Integra la liberación sin exceso: revisa qué necesitas soltar de verdad y qué solo quieres descargar sobre otros.|Ritual|Escribe hoy lo que llevas retenido y da un paso para resolverlo o perdonarlo.|La liberación no es venganza: es limpieza. La tormenta que se descarga a tiempo no destruye la casa.",
"Disminución":"La montaña sobre el lago reduce para ganar en esencia: es el tiempo de la disminución, cuando quitar algo mejora el conjunto. Pide generosidad, desprendimiento y confianza en que menos puede ser más.|Reduce lo que sobra y da de lo que tienes; la pérdida elegida abre espacio a lo esencial.|Quitar a tiempo es una forma de dar.|Integra la sobriedad sin pobreza: revisa qué exceso te impide ver lo importante y elige renunciar a algo concreto.|Ofrenda|Regala hoy algo que no usas y no lo reemplaces.|Disminuir no es empobrecer: es aligerar. Cuando se quita lo que estorba, lo que queda respira.",
"Aumento":"El viento sobre el trueno crece sin perder la raíz: es el tiempo del aumento, cuando lo que se cultiva prospera y conviene aprovechar el impulso. Pide generosidad, movimiento y atención a lo que se expande.|Aprovecha el crecimiento para dar y compartir; lo que crece sin raíz se seca.|Crecer bien es crecer hacia dentro y hacia fuera.|Integra la expansión sin desarraigo: revisa de dónde vienes y qué parte de tu crecimiento nutre a otros, no solo a ti.|Ofrenda|Comparte hoy algo de tu crecimiento: conocimiento, tiempo o recursos, con quien lo necesite.|El aumento verdadero no se mide en lo que acumulas, sino en lo que puedes sostener. La planta que crece olvidando su raíz cae con el primer viento.",
"Resolución":"El lago sobre el cielo muestra la decisión firme que corta la duda: es el tiempo de la resolución, cuando hay que pronunciarse sin ambigüedades. Pide claridad, valor y la honestidad de sostener lo decidido.|Decide con claridad y sostén tu palabra; la ambigüedad prolonga el conflicto.|La duda que no se corta, se enquista.|Integra la decisión sin precipitación: revisa si ya tienes lo necesario para elegir y no uses la espera para evitar la responsabilidad.|Ritual|Toma hoy una decisión que llevas aplazando y comunícala en voz alta.|Resolver no siempre es acertar: es asumir el rumbo. Quien decide con verdad puede corregir; quien nunca decide, solo acumula tiempo.",
"Encuentro":"El cielo sobre el viento deja que la tentación llegue y pida discernimiento: es el tiempo del encuentro inesperado, cuando algo o alguien aparece con fuerza y pone a prueba tu centro. Pide atención, límites y lucidez sobre lo que atraes.|Recibe lo que llega sin entregar tu centro; no todo encuentro es una invitación.|La tentación también enseña lo que deseas.|Integra la atracción con conciencia: revisa qué parte de ti responde y si ese encuentro te construye o te dispersa.|Meditación|Cuando hoy sientas un impulso fuerte, espera y pregunta qué necesita de ti realmente.|El encuentro revela, no obliga. La fuerza que aparece de pronto es una pregunta sobre tus límites, no una orden de cruzarlos.",
"Reunión":"El lago sobre la tierra congrega y potencia lo individual: es el tiempo de la reunión, cuando las personas se juntan y lo común se vuelve más fuerte. Pide hospitalidad, generosidad y un centro claro que evite el caos.|Reúne a los tuyos en torno a algo que valga la pena y ofrece un centro claro; la multitud sin causa se dispersa.|Juntos se llega más lejos si alguien sostiene el rumbo.|Integra la vida social sin perder el eje: revisa qué te reúne con los demás y si ese vínculo te nutre o solo te distrae.|Ofrenda|Convoca hoy a dos o tres personas para algo concreto y cuida que todas tengan voz.|La reunión multiplica lo que cada uno trae, pero también multiplica el ruido. La sabiduría está en dar un centro sin acapararlo.",
"Subida":"La tierra sobre el viento asciende paso a paso: es el tiempo de la subida, cuando el esfuerzo sostenido te lleva más alto sin saltos. Pide constancia, humildad y atención a cada peldaño.|Sube paso a paso y sin vanidad; la altura se conquista con paciencia.|La escalera se sube escalón a escalón.|Integra la ambición con método: revisa si estás subiendo por el camino que eliges y si puedes sostener la altura a la que aspiras.|Ritual|Define hoy el siguiente peldaño concreto de tu proyecto y súbelo sin mirar la cima.|La subida no premia al más rápido, sino al que no se salta escalones. Quien llega arriba sin haber subido, no sabe dónde está.",
"Opresión":"El lago sobre el agua se agota y pide descanso: es el tiempo de la opresión, cuando las circunstancias aprietan y las fuerzas faltan. No es momento de grandes gestos, sino de recuperar lo mínimo y pedir ayuda.|Descansa y pide ayuda; aguantar sin límite no es virtud.|El pozo se agota si todos beben y nadie lo cuida.|Integra el límite sin culpa: reconoce el agotamiento, reduce lo que puedas y no confundas resistir con merecer.|Meditación|Elimina hoy una tarea de tu lista y usa ese tiempo para descansar de verdad.|La opresión no se vence con más presión: se alivia con cuidado. Hasta el agua necesita un cauce que no la desborde.",
"Pozo":"El agua bajo la madera muestra la fuente interior que siempre está disponible: es el tiempo del pozo, cuando los recursos profundos siguen ahí aunque cueste verlos. Pide paciencia, constancia y saber sacar agua sin agotar la fuente.|Baja a tu fuente y saca agua con constancia; lo que nutre de verdad está más hondo de lo que crees.|El pozo no se agota por dar, sino por no cuidarse.|Integra la introspección con servicio: revisa qué necesitas nutrir en ti para poder dar sin secarte, y ofrece lo que tienes sin vaciarte.|Meditación|Dedica hoy un rato a preguntarte qué te sostiene de verdad y cómo puedes cuidarlo.|El pozo es una imagen de la intimidad: profundo, oscuro y generoso. Quien aprende a bajar encuentra agua incluso en la sequía.",
"Revolución":"El lago sobre el fuego estalla en un cambio radical: es el tiempo de la revolución, cuando lo viejo debe transformarse y la renovación purifica. Pide coraje, oportunidad y conciencia de que todo cambio exige una muerte pequeña.|Cambia lo que ya no puede seguir y hazlo en el momento justo; la revolución a destiempo destruye sin construir.|Lo que arde se transforma; lo que se resiste, se rompe.|Integra el cambio sin violencia innecesaria: revisa qué necesitas transformar de verdad y qué solo quieres destruir por ira.|Ritual|Identifica hoy una costumbre que ya no te sirve y sustitúyela por una acción nueva.|La revolución no es solo ruptura: es alquimia. El fuego que transforma también puede quemar; la diferencia está en la conciencia con que se enciende.",
"Caldero":"El fuego sobre la madera transforma lo crudo en alimento: es el tiempo del caldero, cuando la experiencia se cocina y se convierte en sabiduría. Pide paciencia, cuidado y la disposición de dejar que las cosas se transformen a fuego lento.|Deja que lo vivido se cocine y se transforme; la prisa quema lo que la paciencia sazona.|El caldero enseña que transformar es cuidar.|Integra la elaboración sin control: revisa qué experiencia necesitas digerir y dale tiempo en lugar de forzar conclusiones.|Ofrenda|Cocina hoy algo con calma y, mientras lo haces, piensa en lo que estás transformando dentro de ti.|La sabiduría no es acumular experiencia, sino cocinarla. El caldero recuerda que hasta el dolor puede volverse alimento si se cuida el fuego.",
"Suscitativo":"El trueno sobre el trueno sacude y despierta: es el tiempo de la conmoción, cuando algo rompe la calma y obliga a reaccionar. Pide presencia, valentía y no quedarse paralizado por el sobresalto.|Deja que la sacudida te despierte y responde con presencia; el susto también es una llamada.|El trueno no pregunta: despierta.|Integra la conmoción sin pánico: revisa qué te ha sacudido de verdad y qué te pide cambiar, antes de volver a la rutina.|Ritual|Escribe hoy qué te ha removido en los últimos días y una acción que responda a ese aviso.|El trueno no viene a destruir: viene a interrumpir. A veces la vida necesita hacer ruido para que escuchemos algo importante.",
"Aquietamiento":"La montaña sobre la montaña impone quietud y revela lo que el movimiento oculta: es el tiempo del aquietamiento, cuando conviene parar, callar y mirar dentro. Pide silencio, presencia y no llenar el vacío por miedo.|Detente y calla; la quietud desvela lo que la actividad esconde.|La montaña no corre y, aun así, llega.|Integra la quietud sin aislamiento: revisa qué evitas al estar siempre en movimiento y qué aparece cuando te detienes.|Meditación|Siéntate hoy diez minutos sin hacer nada; cuando aparezca la urgencia de moverte, observa qué hay debajo.|La quietud no es pasividad: es atención sin ruido. En el silencio profundo se escucha la voz que el mundo tapa.",
"Desarrollo":"La madera sobre la montaña crece despacio y firme: es el tiempo del desarrollo gradual, cuando el progreso se construye sin saltos y cada etapa sostiene la siguiente. Pide paciencia, orden y confianza en el proceso.|Crece paso a paso y no forces la etapa; lo que madura despacio dura más.|El árbol no se apura y florece a tiempo.|Integra la paciencia del proceso: revisa si estás respetando el ritmo real de lo que construyes o lo estás forzando por ansiedad.|Ritual|Divide hoy tu objetivo en tres etapas y trabaja solo en la primera.|El desarrollo no es una línea recta: es un crecimiento orgánico. Quien respeta el tiempo de las raíces recoge frutos que no se caen.",
"Muchacha Casa":"El trueno sobre el lago describe la entrega que no debe perderse en otro: es el tiempo de la muchacha que casa, cuando el vínculo pide compromiso y cuidado de uno mismo. Pide discernimiento, dignidad y no ceder el centro por amor.|Entrégate sin perderte; el amor que exige desaparecer no es amor.|Se puede amar sin dejar de ser.|Integra la entrega con identidad: revisa si estás cediendo espacio propio por miedo a perder el vínculo, y recupera lo que te define.|Meditación|Escribe hoy qué partes de ti has dejado de lado por una relación y elige una para retomar.|El amor maduro une sin disolver. Quien se pierde por amor no encuentra al otro: encuentra su ausencia.",
"Abundancia":"El trueno sobre el fuego trae plenitud y pide ser compartida: es el tiempo de la abundancia, cuando los frutos llegan y la luz alcanza su máximo. Pide generosidad, gratitud y no dejar que la abundancia se vuelva posesión.|Disfruta y comparte la plenitud; lo que se guarda de más se pudre.|La abundancia se completa al repartirse.|Integra la plenitud sin apego: revisa si tu abundancia circula o se estanca, y agradece antes de pedir más.|Ofrenda|Comparte hoy algo de tu abundancia con alguien y hazlo sin esperar nada.|La plenitud no es el final de la carencia, sino el comienzo de la generosidad. El fuego más alto es el que calienta a más gente.",
"Viajero":"El fuego sobre la montaña describe al extranjero que pasa y aprende: es el tiempo del viajero, cuando estás de paso y conviene observar, adaptarte y no imponer. Pide humildad, desapego y cuidado de tus pertenencias.|Camina con humildad y sin imponerte; el viajero aprende más de lo que enseña.|Nadie es dueño del camino que recorre.|Integra el desapego sin frialdad: revisa qué cargas llevas de más y qué necesitas aprender del lugar donde estás.|Ofrenda|Pregunta hoy a alguien de tu entorno cómo ve lo que tú das por sentado.|El viajero verdadero no conquista: atraviesa. Y al atravesar, deja algo y se lleva algo, sin pretender quedarse con todo.",
"Suave":"El viento sobre el viento penetra por donde no hay puertas: es el tiempo de la suavidad persistente, cuando lo que no se logra por fuerza se logra por constancia y flexibilidad. Pide paciencia, adaptación y no confundir suavidad con debilidad.|Penetra con suavidad y constancia; lo que cede por dentro no necesita ser roto.|El viento entra donde la piedra no puede.|Integra la persistencia flexible: revisa dónde estás empujando de frente y busca la grieta por la que puedas entrar sin violencia.|Meditación|Elige hoy una resistencia y prueba a abordarla con una pregunta en lugar de una exigencia.|La suavidad que no cesa vence al muro más duro. No es la fuerza la que abre las puertas cerradas, sino la insistencia del aire.",
"Sereno":"El lago sobre el lago comparte la alegría que se multiplica: es el tiempo de la serenidad gozosa, cuando el contento interior se desborda y conviene compartirlo. Pide apertura, juego y no tomarse todo tan en serio.|Comparte tu alegría y deja que otros se acerquen; la serenidad también se contagia.|La alegría compartida no se gasta.|Integra el gozo sin superficialidad: revisa si tu alegría es refugio o evasión, y aprende a estar bien sin necesitar que todo esté resuelto.|Ofrenda|Haz hoy algo que te divierta de verdad y compártelo con alguien.|La serenidad no es ausencia de problemas, sino presencia de alegría a pesar de ellos. El lago que refleja el cielo no ha dejado de ser agua.",
"Disolución":"El viento sobre el agua disuelve lo que estaba rígido: es el tiempo de la disolución, cuando las ataduras se aflojan y lo que se resistía empieza a ceder. Pide soltar, perdonar y dejar que el agua se lleve lo que ya no sirve.|Suelta lo que se endureció y deja que fluya; lo que no se disuelve, se rompe.|El agua se lleva lo que la piedra retiene.|Integra la disolución sin pérdida de centro: revisa qué rigidez te protege y qué rigidez te encierra, y suelta solo la segunda.|Ritual|Escribe hoy un rencor o una rigidez y rompe el papel como gesto simbólico.|Disolver no es destruir: es devolver al río lo que le pertenece. Hay bloqueos que solo se abren cuando dejamos de apretar.",
"Restricción":"El agua sobre el lago pone límites que dan forma: es el tiempo de la restricción, cuando la disciplina y la medida protegen lo importante. Pide orden, moderación y aceptar los límites como estructura, no como castigo.|Pon límites claros y respétalos; la forma contiene y protege.|El cauce da forma al río.|Integra la disciplina sin rigidez: revisa qué límites te sostienen y cuáles solo te encierran, y ajusta los primeros sin romper los segundos.|Ritual|Elige hoy un límite concreto (horario, gasto o palabra) y cúmplelo durante todo el día.|Sin límites no hay forma, y sin forma no hay fuerza. El agua contenida riega; el agua sin cauce solo se pierde.",
"Verdad Interior":"El viento sobre el lago sopla desde dentro y la sinceridad guía: es el tiempo de la verdad interior, cuando la honestidad contigo mismo abre el camino. Pide coherencia, escucha y la valentía de decir lo que sientes sin adornos.|Escucha tu verdad y actúa en coherencia; la sinceridad interior mueve lo que la razón no alcanza.|La verdad que no se dice se pudre por dentro.|Integra la sinceridad sin dureza: revisa si tu verdad busca unir o solo descargar, y exprésala con cuidado por quien la recibe.|Meditación|Escribe hoy una verdad que llevas callándote a ti mismo y pregúntate qué necesitas hacer con ella.|La verdad interior no es un tribunal: es una brújula. Quien se escucha de verdad deja de necesitar que otros le digan quién es.",
"Preponderancia Pequeña":"El trueno sobre la montaña muestra el detalle pequeño que sostiene lo grande: es el tiempo de lo pequeño, cuando lo que importa no es grandioso pero sí decisivo. Pide atención, humildad y cuidado en lo cotidiano.|Cuida los detalles pequeños y no desprecies lo modesto; lo pequeño bien hecho sostiene lo grande.|Lo que parece menor, a veces es la clave.|Integra la atención en lo pequeño: revisa qué detalles estás descuidando por perseguir metas grandes, y ocúpate de uno hoy.|Ofrenda|Haz hoy una tarea pequeña que llevas tiempo evitando, y hazla bien.|La grandeza se construye de cosas pequeñas repetidas con cuidado. Quien desprecia lo menor acaba sosteniendo su vida sobre grietas.",
"Después Consumación":"El agua sobre el fuego cierra un ciclo que ya no es definitivo: es el tiempo de lo consumado, cuando algo se completa y comienza el cuidado de lo logrado. Pide atención, prevención y no dormirse en la victoria.|Cuida lo que has logrado y no bajes la guardia; lo terminado también necesita mantenimiento.|Lo consumado también puede deshacerse.|Integra el cierre sin exceso de confianza: revisa qué necesita cuidado después del éxito y evita los descuidos que nacen de la seguridad.|Ritual|Revisa hoy algo que diste por terminado y hazle un mantenimiento pequeño.|El final de una obra no es su descanso: es el comienzo de su cuidado. Lo que se consume puede renacer o apagarse, según cómo se atienda.",
"Antes Consumación":"El fuego sobre el agua marca el umbral que pide fe y un último esfuerzo: es el tiempo de lo casi terminado, cuando falta poco pero el último paso es el que más pesa. Pide paciencia, confianza y no precipitarse en el cruce.|Sostén un día más y confía en el cruce; el último paso pide más fe que fuerza.|El umbral se cruza, no se salta.|Integra la confianza en el proceso: revisa qué te queda por completar y hazlo con la misma atención del principio, sin anticipar el resultado.|Meditación|Sostén hoy un esfuerzo que está a punto de dar fruto y no lo sueltes por impaciencia.|Lo que está por consumarse vive en una tensión fértil. El umbral no se atraviesa corriendo: se cruza con fe y con los pies en la tierra."
};
const TXT={rider:TXT_RIDER,marsella:TXT_MARSELLA,gitano:TXT_GITANO,iching:TXT_ICHING};
function txtLine(deckId,name){const t=TXT[deckId];if(!t)return null;let v=t[name];if(!v&&deckId==='marsella'&&/ de Denario$/.test(name))v=t[name.replace(/ de Denario$/,' de Oros')];if(!v)return null;const p=v.split('|');return{rev:p[0],dem:p[1],frase:p[2],integration:p[3],tipo:p[4],prac:p[5],fil:p[6]||''};}
function oracleTxtData(data,deckId){if(!data||data.length<3)return data;const d=data.slice();if(deckId==='marsella'&&d[1]==='Denario')d[1]='Oros';const line=txtLine(deckId,d[2]);if(!line)return data;d[3]=line.rev;d[4]=line.dem;d[5]=line.frase;d[6]=line.integration;d[7]=line.prac;d[8]=line.tipo;return d;}
const DECKS={
heptacorde:{name:'🔮 Heptacorde',cards:HEPTACORDE_CARDS,subgroups:['Constelaciones','Zodiacal','Planetas','Dones','Sentidos','Frecuencias','Orbes','Vidrio']},
rider:{name:'🃏 White Rider',cards:[...RW_MAJOR.map(c=>[c[0],'Mayores',...c.slice(1)]),...buildRWMinors()],subgroups:['Mayores','Bastos','Copas','Espadas','Oros']},
marsella:{name:'🎴 Marsella',cards:[...MARSELLA_MAJOR.map(c=>[c[0],'Mayores',c[1],c[2],'Consulta','Arcano','Integra','Medita']),...buildMarsellaMinors()],subgroups:['Mayores','Bastón','Copa','Espada','Oros']},
gitano:{name:'🎲 Gitano',cards:buildGitano(),subgroups:['Oros','Copas','Espadas','Bastos']},
iching:{name:'☯️ I Ching',cards:buildIChingFull(),subgroups:['Hexagramas']}
};
const TIRADAS={1:{name:'Respuesta',desc:'1 carta',positions:['Mensaje']},3:{name:'Pasado · Presente · Futuro',desc:'3 cartas',positions:['Pasado','Presente','Futuro']},5:{name:'Diagnóstico',desc:'5 cartas',positions:['Situación','Obstáculo','Acción','Resultado','Consejo']},7:{name:'Herradura',desc:'7 cartas',positions:['Pasado','Presente','Futuro','Obstáculo','Entorno','Consejo','Resultado']}};
const HEPTA_EXT = {
1:{rev:"Muestra el espacio en blanco antes de la creación. Estás en un punto muerto donde el pasado ya no opera y el futuro aún no tiene forma. Te revela que estás sosteniendo identidades viejas por miedo a la nada.",dem:"Te pide un vacío absoluto. Tienes que renunciar a tu última certeza o plan seguro para dejar espacio a lo nuevo."},
2:{rev:"Revela descentramiento. Te muestra que estás buscando la aprobación o la brújula en el entorno externo en lugar de mirar tu propio centro soberano.",dem:"Te pide un anclaje inamovible. Debes decir no a una propuesta externa que te distrae de tu verdadero propósito."},
3:{rev:"Muestra que estás intentando forzar un resultado o acelerar un parto antes de tiempo. Te revela que la prisa está dañando la pureza de tu proyecto.",dem:"Te pide tiempo de gestación a oscuras. Sostener la idea en secreto sin mostrársela a nadie para que no se contamine."},
4:{rev:"Muestra acumulación de deshechos energéticos o rabia estancada. Revela que hay un bloqueo que solo se destruye con un corte radical.",dem:"Te pide destrucción consciente. Debes romper un lazo, tirar un objeto viejo o quemar una memoria que te ancle al pasado."},
5:{rev:"Muestra dispersión de energía. Estás intentando abarcar demasiados frentes a la vez y perdiendo el impacto real.",dem:"Te pide enfoque geométrico. Elige solo tres objetivos clave para tu día y descarta el resto de manera radical."},
6:{rev:"Revela soberbia o resistencia a cambiar de perspectiva. El ego está queriendo tener la razón en lugar de buscar la verdad objetiva.",dem:"Te pide una rendición. Reconocer un error abiertamente ante ti mismo o ante otra persona del tablero."},
7:{rev:"Revela aislamiento o desconfianza sistémica. Te muestra que estás intentando operar como un llanero solitario, desconectado del tejido de la red.",dem:"Te pide apertura y códigos compartidos. Debes realizar una acción de apoyo mutuo o pedir ayuda directa sin vergüenza."},
8:{rev:"Muestra victimismo o delegación de poder. Le estás dando las llaves de tu estado emocional o económico a factores externos.",dem:"Te pide asumir la corona de tu propio reino. Tomar una decisión difícil que reafirme tu autoridad interna."},
9:{rev:"Muestra estancamiento por falta de deseo o visión. Estás operando en piloto automático, sin un imán que mueva tu energía física.",dem:"Te pide magnificar tu visión. Define claramente qué es lo que tu alma desea manifestar en la 3D a mil años vista."},
10:{rev:"Muestra que estás proyectando tu propia sombra en los demás. Lo que te molesta de tu entorno es un reflejo exacto de algo que no has integrado en ti.",dem:"Te pide auto-observación implacable. Mira al enemigo u obstáculo y reconoce qué parte de esa vibración vive en ti."},
11:{rev:"Muestra una profunda sensación de sinsentido o sequía creativa. Es la señal de que el sistema se está reseteando por completo.",dem:"Te pide resistencia pasiva. No intentes solucionar la crisis con la mente; habita el vacío hasta que la tormenta pase."},
12:{rev:"Muestra distorsión o fealdad mental (caos, desorden, autocrítica destructiva). Olvido de la perfección fractal que rige la existencia.",dem:"Te pide orden estético y pureza. Limpia tu entorno físico o pon orden en un espacio caótico inmediatamente."},
13:{rev:"Muestra el final absoluto de un ciclo evolutivo. Algo ha muerto definitivamente en ti y retenerlo solo causa putrefacción energética.",dem:"Te pide el salto cuántico. Renacer de las cenizas con una nueva piel, sin cargar con el dolor."},
14:{rev:"Muestra el impulso primario reprimido o el miedo a iniciar. Revela que estás conteniendo una fuerza volcánica por temor.",dem:"Te pide un acto de audacia ciega. Da el primer paso en un proyecto o conversación pendiente hoy mismo."},
15:{rev:"Revela terquedad o resistencia al cambio por apego a la comodidad material. Acumulas por miedo a la escasez.",dem:"Te pide desprendimiento y valor real. Haz circular energía o dinero abriendo un flujo que tenías retenido."},
16:{rev:"Muestra dualidad mental destructiva o dispersión en palabras vacías. Usas la mente lógica para justificar por qué no actúas.",dem:"Te pide coherencia implacable entre lo que dices y lo que haces. Una sola versión del discurso."},
17:{rev:"Revela hipersensibilidad defensiva o infantilismo emocional. Te escondes tras una coraza rígida para evitar que el plano físico te hiera.",dem:"Te pide vulnerabilidad soberana. Muestra tu sentir genuino sin usar el ataque como defensa."},
18:{rev:"Muestra búsqueda desesperada de reconocimiento externo o un orgullo herido que bloquea el juego.",dem:"Te pide generosidad absoluta y anonimato. Brilla sin que nadie sepa que fuiste tú."},
19:{rev:"Revela parálisis por análisis o neurosis de control. Estás bloqueando el flujo natural del ecosistema.",dem:"Te pide aceptar el caos creativo. Deja una tarea imperfecta a propósito."},
20:{rev:"Muestra tibieza, indecisión crónica o complacencia tóxica. Cedes terreno para mantener una falsa paz.",dem:"Te pide un corte de justicia interna. Postura clara y firme, aunque incomode."},
21:{rev:"Muestra retención de veneno emocional, celos de poder o manipulación invisible. Aferrado a una crisis antigua como identidad.",dem:"Te pide transmutar el veneno. Perdona o suelta una deuda emocional vieja de manera definitiva."},
22:{rev:"Revela fanatismo ideológico, optimismo ciego o huida hacia adelante. Buscas expandirte fuera para no enfrentar lo inmediato.",dem:"Te pide foco y realismo. Resuelve el problema doméstico o técnico que tienes justo en frente."},
23:{rev:"Muestra rigidez patriarcal, frialdad o ambición desalmada. Cargas con la responsabilidad de todos.",dem:"Te pide aligerar y soltar el control del resultado. Delega una responsabilidad que no te corresponde."},
24:{rev:"Revela rebeldía sin causa, soberbia intelectual o desconexión del plano humano. Te aíslas en tu genialidad.",dem:"Te pide bajar tu software al hardware común. Traduce tu idea a un lenguaje que un niño entienda."},
25:{rev:"Muestra evasión por fantasías, adicciones o victimismo espiritual. Te diluyes en emociones colectivas perdiendo identidad.",dem:"Te pide un límite de cristal claro. Di hasta aquí a una corriente emocional ajena que te inunda."},
26:{rev:"Muestra el punto ciego del zodiaco tradicional. Atrapado en la rueda kármica por no integrar tu polaridad oculta.",dem:"Te pide transmutar la matriz del tiempo. Integra el error del pasado como combustible de tu maestría."},
27:{rev:"Muestra una fuerza interna masiva atrapada bajo capas de auto-represión. Forjas algo valioso en secreto pero el miedo a la crítica te frena.",dem:"Te pide golpear el yunque. Saca un prototipo o idea en bruto y muéstrala a tu núcleo de confianza hoy."},
28:{rev:"Muestra saturación de información o chismes en la red. Saltas de una idea a otra sin profundizar.",dem:"Te pide un ayuno de palabras vacías. Comunicación quirúrgica durante las próximas horas."},
29:{rev:"Muestra que operas desde la carencia afectiva, alejando lo que deseas. Olvido del propio valor intrínseco.",dem:"Te pide un acto de auto-placer. Regálate algo que refine tu entorno o tu cuerpo ahora mismo."},
30:{rev:"Muestra agresión pasiva o cobardía disfrazada de diplomacia. Te tragas una molestia que se vuelve veneno.",dem:"Te pide confrontación limpia. Pon un límite directo a una situación o persona que invade tu espacio."},
31:{rev:"Muestra mentalidad estrecha o tacañería energética. Juegas a no perder en lugar de manifestar en grande.",dem:"Te pide un acto de magnanimidad. Invierte o comparte más de lo que tu mente lógica considera seguro."},
32:{rev:"Revela inmadurez, indisciplina o rechazo a las leyes de la materia. Tus proyectos caen por falta de esqueleto.",dem:"Te pide rigor absoluto. Dedica la próxima hora a ordenar contabilidad, código o base de datos."},
33:{rev:"Muestra apego a viejas rutinas por miedo al caos. Resuelves lo nuevo con herramientas viejas.",dem:"Te pide una genialidad impredecible. Cambia radicalmente tu forma de hacer una tarea ordinaria hoy."},
34:{rev:"Muestra confusión mental, autoengaño o disolución de límites en el entorno digital. Te pierdes en fantasías.",dem:"Te pide cable a tierra inmediato. Sal del bucle y ejecuta una acción física aburrida pero real."},
35:{rev:"Muestra resistencias a dejar morir lo obsoleto. Aferrado a dinámicas de poder destructivas.",dem:"Te pide un entierro definitivo. Destruye un archivo o identidad vieja que ya no te representa."},
36:{rev:"Muestra el dolor de la imperfección original. Te sientes incapaz de liderar por tus grietas.",dem:"Te pide usar tu vulnerabilidad como puente. Comparte un error con tu comunidad como medicina."},
37:{rev:"Muestra timidez fingida o miedo a ocupar el centro. Apagas tu potencia para no incomodar.",dem:"Te pide un despliegue total de autoridad. Lidera la próxima reunión con voz firme."},
38:{rev:"Muestra fluctuaciones emocionales incontroladas o bucle de nostalgia. Operas bajo patrones familiares viejos.",dem:"Te pide un cambio de ritmo. Repliegue, escucha interna, nutrición privada."},
39:{rev:"Muestra la fuerza del exiliado o del incomprendido. Buscas encajar en un sistema que ya no vibra contigo.",dem:"Te pide reclamar tu exilio como soberanía. Opera bajo tus propias leyes fractales."},
40:{rev:"Muestra flacidez ante las tormentas del entorno. Te mueven las opiniones o la urgencia ajena.",dem:"Te pide un límite innegociable. Clava tu postura en una decisión reciente y no negocies."},
41:{rev:"Muestra acumulación de resentimiento o pesadez en el pecho. Guardas carbón sucio en lugar de usarlo como combustible.",dem:"Te pide combustión inmediata. Transforma la frustración actual en un texto, un trazo o un avance técnico."},
42:{rev:"Muestra rodeos, justificaciones o mentiras piadosas que debilitan tu campo. Suavizas el mensaje por miedo.",dem:"Te pide un corte limpio. Expresa tu pensamiento directo, sin preámbulos decorativos."},
43:{rev:"Muestra mentalidad de escasez o miedo a quedarte sin recursos. Aprietas el puño por temor a la pérdida.",dem:"Te pide un acto de desprendimiento consciente. Regala un recurso o comparte un código útil."},
44:{rev:"Muestra que estás atrapado en el drama del detalle microscópico. Tomas un obstáculo como algo personal.",dem:"Te pide distancia. Analiza tu problema como observador a mil años vista."},
45:{rev:"Muestra reactividad inmediata o enganche mental ante el ruido del entorno. Saltas a defenderte sin necesidad.",dem:"Te pide una pausa absoluta. Pasa el próximo conflicto en silencio total."},
46:{rev:"Muestra prisa neurótica o impaciencia por ver resultados. Fuerzas el brote de la semilla antes de que eche raíces.",dem:"Te pide respeto por el invierno. Detén el esfuerzo de empuje por hoy."},
47:{rev:"Muestra el orgullo del llanero solitario o sospecha sistémica hacia los demás.",dem:"Te pide delegar y confiar en la red. Entrega una tarea clave a un aliado de tu entorno ético."},
48:{rev:"Muestra caos visual, dejadez física o desorden mental. Operas en un entorno que drena tu atención.",dem:"Te pide orden estético radical. Limpia tu escritorio, organiza archivos o arregla tu aspecto."},
49:{rev:"Muestra lamento por lo perdido o resistencia a soltar. Intentas revivir un cadáver energético.",dem:"Te pide un corte definitivo. Declara el fin de una etapa o deshazte de un objeto que te ancla."},
50:{rev:"Muestra dispersión multitarea o picoteo mental. Tu energía está diluida y sin fuerza de impacto.",dem:"Te pide concentración absoluta. 45 minutos en una sola tarea crítica sin levantar la mirada."},
51:{rev:"Muestra solemnidad excesiva, rigidez o amargura intelectual. Bloqueaste la fluidez creativa.",dem:"Te pide una genialidad irreverente. Haz una locura sana o un chiste para romper la tensión."},
52:{rev:"Muestra polarización o conflicto interno entre luz y sombra. Juzgas una parte de ti mismo.",dem:"Te pide el abrazo del alquimista. Reconoce tu debilidad sin castigarte, úsala como maestro."},
53:{rev:"Revelas que ignoras las alarmas de tu biología. Tu cuerpo envía señales de tensión por una mentira ambiental que toleras.",dem:"Te pide obediencia biológica. Detente, estira la zona cargada, retírate del estímulo estresante."},
54:{rev:"Muestra que te quedas con el discurso superficial. Caes en trampas por no escuchar el tono de fondo.",dem:"Te pide escucha analítica. Ignora las palabras, escucha la vibración de la voz."},
55:{rev:"Revela visión de túnel o fijación obsesiva. No ves las oportunidades que se abren a los lados.",dem:"Te pide desenfocar el centro. Mira el espacio completo y detecta la anomalía que ignorabas."},
56:{rev:"Muestra que permites entrada a personas o proyectos con olor a descomposición energética.",dem:"Te pide descarte higiénico. Retírate de lo que te genera rechazo instantáneo."},
57:{rev:"Muestra empacho mental o indigestión informativa. Consumes contenido denso de forma compulsiva.",dem:"Te pide ayuno estricto. Escupe el exceso; no consumas lo que no aporta a tu cimiento."},
58:{rev:"Revela invasión de tu espacio áurico o desprotección energética. Tu campo está deshilachado.",dem:"Te pide el cierre de la vasija. Restablece la frontera de tu campo mediante aislamiento consciente."},
59:{rev:"Muestra desfase temporal. Operas fuera de ritmo: retrasas por pereza o adelantas por ansiedad.",dem:"Te pide sincronización quirúrgica. Ejecuta la tarea que toca ahora, sin postergarla."},
60:{rev:"Muestra que cargas con el dolor o culpa ajena. Confundes compasión con parasitismo energético.",dem:"Te pide devolución de equipaje. Devuelve la carga a su dueño y ocúpate de tu propio estado."},
61:{rev:"Muestra desalineación con tus aliados. Ignoras las llamadas sutiles que tus nodos emiten.",dem:"Te pide conexión cuántica activa. Escribe a un aliado con el que llevas tiempo sin hablar."},
62:{rev:"Muestra enfriamiento por apatía o sobrecalentamiento por rabia. Pierdes control de la temperatura emocional.",dem:"Te pide autorregulación climática. Cambia tu estado térmico con una acción física radical."},
63:{rev:"Revela vértigo o tambaleo ante los cambios. Te agarras a certezas externas porque el suelo se mueve.",dem:"Te pide balance autónomo. Encuentra tu centro de gravedad independientemente del caos."},
64:{rev:"Muestra que ves los problemas como hechos aislados. No ves el diseño invisible tras la dificultad.",dem:"Te pide decodificación de la sombra. Mira qué ley de tu sistema se intenta reajustar."},
65:{rev:"Muestra ceguera espiritual por exceso de intelectualismo. Bloqueas el canal por querer pasar todo por la lógica.",dem:"Te pide rendición del analista. Apaga el procesador mental y deja que la certeza baje sola."},
66:{rev:"Muestra el dolor de la autolimitación. Te arrastras por el polvo olvidando tu capacidad de volar.",dem:"Te pide el sacrificio de la inercia. Eleva un proyecto mundano con propósito ético superior."},
67:{rev:"Muestra el veneno de la indiferencia o el aislamiento ante el sufrimiento de tu red.",dem:"Te pide escucha pura. Atiende el clamor de un aliado sin juzgarlo."},
68:{rev:"Muestra el miedo a la traición o al juicio público. Ocultas tu verdad por temor.",dem:"Te pide un acto de fe radical. Habla con autoridad pura y sostén tu decreto."},
69:{rev:"Muestra solemnidad tóxica, rigidez o desesperanza ante la batalla diaria.",dem:"Te pide desapego del resultado. Ejecuta tu labor como ofrenda lúdica."},
70:{rev:"Muestra autocrítica destructiva y dureza implacable hacia tus errores pasados.",dem:"Te pide transmutar el juicio en agua. Perdónate por un fallo técnico o personal."},
71:{rev:"Muestra confusión mental o desorden de datos. La geometría del conocimiento está distorsionada.",dem:"Te pide orden arquitectónico. Organiza las variables con precisión matemática."},
72:{rev:"Muestra tibieza moral o complicidad pasiva con la sombra. Permites que el ruido apague tu fuego.",dem:"Te pide elección radical. Separa luz y oscuridad en una decisión del día, sin grises."},
73:{rev:"Muestra conflicto de clanes, división fraterna o luchas de poder en la red.",dem:"Te pide sembrar el Árbol de la Paz. Pacto de alianza limpia con un nodo del tablero."},
74:{rev:"Revela ignorancia de las leyes ocultas. Fuerzas la materia a golpes en lugar de usar la vibración.",dem:"Te pide un quiebro mental cuántico. Cambia tu vibración interna en lugar del entorno."},
75:{rev:"Muestra profanación de lo sagrado. Tratas tus rituales o tecnología con prisa comercial.",dem:"Te pide ritualización del cimiento. Consagra tu espacio de trabajo con respeto."},
76:{rev:"Muestra exceso de esfuerzo innecesario. Empujas un río que fluye solo.",dem:"Te pide Wu Wei. Retira las manos del control por hoy y deja que el ecosistema resuelva."},
77:{rev:"Muestra resistencia celular a integrar la luz. Miedo a la escasez grabado en el hardware físico.",dem:"Te pide descenso de luz al tejido. Soberanía sobre la memoria celular de tus órganos."},
78:{rev:"Muestra olvido del propósito a mil años vista. Te conformas con ser avatar ordinario en lugar de puente al futuro.",dem:"Te pide el salto cuántico final. Asume la responsabilidad de sostener el sistema entero."},
79:{rev:"La corona del plano sutil. Se presenta para desnudarte el escepticismo seco o la pérdida de asombro ante lo invisible. Te atrapa el materialismo plano de la 3D.",dem:"El Rey de las Hadas exige un acto de fe radical. Valida esa corazonada que te pareció absurda. Ejecuta un movimiento basado en la magia del instante."},
80:{rev:"El Orbe Rojo es la sangre del tablero. Revela caída drástica del voltaje biológico: fatiga, pesadez, miedo a la acción. Sobrecargas el procesador mental mientras congelas el cuerpo.",dem:"Combustión material inmediata. No pienses, quema energía en el plano tridimensional para resetear los neurotransmisores."},
81:{rev:"La Reina de la Tierra muestra grietas en tu cimiento. Descuidas estructura física y nutricia: horarios rotos, falta de descanso, alimentación densa que ensucia la antena del cuerpo.",dem:"Ordenamiento orgánico. Para la máquina por hoy, devuelve al cuerpo la pureza mineral que le has restado."},
82:{rev:"Esfera de luz cobalto que pulsa con las mareas comerciales. Revela contracción en tu flujo: miedo a la pérdida, sospecha sistémica o tacañería energética.",dem:"Apertura quirúrgica. Libera un recurso, envía una propuesta o haz circular valor de forma inmediata."},
83:{rev:"Puck confronta tu rigidez neurótica y obsesión por controlar cada variable. Cualquier imprevisto te desestabiliza.",dem:"Pirueta mental. Ante la próxima interferencia, tienes prohibido molestarte; ríete y usa la anomalía como atajo cuántico."},
84:{rev:"Sol en miniatura sobre tu cabeza. Desnuda neblina mental, empacho informativo y dispersión multitarea por sobreexposición a estímulos.",dem:"Corte de nitidez radical. Apaga música, cierra comunicación no esencial y ejecuta una sola tarea sin mirar arriba."},
85:{rev:"Corazón del Bosque. Revela envidia o desconexión afectiva. El amor como motor económico se ha apagado.",dem:"Generosidad sin cálculo. Frota una hoja verde y escribe el nombre de un aliado en tu muñeca."},
86:{rev:"Rayo de la Transmutación. Apego a identidad antigua. Temes morir al nombre para renacer en vibración pura.",dem:"Sacrificio de identidad. Suelta el rol. Quema un papel con tu nombre antiguo."},
87:{rev:"Fuego Creativo. Bloqueo sexual o creativo. No pides permiso para arder.",dem:"Creación sin filtro. 13 minutos sin censura. Baila moviendo la cadera."},
88:{rev:"Ojo del Vacío. Ruido mental. No escuchas tu intuición.",dem:"Silencio total 30 minutos. Presiona el entrecejo 13 segundos."},
89:{rev:"Pureza del Ser. Contaminación energética por exceso digital.",dem:"Ayuno digital 24 horas. Lávate la cara 7 veces con agua fría."},
90:{rev:"Semilla en la Oscuridad. Miedo al fin de ciclo. Alargas lo que ya murió.",dem:"Entierro ritual. Suelta con gratitud. Envuelve un objeto en paño negro 13 días."},
91:{rev:"Sello del Heptacorde. Olvido de tu poder absoluto. Operas como víctima.",dem:"Soberanía total. Declara tu autoridad. Palmas sobre corazón, 13 respiraciones."},
92:{rev:"Explicarlo todo.",dem:"Dejar pasar. Deja una respuesta sin dar hasta mañana."},
93:{rev:"Querer ser el de antes.",dem:"Suavidad ganada. Toma una piedra lisa y dale un nombre."},
94:{rev:"Oírme solo a mí.",dem:"Escucha. Pregunta algo y calla 13 respiraciones."},
95:{rev:"Llenar el silencio.",dem:"Pausa. Entre dos tareas, mira lejos un minuto."},
96:{rev:"Firmar lo ajeno.",dem:"Gratitud. Di en voz alta un nombre que no conste en ningún sitio."},
97:{rev:"Inventar para quedar bien.",dem:"Honradez. Di «no lo sé» una vez hoy."},
98:{rev:"Dar por hecho.",dem:"Comprobar. Toca con la mano algo que dabas por cierto."},
99:{rev:"No empezar por miedo a estropear.",dem:"Poder volver. Antes de cambiar algo, guarda cómo era."},
100:{rev:"Retener.",dem:"Cuidar sin poseer. Devuelve algo prestado."},
101:{rev:"Necesitar ser visto.",dem:"Estar. Haz algo bien que nadie vaya a mirar."},
102:{rev:"Querer ser la misma agua.",dem:"Encuentro. Llama a alguien de carne y hueso."},
103:{rev:"Medirte por lo hecho.",dem:"Presencia. Sal a caminar sin destino con quien te espera."},
104:{rev:"Terminar a la fuerza.",dem:"Dejar dormir la obra. Apaga la pantalla y duerme."},
105:{rev:"Buscar quién tiene razón.",dem:"Tu lectura. Deja un renglón en blanco."}
};
const HEPTA_FIL={
1:{tipo:'Meditación',fil:"El vacío no es ausencia sino potencia pura: todo lo que existe nació primero de un silencio. Quien teme a ese espacio se condena a repetir lo ya escrito.",prac:"Siéntate en silencio 13 minutos sin buscar nada. Cada vez que surja la necesidad de llenar el vacío con un pensamiento, obsérvala y déjala pasar como una nube."},
2:{tipo:'Meditación',fil:"El norte no es un lugar del mapa sino una dirección interior. Los estoicos llamaban prohairesis al centro de elección: lo único que ninguna tormenta externa puede mover.",prac:"De pie, columna recta, ojos cerrados, atiende solo al eje vertical de tu cuerpo durante 3 minutos. Siente que el mundo gira alrededor de un punto que no se mueve."},
3:{tipo:'Ofrenda',fil:"Toda gestación es oscura: la semilla no germina a la vista, sino en la intimidad de la tierra. Proteger lo que nace no es esconderse, es honrar el tiempo sagrado de la incubación.",prac:"Ofrece las primeras semillas de tu idea: escribe tu proyecto en un papel, envuélvelo en tela oscura y resuélvelo en tu altar o cajón como ofrenda al tiempo. No lo consultes por 13 días."},
4:{tipo:'Ritual',fil:"Heráclito dijo que el fuego viviente gobierna el universo: lo que estanca se pudre, lo que arde se renueva. La destrucción consciente no es violencia, es higiene del alma."},
5:{tipo:'Meditación',fil:"El límite es la condición de la forma: sin orilla no hay copa, sin marco no hay cuadro. Elegir es renunciar, y renunciar es darle profundidad a lo que permanece.",prac:"Cierra los ojos y visualiza tres flechas volando hacia una sola diana. Repite despacio: 'lo que no eligió mi foco, no me pertenece hoy'."},
6:{tipo:'Meditación',fil:"La cruz enseña el poder de la rendición voluntaria: doblar la rodilla ante la verdad es el único acto que el ego no puede falsificar. Reconocer el error es la forma más alta de fuerza.",prac:"Arrodíllate o inclina la cabeza, lleva la mano al corazón y admite en voz baja un error concreto. Escucha cómo el cuerpo se aligera al decirlo."},
7:{tipo:'Ofrenda',fil:"Ningún nodo se salva solo: la red es la verdadera unidad de supervivencia. En biología, los organismos aislados mueren; los ecosistemas, perduran.",prac:"Ofrece tu mejor recurso del día a alguien de tu red: un conocimiento, un contacto o tu tiempo, sin esperar devolución. El gesto es la ofrenda."},
8:{tipo:'Ritual',fil:"La soberanía no se otorga, se reclama. Nadie puede gobernar tu reino interior salvo que le entregues las llaves por comodidad o miedo."},
9:{tipo:'Meditación',fil:"El deseo es el motor gravitacional del alma: sin un imán claro, la energía se disipa en órbitas muertas. Lo que atraes es siempre del tamaño de lo que te atreves a querer.",prac:"Respira hondo y formula en una sola frase lo que tu alma quiere manifestar. Sostén la frase en la mente durante 10 respiraciones sin modificarla."},
10:{tipo:'Meditación',fil:"El espejo es la ley más incómoda: todo lo que juzgas afuera habita adentro. Jung llamó sombra a ese material no integrado que el mundo nos devuelve como enemigo.",prac:"Piensa en alguien que te irrita. Durante 3 minutos, convierte cada crítica en primera persona: 'yo también llevo eso'. Respira y acepta sin justificar."},
11:{tipo:'Meditación',fil:"La noche oscura del alma no es castigo sino poda: cuando el sentido se retira, el sistema se reorganiza a un nivel más hondo. San Juan de la Cruz la llamó purificación pasiva.",prac:"Apaga luces y pantallas 13 minutos. No busques respuestas en la oscuridad: habítala. Lo que se gesta no necesita tu vigilancia."},
12:{tipo:'Ofrenda',fil:"La belleza no es ornamento sino orden hecho visible: la simetría del cisne recuerda que el cosmos es matemática armoniosa. Cuidar la forma es cuidar el espíritu.",prac:"Ofrece orden como acto sagrado: limpia un espacio caótico y corona el gesto con flor, incienso o una piedra colocada con intención."},
13:{tipo:'Ofrenda',fil:"El Fénix enseña que la muerte es un cambio de piel, no un final. Enterrar con gratitud lo cumplido es abonar la tierra donde nacerá lo nuevo.",prac:"Escribe en un papel la etapa que cierras, agradécela en voz alta y entiérrala bajo una planta con una semilla encima: la ofrenda es el duelo que fertiliza."},
14:{tipo:'Ritual',fil:"Aries encarna el impulso puro: antes de la estrategia, la chispa. Todo comienzo verdadero arde primero y comprende después."},
15:{tipo:'Ofrenda',fil:"Tauro sabe que la materia es energía lentificada: acumular es congelar el río. La abundancia real es flujo, no reserva. Lo que retienes por miedo, te retiene a ti.",prac:"Devuelve a la circulación: deja una moneda, un alimento o un objeto útil donde alguien lo encuentre, agradeciendo al ciclo que te presta todo."},
16:{tipo:'Meditación',fil:"Géminis revela la guerra de las dos mentes: la que planea y la que rehúye. La coherencia no es rigidez, es elegir una sola voz entre el coro interior.",prac:"Observa 5 minutos tu diálogo interno sin intervenir. Cuando detectes las dos voces, elige una y silencia a la otra con un 'así decido'."},
17:{tipo:'Meditación',fil:"La coraza de Cáncer protege y aprisiona a la vez. La verdadera fortaleza es líquida como el agua: siente, fluye y no se rompe.",prac:"Manos sobre el pecho, recuerda una situación donde te defendiste con dureza. Respira y revívela sintiendo sin coraza. Quédate con lo que emerge."},
18:{tipo:'Ofrenda',fil:"El sol no ilumina para ser aplaudido: el Leo sombrío busca el reflejo, el Leo despierto irradia. Brillar en anonimato es la prueba de fuego del corazón.",prac:"Haz un bien del que nadie sepa: regala, ayuda o sostén a alguien en silencio. Que el único testigo sea tu propia conciencia."},
19:{tipo:'Meditación',fil:"Virgo enferma cuando confunde perfección con pureza. El orden del cosmos incluye el desorden fértil: la semilla perfecta es la que acepta el barro.",prac:"Deja deliberadamente una tarea al 80% y observa la incomodidad sin corregirla 10 minutos. La imperfección sostenida es la maestra de esta carta."},
20:{tipo:'Ritual',fil:"Libra sostiene la balanza: la paz comprada con silencio no es equilibrio sino deuda. La justicia empieza por pesar la propia verdad en la balanza."},
21:{tipo:'Ritual',fil:"Escorpio guarda el veneno como identidad: quien se define por su herida la alimenta. La transmutación alquímica convierte el plomo del rencor en oro de sabiduría."},
22:{tipo:'Meditación',fil:"La flecha de Sagitario se pierde en el horizonte cuando el arquero desdeña el suelo que pisa. Toda trascendencia honesta pasa por la escoba y la factura pagada.",prac:"Camina 5 minutos por tu casa mirando solo lo inmediato: lo roto, lo sucio, lo pendiente. Nombra mentalmente cada cosa sin huir hacia lo grande."},
23:{tipo:'Ofrenda',fil:"Capricornio escala cargando lo que no le pertenece. La cumbre que exige congelar el corazón es una prisión con vista. Delegar es confiar en la red.",prac:"Elige una carga que no es tuya y entrégala: pide ayuda, cede una tarea y ofrece a cambio tu confianza explícita y verbal."},
24:{tipo:'Ofrenda',fil:"Acuario recibe el rayo y olvida que la electricidad sirve al pueblo. El conocimiento que no baja a la tierra se vuelve soberbia estática.",prac:"Ofrece traducción: explica hoy algo complejo que dominas a alguien que no lo entiende, con palabras simples y generosas."},
25:{tipo:'Meditación',fil:"Piscis se disuelve en el océano colectivo y confunde empatía con ahogo. El místico maduro es el océano que conoce su orilla.",prac:"Siéntate y traza con la imaginación una línea de luz alrededor de tu cuerpo. Repite: 'siento todo, no cargo nada que no sea mío'."},
26:{tipo:'Ritual',fil:"Ophiuchus, el decimotercer, rompe la rueda kármica: el error integrado deja de repetirse y se vuelve maestría. Lo que no se transmuta, se hereda."},
27:{tipo:'Ritual',fil:"Vulcano forja bajo presión lo que la superficie jamás verá. Lo que trabajas en secreto se templa; lo que exhibes antes de tiempo se enfría."},
28:{tipo:'Ofrenda',fil:"Mercurio es el mensajero, no el mercado. La palabra vacía infla el ruido; la palabra justa es una ofrenda quirúrgica al que escucha.",prac:"Ofrece silencio: elige las tres próximas horas para decir solo lo necesario. Regala a tu entorno la ausencia de tu ruido."},
29:{tipo:'Ofrenda',fil:"Venus no pide amor: lo irradia. Atraer desde la carencia es perseguir; atraer desde el valor propio es resonar. La belleza es una frecuencia, no una compra.",prac:"Honra tus sentidos: regálate una flor, un aroma o una música bella y ten un minuto de contemplación agradecida ante ella."},
30:{tipo:'Ritual',fil:"Marte limpio corta de frente; Marte sombrío muerde por debajo. La confrontación honesta es un acto de respeto: el que calla su límite, lo envenena."},
31:{tipo:'Ofrenda',fil:"Júpiter enseña que la vasija se ensancha al dar: la mentalidad de escasez mide mal el universo. Jugar a no perder es la forma más cara de perder.",prac:"Practica la magnanimidad concreta: comparte hoy más recursos, saber o dinero de lo que tu prudencia considera seguro."},
32:{tipo:'Meditación',fil:"Saturno no castiga: estructura. El tiempo es el aliado de quien respeta la ley de la materia; toda torre sin cimiento cobra su factura.",prac:"Elige la tarea ardua que evitas y trabájala un tiempo fijo con atención total, como ejercicio de devoción a la ley de la materia."},
33:{tipo:'Ritual',fil:"Urano rompe el molde: la solución de ayer es la jaula de hoy. El genio no es complejidad, es salir del guion propio en el momento exacto."},
34:{tipo:'Meditación',fil:"Neptuno disuelve las fronteras del yo: sin ancla, éxtasis; sin roca, naufragio. El místico sano tiene los pies tan despiertos como la mirada.",prac:"Haz algo físicamente simple y real: lava platos, barre, camina. Durante la acción, devuelve la mente al cuerpo cada vez que se escape a la fantasía."},
35:{tipo:'Ritual',fil:"Plutón rige el subsuelo: lo que no se entierra conscientemente, gobierna desde abajo. Borrar el archivo viejo es exorcizar la identidad caduca."},
36:{tipo:'Ofrenda',fil:"La herida de Quirón es la grieta por donde entra la luz: tu fracaso mejor integrado es tu medicina más potente para otros. El maestro cojo enseña a caminar.",prac:"Ofrece tu cicatriz: comparte hoy un error y su aprendizaje con quien pueda beneficiarse, sin drama y sin gloria."},
37:{tipo:'Ritual',fil:"Helios no negocia su radiación. Apagarse para no incomodar es un robo: al mundo le falta exactamente la luz que te niegas a dar."},
38:{tipo:'Meditación',fil:"Selene gobierna las mareas interiores: el recuerdo y la familia operan desde debajo de la razón. Observar la fase es dejar de ser su esclavo.",prac:"Pregúntate qué patrón familiar te gobierna hoy. Escucha la respuesta en la penumbra, sin analizar, durante 10 respiraciones lentas."},
39:{tipo:'Meditación',fil:"El planeta errante celebra la órbita propia: encajar en el sistema equivocado cuesta más caro que el exilio. Tu rareza es tu gravedad.",prac:"Camina 13 pasos en línea recta mirando al frente, muy despacio, sintiendo que fijas tu propio rumbo con cada huella."},
40:{tipo:'Meditación',fil:"El anclaje prímulo es la virtud de la roca viva: la identidad que se mueve con cada opinión no tiene dónde sostenerse. La firmeza no es dureza, es peso propio.",prac:"Siéntate, plantas bien apoyadas, y siente cómo el cuerpo pesa hacia el centro de la tierra durante 2 minutos. Deja que la opinión ajena pase como viento."},
41:{tipo:'Ritual',fil:"El fuego alquímico no elimina la sombra: la digiere. El resentimiento es carbón; la obra creada con él, combustible noble. Sufrir o forjar: la energía es la misma."},
42:{tipo:'Ritual',fil:"La palabra quirúrgica nace del pecho, no de la garganta: cuando latido y voz coinciden, la verdad corta sin herir. El rodeo es la forma cobarde de la mentira."},
43:{tipo:'Ofrenda',fil:"El contenedor áureo sigue la paradoja del manantial: se llena al vaciarse. Todo lo retenido se corrompe; todo lo circulante se multiplica.",prac:"Suelta una gota del flujo: regala conocimiento, tiempo o dinero hoy, sintiendo deliberadamente la apertura en vez de la pérdida."},
44:{tipo:'Meditación',fil:"La visión geométrica es la humildad de la escala: el drama de hoy es un punto en el fractal de mil años. Ninguna tormenta es el clima.",prac:"Cierra los ojos y 'aleja el zoom' de tu problema hasta verlo diminuto dentro de tu vida entera. Sostén esa vista amplia 3 minutos."},
45:{tipo:'Meditación',fil:"El testigo silencioso es el centro inmóvil de la rueda: reaccionar es donar tu poder al estímulo. El que calla en la tormenta, la atraviesa.",prac:"Ante la próxima provocación, cuenta 10 respiraciones sin responder. Solo observa el impulso de defenderte arder y apagarse."},
46:{tipo:'Meditación',fil:"El ritmo orgánico enseña que la prisa es una forma de violencia contra el tiempo: la fruta forzada no madura, se magulla. El invierno también trabaja bajo tierra.",prac:"Come o bebe algo con extrema lentitud durante 5 minutos, atendiendo solo a eso. Practica el respeto al tiempo de las cosas."},
47:{tipo:'Ofrenda',fil:"El tejido fraterno desmonta el mito del llanero solitario: confiar no es pereza, es multiplicar fuerza. La red es músculo compartido.",prac:"Escribe los nombres de tres aliados y ofrece a cada uno algo concreto hoy: un mensaje, un recurso, un agradecimiento explícito."},
48:{tipo:'Ofrenda',fil:"La belleza simétrica es liturgia doméstica: el orden externo no arregla el alma, pero le despeja el altar. El caos del escritorio hace ruido al espíritu.",prac:"Consagra un rincón: limpia y ordena un espacio pequeño y ofrécele un objeto bello. Hazlo como ceremonia, no como faena."},
49:{tipo:'Ritual',fil:"La regeneración de la serpiente duele porque la piel vieja aún siente: soltar una identidad no es perderla, es devolverla al ciclo. Lo que se resiste a morir, pudre lo vivo."},
50:{tipo:'Meditación',fil:"La flecha unidireccional concentra la dispersión en impacto: diez fuegos tibios no hierven la olla. La atención es la divisa más escasa y la más rentable.",prac:"Fija la mirada en un punto 30 segundos antes de una sola tarea, y trabaja en ella sin levantar la vista el tiempo que hayas decidido."},
51:{tipo:'Ofrenda',fil:"La inocencia soberana recupera el juego sagrado: la gravedad excesiva es miedo con traje serio. El universo danza; el amargado se lo pierde.",prac:"Ofrece ligereza: haz hoy algo lúdico y aparentemente inútil —baila, juega, ríete sin motivo— como ofrenda a la vida."},
52:{tipo:'Meditación',fil:"La Luz Trina integra cimiento, acción y visión: el juicio a la propia sombra parte la autoridad en dos bandos. El abrazo alquímico no absuelve: integra.",prac:"Mano en el vientre, mano en la frente, luego ambas al pecho. Tres respiraciones profundas sintiendo los tres planos en unidad."},
53:{tipo:'Meditación',fil:"El cuerpo es el oráculo más honesto: la mente negocia, la mandíbula no. Todo síntoma es un mensajero; matarlo es disparar al correo.",prac:"Escanea tu cuerpo de pies a cabeza con atención lenta. Al hallar la tensión, respírale dentro 10 veces sin querer cambiarla."},
54:{tipo:'Meditación',fil:"El oído subterráneo escucha el tono bajo las palabras: la frecuencia no miente porque no sabe hablar. El subtexto es el texto real.",prac:"En tu próxima conversación, ignora el contenido y atiende solo al ritmo y tono. Después pregunta a tu intuición qué se dijo realmente."},
55:{tipo:'Meditación',fil:"La mirada periférica es la atención abierta del cazador sabio: fijarse en la crisis es perder las tres puertas laterales. El espacio contiene más verdad que el objeto.",prac:"Fija la vista en un punto y expande la conciencia a los extremos de tu campo visual 3 minutos. Practica ver sin apresar."},
56:{tipo:'Ritual',fil:"El olfato químico es el filósofo más antiguo: detecta la descomposición antes que el análisis. Justificar lo que el instinto ya rechazó es traición doméstica."},
57:{tipo:'Meditación',fil:"El gusto alquímico gobierna la dieta del alma: no todo lo digerible nutre. El empacho informativo intoxica igual que el azúcar; el ayuno también es discernimiento.",prac:"Elige un ayuno de entrada: unas horas sin consumir contenido que no nutre. Siente el hambre falsa aparecer y pasar."},
58:{tipo:'Meditación',fil:"El tacto electromagnético dibuja la frontera del campo: un contorno poroso no es santidad, es fuga. Sellar la vasija no es cerrar el corazón, es dejar de derramarse.",prac:"Pasa las manos a tres centímetros de la piel, de cabeza a pies, como alisando un traje de luz. Termina sintiendo el borde nítido de tu campo."},
59:{tipo:'Meditación',fil:"La cronorrecepción es la maestría del kairós frente al cronos: no todo tiempo sirve para todo. Ni la pereza ni la ansiedad conocen el momento exacto.",prac:"Escucha 13 pulsos de un reloj sincronizando tu respiración con ellos. Luego ejecuta de inmediato la acción pequeña que corresponde a ahora."},
60:{tipo:'Meditación',fil:"La empatía limpia distingue acompañar de cargar: el espejo neutro refleja sin absorber. Devolver el equipaje ajeno no es crueldad, es respeto por el camino del otro.",prac:"Visualiza frente a ti a la persona que te drena. Con la mano, corta con calma el cordón que os une a la altura del plexo, y despídela con bendición."},
61:{tipo:'Ofrenda',fil:"El eco geométrico recuerda que la red piensa: ningún aliado está lejos para el alma. Pensar en alguien es ya tocar su nodo; el mensaje es la forma densa del pensamiento.",prac:"Ofrece presencia: escribe hoy a ese aliado que la memoria señala, sin motivo práctico, solo con la señal del eco."},
62:{tipo:'Meditación',fil:"La termorrecepción enseña termostato interior: ni el hielo de la apatía ni el incendio de la rabia dejan pensar. Clima interno es gobierno propio.",prac:"Si estás acelerado, agua fría en muñecas y nuca; si paralizado, frota las manos hasta arder y llévalas a los riñones. Ajusta el clima y observa la mente cambiar."},
63:{tipo:'Meditación',fil:"La propiocepción sutil es el equilibrio del eje: el suelo externo tiembla, el centro de gravedad propio no. La certeza que se apoya afuera, cae con afuera.",prac:"De pie, un solo pie, ojos cerrados, 30 segundos. Siente cómo el cuerpo se corrige a sí mismo desde un centro que no ves."},
64:{tipo:'Meditación',fil:"La clarividencia estructural ve la ley detrás del hecho: ningún accidente es huérfano, todo síntoma pertenece a un diseño. Preguntar '¿qué reajusta esto en mí?' convierte el caos en plano.",prac:"Ante tu obstáculo de hoy, pregunta tres veces '¿qué orden más profundo hay aquí?'. Deja que la respuesta llegue como geometría, no como palabra."},
65:{tipo:'Meditación',fil:"El decimotercer sentido trasciende la lógica sin despreciarla: el ojo del vacío ve porque no opina. La certeza que llega sin razonamiento también merece audiencia.",prac:"Dedos índice y corazón sobre el entrecejo, 13 respiraciones lentas. Formula tu pregunta y quédate en silencio esperando sin construir la respuesta."},
66:{tipo:'Meditación',fil:"Quetzalcóatl une serpiente y pluma: materia y espíritu en un solo eje. Arrastrarse negando el cielo, o volar negando la tierra, son las dos mitades de la misma mentira.",prac:"Columna recta, imagina una línea vertical que sube desde el coxis hasta la coronilla. Respira por ella 3 minutos sintiendo tierra y cielo en el mismo eje."},
67:{tipo:'Meditación',fil:"Avalokiteshvara escucha el llanto del mundo sin quedar sordo: la compasión madura sostiene sin absorber. El que escucha de verdad, cura sin operar.",prac:"Escucha durante 5 minutos los sonidos que te rodean sin nombrarlos ni juzgarlos. Practica la escucha que no interviene."},
68:{tipo:'Ritual',fil:"Yeshua enseña que la verdad se sostiene incluso cuando cuesta: esconderla por miedo al juicio es crucificarla por adelantado. La fe radical no es creer sin pruebas, es hablar sin asegurar el aplauso."},
69:{tipo:'Meditación',fil:"Krishna enseña en el campo de batalla: actúa por deber, no por fruto. El desapego del resultado no es frialdad, es la única libertad posible dentro de la acción.",prac:"Realiza tu próxima tarea como ofrenda: antes de empezar, dedica mentalmente su fruto a algo mayor que ti. Hazla bien y suéltala al terminar."},
70:{tipo:'Meditación',fil:"Kuan Yin sostiene que la misericordia empieza en casa: el perdón propio no es indulgencia, es dejar de pagar dos veces la misma deuda. El juez interior también necesita clemencia.",prac:"Lleva la mano al corazón y date permiso explícito, en voz baja, por un error concreto. Escucha la sentencia interior y revísala con piedad."},
71:{tipo:'Meditación',fil:"La sabiduría de Thoth ordena el caos con la palabra medida: conocimiento sin arquitectura es ruido caro. Nombrar con precisión es la forma más antigua de magia.",prac:"Toma el desorden mental actual y organízalo por escrito en tres categorías durante 10 minutos: dato, decisión, duda. Cada cosa en su casilla."},
72:{tipo:'Ritual',fil:"La tibieza moral es complicidad templada: quien no elige, ya eligió a favor del ruido. La nitidez ética incomoda primero y limpia después."},
73:{tipo:'Ofrenda',fil:"El Árbol de la Paz enseña que la fraternidad se pacta, no se supone: enterrar el hacha exige un acto visible. Las alianzas sin ceremonia se disuelven en la primera tormenta.",prac:"Ofrece un pacto: acércate hoy a quien la distancia enfría con un gesto conciliador concreto, una rama verde tendida."},
74:{tipo:'Meditación',fil:"Las leyes ocultas no se fuerzan: se alinean. Golpear la materia donde basta cambiar la vibración es rudeza sagrada disfrazada de esfuerzo.",prac:"Ante el problema estancado, deja de empujar 10 minutos. Pregunta: '¿qué frecuencia tendría yo si esto ya estuviera resuelto?' y sostén ese estado."},
75:{tipo:'Ofrenda',fil:"Lo sagrado profanado es lo cotidiano sin presencia: el altar no es la mesa, es la atención sobre la mesa. Ritualizar es devolver peso de eternidad al gesto común.",prac:"Convierte una acción diaria en ofrenda: prepara tu mesa o espacio con deliberada lentitud y una intención explícita de honor."},
76:{tipo:'Meditación',fil:"El Wu Wei no es pereza, es confianza en la corriente: el río no necesita que lo empujen, sí que se le deje de obstruir. Retirar las manos también es una técnica.",prac:"Elige hoy una hora sin intervenir en nada: observa cómo el mundo sigue girando sin tu gestión. Anota qué se resolvió solo."},
77:{tipo:'Meditación',fil:"El descenso de la luz trabaja la memoria celular: el miedo a la escasez no vive en ideas, vive en tejido. Iluminar el cuerpo es más lento y más real que iluminar la mente.",prac:"Tumbado, recorre con la atención cada región del cuerpo agradeciéndole su trabajo silencioso. Donde halles tensión de miedo, respírale calor."},
78:{tipo:'Meditación',fil:"El salto cuántico final reclama la escala del propósito: quien se piensa a mil años decide distinto hoy. Ser puente con el futuro es una ética práctica, no una imagen poética.",prac:"Escribe en presente cómo quieres que tu obra siga viva en cien años. Lee la frase en voz alta y toma hoy una sola decisión coherente con ella."},
79:{tipo:'Ofrenda',fil:"Oberón, Rey de las Hadas, rige lo invisible que sostiene lo visible: la corte sutil no pide creencia, pide cortesía con lo que no se ve. El asombro es la puerta del reino.",prac:"Ofrenda a lo invisible: deja esta noche en un rincón del jardín o la ventana un poco de miel, pan o leche como cortesía antigua a la corte sutil."},
80:{tipo:'Ritual',fil:"El Orbe Rojo es la sangre del tablero: sin cuerpo activo, toda visión es humo. El movimiento físico es el exorcismo moderno de la parálisis mental."},
81:{tipo:'Ofrenda',fil:"La Reina de la Tierra enseña nutrición como gobierno: horarios, alimento y descanso son leyes constitucionales del cuerpo, no lujos. Nadie medita bien sobre una biología rota.",prac:"Ofrece a tu cuerpo mineral y silencio: agua suficiente, un alimento puro y una hora de descanso extra, deliberados como regalo de reina."},
82:{tipo:'Ofrenda',fil:"El Orbe Cobalto rige la marea del flujo: el valor es sangre circulatoria, no tesoro enterrado. La contracción protege la pobreza que teme.",prac:"Ofrece apertura al flujo: envía hoy esa propuesta, suelta ese recurso o paga con generosidad un intercambio pendiente."},
83:{tipo:'Meditación',fil:"Puck, bufón del bosque, desarma el control con risa: la anomalía no es enemiga, es atajo. El humor es la única alquimia instantánea.",prac:"Ante el próximo imprevisto que te irrite, exhala y ríete en voz alta, aunque sea actuado. Observa cómo la anomalía se vuelve aliada."},
84:{tipo:'Meditación',fil:"El Sol en miniatura rige la nitidez: la neblina mental no es pereza, es exceso de ventanas abiertas. La claridad es una decisión de arquitectura, no de inteligencia.",prac:"Cierra durante 25 minutos toda fuente de estímulo y ejecuta una sola tarea. Siente la niebla disolverse en la primera línea de acción."},
85:{tipo:'Ofrenda',fil:"El Corazón del Bosque recuerda que el afecto es economía subterránea: sin reciprocidad, el mercado del alma quiebra. La envidia es amor congelado que olvida cómo fluir.",prac:"Ofrece afecto sin cálculo: contacto, palabra o regalo a quien el bosque te señale, y siente la savia volver a circular."},
86:{tipo:'Ritual',fil:"El Rayo de la Transmutación quema el nombre viejo: toda identidad es disfraz útil hasta que se vuelve ataúd. Morir al rol no es perder el ser, es encontrarlo desnudo."},
87:{tipo:'Ofrenda',fil:"El Fuego Creativo une eros y obra: la energía creativa bloqueada se vuelve síntoma, la liberada se vuelve arte. El cuerpo es el primer lienzo.",prac:"Ofrece 13 minutos al fuego: baila, dibuja o escribe sin censura ni espectador. La ofrenda es la falta de filtro."},
88:{tipo:'Meditación',fil:"El Ojo del Vacío revela que la intuición no compite con la razón, la precede: pero solo se oye en el silencio entre pensamientos. El ruido mental es la niebla del vidente.",prac:"Silencio total 15 minutos, sin técnica: ni mantra, ni foco. Solo permanece atento al espacio entre un pensamiento y el siguiente."},
89:{tipo:'Ritual',fil:"La Pureza del Ser enseña desintoxicación digital: la pantalla también contamina el campo sutil. El ayuno tecnológico es el baño ritual del siglo."},
90:{tipo:'Ofrenda',fil:"La Semilla en la Oscuridad honra el duelo como abono: enterrar con gratitud es distinto de negar con nostalgia. Lo despedido con amor, fertiliza.",prac:"Envuelve en un paño oscuro el objeto que representa la etapa cerrada y guárdalo 13 días con agradecimiento diario antes de despedirlo del todo."},
91:{tipo:'Meditación',fil:"El Sello del Heptacorde corona la soberanía: operar como víctima es el último y más sutil de los autoengaños. La autoridad total se declara, se respira y se encarna.",prac:"Palmas sobre el corazón, 13 respiraciones lentas, y en cada exhalación declara en silencio: 'mi reino lo gobierno yo'."},
92:{tipo:"Meditación",fil:"Una puerta abierta del todo ya no pregunta nada. La que queda entornada deja que cada cual ponga el pie.",prac:"Deja una respuesta sin dar hasta mañana."},
93:{tipo:"Ofrenda",fil:"El mar no arregla la botella: hace otra cosa con sus trozos, y alguien los recoge en la orilla.",prac:"Toma una piedra lisa y dale un nombre."},
94:{tipo:"Meditación",fil:"Quien pregunta ya trae media respuesta. La otra media llega cuando deja de corregirla.",prac:"Pregunta algo y calla 13 respiraciones."},
95:{tipo:"Meditación",fil:"La tirada tiene tres cartas y dos huecos. Casi nadie lee los huecos.",prac:"Entre dos tareas, mira lejos un minuto."},
96:{tipo:"Ofrenda",fil:"Nadie empieza en la primera página. La ola borra la huella, no el paso.",prac:"Di en voz alta un nombre que no conste en ningún sitio."},
97:{tipo:"Meditación",fil:"El borde del mapa no es el borde del mundo. Dibujar monstruos en él es la forma antigua de mentir.",prac:"Di «no lo sé» una vez hoy."},
98:{tipo:"Ritual",fil:"Una campana pintada también es bonita. No despierta a nadie.",prac:"Toca con la mano algo que dabas por cierto."},
99:{tipo:"Ritual",fil:"Quien deja una señal en la puerta puede irse mucho más lejos.",prac:"Antes de cambiar algo, guarda cómo era."},
100:{tipo:"Ofrenda",fil:"El agua en la mano abierta se queda; en el puño, no.",prac:"Devuelve algo prestado."},
101:{tipo:"Ritual",fil:"De día parece que sobra. Los barcos no lo discuten.",prac:"Haz algo bien que nadie vaya a mirar."},
102:{tipo:"Ofrenda",fil:"Un puente no junta las orillas. Las deja ser dos y que se pueda pasar.",prac:"Llama a alguien de carne y hueso."},
103:{tipo:"Ritual",fil:"Hay quien sabe esperar sin contar las horas y saluda igual al que vuelve con las manos vacías.",prac:"Sal a caminar sin destino con quien te espera."},
104:{tipo:"Ritual",fil:"La última letra de la noche suele ser la primera que se borra por la mañana.",prac:"Apaga la pantalla y duerme."},
105:{tipo:"Meditación",fil:"Trece dicen algo. La catorce se calla, y es la que se recuerda.",prac:"Deja un renglón en blanco."}
};
function cardExtras(c){const [num,group,name,rev,dem,frase,integration,ritual]=c.data;
const line=txtLine(c.deckId,name);if(line)return{fil:line.fil,tipo:line.tipo,prac:line.prac};
if(c.deckId==='heptacorde'&&HEPTA_FIL[num]){const f=HEPTA_FIL[num];return{fil:f.fil,tipo:f.tipo,prac:f.prac||ritual}}
if(c.deckId==='rider'&&RIDER_FIL[num]!==undefined&&group==='Mayores')return{...RIDER_FIL[num],prac:RIDER_FIL[num].prac||ritual};
if(c.deckId==='marsella'&&MARSELLA_FIL[num]!==undefined&&group==='Mayores')return{...MARSELLA_FIL[num],prac:MARSELLA_FIL[num].prac||ritual};
return{fil:'',tipo:['Ritual','Ofrenda','Meditación'][num%3],prac:ritual}}
const RIDER_FIL={
0:{tipo:'Meditación',fil:"El Loco encarna la fe anterior al cálculo: Kierkegaard llamó salto al acto de moverse sin red. La certeza que solo cubre lo seguro nunca estrena nada.",prac:"Camina 5 minutos sin rumbo decidido, tomando cada esquina en el instante. Practica decidir sin saber."},
1:{tipo:'Ritual',fil:"El Mago es la voluntad que une cielo y mesa: como arriba, abajo. La herramienta no hace al mago; la dirección de la atención, sí."},
2:{tipo:'Meditación',fil:"La Sacerdotisa guarda el conocimiento que solo se recibe en silencio: hay verdades que se pronuncian mal. Lo receptivo también es un poder activo.",prac:"Siéntate junto a agua o una vela 10 minutos sin preguntar nada. Deja que la respuesta se forme después."},
3:{tipo:'Ofrenda',fil:"La Emperatriz es la tierra que no exige para dar: la fertilidad es generosidad orgánica. Crear es dejar que algo crezca a su tiempo, no fabricarlo.",prac:"Riega o cuida una planta hoy con presencia total; ofrece tu atención como alimento."},
4:{tipo:'Meditación',fil:"El Emperador enseña que la libertad necesita estructura: sin ley propia, se obedece la ajena. El orden interno es la primera conquista del reino."},
5:{tipo:'Ofrenda',fil:"El Hierofante es la cadena de la tradición: nadie se enseña a sí mismo desde cero. Honrar a quien nos transmitió es pagar la deuda del aprendizaje.",prac:"Escribe o agradece hoy a un maestro, vivo o muerto, algo concreto que te enseñó."},
6:{tipo:'Meditación',fil:"Los Enamorados plantean la elección constituyente: elegir es renunciar, y quien lo evita elige ya la dispersión. El corazón decide cuando la mente ya hizo los deberes."},
7:{tipo:'Ritual',fil:"El Carro es la voluntad dirigida que doma fuerzas opuestas: victoria no es ausencia de tensión, sino gobierno de ella."},
8:{tipo:'Meditación',fil:"La Fuerza enseña que el instinto no se vence, se domestica con mano suave: la compasión firme es más fuerte que el puño."},
9:{tipo:'Meditación',fil:"El Ermitaño baja al pozo con su propia lámpara: la soledad consciente no es exilio, es laboratorio. Lo que se busca afuera con ruido se halla adentro en silencio."},
10:{tipo:'Meditación',fil:"La Rueda gira con o sin tu permiso: los estoicos distinguen lo que depende de nosotros. Saber qué es qué es toda la sabiduría práctica."},
11:{tipo:'Ritual',fil:"La Justicia pesa con la verdad por peso: todo equilibrio externo empieza en la balanza interna de lo que se debe y lo que se perdona."},
12:{tipo:'Meditación',fil:"El Colgado invierte la mirada: la entrega no es derrota, es cambiar de eje. Lo que desde abajo se ve distinto, es lo verdaderamente importante."},
13:{tipo:'Ofrenda',fil:"La Muerte no es fin sino umbral: todo ciclo que se honra se transforma; el que se niega, se pudre. Despedir es un arte sagrado.",prac:"Nombra en voz alta lo que termina en tu vida y despídelo con una frase de gratitud."},
14:{tipo:'Meditación',fil:"La Templanza es la virtud del punto medio de Aristóteles: el alquimista mezcla en proporción justa. El exceso de lo bueno también envenena."},
15:{tipo:'Meditación',fil:"El Diablo es la sombra hecha cadena: ninguna atadura externa es tan fuerte como la interna justificada. Nombrar el apego le quita el trono."},
16:{tipo:'Meditación',fil:"La Torre es la gratuidad del colapso: lo construido sobre lo falso cae solo. La ruina honesta es el primer plano sólido."},
17:{tipo:'Ofrenda',fil:"La Estrella es la confianza después del derrumbe: el agua se vierte sin calcular pérdida. La esperanza no es ingenua, es metabolismo del alma.",prac:"Vierte agua lentamente de una copa a otra durante 3 minutos, sintiendo la confianza del gesto."},
18:{tipo:'Meditación',fil:"La Luna enseña que no todo lo que brilla en la penumbra es enemigo: distinguir el instinto del miedo es el trabajo del caminante nocturno."},
19:{tipo:'Ofrenda',fil:"El Sol no tiene reverso oculto: la alegría auténtica es la verdad sin máscara. Celebrar es también una disciplina.",prac:"Ofrece tu alegría: comparte hoy tu buen humor con alguien que lo necesite, sin motivo."},
20:{tipo:'Meditación',fil:"El Juicio es la llamada que despierta a lo enterrado vivo: responder al propio nombre es la resurrección. Nadie despierta por otro."},
21:{tipo:'Ofrenda',fil:"El Mundo cierra el círculo: la completitud no es tenerlo todo, sino honrar lo vivido. Toda fiesta de cierre es una puerta.",prac:"Celebra un logro pasado que nunca celebraste: brinda, canta o escríbelo con orgullo."}
};
const MARSELLA_FIL={
0:{tipo:'Meditación',fil:"Le Mat camina porque el camino es la casa: la identidad nómada no carece de rumbo, lo lleva dentro. Soltar el mapa es confiar en el terreno.",prac:"Camina 10 minutos sin destino, atendiendo solo a lo que ves. El camino es la práctica."},
1:{tipo:'Ritual',fil:"Le Bateleur despliega sus herramientas: la iniciativa es la moneda primera. El mundo paga por adelantado al que muestra lo que trae."},
2:{tipo:'Meditación',fil:"La Papesse calla porque lo sagrado se maltrata al decirlo: el estudio profundo exige boca cerrada y oído abierto."},
3:{tipo:'Ofrenda',fil:"L'Impératrice es la natura naturans: la naturaleza da sin pedir credenciales. Toda creación es colaboración con su ritmo.",prac:"Siembra, riega o cuida algo vivo hoy como tributo a la fuerza creadora."},
4:{tipo:'Meditación',fil:"L'Empereur sabe que la autoridad sin responsabilidad es capricho: el padre arquetípico legisla primero sobre sí mismo."},
5:{tipo:'Ofrenda',fil:"Le Pape es el puente vivo entre generaciones: la humildad de aprender es la forma rápida de avanzar.",prac:"Busca hoy consejo de alguien con más camino, y ponlo en práctica de inmediato."},
6:{tipo:'Meditación',fil:"L'Amoureux enseña que la libertad se prueba eligiendo: quedarse con todo es la única elección imposible."},
7:{tipo:'Ritual',fil:"Le Chariot triunfa por dirección, no por velocidad: dos caballos opuestos avanzan solo bajo una sola mano."},
8:{tipo:'Meditación',fil:"La Justice no se venga: ajusta. La balanza interior exige verdad en el propio platillo antes de juzgar el ajeno."},
9:{tipo:'Meditación',fil:"L'Ermite lleva la lámpara baja para iluminar un paso por vez: la sabiduría no proyecta faros, acompaña."},
10:{tipo:'Meditación',fil:"La Roue enseña impermanencia: subida y bajada son la misma rueda. El sabio no se agarra del radio que sube."},
11:{tipo:'Meditación',fil:"La Force doma con calma: la ira no se mata, se escucha hasta que se duerme. La suavidad sostenida es indestructible."},
12:{tipo:'Meditación',fil:"Le Pendu paga con perspectiva lo que cuesta en comodidad: colgado del mundo, ve lo que el de pie no ve."},
13:{tipo:'Ofrenda',fil:"La Mort es la jardinera del alma: lo que corta, abona. Cerrar con gratitud es fertilizar el siguiente ciclo.",prac:"Despide hoy un hábito o etapa escribiéndole una carta breve de agradecimiento y despedida."},
14:{tipo:'Meditación',fil:"Tempérance mide el justo medio: la paciencia no es esperar, es mezclar los tiempos correctos."},
15:{tipo:'Meditación',fil:"Le Diable enseña que la cadena se abre por dentro: el apego nombrado pierde la mitad del poder."},
16:{tipo:'Meditación',fil:"La Maison Dieu cae porque lo falso no aguanta verdad: el rayo no destruye la casa, la libera del disfraz."},
17:{tipo:'Ofrenda',fil:"L'Étoile ofrece serenidad tras la tormenta: la fe no niega la noche, la atraviesa con cántaro.",prac:"Mira el cielo nocturno unos minutos y agradece una cosa que aún espera; ofrécele tu paciencia."},
18:{tipo:'Meditación',fil:"La Lune advierte que la imaginación sin ancla engendra monstruos: soñar despierto también exige pies en tierra."},
19:{tipo:'Ofrenda',fil:"Le Soleil es la transparencia total: la alegría del niño que fuiste no es recuerdo, es derecho. La autenticidad irradia.",prac:"Haz hoy algo que hacías de niño con pura alegría, y hazlo con la misma entrega."},
20:{tipo:'Meditación',fil:"Le Jugement llama por nombre propio: responder al llamado es dejar de vivir por delegación."},
21:{tipo:'Ofrenda',fil:"Le Monde danza el cierre: la completitud se celebra en círculo. Lo que se agradece, culmina bien.",prac:"Danza o mueve el cuerpo en círculo un minuto celebrando un ciclo cumplido, con gratitud explícita."}
};
const RIDER_MAYOR_EXT={
0:{rev:"Salto al vacío consciente, viaje sin mapa. Estás en el umbral de algo nuevo pero te aferras a lo conocido. El espíritu del Loco invita a confiar en el instinto por encima de la razón.",dem:"Da el paso al vacío sin garantías. Suelta la mochila de certezas y camina hacia lo desconocido."},
1:{rev:"Canal puro de manifestación. Tienes todos los recursos pero los mantienes dispersos. La chispa creadora espera tu decreto.",dem:"Actúa con intención clara. Elige un objetivo y canaliza todas tus herramientas hacia él sin dispersarte."},
2:{rev:"Custodia el velo entre lo visible y lo invisible. La respuesta no está en el ruido externo sino en el silencio interior.",dem:"Escucha sin actuar, observa sin juzgar. La verdad emerja cuando dejes de perseguirla."},
3:{rev:"Matriz fértil de toda creación. Momento de abundancia creativa que puedes bloquear por miedo o prisa.",dem:"Nutre sin controlar. Riega lo sembrado con paciencia. La abundancia fluye cuando no la estrangulas."},
4:{rev:"Estructura que sostiene el reino. Necesitas orden, límites claros y autoridad firme.",dem:"Asume tu autoridad. Define reglas, marca límites, ordena tu territorio."},
5:{rev:"Puente entre el cielo y la tierra. Necesitas guía, tradición o enseñanza. El conocimiento heredado ahorra años de error.",dem:"Busca sabiduría fuera. Aprende de quien ya recorrió el camino. La humildad abre puertas."},
6:{rev:"Elección consciente del corazón. Bifurcación donde no puedes tenerlo todo.",dem:"Elige con el corazón, no con el miedo. Una elección verdadera implica renunciar a algo."},
7:{rev:"Victoria de la voluntad dirigida. Tienes el poder de avanzar pero necesitas dominar las fuerzas opuestas internas.",dem:"Toma las riendas. Dirige tu energía con foco y disciplina. La victoria pertenece a quien no se distrae."},
8:{rev:"Dominio suave del instinto. La verdadera potencia no está en la fuerza bruta sino en la compasión firme.",dem:"Suaviza sin ceder. Domina tus impulsos con amor, no con violencia."},
9:{rev:"Lámpara que ilumina el camino interior. Necesitas retirarte, hacer silencio y buscar tu propia verdad.",dem:"Retírate del ruido. Date un espacio de soledad consciente."},
10:{rev:"Ciclo eterno del cambio. Punto de giro donde lo que estaba arriba baja y lo que estaba abajo sube.",dem:"Fluye con el cambio sin resistencia. La rueda gira y tú eliges cómo bailar con ella."},
11:{rev:"Balanza cósmica del karma. Necesitas honestidad radical, verdad y equilibrio.",dem:"Actúa con justicia. Di la verdad, asume tus consecuencias, ajusta lo desequilibrado."},
12:{rev:"Pausa que revela lo invisible. Forzar la situación solo la empeora.",dem:"Suelta el control. Acepta la pausa como maestra."},
13:{rev:"Transformación radical, no muerte física. Un ciclo ha terminado definitivamente.",dem:"Deja morir lo viejo sin dramatismo. Suelta, cierra, despide."},
14:{rev:"Alquimia del equilibrio. Necesitas integrar opuestos en la proporción justa.",dem:"Modera, integra, espera. El equilibrio nace del respeto a los tiempos."},
15:{rev:"Sombra que proyectas y no ves. Atrapado en un apego, una adicción o una identidad que te limita.",dem:"Mira tu sombra de frente. Nombra tus apegos. Solo la conciencia disuelve el poder externo."},
16:{rev:"Ruptura súbita de lo falso. Una estructura que creías sólida se derrumba.",dem:"Abraza la ruptura sin aferrarte. Lo que cae no era tuyo. Después de la caída, la reconstrucción."},
17:{rev:"Esperanza después de la tormenta. Ciclo de renovación, claridad e inspiración.",dem:"Confía, renueva la fe, ábrete a la inspiración. Después de la noche viene el amanecer."},
18:{rev:"Reino de la ilusión y la intuición. No todo es lo que parece.",dem:"Distingue miedo de verdad. Confía en tu intuición, pero no en tus fantasmas."},
19:{rev:"Claridad radiante del éxito. Ciclo de alegría, verdad y plenitud.",dem:"Brilla sin pedir permiso. Celebra, agradece, comparte tu luz."},
20:{rev:"Llamado a despertar. Algo dentro renace, responde a un propósito mayor.",dem:"Responde al llamado. La verdad te hace libre, aunque incomode."},
21:{rev:"Completitud del ciclo. Has llegado al final de una gran etapa.",dem:"Celebra el logro y cierra con gratitud. Nuevas puertas se abren cuando el ciclo se cierra."}
};
const MARSELLA_MAYOR_EXT={
0:{rev:"Le Mat avanza sin equipaje, sin destino fijo. Momento de partir sin saber a dónde.",dem:"Sal sin plan. Confía en el camino. El Loco no tiene mapa porque el mapa es él."},
1:{rev:"Le Bateleur, artista del mundo. Ya tienes todo sobre la mesa.",dem:"Toma la iniciativa. Muestra lo que sabes hacer. El mundo es tu tablero."},
2:{rev:"La Papesse guarda los secretos del conocimiento. Algo se gesta en silencio.",dem:"Estudia, calla, aprende. La sabiduría llega en silencio."},
3:{rev:"L'Impératrice, fuerza creadora de la naturaleza. Fertilidad total.",dem:"Nutre sin controlar. Lo que siembras florecerá a su tiempo."},
4:{rev:"L'Empereur es la ley, el orden, el padre. Necesitas estructura y disciplina.",dem:"Ordena, decide, manda. La autoridad legítima nace de la responsabilidad."},
5:{rev:"Le Pape, puente entre cielo y tierra. Necesitas tradición, guía o enseñanza.",dem:"Escucha al maestro. La humildad abre puertas."},
6:{rev:"L'Amoureux plantea la elección fundamental. Dos caminos, solo uno.",dem:"Elige con el corazón. Renuncia a lo que no eliges."},
7:{rev:"Le Chariot, triunfo del que sabe adónde va. Puedes avanzar controlando las fuerzas opuestas.",dem:"Dirige tu energía. La victoria pertenece al que no se distrae."},
8:{rev:"La Justice es la balanza eterna. Necesitas honestidad radical y verdad.",dem:"Actúa con justicia. Di la verdad sin miedo."},
9:{rev:"L'Ermite camina solo con su lámpara. Necesitas retirarte y buscar tu propia verdad.",dem:"Soledad consciente. La sabiduría llega al que calla."},
10:{rev:"La Roue de Fortune, ciclo eterno. Punto de giro. Nada es permanente.",dem:"Fluye con el cambio. La rueda siempre gira."},
11:{rev:"La Force, dominio interior del instinto. La verdadera potencia está en la firmeza amable.",dem:"Domina con paciencia. La compasión es la fuerza que perdura."},
12:{rev:"Le Pendu, pausa reveladora. Forzar la situación solo la empeora.",dem:"Suelta el control. La entrega revela lo invisible."},
13:{rev:"La Mort, transformación radical. Un ciclo ha terminado.",dem:"Deja morir lo viejo. Toda muerte abre puerta."},
14:{rev:"Tempérance, alquimia del equilibrio. Necesitas mezclar en proporción justa.",dem:"Modera, espera, integra. La paciencia es la medicina."},
15:{rev:"Le Diable, sombra que no ves. Atrapado en un apego.",dem:"Mira tu sombra de frente. Solo la conciencia libera."},
16:{rev:"La Maison Dieu, ruptura súbita. Estructura falsa se derrumba.",dem:"Abraza la ruptura. Después de la caída, la reconstrucción."},
17:{rev:"L'Étoile, esperanza. Ciclo de claridad e inspiración.",dem:"Confía y ábrete a la gracia. La luz vuelve."},
18:{rev:"La Lune, reino de la ilusión. No todo es lo que parece.",dem:"Distingue miedo de verdad. Confía en tu intuición."},
19:{rev:"Le Soleil, claridad radiante. Ciclo de alegría y plenitud.",dem:"Brilla y comparte tu luz. La alegría auténtica sana."},
20:{rev:"Le Jugement, llamado a despertar. Algo dentro renace.",dem:"Responde al llamado. La verdad te hace libre."},
21:{rev:"Le Monde, completitud. Has llegado al final de una gran etapa.",dem:"Celebra y cierra con gratitud. Nuevas puertas se abren."}
};
const ICHING_EXT={
1:{rev:"Lo Creativo, pura fuerza yang. Momento de potencia creadora que debes canalizar con disciplina.",dem:"Actúa con decisión y liderazgo ético. Asume tu poder creador con responsabilidad."},
2:{rev:"Lo Receptivo, pura fuerza yin. El momento no es de iniciativa sino de recepción.",dem:"Escucha, sostén, nutre. La receptividad activa es también poder."},
3:{rev:"La Dificultad Inicial, caos del comienzo. Todo inicio verdadero nace del desorden.",dem:"Ordena paso a paso. Un pequeño orden abre el siguiente."},
4:{rev:"La Necedad Juvenil, inexperiencia. Aplicas soluciones de ayer a problemas de mañana.",dem:"Busca consejo. La humildad de no saber es la puerta del aprendizaje."},
5:{rev:"La Espera, paciencia activa. El momento justo aún no ha llegado pero está cerca.",dem:"Espera sin forzar. Lo que madura solo no se rompe."},
6:{rev:"El Conflicto, tensión necesaria. Algo está en disputa. El conflicto revela lo que importa.",dem:"Busca la solución justa, no la victoria. A veces el mejor triunfo es no luchar."},
7:{rev:"El Ejército, disciplina organizada. Tu energía está dispersa y necesita estructura.",dem:"Estructura tu energía con disciplina. Define tu plan y ejecútalo."},
8:{rev:"La Solidaridad, unión sagrada. No puedes solo. La tribu es tu fuerza.",dem:"Busca tu red. Coopera, alíate, comparte."},
9:{rev:"La Fuerza Domesticadora, contención sabia. Necesitas moderar tu impulso.",dem:"Contén, no reprimas. La moderación es poder consciente."},
10:{rev:"El Porte, caminar cuidadoso. Situación delicada que requiere precaución.",dem:"Avanza con cuidado. El paso firme llega lejos."},
11:{rev:"La Paz, armonía del cielo y la tierra. Ciclo de prosperidad y fluidez.",dem:"Agradece y comparte. La paz se conserva cuando se reparte."},
12:{rev:"El Estancamiento, bloqueo necesario. Muro entre tú y el flujo.",dem:"Pausa radical. El invierno precede a la primavera."},
13:{rev:"La Comunidad, poder del grupo. Tu fuerza ahora está en la unión.",dem:"Contribuye al grupo. La red devuelve."},
14:{rev:"La Gran Posesión, abundancia ganada. Has acumulado recursos.",dem:"Generosidad. La abundancia se conserva cuando fluye."},
15:{rev:"La Modestia, fuerza del que no presume. La humildad es tu mejor activo.",dem:"Sencillez. Lo pequeño sostiene lo grande."},
16:{rev:"El Entusiasmo, alegría que mueve montañas. Momento de celebración y expansión.",dem:"Celebra sin excederte. La alegría bien canalizada atrae."},
17:{rev:"El Seguimiento, flexibilidad sagrada. Seguir el flujo es también elegir.",dem:"Suelta el control y adáptate. El sabio se adapta como el agua."},
18:{rev:"La Corrección, trabajo de reparar. Algo dañado necesita tu atención.",dem:"Repara lo roto. Lo que se corrige a tiempo sana."},
19:{rev:"El Acercamiento, llegada de lo nuevo. Una influencia positiva se aproxima.",dem:"Recibe con respeto. La cercanía abre puertas."},
20:{rev:"La Contemplación, mirada amplia. Necesitas distancia para ver claro.",dem:"Observa sin juzgar. La mirada amplia revela lo invisible."},
21:{rev:"La Masticación, corte necesario. Algo debe ser cortado para que fluya.",dem:"Decide con firmeza. Lo que no se corta se enquista."},
22:{rev:"La Gracia, belleza simple. El adorno justo realza pero el exceso oculta.",dem:"Embellece lo esencial. Lo simple es lo más bello."},
23:{rev:"La Desintegración, desmoronamiento. Algo está cayendo para dejar espacio.",dem:"Suelta sin retener. Lo que cae deja espacio."},
24:{rev:"El Retorno, regreso al origen. Estás volviendo a lo esencial.",dem:"Reinicia. Todo retorna a su fuente."},
25:{rev:"La Inocencia, pureza del obrar. Actuar sin cálculo es lo sabio.",dem:"Actúa sin manipular. Lo simple es lo más sabio."},
26:{rev:"La Fuerza Domesticadora Mayor, poder acumulado. Tu energía está lista.",dem:"Contén tu poder hasta el momento justo."},
27:{rev:"La Nutrición, cuidado de lo que entra. Debes alimentar cuerpo y alma.",dem:"Cuida tu nutrición física y espiritual."},
28:{rev:"La Preponderancia de lo Grande, exceso. Algo pesa demasiado.",dem:"Equilibra el exceso. Lo que sobrecarga rompe."},
29:{rev:"El Agua, peligro y flujo. Estás en aguas profundas. Fluye, no resistas.",dem:"No resistas. El agua siempre encuentra salida."},
30:{rev:"El Fuego, claridad que brilla. Tu luz debe iluminar ahora.",dem:"Brilla sin quemar. La luz que guía sana."},
31:{rev:"La Influencia, atracción sutil. Tu presencia atrae sin esfuerzo.",dem:"Sé, no hagas. La influencia nace del ser."},
32:{rev:"La Duración, constancia. Lo que perdura nace de la repetición consciente.",dem:"Persevera. La constancia vence."},
33:{rev:"La Retirada, repliegue sabio. Retirarse a tiempo es victoria.",dem:"Retírate con dignidad. No toda batalla se gana luchando."},
34:{rev:"El Poder de lo Grande, fuerza del momento. Puedes con lo que enfrentas.",dem:"Actúa con firmeza y justicia."},
35:{rev:"El Progreso, avance. El momento favorece el crecimiento.",dem:"Sigue adelante. El progreso es proceso."},
36:{rev:"La Oscuridad, luz oculta. No es momento de brillar.",dem:"Discreción. La luz escondida se protege."},
37:{rev:"La Familia, hogar. Los tuyos necesitan tu presencia.",dem:"Cuida tu familia y tu hogar."},
38:{rev:"La Oposición, diferencia. Hay contraste, y eso enseña.",dem:"Acepta las diferencias. Lo distinto enriquece."},
39:{rev:"La Obstrucción, obstáculo. Hay un muro, y hay que rodearlo.",dem:"Busca otra ruta. El obstáculo es maestro."},
40:{rev:"La Liberación, soltar. Estás saliendo de una prisión.",dem:"Libera lo retenido. Perdona y avanza."},
41:{rev:"La Disminución, reducir. Menos es más.",dem:"Simplifica. Reduce para ver."},
42:{rev:"El Aumento, crecer. Lo que nutres crece.",dem:"Expande lo que nutre. Aprende, crece."},
43:{rev:"La Resolución, decisión. Hay que cortar.",dem:"Toma la decisión sin titubear."},
44:{rev:"El Encuentro, tentación. Algo llega, evalúa si conviene.",dem:"Discrimina. No toda llegada conviene."},
45:{rev:"La Reunión, congregación. Los tuyos se reúnen.",dem:"Convoca, comparte."},
46:{rev:"La Subida, ascenso. Puedes subir paso a paso.",dem:"Persevera. La subida es proceso."},
47:{rev:"La Opresión, agotamiento. Necesitas descanso.",dem:"Detente. Duerme, pide ayuda."},
48:{rev:"El Pozo, sabiduría. La fuente está siempre ahí.",dem:"Bebe de tu pozo. Medita."},
49:{rev:"La Revolución, cambio radical. Es momento de romper.",dem:"Transforma radicalmente. Lo viejo debe caer."},
50:{rev:"El Caldero, transformación. Todo se cuece.",dem:"Cocina con paciencia. La alquimia requiere tiempo."},
51:{rev:"Lo Suscitativo, trueno. Algo te sacude.",dem:"Reacciona con coraje. El trueno despierta."},
52:{rev:"El Aquietamiento, quietud. Debes detenerte.",dem:"Quietud. La calma revela."},
53:{rev:"El Desarrollo, progreso gradual. El avance es lento pero seguro.",dem:"Respeta el ritmo. Lo gradual perdura."},
54:{rev:"La Muchacha que se Casa, entrega. Entregarse sin perderse.",dem:"Cuida tu centro. La entrega tiene límites."},
55:{rev:"La Abundancia, plenitud. Es momento de esplendor.",dem:"Celebra. La abundancia es ahora."},
56:{rev:"El Viajero, errancia. Estás en tránsito.",dem:"Explora. El viaje enseña."},
57:{rev:"Lo Suave, penetración. Lo suave vence.",dem:"Suavidad. Lo blando vence a lo duro."},
58:{rev:"Lo Sereno, alegría. La alegría es contagiosa.",dem:"Ríe. La alegría sana."},
59:{rev:"La Disolución, disolver. Lo que ya no sirve debe irse.",dem:"Suelta. Disolver libera."},
60:{rev:"La Restricción, límite. El límite da forma.",dem:"Acepta el límite. La forma sostiene."},
61:{rev:"La Verdad Interior, sinceridad. La verdad guía.",dem:"Escucha dentro. La verdad interior manda."},
62:{rev:"La Preponderancia de lo Pequeño, detalle. Lo pequeño importa.",dem:"Cuida el detalle. Lo pequeño sostiene lo grande."},
63:{rev:"Después de la Consumación, cierre. Algo se completó.",dem:"Cierra y abre. Nada es definitivo."},
64:{rev:"Antes de la Consumación, umbral. Estás cerca.",dem:"Sostén. Lo que casi es, casi no es."}
};
const SUIT_LIFE={
Bastos:{el:"fuego",dom:"la voluntad, la creatividad y la acción",pre:"El fuego del basto"},
Copas:{el:"agua",dom:"las emociones, el amor y la intuición",pre:"El agua de la copa"},
Espadas:{el:"aire",dom:"la mente, el conflicto y la verdad",pre:"La espada del aire"},
Oros:{el:"tierra",dom:"el cuerpo, el dinero y el trabajo",pre:"El oro de la tierra"},
Bastón:{el:"fuego",dom:"la voluntad, la creatividad y la acción",pre:"El fuego del bastón"},
Copa:{el:"agua",dom:"las emociones, el amor y la intuición",pre:"El agua de la copa"},
Espada:{el:"aire",dom:"la mente, el conflicto y la verdad",pre:"La espada del aire"}
};
const NUM_LIFE={
1:{num:"el inicio y la chispa pura",etapa:"el arranque",verbo:"iniciar"},
2:{num:"la dualidad y la elección",etapa:"el equilibrio de dos fuerzas",verbo:"elegir"},
3:{num:"la creación y los primeros frutos",etapa:"la colaboración",verbo:"crear"},
4:{num:"la estabilidad y la pausa",etapa:"la estructura",verbo:"estructurar"},
5:{num:"el conflicto y la pérdida",etapa:"la crisis",verbo:"confrontar"},
6:{num:"la armonía y el regalo",etapa:"la reconciliación",verbo:"reconciliar"},
7:{num:"la evaluación y el desafío",etapa:"la prueba",verbo:"evaluar"},
8:{num:"el movimiento y la maestría",etapa:"el dominio",verbo:"dominar"},
9:{num:"la plenitud y el balance",etapa:"la madurez",verbo:"madurar"},
10:{num:"la culminación y la transición",etapa:"el cierre de un ciclo",verbo:"cerrar"},
11:{num:"la curiosidad y el mensaje",etapa:"la apertura",verbo:"escuchar"},
12:{num:"la decisión y el juicio",etapa:"la encrucijada",verbo:"decidir"},
13:{num:"la transformación y la verdad",etapa:"la muerte iniciática",verbo:"transformar"},
14:{num:"la maestría y la síntesis",etapa:"la entrega total",verbo:"entregar"}
};
function buildMinorRich(suitKey,num,rank){
const s=SUIT_LIFE[suitKey]||{el:"elemento",dom:"la energía",pre:"La carta"};
const n=NUM_LIFE[num]||{num:"el momento",etapa:"el paso",verbo:"actuar"};
return{
rev:`${s.pre} en su fase de ${n.num}. Esta carta revela cómo ${s.dom} se manifiestan en ${n.etapa}. Lo que está vivo en ti ahora pide ser mirado a través del elemento ${s.el}: no como concepto abstracto, sino como experiencia encarnada. El símbolo de ${rank} de ${suitKey} invita a reconocer que este tránsito ya está operando en tu vida, aunque no lo hayas nombrado aún.`,
dem:`Te pide ${n.verbo} desde ${s.dom}, sin postergar ${n.etapa}. No te quedes en la interpretación teórica: la carta reclama un movimiento concreto, por pequeño que sea, que encarne ${n.num} en tu día.`
};
}
function expandCard(c){
const [num,group,name,rev,dem]=c.data;
const deck=c.deckId;
const line=txtLine(deck,name);if(line)return{rev:line.rev,dem:line.dem};
if(deck==='heptacorde'&&HEPTA_EXT[num])return HEPTA_EXT[num];
if(deck==='rider'&&group==='Mayores'&&RIDER_MAYOR_EXT[num]!==undefined)return RIDER_MAYOR_EXT[num];
if(deck==='rider'&&group!=='Mayores'){
const rank=name.split(' de ')[0];
const rankNum=RW_MINOR_RANK.indexOf(rank)+1;
if(rankNum>0)return buildMinorRich(group,rankNum,rank);
}
if(deck==='marsella'&&group==='Mayores'&&MARSELLA_MAYOR_EXT[num]!==undefined)return MARSELLA_MAYOR_EXT[num];
if(deck==='marsella'&&group!=='Mayores'){
const rank=name.split(' de ')[0];
const rankNum=RW_MINOR_RANK.indexOf(rank)+1;
if(rankNum>0)return buildMinorRich(group,rankNum,rank);
}
if(deck==='gitano'){
const parts=name.split(' de ');
const rankNum=parseInt(parts[0])||0;
if(rankNum>0&&rankNum<=12)return buildMinorRich(parts[1],rankNum,parts[0]);
}
if(deck==='iching'&&ICHING_EXT[num])return ICHING_EXT[num];
return{rev,dem};
}
let oracle = {deck:'heptacorde', type:3, active:false, cards:[], currentDraw:null, globalInterp:'', deckSummaries:{}, currentAbort:null};
let oracleUltimos = {};
function invalidateVideoCache(){}
function persistOracle(){try{localStorage.setItem('mdv_oracle', JSON.stringify({deck:oracle.deck, type:oracle.type, active:oracle.active, currentDraw:oracle.currentDraw, globalInterp:oracle.globalInterp, deckSummaries:oracle.deckSummaries, cards:oracle.cards.map(c=>({pos:c.pos, deckId:c.deckId, deckName:c.deckName, data:c.data, enhancedInterp:c.enhancedInterp||''}))}))}catch(e){}}
function restoreOracle(){try{const s = JSON.parse(localStorage.getItem('mdv_oracle')||'null'); if(!s) return;
  oracle.deck = s.deck||'heptacorde'; oracle.type = s.type||3; oracle.active = !!s.active; oracle.currentDraw = s.currentDraw||null;
  oracle.globalInterp = s.globalInterp||''; oracle.deckSummaries = s.deckSummaries||{};
  if(oracleTextoError(oracle.globalInterp)) oracle.globalInterp='';
  Object.keys(oracle.deckSummaries).forEach(k=>{ if(oracleTextoError(oracle.deckSummaries[k])) delete oracle.deckSummaries[k]; });
  oracle.cards = (s.cards||[]).map(c=>({...c, data:oracleTxtData(c.data||[], c.deckId), imgBlob:null, imgUrl:null, audioBlob:null, _busy:false}));
}catch(e){}}
function shuffleOrc(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function oracleEffectiveDeckName(){const names=[...new Set(oracle.cards.map(c=>c.deckName).filter(Boolean))];if(!names.length)return (DECKS[oracle.deck]||{}).name||'Oráculo';if(names.length===1)return names[0];return 'Multioráculo ('+names.length+' mazos)'}
function oracleEsMultioraculo(){return [...new Set((oracle.cards||[]).map(c=>c.deckName).filter(Boolean))].length>1}
function oracleLecturaPalabra(){return oracleEsMultioraculo()?'colectiva':'conjunta'}
function applyOracleLecturaLabels(){
  const w=oracleLecturaPalabra();
  const g=document.getElementById('btnGlobal');if(g)g.textContent='🔮 Lectura '+w;
  const gi=document.getElementById('globalInterp');const gh=gi&&gi.querySelector('h3');if(gh)gh.textContent='🔮 Lectura '+w+' (IA)';  const ds=document.getElementById('deckSummaries');const dh=ds&&ds.querySelector('h3');if(dh)dh.textContent=oracleEsMultioraculo()?'📚 Lectura por mazo (IA)':'📚 Lectura conjunta del mazo (IA)';
}
function oracleTextoError(t){t=String(t||'');return /^\s*error\b/i.test(t)||/no respondi[oó]/i.test(t)||/ning[uú]n motor/i.test(t)||/tiempo agotado/i.test(t)}
function cardToText(c){const [num,group,name,rev,dem,frase,integration,ritual]=c.data;const ext=expandCard(c);const x=cardExtras(c);const deckInfo=c.deckName?c.deckName+' · ':'';return 'Carta '+num+'. '+name+'. Del mazo '+deckInfo+group+'. Qué es y qué revela: '+ext.rev+'. Qué te pide: '+ext.dem+'. Frase clave: '+frase+'.'+(x.fil?' Filosofía de la carta: '+x.fil:'')+' Integración: '+integration+'. '+x.tipo+': '+x.prac+'.'}
const TAROT_ART={
heptacorde:'visionary cosmic tarot, deep indigo and violet night, geometric constellations, luminous orbs, sacred geometry',
rider:'Rider-Waite-Smith inspired tarot illustration, warm earthy palette, clear symbolic figures, soft golden light',
marsella:'historic Marseille tarot woodcut, engraved black linework, muted red ochre and blue, archaic European symbolism',
gitano:'19th-century Spanish fortune-telling card, naive folk illustration, bold reds and golds, aged paper texture',
iching:'ancient Chinese ink and mineral pigment painting, misty mountains, trigrams, calligraphic texture'
};
function cardToImgPrompt(c){const [num,group,name]=c.data;const line=txtLine(c.deckId,name);const ext=expandCard(c);let frase=String((line&&line.frase)||c.data[5]||'').replace(/[.\s]+$/,'');if(/^(Arcano|Integra|Medita|Consulta)$/i.test(frase))frase=String(ext.rev||'').split(/[.;]/)[0];const art=TAROT_ART[c.deckId]||TAROT_ART.heptacorde;const scene=String(ext.rev||'').replace(/\s+/g,' ').trim().slice(0,150);return 'Vertical tarot card illustration for "'+name+'" ('+group+'). Scene: '+scene+' Mood: '+frase+'. Style: '+art+'. One clear central symbol, painterly detail, strong composition, no text, no letters, no numbers, no watermark, no border, no collage.'}
async function oracleIA(mensajes, signal){
  const m = getActive();
  if(!m) throw new Error('Elige un modelo activo en Motores y modelos para interpretar');
  const txt = await oracleConPlazo(90000, signal, sg => chatCall(m, mensajes, false, false, sg));
  return stripThinking(txt || '');
}
async function oracleIAConReintento(mensajes, signal){
  if(Date.now() - oracleIACaida < 120000) throw new Error('La IA activa no está respondiendo');
  try{ return await oracleIA(mensajes, signal); }
  catch(e){
    if(e && e.name === 'AbortError') throw e;
    if(/sin respuesta/.test(e.message)){ oracleIACaida = Date.now(); throw e; }
    await mdvSleep(1200);
    try{ return await oracleIA(mensajes, signal); }
    catch(e2){ if(e2 && e2.name !== 'AbortError') oracleIACaida = Date.now(); throw e2; }
  }
}
function oracleProg(act, txt){ if(!act) return; if(typeof act === 'function'){ act(txt || '…'); return; } act.textContent = txt || '…'; }
function oracleLaunch(){
  try{
    const deck = DECKS[oracle.deck];
    if(!deck || !deck.cards || !deck.cards.length){
      toast('Mazo no disponible: ' + oracle.deck, 'err');
      return;
    }
    const tipo = TIRADAS[oracle.type] || TIRADAS[3];
    const n = Math.min(oracle.type || 3, deck.cards.length);
    const cards = shuffleOrc(deck.cards).slice(0, n);
    oracle.cards = cards.map((c, i) => ({
      pos: (tipo.positions && tipo.positions[i]) || ('Carta ' + (i + 1)),
      deckId: oracle.deck,
      deckName: deck.name,
      data: oracleTxtData(c, oracle.deck),
      imgBlob: null, imgUrl: null, audioBlob: null,
      enhancedInterp: '', _busy: false
    }));
    oracle.currentDraw = n;
    oracle.active = true;
    oracle.globalInterp = '';
    oracle.deckSummaries = {};
    persistOracle();
    renderOraculo();
    // asegurar que las cartas se ven aunque la ventana/panel esté raro
    const host = document.getElementById('oracleCards');
    if(host){ host.style.display = 'grid'; }
    const ot = document.getElementById('oracleTypes');
    if(ot) ot.style.display = 'none';
    ['btnListen','btnSave','btnWav','btnVideo','btnGlobal','btnEnrich'].forEach(id => {
      const el = document.getElementById(id); if(el) el.style.display = 'inline-block';
    });
    const st = document.getElementById('oracleStat');
    if(st) st.textContent = (tipo.name || 'Tirada') + ' · ' + oracle.cards.length + ' cartas';
    toast('Tirada de ' + n + ' · ' + (deck.name || '') + ' lista');
  }catch(e){
    console.error('oracleLaunch', e);
    toast('Oráculo: ' + ((e && e.message) || e), 'err');
  }
}
function oracleRedraw(){ if(oracle.active) oracleLaunch(); }
function oracleBuildMulti(cfg){
  const cards = [];
  for(const {deckId, count} of cfg){
    const deck = DECKS[deckId];
    if(!deck || !deck.cards || !deck.cards.length) continue;
    const n = Math.min(Math.max(parseInt(count, 10) || 0, 0), deck.cards.length);
    shuffleOrc(deck.cards).slice(0, n).forEach((data, i) => {
      cards.push({pos: deck.name + ' · ' + (i + 1), deckId, deckName: deck.name, data: oracleTxtData(data, deckId), imgBlob: null, imgUrl: null, audioBlob: null, enhancedInterp: '', _busy: false});
    });
  }
  return {cards};
}
function oracleLaunchMulti(){
  const host = document.getElementById('multiDecks');
  const inputs = host ? host.querySelectorAll('input[data-deck]') : [];
  const cfg = []; let total = 0;
  inputs.forEach(inp => { const n = parseInt(inp.value, 10) || 0; if(n > 0){ cfg.push({deckId: inp.dataset.deck, count: n}); total += n; } });
  if(!total){ toast('Elige al menos una carta'); return; }
  if(total > 100){ toast('La tirada no puede pasar de 100 cartas'); return; }
  const {cards} = oracleBuildMulti(cfg);
  if(!cards.length){ toast('Los mazos elegidos no tienen cartas'); return; }
  oracle.cards = cards;
  oracle.currentDraw = 0;
  oracle.active = true;
  oracle.globalInterp = '';
  oracle.deckSummaries = {};
  persistOracle();
  closeMultiPanel();
  renderOraculo();
  const st = document.getElementById('oracleStat');
  if(st) st.textContent = 'Multioráculo · ' + cards.length + ' cartas';
  toast('Multioráculo de ' + cards.length + ' cartas listo');
}
function oracleCardText(idx){
  const c = oracle.cards[idx];
  const [num, group, name] = c.data;
  const ext = expandCard(c); const x = cardExtras(c);
  let txt = '════════════════════════════════════════\nMar de Vidrio · CARTA · ' + name + '\n════════════════════════════════════════\n\n';
  txt += 'Posición: ' + c.pos + '\nMazo: ' + (c.deckName || '') + ' · ' + group + '\nCarta nº: ' + num + '\n\n';
  txt += 'QUÉ ES / QUÉ REVELA\n' + ext.rev + '\n\nQUÉ TE PIDE\n' + ext.dem + '\n\n';
  txt += 'Frase clave: "' + c.data[5] + '"\n\n' + (x.fil ? 'FILOSOFÍA DE LA CARTA\n' + x.fil + '\n\n' : '') + 'Integración: ' + c.data[6] + '\n\n' + x.tipo + ': ' + x.prac + '\n';
  if(c.enhancedInterp) txt += '\n─── ✨ INTERPRETACIÓN CON TU MODELO ───\n\n' + c.enhancedInterp + '\n';
  return txt;
}
let oracleImgNext = 0;
/* Imágenes por el motor de imagen de la casa (Pintor de la casa o el motor de tu PC elegido en la Galería).
   Si no contesta, no se vuelve a esperar en 5 minutos: entra la lámina local. */
let oracleImgCaida = 0, oracleIACaida = 0;
async function oracleConPlazo(ms, signal, tarea){
  const ctl = new AbortController(); let vencido = false;
  const t = setTimeout(() => { vencido = true; ctl.abort(); }, ms);
  const cortar = () => ctl.abort(); signal?.addEventListener('abort', cortar);
  try{
    return await Promise.race([tarea(ctl.signal), new Promise((_, no) => ctl.signal.addEventListener('abort', () => no(new DOMException('Cancelado', 'AbortError'))))]);
  }catch(e){
    if(vencido) throw new Error('sin respuesta en ' + Math.round(ms / 1000) + ' s');
    throw e;
  }finally{ clearTimeout(t); signal?.removeEventListener('abort', cortar); }
}
async function oracleGenImage(prompt, signal){
  const clean = String(prompt).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim();
  if(signal && signal.aborted) throw new DOMException('Cancelado', 'AbortError');
  if(Date.now() - oracleImgCaida < 300000) throw new Error('El generador de imágenes no está respondiendo');
  try{
    const r = await oracleConPlazo(150000, signal, sg => mdvPedirImagenDesdeAjustes(clean, mdvLeerAjustesImagen(), '', sg));
    const blob = r instanceof Blob ? r : r?.blob;
    if(!(blob instanceof Blob) || !blob.size) throw new Error('No llegó imagen');
    return blob;
  }catch(e){ if(e && e.name === 'AbortError') throw e; oracleImgCaida = Date.now(); throw e; }
}
async function generateCardImage(idx, btn){
  const c = oracle.cards[idx];
  btn.disabled = true; btn.textContent = '🎨 Generando…';
  try{
    const blob = await oracleGenImage(cardToImgPrompt(c));
    c.imgBlob = blob; c.imgUrl = URL.createObjectURL(blob);
    persistOracle(); renderOracleCards();
    toast('Imagen lista para «' + c.data[2] + '»');
  }catch(e){
    toast('Imagen: ' + ((e && e.message) || e));
    btn.disabled = false; btn.textContent = c.imgBlob ? '🔄 Imagen' : '🎨 Imagen';
  }
}
function downloadCardText(idx){
  const c = oracle.cards[idx];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([oracleCardText(idx)], {type:'text/plain'}));
  a.download = 'carta-' + String(c.data[2]).replace(/[^\w]+/g,'-').slice(0,40) + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Texto de la carta descargado');
}
async function enrichSingleCard(idx, btn){
  const c = oracle.cards[idx];
  btn.disabled = true; btn.textContent = '✨ Interpretando…';
  const act = appendWebActivity('🔮 Interpretando «' + c.data[2] + '» con tu modelo…', '🔮 ');
  try{
    const ext = expandCard(c); const x = cardExtras(c);
    const sys = 'Tarotista sabio y profundo. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se te dan: nunca los cambies ni inventes cartas. Español. Máximo 220 palabras. Sin relleno, sin frases comodín.';
    const mapa = oracle.cards.map((k, j) => (j + 1) + '. ' + k.pos + ' — ' + (k.deckName ? k.deckName + ' · ' : '') + k.data[2]).join('\n');
    const user = 'Mazo: ' + (c.deckName || '') + '. Posición en la tirada: ' + c.pos + '.\nCarta: "' + c.data[2] + '" (carta ' + c.data[0] + ', ' + c.data[1] + ')\nRevela: ' + ext.rev + '\nPide: ' + ext.dem + '\nFrase: "' + c.data[5] + '"' + (x.fil ? '\nFilosofía: ' + x.fil : '') +
      '\n\nTirada completa:\n' + mapa +
      '\n\nEscribe la interpretación ENRIQUECIDA de esta carta: qué significa AQUÍ Y AHORA, cómo dialoga con al menos dos cartas concretas de la lista (nómbralas), sin repetir literalmente lo que ya está arriba ni usar muletillas.';
    c.enhancedInterp = await oracleIAConReintento([{role:'system', content:sys}, {role:'user', content:user}]);
    persistOracle(); renderOracleCards();
    act.remove();
    toast('Interpretación lista');
  }catch(e){
    act.remove();
    toast('No se pudo interpretar la carta. Inténtalo otra vez.');
    btn.disabled = false; btn.textContent = '✨ Interpretar esta carta';
  }
}
async function oracleGlobal(){
  const btn = $('#orcBtnGlobal');
  if(btn){ btn.disabled = true; btn.textContent = '🔮 Interpretando…'; }
  const act = appendWebActivity('🔮 Interpretación colectiva con tu modelo…', '🔮 ');
  try{
    const cardsText = oracle.cards.map((c, i) => {
      const ext = expandCard(c); const x = cardExtras(c);
      return (i + 1) + '. ' + c.pos + ': [Carta ' + c.data[0] + '] "' + c.data[2] + '" (' + (c.deckName || '') + ' · ' + c.data[1] + (x.fil ? '; filosofía: ' + x.fil : '') + ') — Revela: ' + ext.rev + ' · Pide: ' + ext.dem;
    }).join('\n');
    const decksList = [...new Set(oracle.cards.map(c => c.deckName).filter(Boolean))].join(', ');
    const sys = 'Tarotista sabio y reflexivo. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se listan entre comillas: nunca los cambies ni inventes cartas que no estén en la lista. Español.';
    const user = 'Mazos: ' + decksList + '. Tirada: ' + oracle.cards.length + ' cartas.\n\nCartas:\n' + cardsText + '\n\nInterpretación COLECTIVA de 500-700 palabras. Tema central, cómo dialogan las cartas entre sí, desafío, consejo y una conclusión que cierre la lectura. Texto continuo y profundo, sin listas.';
    oracle.globalInterp = await oracleIAConReintento([{role:'system', content:sys}, {role:'user', content:user}]);
    persistOracle(); renderOrcGlobal();
    act.remove();
    toast('Interpretación global lista');
  }catch(e){
    act.textContent = '🔮 Interpretación: ' + ((e && e.message) || e);
    toast('Interpretación: ' + ((e && e.message) || e));
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = '🔮 Interpretación global'; }
  }
}
function renderOrcGlobal(){
  const box = $('#orcGlobalBox'), body = $('#orcGlobalBody');
  if(!box) return;
  box.hidden = !oracle.globalInterp;
  if(body) body.textContent = oracle.globalInterp || '';
}
async function oracleResumenes(){
  const btn = $('#orcBtnResum');
  if(btn){ btn.disabled = true; btn.textContent = '📚 Generando…'; }
  const act = appendWebActivity('📚 Resúmenes por mazo…', '📚 ');
  try{
    const uniqueDecks = [...new Set(oracle.cards.map(c => c.deckName).filter(Boolean))];
    if(!uniqueDecks.length) throw new Error('Sin cartas');
    oracle.deckSummaries = {};
    for(const deckName of uniqueDecks){
      const deckCards = oracle.cards.filter(c => c.deckName === deckName);
      const cardsText = deckCards.map((c, i) => {
        const ext = expandCard(c); const x = cardExtras(c);
        return (i + 1) + '. [Carta ' + c.data[0] + '] "' + c.data[2] + '" (' + c.data[1] + (x.fil ? '; filosofía: ' + x.fil : '') + ') — Revela: ' + ext.rev + ' · Pide: ' + ext.dem;
      }).join('\n\n');
      oracle.deckSummaries[deckName] = await oracleIAConReintento([
        {role:'system', content:'Tarotista maestro. Lees conjuntos como sinfonía. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se listan entre comillas: nunca los cambies ni inventes cartas. Español.'},
        {role:'user', content:'Mazo: ' + deckName + '\nCartas:\n' + cardsText + '\n\nResumen del CONJUNTO (280-380 palabras). Historia que cuentan juntas, tema central, desafío y consejo práctico. Explica cómo se relacionan las cartas entre sí.'}
      ]);
      persistOracle(); renderOrcResum();
    }
    act.remove();
    toast('Resúmenes por mazo listos');
  }catch(e){
    act.textContent = '📚 Resúmenes: ' + ((e && e.message) || e);
    toast('Resúmenes: ' + ((e && e.message) || e));
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = '📚 Resúmenes por mazo'; }
  }
}
function renderOrcResum(){
  const box = $('#orcResumBox'), body = $('#orcResumBody');
  if(!box) return;
  const hay = oracle.deckSummaries && Object.keys(oracle.deckSummaries).length;
  box.hidden = !hay;
  if(body) body.innerHTML = hay ? Object.entries(oracle.deckSummaries).map(([dn, sum]) =>
    '<div style="margin-bottom:10px"><b style="color:var(--accent)">' + esc(dn) + '</b><br>' + esc(sum) + '</div>').join('') : '';
}
function oracleSaveAllText(){
  if(!oracle.active || !oracle.cards.length) return;
  let txt = '════════════════════════════════════════\nMar de Vidrio · ORÁCULO · ' + oracleEffectiveDeckName() + '\nTirada: ' + ((TIRADAS[oracle.currentDraw] || {}).name || oracle.currentDraw + ' cartas') + '\nFecha: ' + new Date().toLocaleString('es-ES') + '\n════════════════════════════════════════\n\n─── CARTAS ───\n\n';
  oracle.cards.forEach((c, i) => {
    const ext = expandCard(c); const x = cardExtras(c);
    txt += (i + 1) + '. ' + c.pos + '\n   ' + c.data[2] + ' (' + (c.deckName || '') + ' · ' + c.data[1] + ' · Carta ' + c.data[0] + ')\n\n';
    txt += '   QUÉ ES: ' + ext.rev + '\n   PIDE: ' + ext.dem + '\n   Frase: "' + c.data[5] + '"\n';
    if(x.fil) txt += '   Filosofía: ' + x.fil + '\n';
    txt += '   Integración: ' + c.data[6] + '\n   ' + x.tipo + ': ' + x.prac + '\n';
    if(c.enhancedInterp) txt += '\n   ✨ Interpretación:\n   ' + c.enhancedInterp.replace(/\n/g, '\n   ') + '\n';
    txt += '\n';
  });
  if(oracle.deckSummaries && Object.keys(oracle.deckSummaries).length){
    txt += '─── LECTURAS POR MAZO ───\n\n';
    for(const [dn, sum] of Object.entries(oracle.deckSummaries)){ if(oracleTextoError(sum)) continue; txt += '[' + dn + ']\n' + sum + '\n\n'; }
  }
  if(oracle.globalInterp && !oracleTextoError(oracle.globalInterp)) txt += '─── LECTURA ' + oracleLecturaPalabra().toUpperCase() + ' ───\n\n' + oracle.globalInterp + '\n';
  oracleUltimos.texto = txt;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], {type:'text/plain'}));
  a.download = 'oraculo-' + oracleEffectiveDeckName().replace(/[^\w]+/g,'-') + '-' + Date.now() + '.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Oráculo completo en texto descargado');
}
/* La voz Gemini de tu propio servidor (PubliForge /api/ai/tts). */
async function casaTTS(texto, signal){
  if(!/^https?:$/.test(location.protocol)) throw new Error('sin servidor');
  const r = await fetch('/api/ai/tts', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({scenes:[{text:texto}]}), signal});
  const j = await r.json().catch(() => ({}));
  const clip = j.clips && j.clips[0];
  if(!r.ok || !clip) throw new Error(j.error || 'HTTP ' + r.status);
  let datos = Uint8Array.from(atob(clip.audioBase64), ch => ch.charCodeAt(0));
  const tipo = clip.mimeType || 'audio/wav';
  if(/l16|pcm/i.test(tipo)){
    const hz = parseInt((/rate=(\d+)/.exec(tipo) || [])[1] || '24000', 10);
    const cab = new DataView(new ArrayBuffer(44));
    const t = (o, x) => [...x].forEach((ch, i) => cab.setUint8(o + i, ch.charCodeAt(0)));
    t(0,'RIFF'); cab.setUint32(4, 36 + datos.length, true); t(8,'WAVEfmt '); cab.setUint32(16, 16, true);
    cab.setUint16(20, 1, true); cab.setUint16(22, 1, true); cab.setUint32(24, hz, true); cab.setUint32(28, hz * 2, true);
    cab.setUint16(32, 2, true); cab.setUint16(34, 16, true); t(36,'data'); cab.setUint32(40, datos.length, true);
    return new Blob([cab.buffer, datos], {type:'audio/wav'});
  }
  return new Blob([datos], {type:tipo});
}
async function vozBufferFiable(texto, voz, rate, etiqueta, signal, onProg){
  const limpio = String(texto || '').trim();
  if(!limpio) throw new Error((etiqueta || 'Voz') + ': sin texto');
  const intentos = [
    {n:'Casa', f:() => oracleConPlazo(30000, signal, sg => casaTTS(limpio, sg))}
  ];
  const fallos = [];
  const vistos = new Set();
  const anotar = (n, e) => {
    const base = n.replace(/ \d+$/, '');
    if(vistos.has(base)) return;
    vistos.add(base);
    fallos.push(base + ': ' + ((e && e.message) || 'no respondió'));
  };
  for(let i = 0; i < intentos.length; i++){
    if(signal && signal.aborted) throw new DOMException('Cancelado', 'AbortError');
    try{
      if(onProg) onProg((etiqueta || 'Voz') + (i ? ' · alternativa ' + intentos[i].n : ''));
      const buf = await decodificarBlob(await oracleConPlazo(20000, signal, () => intentos[i].f()));
      if(buf && buf.duration > 0.4) return buf;
      anotar(intentos[i].n, new Error('audio vacío'));
    }catch(e){
      if(e && e.name === 'AbortError') throw e;
      anotar(intentos[i].n, e);
    }
    if(i < intentos.length - 1) await mdvSleep(800 + i * 900);
  }
  throw new Error((etiqueta || 'Voz') + ': ' + (fallos.length ? fallos.join(' · ') : 'no respondió'));
}
async function cardSpeechText(c){
  let text = cardToText(c);
  if(c.enhancedInterp) text += ' Interpretación enriquecida. ' + c.enhancedInterp;
  return textoParaVoz(text).slice(0, 8000);
}
async function oracleTodoAlPC(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  let n = 0;
  try{
    for(const c of oracle.cards){
      const base = 'carta-' + String(c.data[2]).replace(/[^\w]+/g,'-').slice(0,40);
      if(c.imgBlob){ await wsRawWrite('mdv_galeria/' + base + '.png', c.imgBlob); n++; }
      if(c.audioBlob){ await wsRawWrite('mdv_galeria/' + base + '.wav', c.audioBlob); n++; }
    }
    if(oracleUltimos.wav){ await wsRawWrite('mdv_galeria/' + oracleUltimos.wav.nombre, oracleUltimos.wav.blob); n++; }
    if(oracleUltimos.video){ await wsRawWrite('mdv_galeria/' + oracleUltimos.video.nombre, oracleUltimos.video.blob); n++; }
    const texto = oracleUltimos.texto || oracleCardsTextoCompleto();
    await wsRawWrite('mdv_galeria/oraculo-' + oracleEffectiveDeckName().replace(/[^\w]+/g,'-') + '-' + Date.now() + '.txt', texto); n++;
    toast(n + ' archivo(s) del oráculo escritos en mdv_galeria/');
  }catch(e){ toast('→ PC: ' + e.message); }
}
function oracleCardsTextoCompleto(){
  let txt = 'Mar de Vidrio · ORÁCULO · ' + oracleEffectiveDeckName() + '\n\n';
  oracle.cards.forEach((c, i) => {
    txt += (i + 1) + '. ' + c.pos + ': ' + c.data[2] + '\n' + cardToText(c) + '\n';
    if(c.enhancedInterp) txt += 'INTERPRETACIÓN PROFUNDA:\n' + c.enhancedInterp + '\n';
    txt += '\n';
  });
  if(oracle.deckSummaries&&Object.keys(oracle.deckSummaries).length){for(const [dn,sum] of Object.entries(oracle.deckSummaries)){if(oracleTextoError(sum))continue;txt+='LECTURA DEL MAZO '+dn.toUpperCase()+':\n'+sum+'\n\n'}}
  if(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp)) txt += 'LECTURA '+oracleLecturaPalabra().toUpperCase()+':\n' + oracle.globalInterp + '\n';
  return txt;
}
function renderStarScene(ctx, canvas, alpha, warm, noClear){
  const W = canvas.width, H = canvas.height;
  if(!noClear) ctx.clearRect(0, 0, W, H);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0a0c11'; ctx.fillRect(0, 0, W, H);
  for(let k = 0; k < 140; k++){
    const x = (k * 977 + 31) % W, y = (k * 613 + 17) % H;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.12 + (k % 5) * 0.09) + ')';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.7);
  g.addColorStop(0, warm ? 'rgba(226,185,59,0.22)' : 'rgba(167,139,250,0.25)');
  g.addColorStop(1, 'rgba(10,12,17,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
}
function renderImageScene(ctx, canvas, img, alpha, el, dur, variant, noClear){
  const W = canvas.width, H = canvas.height;
  if(!noClear){ ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.fillStyle = '#0a0c11'; ctx.fillRect(0, 0, W, H); }
  if(!img){ ctx.globalAlpha = alpha; ctx.fillStyle = '#0a0c11'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; return; }
  const p = dur > 0 ? Math.min(1, Math.max(0, el / dur)) : 0;
  const grow = variant % 2 ? 1 + 0.08 * p : 1.08 - 0.08 * p;
  const sc = Math.max(W / img.width, H / img.height) * grow;
  const dw = img.width * sc, dh = img.height * sc;
  const dir = variant % 3;
  const cx = W / 2 + (dir === 1 ? -1 : dir === 2 ? 1 : 0) * W * 0.025 * (p - 0.5) * 2;
  const cy = H / 2 + (variant % 2 ? 1 : -1) * H * 0.02 * (p - 0.5) * 2;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.globalAlpha = alpha * 0.55;
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
}
async function composeVideoOraculoMP4(cards, globalInterp, deckName, act, signal, plan){
  if(!window.VideoEncoder) throw new Error('WebCodecs no disponible');
  const W = 1280, H = 720, FPS = 30, SR = 48000, ESCENA = 12, FADE = 0.6;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const segs = [];
  segs.push({kind:'intro', dur:2});
  const imgs = await Promise.all(cards.map(c => new Promise(res => {
    if(!c.imgUrl) return res(null);
    const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = c.imgUrl;
  })));
  const pool = imgs.filter(Boolean);
  const voz = ($('#estVoz') || {}).value || 'es-ES-ElviraNeural';
  const addNarracion = (buf, extras, durFija) => {
    if(!buf){ segs.push(Object.assign({kind:'scene', buf:null, dur:Math.max(durFija || 5, 4)}, extras())); return; }
    const n = Math.max(1, Math.ceil(buf.duration / ESCENA));
    const trozo = buf.duration / n;
    for(let k = 0; k < n; k++){
      const off = k * trozo;
      const d = (k === n - 1 ? buf.duration - off : trozo) + (k === n - 1 ? 0.35 : 0);
      segs.push(Object.assign({kind:'scene', buf, bufOff:off, part:k, parts:n, dur:Math.max(d, 4)}, extras()));
    }
  };
  for(let i = 0; i < cards.length; i++){
    const pc = plan && plan.cards ? plan.cards[i] : null;
    let buf = pc && pc.baseBuf ? pc.baseBuf : null;
    if(!buf){
      oracleProg(act, '🔊 Narración ' + (i + 1) + '/' + cards.length + ': ' + cards[i].data[2]);
      buf = await vozBufferFiable(textoParaVoz(cardToText(cards[i])), voz, '+0%', 'Carta ' + (i + 1) + ' · ' + cards[i].data[2], signal, t => oracleProg(act, '🔊 ' + t));
    }
    const txtLen = String((cards[i].data && cards[i].data[2]) || '').length + String((expandCard(cards[i]).rev) || '').length;
    const durTxt = Math.min(18, Math.max(5, Math.round(txtLen / 18)));
    addNarracion(buf, () => ({img:imgs[i], seed:i}), durTxt);
    if(cards[i].enhancedInterp){
      let bE = pc && pc.enhBuf ? pc.enhBuf : null;
      if(!bE){
        oracleProg(act, '✨ Narración profunda ' + (i + 1) + '/' + cards.length);
        bE = await vozBufferFiable(textoParaVoz('Interpretación profunda de ' + cards[i].data[2] + '. ' + cards[i].enhancedInterp), voz, '+0%', 'Interpretación · ' + cards[i].data[2], signal, t => oracleProg(act, '✨ ' + t));
      }
      addNarracion(bE, () => ({img:imgs[i], seed:i + cards.length}), 4);
    }
  }
  if(oracle.deckSummaries && Object.keys(oracle.deckSummaries).length){
    let sd = 0;
    for(const [dn, sum] of Object.entries(oracle.deckSummaries)){
      if(oracleTextoError(sum)) continue;
      let bS = plan && plan.sums ? ((plan.sums.find(s => s.dn === dn) || {}).buf || null) : null;
      if(!bS){
        oracleProg(act, '📚 Narración de lectura: ' + dn);
        bS = await vozBufferFiable(textoParaVoz('Lectura del mazo ' + dn.replace(/[^\w ]+/g, ' ') + '. ' + sum), voz, '+0%', 'Mazo ' + dn, signal, t => oracleProg(act, '📚 ' + t));
      }
      const delMazo = cards.map((c, i) => c.deckName === dn ? imgs[i] : null).filter(Boolean);
      const usa = delMazo.length ? delMazo : pool;
      const seed = sd++ * 3;
      addNarracion(bS, () => ({pool:usa, seed}), 4);
    }
  }
  if(globalInterp && !oracleTextoError(globalInterp)){
    let gBuf = plan && plan.global ? plan.global.buf : null;
    if(!gBuf){
      oracleProg(act, '🔊 Narración ' + oracleLecturaPalabra() + '…');
      gBuf = await vozBufferFiable(textoParaVoz('Lectura ' + oracleLecturaPalabra() + '. ' + globalInterp), voz, '+0%', 'Lectura ' + oracleLecturaPalabra(), signal, t => oracleProg(act, '🔮 ' + t));
    }
    addNarracion(gBuf, () => ({pool, seed:7}), 4);
  }
  segs.push({kind:'end', dur:1.5});
  let t0 = 0;
  for(let i = 0; i < segs.length; i++){ const s = segs[i]; s.i = i; s.start = t0; t0 += s.dur; }
  const totalDur = t0;
  let audioBuffer = null;
  const withAudio = segs.filter(s => s.buf);
  if(withAudio.length){
    oracleProg(act, '🎧 Mezclando narración completa…');
    try{
      const offline = new OfflineAudioContext(2, Math.ceil(SR * totalDur), SR);
      for(const s of withAudio){
        const src = offline.createBufferSource();
        src.buffer = s.buf;
        src.connect(offline.destination);
        const off = s.bufOff || 0;
        src.start(s.start, off, Math.min(s.dur, Math.max(0.05, s.buf.duration - off)));
      }
      audioBuffer = await offline.startRendering();
    }catch(e){ audioBuffer = null; }
    if(audioBuffer){
      try{
        const wav = audioBufferToWavBlob(audioBuffer);
        await galGuardar({kind:'audio', blob:wav, nombre:'narracion-oraculo-' + Date.now() + '.wav', prov:'narración completa · ' + deckName, t:Date.now()});
        toast('🎧 Narración WAV completa guardada en la galería');
      }catch(e){}
    }
  }
  const codecAudio = audioBuffer ? await pickAudioCodec(SR) : null;
  const audioCfg = codecAudio ? {codec:codecAudio.mux, numberOfChannels:2, sampleRate:SR} : null;
  let muxerMod;
  try{ muxerMod = await import('../../vendor/motores/mp4-muxer/mp4-muxer.mjs'); }
  catch(_){ await ensureNet('el empaquetador MP4'); muxerMod = await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5/+esm'); }
  const h264 = (await VideoEncoder.isConfigSupported({codec:'avc1.42001f', width:W, height:H, bitrate:4000000, framerate:FPS})).supported;
  const muxerOpts = {target:new muxerMod.ArrayBufferTarget(), video:{codec:h264 ? 'avc' : 'vp9', width:W, height:H}, fastStart:'in-memory'};
  if(audioCfg) muxerOpts.audio = audioCfg;
  const muxer = new muxerMod.Muxer(muxerOpts);
  const videoEncoder = new VideoEncoder({output:(chunk, meta) => muxer.addVideoChunk(chunk, meta), error:e => print('VideoEncoder: ' + e.message, 'err')});
  videoEncoder.configure({codec:h264 ? 'avc1.42001f' : 'vp09.00.31.08', width:W, height:H, bitrate:4000000, framerate:FPS});
  let audioEncoder = null;
  if(audioCfg){
    audioEncoder = new AudioEncoder({output:(chunk, meta) => muxer.addAudioChunk(chunk, meta), error:e => print('AudioEncoder: ' + e.message, 'warn')});
    audioEncoder.configure({codec:codecAudio.enc, sampleRate:SR, numberOfChannels:2, bitrate:128000});
  }
  const totalFrames = Math.ceil(totalDur * FPS);
  for(let f = 0; f < totalFrames; f++){
    const t = f / FPS;
    let s = segs[segs.length - 1];
    for(const g of segs){ if(t >= g.start && t < g.start + g.dur){ s = g; break; } }
    const el = t - s.start;
    const prev = s.i > 0 ? segs[s.i - 1] : null;
    const fade = Math.min(FADE, s.dur * 0.4);
    const mezcla = !!(prev && el < fade);
    const pintar = (g, cuando, a, sinBorrar) => {
      if(g.kind === 'intro'){ renderStarScene(ctx, canvas, a, false, sinBorrar); return; }
      if(g.kind === 'end'){ renderStarScene(ctx, canvas, a, true, sinBorrar); return; }
      const lista = g.pool && g.pool.length ? g.pool : (g.img ? [g.img] : []);
      const idx = lista.length ? ((g.part || 0) + (g.seed || 0)) % lista.length : -1;
      renderImageScene(ctx, canvas, idx >= 0 ? lista[idx] : null, a, cuando, g.dur, (g.part || 0) + (g.seed || 0), sinBorrar);
    };
    if(mezcla) pintar(prev, prev.dur, 1, true);
    const alpha = mezcla ? Math.max(0.02, el / fade) : Math.min(1, el / 0.3);
    pintar(s, el, alpha, mezcla);
    const frame = new VideoFrame(canvas, {timestamp: f * 1e6 / FPS, duration: 1e6 / FPS});
    videoEncoder.encode(frame, {keyFrame: f % 60 === 0});
    frame.close();
    while(videoEncoder.encodeQueueSize > 8) await mdvSleep(5);
    if(f % 15 === 0) oracleProg(act, '🎬 Codificando MP4: ' + Math.round(f / totalFrames * 100) + '% (fotograma ' + f + '/' + totalFrames + ')');
  }
  await videoEncoder.flush();
  if(audioEncoder && audioBuffer){
    const chunkSize = 1024;
    const L = audioBuffer.getChannelData(0);
    const R = audioBuffer.getChannelData(audioBuffer.numberOfChannels > 1 ? 1 : 0);
    const n = audioBuffer.length;
    for(let i = 0; i < n; i += chunkSize){
      const size = Math.min(chunkSize, n - i);
      const data = new Float32Array(size * 2);
      for(let j = 0; j < size; j++){ data[j] = L[i + j]; data[size + j] = R[i + j]; }
      const ad = new AudioData({format:'f32-planar', sampleRate:SR, numberOfFrames:size, numberOfChannels:2, timestamp: i / SR * 1e6, data});
      audioEncoder.encode(ad);
      ad.close();
      while(audioEncoder.encodeQueueSize > 8) await mdvSleep(5);
    }
    await audioEncoder.flush();
  }
  muxer.finalize();
  return new Blob([muxer.target.buffer], {type:'video/mp4'});
}
async function oracleStore(blob){return null}
function renderDeckBar(){const host=document.getElementById('deckBar');host.innerHTML='';
  for(const [id,deck] of Object.entries(DECKS)){const b=document.createElement('button');b.className=oracle.deck===id?'on':'';b.textContent=deck.name;
    b.onclick=()=>{oracle.deck=id;oracle.active=false;oracle.globalInterp='';oracle.deckSummaries={};invalidateVideoCache();renderDeckBar();renderTypes();['multiPanel','oracleCards','globalInterp','deckSummaries'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});['btnListen','btnSave','btnWav','btnVideo','btnGlobal','btnEnrich'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});document.getElementById('deckBar').style.display='flex';document.getElementById('oracleTypes').style.display='grid';document.getElementById('oracleStat').textContent='elige tirada';persistOracle()};host.appendChild(b)}
  const deck=DECKS[oracle.deck];document.getElementById('deckInfo').textContent=deck.name+' · '+deck.cards.length+' cartas · '+deck.subgroups.join(' · ')}
function renderTypes(){const host=document.getElementById('oracleTypes');host.innerHTML='';
  for(const [n,t] of Object.entries(TIRADAS)){const el=document.createElement('div');el.className='htc'+(oracle.type==+n?' on':'');el.innerHTML='<div class="n">'+n+'</div><div class="name">'+esc(t.name)+'</div><div class="desc">'+esc(t.desc)+'</div>';el.onclick=()=>{oracle.type=+n;renderTypes()};host.appendChild(el)}}
function showOracleDraw(){document.getElementById('multiPanel').style.display='none';document.getElementById('oracleTypes').style.display='none';document.getElementById('oracleCards').style.display='grid';document.getElementById('deckBar').style.display='flex';const di=document.getElementById('deckInfo');if(di)di.style.display=oracleEsMultioraculo()?'none':'';['btnListen','btnSave','btnWav','btnVideo','btnGlobal','btnEnrich'].forEach(x=>{const el=$(x);if(el)el.style.display='inline-block'});applyOracleLecturaLabels();renderOracleCards();document.getElementById('oracleStat').textContent=(oracle.currentDraw&&TIRADAS[oracle.currentDraw]?TIRADAS[oracle.currentDraw].name:'Multioráculo')+' · '+oracle.cards.length+' cartas'}
function oracleBack(){oracle.active=false;oracle.globalInterp='';oracle.deckSummaries={};
  ['multiPanel','oracleCards','globalInterp','deckSummaries'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});
  ['btnListen','btnSave','btnWav','btnVideo','btnGlobal','btnEnrich'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});
  document.getElementById('deckBar').style.display='flex';document.getElementById('oracleTypes').style.display='grid';const di=document.getElementById('deckInfo');if(di)di.style.display='';
  document.getElementById('oracleStat').textContent='elige tirada';persistOracle();oracleUltimos={}}
function toggleMultiPanel(){const p=document.getElementById('multiPanel');if(p.style.display==='none'){renderMultiDecks();p.style.display='block';['oracleCards','globalInterp','deckSummaries'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});const ot=document.getElementById('oracleTypes');if(ot)ot.style.display='none';const di=document.getElementById('deckInfo');if(di)di.style.display='none';document.getElementById('oracleStat').textContent='elige mazos'}else closeMultiPanel()}
function closeMultiPanel(){document.getElementById('multiPanel').style.display='none';if(!oracle.active){const ot=document.getElementById('oracleTypes');if(ot)ot.style.display='grid';const di=document.getElementById('deckInfo');if(di)di.style.display=''}}
function renderMultiDecks(){const host=document.getElementById('multiDecks');host.innerHTML='';for(const [id,deck] of Object.entries(DECKS)){const row=document.createElement('div');row.className='multiRow';row.innerHTML='<label>'+esc(deck.name)+'</label><input type="number" min="0" max="100" value="'+(id==='heptacorde'?1:0)+'" data-deck="'+id+'">';host.appendChild(row)}}
function renderOracleCards(){const host=document.getElementById('oracleCards');host.innerHTML='';
  oracle.cards.forEach((c,i)=>{
    const [num,group,name,rev,dem,frase,integration,ritual]=c.data;
    const ext=expandCard(c);
    const x=cardExtras(c);
    const deckLabel=c.deckName?'<span style="color:var(--violet)">'+esc(c.deckName)+'</span> · ':'';
    let enh='';
    if(c.enhancedInterp){enh='<div class="enhanced"><div class="eh">✨ Interpretación enriquecida (IA)</div><div class="eb">'+md(c.enhancedInterp)+'</div></div>'}
    else if(c._generatingEnh){enh='<div class="enhanced"><div class="eb" style="color:var(--muted);font-style:italic">✨ Consultando la IA…</div></div>'}
    else{enh='<div class="enhanced" style="background:transparent;border:none;padding:0"><button data-idx="'+i+'" data-act="enh" style="padding:6px 12px;background:rgba(167,139,250,.15);border:1px solid var(--violet);border-radius:6px;color:var(--violet);font-size:11px;font-weight:600;font-family:inherit">✨ Enriquecer esta carta</button></div>'}
    const previewHtml=c.imgUrl?'<img src="'+c.imgUrl+'">':'';
    const previewStyle=c.imgUrl?'display:flex':'';
    const el=document.createElement('div');el.className='hcard';
    el.innerHTML='<div class="pos">'+esc(c.pos)+'</div><div class="deck">'+deckLabel+esc(group)+'</div><h3>'+esc(name)+'</h3><div class="sec2"><div class="sl">Qué es / Qué revela</div><div class="st">'+esc(ext.rev)+'</div></div><div class="sec2"><div class="sl">Qué te pide</div><div class="st">'+esc(ext.dem)+'</div></div><div class="frase">"'+esc(frase)+'"</div>'+(x.fil?'<div class="sec2" style="margin-top:10px"><div class="sl">Filosofía de la carta</div><div class="st">'+esc(x.fil)+'</div></div>':'')+'<div class="sec2" style="margin-top:10px"><div class="sl">Integración</div><div class="st">'+esc(integration)+'</div></div><div class="ritual"><div class="sl">'+esc(x.tipo)+'</div><div class="st">'+esc(x.prac)+'</div></div>'+enh+'<div class="actions"><button data-idx="'+i+'" data-act="img">'+(c.imgBlob?'🔄 Regenerar':'🎨 Imagen')+'</button><button data-idx="'+i+'" data-act="narr">🔊 Escuchar</button><button data-idx="'+i+'" data-act="wav">⬇ WAV</button><button data-idx="'+i+'" data-act="text">📄 Texto</button></div><div class="preview" id="prev-'+i+'" style="'+previewStyle+'">'+previewHtml+'</div>';
    host.appendChild(el)});
  host.querySelectorAll('[data-act]').forEach(btn=>{const idx=+btn.dataset.idx;const act=btn.dataset.act;
    btn.onclick=async()=>{
      if(act==='img')await generateCardImage(idx,btn);
      else if(act==='narr')await narrateCard(idx);
      else if(act==='wav')await downloadCardWav(idx,btn);
      else if(act==='text')downloadCardText(idx);
      else if(act==='enh')await enrichSingleCard(idx,btn)}});
  if(oracle.globalInterp)renderGlobalInterp();
  if(oracle.deckSummaries&&Object.keys(oracle.deckSummaries).length)renderDeckSummaries()}
async function narrateCard(idx){const c=oracle.cards[idx];let text=cardToText(c);if(c.enhancedInterp)text+=' Interpretación enriquecida. '+c.enhancedInterp;try{await playText(text)}catch(e){orcAlert('Error TTS: '+e.message)}}
async function downloadCardWav(idx,btn){const c=oracle.cards[idx];if(!c.audioBlob||c.audioBlob.type!=='audio/wav'){btn.disabled=true;btn.textContent='⬇ Generando…';try{c.audioBlob=await vozBlobWav(await cardSpeechText(c));persistOracle()}catch(e){orcAlert('Error: '+e.message);btn.disabled=false;btn.textContent='⬇ WAV';return}}
  const safe=c.data[2].replace(/[^\w]+/g,'-').slice(0,40);downloadBlob(c.audioBlob,'carta-'+safe+'.wav');btn.disabled=false;btn.textContent='⬇ WAV'}
async function listenAllCards(){if(!oracle.active||!oracle.cards.length)return;
  try{await playText('Lectura completa del '+oracleEffectiveDeckName().replace(/[^\w ]+/g,' ')+'. '+oracle.cards.length+' cartas.');
    for(let i=0;i<oracle.cards.length;i++){const c=oracle.cards[i];let text='Carta '+(i+1)+' de '+oracle.cards.length+'. '+cardToText(c);if(c.enhancedInterp)text+=' Interpretación enriquecida. '+c.enhancedInterp;await playText(text)}
    if(oracle.deckSummaries&&Object.keys(oracle.deckSummaries).length){for(const [dn,sum] of Object.entries(oracle.deckSummaries)){if(oracleTextoError(sum))continue;await playText('Lectura del mazo '+dn.replace(/[^\w ]+/g,' ')+'. '+sum)}}
    if(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp)){await playText('Y ahora la lectura '+oracleLecturaPalabra()+'. '+oracle.globalInterp)}
  }catch(e){orcAlert('No se pudo reproducir el audio.')}}
async function enrichAll(){const btn=document.getElementById('btnEnrich');if(btn){btn.disabled=true;btn.textContent='✨ Interpretando…'}
  for(let i=0;i<oracle.cards.length;i++){const c=oracle.cards[i];if(c.enhancedInterp)continue;
    try{const ext=expandCard(c);const x=cardExtras(c);
      c.enhancedInterp=await oracleIAConReintento([
        {role:'system',content:'Tarotista sabio y profundo. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se te dan: nunca los cambies ni inventes cartas. Español. Máximo 220 palabras.'},
        {role:'user',content:'Mazo: '+(c.deckName||'')+'. Posición en la tirada: '+c.pos+'.\nCarta: "'+c.data[2]+'" (carta '+c.data[0]+', '+c.data[1]+')\nRevela: '+ext.rev+'\nPide: '+ext.dem+'\nFrase: "'+c.data[5]+'"'+(x.fil?'\nFilosofía: '+x.fil:'')+'\n\nEscribe la interpretación ENRIQUECIDA de esta carta en esta posición: qué significa AQUÍ Y AHORA, con profundidad, sin repetir literalmente lo que ya está arriba.'}
      ]);
      persistOracle();renderOracleCards();
    }catch(e){orcAlert('No se pudo interpretar la carta '+(i+1)+'. Inténtalo otra vez.');break}}
  if(btn){btn.disabled=false;btn.textContent='✨ Enriquecer'}}
async function generateDeckSummaries(signal){if(!oracle.cards.length)return;const uniqueDecks=[...new Set(oracle.cards.map(c=>c.deckName).filter(Boolean))];if(!uniqueDecks.length)return;
  oracle.deckSummaries={};document.getElementById('deckSummaries').style.display='block';document.getElementById('deckSummariesBody').innerHTML='<em style="color:var(--muted)">Generando las lecturas por mazo…</em>';
  let fallos=0;
  for(const deckName of uniqueDecks){
    if(signal&&signal.aborted)throw new DOMException('Cancelado','AbortError');
    const deckCards=oracle.cards.filter(c=>c.deckName===deckName);
    const cardsText=deckCards.map((c,i)=>{const ext=expandCard(c);const x=cardExtras(c);return (i+1)+'. [Carta '+c.data[0]+'] "'+c.data[2]+'" ('+c.data[1]+(x.fil?'; filosofía: '+x.fil:'')+') — Revela: '+ext.rev+' · Pide: '+ext.dem}).join('\n\n');
    try{oracle.deckSummaries[deckName]=await oracleIAConReintento([
      {role:'system',content:'Tarotista maestro. Lees conjuntos como sinfonía. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se listan entre comillas: nunca los renumer, los cambies ni inventes cartas que no estén en la lista. Español.'},
      {role:'user',content:'Mazo: '+deckName+'\nCartas:\n'+cardsText+'\n\nLectura del CONJUNTO (280-380 palabras). Historia que cuentan juntas, tema central, desafío y consejo práctico. Desarrolla cómo se relacionan las cartas entre sí, nombrando al menos tres por su nombre exacto. No repitas carta por carta lo que ya dice cada descripción ni uses muletillas; cada párrafo debe añadir una idea nueva.'}
    ], signal)}catch(e){if(e.name==='AbortError')throw e;fallos++}
    persistOracle();renderDeckSummaries()
  }
  if(fallos)toast('No se pudo generar alguna lectura de mazo. Inténtalo otra vez.');
}
function renderDeckSummaries(){const el=document.getElementById('deckSummaries');if(!oracle.deckSummaries||!Object.keys(oracle.deckSummaries).length){el.style.display='none';return}let html='';for(const [dn,sum] of Object.entries(oracle.deckSummaries)){if(oracleTextoError(sum))continue;html+='<div class="deckSum"><div class="dh">'+esc(dn)+'</div><div>'+md(sum)+'</div></div>'}if(!html){el.style.display='none';return}el.style.display='block';document.getElementById('deckSummariesBody').innerHTML=html}
async function regenerateDeckSummaries(){await generateDeckSummaries()}
async function narrateDeckSummaries(){if(!oracle.deckSummaries||!Object.keys(oracle.deckSummaries).length)await generateDeckSummaries();if(!oracle.deckSummaries)return;let text='';for(const [dn,sum] of Object.entries(oracle.deckSummaries)){if(oracleTextoError(sum))continue;text+='Lectura del mazo '+dn.replace(/[^\w ]+/g,' ')+'. '+sum+'. '}if(!text){orcAlert('Sin lecturas de mazo');return}try{await playText(text)}catch(e){orcAlert('No se pudo reproducir el audio.')}}
function saveDeckSummariesText(){if(!oracle.deckSummaries||!Object.keys(oracle.deckSummaries).length){orcAlert('Sin lecturas');return}let txt='════════════════════════════════════════\nMar de Vidrio · LECTURAS POR MAZO\n════════════════════════════════════════\n\n';for(const [dn,sum] of Object.entries(oracle.deckSummaries)){if(oracleTextoError(sum))continue;txt+='['+dn+']\n'+sum+'\n\n'}if(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp)){txt+='─── LECTURA '+oracleLecturaPalabra().toUpperCase()+' ───\n\n'+oracle.globalInterp+'\n'}downloadText(txt,'lecturas-por-mazo-'+Date.now()+'.txt')}
async function generateGlobalInterpretation(signal){oracle.interpGenerating=true;document.getElementById('globalInterp').style.display='block';document.getElementById('globalBody').innerHTML='<em>Generando la lectura '+oracleLecturaPalabra()+'…</em>';
  try{const cardsText=oracle.cards.map((c,i)=>{const ext=expandCard(c);const x=cardExtras(c);return (i+1)+'. '+c.pos+': [Carta '+c.data[0]+'] "'+c.data[2]+'" ('+(c.deckName||'')+' · '+c.data[1]+(x.fil?'; filosofía: '+x.fil:'')+') — Revela: '+ext.rev+' · Pide: '+ext.dem}).join('\n');
    const decksList=[...new Set(oracle.cards.map(c=>c.deckName).filter(Boolean))].join(', ');
    const sys='Tarotista sabio y reflexivo. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se listan entre comillas: nunca los renumer, los cambies ni inventes cartas que no estén en la lista. Español.';
    const user='Mazos: '+decksList+'. Tirada: '+oracle.cards.length+' cartas.\n\nCartas:\n'+cardsText+'\n\nLectura '+oracleLecturaPalabra().toUpperCase()+' de 500-700 palabras. Tema central, cómo dialogan las cartas entre sí (nombra al menos cuatro por su nombre exacto), desafío, consejo y una conclusión que cierre la lectura. Desarrolla con profundidad, sin repetir frases ni los datos de cada carta, y sin muletillas: cada párrafo debe aportar una idea que no esté ya en las descripciones.';
    oracle.globalInterp=await oracleIAConReintento([{role:'system',content:sys},{role:'user',content:user}], signal);
    if(oracleTextoError(oracle.globalInterp))oracle.globalInterp='';
    invalidateVideoCache();persistOracle();document.getElementById('globalBody').innerHTML=oracle.globalInterp?md(oracle.globalInterp):'<em>Sin lectura</em>'
  }catch(e){if(e.name==='AbortError')throw e;oracle.globalInterp='';document.getElementById('globalBody').innerHTML='<em>No se pudo generar la lectura. Inténtalo otra vez.</em>'}finally{oracle.interpGenerating=false}}
function renderGlobalInterp(){document.getElementById('globalInterp').style.display='block';document.getElementById('globalBody').innerHTML=(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp))?md(oracle.globalInterp):'<em>Sin lectura</em>'}
async function regenerateGlobal(){oracle.globalInterp='';await generateGlobalInterpretation()}
async function narrateGlobal(){if(!oracle.globalInterp)await generateGlobalInterpretation();if(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp)){try{await playText(oracle.globalInterp)}catch(e){orcAlert('No se pudo reproducir el audio.')}}}
function downloadGlobalText(){if(!oracle.globalInterp||oracleTextoError(oracle.globalInterp)){orcAlert('Sin lectura');return}const txt='════════════════════════════════════════\nMar de Vidrio · LECTURA '+oracleLecturaPalabra().toUpperCase()+' · '+oracleEffectiveDeckName()+'\n════════════════════════════════════════\n\n'+oracle.globalInterp+'\n';downloadText(txt,'lectura-'+oracleLecturaPalabra()+'-'+Date.now()+'.txt')}
function sendGlobalToChat(){if(!oracle.globalInterp||oracleTextoError(oracle.globalInterp))return;const nombre='Oráculo · lectura '+oracleLecturaPalabra();const el=appendMsg('assistant',oracle.globalInterp,{modelName:nombre});history.push({role:'assistant',content:oracle.globalInterp,modelName:nombre});saveCurrentChat();toast('Lectura enviada al chat')}
async function oracleExportWav(){if(!oracle.active||!oracle.cards.length)return;oracle.currentAbort=new AbortController();const signal=oracle.currentAbort.signal;showProg('⬇ WAV completo');
  try{const voz=($('#estVoz')||{}).value||'es-ES-ElviraNeural';const buffers=[];
    const addPart=async(texto,label,pct,carta)=>{if(signal.aborted)throw new DOMException('Cancelado','AbortError');updateProg(label,pct,String(texto).slice(0,110));const buf=await vozBuffer(texto,voz,'+0%');if(carta)carta.audioBlob=audioBufferToWavBlob(buf);buffers.push(buf)};
    for(let i=0;i<oracle.cards.length;i++){await addPart(await cardSpeechText(oracle.cards[i]),'🔊 Carta '+(i+1)+'/'+oracle.cards.length,(i+1)/oracle.cards.length*55,oracle.cards[i])}
    if(!oracle.deckSummaries||!Object.keys(oracle.deckSummaries).length){updateProg('📚 Resúmenes…',60,'');try{await generateDeckSummaries(signal)}catch(e){if(e.name==='AbortError')throw e}}
    const resumenes=Object.entries(oracle.deckSummaries||{}).filter(([dn,sum])=>!oracleTextoError(sum));for(let k=0;k<resumenes.length;k++){const [dn,sum]=resumenes[k];await addPart('Lectura del mazo '+dn+'. '+sum,'📚 Mazo '+(k+1)+'/'+resumenes.length,60+((k+1)/Math.max(resumenes.length,1))*18)}
    if(!oracle.globalInterp){updateProg('🔮 Global…',82,'');try{await generateGlobalInterpretation(signal)}catch(e){if(e.name==='AbortError')throw e}}
    if(oracle.globalInterp&&!oracleTextoError(oracle.globalInterp))await addPart('Lectura '+oracleLecturaPalabra()+'. '+oracle.globalInterp,'🔮 '+(oracleEsMultioraculo()?'Colectiva':'Conjunta'),88);
    updateProg('📦 Uniendo…',95,'');const wav=await unirAudioWav(buffers);
    const nombre='oraculo-'+oracleEffectiveDeckName().replace(/[^\w]+/g,'-')+'-'+Date.now()+'.wav';
    const it=await galGuardar({kind:'audio',blob:wav,nombre,prov:'oráculo completo · '+oracle.cards.length+' cartas',t:Date.now()});
    oracleUltimos.wav={blob:wav,nombre};persistOracle();downloadBlob(wav,nombre);
    const el=appendMsg('assistant','**WAV completo del oráculo** ('+galTamano(wav)+')\nDescargado como '+nombre+'. Pulsa ▶ para escucharlo:',{modelName:'Oráculo'});
    const audio=document.createElement('audio');audio.controls=true;audio.style.cssText='width:100%;margin-top:6px';audio.preload='metadata';if(it&&it.url)audio.src=it.url;
    el.querySelector('.msg-content').appendChild(audio);scrollBottom();
    updateProg('✅ Listo',100,'');await mdvSleep(1200);hideProg();toast('WAV descargado · '+nombre)
  }catch(e){if(e.name==='AbortError'){updateProg('Cancelado',0,'');await mdvSleep(800);hideProg()}else{updateProg('❌ Error',0,e.message);await mdvSleep(2500);hideProg()}}finally{oracle.currentAbort=null}}
async function oracleExportVideo(){if(!oracle.active||!oracle.cards.length)return;oracle.currentAbort=new AbortController();const signal=oracle.currentAbort.signal;showProg('🎬 Generando video');
  try{
    const missing=oracle.cards.filter(c=>!c.imgBlob).length;
    if(missing>0){for(let i=0;i<oracle.cards.length;i++){if(signal.aborted)throw new DOMException('Cancelado','AbortError');const c=oracle.cards[i];if(!c.imgBlob){updateProg('🎨 Imagen '+(i+1)+'/'+oracle.cards.length,(i/oracle.cards.length)*25,c.data[2]);
      try{c.imgBlob=await oracleGenImage(cardToImgPrompt(c),signal);c.imgUrl=URL.createObjectURL(c.imgBlob);renderOracleCards()}
      catch(e){if(e.name==='AbortError')throw e;const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const cx=cv.getContext('2d');const g=cx.createLinearGradient(0,0,1280,720);g.addColorStop(0,'#1a1a3a');g.addColorStop(1,'#0a0a15');cx.fillStyle=g;cx.fillRect(0,0,1280,720);for(let k=0;k<100;k++){cx.fillStyle='rgba(255,255,255,'+(Math.random()*0.5)+')';cx.fillRect(Math.random()*1280,Math.random()*720,2,2)}c.imgBlob=await new Promise(r=>cv.toBlob(r,'image/png'));c.imgUrl=URL.createObjectURL(c.imgBlob)}}}
    }else{updateProg('🎨 Imágenes ya listas',20,'Reutilizando '+oracle.cards.length)}
    if(!oracle.globalInterp){updateProg('🔮 Global…',24,'');try{await generateGlobalInterpretation()}catch(e){}}
    if(!oracle.deckSummaries||!Object.keys(oracle.deckSummaries).length){updateProg('📚 Resúmenes…',25,'');try{await generateDeckSummaries()}catch(e){}}
    updateProg('🎬 Componiendo video…',26,window.VideoEncoder?'WebCodecs · MP4':'no disponible');
    const blob=await composeVideoOraculoMP4(oracle.cards,oracle.globalInterp,oracleEffectiveDeckName(),txt=>{const m=/(\d+)%/.exec(String(txt||''));updateProg(txt||'🎬 Componiendo video…',m?26+(+m[1])*0.72:30,'')},signal);
    const nombre='oraculo-'+oracleEffectiveDeckName().replace(/[^\w]+/g,'-')+'-'+Date.now()+'.mp4';
    const it=await galGuardar({kind:'video',blob,nombre,prov:'oráculo · '+oracle.cards.length+' cartas',t:Date.now()});
    oracleUltimos.video={blob,nombre};
    try{ downloadBlob(blob, nombre); }catch(_){}
    updateProg('✅ Listo',100,'MP4 descargado · escenas con imágenes');
    const url=URL.createObjectURL(blob);
    const pv=document.getElementById('progPreview');
    if(pv){pv.classList.add('on');pv.innerHTML='<video controls src="'+url+'" style="width:100%;max-height:280px;border-radius:8px"></video><p style="margin-top:8px;font-size:11px;color:var(--muted)">MP4 con escenas de imágenes · descargado como '+nombre+'</p><button class="mini-btn primary" style="margin-top:6px" onclick="downloadBlob(oracleUltimos.video.blob, oracleUltimos.video.nombre)">⬇ Descargar MP4 otra vez</button>'}
    const elV=appendMsg('assistant','**Vídeo del oráculo** listo y descargado.\nCada lectura va repartida en escenas con las imágenes de las cartas. Sin texto en pantalla.',{modelName:'Oráculo'});
    const v2=document.createElement('video');v2.controls=true;v2.src=url;v2.style.cssText='width:100%;max-width:560px;border-radius:8px;margin-top:6px';
    elV.querySelector('.msg-content').appendChild(v2);
    await mdvSleep(2000);hideProg();
    toast('MP4 descargado · '+nombre)
  }catch(e){if(e.name==='AbortError'){updateProg('Cancelado',0,'');await mdvSleep(800);hideProg()}else{updateProg('❌ Error',0,e.message);await mdvSleep(2500);hideProg()}}finally{oracle.currentAbort=null}}
let mdvTiradaFlow = null;
/* Lo que contesta la casa se guarda en el chat: no desaparece al recargar ni al exportar, y el modelo lo lee. */
function mdvDiceLocal(texto, opts){
  const el = appendMsg('assistant', texto, opts);
  if(typeof mdvHistoryAdd === 'function') mdvHistoryAdd({role:'assistant', content:texto, modelName:opts && opts.modelName});
  return el;
}
function mdvNorm(s){ return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
const MDV_DECK_ALIASES = {
  heptacorde:['heptacorde','hepta','heptacoro','heptakorde','heptacord','eptacorde','hepa'],
  rider:['rider','white rider','rider white','riderwaite','rider waite','waite','raider'],
  marsella:['marsella','marselle','marselha'],
  gitano:['gitano','gitanos','gitana'],
  iching:['iching','i ching','ichin','cihin','chihin','chahin','ching']
};
function mdvDeckAlias(){
  return Object.entries(DECKS).map(([id, deck]) => {
    const plain = mdvNorm(deck.name).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
    return {id, keys:[id, plain, ...(MDV_DECK_ALIASES[id] || [])].filter(Boolean)};
  });
}
function mdvDecksEn(texto){
  const low = ' ' + String(texto || '').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').toLowerCase() + ' ';
  const out = [];
  for(const a of mdvDeckAlias()) for(const k of a.keys){
    if(new RegExp('\\s' + k.replace(/\s+/g, '\\s+') + '\\s').test(low)){ out.push(a.id); break; }
  }
  return [...new Set(out)];
}
function mdvNum(v){
  const n = parseInt(v, 10);
  if(n) return n;
  const w = {un:1, una:1, dos:2, tres:3, cuatro:4, cinco:5, seis:6, siete:7, ocho:8};
  return w[String(v || '').toLowerCase()] || 0;
}
function mdvNumeroTirada(low){
  if(/herradura/.test(low)) return 7;
  if(/diagnostico/.test(low)) return 5;
  if(/pasado\s+presente\s+futuro/.test(low)) return 3;
  if(/\b(respuesta|una carta|1 carta)\b/.test(low)) return 1;
  const m = /(\d+)\s*cartas?\b/.exec(low);
  if(m) return parseInt(m[1], 10) || 0;
  const w = /\b(una|dos|tres|cuatro|cinco|seis|siete|ocho)\s+cartas?\b/.exec(low);
  return w ? mdvNum(w[1]) : 0;
}
function mdvCountsPorMazo(low, only){
  const map = {}; let each = 0;
  for(const a of mdvDeckAlias()){
    if(only && !only.includes(a.id)) continue;
    for(const key of a.keys){
      const k = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      const re1 = new RegExp('(\\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho)\\s+(?:cartas?\\s+)?(?:de|del|de la)?\\s*' + k + '\\b');
      const re2 = new RegExp('\\b' + k + '\\s*(?:x|por|:)?\\s*(\\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho)\\b');
      const m = re1.exec(low) || re2.exec(low);
      if(m){ map[a.id] = mdvNum(m[1]); break; }
    }
  }
  const mE = /(\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho)\s+(?:cartas?\s+)?(?:de\s+)?cada(?:\s+uno|\s+mazo)?\b/.exec(low);
  if(mE) each = mdvNum(mE[1]);
  return {map, each};
}
const MDV_PALABRAS_NEUTRAS = new Set(('cartas carta de del la el los las mazo mazos oraculo oraculos tirada tiradas cada uno una y con para en por que me un al se mi tu su multi multioraculo varios colectiva colectivo normal individual pasado presente futuro diagnostico herradura respuesta global lectura lecturas imagenes imagen video wav mp4 quiero haz hazme crea dame saca tira lanza prepara monta arma pide pido solicito necesito aleatorio azar todas todos').split(/\s+/));
function mdvMazosDudosos(low){
  const claves = [];
  for(const a of mdvDeckAlias()) for(const k of a.keys) claves.push(k);
  const out = [];
  const re = /(\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho)\s+(?:cartas?\s+)?(?:de|del|de la)?\s*([a-z]{4,})/g;
  let m;
  while((m = re.exec(low))){
    const w = m[2];
    if(MDV_PALABRAS_NEUTRAS.has(w)) continue;
    if(claves.some(k => k === w || k.split(/\s+/)[0] === w || (k.length >= 4 && w.startsWith(k)))) continue;
    if(!out.some(d => d.w === w)) out.push({w, n: mdvNum(m[1]) || 0});
  }
  return out;
}
function mdvTiradaGatillo(raw){
  const s = String(raw || ''), low = mdvNorm(s);
  if(/^\s*¿/.test(s)) return false;
  if(/^\s*(\d+\s*)?(de\s+)?(heptacorde|hepta|hepa|multi|milti|multioraculo)\s*$/.test(low)) return true;
  if(/(que (significa|son|es)|como funciona|explica(me)?|para que sirve)/.test(low)) return false;
  if(/(tirada|tirar|multioraculo)/.test(low)) return true;
  return /(oraculo)/.test(low) && /(crea|haz|genera|tira|lanza|dame|saca|quiero|necesito|prepara|monta|arma|pide|pido|solicito)/.test(low);
}
function mdvParseTirada(raw, base){
  const low = mdvNorm(raw).replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').replace(/\bmilti\b/g, 'multi').trim();
  const f = Object.assign({mode:'', deckId:'', type:0, counts:{}, _touched:false}, base || {});
  f._touched = false;
  if(/^(cancela|cancelar|nada|olvidalo|dejalo|no gracias)\b/.test(low)) return {cancel:true, flow:f};
  const named = mdvDecksEn(low);
  if(/\b(multi|multioraculo|varios mazos|varios oraculos|colectiv)/.test(low)){ f.mode = 'multi'; f._touched = true; }
  else if(/\bde cada\b/.test(low)){ f.mode = 'multi'; f._touched = true; }
  else if(/\b(normal|un mazo|un solo mazo|individual|solo un mazo)\b/.test(low)){ f.mode = 'single'; f._touched = true; }
  if(!f.mode && named.length === 1){ f.mode = 'single'; f._touched = true; }
  if(!f.mode && named.length > 1){ f.mode = 'multi'; f._touched = true; }
  if(named.length){ f._touched = true; if(f.mode === 'single') f.deckId = named[0]; }
  const c = mdvCountsPorMazo(low, named.length ? named : null);
  if(Object.keys(c.map).length){ Object.assign(f.counts, c.map); f._touched = true; }
  const previos = (base && base.dudosos) || [];
  if(previos.length && named.length === 1){
    for(const d of previos) if(d.n && !f.counts[named[0]]) f.counts[named[0]] = d.n;
    f.dudosos = [];
  }else if(named.length || Object.keys(c.map).length){
    const dud = mdvMazosDudosos(low);
    if(dud.length) f.dudosos = dud;
  }
  if(c.each){
    const targets = named.length ? named : (f.mode === 'multi' ? Object.keys(DECKS) : []);
    for(const id of targets) f.counts[id] = c.each;
    if(targets.length) f._touched = true;
  }
  const n = mdvNumeroTirada(low);
  if(f.mode === 'single' && n){ f.type = n; f._touched = true; }
  if(f.mode === 'single' && !f.type && /^\d{1,3}$/.test(low)){ f.type = parseInt(low, 10) || 0; f._touched = true; }
  const suelto = /^(\d+)\s*(?:de\s+)?[a-z]*$/.exec(low);
  if(suelto && named.length === 1 && f.mode === 'single' && !f.type){ f.type = parseInt(suelto[1], 10) || 0; f._touched = true; }
  if(!f.mode && /^\d{1,3}$/.test(low)){ f.mode = 'single'; f.type = parseInt(low, 10) || 0; f._touched = true; }
  if(!f.mode && n && !/multi|varios|colectiv|de cada/.test(low)){ f.mode = 'single'; f._touched = true; if(!f.type) f.type = n; }
  if(!f.mode && n && Object.keys(f.counts).length > 1){ f.mode = 'multi'; f._touched = true; }
  return {flow:f};
}
function mdvTiradaFalta(f){
  if(!f.mode) return 'mode';
  if(f.dudosos && f.dudosos.length) return 'desconocido';
  if(f.mode === 'single'){
    if(!f.deckId) return 'deck';
    if(!f.type) return 'type';
    return '';
  }
  return Object.keys(f.counts || {}).length ? '' : 'counts';
}
function mdvTiradaMensaje(stage, f){
  const mazos = '**Mazos:** 🔮 Heptacorde · 🃏 White Rider · 🎴 Marsella · 🎲 Gitano · ☯️ I Ching.';
  if(stage === 'desconocido'){
    const d = (f && f.dudosos) || [];
    const lista = d.map(x => '«' + x.w + '»' + (x.n ? ' (' + x.n + ' cartas)' : '')).join(' · ');
    return '**No reconozco este mazo**\n' + lista + '\n' + mazos + '\n\nDime a qué mazo corresponde y lo añado a la tirada.';
  }
  if(stage === 'mode') return '**Oráculo · tirada**\n¿Qué quieres?\n• **Un mazo** — 1 Respuesta · 3 Pasado/Presente/Futuro · 5 Diagnóstico · 7 Herradura, o N cartas.\n• **Multioráculo** — varios mazos y cuántas cartas de cada uno.\n' + mazos + '\n\nRespóndeme, por ejemplo: «un mazo, Marsella, 3 cartas» o «multioráculo: 2 heptacorde, 1 rider, 1 gitano».';
  if(stage === 'deck') return '**¿Qué mazo?**\n' + mazos;
  if(stage === 'type') return '**¿Qué tirada?**\n1 Respuesta · 3 Pasado/Presente/Futuro · 5 Diagnóstico · 7 Herradura · o dime N cartas.';
  return '**¿Cuántas cartas de cada mazo?**\nPor ejemplo: «2 heptacorde, 1 rider, 1 gitano».';
}
function mdvResumenFlow(f){
  if(f.mode === 'single'){
    const deck = DECKS[f.deckId] || {};
    const tipo = TIRADAS[f.type];
    return String(deck.name || f.deckId) + ' · ' + (tipo ? tipo.name : f.type + ' cartas');
  }
  return Object.entries(f.counts || {}).map(([id, n]) => String((DECKS[id] || {}).name || id) + ' ×' + n).join(' · ');
}
async function mdvEnriquecerTodas(cards, signal, onProg){
  if(!getActive()) return {ok:false, reason:'sin-modelo', hechas:0};
  let hechas = 0;
  const mapa = cards.map((k, j) => (j + 1) + '. ' + k.pos + ' — ' + (k.deckName ? k.deckName + ' · ' : '') + k.data[2]).join('\n');
  for(let i = 0; i < cards.length; i++){
    if(signal && signal.aborted) throw new DOMException('Cancelado', 'AbortError');
    const c = cards[i];
    if(c.enhancedInterp){ hechas++; continue; }
    if(onProg) onProg('✨ Lectura profunda ' + (i + 1) + '/' + cards.length + ': ' + c.data[2]);
    try{
      const ext = expandCard(c); const x = cardExtras(c);
      const sys = 'Tarotista sabio y profundo. Usa SIEMPRE los nombres EXACTOS de las cartas tal como se te dan: nunca los cambies ni inventes cartas. Español. Sin relleno, sin frases comodín.';
      const user = 'Mazo: ' + (c.deckName || '') + '. Posición en la tirada: ' + c.pos + '.\nCarta: "' + c.data[2] + '" (carta ' + c.data[0] + ', ' + c.data[1] + ')\nRevela: ' + ext.rev + '\nPide: ' + ext.dem + '\nFrase: "' + c.data[5] + '"' + (x.fil ? '\nFilosofía: ' + x.fil : '') +
        '\n\nTirada completa:\n' + mapa +
        '\n\nEscribe la interpretación PROFUNDA de esta carta: qué significa AQUÍ Y AHORA, cómo dialoga con al menos dos cartas concretas de la lista (nómbralas) y qué paso concreto pide. 180-240 palabras, en español, sin listas. No repitas el texto de arriba ni uses muletillas como «esta carta revela», «invita a» o «te pide»; cada frase debe aportar algo nuevo.';
      const txt = await oracleIAConReintento([{role:'system', content:sys}, {role:'user', content:user}], signal);
      if(txt && !oracleTextoError(txt)){ c.enhancedInterp = txt.trim(); hechas++; }
    }catch(e){ if(e && e.name === 'AbortError') throw e; }
    persistOracle(); renderOracleCards();
  }
  return {ok:hechas > 0, reason:hechas ? '' : 'sin-respuesta', hechas};
}
async function mdvImagenRespaldo(c){
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, '#14102a'); g.addColorStop(1, '#0a0c11');
  x.fillStyle = g; x.fillRect(0, 0, 1280, 720);
  for(let k = 0; k < 170; k++){ x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.35) + ')'; x.beginPath(); x.arc(Math.random() * 1280, Math.random() * 720, Math.random() * 1.6, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(226,185,59,0.55)'; x.lineWidth = 3; x.strokeRect(42, 42, 1196, 636);
  x.textAlign = 'center';
  x.fillStyle = '#a78bfa'; x.font = '600 20px system-ui,sans-serif'; x.fillText(String(c.deckName || 'Mar de Vidrio').toUpperCase(), 640, 165);
  x.fillStyle = '#ffffff'; x.font = '700 54px system-ui,sans-serif'; wrapText(x, c.data[2], 640, 300, 1000, 64, 2);
  x.fillStyle = '#e2b93b'; x.font = 'italic 500 26px system-ui,sans-serif'; wrapText(x, '«' + c.data[5] + '»', 640, 480, 900, 34, 3);
  x.fillStyle = '#7a8496'; x.font = '400 18px system-ui,sans-serif'; x.fillText('Mar de Vidrio · imagen de respaldo', 640, 660);
  return await new Promise(r => cv.toBlob(r, 'image/png'));
}
async function mdvImagenesTodas(cards, signal, onProg){
  for(let i = 0; i < cards.length; i++){
    if(signal && signal.aborted) throw new DOMException('Cancelado', 'AbortError');
    const c = cards[i];
    if(c.imgBlob && !c._imgFallback) continue;
    if(onProg) onProg('🎨 Imagen ' + (i + 1) + '/' + cards.length + ': ' + c.data[2], i / Math.max(1, cards.length));
    try{ c.imgBlob = await oracleGenImage(cardToImgPrompt(c), signal); c._imgFallback = false; }
    catch(e){ if(e && e.name === 'AbortError') throw e; c.imgBlob = await mdvImagenRespaldo(c); c._imgFallback = true; }
    c.imgUrl = URL.createObjectURL(c.imgBlob);
    try{ await galGuardar({kind:'image', blob:c.imgBlob, nombre:'carta-' + mdvSlug(c.data[2]) + '.png', prov:'imagen · ' + (c.deckName || ''), t:Date.now()}); }catch(_){}
    renderOracleCards();
  }
  const pend = cards.filter(c => c._imgFallback);
  for(let k = 0; k < pend.length; k++){
    if(signal && signal.aborted) throw new DOMException('Cancelado', 'AbortError');
    const c = pend[k];
    if(onProg) onProg('🎨 Fotograma ' + (k + 1) + '/' + pend.length + ' que faltaba: ' + c.data[2], 1);
    try{
      c.imgBlob = await oracleGenImage(cardToImgPrompt(c), signal);
      c._imgFallback = false;
      c.imgUrl = URL.createObjectURL(c.imgBlob);
      try{ await galGuardar({kind:'image', blob:c.imgBlob, nombre:'carta-' + mdvSlug(c.data[2]) + '.png', prov:'imagen · ' + (c.deckName || ''), t:Date.now()}); }catch(_){}
      renderOracleCards();
    }catch(e){ if(e && e.name === 'AbortError') throw e; }
  }
}
async function mdvPlanAudioOraculo(cards, voz, signal, onProg){
  /* Sin ningún motor de voz el vídeo sale igual, con silencio mientras se lee la carta. */
  let mudo = '';
  const voz_ = async (texto, v, rate, etiqueta, sg, prog) => {
    if(!mudo){
      try{ return await vozBufferFiable(texto, v, rate, etiqueta, sg, prog); }
      catch(e){ if(e && e.name === 'AbortError') throw e; mudo = e.message; }
    }
    plan.sinVoz = mudo;
    const seg = Math.min(14, Math.max(5, String(texto || '').length / 20));
    return new OfflineAudioContext(1, Math.ceil(24000 * seg), 24000).startRendering();
  };
  const plan = {cards:[], sums:[], global:null, fullBuf:null, fullWav:null};
  const resumenes = Object.entries(oracle.deckSummaries || {}).filter(([dn, sum]) => !oracleTextoError(sum));
  const total = cards.length + cards.filter(c => c.enhancedInterp).length + resumenes.length + (oracle.globalInterp && !oracleTextoError(oracle.globalInterp) ? 1 : 0);
  let n = 0;
  for(let i = 0; i < cards.length; i++){
    const c = cards[i];
    n++;
    const baseBuf = await voz_(textoParaVoz(cardToText(c)), voz, '+0%', 'Carta ' + (i + 1) + ' · ' + c.data[2], signal,
      t => onProg && onProg('🔊 ' + t, (n - 1) / Math.max(1, total)));
    let enhBuf = null;
    if(c.enhancedInterp){
      n++;
      enhBuf = await voz_(textoParaVoz(c.enhancedInterp), voz, '+0%', 'Interpretación · ' + c.data[2], signal,
        t => onProg && onProg('✨ ' + t, (n - 1) / Math.max(1, total)));
    }
    const cardBuf = enhBuf ? await unirAudioBuffers([baseBuf, enhBuf], 0.4) : baseBuf;
    c.audioBlob = audioBufferToWavBlob(cardBuf);
    plan.cards.push({baseBuf, enhBuf, wav:c.audioBlob});
    try{ await galGuardar({kind:'audio', blob:c.audioBlob, nombre:'carta-' + mdvSlug(c.data[2]) + '.wav', prov:'carta · ' + (c.deckName || ''), t:Date.now()}); }catch(_){}
  }
  for(const [dn, sum] of resumenes){
    n++;
    const buf = await voz_(textoParaVoz('Lectura del mazo ' + dn.replace(/[^\w ]+/g, ' ') + '. ' + sum), voz, '+0%', 'Mazo ' + dn, signal,
      t => onProg && onProg('📚 ' + t, (n - 1) / Math.max(1, total)));
    const wav = audioBufferToWavBlob(buf);
    plan.sums.push({dn, buf, wav});
    try{ await galGuardar({kind:'audio', blob:wav, nombre:'lectura-mazo-' + mdvSlug(dn) + '.wav', prov:'lectura de mazo · ' + dn, t:Date.now()}); }catch(_){}
  }
  if(oracle.globalInterp && !oracleTextoError(oracle.globalInterp)){
    n++;
    const buf = await voz_(textoParaVoz('Lectura ' + oracleLecturaPalabra() + '. ' + oracle.globalInterp), voz, '+0%', 'Lectura ' + oracleLecturaPalabra(), signal,
      t => onProg && onProg('🔮 ' + t, (n - 1) / Math.max(1, total)));
    const wav = audioBufferToWavBlob(buf);
    plan.global = {buf, wav};
    try{ await galGuardar({kind:'audio', blob:wav, nombre:'lectura-' + mdvSlug(oracleLecturaPalabra()) + '.wav', prov:'lectura global', t:Date.now()}); }catch(_){}
  }
  const all = [];
  plan.cards.forEach(pc => { all.push(pc.baseBuf); if(pc.enhBuf) all.push(pc.enhBuf); });
  plan.sums.forEach(s => all.push(s.buf));
  if(plan.global) all.push(plan.global.buf);
  if(onProg) onProg('📦 Uniendo todos los WAV…', 1);
  plan.fullBuf = await unirAudioBuffers(all, 0.35);
  plan.fullWav = audioBufferToWavBlob(plan.fullBuf);
  return plan;
}
async function mdvEscribirOraculoPC(plan, videoBlob, videoName, texto){
  if(!wsHandle || wsMode === 'read') return {ok:false, dir:'', n:0, reason:'sin-carpeta'};
  let perm = null;
  try{ perm = await wsHandle.requestPermission({mode:'readwrite'}); }catch(_){}
  if(perm !== 'granted') return {ok:false, dir:'', n:0, reason:'sin-permiso'};
  const dir = 'oraculos/' + mdvSlug(oracleEffectiveDeckName()) + '_' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '/';
  let n = 0;
  try{
    for(let i = 0; i < oracle.cards.length; i++){
      const c = oracle.cards[i];
      const base = 'carta-' + String(i + 1).padStart(2, '0') + '-' + mdvSlug(c.data[2]);
      if(c.imgBlob){ await wsRawWrite(dir + base + '.png', c.imgBlob); n++; }
      if(plan.cards[i] && plan.cards[i].wav){ await wsRawWrite(dir + base + '.wav', plan.cards[i].wav); n++; }
    }
    for(const s of plan.sums){ await wsRawWrite(dir + 'lectura-mazo-' + mdvSlug(s.dn) + '.wav', s.wav); n++; }
    if(plan.global){ await wsRawWrite(dir + 'lectura-' + mdvSlug(oracleLecturaPalabra()) + '.wav', plan.global.wav); n++; }
    if(plan.fullWav){ await wsRawWrite(dir + 'oraculo-completo.wav', plan.fullWav); n++; }
    if(texto){ await wsRawWrite(dir + 'oraculo.txt', texto); n++; }
    if(videoBlob){ await wsRawWrite(dir + (videoName || 'oraculo.mp4'), videoBlob); n++; }
    return {ok:true, dir, n};
  }catch(e){ return {ok:false, dir, n, error:e}; }
}
function mdvBajarUltimo(tipo){
  if(tipo === 'wav' && oracleUltimos.wav) downloadBlob(oracleUltimos.wav.blob, oracleUltimos.wav.nombre);
  if(tipo === 'video' && oracleUltimos.video) downloadBlob(oracleUltimos.video.blob, oracleUltimos.video.nombre);
}
function mdvBajarWavCompleto(){ mdvBajarUltimo('wav'); }
function mdvBajarVideo(){ mdvBajarUltimo('video'); }
async function mdvTiradaCompleta(p, resumen){
  const ctl = new AbortController();
  oracle.currentAbort = ctl;
  const signal = ctl.signal;
  let permP = null;
  if(wsHandle && wsMode !== 'read'){ try{ permP = Promise.resolve(wsHandle.requestPermission({mode:'readwrite'})).catch(() => null); }catch(_){} }
  showProg('🌐 Tirada completa');
  try{
    updateProg('🃏 Sacando cartas…', 2, resumen);
    if(p.kind === 'multi'){
      const {cards} = oracleBuildMulti(p.decks);
      if(!cards.length) throw new Error('Sin cartas');
      oracle.cards = cards; oracle.currentDraw = 0; oracle.active = true;
      oracle.globalInterp = ''; oracle.deckSummaries = {};
      persistOracle(); renderOraculo();
    }else{
      const deck = DECKS[p.deckId];
      if(!deck) throw new Error('Mazo no disponible');
      const n = Math.max(1, Math.min(parseInt(p.type, 10) || 3, deck.cards.length));
      const tipo = TIRADAS[n] || {positions: Array.from({length:n}, (_, i) => 'Carta ' + (i + 1))};
      oracle.cards = shuffleOrc(deck.cards).slice(0, n).map((data, i) => ({
        pos: (tipo.positions && tipo.positions[i]) || ('Carta ' + (i + 1)),
        deckId: p.deckId, deckName: deck.name, data: oracleTxtData(data, p.deckId), imgBlob:null, imgUrl:null, audioBlob:null, enhancedInterp:'', _busy:false
      }));
      oracle.deck = p.deckId; oracle.type = n; oracle.currentDraw = n; oracle.active = true;
      oracle.globalInterp = ''; oracle.deckSummaries = {};
      persistOracle(); renderOraculo();
    }
    const total = oracle.cards.length;
    mdvDiceLocal( oracle.cards.map(c => '### ' + c.pos + ' · ' + c.data[2] + '\n' + cardToText(c)).join('\n\n'), {modelName:'Oráculo · cartas'});
    mdvDiceLocal( '**Tirada creada** · ' + resumen + ' · ' + total + ' cartas.\nPreparo la lectura profunda de cada carta, las lecturas de mazo, la lectura global, todas las imágenes, todos los WAV y el MP4.', {modelName:'Oráculo'});
    let imgTxt = '', imgProg = 0;
    // Las imágenes no dependen de la interpretación: se descargan a la vez que las lecturas.
    const imgJob = mdvImagenesTodas(oracle.cards, signal, (t, f) => { imgTxt = t; imgProg = f || 0; }).then(() => null, e => e);
    updateProg('🧠 Lecturas profundas…', 5, getActive() ? '' : 'Sin modelo activo');
    const enr = await mdvEnriquecerTodas(oracle.cards, signal, t => {
      const m = /(\d+)\/(\d+)/.exec(t);
      updateProg(t, m ? 5 + (+m[1] / +m[2]) * 11 : 8, '');
    });
    if(enr.reason === 'sin-modelo') mdvDiceLocal( 'No hay modelo activo: no puedo escribir la lectura profunda. Imágenes y voz usarán el texto base. Activa un modelo en Motores y repite la tirada si la quieres completa.', {modelName:'Oráculo'});
    else if(!enr.ok) mdvDiceLocal( 'El modelo no respondió a las lecturas profundas. El vídeo llevará el texto base; puedes reintentar la tirada.', {modelName:'Oráculo'});
    updateProg('📚 Lectura por mazo…', 18, '');
    if(getActive()){ try{ await generateDeckSummaries(signal); }catch(e){ if(e && e.name === 'AbortError') throw e; } }
    updateProg('🔮 Lectura global…', 23, '');
    if(getActive()){ try{ await generateGlobalInterpretation(signal); }catch(e){ if(e && e.name === 'AbortError') throw e; } }
    const leidas = Object.keys(oracle.deckSummaries || {}).length;
    const globalOk = !!(oracle.globalInterp && !oracleTextoError(oracle.globalInterp));
    updateProg('🎨 Imágenes…', 26, '');
    const imgTick = setInterval(() => { if(imgTxt) updateProg('🎨 ' + imgTxt, 26 + imgProg * 16, ''); }, 1000);
    const imgErr = await imgJob;
    clearInterval(imgTick);
    if(imgErr) throw imgErr;
    updateProg('🔊 Voz de todas las cartas…', 43, '');
    let plan;
    try{ plan = await mdvPlanAudioOraculo(oracle.cards, mdvVozActual(), signal, (t, f) => updateProg(t, 43 + (f || 0) * 28, '')); }
    catch(e){
      if(e && e.name === 'AbortError') throw e;
      const soloTexto = oracleCardsTextoCompleto();
      oracleUltimos.texto = soloTexto;
      try{ await galGuardar({kind:'text', blob:new Blob([soloTexto], {type:'text/plain'}), nombre:'oraculo-' + mdvSlug(oracleEffectiveDeckName()) + '.txt', prov:'texto del oráculo', t:Date.now()}); }catch(_){}
      mdvDiceLocal( '**Tirada sin voz** · ' + resumen + '\nNingún motor de voz respondió, así que no hay WAV ni MP4. Las cartas, imágenes y texto están en el Oráculo y en la galería.\n\n' + e.message, {modelName:'Oráculo'});
      renderOraculo(); saveCurrentChat(); hideProg();
      return;
    }
    const fullName = 'oraculo-' + mdvSlug(oracleEffectiveDeckName()) + '-completo-' + Date.now() + '.wav';
    const itW = await galGuardar({kind:'audio', blob:plan.fullWav, nombre:fullName, prov:'oráculo completo · ' + total + ' cartas', t:Date.now()});
    oracleUltimos.wav = {blob:plan.fullWav, nombre:fullName};
    updateProg('🎬 Componiendo MP4…', 74, '');
    const blob = await composeVideoOraculoMP4(oracle.cards, oracle.globalInterp, oracleEffectiveDeckName(), txt => {
      const m = /(\d+)%/.exec(String(txt || ''));
      updateProg(txt || '🎬 Componiendo MP4…', m ? 74 + (+m[1]) * 0.2 : 78, '');
    }, signal, plan);
    const vName = 'oraculo-' + mdvSlug(oracleEffectiveDeckName()) + '-' + Date.now() + '.mp4';
    const itV = await galGuardar({kind:'video', blob, nombre:vName, prov:'oráculo · ' + total + ' cartas', t:Date.now()});
    oracleUltimos.video = {blob, nombre:vName};
    const texto = oracleCardsTextoCompleto();
    oracleUltimos.texto = texto;
    try{ await galGuardar({kind:'text', blob:new Blob([texto], {type:'text/plain'}), nombre:'oraculo-' + mdvSlug(oracleEffectiveDeckName()) + '.txt', prov:'texto del oráculo', t:Date.now()}); }catch(_){}
    let perm = null;
    try{ perm = await permP; }catch(_){}
    const pc = await mdvEscribirOraculoPC(plan, blob, vName, texto);
    try{ downloadBlob(plan.fullWav, fullName); }catch(_){}
    try{ downloadBlob(blob, vName); }catch(_){}
    updateProg('✅ Listo', 100, pc.ok ? pc.n + ' archivos en la carpeta' : 'guardado en la galería');
    const el = mdvDiceLocal(
      '**Tirada completa** · ' + resumen + (plan.sinVoz ? '\n⚠️ Sin voz (vídeo y WAV en silencio): ' + plan.sinVoz : '') + '\n' + total + ' cartas · ' + enr.hechas + ' lecturas profundas · ' + leidas + ' lecturas de mazo · lectura global ' + (globalOk ? 'incluida' : 'no disponible') + '.\n' +
      (pc.ok ? 'Todo guardado en `' + pc.dir + '` (' + pc.n + ' archivos: imágenes, WAV por carta, WAV por mazo, WAV global, texto y MP4) y en la galería.\n' : (pc.reason === 'sin-carpeta' ? 'No hay carpeta elegida: todo queda en la galería. Elige carpeta en Archivos del PC para tenerlo también en disco.\n' : 'No se pudo escribir en la carpeta (' + pc.reason + '): todo queda en la galería.\n')) +
      'WAV completo y MP4 descargados.', {modelName:'Oráculo'});
    const body = el && el.querySelector ? el.querySelector('.msg-content') : null;
    if(body){
      if(itW && itW.url){ const a = document.createElement('audio'); a.controls = true; a.preload = 'metadata'; a.src = itW.url; a.style.cssText = 'width:100%;margin-top:8px'; body.appendChild(a); }
      if(itV && itV.url){ const v = document.createElement('video'); v.controls = true; v.preload = 'metadata'; v.src = itV.url; v.style.cssText = 'width:100%;max-width:560px;border-radius:8px;margin-top:8px'; body.appendChild(v); }
      const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';
      [['⬇ WAV completo', mdvBajarWavCompleto], ['⬇ MP4 otra vez', mdvBajarVideo]].forEach(([txt, fn]) => {
        const b = document.createElement('button'); b.className = 'mini-btn'; b.textContent = txt; b.onclick = fn; bar.appendChild(b);
      });
      body.appendChild(bar);
    }
    scrollBottom();
    await mdvSleep(1200); hideProg();
    toast('Tirada completa · ' + total + ' cartas');
  }catch(e){
    if(e && e.name === 'AbortError'){
      mdvDiceLocal( 'Tirada cancelada. Lo que ya se generó queda en la galería.', {modelName:'Oráculo'});
      updateProg('Cancelado', 0, ''); await mdvSleep(800); hideProg();
    }else{
      console.error('mdvTiradaCompleta', e);
      mdvDiceLocal( 'La tirada no se pudo completar: ' + ((e && e.message) || e) + '. Lo que ya se generó sigue en la galería.', {modelName:'Oráculo'});
      updateProg('❌ Error', 0, (e && e.message) || ''); await mdvSleep(2200); hideProg();
    }
  }finally{ oracle.currentAbort = null; persistOracle(); saveCurrentChat(); }
}
async function mdvChatTirada(raw){
  let parsed = null;
  if(mdvTiradaFlow){
    parsed = mdvParseTirada(raw, mdvTiradaFlow);
    if(parsed.cancel){
      mdvTiradaFlow = null;
      mdvDiceLocal( 'Tirada cancelada.', {modelName:'Oráculo'});
      saveCurrentChat(); return true;
    }
    /* Si lo escrito no contesta a la pregunta, se suelta la tirada y responde el modelo. */
    if(!parsed.flow._touched){ mdvTiradaFlow = null; return false; }
  }else{
    if(!mdvTiradaGatillo(raw)) return false;
    parsed = mdvParseTirada(raw, null);
  }
  const f = parsed.flow;
  if(f.mode === 'multi'){
    const total = Object.values(f.counts || {}).reduce((a, b) => a + (+b || 0), 0);
    if(total > 100){
      mdvTiradaFlow = null;
      mdvDiceLocal( 'La tirada no puede pasar de 100 cartas. Pide menos cartas por mazo.', {modelName:'Oráculo'});
      saveCurrentChat(); return true;
    }
  }
  const falta = mdvTiradaFalta(f);
  if(falta){
    mdvTiradaFlow = f;
    mdvDiceLocal( mdvTiradaMensaje(falta, f), {modelName:'Oráculo'});
    saveCurrentChat(); return true;
  }
  mdvTiradaFlow = null;
  const p = f.mode === 'single'
    ? {kind:'single', deckId:f.deckId, type:f.type, extended:true}
    : {kind:'multi', decks:Object.entries(f.counts).map(([deckId, count]) => ({deckId, count:+count})), extended:true};
  const resumen = mdvResumenFlow(f);
  if(wsMode === 'read'){
    mdvDiceLocal( 'El escudo está en «Solo leer». Cámbialo a «Bajo confirmación» o «Control total» y repite la petición para que cree la tirada completa.', {modelName:'Oráculo'});
    saveCurrentChat(); return true;
  }
  if(wsMode === 'ask' && !confirm('El escudo está en «Bajo confirmación».\n\n¿Creo la tirada completa (lecturas, imágenes, WAV y MP4) y la guardo en la carpeta elegida?\n\n' + resumen)){
    mdvDiceLocal( 'Tirada cancelada. El escudo sigue en «Bajo confirmación».', {modelName:'Oráculo'});
    saveCurrentChat(); return true;
  }
  await mdvTiradaCompleta(p, resumen);
  return true;
}
function renderOraculo(){renderDeckBar();renderTypes();
  if(oracle.active){showOracleDraw()}else{
    ['multiPanel','oracleCards','globalInterp','deckSummaries'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});
    ['btnListen','btnSave','btnWav','btnVideo','btnGlobal','btnEnrich'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});
    document.getElementById('oracleTypes').style.display='grid';document.getElementById('deckBar').style.display='flex';const di=document.getElementById('deckInfo');if(di)di.style.display='';
    document.getElementById('oracleStat').textContent='elige mazo y tirada'}}
function oracleVerMazo(){const deck=DECKS[oracle.deck];
  const host=document.getElementById('oracleCards');host.style.display='grid';
  host.innerHTML=deck.cards.map((c,i)=>{const data2=oracleTxtData(c,oracle.deck);const fake={pos:'Carta '+(i+1),deckId:oracle.deck,deckName:deck.name,data:data2};
    const ext=expandCard(fake);const x=cardExtras(fake);
    return '<div class="hcard"><div class="pos">Carta '+(i+1)+'</div><div class="deck">'+esc(deck.name)+' · '+esc(c[1])+' · Carta '+c[0]+'</div><h3>'+esc(c[2])+'</h3><div class="sec2"><div class="sl">Qué es / Qué revela</div><div class="st">'+esc(ext.rev)+'</div></div><div class="sec2"><div class="sl">Qué te pide</div><div class="st">'+esc(ext.dem)+'</div></div><div class="frase">"'+esc(data2[5])+'"</div>'+(x.fil?'<div class="sec2" style="margin-top:10px"><div class="sl">Filosofía de la carta</div><div class="st">'+esc(x.fil)+'</div></div>':'')+'<div class="sec2" style="margin-top:10px"><div class="sl">Integración</div><div class="st">'+esc(data2[6])+'</div></div><div class="ritual"><div class="sl">'+esc(x.tipo)+'</div><div class="st">'+esc(x.prac)+'</div></div></div>'}).join('');
  ['multiPanel','globalInterp','deckSummaries'].forEach(x=>{const el=$(x);if(el)el.style.display='none'});
  document.getElementById('oracleStat').textContent=deck.name+' completa ('+deck.cards.length+' cartas)'}
for(const [id, deck] of Object.entries(DECKS)) deck.cards = deck.cards.map(c => oracleTxtData(c, id));
restoreOracle();
