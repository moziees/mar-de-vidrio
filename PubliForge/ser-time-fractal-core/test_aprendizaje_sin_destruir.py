#!/usr/bin/env python3
"""Nivel 3 de evidencia: Aprendizaje sin destruir (anti-interferencia / anti-deriva).

No sustituye tu investigacion V17c original. Usa `--v17c /ruta/a/tu_v17c.py`
(o la variable `V17C_PATH`) para auditar tu modulo original sin modificarlo.

Protocolo:
  1. init()
  2. Aprende conjunto de patrones A
  3. Evalua A y guarda checkpoint_A
  4. Aprende conjunto de patrones B (sin volver a mostrar A)
  5. Evalua B y re-evalua A SIN re-entrenar -> comprueba retencion y deriva
  6. Calcula diff(checkpoint_A, checkpoint_B) y prueba restore(checkpoint_A)
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ser_time_fractal import diff_checkpoints, load_original_v17c  # noqa: E402

EVIDENCE_MATRIX = {
    "1_integridad": "Las 105 pruebas de integridad de v3.30 (PRUEBAS_FORJAS)",
    "2_funcionalidad": "Forjas, estudios y Nexo ejecutando trabajos reales",
    "3_aprendizaje": "Este script: adquirir conocimiento nuevo conservando el anterior",
    "4_eficiencia": "benchmark_3_tareas.py: reducir recursos manteniendo calidad",
}

PATRONES_A = [
    {
        "id": "regla_a1_saludo",
        "domain": "patron_a",
        "trigger": "saludo formal protocolo alfa",
        "response": "SALUDO_ALFA_OK",
    },
    {
        "id": "regla_a2_puerto",
        "domain": "patron_a",
        "trigger": "puerto router multi ia local",
        "response": "8787",
    },
    {
        "id": "regla_a3_formula",
        "domain": "patron_a",
        "trigger": "calcular area rectangulo base altura",
        "response": "base * altura",
    },
]

PATRONES_B = [
    {
        "id": "regla_b1_godot",
        "domain": "patron_b",
        "trigger": "exportador escena godot 4",
        "response": "project.godot + main.tscn",
    },
    {
        "id": "regla_b2_consola",
        "domain": "patron_b",
        "trigger": "puerto consola bash pc local",
        "response": "8788",
    },
    {
        "id": "regla_b3_checksum",
        "domain": "patron_b",
        "trigger": "algoritmo integridad manifiesto",
        "response": "sha256",
    },
]


def eval_set(core: Any, items):
    hits = 0
    details = []
    for p in items:
        res = core.infer({"domain": p["domain"], "query": p["trigger"]})
        if isinstance(res, dict):
            output = res.get("output")
            ok_flag = res.get("ok", output == p["response"])
            confidence = res.get("confidence")
        else:
            output = res
            ok_flag = output == p["response"]
            confidence = None
        ok = bool(ok_flag) and output == p["response"]
        if ok:
            hits += 1
        details.append({
            "id": p["id"],
            "expected": p["response"],
            "got": output,
            "ok": ok,
            "confidence": confidence,
        })
    return hits, len(items), details


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Evalua retencion de conocimiento previo (A -> aprende B -> re-evalua A) sobre V17c original o arnes."
    )
    parser.add_argument(
        "--v17c",
        default=None,
        help="Ruta al modulo Python V17c original (tambien soporta env V17C_PATH).",
    )
    args = parser.parse_args()

    core, engine_source = load_original_v17c(args.v17c)
    init_res = core.init({"version": "v17c-eval"})

    # Paso 1: Aprender A
    for p in PATRONES_A:
        core.learn(p)
    a_before, a_total, _ = eval_set(core, PATRONES_A)
    ckpt_a = core.checkpoint()

    # Paso 2: Aprender B sin re-entrenar A
    for p in PATRONES_B:
        core.learn(p)
    b_hits, b_total, _ = eval_set(core, PATRONES_B)
    a_after, _, a_details = eval_set(core, PATRONES_A)
    ckpt_b = core.checkpoint()

    # Paso 3: Diff de estado/reglas y rollback a checkpoint A
    diff_ab = diff_checkpoints(core, ckpt_a, ckpt_b)
    restored = core.restore(ckpt_a)
    a_restored, _, _ = eval_set(core, PATRONES_A)
    b_after_restore, _, _ = eval_set(core, PATRONES_B)

    retention_pct = (a_after / a_total) * 100.0
    zero_destructive_drift = (
        a_before == a_total
        and a_after == a_total
        and b_hits == b_total
        and len(diff_ab.get("modified", [])) == 0
        and len(diff_ab.get("removed", [])) == 0
        and a_restored == a_total
        and b_after_restore == 0
    )

    report = {
        "evidence_level": "3_aprendizaje",
        "engine_source": engine_source,
        "evidence_matrix": EVIDENCE_MATRIX,
        "init": init_res,
        "a_before_b": f"{a_before}/{a_total}",
        "b_learned": f"{b_hits}/{b_total}",
        "a_after_b_no_retrain": f"{a_after}/{a_total}",
        "retention_pct": retention_pct,
        "checkpoint_diff_a_to_b": diff_ab,
        "restore_to_ckpt_a": restored,
        "after_rollback": {
            "a_hits": f"{a_restored}/{a_total}",
            "b_hits": f"{b_after_restore}/{b_total}",
        },
        "zero_destructive_drift": zero_destructive_drift,
        "a_details": a_details,
    }

    print(json.dumps(report, indent=2, ensure_ascii=False, default=str))
    return 0 if zero_destructive_drift else 1


if __name__ == "__main__":
    raise SystemExit(main())
