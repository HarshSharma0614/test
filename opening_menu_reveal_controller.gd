extends Node3D
## ASHES AT 2:13 — Opening Menu to House Reveal Controller (Canonical Story v1.1 — Beat 01)
## Manages:
##  - Full-screen psychological-horror Main Menu waiting strictly for a single mouse click on the 3D PLAY plate
##  - Real RigidBody3D gravity fall, rotation, grounded impact, subtle bounce & friction settle (zero floor clipping)
##  - Continuous smooth camera tracking (zero cuts, zero 1-frame snaps)
##  - Strict plate continuity (same mesh, material, color, dimensions, settled transform & 'PLAY' text unchanged)
##  - Gradual multi-stage environment transformation (Stages A -> B -> C -> D -> E -> Final Hold)
##  - Strictly stops and holds on the final house establishing shot (does NOT continue into Beats 02-08)

const EnvCtrlScript := preload("res://assets/cutscenes/opening_cinematic/scripts/environment_state_controller.gd")

enum RevealStage {
	STAGE_A_MENU_WAITING,
	STAGE_B_FALL_AND_SETTLE,
	STAGE_C_ROAD_REVEAL,
	STAGE_D_ESTATE_REVEAL,
	STAGE_E_HOUSE_REVEAL_ZOOMOUT,
	STAGE_F_FINAL_HOLD,
}

signal stage_changed(stage_id: int, stage_name: String)
signal play_activated()
signal plate_settled(world_pos: Vector3, world_rot_deg: Vector3)
signal house_reveal_completed()

@export var exterior_root_path: NodePath = ^"Environment_Exterior"
@export var env_state_ctrl_path: NodePath = ^"EnvironmentStateController"
@export var camera_path: NodePath = ^"CinematicCamera"
@export var play_plate_path: NodePath = ^"PlayPlate_RigidBody"
@export var menu_overlay_path: NodePath = ^"Opening_MainMenu_Overlay"
@export var floor_veil_path: NodePath = ^"MenuFloor_DissolveVeil"
@export var key_spot_path: NodePath = ^"Menu_Plate_KeySpot"
@export var hover_light_path: NodePath = ^"Menu_Plate_HoverLight"

const CLICK_UNLATCH_DELAY: float = 0.09
const MIN_FALL_TIME_BEFORE_SETTLE: float = 1.25
const MAX_FALL_WAIT_TIME: float = 3.20
const SETTLE_HOLD_REQUIRED: float = 0.32
const STAGE_C_DURATION: float = 3.2
const STAGE_D_DURATION: float = 3.8
const STAGE_E_DURATION: float = 5.4

# Continuous camera path anchors (all smooth-interpolated — zero sudden cuts)
const CAM_MENU_POS := Vector3(0.0, 1.44, 73.25)
const CAM_MENU_LOOK := Vector3(0.0, 1.32, 70.5)
const CAM_MENU_FOV := 38.0

const CAM_LOW_OFFSET := Vector3(0.46, 0.56, 1.62) # Relative to settled plate XZ
const CAM_ROAD_END_OFFSET := Vector3(0.56, 0.72, 2.15)
const CAM_ESTATE_END_POS := Vector3(0.66, 1.38, 74.25)
const CAM_FINAL_POS := Vector3(0.75, 2.95, 77.6)
const CAM_FINAL_LOOK := Vector3(0.0, 1.85, 42.0)
const CAM_FINAL_FOV := 48.0

# Atmospheric sky & fog colors (Stage A dark void -> Stage E canonical moonlit night)
const SKY_TOP_MENU := Color(0.010, 0.012, 0.018, 1.0)
const SKY_HORIZON_MENU := Color(0.014, 0.016, 0.022, 1.0)
const FOG_COLOR_MENU := Color(0.013, 0.015, 0.021, 1.0)

const SKY_TOP_NIGHT := Color(0.025, 0.040, 0.082, 1.0)
const SKY_HORIZON_NIGHT := Color(0.095, 0.082, 0.095, 1.0)
const FOG_COLOR_NIGHT := Color(0.075, 0.092, 0.135, 1.0)

