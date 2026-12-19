extends Node3D
## ASHES AT 2:13 — Complete Opening Cinematic Master Director (Polished Motion, Sky, Wind & Audio Edition)
## Preserves Canonical Story v1.1 + v1.0 Beats 01-08 strictly in order:
##  Beat 01: Full-screen Main Menu -> Real physical final PLAY plate fall -> Continuous road/estate/house reveal (Blue Cloudy Sky)
##  Beat 02: House reveal & Kavita V04 standing at the open outer boundary gate + Signature 4-Stage Wind Gust moment
##  Beat 03: Kavita V04 slower cautious walking (0.74-0.78 m/s) with intelligent editorial angle cuts into the estate
##  Beat 04: Smooth eye->head->neck->upper-body look-at Burned Tree -> Flashback 1 (active house fire) -> Quiet blue-cloudy present
##  Beat 05: Short edited walk to Final Burned Bench -> Smooth look-at & subtle body pivot -> Flashback 2 (burning bench + siren) -> Quiet present
##  Beat 06: Short edited steps & porch approach to burned inner mansion entrance -> Eye-first downward gaze to Broken Photo Frame
##  Beat 07: Flashback 3 (Kavita V04 Indian Suit crying & loudly shouting "Arav! Arav!")
##  Beat 08: Return to present -> Smooth step & hand contact on burned inner door -> 1.6s stillness hold -> Loud grief-broken "Arav!" -> Handoff

const EnvCtrlScript := preload("res://assets/cutscenes/opening_cinematic/scripts/environment_state_controller.gd")
const FaceCtrlScript := preload("res://assets/cutscenes/opening_cinematic/scripts/kavita_v04_facial_controller.gd")

enum MasterPhase {
	BEAT01_MENU_WAITING,
	BEAT01_PLAY_FALL_SETTLE,
	BEAT01_ROAD_REVEAL,
	BEAT01_ESTATE_REVEAL,
	BEAT01_HOUSE_REVEAL,
	BEAT02_KAVITA_AT_OUTER_GATE,
	BEAT02B_WIND_GUST_MOMENT,
	BEAT03_KAVITA_ENTERS_ESTATE,
	BEAT04_TREE_OBSERVE,
	BEAT04_FLASHBACK_1_HOUSE_FIRE,
	BEAT05_WALK_TO_BENCH,
	BEAT05_BENCH_OBSERVE,
	BEAT05_FLASHBACK_2_BENCH_FIRE,
	BEAT06_WALK_TO_INNER_ENTRANCE,
	BEAT06_PHOTO_DISCOVERY,
	BEAT07_FLASHBACK_3_SUIT_MEMORY,
	BEAT08_RETURN_AND_HAND_CONTACT,
	BEAT08_HOLD_STILLNESS,
	BEAT08_FINAL_ARAV_SHOUT,
	BEAT08_GAMEPLAY_HANDOFF,
}

signal phase_changed(phase_id: int, phase_name: String)
signal play_activated()
signal plate_settled(world_pos: Vector3, world_rot_deg: Vector3)
signal flashback_triggered(order: int, trigger_anchor: String, env_state: String)
signal hand_contact_established(anchor_name: String, hold_seconds: float)
signal gameplay_handoff_requested(reason: String)

# Real 0.44x0.22x0.03m final cast-bronze PLAY plate menu & reveal camera calibration
const CAM_MENU_POS := Vector3(0.0, 1.43, 71.56)
const CAM_MENU_LOOK := Vector3(0.0, 1.38, 70.50)
const CAM_MENU_FOV := 38.0

const CAM_LOW_OFFSET := Vector3(0.24, 0.34, 0.86)
const CAM_ROAD_END_OFFSET := Vector3(0.32, 0.48, 1.24)
const CAM_ESTATE_END_POS := Vector3(0.58, 1.42, 74.2)
# Elevated establishing composition framing settled PLAY plate, open outer gate, burned mansion & rich blue cloudy sky
const CAM_HOUSE_REVEAL_POS := Vector3(0.72, 2.22, 76.10)
const CAM_HOUSE_REVEAL_LOOK := Vector3(0.0, 2.45, 38.5)

const FOG_COLOR_MENU := Color(0.012, 0.015, 0.022, 1.0)
const FOG_COLOR_BLUE_SKY := Color(0.14, 0.22, 0.34, 1.0)

const CLICK_UNLATCH_DELAY := 0.09
const MIN_FALL_TIME := 1.15
const MAX_FALL_WAIT := 3.00
const SETTLE_HOLD_REQ := 0.28
const HAND_HOLD_SECONDS := 1.60 # Canonical 1-2s hold

# DEC-03 Safe Default: Non-clipping 3rd-person threshold framing at handoff, with pre-wired 1st-person eye toggle
@export var handoff_camera_offset: Vector3 = Vector3(0.0, 1.48, 1.56)
@export var handoff_fov: float = 46.0
@export var handoff_first_person_eye_mode: bool = false

@onready var _exterior_root: Node3D = get_node_or_null("Environment_Exterior") as Node3D
@onready var _env_ctrl: Node3D = get_node_or_null("EnvironmentStateController") as Node3D
@onready var _wind_ctrl: Node3D = get_node_or_null("WindController") as Node3D
@onready var _camera: Camera3D = get_node_or_null("CinematicCamera") as Camera3D
@onready var _plate: RigidBody3D = get_node_or_null("PlayPlate_RigidBody") as RigidBody3D
@onready var _menu_overlay: CanvasLayer = get_node_or_null("Opening_MainMenu_Overlay") as CanvasLayer
@onready var _floor_veil: MeshInstance3D = get_node_or_null("MenuFloor_DissolveVeil") as MeshInstance3D
@onready var _key_spot: SpotLight3D = get_node_or_null("Menu_Plate_KeySpot") as SpotLight3D
@onready var _hover_light: OmniLight3D = get_node_or_null("Menu_Plate_HoverLight") as OmniLight3D
@onready var _plate_settle_rim: OmniLight3D = get_node_or_null("PlateSettle_RimFill") as OmniLight3D
@onready var _kavita_rig: Node3D = get_node_or_null("Kavita_V04_CharacterRig") as Node3D
@onready var _face_ctrl: Node3D = get_node_or_null("Kavita_V04_CharacterRig/FacialController") as Node3D
@onready var _char_mat_real: Node3D = get_node_or_null("Kavita_V04_CharacterRig/MaterialRealism") as Node3D
@onready var _audio: Node3D = get_node_or_null("AudioDirector") as Node3D
@onready var _suit_stage_backdrop: Node3D = get_node_or_null("Beat07_SuitMemory_StageBackdrop") as Node3D
@onready var _kavita_face_key: OmniLight3D = get_node_or_null("Kavita_CinematicFaceKey") as OmniLight3D
@onready var _portrait_soft_key: SpotLight3D = get_node_or_null("Kavita_PortraitSoftKey") as SpotLight3D

var _cam_attrs: CameraAttributesPractical = null
var _cur_dof_dist: float = 12.0
var _cur_dof_amount: float = 0.0
var _tgt_dof_dist: float = 12.0
var _tgt_dof_amount: float = 0.0
var _tgt_face_key_energy: float = 0.0
var _tgt_face_key_pos: Vector3 = Vector3(2.85, 2.08, 65.85)
var _tgt_face_key_aim: Vector3 = Vector3(0.0, 1.44, 64.20)
var _tgt_face_key_color: Color = Color(0.86, 0.88, 0.96, 1.0)

var current_phase: MasterPhase = MasterPhase.BEAT01_MENU_WAITING
var _phase_elapsed: float = 0.0
var _total_runtime_since_play: float = 0.0

var _play_activated: bool = false
var _play_click_count: int = 0
var _physics_released: bool = false
var _impact_sfx_played: bool = false
var _plate_airborne_after_hit: bool = false
var _second_bounce_sfx_played: bool = false
var _is_hovering_play: bool = false
var _quiet_vel_timer: float = 0.0

var _settled_plate_pos: Vector3 = Vector3(0.0, 0.040, 70.5)
var _plate_continuity_snapshot: Dictionary = {}

var _cam_pos: Vector3 = CAM_MENU_POS
var _cam_look: Vector3 = CAM_MENU_LOOK
var _cam_fov: float = CAM_MENU_FOV
var _phase_cam_start: Vector3 = CAM_MENU_POS
var _phase_look_start: Vector3 = CAM_MENU_LOOK
var _phase_fov_start: float = CAM_MENU_FOV

var _env_runtime: Environment = null
var _moon_light: DirectionalLight3D = null
var _floor_shader_mat: ShaderMaterial = null

var _prev_step_half: int = 0
var _subshot_idx: int = -1
var _fb3_call1_fired: bool = false
var _fb3_call2_fired: bool = false
var _b8_contact_sfx_fired: bool = false
var _b8_shout_fired: bool = false
var _handoff_fired: bool = false
var _wind_gust_expr_set: bool = false
var _jcut_fb1_fired: bool = false
var _jcut_fb2_fired: bool = false
var _jcut_fb3_fired: bool = false
var _porch_breeze_swelled: bool = false

# Telemetry for Vulkan runtime QA
var max_walk_speed_recorded: float = 0.0
var walk_speed_samples: Array[float] = []

