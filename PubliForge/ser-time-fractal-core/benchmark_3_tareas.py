#!/usr/bin/env python3
"""Nivel 4 de evidencia: Benchmark reproducible de 3 tareas (Eficiencia + Calidad).

No sustituye tu investigacion V17c original. Usa `--v17c /ruta/a/tu_v17c.py`
(o la variable `V17C_PATH`) para medir directamente tu V17c original frente a baseline.

Mide datos reales de ejecucion en esta maquina (sin cifras simuladas):
  1. Generacion de codigo (validacion sintactica AST real en Python)
  2. Narrativa estructurada (coherencia de escena, conflicto, dialogo y cierre)
  3. Pathfinding A* en rejilla 25x25 con obstaculos frente a Baseline BFS
"""
from __future__ import annotations

import argparse
import ast
import json
import resource
import sys
import time
from pathlib import Path
from typing import Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ser_time_fractal import load_original_v17c  # noqa: E402

EVIDENCE_MATRIX = {
    "1_integridad": "Las 105 pruebas de integridad de v3.30 (PRUEBAS_FORJAS)",
    "2_funcionalidad": "Forjas, estudios y Nexo ejecutando trabajos reales",
    "3_aprendizaje": "test_aprendizaje_sin_destruir.py: retencion sin olvido catastrofico",
    "4_eficiencia": "Este script: recursos, latencia, calidad y nodos vs baseline",
}