@onready var _exterior_root: Node3D = get_node_or_null(exterior_root_path) as Node3D
@onready var _env_ctrl: Node3D = get_node_or_null(env_state_ctrl_path) as Node3D
@onready var _camera: Camera3D = get_node_or_null(camera_path) as Camera3D
@onready var _plate: RigidBody3D = get_node_or_null(play_plate_path) as RigidBody3D
@onready var _menu_overlay: CanvasLayer = get_node_or_null(menu_overlay_path) as CanvasLayer
@onready var _floor_veil: MeshInstance3D = get_node_or_null(floor_veil_path) as MeshInstance3D
@onready var _key_spot: SpotLight3D = get_node_or_null(key_spot_path) as SpotLight3D
@onready var _hover_light: OmniLight3D = get_node_or_null(hover_light_path) as OmniLight3D

var current_stage: RevealStage = RevealStage.STAGE_A_MENU_WAITING
var _play_activated: bool = false
var _play_click_count: int = 0
var _physics_released: bool = false
var _is_hovering_play: bool = false

var _stage_elapsed: float = 0.0
var _total_elapsed_since_play: float = 0.0
var _quiet_vel_timer: float = 0.0

var _settled_plate_pos: Vector3 = Vector3(0.0, 0.055, 70.5)
var _settled_plate_basis: Basis = Basis.IDENTITY
var _plate_continuity_snapshot: Dictionary = {}

var _cam_current_pos: Vector3 = CAM_MENU_POS
var _cam_current_look: Vector3 = CAM_MENU_LOOK
var _cam_current_fov: float = CAM_MENU_FOV

var _world_env: WorldEnvironment = null
var _env_runtime: Environment = null
var _sky_mat_runtime: ProceduralSkyMaterial = null
var _moon_light: DirectionalLight3D = null
var _floor_shader_mat: ShaderMaterial = null
var _stage_start_cam_pos: Vector3 = CAM_MENU_POS
var _stage_start_cam_look: Vector3 = CAM_MENU_LOOK
var _stage_start_fov: float = CAM_MENU_FOV


func _ready() -> void:
	# 1. Ensure approved exterior is strictly in non-burning present-day aftermath state
	if _env_ctrl and _env_ctrl.has_method("apply_state"):
		_env_ctrl.call("apply_state", EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH)

	# Hide Phase 1 later-beat character & old pillar nameplate (strict scope: Menu -> House Reveal only)
	var old_kavita := get_node_or_null("Kavita_Present_Character") as Node3D
	if old_kavita:
		old_kavita.visible = false
	var old_pillar_plate := get_node_or_null("Beat01_PlayNameplate_TEMP_BLOCKOUT") as Node3D
	if old_pillar_plate:
		old_pillar_plate.visible = false

	# 2. Duplicate WorldEnvironment + SkyMaterial at runtime so saved resources remain untouched
	if _exterior_root:
		_world_env = _exterior_root.get_node_or_null("WorldEnvironment") as WorldEnvironment
		_moon_light = _exterior_root.get_node_or_null("MoonLight") as DirectionalLight3D
		if _world_env and _world_env.environment:
			_env_runtime = _world_env.environment.duplicate(true) as Environment
			_world_env.environment = _env_runtime
			if _env_runtime.sky and _env_runtime.sky.sky_material is ProceduralSkyMaterial:
				_sky_mat_runtime = _env_runtime.sky.sky_material as ProceduralSkyMaterial

	# 3. Duplicate floor reveal ShaderMaterial for clean runtime control
	if _floor_veil:
		var sm := _floor_veil.get_active_material(0)
		if sm is ShaderMaterial:
			_floor_shader_mat = (sm as ShaderMaterial).duplicate() as ShaderMaterial
			_floor_veil.set_surface_override_material(0, _floor_shader_mat)

	# 4. Initialize physical PLAY plate (frozen cleanly in Main Menu pose, awaiting mouse click)
	if _plate:
		_plate.freeze = true
		_plate.linear_velocity = Vector3.ZERO
		_plate.angular_velocity = Vector3.ZERO
		_capture_plate_identity_snapshot()

	# 5. Initialize Stage A visuals & camera
	if _camera:
		_camera.current = true
		_cam_current_pos = CAM_MENU_POS
		_cam_current_look = CAM_MENU_LOOK
		_cam_current_fov = CAM_MENU_FOV
		_apply_camera_immediate()

	_apply_stage_a_atmosphere()
	_set_stage(RevealStage.STAGE_A_MENU_WAITING)


