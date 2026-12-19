#!/usr/bin/env python3
"""Adaptador y banco de pruebas para V17c / SER-TIME-FRACTAL (cero dependencias).

Principio clave: NO sustituye a la V17c original.
Si pasas `V17C_PATH=/ruta/a/tu_v17c.py` (o `--v17c` en los scripts), carga
directamente tu modulo V17c original en modo lectura/envoltura sin tocar su codigo.
Si no se indica ruta externa, usa una referencia neutra minima solo para verificar
el arnes de pruebas y los 4 niveles de evidencia.

Contrato esperado (en tu V17c o adaptador):
  - init(config=None)
  - learn(pattern)
  - infer(input_data)
  - checkpoint()
  - restore(snapshot)
"""
from __future__ import annotations

import copy
import hashlib
import heapq
import importlib.util
import json
import os
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


def load_original_v17c(v17c_path: Optional[str] = None) -> Tuple[Any, str]:
    """Carga un modulo V17c original si existe; si no, devuelve el arnes de referencia."""
    raw = (v17c_path or os.environ.get("V17C_PATH") or "").strip()
    if raw:
        p = Path(raw).expanduser().resolve()
        if not p.is_file():
            raise FileNotFoundError(f"No se encuentra el archivo V17c original: {p}")
        parent_dir = str(p.parent)
        if parent_dir not in sys.path:
            sys.path.insert(0, parent_dir)
        mod_name = "v17c_original"
        spec = importlib.util.spec_from_file_location(mod_name, str(p))
        if spec is None or spec.loader is None:
            raise RuntimeError(f"No se pudo cargar el modulo Python desde {p}")
        mod = importlib.util.module_from_spec(spec)
        sys.modules[mod_name] = mod
        spec.loader.exec_module(mod)
        for fn in ("init", "learn", "infer", "checkpoint", "restore"):
            if not callable(getattr(mod, fn, None)):
                raise AttributeError(f"El modulo V17c ({p.name}) debe exponer '{fn}()'.")
        return mod, f"v17c-original:{p.name}"
    return SerTimeFractalCore(), "reference-harness"


def diff_checkpoints(core_or_mod: Any, ckpt_a: Dict[str, Any], ckpt_b: Dict[str, Any]) -> Dict[str, Any]:
    """Calcula el diff entre dos checkpoints, compatible con V17c externo o arnes de referencia."""
    custom_diff = getattr(core_or_mod, "diff", None)
    if callable(custom_diff):
        return custom_diff(ckpt_a, ckpt_b)
    return SerTimeFractalCore.diff(ckpt_a, ckpt_b)


@dataclass
class CoreState:
    version: str = "v17c-reference-0.1"
    step: int = 0
    config: Dict[str, Any] = field(default_factory=dict)
    # Memoria asociativa aislada por namespace/dominio para evitar interferencia
    patterns: Dict[str, Dict[str, Any]] = field(default_factory=dict)
    # Reglas fractales indexadas por tokens normalizados
    index: Dict[str, List[str]] = field(default_factory=dict)
    history: List[Dict[str, Any]] = field(default_factory=list)