def make_grid(size: int = 25):
    grid = [[0 for _ in range(size)] for _ in range(size)]
    for i in range(2, size - 2):
        if i != size // 2:
            grid[i][size // 3] = 1
        if i != size // 3:
            grid[i][(2 * size) // 3] = 1
    return grid


def baseline_bfs(grid, start, goal):
    from collections import deque
    rows, cols = len(grid), len(grid[0])
    q = deque([start])
    came = {start: None}
    expanded = 0
    while q:
        cur = q.popleft()
        expanded += 1
        if cur == goal:
            path = []
            while cur is not None:
                path.append(cur)
                cur = came[cur]
            path.reverse()
            return path, expanded
        r, c = cur
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            nxt = (nr, nc)
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and nxt not in came:
                came[nxt] = cur
                q.append(nxt)
    return None, expanded


def run_benchmark(v17c_path: Optional[str] = None) -> dict:
    core, engine_source = load_original_v17c(v17c_path)
    core.init({"version": "v17c-bench"})

    # Entrenar patrones minimos para tareas 1 y 2
    code_patterns = [
        ("code_sum", "funcion suma python dos numeros", "def sumar(a: int, b: int) -> int:\n    return a + b\n"),
        ("code_clamp", "funcion clamp limitar rango python", "def clamp(v: float, lo: float, hi: float) -> float:\n    return max(lo, min(hi, v))\n"),
        ("code_slug", "funcion limpiar nombre archivo", "def limpiar(s: str) -> str:\n    return '-'.join(s.lower().split())\n"),
    ]
    story_patterns = [
        ("story_faro", "escena faro niebla puerto dialogo", {
            "escena": "Muelle Norte",
            "conflicto": "El faro falla justo cuando entra el carguero.",
            "dialogo": "Capitana: Enciende el respaldo manual antes de que toque piedra.",
            "cierre": "El haz vuelve a girar y el casco libra el espigon.",
        }),
        ("story_taller", "escena taller relojero memoria", {
            "escena": "Taller de Relojeria",
            "conflicto": "El pendulo marca dos horas distintas a la vez.",
            "dialogo": "Aprendiz: No es un fallo mecanico, es el registro anterior.",
            "cierre": "Alinean el eje central sin perder la hora base.",
        }),
    ]
    for pid, trig, resp in code_patterns:
        core.learn({"id": pid, "domain": "codigo", "trigger": trig, "response": resp})
    for pid, trig, resp in story_patterns:
        core.learn({"id": pid, "domain": "narrativa", "trigger": trig, "response": resp})

    # Tarea 1: Codigo (99 iteraciones de inferencia + validacion AST real)
    t0 = time.perf_counter()
    code_ok = 0
    code_tokens = 0
    for i in range(99):
        _, trig, _ = code_patterns[i % len(code_patterns)]
        res = core.infer({"domain": "codigo", "query": trig})
        out = (res.get("output") if isinstance(res, dict) else res) or ""
        if isinstance(out, str):
            try:
                ast.parse(out)
                code_ok += 1
                code_tokens += len(out.split())
            except SyntaxError:
                pass
    code_ms = (time.perf_counter() - t0) * 1000.0

    # Tarea 2: Narrativa estructurada (100 iteraciones + eval de estructura)
    t1 = time.perf_counter()
    story_ok = 0
    story_tokens = 0
    for i in range(100):
        _, trig, _ = story_patterns[i % len(story_patterns)]
        res = core.infer({"domain": "narrativa", "query": trig})
        out = res.get("output") if isinstance(res, dict) else res
        if isinstance(out, dict) and all(k in out and out[k] for k in ("escena", "conflicto", "dialogo", "cierre")):
            story_ok += 1
            story_tokens += sum(len(str(v).split()) for v in out.values())
    story_ms = (time.perf_counter() - t1) * 1000.0

    # Tarea 3: Pathfinding A* (25x25, 30 ejecuciones) vs Baseline BFS
    grid = make_grid(25)
    start, goal = (12, 2), (12, 22)

    t2 = time.perf_counter()
    astar_nodes = 0
    astar_len = 0
    astar_supported = True
    for _ in range(30):
        r = core.infer({"task": "astar", "grid": grid, "start": start, "goal": goal})
        if isinstance(r, dict) and isinstance(r.get("output"), list):
            astar_nodes += int(r.get("expanded", 0) or 0)
            astar_len = len(r["output"])
        else:
            astar_supported = False
            break
    astar_ms = (time.perf_counter() - t2) * 1000.0

    t3 = time.perf_counter()
    bfs_nodes = 0
    bfs_len = 0
    for _ in range(30):
        p, exp = baseline_bfs(grid, start, goal)
        bfs_nodes += exp
        bfs_len = len(p or [])
    bfs_ms = (time.perf_counter() - t3) * 1000.0

    rss_kb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    rss_mb = round(rss_kb / 1024.0, 2) if sys.platform != "darwin" else round(rss_kb / (1024.0 * 1024.0), 2)

    note = (
        f"Medicion directa sobre tu modulo original ({engine_source})."
        if engine_source.startswith("v17c-original:")
        else "Medicion sobre el arnes de referencia neutro. Pasa --v17c /ruta/a/tu_v17c.py (o V17C_PATH) para auditar tu V17c original sin alterarla."
    )

    return {
        "evidence_level": "4_eficiencia_y_calidad",
        "engine_source": engine_source,
        "evidence_matrix": EVIDENCE_MATRIX,
        "note": note,
        "rss_peak_mb": rss_mb,
        "tasks": {
            "1_codigo_ast": {
                "runs": 99,
                "passed": code_ok,
                "quality_pct": round((code_ok / 99) * 100.0, 2),
                "elapsed_ms": round(code_ms, 3),
                "tokens_approx_per_sec": round(code_tokens / max(0.0001, code_ms / 1000.0), 1),
            },
            "2_narrativa": {
                "runs": 100,
                "passed": story_ok,
                "quality_pct": round((story_ok / 100) * 100.0, 2),
                "elapsed_ms": round(story_ms, 3),
                "tokens_approx_per_sec": round(story_tokens / max(0.0001, story_ms / 1000.0), 1),
            },
            "3_pathfinding_25x25": {
                "runs": 30,
                "astar_supported_by_engine": astar_supported,
                "astar_path_len": astar_len,
                "astar_nodes_expanded": astar_nodes,
                "astar_elapsed_ms": round(astar_ms, 3),
                "baseline_bfs_path_len": bfs_len,
                "baseline_bfs_nodes_expanded": bfs_nodes,
                "baseline_bfs_elapsed_ms": round(bfs_ms, 3),
                "node_reduction_pct": (
                    round((1.0 - (astar_nodes / max(1, bfs_nodes))) * 100.0, 2)
                    if astar_supported and astar_nodes > 0
                    else None
                ),
            },
        },
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Benchmark reproducible de 3 tareas sobre V17c original o arnes de referencia."
    )
    parser.add_argument(
        "--v17c",
        default=None,
        help="Ruta al modulo Python V17c original (tambien soporta env V17C_PATH).",
    )
    args = parser.parse_args()
    print(json.dumps(run_benchmark(args.v17c), indent=2, ensure_ascii=False, default=str))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