static func stage_to_string(st: RevealStage) -> String:
	match st:
		RevealStage.STAGE_A_MENU_WAITING: return "STAGE_A_MENU_WAITING"
		RevealStage.STAGE_B_FALL_AND_SETTLE: return "STAGE_B_FALL_AND_SETTLE"
		RevealStage.STAGE_C_ROAD_REVEAL: return "STAGE_C_ROAD_REVEAL"
		RevealStage.STAGE_D_ESTATE_REVEAL: return "STAGE_D_ESTATE_REVEAL"
		RevealStage.STAGE_E_HOUSE_REVEAL_ZOOMOUT: return "STAGE_E_HOUSE_REVEAL_ZOOMOUT"
		RevealStage.STAGE_F_FINAL_HOLD: return "STAGE_F_FINAL_HOLD"
	return "UNKNOWN"


func _set_stage(next_stage: RevealStage) -> void:
	current_stage = next_stage
	_stage_elapsed = 0.0
	_stage_start_cam_pos = _cam_current_pos
	_stage_start_cam_look = _cam_current_look
	_stage_start_fov = _cam_current_fov
	stage_changed.emit(int(next_stage), stage_to_string(next_stage))


func _capture_plate_identity_snapshot() -> void:
	if _plate == null:
		return
	var core := _plate.get_node_or_null("PlateVisualRoot/Plate_CoreSlab") as MeshInstance3D
	var lbl := _plate.get_node_or_null("PlateVisualRoot/Plate_PLAY_Text") as Label3D
	var core_mat := core.get_active_material(0) as StandardMaterial3D if core else null
	_plate_continuity_snapshot = {
		"plate_instance_id": _plate.get_instance_id(),
		"mesh_rid": core.mesh.get_rid().get_id() if (core and core.mesh) else 0,
		"albedo_color": core_mat.albedo_color if core_mat else Color.BLACK,
		"scale": _plate.scale,
		"text": lbl.text if lbl else "",
	}


func verify_plate_continuity() -> Dictionary:
	if _plate == null:
		return {"ok": false, "reason": "plate_null"}
	var core := _plate.get_node_or_null("PlateVisualRoot/Plate_CoreSlab") as MeshInstance3D
	var lbl := _plate.get_node_or_null("PlateVisualRoot/Plate_PLAY_Text") as Label3D
	var core_mat := core.get_active_material(0) as StandardMaterial3D if core else null
	var same_id: bool = (_plate.get_instance_id() == int(_plate_continuity_snapshot.get("plate_instance_id", -1)))
	var same_mesh: bool = (core != null and core.mesh != null and core.mesh.get_rid().get_id() == int(_plate_continuity_snapshot.get("mesh_rid", -2)))
	var same_color: bool = (core_mat != null and core_mat.albedo_color.is_equal_approx(_plate_continuity_snapshot.get("albedo_color", Color.MAGENTA)))
	var same_scale: bool = _plate.scale.is_equal_approx(_plate_continuity_snapshot.get("scale", Vector3.ZERO))
	var same_text: bool = (lbl != null and lbl.text == "PLAY")
	var pos_drift: float = _plate.global_position.distance_to(_settled_plate_pos) if current_stage >= RevealStage.STAGE_C_ROAD_REVEAL else 0.0
	var ok := same_id and same_mesh and same_color and same_scale and same_text and pos_drift < 0.02
	return {
		"ok": ok,
		"same_instance_id": same_id,
		"same_mesh": same_mesh,
		"same_color": same_color,
		"same_scale": same_scale,
		"text": lbl.text if lbl else "",
		"settled_pos_drift_m": pos_drift,
		"plate_world_pos": _plate.global_position,
		"plate_rot_deg": _plate.global_rotation_degrees,
	}


