import JSZip from "jszip";
import type {
  Game3DSpec,
  GameLogicConfig,
  GameWorldArchetype,
  Scene3DObjectSpec,
} from "../types/studio";
import { GAME3D_BIOMES } from "./game3dEngine";
import { defaultGameLogicConfig } from "../data/presets";
import { slugifyName } from "./exporters";

export interface GodotProjectFile {
  path: string;
  content: string;
  language: "godot" | "gdscript" | "tscn" | "json" | "text" | "script";
  description: string;
}

function resolveArchetype(spec: Game3DSpec): GameWorldArchetype {
  if (spec.worldArchetype && spec.worldArchetype !== "standard") {
    return spec.worldArchetype;
  }
  if (spec.mode === "carrera" || spec.mode === "drift") return "trackmania";
  if (spec.mode === "construccion") return "lego";
  if (spec.mode === "rpg" || spec.mode === "mmorpg") return "finalfantasy";
  if (spec.mode === "hack-slash" || spec.mode === "roguelike" || spec.mode === "roguelike-looter") return "diablo";
  if (spec.mode === "minijuegos") return "party";
  return "standard";
}

function hexToGodotColor(hex: string, fallback = "#C8A464"): string {
  const clean = (hex || fallback).replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return "Color(0.78, 0.64, 0.39, 1)";
  }
  return `Color(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)}, 1)`;
}