class SerTimeFractalCore:
    """Nucleo aislado para aprendizaje continuo sin sobrescritura destructiva."""

    def __init__(self) -> None:
        self.state = CoreState()

    def init(self, config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Inicializa o reinicia el nucleo con configuracion determinista."""
        # V17c HOOK: inicializar tensores / osciladores / grafo SER-TIME-FRACTAL
        self.state = CoreState(
            version=(config or {}).get("version", "v17c-reference-0.1"),
            step=0,
            config=copy.deepcopy(config or {}),
            patterns={},
            index={},
            history=[],
        )
        return {
            "ok": True,
            "version": self.state.version,
            "digest": self._digest(),
        }

    def learn(self, pattern: Dict[str, Any]) -> Dict[str, Any]:
        """Incorpora un patron sin destruir los patrones ya consolidados.

        Espera un dict con al menos:
          - id: str (identificador unico del patron o regla)
          - domain: str (ej. 'codigo', 'narrativa', 'ruta', 'patron_a')
          - trigger / key: str (entrada o consulta representativa)
          - response / value: Any (salida o transformacion esperada)
          - weight: float (opcional)
        """
        pid = str(pattern.get("id") or f"pat_{self.state.step}")
        domain = str(pattern.get("domain") or "general").strip().lower()
        trigger = str(pattern.get("trigger") or pattern.get("key") or "").strip()
        response = pattern.get("response", pattern.get("value", ""))
        weight = float(pattern.get("weight", 1.0))

        # V17c HOOK: consolidar traza sin degradar regiones previas del espacio de fases
        slot_key = f"{domain}::{pid}"
        existed = slot_key in self.state.patterns
        self.state.patterns[slot_key] = {
            "id": pid,
            "domain": domain,
            "trigger": trigger,
            "response": copy.deepcopy(response),
            "weight": weight,
            "learned_at_step": self.state.step,
        }

        for tok in self._tokenize(f"{domain} {pid} {trigger}"):
            bucket = self.state.index.setdefault(tok, [])
            if slot_key not in bucket:
                bucket.append(slot_key)

        self.state.step += 1
        self.state.history.append({
            "step": self.state.step,
            "op": "update" if existed else "insert",
            "slot": slot_key,
        })

        return {
            "ok": True,
            "slot": slot_key,
            "step": self.state.step,
            "total_patterns": len(self.state.patterns),
            "digest": self._digest(),
        }

    def infer(self, input_data: Any) -> Dict[str, Any]:
        """Resuelve una entrada devolviendo salida, confianza y trazabilidad."""
        t0 = time.perf_counter()

        # Modo tarea estructurada (ej. A* en rejilla cuando input_data es dict con 'grid')
        if isinstance(input_data, dict) and input_data.get("task") == "astar":
            path, expanded = self._solve_astar(
                input_data["grid"],
                tuple(input_data["start"]),
                tuple(input_data["goal"]),
            )
            elapsed_ms = (time.perf_counter() - t0) * 1000.0
            return {
                "ok": path is not None,
                "output": path,
                "expanded": expanded,
                "confidence": 1.0 if path is not None else 0.0,
                "source_slot": "builtin::astar",
                "elapsed_ms": elapsed_ms,
            }

        query = (
            str(input_data.get("query") or input_data.get("prompt") or "")
            if isinstance(input_data, dict)
            else str(input_data)
        ).strip()
        domain_hint = (
            str(input_data.get("domain") or "").strip().lower()
            if isinstance(input_data, dict)
            else ""
        )

        # V17c HOOK: reemplazar recuperacion por resonancia / inferencia fractal real
        q_tokens = set(self._tokenize(query))
        best_slot: Optional[str] = None
        best_score = -1.0

        candidate_slots = set()
        for tok in q_tokens:
            for s in self.state.index.get(tok, []):
                candidate_slots.add(s)
        if not candidate_slots:
            candidate_slots = set(self.state.patterns.keys())

        for slot_key in candidate_slots:
            pat = self.state.patterns.get(slot_key)
            if not pat:
                continue
            if domain_hint and pat["domain"] != domain_hint:
                continue
            p_tokens = set(self._tokenize(f"{pat['id']} {pat['trigger']}"))
            overlap = len(q_tokens & p_tokens)
            exact_bonus = 2.0 if pat["trigger"].lower() == query.lower() else 0.0
            score = (overlap / max(1, len(q_tokens | p_tokens))) + exact_bonus
            score *= pat.get("weight", 1.0)
            if score > best_score:
                best_score = score
                best_slot = slot_key

        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        if best_slot is None or best_score <= 0.0:
            return {
                "ok": False,
                "output": None,
                "confidence": 0.0,
                "source_slot": None,
                "elapsed_ms": elapsed_ms,
            }

        chosen = self.state.patterns[best_slot]
        return {
            "ok": True,
            "output": copy.deepcopy(chosen["response"]),
            "confidence": min(1.0, round(best_score, 4)),
            "source_slot": best_slot,
            "elapsed_ms": elapsed_ms,
        }

    def checkpoint(self) -> Dict[str, Any]:
        """Devuelve un snapshot completo, serializable y con hash SHA-256."""
        snapshot = {
            "version": self.state.version,
            "step": self.state.step,
            "config": copy.deepcopy(self.state.config),
            "patterns": copy.deepcopy(self.state.patterns),
            "index": copy.deepcopy(self.state.index),
            "history": copy.deepcopy(self.state.history),
            "digest": self._digest(),
        }
        return snapshot

    def restore(self, snapshot: Dict[str, Any]) -> Dict[str, Any]:
        """Restaura exactamente un checkpoint previo."""
        self.state = CoreState(
            version=str(snapshot.get("version", "v17c-reference-0.1")),
            step=int(snapshot.get("step", 0)),
            config=copy.deepcopy(snapshot.get("config", {})),
            patterns=copy.deepcopy(snapshot.get("patterns", {})),
            index=copy.deepcopy(snapshot.get("index", {})),
            history=copy.deepcopy(snapshot.get("history", [])),
        )
        return {
            "ok": True,
            "restored_step": self.state.step,
            "total_patterns": len(self.state.patterns),
            "digest": self._digest(),
        }

    @staticmethod
    def diff(ckpt_a: Dict[str, Any], ckpt_b: Dict[str, Any]) -> Dict[str, Any]:
        """Calcula el diff exacto de reglas/pesos entre dos checkpoints."""
        pa = ckpt_a.get("patterns") if isinstance(ckpt_a.get("patterns"), dict) else ckpt_a
        pb = ckpt_b.get("patterns") if isinstance(ckpt_b.get("patterns"), dict) else ckpt_b
        keys_a = set(pa.keys())
        keys_b = set(pb.keys())

        added = sorted(keys_b - keys_a)
        removed = sorted(keys_a - keys_b)
        modified = sorted(
            k for k in (keys_a & keys_b)
            if json.dumps(pa[k], sort_keys=True, default=str) != json.dumps(pb[k], sort_keys=True, default=str)
        )
        unchanged = sorted(
            k for k in (keys_a & keys_b)
            if json.dumps(pa[k], sort_keys=True, default=str) == json.dumps(pb[k], sort_keys=True, default=str)
        )
        return {
            "from_step": ckpt_a.get("step", 0),
            "to_step": ckpt_b.get("step", 0),
            "added": added,
            "removed": removed,
            "modified": modified,
            "unchanged_count": len(unchanged),
        }

    def _digest(self) -> str:
        raw = json.dumps(
            {
                "version": self.state.version,
                "step": self.state.step,
                "patterns": self.state.patterns,
            },
            sort_keys=True,
            ensure_ascii=False,
        ).encode("utf-8")
        return hashlib.sha256(raw).hexdigest()[:16]

    @staticmethod
    def _tokenize(text: str) -> List[str]:
        out: List[str] = []
        buf: List[str] = []
        for ch in text.lower():
            if ch.isalnum() or ch in ("_", "-"):
                buf.append(ch)
            elif buf:
                out.append("".join(buf))
                buf.clear()
        if buf:
            out.append("".join(buf))
        return out

    @staticmethod
    def _solve_astar(
        grid: List[List[int]],
        start: Tuple[int, int],
        goal: Tuple[int, int],
    ) -> Tuple[Optional[List[Tuple[int, int]]], int]:
        rows = len(grid)
        cols = len(grid[0]) if rows else 0
        pq: List[Tuple[int, int, int, Tuple[int, int]]] = []
        h0 = abs(goal[0] - start[0]) + abs(goal[1] - start[1])
        heapq.heappush(pq, (h0, h0, 0, start))
        came_from: Dict[Tuple[int, int], Optional[Tuple[int, int]]] = {start: None}
        cost_so_far: Dict[Tuple[int, int], int] = {start: 0}
        expanded = 0

        while pq:
            _, _, g, current = heapq.heappop(pq)
            expanded += 1
            if current == goal:
                path: List[Tuple[int, int]] = []
                cur: Optional[Tuple[int, int]] = current
                while cur is not None:
                    path.append(cur)
                    cur = came_from[cur]
                path.reverse()
                return path, expanded

            r, c = current
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:
                    nxt = (nr, nc)
                    new_cost = g + 1
                    if nxt not in cost_so_far or new_cost < cost_so_far[nxt]:
                        cost_so_far[nxt] = new_cost
                        h = abs(goal[0] - nr) + abs(goal[1] - nc)
                        heapq.heappush(pq, (new_cost + h, h, new_cost, nxt))
                        came_from[nxt] = current

        return None, expanded


# API funcional de nivel modulo (init / learn / infer / checkpoint / restore)
_DEFAULT_CORE = SerTimeFractalCore()


def init(config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    return _DEFAULT_CORE.init(config)


def learn(pattern: Dict[str, Any]) -> Dict[str, Any]:
    return _DEFAULT_CORE.learn(pattern)


def infer(input_data: Any) -> Dict[str, Any]:
    return _DEFAULT_CORE.infer(input_data)


def checkpoint() -> Dict[str, Any]:
    return _DEFAULT_CORE.checkpoint()


def restore(snapshot: Dict[str, Any]) -> Dict[str, Any]:
    return _DEFAULT_CORE.restore(snapshot)