func _apply_stage_a_atmosphere() -> void:
	if _env_runtime:
		_env_runtime.fog_enabled = true
		_env_runtime.fog_mode = Environment.FOG_MODE_DEPTH
		_env_runtime.fog_depth_begin = 1.6
		_env_runtime.fog_depth_end = 6.2
		_env_runtime.fog_depth_curve = 1.35
		_env_runtime.fog_light_color = FOG_COLOR_MENU
		_env_runtime.ambient_light_color = Color(0.16, 0.20, 0.28, 1.0)
		_env_runtime.ambient_light_energy = 0.06
		_env_runtime.tonemap_exposure = 1.05
		_env_runtime.glow_intensity = 0.22
	if _sky_mat_runtime:
		_sky_mat_runtime.sky_top_color = SKY_TOP_MENU
		_sky_mat_runtime.sky_horizon_color = SKY_HORIZON_MENU
		_sky_mat_runtime.ground_bottom_color = SKY_TOP_MENU
		_sky_mat_runtime.ground_horizon_color = SKY_HORIZON_MENU
	if _moon_light:
		_moon_light.light_energy = 0.0
	if _floor_shader_mat:
		_floor_shader_mat.set_shader_parameter("reveal_origin", Vector3(0.0, 0.025, 70.5))
		_floor_shader_mat.set_shader_parameter("reveal_radius", 0.0)
		_floor_shader_mat.set_shader_parameter("veil_opacity", 1.0)
	if _floor_veil:
		_floor_veil.visible = true
	if _key_spot:
		_key_spot.light_energy = 3.2
	if _hover_light:
		_hover_light.light_energy = 0.0


func _input(event: InputEvent) -> void:
	# Strict rule: ONLY mouse interaction on the physical 3D PLAY plate activates the sequence.
	# Space, Arrow keys, Enter, R, and clicks on non-PLAY menu entries MUST NOT trigger PLAY.
	if current_stage != RevealStage.STAGE_A_MENU_WAITING or _play_activated:
		return

	if event is InputEventMouseMotion:
		var m_ev := event as InputEventMouseMotion
		var hovered := _raycast_hits_play_plate(m_ev.position)
		if hovered != _is_hovering_play:
			_is_hovering_play = hovered
			if _menu_overlay and _menu_overlay.has_method("set_play_hovered"):
				_menu_overlay.call("set_play_hovered", hovered)
			DisplayServer.cursor_set_shape(DisplayServer.CURSOR_POINTING_HAND if hovered else DisplayServer.CURSOR_ARROW)
	elif event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_LEFT and mb.pressed:
			if _raycast_hits_play_plate(mb.position):
				_activate_play_once()


func _raycast_hits_play_plate(screen_pos: Vector2) -> bool:
	if _camera == null or _plate == null:
		return false
	var ray_origin := _camera.project_ray_origin(screen_pos)
	var ray_dir := _camera.project_ray_normal(screen_pos)
	var query := PhysicsRayQueryParameters3D.create(ray_origin, ray_origin + ray_dir * 25.0)
	query.collision_mask = 2 # Layer 2 = PlayPlate_RigidBody exclusively
	query.collide_with_bodies = true
	query.collide_with_areas = false
	var space := get_world_3d().direct_space_state
	if space == null:
		return false
	var hit := space.intersect_ray(query)
	return not hit.is_empty() and hit.get("collider") == _plate


func get_play_plate_screen_center() -> Vector2:
	if _camera == null or _plate == null:
		return Vector2.ZERO
	return _camera.unproject_position(_plate.global_position)