# Intelligently edited short walking segments (true cautious human pace: 0.72-0.80 m/s, zero continuous tedium)
var _seg_3a_gate_entry: Array[Vector3] = [
	Vector3(0.0, 0.022, 64.2),
	Vector3(-0.08, 0.022, 62.6),
	Vector3(-0.18, 0.022, 61.2),
]
var _seg_3b_tree_approach: Array[Vector3] = [
	Vector3(-1.05, 0.022, 51.6),
	Vector3(-1.35, 0.022, 49.9),
	Vector3(-1.62, 0.022, 48.3),
]
var _seg_5a_leave_tree: Array[Vector3] = [
	Vector3(-1.62, 0.022, 48.3),
	Vector3(-2.22, 0.021, 47.0),
	Vector3(-2.85, 0.021, 45.7),
]
var _seg_5b_bench_approach: Array[Vector3] = [
	Vector3(-5.95, 0.018, 36.8),
	Vector3(-6.55, 0.018, 35.3),
	Vector3(-7.05, 0.018, 33.8),
]
var _seg_6a_forecourt_steps: Array[Vector3] = [
	Vector3(-1.35, 0.020, 28.6),
	Vector3(-1.12, 0.020, 27.95),
	Vector3(-0.82, 0.926, 26.95),
	Vector3(-0.72, 0.926, 25.45),
]
var _seg_6b_porch_approach: Array[Vector3] = [
	Vector3(-0.22, 0.926, 11.45),
	Vector3(-0.20, 0.926, 11.12),
	Vector3(-0.18, 1.160, 10.18),
	Vector3(-0.18, 1.160, 7.80),
]


func _ready() -> void:
	if _env_ctrl and _env_ctrl.has_method("apply_state"):
		_env_ctrl.call("apply_state", EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH, true)
		_env_runtime = _env_ctrl.call("get_runtime_environment") as Environment
		_moon_light = _env_ctrl.call("get_moon_light") as DirectionalLight3D

	if _floor_veil:
		var sm := _floor_veil.get_active_material(0)
		if sm is ShaderMaterial:
			_floor_shader_mat = (sm as ShaderMaterial).duplicate() as ShaderMaterial
			_floor_veil.set_surface_override_material(0, _floor_shader_mat)

	if _plate:
		_plate.freeze = true
		_plate.linear_velocity = Vector3.ZERO
		_plate.angular_velocity = Vector3.ZERO
		_capture_plate_identity()

	if _kavita_rig:
		_kavita_rig.visible = false
		_kavita_rig.global_position = Vector3(0.0, 0.022, 64.2)
		_kavita_rig.rotation = Vector3(0.0, PI, 0.0) # Face -Z toward mansion
		if _kavita_rig.has_method("set_suit_variant_active"):
			_kavita_rig.call("set_suit_variant_active", false)

	if _suit_stage_backdrop:
		_suit_stage_backdrop.visible = false

	_cam_pos = CAM_MENU_POS
	_cam_look = CAM_MENU_LOOK
	_cam_fov = CAM_MENU_FOV
	_setup_cinematic_camera_attributes()
	_apply_camera_immediate()
	_apply_menu_atmosphere()
	if _audio and _audio.has_method("start_drone"):
		_audio.call("start_drone", -17.0)
	_enter_phase(MasterPhase.BEAT01_MENU_WAITING)


func _setup_cinematic_camera_attributes() -> void:
	if _camera == null:
		return
	_cam_attrs = CameraAttributesPractical.new()
	_cam_attrs.dof_blur_far_enabled = true
	_cam_attrs.dof_blur_far_distance = 12.0
	_cam_attrs.dof_blur_far_transition = 5.5
	_cam_attrs.dof_blur_near_enabled = false
	_cam_attrs.dof_blur_amount = 0.0
	_camera.attributes = _cam_attrs


static func phase_to_string(p: MasterPhase) -> String:
	return MasterPhase.keys()[int(p)]


func _enter_phase(next_p: MasterPhase) -> void:
	current_phase = next_p
	_phase_elapsed = 0.0
	_subshot_idx = -1
	_phase_cam_start = _cam_pos
	_phase_look_start = _cam_look
	_phase_fov_start = _cam_fov
	phase_changed.emit(int(next_p), phase_to_string(next_p))

	match next_p:
		MasterPhase.BEAT01_ROAD_REVEAL:
			if _audio: _audio.call("play_sfx", "sfx_road_reveal_swell", -8.5)
		MasterPhase.BEAT01_ESTATE_REVEAL:
			if _kavita_rig:
				_kavita_rig.visible = true
				_kavita_rig.global_position = Vector3(0.0, 0.022, 64.2)
				_kavita_rig.rotation = Vector3(0.0, PI, 0.0)
			if _audio: _audio.call("start_outdoor_wind_ambience")
		MasterPhase.BEAT02_KAVITA_AT_OUTER_GATE:
			if _env_ctrl:
				_env_ctrl.call("set_menu_atmosphere_override", false, 0.0)
			if _wind_ctrl:
				_wind_ctrl.call("set_ambient_wind_level", 0.11, Vector3(0.0, 0.022, 64.2))
			if _face_ctrl:
				_face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.NEUTRAL)
		MasterPhase.BEAT02B_WIND_GUST_MOMENT:
			_wind_gust_expr_set = false
			if _wind_ctrl and _kavita_rig:
				_wind_ctrl.call("start_signature_gust", _kavita_rig.global_position)
			if _audio:
				_audio.call("start_wind_gust_sequence")
		MasterPhase.BEAT03_KAVITA_ENTERS_ESTATE:
			if _wind_ctrl and _kavita_rig:
				_wind_ctrl.call("set_ambient_wind_level", 0.14, _kavita_rig.global_position)
			if _face_ctrl:
				_face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.NEUTRAL)
		MasterPhase.BEAT04_TREE_OBSERVE:
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.TREE_CONCERN_SADNESS)
		MasterPhase.BEAT04_FLASHBACK_1_HOUSE_FIRE:
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.FLASHBACK_1_ACTIVE_HOUSE_FIRE)
			if _audio: _audio.call("start_flashback_1_audio")
			flashback_triggered.emit(1, "BurnedTree_TriggerAnchor", "FLASHBACK_1_ACTIVE_HOUSE_FIRE")
		MasterPhase.BEAT05_WALK_TO_BENCH:
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH)
			if _audio: _audio.call("stop_flashback_sfx")
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.TREE_CONCERN_SADNESS)
			if _kavita_rig: _kavita_rig.call("reset_look_smooth")
		MasterPhase.BEAT05_BENCH_OBSERVE:
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.BENCH_ANXIETY_DISTRESS)
		MasterPhase.BEAT05_FLASHBACK_2_BENCH_FIRE:
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.FLASHBACK_2_ACTIVE_BENCH_FIRE)
			if _audio: _audio.call("start_flashback_2_audio")
			flashback_triggered.emit(2, "BurnedBench_TriggerAnchor", "FLASHBACK_2_ACTIVE_BENCH_FIRE")
		MasterPhase.BEAT06_WALK_TO_INNER_ENTRANCE:
			_porch_breeze_swelled = false
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH)
			if _audio: _audio.call("stop_flashback_sfx")
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.BENCH_ANXIETY_DISTRESS)
			if _kavita_rig: _kavita_rig.call("reset_look_smooth")
		MasterPhase.BEAT06_PHOTO_DISCOVERY:
			if _wind_ctrl and _kavita_rig:
				_wind_ctrl.call("set_ambient_wind_level", 0.22, _kavita_rig.global_position)
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.PHOTO_SHOCK_GRIEF)
			if _audio: _audio.call("set_drone_volume", -20.5)
		MasterPhase.BEAT07_FLASHBACK_3_SUIT_MEMORY:
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.FLASHBACK_3_KAVITA_SUIT_MEMORY)
			if _wind_ctrl: _wind_ctrl.call("stop_gust_particles")
			if _suit_stage_backdrop: _suit_stage_backdrop.visible = true
			if _char_mat_real and _char_mat_real.has_method("set_tear_moisture_active"):
				_char_mat_real.call("set_tear_moisture_active", true)
			if _kavita_rig:
				_kavita_rig.visible = true
				_kavita_rig.call("set_suit_variant_active", true)
				_kavita_rig.call("reset_look_smooth")
				_kavita_rig.global_position = Vector3(0.0, 0.0, -90.0)
				_kavita_rig.rotation = Vector3.ZERO
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.SUIT_CRYING)
			if _audio: _audio.call("start_flashback_3_audio")
			flashback_triggered.emit(3, "PhotoFrame_DiscoveryAnchor", "FLASHBACK_3_KAVITA_SUIT_MEMORY")
		MasterPhase.BEAT08_RETURN_AND_HAND_CONTACT:
			if _suit_stage_backdrop: _suit_stage_backdrop.visible = false
			if _env_ctrl: _env_ctrl.call("apply_state", EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH)
			if _wind_ctrl: _wind_ctrl.call("set_ambient_wind_level", 0.16, Vector3(0.18, 1.16, 6.08))
			if _char_mat_real and _char_mat_real.has_method("set_tear_moisture_active"):
				_char_mat_real.call("set_tear_moisture_active", true)
			if _kavita_rig:
				_kavita_rig.visible = true
				_kavita_rig.call("set_suit_variant_active", false)
				_kavita_rig.call("reset_look_smooth")
				_kavita_rig.global_position = Vector3(0.05, 1.16, 7.04)
				_kavita_rig.rotation = Vector3(0.0, PI, 0.0)
			if _face_ctrl:
				_face_ctrl.call("set_arav_lip_sync", false, 0.0, false)
				_face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.FINAL_RESTRAINED_GRIEF)
				if _face_ctrl.has_method("trigger_double_tear_blink"):
					_face_ctrl.call("trigger_double_tear_blink")
			if _audio: _audio.call("return_to_present_from_fb3")
		MasterPhase.BEAT08_HOLD_STILLNESS:
			if _wind_ctrl: _wind_ctrl.call("set_ambient_wind_level", 0.08, Vector3(0.18, 1.16, 6.08))
			if _audio: _audio.call("enter_final_stillness_hold")
			hand_contact_established.emit("InnerEntrance_HandContactAnchor", HAND_HOLD_SECONDS)
		MasterPhase.BEAT08_FINAL_ARAV_SHOUT:
			if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.FINAL_ARAV_SHOUT)
		MasterPhase.BEAT08_GAMEPLAY_HANDOFF:
			if _char_mat_real and _char_mat_real.has_method("set_tear_moisture_active"):
				_char_mat_real.call("set_tear_moisture_active", false)
			if _face_ctrl:
				_face_ctrl.call("set_arav_lip_sync", false, 0.0, false)
				_face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.FINAL_RESTRAINED_GRIEF)
			if _audio: _audio.call("transition_to_gameplay_ambience")
			if not _handoff_fired:
				_handoff_fired = true
				gameplay_handoff_requested.emit("OPENING_CINEMATIC_COMPLETE_PASS_CONTROL_TO_PLAYER")