function escapeGdString(val: string): string {
  return String(val || "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, " ");
}

function buildProjectGodot(spec: Game3DSpec, archetype: GameWorldArchetype): string {
  const useCompat = (spec.godotRenderer ?? "compatibility") === "compatibility";
  const feature = useCompat ? "GL Compatibility" : "Forward Plus";
  const title = escapeGdString(spec.title || "FORJAS 3D WORLD");
  const renderLine = useCompat
    ? 'renderer/rendering_method="gl_compatibility"\nrenderer/rendering_method.mobile="gl_compatibility"'
    : 'renderer/rendering_method="forward_plus"';

  return `; Proyecto generado por FORJAS Estudio 3D (Godot 4.2+ Desktop PC)
; Arquetipo: ${archetype} | Modo base: ${spec.mode}
; Sin ofuscacion - 100% editable y compilable a .EXE/.AppImage/.DMG

config_version=5

[application]

config/name="${title}"
config/description="Mundo 3D exportado desde FORJAS (${archetype}) listo para PC"
run/main_scene="res://scenes/MainMenu.tscn"
config/features=PackedStringArray("4.2", "${feature}")

[autoload]

GameState="*res://scripts/autoload/game_state.gd"

[display]

window/size/viewport_width=1280
window/size/viewport_height=720
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"

[rendering]

${renderLine}
anti_aliasing/quality/msaa_3d=${spec.quality === "high" ? 2 : 1}
`;
}

function buildGameStateGd(spec: Game3DSpec, archetype: GameWorldArchetype, logic: GameLogicConfig): string {
  const startLine = escapeGdString(spec.title || "FORJAS 3D");
  return `extends Node
## Autoload global: gestiona estado de partida, sistema de guardado en PC (user://savegame.json)
## y registra el InputMap completo para garantizar compatibilidad en cualquier PC Windows/Linux/Mac.

signal stats_changed
signal toast_emitted(message: String, accent: Color)
signal game_ended(won: bool, summary: String)

const SAVE_PATH := "user://savegame.json"

var game_config: Dictionary = {}
var world_objects: Array = []
var archetype: String = "${archetype}"
var game_title: String = "${startLine}"

var score: int = 0
var hp: float = 100.0
var max_hp: float = 100.0
var mp: float = 100.0
var max_mp: float = 100.0
var xp: int = 0
var level: int = 1
var gold: int = 120
var speed_kmh: float = 0.0
var lap: int = 1
var total_laps: int = ${Math.max(1, logic.lapCount)}
var lap_time_sec: float = 0.0
var best_lap_sec: float = 0.0
var blocks_inventory: int = 48
var blocks_placed: int = 0
var selected_lego_idx: int = 0
var creatures_caught: Array = []
var party_members: Array = []
var loot_items: Array = []
var loot_tier: String = "Común"
var damage_mult: float = 1.0
var quests_done: int = 0
var quests_total: int = 3
var round_num: int = 1
var total_rounds: int = ${Math.max(1, logic.roundCount)}
var bot_standings: Array = []
var objective_text: String = "Explora el mundo y completa los objetivos"
var is_game_over: bool = false
var is_paused: bool = false
var skill_cooldowns: Array[float] = [0.0, 0.0, 0.0, 0.0]

func _ready() -> void:
\t_ensure_input_actions()
\tload_config_files()
\treset_run()

func _process(delta: float) -> void:
\tif is_paused or is_game_over:
\t\treturn
\tfor i in range(skill_cooldowns.size()):
\t\tif skill_cooldowns[i] > 0.0:
\t\t\tskill_cooldowns[i] = maxf(0.0, skill_cooldowns[i] - delta)

func load_config_files() -> void:
\tif FileAccess.file_exists("res://data/game_config.json"):
\t\tvar f := FileAccess.open("res://data/game_config.json", FileAccess.READ)
\t\tvar parsed = JSON.parse_string(f.get_as_text())
\t\tif typeof(parsed) == TYPE_DICTIONARY:
\t\t\tgame_config = parsed
\tif FileAccess.file_exists("res://data/world_objects.json"):
\t\tvar fo := FileAccess.open("res://data/world_objects.json", FileAccess.READ)
\t\tvar parsed_o = JSON.parse_string(fo.get_as_text())
\t\tif typeof(parsed_o) == TYPE_ARRAY:
\t\t\tworld_objects = parsed_o

func reset_run() -> void:
\tscore = 0
\tmax_hp = 120.0 if archetype in ["diablo", "finalfantasy"] else 100.0
\thp = max_hp
\tmax_mp = 100.0
\tmp = max_mp
\txp = 0
\tlevel = 1
\tgold = 120
\tspeed_kmh = 0.0
\tlap = 1
\tlap_time_sec = 0.0
\tblocks_inventory = 48
\tblocks_placed = 0
\tselected_lego_idx = 0
\tcreatures_caught = [{"name": "Ignisaur (${logic.starterElement.toUpperCase()})", "element": "${logic.starterElement}", "level": 2}] if archetype == "pokemon" else []
\tparty_members = [
\t\t{"name": "Paladín Kael", "role": "Vanguardia", "hp": 120, "max_hp": 120},
\t\t{"name": "Maga Lyra", "role": "Arcana", "hp": 90, "max_hp": 90},
\t\t{"name": "Clériga Iris", "role": "Soporte", "hp": 100, "max_hp": 100}
\t] if archetype == "finalfantasy" else []
\tloot_items = []
\tloot_tier = "Común"
\tdamage_mult = 1.0
\tquests_done = 0
\tround_num = 1
\tis_game_over = false
\tis_paused = false
\tstats_changed.emit()

func emit_toast(msg: String, color: Color = Color(0.95, 0.78, 0.35, 1.0)) -> void:
\ttoast_emitted.emit(msg, color)

func add_xp(amount: int) -> void:
\txp += amount
\tvar next_req := level * 150
\tif xp >= next_req:
\t\tlevel += 1
\t\tmax_hp += 20.0
\t\thp = max_hp
\t\tmp = max_mp
\t\tdamage_mult += 0.15
\t\temit_toast("¡Nivel %d alcanzado! (+20 HP Máx y +15%% Daño)" % level, Color(0.22, 0.85, 0.98))
\tstats_changed.emit()

func take_damage(amount: float) -> void:
\tif is_game_over:
\t\treturn
\thp = maxf(0.0, hp - amount)
\tstats_changed.emit()
\tif hp <= 0.0:
\t\tis_game_over = true
\t\tgame_ended.emit(false, "Has caído en combate. Puntuación final: %d" % score)

func win_game(summary: String) -> void:
\tif is_game_over:
\t\treturn
\tis_game_over = true
\tscore += 500
\tsave_game()
\tstats_changed.emit()
\tgame_ended.emit(true, summary)

func has_save() -> bool:
\treturn FileAccess.file_exists(SAVE_PATH)

func save_game() -> bool:
\tif not bool(game_config.get("logicConfig", {}).get("saveEnabled", true)):
\t\treturn false
\tvar data := {
\t\t"archetype": archetype,
\t\t"score": score,
\t\t"level": level,
\t\t"xp": xp,
\t\t"gold": gold,
\t\t"hp": hp,
\t\t"best_lap_sec": best_lap_sec,
\t\t"blocks_placed": blocks_placed,
\t\t"creatures_caught": creatures_caught,
\t\t"loot_tier": loot_tier,
\t\t"damage_mult": damage_mult,
\t\t"quests_done": quests_done
\t}
\tvar f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
\tif f == null:
\t\treturn false
\tf.store_string(JSON.stringify(data, "\\t"))
\temit_toast("Partida guardada en %s" % SAVE_PATH, Color(0.3, 0.9, 0.5))
\treturn true

func load_game() -> bool:
\tif not FileAccess.file_exists(SAVE_PATH):
\t\treturn false
\tvar f := FileAccess.open(SAVE_PATH, FileAccess.READ)
\tvar parsed = JSON.parse_string(f.get_as_text())
\tif typeof(parsed) != TYPE_DICTIONARY:
\t\treturn false
\tscore = int(parsed.get("score", 0))
\tlevel = int(parsed.get("level", 1))
\txp = int(parsed.get("xp", 0))
\tgold = int(parsed.get("gold", 120))
\tbest_lap_sec = float(parsed.get("best_lap_sec", 0.0))
\tblocks_placed = int(parsed.get("blocks_placed", 0))
\tloot_tier = str(parsed.get("loot_tier", "Común"))
\tdamage_mult = float(parsed.get("damage_mult", 1.0))
\tquests_done = int(parsed.get("quests_done", 0))
\tvar caught = parsed.get("creatures_caught", [])
\tif typeof(caught) == TYPE_ARRAY and caught.size() > 0:
\t\tcreatures_caught = caught
\tstats_changed.emit()
\treturn true

func _ensure_input_actions() -> void:
\tvar bindings := {
\t\t"move_forward": [KEY_W, KEY_UP],
\t\t"move_back": [KEY_S, KEY_DOWN],
\t\t"move_left": [KEY_A, KEY_LEFT],
\t\t"move_right": [KEY_D, KEY_RIGHT],
\t\t"jump": [KEY_SPACE],
\t\t"sprint": [KEY_SHIFT],
\t\t"interact": [KEY_E],
\t\t"attack": [KEY_F, KEY_J],
\t\t"cycle_color": [KEY_Q],
\t\t"remove_block": [KEY_X],
\t\t"skill_1": [KEY_1],
\t\t"skill_2": [KEY_2],
\t\t"skill_3": [KEY_3],
\t\t"skill_4": [KEY_4],
\t\t"skill_5": [KEY_5],
\t\t"skill_6": [KEY_6],
\t\t"camera_toggle": [KEY_V],
\t\t"restart_level": [KEY_R],
\t\t"pause_menu": [KEY_ESCAPE]
\t}
\tfor action_name in bindings.keys():
\t\tif not InputMap.has_action(action_name):
\t\t\tInputMap.add_action(action_name)
\t\tfor keycode in bindings[action_name]:
\t\t\tvar ev := InputEventKey.new()
\t\t\tev.physical_keycode = keycode
\t\t\tif not InputMap.action_has_event(action_name, ev):
\t\t\t\tInputMap.action_add_event(action_name, ev)
\tif not InputMap.has_action("attack"):
\t\tInputMap.add_action("attack")
\tvar mb := InputEventMouseButton.new()
\tmb.button_index = MOUSE_BUTTON_LEFT
\tif not InputMap.action_has_event("attack", mb):
\t\tInputMap.action_add_event("attack", mb)
`;
}

function buildMainMenuGd(spec: Game3DSpec, archetype: GameWorldArchetype): string {
  const headline = escapeGdString(spec.lifecycle?.startMenu?.headline || spec.title || "FORJAS 3D");
  const subtitle = escapeGdString(
    spec.lifecycle?.startMenu?.subtitle ||
      `Mundo 3D · Arquetipo ${archetype.toUpperCase()} listo para PC`
  );
  return `extends Control
## Menú Principal de escritorio para PC con soporte de Nueva Partida, Continuar y Controles.

@onready var btn_continue: Button = %ContinueBtn

func _ready() -> void:
\tInput.mouse_mode = Input.MOUSE_MODE_VISIBLE
\tget_tree().paused = false
\t%TitleLabel.text = "${headline}"
\t%SubtitleLabel.text = "${subtitle}"
\tif btn_continue:
\t\tbtn_continue.disabled = not GameState.has_save()

func _on_start_pressed() -> void:
\tGameState.reset_run()
\tget_tree().change_scene_to_file("res://scenes/World.tscn")

func _on_continue_pressed() -> void:
\tGameState.reset_run()
\tGameState.load_game()
\tget_tree().change_scene_to_file("res://scenes/World.tscn")

func _on_quit_pressed() -> void:
\tget_tree().quit()
`;
}

function buildMainMenuTscn(spec: Game3DSpec, archetype: GameWorldArchetype): string {
  const headline = escapeGdString(spec.lifecycle?.startMenu?.headline || spec.title || "FORJAS 3D");
  return `[gd_scene load_steps=2 format=3]

[ext_resource type="Script" path="res://scripts/main_menu.gd" id="1_menu"]

[node name="MainMenu" type="Control"]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2
script = ExtResource("1_menu")

[node name="Bg" type="ColorRect" parent="."]
layout_mode = 1
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
color = Color(0.055, 0.065, 0.095, 1)

[node name="CenterContainer" type="CenterContainer" parent="."]
layout_mode = 1
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0

[node name="Card" type="PanelContainer" parent="CenterContainer"]
custom_minimum_size = Vector2(540, 0)
layout_mode = 2

[node name="Margin" type="MarginContainer" parent="CenterContainer/Card"]
layout_mode = 2
theme_override_constants/margin_left = 28
theme_override_constants/margin_top = 28
theme_override_constants/margin_right = 28
theme_override_constants/margin_bottom = 28

[node name="VBox" type="VBoxContainer" parent="CenterContainer/Card/Margin"]
layout_mode = 2
theme_override_constants/separation = 14

[node name="Badge" type="Label" parent="CenterContainer/Card/Margin/VBox"]
layout_mode = 2
text = "FORJAS ENGINE · GODOT 4 PC (${archetype.toUpperCase()})"
horizontal_alignment = 1

[node name="TitleLabel" type="Label" parent="CenterContainer/Card/Margin/VBox"]
unique_name_in_owner = true
layout_mode = 2
theme_override_font_sizes/font_size = 28
text = "${headline}"
horizontal_alignment = 1
autowrap_mode = 2

[node name="SubtitleLabel" type="Label" parent="CenterContainer/Card/Margin/VBox"]
unique_name_in_owner = true
layout_mode = 2
text = "Controles: WASD Mover · Espacio Saltar · Shift Turbo · E Interactuar · 1-4 Skills · V Cámara · Esc Pausa"
horizontal_alignment = 1
autowrap_mode = 2

[node name="StartBtn" type="Button" parent="CenterContainer/Card/Margin/VBox"]
custom_minimum_size = Vector2(0, 44)
layout_mode = 2
text = "▶ Iniciar Nueva Partida"

[node name="ContinueBtn" type="Button" parent="CenterContainer/Card/Margin/VBox"]
unique_name_in_owner = true
custom_minimum_size = Vector2(0, 40)
layout_mode = 2
text = "Continuar Partida Guardada"

[node name="QuitBtn" type="Button" parent="CenterContainer/Card/Margin/VBox"]
custom_minimum_size = Vector2(0, 38)
layout_mode = 2
text = "Salir al Escritorio"

[connection signal="pressed" from="CenterContainer/Card/Margin/VBox/StartBtn" to="." method="_on_start_pressed"]
[connection signal="pressed" from="CenterContainer/Card/Margin/VBox/ContinueBtn" to="." method="_on_continue_pressed"]
[connection signal="pressed" from="CenterContainer/Card/Margin/VBox/QuitBtn" to="." method="_on_quit_pressed"]
`;
}

function buildPlayerControllerGd(spec: Game3DSpec, archetype: GameWorldArchetype, logic: GameLogicConfig): string {
  const speed = Math.max(6, spec.playerSpeed || 11).toFixed(2);
  const jump = Math.max(8, spec.playerJump || 13).toFixed(2);
  const gravScale = (spec.gravityScale ?? 1.0).toFixed(2);
  const boostMult = (logic.boostMultiplier ?? 1.65).toFixed(2);

  return `extends CharacterBody3D
## Controlador 3D universal en Godot 4: soporta cámara Chase/3ª Persona/Isométrica,
## conducción arcade con derrape/turbo (Circuito Turbo) y combate/construcción en cualquier PC.

@export var base_speed: float = ${speed}
@export var jump_velocity: float = ${jump}
@export var allow_double_jump: bool = ${spec.doubleJump ? "true" : "false"}
@export var gravity_scale: float = ${gravScale}
@export var boost_multiplier: float = ${boostMult}

@onready var spring_arm: SpringArm3D = $SpringArm3D
@onready var camera: Camera3D = $SpringArm3D/Camera3D
@onready var body_pivot: Node3D = $VisualPivot

var gravity: float = ProjectSettings.get_setting("physics/3d/default_gravity") * gravity_scale
var jumps_left: int = 2
var yaw: float = 0.0
var pitch: float = -0.32
var car_speed: float = 0.0
var boost_timer: float = 0.0
var camera_mode: int = ${archetype === "diablo" ? 1 : 0} # 0: 3a Persona, 1: Isométrica Diablo, 2: Chase Coche
var last_safe_pos: Vector3 = Vector3(0, 1.5, 18)
var mouse_captured: bool = false

func _ready() -> void:
\tadd_to_group("player")
\tif GameState.archetype == "trackmania":
\t\tcamera_mode = 2
\telif GameState.archetype == "diablo":
\t\tcamera_mode = 1
\t_apply_camera_mode()

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_RIGHT:
\t\tmouse_captured = event.pressed
\t\tInput.mouse_mode = Input.MOUSE_MODE_CAPTURED if mouse_captured else Input.MOUSE_MODE_VISIBLE
\telif event is InputEventMouseMotion and (mouse_captured or Input.mouse_mode == Input.MOUSE_MODE_CAPTURED):
\t\tyaw -= event.relative.x * 0.0045
\t\tpitch = clampf(pitch - event.relative.y * 0.0038, -1.15, 0.25)
\telif event.is_action_pressed("camera_toggle"):
\t\tcamera_mode = (camera_mode + 1) % 3
\t\t_apply_camera_mode()
\telif event.is_action_pressed("restart_level"):
\t\trespawn_checkpoint()

func _apply_camera_mode() -> void:
\tif not spring_arm:
\t\treturn
\tif camera_mode == 1:
\t\t# Vista isométrica táctica estilo Diablo
\t\tspring_arm.spring_length = 15.0
\t\tpitch = -0.82
\telif camera_mode == 2:
\t\t# Cámara Chase racing Circuito Turbo
\t\tspring_arm.spring_length = 8.2
\t\tpitch = -0.24
\telse:
\t\tspring_arm.spring_length = 6.8
\t\tpitch = -0.30

func apply_boost(duration: float, vertical_launch: float = 0.0) -> void:
\tboost_timer = maxf(boost_timer, duration)
\tcar_speed = maxf(car_speed, base_speed * 2.2 * boost_multiplier)
\tif vertical_launch > 0.0:
\t\tvelocity.y = maxf(velocity.y, vertical_launch)

func respawn_checkpoint() -> void:
\tglobal_position = last_safe_pos + Vector3(0, 1.0, 0)
\tvelocity = Vector3.ZERO
\tcar_speed = 0.0
\tGameState.emit_toast("Reaparición en último punto seguro")

func _physics_process(delta: float) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn

\tif not is_on_floor():
\t\tvelocity.y -= gravity * delta
\telse:
\t\tjumps_left = 2 if allow_double_jump else 1

\tif boost_timer > 0.0:
\t\tboost_timer -= delta

\tif GameState.archetype == "trackmania":
\t\t_process_vehicle(delta)
\telse:
\t\t_process_character(delta)

\tif spring_arm:
\t\tspring_arm.rotation.y = yaw if camera_mode != 1 else 0.0
\t\tspring_arm.rotation.x = pitch

\tmove_and_slide()

\tif global_position.y < -14.0:
\t\trespawn_checkpoint()

func _process_character(delta: float) -> void:
\tvar in_x := Input.get_axis("move_left", "move_right")
\tvar in_z := Input.get_axis("move_forward", "move_back")
\tvar basis_yaw := yaw if camera_mode != 1 else 0.0
\tvar forward := Vector3(-sin(basis_yaw), 0.0, -cos(basis_yaw))
\tvar right := Vector3(cos(basis_yaw), 0.0, -sin(basis_yaw))
\tvar dir := (right * in_x - forward * in_z).normalized()

\tvar sprint_mult := 1.45 if Input.is_action_pressed("sprint") else 1.0
\tvar target_speed := base_speed * sprint_mult
\tif dir.length() > 0.05:
\t\tvelocity.x = lerpf(velocity.x, dir.x * target_speed, clampf(12.0 * delta, 0.0, 1.0))
\t\tvelocity.z = lerpf(velocity.z, dir.z * target_speed, clampf(12.0 * delta, 0.0, 1.0))
\t\tvar target_rot := atan2(-dir.x, -dir.z)
\t\tif body_pivot:
\t\t\tbody_pivot.rotation.y = lerp_angle(body_pivot.rotation.y, target_rot, 10.0 * delta)
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0.0, 24.0 * delta)
\t\tvelocity.z = move_toward(velocity.z, 0.0, 24.0 * delta)

\tif Input.is_action_just_pressed("jump") and jumps_left > 0:
\t\tvelocity.y = jump_velocity
\t\tjumps_left -= 1

\tGameState.speed_kmh = Vector2(velocity.x, velocity.z).length() * 3.6

func _process_vehicle(delta: float) -> void:
\tvar throttle := Input.get_axis("move_back", "move_forward")
\tvar steer := Input.get_axis("move_right", "move_left")
\tvar turbo := boost_multiplier if (Input.is_action_pressed("sprint") or boost_timer > 0.0) else 1.0
\tvar max_spd := base_speed * 2.1 * turbo

\tif absf(throttle) > 0.05:
\t\tcar_speed = move_toward(car_speed, throttle * max_spd, 28.0 * turbo * delta)
\telse:
\t\tcar_speed = move_toward(car_speed, 0.0, 12.0 * delta)

\tvar turn_rate := 2.35 * (0.45 + minf(1.0, absf(car_speed) / 14.0))
\tif car_speed < -0.5:
\t\tsteer = -steer
\tyaw += steer * turn_rate * delta

\tvar forward := Vector3(-sin(yaw), 0.0, -cos(yaw))
\tvelocity.x = forward.x * car_speed
\tvelocity.z = forward.z * car_speed
\tif body_pivot:
\t\tbody_pivot.rotation.y = yaw
\t\tbody_pivot.rotation.z = lerpf(body_pivot.rotation.z, steer * 0.12, 8.0 * delta)

\tif Input.is_action_just_pressed("jump") and is_on_floor():
\t\tvelocity.y = jump_velocity * 0.72

\tGameState.speed_kmh = absf(car_speed) * 4.2
`;
}

function buildWorldBuilderGd(spec: Game3DSpec, archetype: GameWorldArchetype): string {
  const biome = GAME3D_BIOMES[spec.biome] || GAME3D_BIOMES.industrial;
  return `extends Node3D
## Construye el bioma procedural, plano de agua/lava, obstáculos e instancia el controlador de arquetipo.

const ARCHETYPE_SCRIPTS := {
\t"trackmania": "res://scripts/archetypes/trackmania_logic.gd",
\t"lego": "res://scripts/archetypes/lego_logic.gd",
\t"pokemon": "res://scripts/archetypes/pokemon_logic.gd",
\t"finalfantasy": "res://scripts/archetypes/finalfantasy_logic.gd",
\t"diablo": "res://scripts/archetypes/diablo_logic.gd",
\t"party": "res://scripts/archetypes/party_logic.gd",
\t"standard": "res://scripts/archetypes/sandbox_logic.gd"
}

func _ready() -> void:
\t_build_environment_props()
\t_spawn_custom_objects()
\t_mount_archetype_logic()

func _build_environment_props() -> void:
\tvar rng := RandomNumberGenerator.new()
\trng.seed = ${spec.seed || 17}
\tvar prop_color := ${hexToGodotColor(biome.propColor)}
\tvar accent_color := ${hexToGodotColor(biome.propAccent)}
\tvar prop_mat := StandardMaterial3D.new()
\tprop_mat.albedo_color = prop_color
\tprop_mat.roughness = 0.75

\tvar acc_mat := StandardMaterial3D.new()
\tacc_mat.albedo_color = accent_color
\tacc_mat.emission_enabled = true
\tacc_mat.emission = accent_color
\tacc_mat.emission_energy_multiplier = 0.45

\tvar span: float = float(GameState.game_config.get("worldSize", ${spec.worldSize})) * 0.45
\tfor i in range(28):
\t\tvar ang := float(i) / 28.0 * TAU
\t\tvar rad := rng.randf_range(span * 0.78, span * 1.08)
\t\tvar px := cos(ang) * rad
\t\tvar pz := sin(ang) * rad
\t\tvar pillar := MeshInstance3D.new()
\t\tvar mesh := BoxMesh.new()
\t\tvar h := rng.randf_range(3.5, 11.0)
\t\tmesh.size = Vector3(rng.randf_range(1.6, 3.2), h, rng.randf_range(1.6, 3.2))
\t\tpillar.mesh = mesh
\t\tpillar.material_override = prop_mat if i % 3 != 0 else acc_mat
\t\tpillar.position = Vector3(px, h * 0.5, pz)
\t\tadd_child(pillar)

${
  spec.waterEnabled
    ? `\tvar water := MeshInstance3D.new()
\tvar w_plane := PlaneMesh.new()
\tw_plane.size = Vector2(220, 220)
\twater.mesh = w_plane
\tvar w_mat := StandardMaterial3D.new()
\tw_mat.albedo_color = ${hexToGodotColor(biome.water)}
\tw_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
\tw_mat.albedo_color.a = 0.76
\twater.material_override = w_mat
\twater.position = Vector3(0, -0.35, 0)
\tadd_child(water)`
    : ""
}

func _spawn_custom_objects() -> void:
\tif not bool(GameState.game_config.get("includeCustomObjects", true)):
\t\treturn
\tfor item in GameState.world_objects:
\t\tvar body := StaticBody3D.new()
\t\tvar mesh_inst := MeshInstance3D.new()
\t\tvar col := CollisionShape3D.new()
\t\tvar kind: String = str(item.get("kind", "box"))
\t\tvar s: float = maxf(0.4, float(item.get("scale", 1.0)) * 1.45)

\t\tif kind == "sphere":
\t\t\tvar sm := SphereMesh.new()
\t\t\tsm.radius = 0.65 * s
\t\t\tsm.height = 1.3 * s
\t\t\tmesh_inst.mesh = sm
\t\t\tvar ss := SphereShape3D.new()
\t\t\tss.radius = 0.65 * s
\t\t\tcol.shape = ss
\t\telif kind == "cylinder" or kind == "cone":
\t\t\tvar cm := CylinderMesh.new()
\t\t\tcm.top_radius = 0.05 if kind == "cone" else 0.55 * s
\t\t\tcm.bottom_radius = 0.6 * s
\t\t\tcm.height = 1.4 * s
\t\t\tmesh_inst.mesh = cm
\t\t\tvar cs := CylinderShape3D.new()
\t\t\tcs.radius = 0.55 * s
\t\t\tcs.height = 1.4 * s
\t\t\tcol.shape = cs
\t\telse:
\t\t\tvar bm := BoxMesh.new()
\t\t\tbm.size = Vector3(1.1, 1.1, 1.1) * s
\t\t\tmesh_inst.mesh = bm
\t\t\tvar bs := BoxShape3D.new()
\t\t\tbs.size = Vector3(1.1, 1.1, 1.1) * s
\t\t\tcol.shape = bs

\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color.html(str(item.get("color", "#C8A464")))
\t\tmat.metallic = float(item.get("metalness", 0.35))
\t\tmat.roughness = float(item.get("roughness", 0.45))
\t\tmesh_inst.material_override = mat

\t\tbody.add_child(mesh_inst)
\t\tbody.add_child(col)
\t\tbody.position = Vector3(float(item.get("x", 0)) * 4.5, float(item.get("y", 0.6)) * 0.9 + 0.6, float(item.get("z", 0)) * 4.5)
\t\tbody.rotation = Vector3(float(item.get("rotX", 0)), float(item.get("rotY", 0)), float(item.get("rotZ", 0)))
\t\tadd_child(body)

func _mount_archetype_logic() -> void:
\tvar arch := GameState.archetype
\tvar script_path: String = str(ARCHETYPE_SCRIPTS.get(arch, ARCHETYPE_SCRIPTS["standard"]))
\tvar logic_node := Node3D.new()
\tlogic_node.name = "ArchetypeSystem"
\tvar scr := load(script_path)
\tif scr:
\t\tlogic_node.set_script(scr)
\tadd_child(logic_node)
`;
}

function buildTrackmaniaGd(logic: GameLogicConfig): string {
  return `extends Node3D
## Lógica Circuito Turbo PC: Pista con rampas stunt, pads turbo, checkpoints en orden, cronómetro y rivales IA.

var checkpoints: Array[Dictionary] = []
var active_cp_idx: int = 0
var boost_pads: Array[Vector3] = []
var rivals: Array[Dictionary] = []
var track_points: Array[Vector3] = [
\tVector3(0, 0, 24),
\tVector3(0, 0, 2),
\tVector3(-18, 0, -18),
\tVector3(0, 0, -32),
\tVector3(22, 0, -18),
\tVector3(18, 0, 10),
\tVector3(0, 0, 24)
]

func _ready() -> void:
\tGameState.total_laps = ${Math.max(1, logic.lapCount)}
\tGameState.objective_text = "Circuito Turbo: Pasa los aros amarillos en orden (%d vueltas)" % GameState.total_laps
\t_build_track_and_ramps()
\t_spawn_rivals(${Math.max(0, Math.min(6, logic.botCount))})
\tvar player := get_tree().get_first_node_in_group("player")
\tif player:
\t\tplayer.global_position = track_points[0] + Vector3(0, 1.2, 0)
\t\tplayer.last_safe_pos = player.global_position
\tGameState.emit_toast("¡Circuito Turbo Stunt GP! Usa Shift para Turbo y R para reaparecer")

func _build_track_and_ramps() -> void:
\tvar road_mat := StandardMaterial3D.new()
\troad_mat.albedo_color = Color(0.12, 0.14, 0.19)
\troad_mat.roughness = 0.85

\tvar turbo_mat := StandardMaterial3D.new()
\tturbo_mat.albedo_color = Color(0.15, 0.78, 0.98)
\tturbo_mat.emission_enabled = true
\tturbo_mat.emission = Color(0.15, 0.78, 0.98)
\tturbo_mat.emission_energy_multiplier = 1.2

\tvar ramp_mat := StandardMaterial3D.new()
\tramp_mat.albedo_color = Color(0.98, 0.55, 0.12)

\tfor i in range(track_points.size() - 1):
\t\tvar a := track_points[i]
\t\tvar b := track_points[i + 1]
\t\tvar seg_len := a.distance_to(b)
\t\tvar mid := (a + b) * 0.5
\t\tvar dir := (b - a).normalized()
\t\tvar yaw := atan2(-dir.x, -dir.z)

\t\tvar road := StaticBody3D.new()
\t\tvar mesh := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(8.5, 0.3, seg_len + 3.0)
\t\tmesh.mesh = bm
\t\tmesh.material_override = road_mat
\t\tvar col := CollisionShape3D.new()
\t\tvar bs := BoxShape3D.new()
\t\tbs.size = bm.size
\t\tcol.shape = bs
\t\troad.add_child(mesh)
\t\troad.add_child(col)
\t\troad.position = mid + Vector3(0, -0.1, 0)
\t\troad.rotation.y = yaw
\t\tadd_child(road)

\t\tif i % 2 == 1:
\t\t\tvar pad := MeshInstance3D.new()
\t\t\tvar pm := BoxMesh.new()
\t\t\tpm.size = Vector3(3.2, 0.16, 4.0)
\t\t\tpad.mesh = pm
\t\t\tpad.material_override = turbo_mat
\t\t\tpad.position = mid + Vector3(0, 0.08, 0)
\t\t\tpad.rotation.y = yaw
\t\t\tadd_child(pad)
\t\t\tboost_pads.append(mid)

\t\t\tvar ramp := StaticBody3D.new()
\t\t\tvar rm := MeshInstance3D.new()
\t\t\tvar rbox := BoxMesh.new()
\t\t\trbox.size = Vector3(6.5, 0.35, 5.0)
\t\t\trm.mesh = rbox
\t\t\trm.material_override = ramp_mat
\t\t\tvar rcol := CollisionShape3D.new()
\t\t\tvar rbs := BoxShape3D.new()
\t\t\trbs.size = rbox.size
\t\t\trcol.shape = rbs
\t\t\tramp.add_child(rm)
\t\t\tramp.add_child(rcol)
\t\t\tramp.position = mid + dir * 4.5 + Vector3(0, 0.55, 0)
\t\t\tramp.rotation.y = yaw
\t\t\tramp.rotation.x = 0.24
\t\t\tadd_child(ramp)

\t\tvar gate := MeshInstance3D.new()
\t\tvar tm := TorusMesh.new()
\t\ttm.inner_radius = 3.8
\t\ttm.outer_radius = 4.2
\t\tgate.mesh = tm
\t\tvar gmat := StandardMaterial3D.new()
\t\tgate.material_override = gmat
\t\tgate.position = b + Vector3(0, 3.6, 0)
\t\tgate.rotation.y = yaw
\t\tadd_child(gate)
\t\tcheckpoints.append({"pos": b, "mesh": gate, "mat": gmat})
\t_refresh_gate_colors()

func _refresh_gate_colors() -> void:
\tfor i in range(checkpoints.size()):
\t\tvar mat: StandardMaterial3D = checkpoints[i]["mat"]
\t\tvar is_next := (i == active_cp_idx)
\t\tmat.albedo_color = Color(0.98, 0.82, 0.14) if is_next else Color(0.25, 0.3, 0.42)
\t\tmat.emission_enabled = is_next
\t\tmat.emission = Color(0.98, 0.82, 0.14)

func _spawn_rivals(count: int) -> void:
\tvar colors := [Color(0.95, 0.25, 0.25), Color(0.2, 0.7, 0.98), Color(0.2, 0.9, 0.4)]
\tfor i in range(count):
\t\tvar car := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(1.8, 0.65, 3.4)
\t\tcar.mesh = bm
\t\tvar m := StandardMaterial3D.new()
\t\tm.albedo_color = colors[i % colors.size()]
\t\tcar.material_override = m
\t\tcar.position = track_points[0] + Vector3((i - 1) * 2.5, 0.5, 3.0)
\t\tadd_child(car)
\t\trivals.append({"node": car, "wp": 1, "speed": 17.5 + i * 2.1})

func _process(delta: float) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tGameState.lap_time_sec += delta
\tvar player := get_tree().get_first_node_in_group("player")
\tif player:
\t\tfor pad_pos in boost_pads:
\t\t\tif player.global_position.distance_to(pad_pos) < 3.4 and player.boost_timer <= 0.1:
\t\t\t\tplayer.apply_boost(1.5, 6.0)
\t\t\t\tGameState.score += 60
\t\t\t\tGameState.emit_toast("¡TURBO STUNT! +60 pts")
\t\tif checkpoints.size() > 0:
\t\t\tvar tgt: Vector3 = checkpoints[active_cp_idx]["pos"]
\t\t\tif Vector2(player.global_position.x - tgt.x, player.global_position.z - tgt.z).length() < 5.0:
\t\t\t\tplayer.last_safe_pos = tgt + Vector3(0, 1.0, 0)
\t\t\t\tGameState.score += 120
\t\t\t\tactive_cp_idx += 1
\t\t\t\tif active_cp_idx >= checkpoints.size():
\t\t\t\t\tactive_cp_idx = 0
\t\t\t\t\tif GameState.best_lap_sec <= 0.0 or GameState.lap_time_sec < GameState.best_lap_sec:
\t\t\t\t\t\tGameState.best_lap_sec = GameState.lap_time_sec
\t\t\t\t\tvar medal := "ORO" if GameState.lap_time_sec < 24.0 else ("PLATA" if GameState.lap_time_sec < 34.0 else "BRONCE")
\t\t\t\t\tGameState.emit_toast("¡Vuelta %d: %.2fs · Medalla %s!" % [GameState.lap, GameState.lap_time_sec, medal])
\t\t\t\t\tGameState.lap_time_sec = 0.0
\t\t\t\t\tif GameState.lap >= GameState.total_laps:
\t\t\t\t\t\tGameState.win_game("¡Meta Circuito Turbo completada! Mejor vuelta: %.2fs" % GameState.best_lap_sec)
\t\t\t\t\telse:
\t\t\t\t\t\tGameState.lap += 1
\t\t\t\t_refresh_gate_colors()
\t\tGameState.objective_text = "Vuelta %d/%d · Tiempo %.1fs · CP %d/%d" % [GameState.lap, GameState.total_laps, GameState.lap_time_sec, active_cp_idx + 1, checkpoints.size()]

\tfor rv in rivals:
\t\tvar node: MeshInstance3D = rv["node"]
\t\tvar wp_pos := track_points[rv["wp"] % track_points.size()]
\t\tvar delta_v := wp_pos - node.position
\t\tdelta_v.y = 0
\t\tif delta_v.length() < 2.2:
\t\t\trv["wp"] = (rv["wp"] + 1) % track_points.size()
\t\telse:
\t\t\tvar d := delta_v.normalized()
\t\t\tnode.position += d * rv["speed"] * delta
\t\t\tnode.rotation.y = atan2(-d.x, -d.z)
`;
}

function buildLegoGd(logic: GameLogicConfig): string {
  const snap = Math.max(0.5, logic.brickSnapSize ?? 1.0).toFixed(2);
  return `extends Node3D
## Lógica Lego World PC: Colocación exacta en rejilla con espigas (studs), 6 colores [1-6/Q],
## demolición con [X] y 3 Balizas Celestes de construcción en altura.

const LEGO_COLORS := [
\tColor(0.92, 0.22, 0.22),
\tColor(0.20, 0.50, 0.96),
\tColor(0.98, 0.80, 0.10),
\tColor(0.16, 0.78, 0.34),
\tColor(0.96, 0.45, 0.12),
\tColor(0.95, 0.96, 0.98)
]
const COLOR_NAMES := ["Rojo", "Azul", "Amarillo", "Verde", "Naranja", "Blanco"]

var snap_size: float = ${snap}
var placed_bricks: Array[StaticBody3D] = []
var beacons: Array[Dictionary] = []

func _ready() -> void:
\tGameState.objective_text = "Bloques: [Click/E] Poner bloque · [1-6/Q] Color · [X] Quitar · Sube a 3 Balizas"
\t_spawn_sky_beacons()
\t_spawn_starter_wall()
\tGameState.emit_toast("Forja de bloques lista: pulsa [Q] o [1-6] para cambiar de color")

func _spawn_starter_wall() -> void:
\tfor x in range(-3, 4):
\t\t_place_brick_at(Vector3(float(x) * snap_size, snap_size * 0.5, -4.0), x % LEGO_COLORS.size(), false)

func _spawn_sky_beacons() -> void:
\tvar spots := [Vector3(-8, 4.5, -6), Vector3(8, 8.5, -14), Vector3(0, 12.5, -22)]
\tfor s in spots:
\t\tvar pad := StaticBody3D.new()
\t\tvar pm := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(3.4, 0.5, 3.4)
\t\tpm.mesh = bm
\t\tvar col := CollisionShape3D.new()
\t\tvar bs := BoxShape3D.new()
\t\tbs.size = bm.size
\t\tcol.shape = bs
\t\tvar gem := MeshInstance3D.new()
\t\tvar sm := SphereMesh.new()
\t\tsm.radius = 0.65
\t\tgem.mesh = sm
\t\tvar gm := StandardMaterial3D.new()
\t\tgm.albedo_color = Color(0.15, 0.85, 0.98)
\t\tgm.emission_enabled = true
\t\tgm.emission = Color(0.15, 0.85, 0.98)
\t\tgem.material_override = gm
\t\tgem.position.y = 1.4
\t\tpad.add_child(pm)
\t\tpad.add_child(col)
\t\tpad.add_child(gem)
\t\tpad.position = s
\t\tadd_child(pad)
\t\tbeacons.append({"pos": s, "gem": gem, "done": false})

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event.is_action_pressed("cycle_color"):
\t\tGameState.selected_lego_idx = (GameState.selected_lego_idx + 1) % LEGO_COLORS.size()
\t\tGameState.emit_toast("Color de bloque: %s" % COLOR_NAMES[GameState.selected_lego_idx])
\tfor i in range(6):
\t\tif event.is_action_pressed("skill_%d" % (i + 1)):
\t\t\tGameState.selected_lego_idx = i
\t\t\tGameState.emit_toast("Color de bloque: %s" % COLOR_NAMES[i])
\tif event.is_action_pressed("interact") or event.is_action_pressed("attack"):
\t\t_build_in_front()
\telif event.is_action_pressed("remove_block"):
\t\t_remove_nearest_brick()

func _build_in_front() -> void:
\tif GameState.blocks_inventory <= 0:
\t\tGameState.emit_toast("Sin bloques: usa [X] para reciclar piezas")
\t\treturn
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tvar fwd := Vector3(-sin(player.yaw), 0.0, -cos(player.yaw))
\tvar raw_pos: Vector3 = player.global_position + fwd * 2.4
\tvar gx := roundf(raw_pos.x / snap_size) * snap_size
\tvar gz := roundf(raw_pos.z / snap_size) * snap_size
\tvar gy := maxf(snap_size * 0.5, roundf((player.global_position.y + 0.4) / snap_size) * snap_size + snap_size * 0.5)
\t_place_brick_at(Vector3(gx, gy, gz), GameState.selected_lego_idx, true)

func _place_brick_at(pos: Vector3, color_idx: int, count_cost: bool) -> void:
\tvar brick := StaticBody3D.new()
\tvar col := Color(LEGO_COLORS[color_idx % LEGO_COLORS.size()])
\tvar mat := StandardMaterial3D.new()
\tmat.albedo_color = col
\tmat.roughness = 0.28

\tvar base_mesh := MeshInstance3D.new()
\tvar bm := BoxMesh.new()
\tbm.size = Vector3(snap_size, snap_size, snap_size)
\tbase_mesh.mesh = bm
\tbase_mesh.material_override = mat
\tbrick.add_child(base_mesh)

\t# Espigas (Studs) superiores estilo LEGO
\tfor sx in [-0.22 * snap_size, 0.22 * snap_size]:
\t\tfor sz in [-0.22 * snap_size, 0.22 * snap_size]:
\t\t\tvar stud := MeshInstance3D.new()
\t\t\tvar cm := CylinderMesh.new()
\t\t\tcm.top_radius = 0.14 * snap_size
\t\t\tcm.bottom_radius = 0.14 * snap_size
\t\t\tcm.height = 0.14 * snap_size
\t\t\tstud.mesh = cm
\t\t\tstud.material_override = mat
\t\t\tstud.position = Vector3(sx, snap_size * 0.55, sz)
\t\t\tbrick.add_child(stud)

\tvar cshape := CollisionShape3D.new()
\tvar bs := BoxShape3D.new()
\tbs.size = bm.size
\tcshape.shape = bs
\tbrick.add_child(cshape)
\tbrick.position = pos
\tadd_child(brick)
\tplaced_bricks.append(brick)
\tif count_cost:
\t\tGameState.blocks_inventory -= 1
\t\tGameState.blocks_placed += 1
\t\tGameState.score += 25
\t\tGameState.stats_changed.emit()

func _remove_nearest_brick() -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player or placed_bricks.is_empty():
\t\treturn
\tvar best_idx := -1
\tvar best_d := 4.5
\tfor i in range(placed_bricks.size()):
\t\tvar d := player.global_position.distance_to(placed_bricks[i].global_position)
\t\tif d < best_d:
\t\t\tbest_d = d
\t\t\tbest_idx = i
\tif best_idx >= 0:
\t\tvar victim := placed_bricks[best_idx]
\t\tplaced_bricks.remove_at(best_idx)
\t\tvictim.queue_free()
\t\tGameState.blocks_inventory += 1
\t\tGameState.emit_toast("Bloque reciclado (+1 inventario)")

func _process(_delta: float) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tvar done_count := 0
\tfor b in beacons:
\t\tif not b["done"] and player.global_position.distance_to(b["pos"] + Vector3(0, 1.2, 0)) < 2.8:
\t\t\tb["done"] = true
\t\t\tb["gem"].visible = false
\t\t\tGameState.score += 350
\t\t\tGameState.emit_toast("¡Baliza conquistada! (+350 pts)", Color(0.2, 0.95, 0.5))
\t\tif b["done"]:
\t\t\tdone_count += 1
\tGameState.objective_text = "Bloques: Bloques %d | Balizas %d/%d" % [GameState.blocks_inventory, done_count, beacons.size()]
\tif done_count >= beacons.size():
\t\tGameState.win_game("¡Has completado la Torre de Bloques y todas las Balizas!")
`;
}

function buildPokemonGd(logic: GameLogicConfig): string {
  const capRate = (logic.captureRate ?? 0.68).toFixed(2);
  return `extends Node3D
## Lógica Criaturas 3D: Zonas salvajes, matriz elemental, captura [E], XP y evolución.

const SPECIES := [
\t{"name": "Pyrofox", "element": "fuego", "color": Color(0.95, 0.35, 0.15)},
\t{"name": "Aquafin", "element": "agua", "color": Color(0.18, 0.62, 0.96)},
\t{"name": "Verdant", "element": "planta", "color": Color(0.20, 0.80, 0.35)},
\t{"name": "Voltkit", "element": "electrico", "color": Color(0.98, 0.85, 0.15)},
\t{"name": "Geolith", "element": "roca", "color": Color(0.62, 0.55, 0.45)}
]

var wild_creatures: Array[Dictionary] = []
var shrine_pos: Vector3 = Vector3(0, 0.5, 10)
var base_capture_rate: float = ${capRate}

func _ready() -> void:
\tGameState.objective_text = "Criaturas: Debilita con [Click/F] y captura con [E] · Santuario en (0, 10)"
\t_spawn_healing_shrine()
\t_spawn_wild_creatures(8)
\tGameState.emit_toast("¡Mundo de Criaturas! Tu inicial es %s" % GameState.creatures_caught[0]["name"])

func _spawn_healing_shrine() -> void:
\tvar altar := MeshInstance3D.new()
\tvar cm := CylinderMesh.new()
\tcm.top_radius = 2.0
\tcm.bottom_radius = 2.2
\tcm.height = 0.4
\taltar.mesh = cm
\tvar mat := StandardMaterial3D.new()
\tmat.albedo_color = Color(0.2, 0.9, 0.5)
\tmat.emission_enabled = true
\tmat.emission = Color(0.2, 0.9, 0.5)
\taltar.material_override = mat
\taltar.position = shrine_pos
\tadd_child(altar)

func _spawn_wild_creatures(count: int) -> void:
\tvar rng := RandomNumberGenerator.new()
\trng.seed = 404
\tfor i in range(count):
\t\tvar sp: Dictionary = SPECIES[i % SPECIES.size()]
\t\tvar pos := Vector3(rng.randf_range(-24.0, 24.0), 1.0, rng.randf_range(-26.0, 4.0))
\t\tvar node := MeshInstance3D.new()
\t\tvar sm := SphereMesh.new()
\t\tsm.radius = 0.95
\t\tsm.height = 1.9
\t\tnode.mesh = sm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = sp["color"]
\t\tmat.emission_enabled = true
\t\tmat.emission = sp["color"]
\t\tmat.emission_energy_multiplier = 0.35
\t\tnode.material_override = mat
\t\tnode.position = pos
\t\tadd_child(node)
\t\twild_creatures.append({
\t\t\t"node": node,
\t\t\t"species": sp,
\t\t\t"hp": 100.0,
\t\t\t"max_hp": 100.0,
\t\t\t"alive": true,
\t\t\t"home": pos
\t\t})

func _type_multiplier(atk_el: String, def_el: String) -> float:
\tif atk_el == "fuego" and def_el == "planta": return 2.0
\tif atk_el == "agua" and def_el == "fuego": return 2.0
\tif atk_el == "planta" and def_el == "agua": return 2.0
\tif atk_el == "electrico" and def_el == "agua": return 2.0
\tif atk_el == def_el: return 0.75
\treturn 1.0

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event.is_action_pressed("attack"):
\t\t_attack_nearest()
\telif event.is_action_pressed("interact"):
\t\t_try_capture_or_heal()

func _attack_nearest() -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tvar active_el: String = str(GameState.creatures_caught[0].get("element", "fuego"))
\tfor c in wild_creatures:
\t\tif not c["alive"]:
\t\t\tcontinue
\t\tvar d := player.global_position.distance_to(c["node"].position)
\t\tif d < 6.0:
\t\t\tvar mult := _type_multiplier(active_el, c["species"]["element"])
\t\t\tvar dmg := 30.0 * mult * GameState.damage_mult
\t\t\tc["hp"] = maxf(5.0, c["hp"] - dmg)
\t\t\tvar tag := "¡Súper Efectivo!" if mult > 1.2 else "Impacto"
\t\t\tGameState.emit_toast("%s a %s (%d/%d HP)" % [tag, c["species"]["name"], int(c["hp"]), int(c["max_hp"])])
\t\t\treturn

func _try_capture_or_heal() -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tif player.global_position.distance_to(shrine_pos) < 3.6:
\t\tGameState.hp = GameState.max_hp
\t\tGameState.emit_toast("¡Equipo curado en el Santuario!", Color(0.2, 0.95, 0.5))
\t\tGameState.stats_changed.emit()
\t\treturn
\tfor c in wild_creatures:
\t\tif not c["alive"]:
\t\t\tcontinue
\t\tif player.global_position.distance_to(c["node"].position) < 5.5:
\t\t\tvar hp_factor := 1.0 - (c["hp"] / c["max_hp"])
\t\t\tvar chance := clampf(base_capture_rate * 0.65 + hp_factor * 0.55, 0.2, 0.96)
\t\t\tif randf() <= chance:
\t\t\t\tc["alive"] = false
\t\t\t\tc["node"].visible = false
\t\t\t\tvar entry := {"name": c["species"]["name"], "element": c["species"]["element"], "level": GameState.level + 1}
\t\t\t\tGameState.creatures_caught.append(entry)
\t\t\t\tGameState.score += 280
\t\t\t\tGameState.add_xp(110)
\t\t\t\tGameState.emit_toast("¡%s capturado! Equipo: %d" % [entry["name"], GameState.creatures_caught.size()], Color(0.2, 0.95, 0.5))
\t\t\t\tif GameState.creatures_caught.size() >= 6:
\t\t\t\t\tGameState.win_game("¡Maestro de Criaturas! Capturaste %d especies." % GameState.creatures_caught.size())
\t\t\telse:
\t\t\t\tGameState.emit_toast("¡%s escapó! Debilítala más con [Click/F]" % c["species"]["name"], Color(0.95, 0.3, 0.3))
\t\t\treturn

func _process(delta: float) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tGameState.objective_text = "Equipo: %d/6 criaturas · HP %d · Nivel %d" % [GameState.creatures_caught.size(), int(GameState.hp), GameState.level]
\tfor c in wild_creatures:
\t\tif not c["alive"]:
\t\t\tcontinue
\t\tvar n: MeshInstance3D = c["node"]
\t\tvar d := n.position.distance_to(player.global_position)
\t\tif d < 9.5 and d > 2.2:
\t\t\tvar dir := (player.global_position - n.position).normalized()
\t\t\tn.position += Vector3(dir.x, 0, dir.z) * 3.2 * delta
\t\telif d <= 2.2:
\t\t\tGameState.take_damage(8.0 * delta)
`;
}

function buildFinalFantasyGd(logic: GameLogicConfig): string {
  return `extends Node3D
## Lógica RPG por Turnos PC: Grupo de 3 Héroes, barra ATB (${logic.combatStyle.toUpperCase()}), MP, Magias [1-4],
## Tienda Mercader [E] y Jefe Final del Templo.

var enemies: Array[Dictionary] = []
var shop_pos: Vector3 = Vector3(-8, 0.5, 12)
var atb_gauge: float = 100.0

func _ready() -> void:
\tGameState.objective_text = "FF Saga: [1] ATB · [2] Piro+ · [3] Cura+ · [4] Límite · Tienda [E]"
\t_spawn_merchant()
\t_spawn_guardians(7)
\tGameState.emit_toast("¡Cristales del Alba! Tus 3 héroes están listos (%s)" % "${logic.combatStyle.toUpperCase()}")

func _spawn_merchant() -> void:
\tvar npc := MeshInstance3D.new()
\tvar cm := CapsuleMesh.new()
\tnpc.mesh = cm
\tvar mat := StandardMaterial3D.new()
\tmat.albedo_color = Color(0.95, 0.78, 0.25)
\tmat.emission_enabled = true
\tmat.emission = Color(0.95, 0.78, 0.25)
\tmat.emission_energy_multiplier = 0.4
\tnpc.material_override = mat
\tnpc.position = shop_pos + Vector3(0, 0.8, 0)
\tadd_child(npc)

func _spawn_guardians(count: int) -> void:
\tfor i in range(count):
\t\tvar is_boss := (i == count - 1)
\t\tvar ang := float(i) / float(count) * TAU
\t\tvar rad := 0.0 if is_boss else 16.0
\t\tvar pos := Vector3(0, 1.8, -22) if is_boss else Vector3(cos(ang) * rad, 1.1, sin(ang) * rad - 6.0)
\t\tvar m := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(2.8, 3.6, 2.8) if is_boss else Vector3(1.3, 2.0, 1.3)
\t\tm.mesh = bm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.65, 0.18, 0.95) if is_boss else Color(0.85, 0.25, 0.25)
\t\tm.material_override = mat
\t\tm.position = pos
\t\tadd_child(m)
\t\tenemies.append({"node": m, "hp": 380.0 if is_boss else 95.0, "max_hp": 380.0 if is_boss else 95.0, "boss": is_boss, "alive": true})

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event.is_action_pressed("skill_1") or event.is_action_pressed("attack"):
\t\t_cast_skill(0)
\telif event.is_action_pressed("skill_2"):
\t\t_cast_skill(1)
\telif event.is_action_pressed("skill_3"):
\t\t_cast_skill(2)
\telif event.is_action_pressed("skill_4"):
\t\t_cast_skill(3)
\telif event.is_action_pressed("interact"):
\t\t_visit_shop()

func _visit_shop() -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tif player.global_position.distance_to(shop_pos) < 4.2:
\t\tGameState.hp = GameState.max_hp
\t\tGameState.mp = GameState.max_mp
\t\tif GameState.gold >= 80:
\t\t\tGameState.gold -= 80
\t\t\tGameState.damage_mult += 0.25
\t\t\tGameState.emit_toast("Mercader Cid: ¡Arma Forjada (+25%% ATK) y grupo curado!")
\t\telse:
\t\t\tGameState.emit_toast("Posada gratis: HP y MP del grupo restaurados")
\t\tGameState.stats_changed.emit()

func _cast_skill(slot: int) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tif atb_gauge < 35.0 and slot != 0:
\t\tGameState.emit_toast("Barra ATB cargando (%d%%)" % int(atb_gauge))
\t\treturn
\tif slot == 0:
\t\t_hit_enemies(player.global_position, 6.0, 48.0 * GameState.damage_mult)
\t\tatb_gauge = maxf(0.0, atb_gauge - 35.0)
\t\tGameState.emit_toast("ATB · ¡Corte de Paladín!")
\telif slot == 1:
\t\tif GameState.mp < 20.0:
\t\t\tGameState.emit_toast("MP insuficiente (20 MP)")
\t\t\treturn
\t\tGameState.mp -= 20.0
\t\tatb_gauge = maxf(0.0, atb_gauge - 50.0)
\t\t_hit_enemies(player.global_position, 9.5, 85.0 * GameState.damage_mult)
\t\tGameState.emit_toast("Maga Lyra · ¡Piro+ Arcano! (-20 MP)", Color(0.98, 0.5, 0.15))
\telif slot == 2:
\t\tif GameState.mp < 25.0:
\t\t\tGameState.emit_toast("MP insuficiente (25 MP)")
\t\t\treturn
\t\tGameState.mp -= 25.0
\t\tGameState.hp = minf(GameState.max_hp, GameState.hp + 55.0)
\t\tGameState.emit_toast("Clériga Iris · ¡Cura+ de Grupo! (+55 HP)", Color(0.25, 0.95, 0.5))
\telse:
\t\tif GameState.skill_cooldowns[3] > 0.0:
\t\t\tGameState.emit_toast("Límite recargando: %.1fs" % GameState.skill_cooldowns[3])
\t\t\treturn
\t\tGameState.skill_cooldowns[3] = 8.0
\t\t_hit_enemies(player.global_position, 13.0, 140.0 * GameState.damage_mult)
\t\tGameState.emit_toast("LÍMITE · ¡Omnicorte del Cristal!", Color(1.0, 0.85, 0.2))
\tGameState.stats_changed.emit()

func _hit_enemies(origin: Vector3, radius: float, dmg: float) -> void:
\tvar alive_left := 0
\tfor en in enemies:
\t\tif not en["alive"]:
\t\t\tcontinue
\t\tif origin.distance_to(en["node"].position) <= radius:
\t\t\ten["hp"] -= dmg
\t\t\tif en["hp"] <= 0.0:
\t\t\t\ten["alive"] = false
\t\t\t\ten["node"].visible = false
\t\t\t\tGameState.gold += 100 if en["boss"] else 45
\t\t\t\tGameState.score += 450 if en["boss"] else 140
\t\t\t\tGameState.add_xp(160 if en["boss"] else 75)
\t\t\t\tcontinue
\t\talive_left += 1
\tif alive_left == 0:
\t\tGameState.win_game("¡Victoria RPG por Turnos! Todos los guardianes y el Jefe han caído.")

func _process(delta: float) -> void:
\tatb_gauge = minf(100.0, atb_gauge + 38.0 * delta)
\tGameState.mp = minf(GameState.max_mp, GameState.mp + 3.5 * delta)
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tvar alive := 0
\tfor en in enemies:
\t\tif not en["alive"]:
\t\t\tcontinue
\t\talive += 1
\t\tvar n: MeshInstance3D = en["node"]
\t\tvar d := n.position.distance_to(player.global_position)
\t\tif d < 14.0 and d > 2.2:
\t\t\tvar dir := (player.global_position - n.position).normalized()
\t\t\tn.position += Vector3(dir.x, 0, dir.z) * (4.0 if en["boss"] else 4.8) * delta
\t\telif d <= 2.2:
\t\t\tGameState.take_damage((18.0 if en["boss"] else 10.0) * delta)
\tGameState.objective_text = "ATB %d%% · MP %d · Oro %d · Hostiles %d" % [int(atb_gauge), int(GameState.mp), GameState.gold, alive]
`;
}

function buildDiabloGd(logic: GameLogicConfig): string {
  const eliteChance = (logic.eliteChance ?? 0.35).toFixed(2);
  const lootRate = (logic.lootDropRate ?? 0.65).toFixed(2);
  return `extends Node3D
## Lógica ARPG del Abismo PC: Cámara isométrica, hordas y Élites, 4 Skills con Cooldown [1-4],
## Loot por rareza (Común a Legendario) y Señor del Abismo.

const TIERS := ["Común", "Raro", "Épico", "Legendario", "Mítico"]

var monsters: Array[Dictionary] = []
var loot_orbs: Array[Dictionary] = []
var wave: int = 1
var tier_idx: int = 0

func _ready() -> void:
\tGameState.objective_text = "ARPG del Abismo: [1] Torbellino · [2] Nova · [3] Salto · [4] Poción · Recoge Loot"
\t_spawn_dungeon_wave(10)
\tGameState.emit_toast("¡Abismo Infernal! Usa 1-4 para Skills y recoge botín brillante")

func _spawn_dungeon_wave(count: int) -> void:
\tvar rng := RandomNumberGenerator.new()
\trng.seed = 666 + wave * 31
\tfor i in range(count):
\t\tvar is_elite := randf() < ${eliteChance}
\t\tvar ang := rng.randf_range(0.0, TAU)
\t\tvar rad := rng.randf_range(12.0, 26.0)
\t\tvar pos := Vector3(cos(ang) * rad, 1.0, sin(ang) * rad)
\t\tvar m := MeshInstance3D.new()
\t\tvar cm := CapsuleMesh.new()
\t\tcm.radius = 0.7 if is_elite else 0.48
\t\tcm.height = 2.2 if is_elite else 1.65
\t\tm.mesh = cm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.98, 0.75, 0.15) if is_elite else Color(0.78, 0.18, 0.18)
\t\tmat.emission_enabled = is_elite
\t\tmat.emission = Color(0.98, 0.65, 0.1)
\t\tm.material_override = mat
\t\tm.position = pos
\t\tadd_child(m)
\t\tmonsters.append({"node": m, "hp": 140.0 if is_elite else 65.0, "elite": is_elite, "alive": true})

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event.is_action_pressed("attack") or event.is_action_pressed("skill_1"):
\t\t_use_skill(0)
\telif event.is_action_pressed("skill_2"):
\t\t_use_skill(1)
\telif event.is_action_pressed("skill_3"):
\t\t_use_skill(2)
\telif event.is_action_pressed("skill_4"):
\t\t_use_skill(3)

func _use_skill(slot: int) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tif GameState.skill_cooldowns[slot] > 0.0:
\t\tGameState.emit_toast("Cooldown [%d]: %.1fs" % [slot + 1, GameState.skill_cooldowns[slot]])
\t\treturn
\tif slot == 0:
\t\tGameState.skill_cooldowns[0] = 0.65
\t\t_aoe_damage(player.global_position, 5.2, 58.0 * GameState.damage_mult)
\telif slot == 1:
\t\tGameState.skill_cooldowns[1] = 3.2
\t\t_aoe_damage(player.global_position, 9.0, 95.0 * GameState.damage_mult)
\t\tGameState.emit_toast("¡Nova de Fuego!", Color(0.98, 0.45, 0.12))
\telif slot == 2:
\t\tGameState.skill_cooldowns[2] = 4.0
\t\tplayer.apply_boost(0.8, 8.5)
\t\t_aoe_damage(player.global_position, 6.5, 75.0 * GameState.damage_mult)
\t\tGameState.emit_toast("¡Salto Sísmico!", Color(0.25, 0.85, 0.98))
\telse:
\t\tGameState.skill_cooldowns[3] = 7.0
\t\tGameState.hp = minf(GameState.max_hp, GameState.hp + 60.0)
\t\tGameState.emit_toast("Frasco Vital (+60 HP)", Color(0.95, 0.25, 0.25))
\tGameState.stats_changed.emit()

func _aoe_damage(origin: Vector3, radius: float, dmg: float) -> void:
\tfor m in monsters:
\t\tif not m["alive"]:
\t\t\tcontinue
\t\tif origin.distance_to(m["node"].position) <= radius:
\t\t\tm["hp"] -= dmg
\t\t\tif m["hp"] <= 0.0:
\t\t\t\tm["alive"] = false
\t\t\t\tm["node"].visible = false
\t\t\t\tGameState.score += 240 if m["elite"] else 100
\t\t\t\tGameState.add_xp(100 if m["elite"] else 45)
\t\t\t\tif m["elite"] or randf() < ${lootRate}:
\t\t\t\t\t_spawn_loot_orb(m["node"].position)

func _spawn_loot_orb(pos: Vector3) -> void:
\tvar orb := MeshInstance3D.new()
\tvar sm := SphereMesh.new()
\tsm.radius = 0.45
\torb.mesh = sm
\tvar mat := StandardMaterial3D.new()
\tmat.albedo_color = Color(0.98, 0.65, 0.1)
\tmat.emission_enabled = true
\tmat.emission = Color(0.98, 0.65, 0.1)
\tmat.emission_energy_multiplier = 1.4
\torb.material_override = mat
\torb.position = pos + Vector3(0, 0.4, 0)
\tadd_child(orb)
\tloot_orbs.append({"node": orb, "taken": false})

func _process(delta: float) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tfor l in loot_orbs:
\t\tif not l["taken"] and player.global_position.distance_to(l["node"].position) < 2.4:
\t\t\tl["taken"] = true
\t\t\tl["node"].visible = false
\t\t\ttier_idx = mini(TIERS.size() - 1, tier_idx + 1)
\t\t\tGameState.loot_tier = TIERS[tier_idx]
\t\t\tGameState.damage_mult += 0.18
\t\t\tGameState.score += 180
\t\t\tGameState.emit_toast("¡Botín [%s] equipado! (+18%% Daño)" % GameState.loot_tier, Color(0.98, 0.72, 0.15))

\tvar alive := 0
\tfor m in monsters:
\t\tif not m["alive"]:
\t\t\tcontinue
\t\talive += 1
\t\tvar n: MeshInstance3D = m["node"]
\t\tvar d := n.position.distance_to(player.global_position)
\t\tif d > 1.8:
\t\t\tvar dir := (player.global_position - n.position).normalized()
\t\t\tn.position += Vector3(dir.x, 0, dir.z) * (5.2 if m["elite"] else 4.3) * delta
\t\telse:
\t\t\tGameState.take_damage((16.0 if m["elite"] else 9.0) * delta)

\tGameState.objective_text = "Oleada %d/3 · Botín: %s · Hostiles %d" % [wave, GameState.loot_tier, alive]
\tif alive == 0:
\t\tif wave >= 3:
\t\t\tGameState.win_game("¡Abismo purgado! Equipo final [%s]" % GameState.loot_tier)
\t\telse:
\t\t\twave += 1
\t\t\t_spawn_dungeon_wave(10 + wave * 3)
\t\t\tGameState.emit_toast("¡Oleada %d del Abismo!" % wave)
`;
}

function buildPartyGd(logic: GameLogicConfig): string {
  const bots = Math.max(1, Math.min(6, logic.botCount ?? 3));
  const rounds = Math.max(1, Math.min(6, logic.roundCount ?? 3));
  return `extends Node3D
## Lógica Party Royale 3D PC: ${rounds} Rondas con Aros Corona, Barras Giratorias y ${bots} Bots IA en podio en vivo.

var rings: Array[Dictionary] = []
var sweepers: Array[MeshInstance3D] = []
var ai_bots: Array[Dictionary] = []
var round_timer: float = 35.0
var player_rings: int = 0

func _ready() -> void:
\tGameState.total_rounds = ${rounds}
\tGameState.objective_text = "PARTY 3D: Salta las barras, recoge Aros Dorados y gana a los Bots IA"
\t_spawn_sweepers()
\t_spawn_rings(14)
\t_spawn_bots(${bots})
\tGameState.emit_toast("¡MEGA PARTY 3D! Ronda 1/${rounds}")

func _spawn_sweepers() -> void:
\tfor i in range(2):
\t\tvar bar := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(26.0, 0.7, 0.7)
\t\tbar.mesh = bm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.95, 0.25, 0.45)
\t\tmat.emission_enabled = true
\t\tmat.emission = Color(0.95, 0.25, 0.45)
\t\tbar.material_override = mat
\t\tbar.position = Vector3(0, 0.85, 0)
\t\tbar.rotation.y = float(i) * PI * 0.5
\t\tadd_child(bar)
\t\tsweepers.append(bar)

func _spawn_rings(count: int) -> void:
\tfor r in rings:
\t\tif is_instance_valid(r["node"]):
\t\t\tr["node"].queue_free()
\trings.clear()
\tvar rng := RandomNumberGenerator.new()
\trng.seed = 900 + GameState.round_num * 17
\tfor i in range(count):
\t\tvar pos := Vector3(rng.randf_range(-18.0, 18.0), 1.3, rng.randf_range(-18.0, 18.0))
\t\tvar node := MeshInstance3D.new()
\t\tvar tm := TorusMesh.new()
\t\ttm.inner_radius = 0.75
\t\ttm.outer_radius = 1.05
\t\tnode.mesh = tm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.98, 0.82, 0.15)
\t\tmat.emission_enabled = true
\t\tmat.emission = Color(0.98, 0.82, 0.15)
\t\tnode.material_override = mat
\t\tnode.position = pos
\t\tadd_child(node)
\t\trings.append({"node": node, "pos": pos, "taken": false})

func _spawn_bots(count: int) -> void:
\tvar cols := [Color(0.2, 0.85, 0.98), Color(0.96, 0.4, 0.75), Color(0.35, 0.95, 0.45)]
\tfor i in range(count):
\t\tvar bot := MeshInstance3D.new()
\t\tvar cm := CapsuleMesh.new()
\t\tbot.mesh = cm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = cols[i % cols.size()]
\t\tbot.material_override = mat
\t\tbot.position = Vector3((i - 1) * 4.5, 1.0, -8.0)
\t\tadd_child(bot)
\t\tai_bots.append({"name": "Bot %d" % (i + 1), "node": bot, "score": 0, "speed": 7.8 + float(i) * 0.8})

func _process(delta: float) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tround_timer -= delta
\tfor sw in sweepers:
\t\tsw.rotation.y += (1.1 + GameState.round_num * 0.25) * delta

\tvar player := get_tree().get_first_node_in_group("player")
\tif player:
\t\tfor r in rings:
\t\t\tif r["taken"]:
\t\t\t\tcontinue
\t\t\tr["node"].rotation.y += 2.2 * delta
\t\t\tif player.global_position.distance_to(r["pos"]) < 2.3:
\t\t\t\tr["taken"] = true
\t\t\t\tr["node"].visible = false
\t\t\t\tplayer_rings += 1
\t\t\t\tGameState.score += 150
\t\t\t\tGameState.emit_toast("¡Aro Corona! +150 pts")

\t# IA de bots buscando el aro disponible más cercano
\tvar remaining := 0
\tfor b in ai_bots:
\t\tvar bnode: MeshInstance3D = b["node"]
\t\tvar best_r = null
\t\tvar best_d := 9999.0
\t\tfor r in rings:
\t\t\tif not r["taken"]:
\t\t\t\tvar d := bnode.position.distance_to(r["pos"])
\t\t\t\tif d < best_d:
\t\t\t\t\tbest_d = d
\t\t\t\t\tbest_r = r
\t\tif best_r != null:
\t\t\tvar dir: Vector3 = (best_r["pos"] - bnode.position).normalized()
\t\t\tbnode.position += Vector3(dir.x, 0, dir.z) * b["speed"] * delta
\t\t\tif best_d < 1.8:
\t\t\t\tbest_r["taken"] = true
\t\t\t\tbest_r["node"].visible = false
\t\t\t\tb["score"] += 120

\tfor r in rings:
\t\tif not r["taken"]:
\t\t\tremaining += 1

\tvar rank := 1
\tfor b in ai_bots:
\t\tif int(b["score"]) > GameState.score:
\t\t\trank += 1
\tGameState.objective_text = "Ronda %d/%d (%ds) · Puesto %dº/%d · Aros %d" % [GameState.round_num, GameState.total_rounds, int(maxf(0.0, round_timer)), rank, ai_bots.size() + 1, remaining]

\tif remaining == 0 or round_timer <= 0.0:
\t\tif GameState.round_num >= GameState.total_rounds:
\t\t\tGameState.win_game("¡Campeonato Party Finalizado! Puesto final: %dº con %d pts" % [rank, GameState.score])
\t\telse:
\t\t\tGameState.round_num += 1
\t\t\tround_timer = 35.0
\t\t\t_spawn_rings(14)
\t\t\tGameState.emit_toast("¡Ronda %d/%d!" % [GameState.round_num, GameState.total_rounds])
`;
}

function buildSandboxGd(spec: Game3DSpec): string {
  return `extends Node3D
## Controlador general Godot 4 PC para el modo "${spec.mode}":
## Orbes de energía, patrullas enemigas, disparo [Click/F] y Portal de Extracción.

var orbs: Array[Dictionary] = []
var enemies: Array[Dictionary] = []
var portal_node: MeshInstance3D = null
var portal_pos: Vector3 = Vector3(0, 1.5, -24)

func _ready() -> void:
\tGameState.objective_text = "Recoge orbes, derrota hostiles [Click/F] y cruza el Portal Norte"
\t_spawn_orbs(${Math.max(4, spec.collectibleCount || 12)})
\t_spawn_enemies(${Math.max(0, spec.enemyCount || 6)})
\t_spawn_portal()

func _spawn_orbs(count: int) -> void:
\tvar rng := RandomNumberGenerator.new()
\trng.seed = ${spec.seed || 17} + 55
\tfor i in range(count):
\t\tvar orb := MeshInstance3D.new()
\t\tvar sm := SphereMesh.new()
\t\tsm.radius = 0.45
\t\torb.mesh = sm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.98, 0.80, 0.25)
\t\tmat.emission_enabled = true
\t\tmat.emission = Color(0.98, 0.80, 0.25)
\t\torb.material_override = mat
\t\tvar pos := Vector3(rng.randf_range(-24.0, 24.0), 1.0, rng.randf_range(-24.0, 16.0))
\t\torb.position = pos
\t\tadd_child(orb)
\t\torbs.append({"node": orb, "pos": pos, "taken": false})

func _spawn_enemies(count: int) -> void:
\tvar rng := RandomNumberGenerator.new()
\trng.seed = ${spec.seed || 17} + 99
\tfor i in range(count):
\t\tvar m := MeshInstance3D.new()
\t\tvar bm := BoxMesh.new()
\t\tbm.size = Vector3(1.2, 1.8, 1.2)
\t\tm.mesh = bm
\t\tvar mat := StandardMaterial3D.new()
\t\tmat.albedo_color = Color(0.88, 0.24, 0.24)
\t\tm.material_override = mat
\t\tvar pos := Vector3(rng.randf_range(-22.0, 22.0), 1.0, rng.randf_range(-24.0, 4.0))
\t\tm.position = pos
\t\tadd_child(m)
\t\tenemies.append({"node": m, "hp": 80.0, "alive": true})

func _spawn_portal() -> void:
\tportal_node = MeshInstance3D.new()
\tvar tm := TorusMesh.new()
\ttm.inner_radius = 1.6
\ttm.outer_radius = 2.1
\tportal_node.mesh = tm
\tvar mat := StandardMaterial3D.new()
\tmat.albedo_color = Color(0.2, 0.85, 0.98)
\tmat.emission_enabled = true
\tmat.emission = Color(0.2, 0.85, 0.98)
\tportal_node.material_override = mat
\tportal_node.position = portal_pos
\tadd_child(portal_node)

func _unhandled_input(event: InputEvent) -> void:
\tif GameState.is_paused or GameState.is_game_over:
\t\treturn
\tif event.is_action_pressed("attack"):
\t\tvar player := get_tree().get_first_node_in_group("player")
\t\tif not player:
\t\t\treturn
\t\tfor en in enemies:
\t\t\tif en["alive"] and player.global_position.distance_to(en["node"].position) < 9.0:
\t\t\t\ten["hp"] -= 45.0
\t\t\t\tif en["hp"] <= 0.0:
\t\t\t\t\ten["alive"] = false
\t\t\t\t\ten["node"].visible = false
\t\t\t\t\tGameState.score += 120
\t\t\t\t\tGameState.emit_toast("¡Objetivo neutralizado! +120 pts")
\t\t\t\tbreak

func _process(delta: float) -> void:
\tvar player := get_tree().get_first_node_in_group("player")
\tif not player:
\t\treturn
\tvar orbs_done := 0
\tfor o in orbs:
\t\tif not o["taken"] and player.global_position.distance_to(o["pos"]) < 2.2:
\t\t\to["taken"] = true
\t\t\to["node"].visible = false
\t\t\tGameState.score += 100
\t\t\tGameState.stats_changed.emit()
\t\tif o["taken"]:
\t\t\torbs_done += 1

\tvar alive := 0
\tfor en in enemies:
\t\tif not en["alive"]:
\t\t\tcontinue
\t\talive += 1
\t\tvar d := en["node"].position.distance_to(player.global_position)
\t\tif d < 12.0 and d > 1.8:
\t\t\tvar dir: Vector3 = (player.global_position - en["node"].position).normalized()
\t\t\ten["node"].position += Vector3(dir.x, 0, dir.z) * 4.2 * delta
\t\telif d <= 1.8:
\t\t\tGameState.take_damage(10.0 * delta)

\tGameState.objective_text = "Orbes %d/%d · Hostiles %d · Portal al Norte" % [orbs_done, orbs.size(), alive]
\tif portal_node and player.global_position.distance_to(portal_pos) < 2.6:
\t\tGameState.win_game("¡Misión completada con %d puntos!" % GameState.score)
`;
}

function buildHudControllerGd(): string {
  return `extends CanvasLayer
## HUD Dinámico en Godot 4: Barra de estado superior, barra de skills/acciones, toasts y menú Pausa [Esc].

var stats_label: Label
var obj_label: Label
var toast_label: Label
var toast_timer: float = 0.0
var pause_panel: PanelContainer
var end_panel: PanelContainer
var end_label: Label

func _ready() -> void:
\tprocess_mode = Node.PROCESS_MODE_ALWAYS
\t_build_ui()
\tGameState.stats_changed.connect(_refresh_hud)
\tGameState.toast_emitted.connect(_on_toast)
\tGameState.game_ended.connect(_on_game_ended)
\t_refresh_hud()

func _unhandled_input(event: InputEvent) -> void:
\tif event.is_action_pressed("pause_menu") and not GameState.is_game_over:
\t\tGameState.is_paused = not GameState.is_paused
\t\tpause_panel.visible = GameState.is_paused
\t\tInput.mouse_mode = Input.MOUSE_MODE_VISIBLE if GameState.is_paused else Input.MOUSE_MODE_VISIBLE

func _build_ui() -> void:
\tvar root := Control.new()
\troot.set_anchors_preset(Control.PRESET_FULL_RECT)
\troot.mouse_filter = Control.MOUSE_FILTER_IGNORE
\tadd_child(root)

\tvar top_bar := PanelContainer.new()
\ttop_bar.set_anchors_preset(Control.PRESET_TOP_WIDE)
\ttop_bar.offset_left = 16
\ttop_bar.offset_top = 12
\ttop_bar.offset_right = -16
\ttop_bar.offset_bottom = 68
\troot.add_child(top_bar)

\tvar vbox := VBoxContainer.new()
\ttop_bar.add_child(vbox)

\tstats_label = Label.new()
\tstats_label.text = "HP 100 | PTS 0"
\tvbox.add_child(stats_label)

\tobj_label = Label.new()
\tobj_label.text = "Objetivo..."
\tvbox.add_child(obj_label)

\ttoast_label = Label.new()
\ttoast_label.set_anchors_preset(Control.PRESET_CENTER_TOP)
\ttoast_label.offset_top = 84
\ttoast_label.offset_left = -280
\ttoast_label.offset_right = 280
\ttoast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
\ttoast_label.visible = false
\troot.add_child(toast_label)

\tpause_panel = PanelContainer.new()
\tpause_panel.set_anchors_preset(Control.PRESET_CENTER)
\tpause_panel.custom_minimum_size = Vector2(360, 220)
\tpause_panel.visible = false
\troot.add_child(pause_panel)

\tvar pv := VBoxContainer.new()
\tpause_panel.add_child(pv)
\tvar ptitle := Label.new()
\tptitle.text = "PAUSA · PROYECTO PC"
\tptitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
\tpv.add_child(ptitle)

\tvar b_resume := Button.new()
\tb_resume.text = "Reanudar"
\tb_resume.pressed.connect(func():
\t\tGameState.is_paused = false
\t\tpause_panel.visible = false
\t)
\tpv.add_child(b_resume)

\tvar b_save := Button.new()
\tb_save.text = "Guardar Partida (user://savegame.json)"
\tb_save.pressed.connect(func(): GameState.save_game())
\tpv.add_child(b_save)

\tvar b_menu := Button.new()
\tb_menu.text = "Volver al Menú Principal"
\tb_menu.pressed.connect(func(): get_tree().change_scene_to_file("res://scenes/MainMenu.tscn"))
\tpv.add_child(b_menu)

\tend_panel = PanelContainer.new()
\tend_panel.set_anchors_preset(Control.PRESET_CENTER)
\tend_panel.custom_minimum_size = Vector2(440, 200)
\tend_panel.visible = false
\troot.add_child(end_panel)

\tvar ev := VBoxContainer.new()
\tend_panel.add_child(ev)
\tend_label = Label.new()
\tend_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
\tend_label.autowrap_mode = TextServer.AUTOWRAP_WORD
\tev.add_child(end_label)

\tvar b_retry := Button.new()
\tb_retry.text = "Jugar Otra Vez"
\tb_retry.pressed.connect(func():
\t\tGameState.reset_run()
\t\tget_tree().reload_current_scene()
\t)
\tev.add_child(b_retry)

func _on_toast(msg: String, accent: Color) -> void:
\ttoast_label.text = msg
\ttoast_label.modulate = accent
\ttoast_label.visible = true
\ttoast_timer = 3.2

func _on_game_ended(won: bool, summary: String) -> void:
\tInput.mouse_mode = Input.MOUSE_MODE_VISIBLE
\tend_label.text = ("¡VICTORIA!\\n\\n" if won else "DERROTA\\n\\n") + summary
\tend_panel.visible = true

func _process(delta: float) -> void:
\tif toast_timer > 0.0:
\t\ttoast_timer -= delta
\t\tif toast_timer <= 0.0:
\t\t\ttoast_label.visible = false
\t_refresh_hud()

func _refresh_hud() -> void:
\tif stats_label:
\t\tstats_label.text = "%s | HP %d/%d | Nivel %d | PTS %d | %.0f km/h" % [
\t\t\tGameState.archetype.to_upper(),
\t\t\tint(GameState.hp),
\t\t\tint(GameState.max_hp),
\t\t\tGameState.level,
\t\t\tGameState.score,
\t\t\tGameState.speed_kmh
\t\t]
\tif obj_label:
\t\tobj_label.text = GameState.objective_text
`;
}

function buildWorldTscn(spec: Game3DSpec): string {
  const biome = GAME3D_BIOMES[spec.biome] || GAME3D_BIOMES.industrial;
  const span = Math.max(120, Math.round((spec.worldSize || 96) * 1.4));
  return `[gd_scene load_steps=11 format=3]

[ext_resource type="Script" path="res://scripts/player_controller.gd" id="1_player"]
[ext_resource type="Script" path="res://scripts/world_builder.gd" id="2_world"]
[ext_resource type="Script" path="res://scripts/hud_controller.gd" id="3_hud"]

[sub_resource type="ProceduralSkyMaterial" id="ProceduralSkyMaterial_1"]
sky_top_color = ${hexToGodotColor(biome.skyTop)}
sky_horizon_color = ${hexToGodotColor(biome.skyHorizon)}
ground_bottom_color = ${hexToGodotColor(biome.groundLow)}
ground_horizon_color = ${hexToGodotColor(biome.skyHorizon)}

[sub_resource type="Sky" id="Sky_1"]
sky_material = SubResource("ProceduralSkyMaterial_1")

[sub_resource type="Environment" id="Environment_1"]
background_mode = 2
sky = SubResource("Sky_1")
ambient_light_source = 2
ambient_light_color = ${hexToGodotColor(biome.hemiSky)}
ambient_light_energy = 0.55
fog_enabled = true
fog_light_color = ${hexToGodotColor(biome.fog)}
fog_density = 0.008

[sub_resource type="BoxMesh" id="BoxMesh_ground"]
size = Vector3(${span}, 1, ${span})

[sub_resource type="StandardMaterial3D" id="StandardMaterial3D_ground"]
albedo_color = ${hexToGodotColor(biome.groundMid)}
roughness = 0.88

[sub_resource type="BoxShape3D" id="BoxShape3D_ground"]
size = Vector3(${span}, 1, ${span})

[sub_resource type="CapsuleShape3D" id="CapsuleShape3D_player"]
radius = 0.45
height = 1.7

[sub_resource type="CapsuleMesh" id="CapsuleMesh_player"]
radius = 0.42
height = 1.6

[node name="World" type="Node3D"]
script = ExtResource("2_world")

[node name="WorldEnvironment" type="WorldEnvironment" parent="."]
environment = SubResource("Environment_1")

[node name="DirectionalLight3D" type="DirectionalLight3D" parent="."]
transform = Transform3D(0.866, -0.353, 0.353, 0, 0.707, 0.707, -0.5, -0.612, 0.612, 18, 28, 16)
light_color = ${hexToGodotColor(biome.sun)}
light_energy = 1.4
shadow_enabled = true

[node name="Ground" type="StaticBody3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, -0.5, 0)

[node name="MeshInstance3D" type="MeshInstance3D" parent="Ground"]
mesh = SubResource("BoxMesh_ground")
surface_material_override/0 = SubResource("StandardMaterial3D_ground")

[node name="CollisionShape3D" type="CollisionShape3D" parent="Ground"]
shape = SubResource("BoxShape3D_ground")

[node name="Player" type="CharacterBody3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1.4, 18)
script = ExtResource("1_player")

[node name="CollisionShape3D" type="CollisionShape3D" parent="Player"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.85, 0)
shape = SubResource("CapsuleShape3D_player")

[node name="VisualPivot" type="Node3D" parent="Player"]

[node name="BodyMesh" type="MeshInstance3D" parent="Player/VisualPivot"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.85, 0)
mesh = SubResource("CapsuleMesh_player")

[node name="SpringArm3D" type="SpringArm3D" parent="Player"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1.5, 0)
spring_length = 6.8

[node name="Camera3D" type="Camera3D" parent="Player/SpringArm3D"]
current = true

[node name="HUD" type="CanvasLayer" parent="."]
script = ExtResource("3_hud")
`;
}

function buildPcLaunchers(spec: Game3DSpec, archetype: GameWorldArchetype): {
  bat: string;
  sh: string;
  readme: string;
} {
  const bat = `@echo off
setlocal
echo ======================================================
echo   FORJAS 3D - Lanzador Godot 4 para Windows PC
echo   Proyecto: ${spec.title} (${archetype})
echo ======================================================
cd /d "%~dp0"

where godot4 >nul 2>nul && (godot4 --path . & exit /b 0)
where godot >nul 2>nul && (godot --path . & exit /b 0)

for %%P in (
  "%LOCALAPPDATA%\\Microsoft\\WinGet\\Links\\godot*.exe"
  "C:\\Godot\\Godot*.exe"
  "%USERPROFILE%\\Desktop\\Godot*.exe"
  "%USERPROFILE%\\Downloads\\Godot*.exe"
) do (
  if exist %%P (
    start "" %%P --path "%cd%"
    exit /b 0
  )
)

echo [!] No se encontro Godot 4 en PATH ni en carpetas comunes.
echo Descarga Godot Engine 4.2+ (gratuito, ~50MB, sin instalador) desde https://godotengine.org/download
echo y abre el archivo project.godot de esta carpeta.
pause
`;

  const sh = `#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if command -v godot4 >/dev/null 2>&1; then
  exec godot4 --path .
elif command -v godot >/dev/null 2>&1; then
  exec godot --path .
else
  echo "Instala Godot 4.2+ (https://godotengine.org/download) y ejecuta: godot4 --path ."
  exit 1
fi
`;

  const readme = `FORJAS ENGINE -> PROYECTO NATIVO GODOT 4 PARA PC
================================================

Proyecto: ${spec.title}
Arquetipo Profundo: ${archetype.toUpperCase()}
Renderizador PC: ${
    (spec.godotRenderer ?? "compatibility") === "compatibility"
      ? "GL Compatibility (OpenGL 3.3 — Funciona en cualquier PC, portátiles e iGPU sin Vulkan)"
      : "Forward+ (Vulkan — GPU Dedicada)"
  }

1) CÓMO ABRIR Y PROBAR EN TU PC (30 segundos)
   - Descarga Godot 4.2 o 4.3 Standard (gratuito, portable, ~50MB): https://godotengine.org/download
   - Descomprime este archivo .ZIP en cualquier carpeta de tu PC.
   - Windows: Haz doble clic en "abrir_en_godot.bat" (o abre Godot 4 -> Importar -> selecciona project.godot).
   - Linux / macOS: Ejecuta "./abrir_en_godot.sh".
   - Pulsa F5 dentro de Godot para jugar al instante.

2) CÓMO EXPORTAR A .EXE INDEPENDIENTE PARA WINDOWS / LINUX
   - En Godot: Menú superior -> Proyecto -> Exportar -> Añadir... -> Windows Desktop (o Linux).
   - Pulsa "Exportar proyecto" y obtendrás tu .EXE listo para compartir.

3) ARCHIVOS INCLUIDOS (100% Editables, Sin Ofuscación)
   - project.godot : Configuración, InputMap y Autoload
   - scenes/MainMenu.tscn & scenes/World.tscn : Escenas Godot 4 (format=3)
   - scripts/autoload/game_state.gd : Guardado real en disco (user://savegame.json)
   - scripts/player_controller.gd : Control 3ª persona / Isométrico / Vehículo Circuito Turbo
   - scripts/archetypes/${archetype === "standard" ? "sandbox" : archetype}_logic.gd : Lógica completa del juego
   - data/game_config.json & data/world_objects.json : Parámetros y piezas 3D editables
`;

  return { bat, sh, readme };
}

export function generateGodot4ProjectFiles(
  spec: Game3DSpec,
  customObjects: Scene3DObjectSpec[]
): {
  archetype: GameWorldArchetype;
  files: GodotProjectFile[];
} {
  const archetype = resolveArchetype(spec);
  const logic: GameLogicConfig = {
    ...defaultGameLogicConfig(),
    ...(spec.logicConfig ?? {}),
  };

  const configJson = JSON.stringify(
    {
      title: spec.title,
      mode: spec.mode,
      worldArchetype: archetype,
      godotRenderer: spec.godotRenderer ?? "compatibility",
      biome: spec.biome,
      terrainType: spec.terrainType,
      worldSize: spec.worldSize,
      playerSpeed: spec.playerSpeed,
      playerJump: spec.playerJump,
      doubleJump: spec.doubleJump,
      includeCustomObjects: spec.includeCustomObjects,
      logicConfig: logic,
    },
    null,
    2
  );

  const objectsJson = JSON.stringify(customObjects ?? [], null, 2);
  const launchers = buildPcLaunchers(spec, archetype);

  const archetypeScriptMap: Record<GameWorldArchetype, { path: string; content: string; desc: string }> = {
    trackmania: {
      path: "scripts/archetypes/trackmania_logic.gd",
      content: buildTrackmaniaGd(logic),
      desc: "Pista stunt, rampas, pads turbo, checkpoints en orden, cronómetro y rivales IA",
    },
    lego: {
      path: "scripts/archetypes/lego_logic.gd",
      content: buildLegoGd(logic),
      desc: "Construcción snap en rejilla con espigas, 6 colores [1-6/Q] y balizas",
    },
    pokemon: {
      path: "scripts/archetypes/pokemon_logic.gd",
      content: buildPokemonGd(logic),
      desc: "Criaturas salvajes, tabla elemental, captura [E], evolución y santuario",
    },
    finalfantasy: {
      path: "scripts/archetypes/finalfantasy_logic.gd",
      content: buildFinalFantasyGd(logic),
      desc: "Grupo 3 héroes, barra ATB, hechizos MP [1-4], tienda NPC y Jefe Final",
    },
    diablo: {
      path: "scripts/archetypes/diablo_logic.gd",
      content: buildDiabloGd(logic),
      desc: "ARPG isométrico, Élites, 4 skills con cooldown [1-4] y botín por rareza",
    },
    party: {
      path: "scripts/archetypes/party_logic.gd",
      content: buildPartyGd(logic),
      desc: "Minijuegos Party por rondas, barras giratorias y bots IA con podio en vivo",
    },
    standard: {
      path: "scripts/archetypes/sandbox_logic.gd",
      content: buildSandboxGd(spec),
      desc: "Controlador general 3D con orbes, patrullas, combate y portal",
    },
  };

  const archEntry = archetypeScriptMap[archetype];

  const files: GodotProjectFile[] = [
    {
      path: "project.godot",
      content: buildProjectGodot(spec, archetype),
      language: "godot",
      description: "Configuración principal Godot 4, renderizador PC y Autoload",
    },
    {
      path: "scenes/MainMenu.tscn",
      content: buildMainMenuTscn(spec, archetype),
      language: "tscn",
      description: "Escena de Menú Inicial de escritorio",
    },
    {
      path: "scenes/World.tscn",
      content: buildWorldTscn(spec),
      language: "tscn",
      description: "Escena 3D principal con iluminación de bioma, suelo, jugador y cámara",
    },
    {
      path: "scripts/autoload/game_state.gd",
      content: buildGameStateGd(spec, archetype, logic),
      language: "gdscript",
      description: "Estado global, InputMap PC automático y guardado real en user://savegame.json",
    },
    {
      path: "scripts/main_menu.gd",
      content: buildMainMenuGd(spec, archetype),
      language: "gdscript",
      description: "Lógica de menú Nueva Partida / Continuar Guardado / Salir",
    },
    {
      path: "scripts/player_controller.gd",
      content: buildPlayerControllerGd(spec, archetype, logic),
      language: "gdscript",
      description: "Controlador CharacterBody3D + coche Circuito Turbo + cámaras [V]",
    },
    {
      path: "scripts/world_builder.gd",
      content: buildWorldBuilderGd(spec, archetype),
      language: "gdscript",
      description: "Generador de bioma, agua, objetos del modelador y carga de arquetipo",
    },
    {
      path: archEntry.path,
      content: archEntry.content,
      language: "gdscript",
      description: archEntry.desc,
    },
    {
      path: "scripts/hud_controller.gd",
      content: buildHudControllerGd(),
      language: "gdscript",
      description: "HUD, alertas en tiempo real, pausa [Esc] y guardado manual",
    },
    {
      path: "data/game_config.json",
      content: configJson,
      language: "json",
      description: "Parámetros del mundo y lógicas avanzados editables en JSON",
    },
    {
      path: "data/world_objects.json",
      content: objectsJson,
      language: "json",
      description: "Lista de piezas paramétricas importadas desde Creación 3D",
    },
    {
      path: "abrir_en_godot.bat",
      content: launchers.bat,
      language: "script",
      description: "Lanzador rápido para Windows PC",
    },
    {
      path: "abrir_en_godot.sh",
      content: launchers.sh,
      language: "script",
      description: "Lanzador rápido para Linux / macOS",
    },
    {
      path: "LEEME_PC_GODOT.txt",
      content: launchers.readme,
      language: "text",
      description: "Guía paso a paso para abrir y compilar a .EXE en tu PC",
    },
  ];

  return { archetype, files };
}

export async function exportGodot4Zip(
  spec: Game3DSpec,
  customObjects: Scene3DObjectSpec[]
): Promise<{ blob: Blob; filename: string; fileCount: number; archetype: GameWorldArchetype }> {
  const { archetype, files } = generateGodot4ProjectFiles(spec, customObjects);
  const zip = new JSZip();
  const rootName = slugifyName(spec.title || "forjas-godot4", "forjas-godot4");
  const root = zip.folder(rootName) ?? zip;

  for (const f of files) {
    root.file(f.path, f.content);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  return {
    blob,
    filename: `${rootName}-godot4-pc.zip`,
    fileCount: files.length,
    archetype,
  };
}
