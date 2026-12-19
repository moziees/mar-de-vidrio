# ser-time-fractal-core (Adaptador no invasivo para V17c y Matriz de 4 Niveles)

Banco reproducible y ligero para auditar **V17c / SER·TIME·FRACTAL** sin sustituir ni reescribir la investigacion original.

- **Primero recuperar/conectar tu V17c original**: apunta con `--v17c /ruta/a/tu_v17c.py` (o la variable de entorno `V17C_PATH`) para envolver el modulo original en modo lectura.
- **No sustituye a Mar de Vidrio ni a Nexo**: Mar de Vidrio no es solo el escaparate de un motor; es el entorno experimental donde sistemas distintos cooperan, dejan ver sus errores y evolucionan juntos mediante Nexo.

## Los 4 niveles independientes de evidencia

| Nivel | Que comprueba | Donde se verifica |
| --- | --- | --- |
| **1. Integridad** | Las 105 pruebas de la v3.30 | Suite `PRUEBAS_FORJAS` del release v3.30 |
| **2. Funcionalidad** | Las Forjas y estudios ejecutando trabajos reales | App Mar de Vidrio, Forjas, Estudios y Nexo |
| **3. Aprendizaje** | Adquirir conocimiento nuevo conservando el anterior | `test_aprendizaje_sin_destruir.py` |
| **4. Eficiencia** | Reducir recursos manteniendo calidad y capacidades | `benchmark_3_tareas.py` |

Ningun nivel demuestra automaticamente a los demas; se miden y reportan por separado.

## Contrato minimo esperado en tu V17c (o adaptador)

Si tu modulo `v17c.py` expone estas 5 funciones (o un pequeño adaptador encima de ella), los scripts lo auditan tal cual:

- `init(config=None)`
- `learn(pattern)`
- `infer(input_data)`
- `checkpoint()`
- `restore(snapshot)`

El arnes incluido en `ser_time_fractal.py` solo sirve como referencia neutra para verificar el contrato cuando no se pasa `--v17c`; nunca reemplaza a la V17c original.

## Ejecucion reproducible

1. **Conectar directamente tu V17c original (recomendado)**:

```bash
python3 test_aprendizaje_sin_destruir.py --v17c /ruta/a/tu_v17c.py
python3 benchmark_3_tareas.py --v17c /ruta/a/tu_v17c.py
```

O usando variable de entorno:

```bash
export V17C_PATH=/ruta/a/tu_v17c.py
python3 test_aprendizaje_sin_destruir.py
python3 benchmark_3_tareas.py
```

2. **Verificar el arnes de contrato sin motor externo**:

```bash
python3 test_aprendizaje_sin_destruir.py
python3 benchmark_3_tareas.py
```