func _capture_plate_identity() -> void:
	if _plate == null:
		return
	var body := _plate.find_child("PLAYPlate_MainBody", true, false) as MeshInstance3D
	var let_m := _plate.find_child("PLAYPlate_Lettering", true, false) as MeshInstance3D
	_plate_continuity_snapshot = {
		"plate_instance_id": _plate.get_instance_id(),
		"body_mesh_rid": body.mesh.get_rid().get_id() if (body and body.mesh) else 0,
		"letter_mesh_rid": let_m.mesh.get_rid().get_id() if (let_m and let_m.mesh) else 0,
		"scale": _plate.scale,
	}


func verify_plate_continuity() -> Dictionary:
	if _plate == null:
		return {"ok": false}
	var body := _plate.find_child("PLAYPlate_MainBody", true, false) as MeshInstance3D
	var let_m := _plate.find_child("PLAYPlate_Lettering", true, false) as MeshInstance3D
	var same_id := (_plate.get_instance_id() == int(_plate_continuity_snapshot.get("plate_instance_id", -1)))
	var same_body := (body != null and body.mesh != null and body.mesh.get_rid().get_id() == int(_plate_continuity_snapshot.get("body_mesh_rid", -2)))
	var same_letter := (let_m != null and let_m.mesh != null and let_m.mesh.get_rid().get_id() == int(_plate_continuity_snapshot.get("letter_mesh_rid", -3)))
	var same_scale := _plate.scale.is_equal_approx(_plate_continuity_snapshot.get("scale", Vector3.ZERO))
	var drift := _plate.global_position.distance_to(_settled_plate_pos) if current_phase >= MasterPhase.BEAT01_ROAD_REVEAL else 0.0
	return {
		"ok": same_id and same_body and same_letter and same_scale and drift < 0.02,
		"same_instance_id": same_id,
		"same_body_mesh": same_body,
		"same_letter_mesh": same_letter,
		"drift_m": drift,
		"pos": _plate.global_position,
		"rot_deg": _plate.global_rotation_degrees,
	}


func _apply_menu_atmosphere() -> void:
	if _env_ctrl:
		_env_ctrl.call("set_menu_atmosphere_override", true, 1.0)
	if _env_runtime:
		_env_runtime.fog_enabled = true
		_env_runtime.fog_mode = Environment.FOG_MODE_DEPTH
		_env_runtime.fog_depth_begin = 0.9
		_env_runtime.fog_depth_end = 4.6
		_env_runtime.fog_depth_curve = 1.35
		_env_runtime.fog_sky_affect = 1.0
		_env_runtime.fog_light_color = FOG_COLOR_MENU
		_env_runtime.ambient_light_color = Color(0.18, 0.22, 0.30, 1.0)
		_env_runtime.ambient_light_energy = 0.14
		_env_runtime.tonemap_exposure = 1.18
	if _moon_light:
		_moon_light.light_energy = 0.0
	if _floor_shader_mat:
		_floor_shader_mat.set_shader_parameter("reveal_origin", Vector3(0.0, 0.025, 70.5))
		_floor_shader_mat.set_shader_parameter("reveal_radius", 0.0)
		_floor_shader_mat.set_shader_parameter("veil_opacity", 1.0)
	if _floor_veil:
		_floor_veil.visible = true
	if _key_spot:
		_key_spot.light_energy = 3.15
	if _hover_light:
		_hover_light.light_energy = 0.0
	if _plate_settle_rim:
		_plate_settle_rim.light_energy = 0.0


func _snap_dof_focus_now(dist: float, amount: float) -> void:
	## RISK-02 Anti-Focus-Hunting Rule: Snaps focal distance immediately on hard lens cuts
	## so the focal plane never racks visibly across Kavita's face mid-shot.
	_tgt_dof_dist = dist
	_cur_dof_dist = dist
	_tgt_dof_amount = amount
	_cur_dof_amount = amount
	if _cam_attrs:
		_cam_attrs.dof_blur_far_distance = dist
		_cam_attrs.dof_blur_amount = amount
		_cam_attrs.dof_blur_far_enabled = (amount > 0.002)


func _input(event: InputEvent) -> void:
	if current_phase != MasterPhase.BEAT01_MENU_WAITING or _play_activated:
		return
	if event is InputEventMouseMotion:
		var hov := _raycast_hits_play_plate((event as InputEventMouseMotion).position)
		if hov != _is_hovering_play:
			_is_hovering_play = hov
			if _menu_overlay and _menu_overlay.has_method("set_play_hovered"):
				_menu_overlay.call("set_play_hovered", hov)
			DisplayServer.cursor_set_shape(DisplayServer.CURSOR_POINTING_HAND if hov else DisplayServer.CURSOR_ARROW)
	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_LEFT and mb.pressed:
			if _raycast_hits_play_plate(mb.position):
				_activate_play_once()


func _raycast_hits_play_plate(screen_pos: Vector2) -> bool:
	if _camera == null or _plate == null:
		return false
	var ro := _camera.project_ray_origin(screen_pos)
	var rd := _camera.project_ray_normal(screen_pos)
	var q := PhysicsRayQueryParameters3D.create(ro, ro + rd * 20.0)
	q.collision_mask = 2
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	return not hit.is_empty() and hit.get("collider") == _plate


func get_play_plate_screen_center() -> Vector2:
	return _camera.unproject_position(_plate.global_position) if (_camera and _plate) else Vector2.ZERO


func _activate_play_once() -> void:
	if _play_activated:
		return
	_play_activated = true
	_play_click_count += 1
	_is_hovering_play = false
	DisplayServer.cursor_set_shape(DisplayServer.CURSOR_ARROW)
	if _menu_overlay:
		_menu_overlay.call("fade_out_menu", 0.26)
	if _audio:
		_audio.call("play_sfx", "sfx_play_click", -5.5)
	if _hover_light:
		_hover_light.light_energy = 0.0
	play_activated.emit()
	_enter_phase(MasterPhase.BEAT01_PLAY_FALL_SETTLE)


func _physics_process(delta: float) -> void:
	if current_phase != MasterPhase.BEAT01_PLAY_FALL_SETTLE or _plate == null:
		return
	if not _physics_released and _phase_elapsed >= CLICK_UNLATCH_DELAY:
		_physics_released = true
		_plate.freeze = false
		_plate.sleeping = false
		_plate.angular_velocity = Vector3(-1.90, 0.26, -0.14)
		_plate.apply_central_impulse(Vector3(0.16, 0.38, -0.46))

	if _physics_released and not _impact_sfx_played and _plate.get_contact_count() > 0:
		_impact_sfx_played = true
		if _audio:
			_audio.call("play_sfx", "sfx_plate_metal_impact", -4.8)
	elif _impact_sfx_played and not _plate_airborne_after_hit and _plate.get_contact_count() == 0 and _plate.linear_velocity.y > 0.02:
		_plate_airborne_after_hit = true
	elif _plate_airborne_after_hit and not _second_bounce_sfx_played and _plate.get_contact_count() > 0:
		_second_bounce_sfx_played = true
		if _audio:
			# NEON-P2-04: Tactile secondary cast-bronze micro-bounce settle clink (0 new WAVs)
			_audio.call("play_sfx", "sfx_plate_metal_impact", -16.5, 1.12)

	if _physics_released and _phase_elapsed >= MIN_FALL_TIME:
		var spd := _plate.linear_velocity.length()
		var ang := _plate.angular_velocity.length()
		if (spd < 0.035 and ang < 0.045) or _plate.sleeping:
			_quiet_vel_timer += delta
		else:
			_quiet_vel_timer = 0.0
		if _quiet_vel_timer >= SETTLE_HOLD_REQ or _phase_elapsed >= MAX_FALL_WAIT:
			_settled_plate_pos = _plate.global_position
			if _floor_shader_mat:
				_floor_shader_mat.set_shader_parameter("reveal_origin", _settled_plate_pos)
			plate_settled.emit(_settled_plate_pos, _plate.global_rotation_degrees)
			_enter_phase(MasterPhase.BEAT01_ROAD_REVEAL)


func _sample_polyline(pts: Array[Vector3], norm_t: float) -> Dictionary:
	var seg_lens: Array[float] = []
	var total := 0.0
	var total_xz := 0.0
	for i in range(pts.size() - 1):
		var d := pts[i].distance_to(pts[i + 1])
		var d_xz := Vector2(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z).length()
		seg_lens.append(d)
		total += d
		total_xz += d_xz
	var target_d := clampf(norm_t, 0.0, 1.0) * total
	var acc := 0.0
	for i in range(seg_lens.size()):
		if acc + seg_lens[i] >= target_d or i == seg_lens.size() - 1:
			var lt := clampf((target_d - acc) / maxf(0.0001, seg_lens[i]), 0.0, 1.0)
			var pos := pts[i].lerp(pts[i + 1], lt)
			var dir := (pts[i + 1] - pts[i])
			dir.y = 0.0
			if dir.length_squared() < 0.0001:
				dir = Vector3.FORWARD
			else:
				dir = dir.normalized()
			return {"pos": pos, "dir": dir, "total_len": total, "total_xz": total_xz}
		acc += seg_lens[i]
	return {"pos": pts[0], "dir": Vector3.FORWARD, "total_len": total, "total_xz": total_xz}