func _activate_play_once() -> void:
	if _play_activated:
		return
	_play_activated = true
	_play_click_count += 1
	_is_hovering_play = false
	DisplayServer.cursor_set_shape(DisplayServer.CURSOR_ARROW)
	if _menu_overlay and _menu_overlay.has_method("fade_out_menu"):
		_menu_overlay.call("fade_out_menu", 0.28)
	if _hover_light:
		_hover_light.light_energy = 0.0
	play_activated.emit()
	_set_stage(RevealStage.STAGE_B_FALL_AND_SETTLE)


func _physics_process(delta: float) -> void:
	if current_stage != RevealStage.STAGE_B_FALL_AND_SETTLE or _plate == null:
		return

	if not _physics_released and _stage_elapsed >= CLICK_UNLATCH_DELAY:
		_physics_released = true
		# Release real Godot RigidBody3D physics with realistic top-back unlatch torque
		# so the plate drops under gravity, tilts face-up (+Z -> +Y), impacts, bounces subtly, and settles readable.
		_plate.freeze = false
		_plate.sleeping = false
		_plate.angular_velocity = Vector3(-1.85, 0.24, -0.14)
		_plate.apply_central_impulse(Vector3(0.22, 0.45, -0.58))

	if _physics_released and _stage_elapsed >= MIN_FALL_TIME_BEFORE_SETTLE:
		var spd := _plate.linear_velocity.length()
		var ang := _plate.angular_velocity.length()
		if (spd < 0.035 and ang < 0.045) or _plate.sleeping:
			_quiet_vel_timer += delta
		else:
			_quiet_vel_timer = 0.0

		if _quiet_vel_timer >= SETTLE_HOLD_REQUIRED or _stage_elapsed >= MAX_FALL_WAIT_TIME:
			# Record exact natural settled transform (plate remains completely untouched in place)
			_settled_plate_pos = _plate.global_position
			_settled_plate_basis = _plate.global_transform.basis
			if _floor_shader_mat:
				_floor_shader_mat.set_shader_parameter("reveal_origin", _settled_plate_pos)
			plate_settled.emit(_settled_plate_pos, _plate.global_rotation_degrees)
			_set_stage(RevealStage.STAGE_C_ROAD_REVEAL)


func _process(delta: float) -> void:
	_stage_elapsed += delta
	if _play_activated:
		_total_elapsed_since_play += delta

	match current_stage:
		RevealStage.STAGE_A_MENU_WAITING:
			_process_stage_a(delta)
		RevealStage.STAGE_B_FALL_AND_SETTLE:
			_process_stage_b(delta)
		RevealStage.STAGE_C_ROAD_REVEAL:
			_process_stage_c(delta)
		RevealStage.STAGE_D_ESTATE_REVEAL:
			_process_stage_d(delta)
		RevealStage.STAGE_E_HOUSE_REVEAL_ZOOMOUT:
			_process_stage_e(delta)
		RevealStage.STAGE_F_FINAL_HOLD:
			_process_stage_f(delta)

	_apply_camera_immediate()


func _process_stage_a(delta: float) -> void:
	# Subtle alive menu breathing drift & restrained external hover rim highlight (plate itself unchanged)
	var breath_x := sin(_stage_elapsed * 0.45) * 0.018
	var breath_y := cos(_stage_elapsed * 0.35) * 0.010
	_cam_current_pos = CAM_MENU_POS + Vector3(breath_x, breath_y, 0.0)
	_cam_current_look = CAM_MENU_LOOK
	_cam_current_fov = CAM_MENU_FOV
	if _hover_light:
		var target_hover := 1.15 if _is_hovering_play else 0.0
		_hover_light.light_energy = lerpf(_hover_light.light_energy, target_hover, 1.0 - exp(-9.0 * delta))


