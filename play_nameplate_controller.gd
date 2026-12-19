extends Node3D
## ASHES AT 2:13 — Beat 01 PLAY Button Fall & Mechanical House Nameplate Transformation
## TEMP_BLOCKOUT implementation:
## - PLAY button drops downward from its elevated UI-like start position onto the stone gate-pillar mount.
## - Remains clearly visible and readable from both Angle 1 and Angle 2.
## - Mechanically transforms into a bronze/stone house nameplate while retaining the exact word "PLAY".

@export_range(0.0, 1.0, 0.01) var fall_progress: float = 0.0:
	set(value):
		fall_progress = clampf(value, 0.0, 1.0)
		_apply_transform_state()

@export_range(0.0, 1.0, 0.01) var nameplate_progress: float = 0.0:
	set(value):
		nameplate_progress = clampf(value, 0.0, 1.0)
		_apply_transform_state()

@onready var _button_assembly: Node3D = get_node_or_null("PlayButton_Assembly") as Node3D
@onready var _play_label: Label3D = get_node_or_null("PlayButton_Assembly/PLAY_Text_Label3D") as Label3D
@onready var _button_face: MeshInstance3D = get_node_or_null("PlayButton_Assembly/ButtonFace_Plate") as MeshInstance3D
@onready var _frame_top: MeshInstance3D = get_node_or_null("PlayButton_Assembly/Nameplate_Frame_Top") as MeshInstance3D
@onready var _frame_bottom: MeshInstance3D = get_node_or_null("PlayButton_Assembly/Nameplate_Frame_Bottom") as MeshInstance3D
@onready var _frame_left: MeshInstance3D = get_node_or_null("PlayButton_Assembly/Nameplate_Frame_Left") as MeshInstance3D
@onready var _frame_right: MeshInstance3D = get_node_or_null("PlayButton_Assembly/Nameplate_Frame_Right") as MeshInstance3D
@onready var _bolts_group: Node3D = get_node_or_null("PlayButton_Assembly/Nameplate_CornerBolts") as Node3D
@onready var _backing_plaque: MeshInstance3D = get_node_or_null("PlayButton_Assembly/Nameplate_BronzeBacking") as MeshInstance3D

const START_LOCAL_Y := 1.45
const FALLEN_LOCAL_Y := 0.0


func _ready() -> void:
	if _play_label:
		_play_label.text = "PLAY"
	_apply_transform_state()


func set_beat01_state(p_fall: float, p_nameplate: float) -> void:
	fall_progress = p_fall
	nameplate_progress = p_nameplate


func _apply_transform_state() -> void:
	if not is_inside_tree():
		return
	if _button_assembly == null:
		return

	# Gravity-weighted drop with crisp grounded settle (intentional, mechanical — not bouncy/comedic).
	var drop_t := fall_progress * fall_progress
	var y_pos := lerpf(START_LOCAL_Y, FALLEN_LOCAL_Y, drop_t)
	# Slight forward tilt during fall that snaps flush into the nameplate mount.
	var tilt_x := sin(fall_progress * PI) * deg_to_rad(8.0) * (1.0 - nameplate_progress)
	_button_assembly.position = Vector3(0.0, y_pos, 0.0)
	_button_assembly.rotation = Vector3(tilt_x, 0.0, 0.0)

	# Keep exact word PLAY readable at all stages.
	if _play_label:
		_play_label.text = "PLAY"
		# Subtle shift from crisp off-white UI text to warm aged-brass engraved lettering.
		_play_label.modulate = Color(0.95, 0.94, 0.90, 1.0).lerp(Color(0.86, 0.74, 0.48, 1.0), nameplate_progress)
		_play_label.outline_modulate = Color(0.06, 0.05, 0.05, 1.0)

	# Mechanical sliding frame rails and corner bolts lock onto the button to turn it into a house nameplate.
	var rail_t := smoothstep(0.0, 0.75, nameplate_progress)
	var bolt_t := smoothstep(0.55, 1.0, nameplate_progress)

	if _backing_plaque:
		_backing_plaque.visible = nameplate_progress > 0.02
		var sx := lerpf(0.72, 1.0, rail_t)
		var sy := lerpf(0.68, 1.0, rail_t)
		_backing_plaque.scale = Vector3(sx, sy, 1.0)

	if _frame_top:
		_frame_top.visible = nameplate_progress > 0.05
		_frame_top.position.y = lerpf(0.42, 0.255, rail_t)
	if _frame_bottom:
		_frame_bottom.visible = nameplate_progress > 0.05
		_frame_bottom.position.y = lerpf(-0.42, -0.255, rail_t)
	if _frame_left:
		_frame_left.visible = nameplate_progress > 0.05
		_frame_left.position.x = lerpf(-0.88, -0.665, rail_t)
	if _frame_right:
		_frame_right.visible = nameplate_progress > 0.05
		_frame_right.position.x = lerpf(0.88, 0.665, rail_t)

	if _bolts_group:
		_bolts_group.visible = bolt_t > 0.05
		_bolts_group.position.z = lerpf(0.14, 0.042, bolt_t)

	if _button_face:
		var mat := _button_face.get_active_material(0) as StandardMaterial3D
		if mat:
			mat.albedo_color = Color(0.14, 0.13, 0.14, 1.0).lerp(Color(0.09, 0.075, 0.06, 1.0), nameplate_progress)
			mat.metallic = lerpf(0.18, 0.62, nameplate_progress)
			mat.roughness = lerpf(0.58, 0.42, nameplate_progress)


func get_displayed_text() -> String:
	return _play_label.text if _play_label else ""