func _trapezoid_motion(u: float, ramp_in: float, ramp_out: float) -> Vector2:
	## Exact C2-smooth trapezoidal velocity profile: returns Vector2(norm_dist, norm_speed)
	## Eliminates smoothstep's 1.5x middle speed spike so Kavita walks at a true steady human pace!
	var uc := clampf(u, 0.0, 1.0)
	var ra := clampf(ramp_in, 0.0, 0.45)
	var rd := clampf(ramp_out, 0.0, 0.45)
	var area := 1.0 - 0.5 * ra - 0.5 * rd
	var f_val := 1.0
	var integ := 0.0

	if ra > 0.0001 and uc < ra:
		var x := uc / ra
		f_val = x * x * (3.0 - 2.0 * x)
		integ = ra * (x * x * x - 0.5 * x * x * x * x)
	elif rd > 0.0001 and uc > (1.0 - rd):
		var accel_area := 0.5 * ra
		var cruise_area := 1.0 - ra - rd
		var y := (uc - (1.0 - rd)) / rd
		f_val = 1.0 - y * y * (3.0 - 2.0 * y)
		integ = accel_area + cruise_area + rd * (y - (y * y * y - 0.5 * y * y * y * y))
	else:
		var accel_area := 0.5 * ra
		f_val = 1.0
		integ = accel_area + (uc - ra)

	return Vector2(clampf(integ / area, 0.0, 1.0), f_val / area)


func _drive_walk_shot(delta: float, pts: Array[Vector3], local_t: float, duration: float, start_moving: bool, end_moving: bool, is_stone_surface: bool = false, snap_yaw_on_cut: bool = false) -> float:
	var u := clampf(local_t / maxf(0.01, duration), 0.0, 1.0)
	var ramp_in := 0.0 if start_moving else 0.24
	var ramp_out := 0.0 if end_moving else 0.26
	var prof := _trapezoid_motion(u, ramp_in, ramp_out)
	var sample := _sample_polyline(pts, prof.x)
	var total_xz: float = float(sample["total_xz"])
	var speed_mps := (total_xz / maxf(0.01, duration)) * prof.y

	if speed_mps > max_walk_speed_recorded:
		max_walk_speed_recorded = speed_mps
	if speed_mps > 0.25:
		walk_speed_samples.append(speed_mps)

	if _kavita_rig:
		_kavita_rig.global_position = sample["pos"] as Vector3
		var d: Vector3 = sample["dir"] as Vector3
		var desired_yaw := atan2(d.x, d.z)
		if snap_yaw_on_cut:
			_kavita_rig.rotation.y = desired_yaw
		else:
			_kavita_rig.rotation.y = lerp_angle(_kavita_rig.rotation.y, desired_yaw, 1.0 - exp(-4.8 * delta))

		# Synchronized footstep + subtle cloth rustle audio locked directly to foot-plant stride half-cycles
		if speed_mps > 0.22:
			var wp: float = float(_kavita_rig.get("walk_phase"))
			var step_half := int(floor(wp / PI))
			if step_half != _prev_step_half:
				_prev_step_half = step_half
				if _audio:
					_audio.call("play_footstep", 0.94 + float(abs(step_half) % 3) * 0.06, is_stone_surface)

	return speed_mps