func _process_stage_b(delta: float) -> void:
	if _plate == null:
		return
	var p := _plate.global_position
	# Smoothly glide camera downward and slightly angled to track the physical fall & ground bounce
	var fall_t := clampf((_stage_elapsed - CLICK_UNLATCH_DELAY) / 1.45, 0.0, 1.0)
	var ease_t := smoothstep(0.0, 1.0, fall_t)
	var low_cam_target := Vector3(p.x + CAM_LOW_OFFSET.x, CAM_LOW_OFFSET.y, p.z + CAM_LOW_OFFSET.z)
	var desired_pos := CAM_MENU_POS.lerp(low_cam_target, ease_t)
	var desired_look := Vector3(p.x, maxf(0.04, p.y), p.z)

	var pos_alpha := 1.0 - exp(-4.8 * delta)
	var look_alpha := 1.0 - exp(-7.2 * delta)
	_cam_current_pos = _cam_current_pos.lerp(desired_pos, pos_alpha)
	_cam_current_look = _cam_current_look.lerp(desired_look, look_alpha)
	_cam_current_fov = lerpf(_cam_current_fov, 37.0, 1.0 - exp(-3.5 * delta))

	# Gently open near-field fog just enough to keep the fallen plate & contact shadow crisp
	if _env_runtime:
		_env_runtime.fog_depth_end = lerpf(6.2, 8.2, ease_t)
	# Keep spotlight subtly tracking the fallen plate on the ground
	if _key_spot:
		_key_spot.look_at(desired_look, Vector3.UP)


func _process_stage_c(delta: float) -> void:
	var t := clampf(_stage_elapsed / STAGE_C_DURATION, 0.0, 1.0)
	var s := smoothstep(0.0, 1.0, t)

	# Radial organic dissolve reveals the real approach road outward around the stationary PLAY plate
	if _floor_shader_mat:
		_floor_shader_mat.set_shader_parameter("reveal_origin", _settled_plate_pos)
		_floor_shader_mat.set_shader_parameter("reveal_radius", lerpf(0.0, 15.0, s))
		_floor_shader_mat.set_shader_parameter("veil_opacity", 1.0)

	if _env_runtime:
		_env_runtime.fog_depth_begin = lerpf(1.6, 5.5, s)
		_env_runtime.fog_depth_end = lerpf(8.2, 18.5, s)
		_env_runtime.fog_light_color = FOG_COLOR_MENU.lerp(Color(0.032, 0.040, 0.058, 1.0), s)
		_env_runtime.ambient_light_energy = lerpf(0.06, 0.22, s)
	if _moon_light:
		_moon_light.light_energy = lerpf(0.0, 0.26, s)

	var road_end_pos := Vector3(_settled_plate_pos.x + CAM_ROAD_END_OFFSET.x, CAM_ROAD_END_OFFSET.y, _settled_plate_pos.z + CAM_ROAD_END_OFFSET.z)
	var desired_pos := _stage_start_cam_pos.lerp(road_end_pos, s)
	var desired_look := _settled_plate_pos + Vector3(0.0, 0.04, -0.35 * s)
	_cam_current_pos = _cam_current_pos.lerp(desired_pos, 1.0 - exp(-5.0 * delta))
	_cam_current_look = _cam_current_look.lerp(desired_look, 1.0 - exp(-5.0 * delta))
	_cam_current_fov = lerpf(_stage_start_fov, 39.5, s)

	if t >= 1.0:
		_set_stage(RevealStage.STAGE_D_ESTATE_REVEAL)


