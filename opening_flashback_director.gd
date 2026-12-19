extends Node3D
## ASHES AT 2:13 — Opening Flashback Cinematic Camera Staging
## Preserves the established story: Kavita stands outside the burning mansion,
## calling for Arav; no response answers from inside the flames.

@export var auto_play: bool = true
@export var camera_path: NodePath = ^"CinematicCamera"

@onready var _camera: Camera3D = get_node_or_null(camera_path) as Camera3D

const PREVIEW_PRESETS: Dictionary = {
	"front_entrance": {
		"pos": Vector3(0.0, 3.6, 26.5),
		"look_at": Vector3(0.0, 5.4, 5.5),
		"fov": 44.0,
	},
	"front_three_quarter": {
		"pos": Vector3(44.0, 14.5, 44.0),
		"look_at": Vector3(0.0, 5.2, 2.0),
		"fov": 42.0,
	},
	"driveway_and_gate": {
		"pos": Vector3(1.6, 4.4, 78.5),
		"look_at": Vector3(0.0, 4.6, 18.0),
		"fov": 44.0,
	},
	"rear_three_quarter": {
		"pos": Vector3(-46.0, 19.0, -44.0),
		"look_at": Vector3(0.0, 5.2, -2.0),
		"fov": 44.0,
	},
	"conservatory": {
		"pos": Vector3(39.0, 7.2, 24.5),
		"look_at": Vector3(19.0, 3.6, 17.5),
		"fov": 44.0,
	},
	"top_elevated": {
		"pos": Vector3(0.0, 68.0, 52.0),
		"look_at": Vector3(0.0, 2.0, 12.0),
		"fov": 48.0,
	},
	"best_cinematic_establishing": {
		"pos": Vector3(-18.5, 10.2, 60.5),
		"look_at": Vector3(0.5, 5.0, 6.0),
		"fov": 49.0,
	},
	"gate_closeup": {
		"pos": Vector3(0.0, 2.8, 71.0),
		"look_at": Vector3(0.0, 2.2, 62.0),
		"fov": 42.0,
	},
	"debris_and_trees_closeup": {
		"pos": Vector3(-16.0, 4.8, 34.0),
		"look_at": Vector3(-3.0, 2.2, 16.0),
		"fov": 46.0,
	},
	"broken_window_closeup": {
		"pos": Vector3(1.2, 3.2, 12.6),
		"look_at": Vector3(6.8, 3.1, 13.6),
		"fov": 42.0,
	},
	"glass_scatter_closeup": {
		"pos": Vector3(3.4, 2.2, 12.8),
		"look_at": Vector3(6.1, 0.95, 12.0),
		"fov": 38.0,
	},
	"burned_furniture_closeup": {
		"pos": Vector3(-4.5, 2.35, 21.8),
		"look_at": Vector3(-7.9, 1.25, 16.0),
		"fov": 40.0,
	},
}

var _shots: Array[Dictionary] = [
	{
		"name": "Gate_Arrival_Wide",
		"duration": 6.5,
		"from": Vector3(0.0, 4.2, 72.0),
		"to": Vector3(3.5, 4.8, 48.0),
		"look_at": Vector3(0.0, 5.2, 6.0),
	},
	{
		"name": "Driveway_Kavita_Exterior",
		"duration": 7.0,
		"from": Vector3(-5.5, 2.5, 36.0),
		"to": Vector3(-2.5, 3.1, 25.5),
		"look_at": Vector3(0.0, 4.8, 5.5),
	},
	{
		"name": "Conservatory_Fire_Drift",
		"duration": 6.0,
		"from": Vector3(37.0, 8.2, 34.0),
		"to": Vector3(28.0, 6.4, 29.0),
		"look_at": Vector3(17.8, 4.0, 16.0),
	},
	{
		"name": "Upper_Gable_Chhatri_Embers",
		"duration": 6.5,
		"from": Vector3(22.0, 16.5, 26.0),
		"to": Vector3(-16.0, 15.0, 28.0),
		"look_at": Vector3(0.0, 9.2, 4.5),
	},
]

var _shot_index: int = 0
var _shot_time: float = 0.0


func _ready() -> void:
	if _camera:
		_camera.current = true
		_apply_shot_pose(0.0)


func _process(delta: float) -> void:
	if not auto_play or _camera == null or _shots.is_empty():
		return
	var shot := _shots[_shot_index]
	_shot_time += delta
	var dur: float = shot["duration"]
	if _shot_time >= dur:
		_shot_time = 0.0
		_shot_index = (_shot_index + 1) % _shots.size()
		shot = _shots[_shot_index]
	var t := smoothstep(0.0, 1.0, clampf(_shot_time / float(shot["duration"]), 0.0, 1.0))
	_apply_shot_pose(t)


func _apply_shot_pose(t: float) -> void:
	var shot := _shots[_shot_index]
	var pos: Vector3 = (shot["from"] as Vector3).lerp(shot["to"] as Vector3, t)
	_camera.global_position = pos
	_camera.look_at(shot["look_at"] as Vector3, Vector3.UP)


func get_preview_presets() -> Array[String]:
	var keys: Array[String] = []
	for k in PREVIEW_PRESETS.keys():
		keys.append(str(k))
	return keys


func set_preview_preset(preset_name: String) -> bool:
	if not PREVIEW_PRESETS.has(preset_name):
		return false
	if _camera == null:
		_camera = get_node_or_null(camera_path) as Camera3D
	if _camera == null:
		return false
	auto_play = false
	var p: Dictionary = PREVIEW_PRESETS[preset_name]
	_camera.current = true
	_camera.fov = float(p.get("fov", 42.0))
	_camera.global_position = p["pos"] as Vector3
	_camera.look_at(p["look_at"] as Vector3, Vector3.UP)
	return true
