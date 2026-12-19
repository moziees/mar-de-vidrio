"""Utilidades comunes de las pruebas. Rutas: PRUEBAS_FORJAS, PubliForge y Mar_de_Vidrio son carpetas hermanas."""
import os, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
# La casa puede estar en RAIZ/Mar_de_Vidrio (carpetas hermanas) o en la propia RAIZ (como viene en el zip).
CASA = RAIZ / "Mar_de_Vidrio" if (RAIZ / "Mar_de_Vidrio" / "Mar_de_Vidrio.html").exists() else RAIZ
PF = RAIZ / "PubliForge"

fallos = []


def chk(nombre, condicion, detalle=""):
    print(("  ✔ " if condicion else "  ✘ ") + nombre + ((" — " + str(detalle)) if (detalle and not condicion) else ""))
    if not condicion:
        fallos.append(nombre)


def lanzar(p):
    """Chromium de Playwright; si no está, el del sistema (CHROMIUM_PATH o /usr/bin/chromium)."""
    try:
        return p.chromium.launch(args=["--no-sandbox"])
    except Exception:
        exe = os.environ.get("CHROMIUM_PATH") or "/usr/bin/chromium"
        return p.chromium.launch(executable_path=exe, args=["--no-sandbox", "--disable-dev-shm-usage"])



def mostrar(pg, sel):
    """Con la barra de menús de arriba los botones viven en menús desplegables: abre el que contiene a sel."""
    pg.evaluate("""s => { const e = document.querySelector(s); if (!e) return;
      const pop = e.closest('.mdv-menu-pop');
      if (pop && !pop.classList.contains('open')) { const b = pop.parentElement && pop.parentElement.querySelector('.mdv-dmenu-btn'); if (b) b.click(); }
      e.scrollIntoView({block: 'nearest'}); }""", sel)


def pulsar(pg, sel):
    """Pulsa un botón como lo haría una persona: si está dentro de un menú, primero abre el menú."""
    mostrar(pg, sel)
    pg.click(sel)


def terminar():
    if fallos:
        print(f"\n{len(fallos)} comprobación(es) fallaron:")
        for f in fallos:
            print("  -", f)
        sys.exit(1)
    print("\nTodo bien.")