func _process_stage_d(delta: float) -> void:
	var t := clampf(_stage_elapsed / STAGE_D_DURATION, 0.0, 1.0)
	var s := smoothstep(0.0, 1.0, t)

	# Finish seamless floor veil dissolve & expand depth fog across driveway, walls, open gate & trees
	if _floor_shader_mat:
		_floor_shader_mat.set_shader_parameter("reveal_radius", lerpf(15.0, 38.0, s))
		_floor_shader_mat.set_shader_parameter("veil_opacity", lerpf(1.0, 0.0, smoothstep(0.35, 1.0, t)))
	if _floor_veil and t >= 0.99:
		_floor_veil.visible = false

	if _env_runtime:
		_env_runtime.fog_depth_begin = lerpf(5.5, 14.0, s)
		_env_runtime.fog_depth_end = lerpf(18.5, 58.0, s)
		_env_runtime.fog_light_color = Color(0.032, 0.040, 0.058, 1.0).lerp(FOG_COLOR_NIGHT, s)
		_env_runtime.ambient_light_color = Color(0.16, 0.20, 0.28, 1.0).lerp(Color(0.24, 0.34, 0.50, 1.0), s)
		_env_runtime.ambient_light_energy = lerpf(0.22, 0.44, s)
	if _sky_mat_runtime:
		_sky_mat_runtime.sky_top_color = SKY_TOP_MENU.lerp(SKY_TOP_NIGHT, s)
		_sky_mat_runtime.sky_horizon_color = SKY_HORIZON_MENU.lerp(SKY_HORIZON_NIGHT, s)
		_sky_mat_runtime.ground_bottom_color = SKY_TOP_MENU.lerp(Color(0.025, 0.030, 0.036, 1.0), s)
		_sky_mat_runtime.ground_horizon_color = SKY_HORIZON_MENU.lerp(Color(0.085, 0.072, 0.078, 1.0), s)
	if _moon_light:
		_moon_light.light_energy = lerpf(0.26, 0.68, s)
	if _key_spot:
		_key_spot.light_energy = lerpf(3.2, 1.6, s)

	var desired_pos := _stage_start_cam_pos.lerp(CAM_ESTATE_END_POS, s)
	var estate_look := _settled_plate_pos.lerp(Vector3(0.0, 1.15, 58.0), s * 0.45)
	_cam_current_pos = _cam_current_pos.lerp(desired_pos, 1.0 - exp(-4.5 * delta))
	_cam_current_look = _cam_current_look.lerp(estate_look, 1.0 - exp(-4.5 * delta))
	_cam_current_fov = lerpf(_stage_start_fov, 43.0, s)

	if t >= 1.0:
		_set_stage(RevealStage.STAGE_E_HOUSE_REVEAL_ZOOMOUT)


func _process_stage_e(delta: float) -> void:
	var t := clampf(_stage_elapsed / STAGE_E_DURATION, 0.0, 1.0)
	var s := smoothstep(0.0, 1.0, t)

	# Full ancestral mansion emerges out of night mist while camera pulls back & rises smoothly
	if _env_runtime:
		_env_runtime.fog_depth_begin = lerpf(14.0, 48.0, s)
		_env_runtime.fog_depth_end = lerpf(58.0, 290.0, s)
		_env_runtime.fog_depth_curve = lerpf(1.35, 1.0, s)
		_env_runtime.ambient_light_energy = lerpf(0.44, 0.56, s)
	if _moon_light:
		_moon_light.light_energy = lerpf(0.68, 0.96, s)
	if _key_spot:
		_key_spot.light_energy = lerpf(1.6, 1.1, s)

	var desired_pos := _stage_start_cam_pos.lerp(CAM_FINAL_POS, s)
	var desired_look := _stage_start_cam_look.lerp(CAM_FINAL_LOOK, s)
	_cam_current_pos = _cam_current_pos.lerp(desired_pos, 1.0 - exp(-4.2 * delta))
	_cam_current_look = _cam_current_look.lerp(desired_look, 1.0 - exp(-4.2 * delta))
	_cam_current_fov = lerpf(_stage_start_fov, CAM_FINAL_FOV, s)

	if t >= 1.0:
		_set_stage(RevealStage.STAGE_F_FINAL_HOLD)
		house_reveal_completed.emit()


func _process_stage_f(delta: float) -> void:
	# Smoothly settle onto final establishing composition and hold indefinitely (do NOT advance to Beat 02+)
	_cam_current_pos = _cam_current_pos.lerp(CAM_FINAL_POS, 1.0 - exp(-3.5 * delta))
	_cam_current_look = _cam_current_look.lerp(CAM_FINAL_LOOK, 1.0 - exp(-3.5 * delta))
	_cam_current_fov = lerpf(_cam_current_fov, CAM_FINAL_FOV, 1.0 - exp(-3.5 * delta))


func _apply_camera_immediate() -> void:
	if _camera == null:
		return
	_camera.current = true
	_camera.fov = _cam_current_fov
	_camera.global_position = _cam_current_pos
	_camera.look_at(_cam_current_look, Vector3.UP)
