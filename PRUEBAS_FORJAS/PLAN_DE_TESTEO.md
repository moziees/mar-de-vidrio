# Plan de testeo de Mar de Vidrio con las Forjas

Todo se prueba en tu equipo, sin claves y sin gastar nada. Las pruebas trabajan sobre copias
temporales: no ensucian tu casa.

## Nivel 1

Automático. Se lanza con un solo comando desde la carpeta de la casa:

    bash PRUEBAS_FORJAS/probar_todo.sh

(Si el Chromium no está en /usr/bin/chromium, indica dónde con la variable CHROMIUM_PATH.)

| Paso | Qué comprueba | Archivo |
|---|---|---|
| 0 | Requisitos: python3, node, Playwright y «npm install» hecho en PubliForge | probar_todo.sh |
| 1 | La casa no se ha tocado: cada archivo coincide con su sello | comprobar_casa.py |
| 2 | Las suites propias de la casa (pruebas/*.cjs) | probar_todo.sh |
| 3 | Las pruebas Chromium de la casa | probar_todo.sh |
| 4 | Menú, Forjas, ventanas (una a la vez, maximizar bajo la barra), Calico, puente y Nexo en Red | probar_variante.py |
| 5 | Motores: Gemini, Ollama, el router viejo y el integrado | probar_motores.py |
| 6 | Voz y diapositivas sin desfase al juntar las escenas | probar_audio.ts |
| 7 | Contexto de modelos locales (llama.cpp, LM Studio) | probar_contexto.py |
| 8 | Terminal: token, origen, Host, carpeta, parar, registro y permisos del Escudo | probar_terminal.py |
| 9 | Las IAs del chat usan Forjas y Terminal obedeciendo al Escudo | probar_forjas_ia.py |
| 10 | Panel Proceso: lo que hacen de verdad las IAs | probar_proceso.py |
| 11 | Centinela: ciberseguridad defensiva de la casa | probar_centinela.py |
| 12 | Estos documentos están al día con el código | comprobar_docs.py |
| 13 | La casa sigue intacta después de todas las pruebas | comprobar_casa.py |

Al final sale un RESUMEN. «Nivel 1 en verde» quiere decir que todo pasó.

## Nivel 2

A mano, con la casa abierta con ABRIR_FORJAS_PC.sh (o ABRIR_FORJAS_PC.bat en Windows):

1. Forjas: abre cada forja del menú Forjas. Se abre en su ventana, como las demás, y solo una a la vez.
2. Voz: en una forja con locución, prueba personajes (niño, niña, hombre, mujer, abuelo, abuela…) y
   formas (alegre, triste, nervioso, tranquilo…). Suena la voz de la casa, sin servicios de fuera.
3. Escudo «Solo leer»: pide a una IA que cree un archivo. No debe poder.
4. Escudo «Bajo confirmación»: la IA pregunta antes de crear, editar o ejecutar algo que cambie cosas.
   Si dices que no, no se hace nada.
5. Escudo «Control total»: la IA trabaja sola, pero borrar, sobrescribir o mover lo que ya existe,
   conectarse fuera de tu equipo (enviar datos, descargar y ejecutar) o leer secretos (.env, claves)
   te pregunta siempre. Hablar con tu propio equipo (localhost) va solo.
6. Terminal (menú Forjas → Terminal): escribe «ls» y pulsa Intro. Ves la salida y «código 0».
7. Oráculos: abre el panel y haz una consulta.