func _process(delta: float) -> void:
	var dt := clampf(delta, 0.0001, 0.05)
	_phase_elapsed += dt
	if _play_activated:
		_total_runtime_since_play += dt

	var kavita_speed := 0.0
	var use_suit := (current_phase == MasterPhase.BEAT07_FLASHBACK_3_SUIT_MEMORY)
	var outdoor_wind_active := (current_phase >= MasterPhase.BEAT01_ESTATE_REVEAL and current_phase != MasterPhase.BEAT07_FLASHBACK_3_SUIT_MEMORY)

	# Update unified wind simulation (feeds hair, scarf, fringes, foliage, ash, sky clouds, and wind audio!)
	var w_dir := Vector3(0.91, 0.08, -0.41).normalized()
	var w_str := 0.0
	var w_flt := 0.0
	var w_ph := 0.0
	if _wind_ctrl:
		_wind_ctrl.call("update_wind", dt, outdoor_wind_active)
		w_dir = _wind_ctrl.get("wind_world_dir") as Vector3
		w_str = float(_wind_ctrl.get("wind_strength"))
		w_flt = float(_wind_ctrl.get("wind_flutter"))
		w_ph = float(_wind_ctrl.get("wind_phase"))
		if _env_ctrl:
			_env_ctrl.call("set_wind_cloud_motion", float(_wind_ctrl.get("cloud_drift_accum")), Vector2(w_dir.x, w_dir.z))
		if _audio:
			_audio.call("update_wind_audio", dt, w_str, w_flt, outdoor_wind_active, current_phase == MasterPhase.BEAT02B_WIND_GUST_MOMENT)

	# Default wide-shot focus (DoF off on wide views; enabled selectively & smoothly only on close-ups)
	_tgt_dof_dist = 18.0
	_tgt_dof_amount = 0.0
	_tgt_face_key_energy = 0.0
	_tgt_face_key_color = Color(0.86, 0.88, 0.96, 1.0)

	if _kavita_rig:
		_kavita_rig.set("target_look_yaw_deg", 0.0)
		_kavita_rig.set("target_look_pitch_deg", 0.0)
		_kavita_rig.set("target_hand_reach", 0.0)
		_kavita_rig.set("target_crying_body", 0.0)
		_kavita_rig.set("target_shout_impulse", 0.0)
		_kavita_rig.set("target_return_grief_bow", 0.0)
		_kavita_rig.set("is_climbing_stairs", false)

	match current_phase:
		MasterPhase.BEAT01_MENU_WAITING:
			var bx := sin(_phase_elapsed * 0.42) * 0.009
			var by := cos(_phase_elapsed * 0.34) * 0.005
			_cam_pos = CAM_MENU_POS + Vector3(bx, by, 0.0)
			_cam_look = CAM_MENU_LOOK
			_cam_fov = CAM_MENU_FOV
			if _hover_light:
				_hover_light.light_energy = lerpf(_hover_light.light_energy, 1.2 if _is_hovering_play else 0.0, 1.0 - exp(-9.0 * dt))

		MasterPhase.BEAT01_PLAY_FALL_SETTLE:
			if _plate:
				var p := _plate.global_position
				var ft := smoothstep(0.0, 1.0, clampf((_phase_elapsed - CLICK_UNLATCH_DELAY) / 1.35, 0.0, 1.0))
				var low_t := Vector3(p.x + CAM_LOW_OFFSET.x, CAM_LOW_OFFSET.y, p.z + CAM_LOW_OFFSET.z)
				_cam_pos = _cam_pos.lerp(CAM_MENU_POS.lerp(low_t, ft), 1.0 - exp(-5.0 * dt))
				_cam_look = _cam_look.lerp(Vector3(p.x, maxf(0.03, p.y), p.z), 1.0 - exp(-7.5 * dt))
				_cam_fov = lerpf(_cam_fov, 37.0, 1.0 - exp(-3.5 * dt))
				if _env_runtime:
					_env_runtime.fog_depth_end = lerpf(4.6, 7.6, ft)
					_env_runtime.ambient_light_energy = lerpf(0.14, 0.24, ft)
				if _key_spot:
					_key_spot.look_at(_cam_look, Vector3.UP)
					_key_spot.light_energy = lerpf(3.15, 3.65, ft)
				if _plate_settle_rim:
					# NEON-P0-03 (DEF-01 Fix): Cool grazing rim illuminates cast-bronze bevels, shadow & floor grit on impact
					var rim_u := smoothstep(0.75, 0.12, p.y)
					_plate_settle_rim.global_position = Vector3(p.x - 0.52, 0.44, p.z - 0.58)
					_plate_settle_rim.light_energy = 0.68 * rim_u

		MasterPhase.BEAT01_ROAD_REVEAL:
			var t := clampf(_phase_elapsed / 2.7, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			if _env_ctrl:
				_env_ctrl.call("set_menu_atmosphere_override", true, lerpf(1.0, 0.62, s))
			if _floor_shader_mat:
				_floor_shader_mat.set_shader_parameter("reveal_origin", _settled_plate_pos)
				_floor_shader_mat.set_shader_parameter("reveal_radius", lerpf(0.0, 15.5, s))
				_floor_shader_mat.set_shader_parameter("veil_opacity", 1.0)
			if _env_runtime:
				_env_runtime.fog_depth_begin = lerpf(0.9, 5.4, s)
				_env_runtime.fog_depth_end = lerpf(7.6, 19.5, s)
				_env_runtime.fog_sky_affect = lerpf(1.0, 0.72, s)
				_env_runtime.fog_light_color = FOG_COLOR_MENU.lerp(Color(0.048, 0.072, 0.115, 1.0), s)
				_env_runtime.ambient_light_energy = lerpf(0.24, 0.28, s)
			if _moon_light: _moon_light.light_energy = lerpf(0.0, 0.34, s)
			if _plate_settle_rim: _plate_settle_rim.light_energy = lerpf(0.68, 0.36, s)
			var road_end := Vector3(_settled_plate_pos.x + CAM_ROAD_END_OFFSET.x, CAM_ROAD_END_OFFSET.y, _settled_plate_pos.z + CAM_ROAD_END_OFFSET.z)
			_cam_pos = _cam_pos.lerp(_phase_cam_start.lerp(road_end, s), 1.0 - exp(-5.0 * dt))
			_cam_look = _cam_look.lerp(_settled_plate_pos + Vector3(0.0, 0.03, -0.35 * s), 1.0 - exp(-5.0 * dt))
			_cam_fov = lerpf(_phase_fov_start, 40.0, s)
			if t >= 1.0: _enter_phase(MasterPhase.BEAT01_ESTATE_REVEAL)

		MasterPhase.BEAT01_ESTATE_REVEAL:
			var t := clampf(_phase_elapsed / 2.9, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			if _env_ctrl:
				_env_ctrl.call("set_menu_atmosphere_override", true, lerpf(0.62, 0.08, s))
			if _floor_shader_mat:
				_floor_shader_mat.set_shader_parameter("reveal_radius", lerpf(15.5, 40.0, s))
				_floor_shader_mat.set_shader_parameter("veil_opacity", lerpf(1.0, 0.0, smoothstep(0.32, 1.0, t)))
			if _floor_veil and t >= 0.99: _floor_veil.visible = false
			if _env_runtime:
				_env_runtime.fog_depth_begin = lerpf(5.4, 15.0, s)
				_env_runtime.fog_depth_end = lerpf(19.5, 68.0, s)
				_env_runtime.fog_sky_affect = lerpf(0.72, 0.24, s)
				_env_runtime.fog_light_color = Color(0.048, 0.072, 0.115, 1.0).lerp(Color(0.11, 0.18, 0.31, 1.0), s)
				_env_runtime.ambient_light_color = Color(0.18, 0.22, 0.30, 1.0).lerp(Color(0.24, 0.35, 0.54, 1.0), s)
				_env_runtime.ambient_light_energy = lerpf(0.28, 0.46, s)
			if _moon_light: _moon_light.light_energy = lerpf(0.36, 0.88, s)
			if _key_spot: _key_spot.light_energy = lerpf(3.45, 1.25, s)
			if _plate_settle_rim: _plate_settle_rim.light_energy = lerpf(0.36, 0.0, s)
			_cam_pos = _cam_pos.lerp(_phase_cam_start.lerp(CAM_ESTATE_END_POS, s), 1.0 - exp(-4.6 * dt))
			_cam_look = _cam_look.lerp(_settled_plate_pos.lerp(Vector3(0.0, 1.35, 56.0), s * 0.48), 1.0 - exp(-4.6 * dt))
			_cam_fov = lerpf(_phase_fov_start, 43.0, s)
			if t >= 1.0: _enter_phase(MasterPhase.BEAT01_HOUSE_REVEAL)

		MasterPhase.BEAT01_HOUSE_REVEAL:
			var t := clampf(_phase_elapsed / 4.0, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			if _env_ctrl:
				_env_ctrl.call("set_menu_atmosphere_override", true, lerpf(0.08, 0.0, s))
			if _env_runtime:
				_env_runtime.fog_depth_begin = lerpf(15.0, 48.0, s)
				_env_runtime.fog_depth_end = lerpf(68.0, 310.0, s)
				_env_runtime.fog_depth_curve = lerpf(1.35, 1.0, s)
				_env_runtime.fog_sky_affect = lerpf(0.24, 0.14, s)
				_env_runtime.ambient_light_energy = lerpf(0.46, 0.54, s)
			if _moon_light: _moon_light.light_energy = lerpf(0.88, 1.16, s)
			if _key_spot: _key_spot.light_energy = lerpf(1.25, 0.82, s)
			_cam_pos = _cam_pos.lerp(_phase_cam_start.lerp(CAM_HOUSE_REVEAL_POS, s), 1.0 - exp(-4.2 * dt))
			_cam_look = _cam_look.lerp(_phase_look_start.lerp(CAM_HOUSE_REVEAL_LOOK, s), 1.0 - exp(-4.2 * dt))
			_cam_fov = lerpf(_phase_fov_start, 50.0, s)
			if t >= 1.0: _enter_phase(MasterPhase.BEAT02_KAVITA_AT_OUTER_GATE)

		MasterPhase.BEAT02_KAVITA_AT_OUTER_GATE:
			# Smooth glide revealing Kavita standing calmly at her initial position outside the open outer gate
			var t := clampf(_phase_elapsed / 2.6, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			_cam_pos = _phase_cam_start.lerp(Vector3(1.92, 1.62, 67.2), s)
			_cam_look = _phase_look_start.lerp(Vector3(-0.10, 1.65, 57.5), s)
			_cam_fov = lerpf(_phase_fov_start, 41.0, s)
			if t >= 1.0: _enter_phase(MasterPhase.BEAT02B_WIND_GUST_MOMENT)

		MasterPhase.BEAT02B_WIND_GUST_MOMENT:
			# NEON-P0-01 (DEF-02 Fix): North-West 3/4 frontal-profile medium close-up framing Kavita's face,
			# billowing wool scarf, 20 fringes & 47-bone hair against the West Stone Gate Pillar, Open Iron Gate,
			# swaying estate canopy trees & layered blue-indigo cloudy sky (eliminates flat southern horizon & corner shrub blobs!)
			var dur := 7.0
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			if _subshot_idx != 0:
				_subshot_idx = 0
				_cam_pos = Vector3(1.52, 1.36, 64.18)
				_cam_look = Vector3(-0.18, 1.42, 63.72)
				_cam_fov = 33.5
				_snap_dof_focus_now(2.55, 0.026)
			else:
				var drift_pos := Vector3(1.52, 1.36, 64.18).lerp(Vector3(1.60, 1.39, 64.06), s)
				var drift_look := Vector3(-0.18, 1.42, 63.72).lerp(Vector3(-0.22, 1.41, 63.68), s)
				_cam_pos = _cam_pos.lerp(drift_pos, 1.0 - exp(-3.2 * dt))
				_cam_look = _cam_look.lerp(drift_look, 1.0 - exp(-3.6 * dt))
				_cam_fov = lerpf(_cam_fov, 32.5, 1.0 - exp(-1.8 * dt))

			# Natural eye/head response gazing slightly ENE across the open gate threshold as the gust peaks, then settling
			if _kavita_rig:
				var gust_react := smoothstep(1.5, 3.6, _phase_elapsed) * (1.0 - smoothstep(4.9, 6.7, _phase_elapsed))
				_kavita_rig.set("target_look_yaw_deg", -28.0 - 10.0 * gust_react)
				_kavita_rig.set("target_look_pitch_deg", 1.5 + 2.5 * gust_react)
			# Soft distanced SpotLight3D portrait key (3.5m away, 48 deg soft cone — natural 4:1 cinema wrap!)
			_tgt_dof_dist = 2.55
			_tgt_dof_amount = 0.026
			_tgt_face_key_energy = 0.86
			_tgt_face_key_pos = Vector3(2.45, 1.88, 63.35)
			_tgt_face_key_aim = Vector3(-0.08, 1.45, 64.16)
			if not _wind_gust_expr_set and _phase_elapsed >= 2.2:
				_wind_gust_expr_set = true
				if _face_ctrl: _face_ctrl.call("set_expression", FaceCtrlScript.ExpressionPreset.WIND_CHILL_PENSIVE)
			if t >= 1.0:
				_snap_dof_focus_now(18.0, 0.0)
				_enter_phase(MasterPhase.BEAT03_KAVITA_ENTERS_ESTATE)

		MasterPhase.BEAT03_KAVITA_ENTERS_ESTATE:
			# Intelligently edited 2-shot entry at slower natural cautious speed (~0.76-0.80 m/s)
			var shot_a_dur := 4.4
			var shot_b_dur := 4.8
			if _phase_elapsed < shot_a_dur:
				# Shot 3A: Smooth start from standing position walking gently through open outer gate
				var new_cut := (_subshot_idx != 0)
				_subshot_idx = 0
				kavita_speed = _drive_walk_shot(dt, _seg_3a_gate_entry, _phase_elapsed, shot_a_dur, false, true, false, false)
				var kp := _kavita_rig.global_position
				var u := clampf(_phase_elapsed / shot_a_dur, 0.0, 1.0)
				var ct := kp + Vector3(lerpf(1.95, 1.65, u), 1.56, lerpf(3.15, 2.85, u))
				var cl := kp + Vector3(-0.15, 1.24, -2.6)
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 40.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.8 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.5 * dt))
			else:
				# Shot 3B: Side-3/4 editorial angle cut advancing along driveway approaching the Burned Tree
				# Clearly reveals lateral leg stride, knee flexion, heel-to-toe roll & coordinated arm/torso motion
				var lt := _phase_elapsed - shot_a_dur
				var new_cut := (_subshot_idx != 1)
				_subshot_idx = 1
				kavita_speed = _drive_walk_shot(dt, _seg_3b_tree_approach, lt, shot_b_dur, true, false, false, new_cut)
				var kp := _kavita_rig.global_position
				var ct := kp + Vector3(2.38, 1.36, 1.62)
				var cl := kp + Vector3(-0.22, 1.02, -0.58)
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 38.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.8 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.5 * dt))
				# Eyes begin noticing the scorched tree softly during final deceleration
				if lt > shot_b_dur - 1.05 and _kavita_rig:
					var notice_u := smoothstep(0.0, 1.0, (lt - (shot_b_dur - 1.05)) / 1.05)
					_kavita_rig.set("target_look_yaw_deg", 26.0 * notice_u)
					_kavita_rig.set("target_look_pitch_deg", -4.0 * notice_u)
				if lt >= shot_b_dur:
					_enter_phase(MasterPhase.BEAT04_TREE_OBSERVE)

		MasterPhase.BEAT04_TREE_OBSERVE:
			# NEON-P0-02 (DEF-03 Fix): 2-Shot Landmark Discovery (SHOT_03_01) -> Reverse 3/4 Frontal Reaction CU (SHOT_03_02)
			var dur := 3.30
			var split_t := 1.70
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			if _kavita_rig:
				_kavita_rig.set("target_look_yaw_deg", 56.0)
				_kavita_rig.set("target_look_pitch_deg", -8.0)
				if _phase_elapsed > 0.45:
					var body_turn_target := atan2(-0.52, -0.85) # Gentle ~22 deg partial pivot toward tree
					_kavita_rig.rotation.y = lerp_angle(_kavita_rig.rotation.y, body_turn_target, 1.0 - exp(-1.8 * dt))
			if _phase_elapsed < split_t:
				# SHOT_03_01: Over-shoulder two-shot establishing stationary Kavita & Burned Tree landmark
				_subshot_idx = 0
				var s0 := smoothstep(0.0, 1.0, _phase_elapsed / split_t)
				var kp := _kavita_rig.global_position
				_cam_pos = _cam_pos.lerp(Vector3(-0.35, 1.54, 49.40), 1.0 - exp(-2.6 * dt))
				_cam_look = _cam_look.lerp(kp.lerp(Vector3(-6.8, 2.25, 47.2), 0.68 * s0) + Vector3(0.0, 0.65, 0.0), 1.0 - exp(-3.0 * dt))
				_cam_fov = lerpf(_cam_fov, 40.0, 1.0 - exp(-2.4 * dt))
			else:
				# SHOT_03_02: Reverse 3/4 frontal reaction CU (South-West of eyeline -> strict 180-deg screen-left gaze match!)
				var lt := _phase_elapsed - split_t
				var u1 := clampf(lt / (dur - split_t), 0.0, 1.0)
				if _subshot_idx != 1:
					_subshot_idx = 1
					_cam_pos = Vector3(-3.05, 1.50, 49.05)
					_cam_look = Vector3(-1.62, 1.47, 48.30)
					_cam_fov = 34.0
					_snap_dof_focus_now(2.40, 0.028)
				else:
					_cam_pos = Vector3(-3.05, 1.50, 49.05).lerp(Vector3(-2.95, 1.51, 48.98), smoothstep(0.0, 1.0, u1))
					_cam_look = Vector3(-1.62, 1.47, 48.30)
					_cam_fov = 34.0
				_tgt_dof_dist = 2.40
				_tgt_dof_amount = 0.028
				_tgt_face_key_pos = Vector3(-4.45, 2.18, 49.65)
				_tgt_face_key_aim = Vector3(-1.62, 1.47, 48.30)
				_tgt_face_key_energy = 0.72
				# NEON-P2-01: 0.18s J-cut acoustic pre-roll & subtle warm pre-flashback eye flicker
				if _phase_elapsed >= dur - 0.18:
					if not _jcut_fb1_fired:
						_jcut_fb1_fired = true
						if _audio and _audio.has_method("play_jcut_flashback_preroll"):
							_audio.call("play_jcut_flashback_preroll", -9.0, 0.96)
					_tgt_face_key_color = Color(0.98, 0.78, 0.58, 1.0)
					_tgt_face_key_energy = 0.88
			if t >= 1.0:
				_snap_dof_focus_now(18.0, 0.0)
				_enter_phase(MasterPhase.BEAT04_FLASHBACK_1_HOUSE_FIRE)

		MasterPhase.BEAT04_FLASHBACK_1_HOUSE_FIRE:
			var t := clampf(_phase_elapsed / 4.6, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			_cam_pos = Vector3(-14.5, 6.2, 43.5).lerp(Vector3(-10.2, 5.8, 37.5), s)
			_cam_look = Vector3(0.0, 6.4, 8.0).lerp(Vector3(0.0, 6.6, 6.5), s)
			_cam_fov = 46.0
			if t >= 1.0: _enter_phase(MasterPhase.BEAT05_WALK_TO_BENCH)

		MasterPhase.BEAT05_WALK_TO_BENCH:
			# Intelligently edited 2-shot walk to turnaround & Final Burned Bench (~0.76-0.80 m/s)
			var shot_a_dur := 3.8
			var shot_b_dur := 4.6
			if _phase_elapsed < shot_a_dur:
				var new_cut := (_subshot_idx != 0)
				_subshot_idx = 0
				kavita_speed = _drive_walk_shot(dt, _seg_5a_leave_tree, _phase_elapsed, shot_a_dur, false, true, false, false)
				var kp := _kavita_rig.global_position
				var ct := kp + Vector3(2.10, 1.68, 3.25)
				var cl := kp + Vector3(-0.65, 1.24, -2.0)
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 40.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.8 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.4 * dt))
			else:
				# Shot 5B: Clean medium half-body walking tracking shot (below hips — never crops elbows/wrists)
				# Clearly shows torso counter-rotation, shoulder roll, elbow/wrist swing & stabilized head cadence
				var lt := _phase_elapsed - shot_a_dur
				var new_cut := (_subshot_idx != 1)
				_subshot_idx = 1
				kavita_speed = _drive_walk_shot(dt, _seg_5b_bench_approach, lt, shot_b_dur, true, false, false, new_cut)
				var kp := _kavita_rig.global_position
				var ct := kp + Vector3(1.52, 1.44, 1.38)
				var cl := kp + Vector3(-0.18, 1.18, -0.35)
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 36.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.8 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.4 * dt))
				# Eyes start shifting toward Final Burned Bench during final deceleration
				if lt > shot_b_dur - 0.95 and _kavita_rig:
					var notice_u := smoothstep(0.0, 1.0, (lt - (shot_b_dur - 0.95)) / 0.95)
					_kavita_rig.set("target_look_yaw_deg", 28.0 * notice_u)
					_kavita_rig.set("target_look_pitch_deg", 6.0 * notice_u)
				if lt >= shot_b_dur:
					_enter_phase(MasterPhase.BEAT05_BENCH_OBSERVE)

		MasterPhase.BEAT05_BENCH_OBSERVE:
			# NEON-P0-02 (DEF-03 Fix): 2-Shot Bench Discovery (SHOT_04_03) -> Reverse 3/4 Frontal Distress CU (SHOT_04_04)
			var dur := 3.20
			var split_t := 1.60
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			if _kavita_rig:
				_kavita_rig.set("target_look_yaw_deg", 58.0)
				_kavita_rig.set("target_look_pitch_deg", 11.0)
				if _phase_elapsed > 0.35:
					var body_turn_target := atan2(-0.74, -0.67)
					_kavita_rig.rotation.y = lerp_angle(_kavita_rig.rotation.y, body_turn_target, 1.0 - exp(-1.9 * dt))
			if _phase_elapsed < split_t:
				# SHOT_04_03: Two-shot establishing charred wooden bench & Kavita's torso pivot
				_subshot_idx = 0
				var s0 := smoothstep(0.0, 1.0, _phase_elapsed / split_t)
				_cam_pos = _cam_pos.lerp(Vector3(-5.65, 1.56, 35.45), 1.0 - exp(-2.6 * dt))
				_cam_look = _cam_look.lerp(Vector3(-7.05, 1.28, 33.8).lerp(Vector3(-10.8, 0.65, 33.6), 0.74 * s0), 1.0 - exp(-3.0 * dt))
				_cam_fov = lerpf(_cam_fov, 39.0, 1.0 - exp(-2.4 * dt))
			else:
				# SHOT_04_04: Reverse 3/4 frontal reaction CU (South-West of eyeline -> strict 180-deg screen-left gaze match!)
				var lt := _phase_elapsed - split_t
				var u1 := clampf(lt / (dur - split_t), 0.0, 1.0)
				if _subshot_idx != 1:
					_subshot_idx = 1
					_cam_pos = Vector3(-8.55, 1.44, 34.55)
					_cam_look = Vector3(-7.05, 1.45, 33.80)
					_cam_fov = 34.0
					_snap_dof_focus_now(2.45, 0.028)
				else:
					_cam_pos = Vector3(-8.55, 1.44, 34.55).lerp(Vector3(-8.46, 1.45, 34.48), smoothstep(0.0, 1.0, u1))
					_cam_look = Vector3(-7.05, 1.45, 33.80)
					_cam_fov = 34.0
				_tgt_dof_dist = 2.45
				_tgt_dof_amount = 0.028
				_tgt_face_key_pos = Vector3(-9.95, 2.12, 35.10)
				_tgt_face_key_aim = Vector3(-7.05, 1.45, 33.80)
				_tgt_face_key_energy = 0.72
				if _phase_elapsed >= dur - 0.18:
					if not _jcut_fb2_fired:
						_jcut_fb2_fired = true
						if _audio and _audio.has_method("play_jcut_flashback_preroll"):
							_audio.call("play_jcut_flashback_preroll", -9.4, 1.04)
					_tgt_face_key_color = Color(0.98, 0.76, 0.54, 1.0)
					_tgt_face_key_energy = 0.86
			if t >= 1.0:
				_snap_dof_focus_now(18.0, 0.0)
				_enter_phase(MasterPhase.BEAT05_FLASHBACK_2_BENCH_FIRE)

		MasterPhase.BEAT05_FLASHBACK_2_BENCH_FIRE:
			var t := clampf(_phase_elapsed / 4.6, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			_cam_pos = Vector3(-7.6, 1.28, 35.4).lerp(Vector3(-8.25, 1.38, 34.65), s)
			_cam_look = Vector3(-10.8, 0.62, 33.6)
			_cam_fov = 38.0
			if t >= 1.0: _enter_phase(MasterPhase.BEAT06_WALK_TO_INNER_ENTRANCE)

		MasterPhase.BEAT06_WALK_TO_INNER_ENTRANCE:
			# Intelligently edited 2-shot approach: Forecourt stone steps ascent -> Inner porch arrival (~0.74 m/s)
			var shot_a_dur := 4.8
			var shot_b_dur := 5.2
			if _phase_elapsed < shot_a_dur:
				var new_cut := (_subshot_idx != 0)
				_subshot_idx = 0
				if _kavita_rig: _kavita_rig.set("is_climbing_stairs", _phase_elapsed >= 0.75 and _phase_elapsed <= 3.65)
				kavita_speed = _drive_walk_shot(dt, _seg_6a_forecourt_steps, _phase_elapsed, shot_a_dur, true, true, true, new_cut)
				var kp := _kavita_rig.global_position
				var u := clampf(_phase_elapsed / shot_a_dur, 0.0, 1.0)
				var ct := Vector3(lerpf(2.05, 1.55, u), lerpf(1.92, 2.24, u), lerpf(29.8, 27.4, u))
				var cl := kp + Vector3(-0.10, 1.15, -1.6)
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 40.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.8 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.4 * dt))
			else:
				var lt := _phase_elapsed - shot_a_dur
				var new_cut := (_subshot_idx != 1)
				_subshot_idx = 1
				if _kavita_rig: _kavita_rig.set("is_climbing_stairs", lt >= 0.30 and lt <= 2.15)
				kavita_speed = _drive_walk_shot(dt, _seg_6b_porch_approach, lt, shot_b_dur, true, false, true, new_cut)
				# NEON-P3-01 (DEC-02 Bridge): Subtle 1.8s portico breeze swell (0.16 -> 0.34 -> 0.20) as Kavita halts at inner entrance
				if lt >= 3.40 and _wind_ctrl and _kavita_rig:
					var b_u := clampf((lt - 3.40) / 1.80, 0.0, 1.0)
					var porch_w := 0.18 + 0.16 * sin(b_u * PI)
					_wind_ctrl.call("set_ambient_wind_level", porch_w, _kavita_rig.global_position)
				var kp := _kavita_rig.global_position
				var u := clampf(lt / shot_b_dur, 0.0, 1.0)
				var ct := Vector3(lerpf(-1.42, -1.08, u), lerpf(2.18, 2.15, u), lerpf(11.6, 9.65, u))
				var cl := Vector3(0.0, maxf(1.65, kp.y + 1.08), minf(kp.z - 1.6, 5.8))
				if new_cut:
					_cam_pos = ct
					_cam_look = cl
					_cam_fov = 40.0
				else:
					_cam_pos = _cam_pos.lerp(ct, 1.0 - exp(-2.6 * dt))
					_cam_look = _cam_look.lerp(cl, 1.0 - exp(-3.2 * dt))
				if lt >= shot_b_dur:
					_enter_phase(MasterPhase.BEAT06_PHOTO_DISCOVERY)

		MasterPhase.BEAT06_PHOTO_DISCOVERY:
			# NEON-P0-02 (DEF-05 Fix): Staged Downward Gaze Follow + Macro Broken Photo Insert (SHOT_05_03, 3.20s)
			# -> Tight Low-Angle Emotional Recognition Shock Close-Up on Kavita's Face (SHOT_05_04, 1.20s)
			var insert_dur := 3.20
			var react_dur := 1.20
			var dur := insert_dur + react_dur
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			if _kavita_rig:
				var gaze_u := smoothstep(0.0, 1.35, _phase_elapsed)
				_kavita_rig.set("target_look_pitch_deg", lerpf(8.0, 35.0, gaze_u))
				_kavita_rig.set("target_look_yaw_deg", lerpf(-4.0, -16.0, gaze_u))
			if _phase_elapsed < insert_dur:
				_subshot_idx = 0
				var ti := _phase_elapsed / insert_dur
				if ti < 0.28:
					var p0 := smoothstep(0.0, 1.0, ti / 0.28)
					_cam_pos = _phase_cam_start.lerp(Vector3(-0.62, 2.28, 8.38), p0)
					_cam_look = _phase_look_start.lerp(Vector3(-0.08, 2.10, 7.30), p0)
					_cam_fov = lerpf(_phase_fov_start, 37.0, p0)
				elif ti < 0.62:
					var p1 := smoothstep(0.0, 1.0, (ti - 0.28) / 0.34)
					_cam_pos = Vector3(-0.62, 2.28, 8.38).lerp(Vector3(0.08, 1.64, 7.36), p1)
					_cam_look = Vector3(-0.08, 2.10, 7.30).lerp(Vector3(0.32, 1.18, 6.68), p1)
					_cam_fov = lerpf(37.0, 33.5, p1)
				else:
					var p2 := smoothstep(0.0, 1.0, (ti - 0.62) / 0.38)
					_cam_pos = Vector3(0.08, 1.64, 7.36).lerp(Vector3(0.31, 1.58, 6.94), p2)
					_cam_look = Vector3(0.32, 1.18, 6.68)
					_cam_fov = lerpf(33.5, 30.5, p2)
					_tgt_dof_dist = 2.60
					_tgt_dof_amount = 0.016
			else:
				# SHOT_05_04: Tight low-angle close-up capturing Kavita's stricken recognition on the porch before FB3
				var lr := _phase_elapsed - insert_dur
				var ur := clampf(lr / react_dur, 0.0, 1.0)
				if _subshot_idx != 1:
					_subshot_idx = 1
					_cam_pos = Vector3(0.24, 2.28, 6.52)
					_cam_look = Vector3(-0.16, 2.55, 7.76)
					_cam_fov = 31.0
					_snap_dof_focus_now(2.05, 0.030)
				else:
					_cam_pos = Vector3(0.24, 2.28, 6.52).lerp(Vector3(0.22, 2.31, 6.58), smoothstep(0.0, 1.0, ur))
					_cam_look = Vector3(-0.16, 2.55, 7.76)
					_cam_fov = 31.0
				_tgt_dof_dist = 2.05
				_tgt_dof_amount = 0.030
				_tgt_face_key_pos = Vector3(1.55, 2.76, 5.75)
				_tgt_face_key_aim = Vector3(-0.16, 2.55, 7.76)
				_tgt_face_key_energy = 0.62
				if _phase_elapsed >= dur - 0.18 and not _jcut_fb3_fired:
					_jcut_fb3_fired = true
					if _audio and _audio.has_method("play_jcut_flashback_preroll"):
						_audio.call("play_jcut_flashback_preroll", -10.2, 0.88)
			if t >= 1.0:
				_snap_dof_focus_now(2.60, 0.050)
				_enter_phase(MasterPhase.BEAT07_FLASHBACK_3_SUIT_MEMORY)

		MasterPhase.BEAT07_FLASHBACK_3_SUIT_MEMORY:
			# NEON-P1-01 (DEF-06 Fix): 2-Shot Emotional Coverage in Fire-Night Chiaroscuro Memory Space
			# SHOT_06_01 (0.0-2.60s): Medium crimson Indian Suit & trembling hands (1st loud "Arav!")
			# SHOT_06_02 (2.60-5.40s): Intimate tear-lit facial close-up (2nd desperate "Arav!")
			var dur := 5.40
			var split_t := 2.60
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			if _kavita_rig:
				_kavita_rig.set("target_crying_body", 0.92)
			var shout_now := (_phase_elapsed >= 0.78 and _phase_elapsed <= 2.05) or (_phase_elapsed >= 2.64 and _phase_elapsed <= 3.92)
			if _kavita_rig:
				_kavita_rig.set("target_shout_impulse", 0.85 if shout_now else 0.16)
			if not _fb3_call1_fired and _phase_elapsed >= 0.78:
				_fb3_call1_fired = true
				if _audio: _audio.call("trigger_dialogue_cue", "DLG_FB3_ARAV_CALL_1", "Arav! Arav!", "LOUD_CRYING_GRIEF_AND_DISTRESS", true)
			if not _fb3_call2_fired and _phase_elapsed >= 2.64:
				_fb3_call2_fired = true
				if _audio: _audio.call("trigger_dialogue_cue", "DLG_FB3_ARAV_CALL_2", "Arav! Arav!", "LOUD_CRYING_GRIEF_AND_DISTRESS_REPEATED", true)
			if _face_ctrl:
				var vox_amp := float(_audio.call("get_voice_peak_amplitude")) if (_audio and _audio.has_method("get_voice_peak_amplitude")) else -1.0
				_face_ctrl.call("set_arav_lip_sync", _phase_elapsed >= 0.78 and _phase_elapsed <= 4.25, _phase_elapsed - 0.78, true, vox_amp)
			if _phase_elapsed < split_t:
				var u0 := smoothstep(0.0, 1.0, _phase_elapsed / split_t)
				if _subshot_idx != 0:
					_subshot_idx = 0
					_snap_dof_focus_now(2.90, 0.022)
				_tgt_dof_dist = 2.90
				_tgt_dof_amount = 0.022
				_cam_pos = Vector3(0.08, 1.42, -88.18).lerp(Vector3(0.05, 1.44, -88.46), u0)
				_cam_look = Vector3(0.0, 1.36, -90.0)
				_cam_fov = 35.0
			else:
				var u1 := smoothstep(0.0, 1.0, (_phase_elapsed - split_t) / (dur - split_t))
				if _subshot_idx != 1:
					_subshot_idx = 1
					_snap_dof_focus_now(2.35, 0.024)
				_tgt_dof_dist = 2.35
				_tgt_dof_amount = 0.024
				_cam_pos = Vector3(-0.12, 1.48, -88.88).lerp(Vector3(-0.08, 1.49, -89.02), u1)
				_cam_look = Vector3(0.0, 1.45, -90.0)
				_cam_fov = 31.0
			if t >= 1.0:
				_snap_dof_focus_now(12.0, 0.0)
				_enter_phase(MasterPhase.BEAT08_RETURN_AND_HAND_CONTACT)

		MasterPhase.BEAT08_RETURN_AND_HAND_CONTACT:
			# NEON-P1-02: SHOT_07_01 (0.0-1.55s bowed somatic return & 2 slow stone steps)
			# -> SHOT_08_01 (1.55-2.80s right arm reach & flush open-palm door contact)
			var dur := 2.80
			var t := clampf(_phase_elapsed / dur, 0.0, 1.0)
			var step_dur := 1.55
			var step_u := clampf(_phase_elapsed / step_dur, 0.0, 1.0)
			var prof := _trapezoid_motion(step_u, 0.25, 0.30)
			if _kavita_rig:
				_kavita_rig.global_position = Vector3(0.05, 1.16, 7.04).lerp(Vector3(0.18, 1.16, 6.08), prof.x)
				_kavita_rig.rotation.y = lerp_angle(_kavita_rig.rotation.y, PI, 1.0 - exp(-5.0 * dt))
				# Decaying post-flashback grief bow & downcast gaze lifting slowly toward the burned door
				var bow_decay := 1.0 - smoothstep(0.0, 1.50, _phase_elapsed)
				_kavita_rig.set("target_return_grief_bow", bow_decay)
				_kavita_rig.set("target_look_pitch_deg", lerpf(2.0, 14.0, bow_decay))
				kavita_speed = (0.97 / step_dur) * prof.y if step_u < 1.0 else 0.0
				if kavita_speed > 0.22:
					var wp: float = float(_kavita_rig.get("walk_phase"))
					var step_half := int(floor(wp / PI))
					if step_half != _prev_step_half:
						_prev_step_half = step_half
						if _audio: _audio.call("play_footstep", 0.96, true)
				var reach_t := clampf((_phase_elapsed - 1.15) / 1.30, 0.0, 1.0)
				_kavita_rig.set("target_hand_reach", smoothstep(0.0, 1.0, reach_t))
			if _phase_elapsed >= 1.55:
				_tgt_dof_dist = 2.50
				_tgt_dof_amount = 0.036
			if not _b8_contact_sfx_fired and _phase_elapsed >= 2.40:
				_b8_contact_sfx_fired = true
				if _audio: _audio.call("play_sfx", "sfx_door_hand_contact", -5.2)
			_cam_pos = Vector3(1.38, 2.26, 7.26).lerp(Vector3(1.06, 2.34, 6.52), smoothstep(0.0, 1.0, t))
			_cam_look = Vector3(0.20, 2.26, 5.70).lerp(Vector3(0.22, 2.32, 5.71), smoothstep(0.0, 1.0, t))
			_cam_fov = lerpf(38.0, 37.0, smoothstep(0.0, 1.0, t))
			if t >= 1.0: _enter_phase(MasterPhase.BEAT08_HOLD_STILLNESS)

		MasterPhase.BEAT08_HOLD_STILLNESS:
			_tgt_dof_dist = 2.4
			_tgt_dof_amount = 0.048
			if _kavita_rig:
				_kavita_rig.set("target_hand_reach", 1.0)
				# Deep pre-shout chest inhale gathering across final 0.35s of the 1.60s silent hold
				if _phase_elapsed >= HAND_HOLD_SECONDS - 0.35:
					var inh_u := smoothstep(0.0, 1.0, (_phase_elapsed - (HAND_HOLD_SECONDS - 0.35)) / 0.35)
					_kavita_rig.set("target_shout_impulse", 0.28 * inh_u)
			_cam_pos = _cam_pos.lerp(Vector3(0.98, 2.38, 6.38), 1.0 - exp(-2.8 * dt))
			_cam_look = _cam_look.lerp(Vector3(0.22, 2.40, 5.72), 1.0 - exp(-3.2 * dt))
			_cam_fov = lerpf(_cam_fov, 36.0, 1.0 - exp(-2.2 * dt))
			if _phase_elapsed >= HAND_HOLD_SECONDS:
				_enter_phase(MasterPhase.BEAT08_FINAL_ARAV_SHOUT)

		MasterPhase.BEAT08_FINAL_ARAV_SHOUT:
			# SHOT_08_03: Intimate door-side facial close-up with broad 48-deg soft porch bounce key (DEF-07 Fix)
			if _subshot_idx != 0:
				_subshot_idx = 0
				_snap_dof_focus_now(2.45, 0.024)
			_tgt_dof_dist = 2.45
			_tgt_dof_amount = 0.024
			_tgt_face_key_energy = 0.78
			_tgt_face_key_pos = Vector3(-1.45, 2.72, 6.68)
			_tgt_face_key_aim = Vector3(0.16, 2.55, 6.08)
			var t := clampf(_phase_elapsed / 2.8, 0.0, 1.0)
			if _kavita_rig:
				_kavita_rig.set("target_hand_reach", 1.0)
				_kavita_rig.set("target_shout_impulse", 1.0 if _phase_elapsed < 1.40 else 0.22)
				_kavita_rig.set("target_look_yaw_deg", 10.0)
				_kavita_rig.set("target_look_pitch_deg", -4.0)
			if not _b8_shout_fired and _phase_elapsed >= 0.08:
				_b8_shout_fired = true
				if _audio:
					_audio.call("trigger_dialogue_cue", "DLG_BEAT08_FINAL_ARAV_SHOUT", "Arav!", "LOUD_EMOTIONALLY_BROKEN_DEEP_SORROW_NOT_A_WHISPER", false)
			if _face_ctrl:
				var vox_amp8 := float(_audio.call("get_voice_peak_amplitude")) if (_audio and _audio.has_method("get_voice_peak_amplitude")) else -1.0
				_face_ctrl.call("set_arav_lip_sync", _phase_elapsed <= 1.45, _phase_elapsed, false, vox_amp8)
			_cam_pos = Vector3(-0.52, 2.55, 5.76).lerp(Vector3(-0.48, 2.56, 5.79), smoothstep(0.0, 1.0, t))
			_cam_look = Vector3(0.16, 2.55, 6.08)
			_cam_fov = 33.0
			if t >= 1.0: _enter_phase(MasterPhase.BEAT08_GAMEPLAY_HANDOFF)

		MasterPhase.BEAT08_GAMEPLAY_HANDOFF:
			# NEON-P1-03 (DEC-03 Safe Default): Zero-snap C1-smooth pull-back into gameplay readiness (DoF -> 0.0000)
			var t := clampf(_phase_elapsed / 2.0, 0.0, 1.0)
			var s := smoothstep(0.0, 1.0, t)
			var kp_end := Vector3(0.18, 1.160, 6.08)
			if _kavita_rig:
				_kavita_rig.set("target_hand_reach", lerpf(1.0, 0.0, s))
			var handoff_pos := Vector3(0.18, 2.68, 6.26) if handoff_first_person_eye_mode else (kp_end + handoff_camera_offset)
			var handoff_look := Vector3(0.18, 2.64, 5.20) if handoff_first_person_eye_mode else Vector3(0.18, 2.38, 5.65)
			_cam_pos = _phase_cam_start.lerp(handoff_pos, s)
			_cam_look = _phase_look_start.lerp(handoff_look, s)
			_cam_fov = lerpf(_phase_fov_start, handoff_fov, s)
			_tgt_dof_dist = 18.0
			_tgt_dof_amount = lerpf(0.060, 0.0, smoothstep(0.0, 0.82, t))
			if t >= 0.96:
				_snap_dof_focus_now(18.0, 0.0)

	# Update V04 skeletal body animator, layered hair/scarf wind dynamics & 57-blendshape facial controller
	if _kavita_rig and _kavita_rig.visible:
		if _face_ctrl and _face_ctrl.has_method("update_face"):
			_face_ctrl.call("update_face", dt, use_suit)
		if _face_ctrl and _face_ctrl.has_method("get_micro_saccade_deg"):
			var sacc: Vector2 = _face_ctrl.call("get_micro_saccade_deg")
			_kavita_rig.set("micro_saccade_deg", sacc)
		if _kavita_rig.has_method("update_pose"):
			_kavita_rig.call("update_pose", dt, kavita_speed, w_dir, w_str, w_flt, w_ph)

	# Smoothly damp selective cinematic DoF & distanced soft-cone SpotLight3D portrait key (zero focus hunting or light snaps)
	if _cam_attrs:
		var k_dof := 1.0 - exp(-5.2 * dt)
		_cur_dof_dist = lerpf(_cur_dof_dist, _tgt_dof_dist, k_dof)
		_cur_dof_amount = lerpf(_cur_dof_amount, _tgt_dof_amount, k_dof)
		_cam_attrs.dof_blur_far_distance = _cur_dof_dist
		_cam_attrs.dof_blur_amount = _cur_dof_amount
		_cam_attrs.dof_blur_far_enabled = (_cur_dof_amount > 0.002)
	if _kavita_face_key:
		_kavita_face_key.light_energy = 0.0
	if _portrait_soft_key:
		_portrait_soft_key.global_position = _portrait_soft_key.global_position.lerp(_tgt_face_key_pos, 1.0 - exp(-6.5 * dt))
		_portrait_soft_key.light_color = _portrait_soft_key.light_color.lerp(_tgt_face_key_color, 1.0 - exp(-6.0 * dt))
		_portrait_soft_key.light_energy = lerpf(_portrait_soft_key.light_energy, _tgt_face_key_energy, 1.0 - exp(-5.5 * dt))
		if _portrait_soft_key.global_position.distance_squared_to(_tgt_face_key_aim) > 0.01:
			_portrait_soft_key.look_at(_tgt_face_key_aim, Vector3.UP)

	_apply_camera_immediate()


func _apply_camera_immediate() -> void:
	if _camera == null:
		return
	_camera.current = true
	_camera.fov = _cam_fov
	_camera.global_position = _cam_pos
	_camera.look_at(_cam_look, Vector3.UP)


func get_walk_speed_summary() -> Dictionary:
	var avg := 0.0
	for v in walk_speed_samples:
		avg += v
	if not walk_speed_samples.is_empty():
		avg /= float(walk_speed_samples.size())
	return {
		"max_walk_speed_mps": max_walk_speed_recorded,
		"avg_walk_speed_mps": avg,
		"sample_count": walk_speed_samples.size(),
	}


func get_exterior_presets() -> Array[String]:
	if _exterior_root and _exterior_root.has_method("get_preview_presets"):
		return _exterior_root.call("get_preview_presets")
	return []
