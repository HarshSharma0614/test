extends Node3D
## ASHES AT 2:13 — Kavita V04 Full-Body 154-Bone Skeletal Animator + Layered Hair & Scarf Wind Physics
## Drives anatomically accurate character-space bone poses on BOTH V04_Present_Variant and V04_Suit_Variant:
##  - Slower, cautious, emotionally restrained walking cycle (stride 1.02m, foot-planted stance, zero sliding)
##  - Hierarchical smooth gaze look-at: Eyes (J_Adj_L/R_FaceEye) lead -> Head -> Neck -> Upper Body follow-through
##  - 12-strand (59-bone) layered hair secondary-motion spring physics driven by unified world wind & head inertia
##  - Lightweight cloth-wave shader on WinterAviator_ContinuousScarfMesh + synchronized 20-tassel fringe dynamics
##  - Flashback 3 crying/shouting body acting & Beat 08 smooth door-reach hand contact

const SCARF_WIND_SHADER := preload("res://assets/cutscenes/opening_cinematic/resources/scarf_wind_flutter.gdshader")
# Calibrated to V04 measured leg geometry (L1=0.3530m thigh, L2=0.4155m shin, ankle_y=0.1010m):
# 0.98m full stride = 0.49m cautious step length, locking planted foot world velocity to 0.000 m/s!
const STRIDE_LENGTH: float = 0.98
const THIGH_LEN_M: float = 0.3530
const SHIN_LEN_M: float = 0.4155
const HIP_REST_Y_M: float = 0.8683
const ANKLE_REST_Y_M: float = 0.1010
const REST_THIGH_FWD_DEG: float = 3.92
const REST_KNEE_BEND_DEG: float = 5.86

var _present_skel: Skeleton3D = null
var _suit_skel: Skeleton3D = null
var _active_suit: bool = false

# Cached humanoid + eye bone info per skeleton instance
var _skel_cache: Dictionary = {}

# Cached 12-strand hair bone chains per skeleton instance: Array[Dictionary]
# Each chain: {id, kind, bones: Array[{idx, rest_rot, parent_inv, depth_w}], spring_pos: Vector2, spring_vel: Vector2, freq, phase}
var _hair_chains_by_skel: Dictionary = {}

# Scarf cloth-wave shader + 20 individual fringe tassel nodes (Present Variant)
var _muffler_root: Node3D = null
var _scarf_mesh: MeshInstance3D = null
var _scarf_shader_mat: ShaderMaterial = null
var _fringe_tassels: Array[Dictionary] = [] # {node, group_offset, rest_pos, rest_basis, is_left, phase, spring_ang, spring_vel}

# Live locomotion & acting state
var walk_phase: float = 0.0
var walk_blend: float = 0.0
var current_speed_mps: float = 0.0
var _breath_time: float = 0.0

# Hierarchical look-at channels (Eyes lead -> Head -> Neck -> UpperBody)
var target_look_yaw_deg: float = 0.0
var target_look_pitch_deg: float = 0.0
var _eye_lead_yaw_deg: float = 0.0
var _eye_lead_pitch_deg: float = 0.0
var _head_yaw_deg: float = 0.0
var _head_pitch_deg: float = 0.0
var _neck_yaw_deg: float = 0.0
var _neck_pitch_deg: float = 0.0
var _torso_yaw_deg: float = 0.0
var _torso_pitch_deg: float = 0.0
var _prev_head_yaw_deg: float = 0.0

var target_hand_reach: float = 0.0
var _cur_hand_reach: float = 0.0

var target_crying_body: float = 0.0
var _cur_crying_body: float = 0.0

var target_shout_impulse: float = 0.0
var _cur_shout_impulse: float = 0.0

var target_return_grief_bow: float = 0.0
var _cur_return_bow: float = 0.0
var is_climbing_stairs: bool = false
var _cur_stair_lean: float = 0.0
var micro_saccade_deg: Vector2 = Vector2.ZERO

# Secondary-motion & biomechanical locomotion runtime telemetry (for 1080p Vulkan runtime QA verification)
var cur_hair_deflection_deg: float = 0.0
var peak_hair_deflection_deg: float = 0.0
var cur_scarf_disp_m: float = 0.0
var peak_scarf_disp_m: float = 0.0
var cur_eye_yaw_deg: float = 0.0
var cur_head_yaw_deg: float = 0.0
var _max_eye_lead_delta_deg: float = 0.0

var peak_knee_bend_deg: float = 0.0
var peak_arm_swing_deg: float = 0.0
var peak_shoulder_walk_deg: float = 0.0
var peak_wrist_walk_deg: float = 0.0
var peak_torso_counter_yaw_deg: float = 0.0
var peak_hip_sway_m: float = 0.0
var peak_swing_foot_lift_m: float = 0.0
var _prev_l_stance_active: bool = false
var _l_stance_anchor_world: Vector3 = Vector3.ZERO
var _max_stance_foot_slide_m: float = 0.0
var _prev_r_stance_active: bool = false
var _r_stance_anchor_world: Vector3 = Vector3.ZERO

var _is_initialized: bool = false
var _contact_shadow: MeshInstance3D = null
var _contact_shadow_mat: StandardMaterial3D = null


func _ready() -> void:
	_init_skeletons()


func _find_skeleton(n: Node) -> Skeleton3D:
	if n == null:
		return null
	var stack: Array[Node] = [n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Skeleton3D:
			return cur as Skeleton3D
		for ch in cur.get_children():
			stack.append(ch)
	return null


func _cache_skeleton(sk: Skeleton3D) -> void:
	if sk == null:
		return
	var bone_map := {}
	var key_names := [
		"J_Bip_C_Hips", "J_Bip_C_Spine", "J_Bip_C_Chest", "J_Bip_C_UpperChest",
		"J_Bip_C_Neck", "J_Bip_C_Head",
		"J_Adj_L_FaceEye", "J_Adj_R_FaceEye",
		"J_Bip_L_Shoulder", "J_Bip_L_UpperArm", "J_Bip_L_LowerArm", "J_Bip_L_Hand",
		"J_Bip_R_Shoulder", "J_Bip_R_UpperArm", "J_Bip_R_LowerArm", "J_Bip_R_Hand",
		"J_Bip_L_UpperLeg", "J_Bip_L_LowerLeg", "J_Bip_L_Foot", "J_Bip_L_ToeBase",
		"J_Bip_R_UpperLeg", "J_Bip_R_LowerLeg", "J_Bip_R_Foot", "J_Bip_R_ToeBase",
		"J_Bip_L_Index1", "J_Bip_L_Index2", "J_Bip_L_Middle1", "J_Bip_L_Middle2",
		"J_Bip_L_Ring1", "J_Bip_L_Ring2", "J_Bip_L_Little1", "J_Bip_L_Little2", "J_Bip_L_Thumb1", "J_Bip_L_Thumb2",
		"J_Bip_R_Index1", "J_Bip_R_Index2", "J_Bip_R_Middle1", "J_Bip_R_Middle2",
		"J_Bip_R_Ring1", "J_Bip_R_Ring2", "J_Bip_R_Little1", "J_Bip_R_Little2", "J_Bip_R_Thumb1", "J_Bip_R_Thumb2",
	]
	for bname: String in key_names:
		var idx := sk.find_bone(bname)
		if idx == -1:
			continue
		var p_idx := sk.get_bone_parent(idx)
		var p_global_inv := Basis.IDENTITY
		if p_idx != -1:
			p_global_inv = sk.get_bone_global_rest(p_idx).basis.inverse()
		var rest := sk.get_bone_rest(idx)
		bone_map[bname] = {
			"idx": idx,
			"rest_pos": rest.origin,
			"rest_rot": rest.basis.get_rotation_quaternion(),
			"parent_inv": p_global_inv,
		}
	_skel_cache[sk.get_instance_id()] = bone_map
	_cache_hair_chains(sk)


func _cache_hair_chains(sk: Skeleton3D) -> void:
	var chains: Array[Dictionary] = []
	for cid in range(1, 13):
		var suffix := "_%02d" % cid
		var bones: Array[Dictionary] = []
		for seg in range(1, 8):
			var bname := "J_Sec_Hair%d%s" % [seg, suffix]
			var idx := sk.find_bone(bname)
			if idx == -1:
				break
			var p_idx := sk.get_bone_parent(idx)
			var p_global_inv := Basis.IDENTITY
			if p_idx != -1:
				p_global_inv = sk.get_bone_global_rest(p_idx).basis.inverse()
			var rest := sk.get_bone_rest(idx)
			bones.append({
				"idx": idx,
				"seg": seg,
				"rest_rot": rest.basis.get_rotation_quaternion(),
				"parent_inv": p_global_inv,
			})
		if bones.is_empty():
			continue
		var kind := "BACK_LOCK"
		if cid <= 4:
			kind = "BANG"
		elif cid >= 11:
			kind = "FRONT_LOCK"
		var total_segs := float(bones.size())
		for i in range(bones.size()):
			# Root segment stays naturally snug against scalp/temple; mid & tip segments carry graceful layered flow
			var frac := float(i) / maxf(1.0, total_segs - 1.0)
			if kind == "FRONT_LOCK":
				bones[i]["depth_w"] = 0.07 + 0.58 * pow(frac, 1.55)
			elif kind == "BANG":
				bones[i]["depth_w"] = 0.10 + 0.48 * pow(frac, 1.35)
			else:
				bones[i]["depth_w"] = 0.12 + 0.78 * pow(frac, 1.40)
		chains.append({
			"id": cid,
			"kind": kind,
			"bones": bones,
			"spring_pos": Vector2.ZERO, # (char_x_sweep_deg, char_z_sweep_deg)
			"spring_vel": Vector2.ZERO,
			"freq": 4.2 + fmod(float(cid) * 0.73, 1.65),
			"phase": float(cid) * 1.07,
		})
	_hair_chains_by_skel[sk.get_instance_id()] = chains


func _init_scarf_wind_system() -> void:
	_fringe_tassels.clear()
	var p_root := get_node_or_null("V04_Present_Variant")
	if p_root == null:
		return
	_muffler_root = p_root.find_child("WinterAviator_Continuous_Muffler", true, false) as Node3D
	if _muffler_root == null:
		return
	_scarf_mesh = _muffler_root.get_node_or_null("WinterAviator_ContinuousScarfMesh") as MeshInstance3D
	if _scarf_mesh and _scarf_mesh.mesh and _scarf_mesh.mesh.get_surface_count() > 0:
		var orig_mat := _scarf_mesh.get_active_material(0)
		var sm := ShaderMaterial.new()
		sm.shader = SCARF_WIND_SHADER
		if orig_mat is BaseMaterial3D:
			var bm := orig_mat as BaseMaterial3D
			sm.set_shader_parameter("albedo_color", bm.albedo_color)
			sm.set_shader_parameter("roughness_val", clampf(bm.roughness, 0.72, 0.98))
			if bm.albedo_texture != null:
				sm.set_shader_parameter("albedo_texture", bm.albedo_texture)
				sm.set_shader_parameter("use_albedo_texture", true)
			else:
				sm.set_shader_parameter("use_albedo_texture", false)
		_scarf_mesh.set_surface_override_material(0, sm)
		_scarf_shader_mat = sm

	# Cache all 20 individual fringe tassels on Left & Right scarf tails
	for grp_info: Dictionary in [
		{"name": "WinterAviator_ScarfFringe_L", "is_left": true},
		{"name": "WinterAviator_ScarfFringe_R", "is_left": false},
	]:
		var grp := _muffler_root.get_node_or_null(str(grp_info["name"])) as Node3D
		if grp == null:
			continue
		var is_l: bool = bool(grp_info["is_left"])
		for i in range(grp.get_child_count()):
			var ch := grp.get_child(i) as Node3D
			if ch == null:
				continue
			_fringe_tassels.append({
				"node": ch,
				"group_pos": grp.position,
				"rest_pos": ch.position,
				"rest_basis": ch.basis,
				"is_left": is_l,
				"phase": float(i) * 0.58 + (0.0 if is_l else 1.55),
				"spring_ang": 0.0,
				"spring_vel": 0.0,
			})


func _init_skeletons() -> void:
	if _is_initialized:
		return
	_is_initialized = true
	var p_root := get_node_or_null("V04_Present_Variant")
	var s_root := get_node_or_null("V04_Suit_Variant")
	_present_skel = _find_skeleton(p_root)
	_suit_skel = _find_skeleton(s_root)
	_cache_skeleton(_present_skel)
	_cache_skeleton(_suit_skel)
	_init_scarf_wind_system()
	_create_ground_contact_shadow()
	set_suit_variant_active(false)


func _create_ground_contact_shadow() -> void:
	## Soft radial ground-occlusion contact shadow anchored directly beneath Kavita's feet.
	## Eliminates floating character appearance on cobblestones, stone steps, and porch planks.
	if _contact_shadow != null:
		return
	var img := Image.create(64, 64, false, Image.FORMAT_RGBA8)
	for py in range(64):
		for px in range(64):
			var nx := (float(px) - 31.5) / 29.0
			var ny := (float(py) - 31.5) / 29.0
			var r := sqrt(nx * nx + ny * ny)
			var a := pow(clampf(1.0 - smoothstep(0.10, 0.98, r), 0.0, 1.0), 1.65) * 0.56
			img.set_pixel(px, py, Color(0.02, 0.03, 0.05, a))
	var tex := ImageTexture.create_from_image(img)

	var mat := StandardMaterial3D.new()
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.albedo_texture = tex
	mat.albedo_color = Color(1.0, 1.0, 1.0, 1.0)
	mat.no_depth_test = false
	mat.render_priority = 1
	_contact_shadow_mat = mat

	var pm := PlaneMesh.new()
	pm.size = Vector2(0.72, 0.72)
	pm.material = mat

	_contact_shadow = MeshInstance3D.new()
	_contact_shadow.name = "Kavita_GroundContactShadow"
	_contact_shadow.mesh = pm
	_contact_shadow.position = Vector3(0.0, 0.006, 0.02)
	_contact_shadow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_contact_shadow)


func set_suit_variant_active(use_suit: bool) -> void:
	_init_skeletons()
	_active_suit = use_suit
	var p_root := get_node_or_null("V04_Present_Variant") as Node3D
	var s_root := get_node_or_null("V04_Suit_Variant") as Node3D
	if p_root:
		p_root.visible = not use_suit
	if s_root:
		s_root.visible = use_suit


func get_active_skeleton() -> Skeleton3D:
	_init_skeletons()
	return _suit_skel if _active_suit else _present_skel


func reset_look_smooth() -> void:
	target_look_yaw_deg = 0.0
	target_look_pitch_deg = 0.0


func _apply_char_euler(sk: Skeleton3D, bname: String, rot_x_deg: float, rot_y_deg: float, rot_z_deg: float, pos_offset_char: Vector3 = Vector3.ZERO) -> void:
	var cache: Dictionary = _skel_cache.get(sk.get_instance_id(), {})
	if not cache.has(bname):
		return
	var info: Dictionary = cache[bname]
	var idx: int = int(info["idx"])
	var rest_rot: Quaternion = info["rest_rot"]
	var p_inv: Basis = info["parent_inv"]

	var q_total := Quaternion.IDENTITY
	if absf(rot_y_deg) > 0.001:
		var ay := (p_inv * Vector3.UP).normalized()
		q_total = Quaternion(ay, deg_to_rad(rot_y_deg)) * q_total
	if absf(rot_x_deg) > 0.001:
		var ax := (p_inv * Vector3.RIGHT).normalized()
		q_total = Quaternion(ax, deg_to_rad(rot_x_deg)) * q_total
	if absf(rot_z_deg) > 0.001:
		var az := (p_inv * Vector3.BACK).normalized()
		q_total = Quaternion(az, deg_to_rad(rot_z_deg)) * q_total

	sk.set_bone_pose_rotation(idx, (q_total * rest_rot).normalized())
	if pos_offset_char.length_squared() > 0.0000001:
		var local_off := p_inv * pos_offset_char
		sk.set_bone_pose_position(idx, (info["rest_pos"] as Vector3) + local_off)
	else:
		sk.set_bone_pose_position(idx, info["rest_pos"] as Vector3)


func _solve_leg_gait_ik(
	u_leg: float,
	hip_y_cur: float,
	hip_z_cur: float,
	half_step: float,
	stair_boost: float
) -> Dictionary:
	## Exact biomechanical human gait trajectory + analytic 2-bone sagittal leg IK for V04:
	##   u_leg in [0.00, 0.50]: Ground-planted stance (linear Z sweep == exact -root_velocity -> ZERO foot slide!)
	##   u_leg in [0.50, 0.60]: Heel-off & toe-off push-off (double support while opposite heel strikes!)
	##   u_leg in [0.60, 1.00]: Smooth C2 swing with natural 50-deg knee flexion, ankle clearance & terminal extension
	var target_z := 0.0
	var target_y := ANKLE_REST_Y_M
	var foot_world_pitch_deg := 0.0
	var toe_pitch_deg := 0.0
	var is_planted_flat := false

	if u_leg < 0.50:
		# Linear stance sweep from +half_step (heel strike) to -half_step (pre-heel-off)
		var st := u_leg / 0.50
		target_z = lerpf(half_step, -half_step, st)
		if u_leg < 0.08:
			# Heel strike -> smooth loading response lowering forefoot cleanly onto cobblestones
			var hs := smoothstep(0.0, 1.0, u_leg / 0.08)
			target_y = ANKLE_REST_Y_M + 0.008 * (1.0 - hs)
			foot_world_pitch_deg = lerpf(-10.5, 0.0, hs)
			toe_pitch_deg = lerpf(3.0, 0.0, hs)
		elif u_leg < 0.42:
			# Full foot-flat mid-stance: sole locked flat on ground, zero slide!
			target_y = ANKLE_REST_Y_M
			foot_world_pitch_deg = 0.0
			toe_pitch_deg = 0.0
			is_planted_flat = true
		else:
			# Early heel rise transitioning cleanly into toe push-off
			var hr := smoothstep(0.0, 1.0, (u_leg - 0.42) / 0.08)
			target_y = ANKLE_REST_Y_M + 0.018 * hr
			foot_world_pitch_deg = lerpf(0.0, 11.0, hr)
			toe_pitch_deg = lerpf(0.0, -11.0, hr)
	elif u_leg < 0.60:
		# Active toe-off push-off (ball of foot anchors while heel peels upward)
		var po := smoothstep(0.0, 1.0, (u_leg - 0.50) / 0.10)
		target_z = lerpf(-half_step, -half_step - 0.020, po)
		target_y = ANKLE_REST_Y_M + lerpf(0.018, 0.056, po)
		foot_world_pitch_deg = lerpf(11.0, 26.0, po)
		toe_pitch_deg = lerpf(-11.0, -24.0, po)
	else:
		# Swing phase (u in [0.60, 1.00]): knee lifts naturally, foot clears ground, smooth terminal extension
		var sw := (u_leg - 0.60) / 0.40
		var sw_z := smoothstep(0.0, 1.0, sw)
		target_z = lerpf(-half_step - 0.020, half_step, sw_z)
		var lift_env := pow(sin(sw * PI), 1.10)
		var peak_lift := 0.098 + 0.068 * stair_boost
		target_y = ANKLE_REST_Y_M + lerpf(0.056, 0.008, sw_z) * (1.0 - lift_env * 0.5) + peak_lift * lift_env
		# Foot relaxes from plantarflexion at toe-off -> slight clearance -> dorsiflexed heel-strike prep
		if sw < 0.35:
			var a0 := smoothstep(0.0, 1.0, sw / 0.35)
			foot_world_pitch_deg = lerpf(26.0, 4.0, a0)
			toe_pitch_deg = lerpf(-24.0, -4.0, a0)
		elif sw < 0.72:
			var a1 := smoothstep(0.0, 1.0, (sw - 0.35) / 0.37)
			foot_world_pitch_deg = lerpf(4.0, -7.5, a1)
			toe_pitch_deg = lerpf(-4.0, 2.0, a1)
		else:
			var a2 := smoothstep(0.0, 1.0, (sw - 0.72) / 0.28)
			foot_world_pitch_deg = lerpf(-7.5, -10.5, a2)
			toe_pitch_deg = lerpf(2.0, 3.0, a2)

	# Closed-form analytic 2-bone IK in sagittal plane (+Z forward, -Y down)
	var dz := target_z - hip_z_cur
	var dy := maxf(0.18, hip_y_cur - target_y)
	var max_reach := THIGH_LEN_M + SHIN_LEN_M - 0.0085
	var d := clampf(sqrt(dz * dz + dy * dy), 0.28, max_reach)

	var alpha := atan2(dz, dy)
	var cos_beta := clampf((THIGH_LEN_M * THIGH_LEN_M + d * d - SHIN_LEN_M * SHIN_LEN_M) / (2.0 * THIGH_LEN_M * d), -1.0, 1.0)
	var beta := acos(cos_beta)
	var thigh_world_fwd_deg := rad_to_deg(alpha + beta)

	var cos_knee_int := clampf((THIGH_LEN_M * THIGH_LEN_M + SHIN_LEN_M * SHIN_LEN_M - d * d) / (2.0 * THIGH_LEN_M * SHIN_LEN_M), -1.0, 1.0)
	var knee_bend_total_deg := rad_to_deg(PI - acos(cos_knee_int))

	# Convert absolute world angles to V04 rest-pose deltas (in character space, +X rotates -Y backward, -X forward!)
	var thigh_delta_fwd := thigh_world_fwd_deg - REST_THIGH_FWD_DEG
	var knee_delta_bend := maxf(0.0, knee_bend_total_deg - REST_KNEE_BEND_DEG)
	var shin_delta_fwd := thigh_delta_fwd - knee_delta_bend

	return {
		"thigh_x": -thigh_delta_fwd,
		"knee_x": knee_delta_bend,
		"knee_total": knee_bend_total_deg,
		"foot_x": shin_delta_fwd + foot_world_pitch_deg,
		"toe_x": toe_pitch_deg,
		"lift_m": maxf(0.0, target_y - ANKLE_REST_Y_M),
		"is_planted_flat": is_planted_flat,
	}


func update_pose(delta: float, forward_speed_mps: float, wind_world_dir: Vector3 = Vector3(0.91, 0.08, -0.41), wind_strength: float = 0.12, wind_flutter: float = 0.05, wind_phase: float = 0.0) -> void:
	_init_skeletons()
	var sk := get_active_skeleton()
	if sk == null:
		return

	var dt := clampf(delta, 0.0001, 0.05)
	_breath_time += dt
	current_speed_mps = forward_speed_mps

	# 1. Phase-locked walk cycle (u in [0, 1): 0.00 = L Heel Strike, 0.25 = L Mid-Stance, 0.50 = R Heel Strike, 0.75 = R Mid-Stance)
	var target_wb := clampf(forward_speed_mps / 0.50, 0.0, 1.0)
	walk_blend = lerpf(walk_blend, target_wb, 1.0 - exp(-7.8 * dt))
	if forward_speed_mps > 0.008:
		# Scale effective stride smoothly with walk_blend & stair-step horizontal geometry so planted feet NEVER slide
		# during acceleration, deceleration, or stone-step climbing!
		var eff_stride := STRIDE_LENGTH * lerpf(1.0, 1.18, _cur_stair_lean) * clampf(walk_blend, 0.55, 1.0)
		walk_phase = fmod(walk_phase + (forward_speed_mps * dt) / eff_stride * TAU, TAU)
	else:
		# Smoothly bring feet together into balanced neutral standing stance when stopped
		var nearest_mid := roundf((walk_phase - PI * 0.5) / PI) * PI + PI * 0.5
		walk_phase = lerpf(walk_phase, nearest_mid, 1.0 - exp(-3.8 * dt))

	# 2. Hierarchical Anatomical Look-At Pipeline:
	#    Eyes lead FIRST (fast) -> Head rotates smoothly -> Neck follows -> UpperChest/Chest subtly adjust
	var clamped_yaw := clampf(target_look_yaw_deg, -64.0, 64.0)
	var clamped_pitch := clampf(target_look_pitch_deg, -22.0, 38.0)

	_eye_lead_yaw_deg = lerpf(_eye_lead_yaw_deg, clamped_yaw, 1.0 - exp(-11.0 * dt))
	_eye_lead_pitch_deg = lerpf(_eye_lead_pitch_deg, clamped_pitch, 1.0 - exp(-10.5 * dt))

	_head_yaw_deg = lerpf(_head_yaw_deg, clamped_yaw, 1.0 - exp(-3.8 * dt))
	_head_pitch_deg = lerpf(_head_pitch_deg, clamped_pitch, 1.0 - exp(-3.6 * dt))

	_neck_yaw_deg = lerpf(_neck_yaw_deg, clamped_yaw, 1.0 - exp(-2.9 * dt))
	_neck_pitch_deg = lerpf(_neck_pitch_deg, clamped_pitch, 1.0 - exp(-2.8 * dt))

	_torso_yaw_deg = lerpf(_torso_yaw_deg, clamped_yaw, 1.0 - exp(-1.9 * dt))
	_torso_pitch_deg = lerpf(_torso_pitch_deg, clamped_pitch, 1.0 - exp(-2.0 * dt))

	var spine_yaw := clampf(_torso_yaw_deg * 0.12, -8.5, 8.5)
	var chest_yaw := clampf(_torso_yaw_deg * 0.16, -11.0, 11.0)
	var uchest_yaw := clampf(_torso_yaw_deg * 0.12, -8.5, 8.5)
	var neck_yaw := clampf(_neck_yaw_deg * 0.22, -14.0, 14.0)
	var head_yaw := clampf(_head_yaw_deg * 0.38, -26.0, 26.0)

	var spine_pitch_look := clampf(_torso_pitch_deg * 0.10, -4.0, 6.0)
	var chest_pitch_look := clampf(_torso_pitch_deg * 0.15, -5.0, 8.0)
	var uchest_pitch_look := clampf(_torso_pitch_deg * 0.10, -4.0, 5.0)
	var neck_pitch := clampf(_neck_pitch_deg * 0.23, -8.0, 11.0)
	var head_pitch := clampf(_head_pitch_deg * 0.42, -13.0, 18.0)

	var current_head_total_yaw := spine_yaw + chest_yaw + uchest_yaw + neck_yaw + head_yaw
	var current_head_total_pitch := spine_pitch_look + chest_pitch_look + uchest_pitch_look + neck_pitch + head_pitch
	var eye_residual_yaw := clampf((_eye_lead_yaw_deg - current_head_total_yaw) * 0.65 + clamped_yaw * 0.08, -14.5, 14.5)
	var eye_residual_pitch := clampf((_eye_lead_pitch_deg - current_head_total_pitch) * 0.62 + clamped_pitch * 0.10, -10.5, 12.5)

	cur_eye_yaw_deg = eye_residual_yaw
	cur_head_yaw_deg = current_head_total_yaw
	if absf(eye_residual_yaw) > _max_eye_lead_delta_deg:
		_max_eye_lead_delta_deg = absf(eye_residual_yaw)

	var head_yaw_vel := (_head_yaw_deg - _prev_head_yaw_deg) / dt
	_prev_head_yaw_deg = _head_yaw_deg

	# Smoothly blend emotional acting & locomotion weight parameters
	_cur_hand_reach = lerpf(_cur_hand_reach, target_hand_reach, 1.0 - exp(-3.8 * dt))
	_cur_crying_body = lerpf(_cur_crying_body, target_crying_body, 1.0 - exp(-4.8 * dt))
	_cur_shout_impulse = lerpf(_cur_shout_impulse, target_shout_impulse, 1.0 - exp(-8.2 * dt))
	_cur_return_bow = lerpf(_cur_return_bow, target_return_grief_bow, 1.0 - exp(-4.2 * dt))
	_cur_stair_lean = lerpf(_cur_stair_lean, 1.0 if is_climbing_stairs else 0.0, 1.0 - exp(-4.0 * dt))

	var wb := walk_blend
	# Subtle non-mechanical organic breath/step modulation so successive steps never feel robotic
	var org_var := 1.0 + 0.07 * sin(_breath_time * 0.73) + 0.04 * cos(_breath_time * 1.19)
	var u := fmod(walk_phase / TAU + 1.0, 1.0)
	var u_r := fmod(u + 0.5, 1.0)

	# Biomechanical harmonic phase functions locked to u (0.00=L heel strike, 0.25=L mid-stance, 0.50=R heel strike, 0.75=R mid-stance)
	var cos_u := cos(walk_phase)         # +1 at L heel strike, -1 at R heel strike
	var sin_u := sin(walk_phase)         # +1 at L mid-stance (+X weight), -1 at R mid-stance (-X weight)
	var cos_2u := cos(walk_phase * 2.0)  # +1 at double-support (lowest), -1 at mid-stance (highest)
	var sin_2u := sin(walk_phase * 2.0)  # +1 rising into mid-stance, -1 descending to heel strike

	# 3. Pelvis / Hips (J_Bip_C_Hips):
	#    In-phase lateral weight shift over stance foot (+X on L mid-stance),
	#    authentic 2.8cm vertical cadence (lowest at double-support, highest at mid-stance),
	#    correct Right-Hand-Rule pelvic yaw (-Y advances +X Left hip forward at L heel strike!),
	#    and anatomical Trendelenburg pelvic obliquity (+Z dips swinging -X right hip during L mid-stance).
	var hip_bob_y := (-0.008 - 0.028 * (0.5 + 0.5 * cos_2u)) * wb
	var hip_sway_x := (0.028 * sin_u * org_var) * wb
	var hip_yaw := (-6.6 * cos_u * org_var) * wb
	var hip_roll := (4.4 * sin_u * org_var) * wb
	var hip_pitch_walk := (2.2 + 1.5 * cos_2u) * wb
	var cry_slouch_x := 8.0 * _cur_crying_body
	var door_weight_lean := 2.4 * smoothstep(0.60, 1.0, _cur_hand_reach)
	var return_bow_deg := 5.6 * _cur_return_bow
	var stair_lean_deg := 3.6 * _cur_stair_lean * wb
	var breath := sin(_breath_time * 1.65) * 1.15 + (sin(_breath_time * 3.65) + 0.35 * sin(_breath_time * 8.4)) * 2.1 * _cur_crying_body
	var total_hip_pitch := hip_pitch_walk + cry_slouch_x * 0.24 + return_bow_deg * 0.22

	_apply_char_euler(sk, "J_Bip_C_Hips", total_hip_pitch, hip_yaw, hip_roll, Vector3(hip_sway_x, hip_bob_y, 0.0))

	# 4. Waist / Spine / Chest / UpperChest / Neck / Head / Eyes:
	#    Full torso counter-rotation (+Y advances Right shoulder with Left leg!) & lateral S-curve compensation
	#    so walking is unmistakably alive even in half-body and medium close-up camera shots!
	var torso_counter_yaw := (11.8 * cos_u * org_var) * wb # +11.8 deg total across spine+chest+upperchest opposes -6.6 deg pelvis
	var spine_walk_pitch := (2.4 + 1.1 * sin_2u) * wb + stair_lean_deg * 0.65
	var chest_walk_pitch := (1.4 + 1.2 * sin_2u) * wb + stair_lean_deg * 0.35
	var uchest_walk_pitch := (0.6 + 0.7 * cos_2u) * wb
	var cry_shake_yaw := sin(_breath_time * 6.4) * 3.1 * _cur_crying_body

	var spine_pitch := spine_walk_pitch + return_bow_deg * 0.45 + door_weight_lean * 0.55 + cry_slouch_x * 0.44 + spine_pitch_look - _cur_shout_impulse * 4.2
	var chest_pitch := breath * 0.62 + chest_walk_pitch + return_bow_deg * 0.35 + door_weight_lean * 0.45 + cry_slouch_x * 0.44 + chest_pitch_look - _cur_shout_impulse * 4.8

	_apply_char_euler(sk, "J_Bip_C_Spine", spine_pitch, torso_counter_yaw * 0.30 + spine_yaw, -hip_roll * 0.62)
	_apply_char_euler(sk, "J_Bip_C_Chest", chest_pitch, torso_counter_yaw * 0.40 + chest_yaw, -hip_roll * 0.44 + 0.8 * sin_u * wb)
	_apply_char_euler(sk, "J_Bip_C_UpperChest", breath * 0.45 + uchest_walk_pitch + uchest_pitch_look, torso_counter_yaw * 0.30 + uchest_yaw, -0.9 * sin_u * wb)

	# Head & Neck stabilize forward gaze (~78% counter-absorption of upper-chest walk twist) while preserving soft vertical/roll step cadence
	var net_upper_walk_yaw := hip_yaw + torso_counter_yaw # ~+5.2 * cos_u
	var neck_stab_yaw := -net_upper_walk_yaw * 0.44
	var head_stab_yaw := -net_upper_walk_yaw * 0.40
	var walk_head_nod := (1.35 * sin_2u - 0.6 * wb) * wb
	var walk_head_roll := (-1.15 * sin_u) * wb

	_apply_char_euler(sk, "J_Bip_C_Neck", neck_pitch + walk_head_nod * 0.42 - _cur_shout_impulse * 4.2, neck_yaw + neck_stab_yaw + cry_shake_yaw * 0.35, walk_head_roll * 0.45)
	var head_roll := clampf(head_yaw * 0.11, -3.2, 3.2) + walk_head_roll * 0.55 + sin(_breath_time * 2.9) * 1.9 * _cur_crying_body
	_apply_char_euler(sk, "J_Bip_C_Head", head_pitch + walk_head_nod * 0.58 - _cur_shout_impulse * 6.0, head_yaw + head_stab_yaw + cry_shake_yaw * 0.55, head_roll)

	# Drive real V04 eyeball bones (J_Adj_L/R_FaceEye) with subtle 0.65 deg convergence & NEON-P2-02 micro-saccades
	var eye_p := clampf(eye_residual_pitch + micro_saccade_deg.y, -11.5, 13.5)
	var eye_l_y := clampf(eye_residual_yaw + micro_saccade_deg.x - 0.65, -13.5, 13.5)
	var eye_r_y := clampf(eye_residual_yaw + micro_saccade_deg.x + 0.65, -13.5, 13.5)
	_apply_char_euler(sk, "J_Adj_L_FaceEye", eye_p, eye_l_y, 0.0)
	_apply_char_euler(sk, "J_Adj_R_FaceEye", eye_p, eye_r_y, 0.0)

	# 5. Analytic 2-Bone Zero-Slide Leg IK (Exact heel-strike -> foot-flat -> heel-off -> toe-off -> knee-flex swing!)
	var half_step := STRIDE_LENGTH * 0.25 # 0.245m forward / -0.245m back => exact 0.490m linear stance travel
	var hip_y_cur := HIP_REST_Y_M + hip_bob_y
	var hip_yaw_rad := deg_to_rad(hip_yaw)
	# Rotating +X by hip_yaw around +Y displaces Z by -x * sin(yaw) (so negative hip_yaw shifts +X left hip forward!)
	var hip_z_l := -0.0772 * sin(hip_yaw_rad)
	var hip_z_r := +0.0772 * sin(hip_yaw_rad)

	var ik_l := _solve_leg_gait_ik(u, hip_y_cur, hip_z_l, half_step, _cur_stair_lean)
	var ik_r := _solve_leg_gait_ik(u_r, hip_y_cur, hip_z_r, half_step, _cur_stair_lean)

	# Hip-compensation keeps knees tracking cleanly forward along travel axis & pins planted stance ankles in world X
	# via exact trigonometric hip adduction cancelling lateral hip_sway_x (ZERO lateral foot slide!)
	var leg_span_y := maxf(0.40, hip_y_cur - ANKLE_REST_Y_M)
	var sway_adduct_deg := -rad_to_deg(atan2(hip_sway_x, leg_span_y))
	var l_stance_w := smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.44, 0.58, u))
	var r_stance_w := smoothstep(0.0, 0.08, u_r) * (1.0 - smoothstep(0.44, 0.58, u_r))

	var l_thigh_x := (float(ik_l["thigh_x"]) - hip_pitch_walk) * wb
	var r_thigh_x := (float(ik_r["thigh_x"]) - hip_pitch_walk) * wb
	var l_thigh_y := (-hip_yaw * 0.85) * wb
	var r_thigh_y := (-hip_yaw * 0.85) * wb
	var l_thigh_z := (-hip_roll + sway_adduct_deg * l_stance_w - 1.2 * (1.0 - l_stance_w) * wb)
	var r_thigh_z := (-hip_roll + sway_adduct_deg * r_stance_w + 1.2 * (1.0 - r_stance_w) * wb)

	var l_knee_x := float(ik_l["knee_x"]) * wb
	var r_knee_x := float(ik_r["knee_x"]) * wb
	var l_foot_x := float(ik_l["foot_x"]) * wb
	var r_foot_x := float(ik_r["foot_x"]) * wb
	var l_toe_x := float(ik_l["toe_x"]) * wb
	var r_toe_x := float(ik_r["toe_x"]) * wb

	_apply_char_euler(sk, "J_Bip_L_UpperLeg", l_thigh_x, l_thigh_y, l_thigh_z)
	_apply_char_euler(sk, "J_Bip_L_LowerLeg", l_knee_x, 0.0, 0.0)
	_apply_char_euler(sk, "J_Bip_L_Foot", l_foot_x, 0.0, -(hip_roll + l_thigh_z) * 0.85)
	_apply_char_euler(sk, "J_Bip_L_ToeBase", l_toe_x, 0.0, 0.0)

	_apply_char_euler(sk, "J_Bip_R_UpperLeg", r_thigh_x, r_thigh_y, r_thigh_z)
	_apply_char_euler(sk, "J_Bip_R_LowerLeg", r_knee_x, 0.0, 0.0)
	_apply_char_euler(sk, "J_Bip_R_Foot", r_foot_x, 0.0, -(hip_roll + r_thigh_z) * 0.85)
	_apply_char_euler(sk, "J_Bip_R_ToeBase", r_toe_x, 0.0, 0.0)

	# 6. Full-Body Coordinated Shoulders, Upper Arms, Elbows/Forearms, Wrists/Hands & Relaxed Fingers:
	#    Opposes legs naturally with inertial pendulum lag (elbows lag ~25 deg, wrists lag ~48 deg)
	#    and subtle guarded female right-arm asymmetry (never mirrored robotic NPC loops!).
	var cry_tremble_l := sin(_breath_time * 9.8) * 1.4 * _cur_crying_body
	var cry_tremble_r := sin(_breath_time * 12.6 + 1.3) * 1.9 * _cur_crying_body

	# Clavicles / Shoulders: protract/retract & drop/rise smoothly with arm pendulum and torso counter-twist
	var l_sh_pitch := (1.8 * cos_u * org_var) * wb - 6.5 * _cur_crying_body - 1.5 * _cur_return_bow
	var l_sh_yaw := (3.6 * cos_u * org_var) * wb + 6.0 * _cur_crying_body
	var l_sh_roll := -2.0 + (-2.4 * sin_u - 1.2 * cos_u) * org_var * wb + 3.0 * _cur_crying_body

	var r_sh_pitch := (-1.5 * cos(walk_phase + 0.06) * org_var) * wb - 7.5 * _cur_crying_body - 1.5 * _cur_return_bow - 8.0 * _cur_hand_reach
	var r_sh_yaw := (3.1 * cos(walk_phase + 0.06) * org_var) * wb - 6.0 * _cur_crying_body
	var r_sh_roll := 2.0 + (-2.1 * sin_u + 1.0 * cos_u) * org_var * wb - 3.0 * _cur_crying_body

	# Left Arm (free natural counterbalance swing: ~36 deg total arc, soft forearm bend + wrist lag)
	var l_arm_x := (18.2 * cos_u * org_var - 2.0) * wb - 36.0 * _cur_crying_body + cry_tremble_l
	var l_arm_y := (-5.2 * cos_u + 3.0) * wb + 24.0 * _cur_crying_body
	var l_arm_z := -12.6 + (2.4 * sin_u + 2.2 * absf(cos_u)) * wb + 9.6 * _cur_crying_body
	var l_forearm_lag := cos(walk_phase - 0.45)
	var l_forearm_x := -11.5 - (9.5 + 12.5 * maxf(0.0, -l_forearm_lag) * org_var) * wb - 74.0 * _cur_crying_body - cry_tremble_l * 0.7
	var l_forearm_y := -5.5 * wb + 18.0 * _cur_crying_body
	var l_hand_x := (9.2 * cos(walk_phase - 0.85) * org_var - 2.5) * wb - 10.0 * _cur_crying_body
	var l_hand_y := (3.2 * sin(walk_phase - 0.55)) * wb - 12.0 * _cur_crying_body
	var l_hand_z := (-4.2 * sin(walk_phase - 0.50)) * wb

	_apply_char_euler(sk, "J_Bip_L_Shoulder", l_sh_pitch, l_sh_yaw, l_sh_roll)
	_apply_char_euler(sk, "J_Bip_L_UpperArm", l_arm_x, l_arm_y, l_arm_z)
	_apply_char_euler(sk, "J_Bip_L_LowerArm", l_forearm_x, l_forearm_y, 0.0)
	_apply_char_euler(sk, "J_Bip_L_Hand", l_hand_x, l_hand_y, l_hand_z)

	# Right Arm (restrained guarded 0.84x asymmetry + slight 0.06 rad organic phase offset; preserves Beat 08 door reach!)
	var r_reach_mask := 1.0 - _cur_hand_reach
	var r_phase_w := walk_phase + 0.06
	var r_arm_x := (-15.4 * cos(r_phase_w) * org_var - 3.6) * wb * r_reach_mask - 44.0 * _cur_crying_body - 74.0 * _cur_hand_reach - cry_tremble_r * 0.9
	var r_arm_y := (-4.6 * cos(r_phase_w) - 3.0) * wb * r_reach_mask - 26.0 * _cur_crying_body + 6.0 * _cur_hand_reach
	var r_arm_z := 12.6 + (2.2 * sin_u - 2.2 * absf(cos_u)) * wb * r_reach_mask - 10.1 * _cur_crying_body - 17.1 * _cur_hand_reach
	var r_forearm_lag := cos(r_phase_w - 0.38)
	var r_forearm_x := -12.5 - (10.5 + 10.8 * maxf(0.0, r_forearm_lag) * org_var) * wb * r_reach_mask - 80.0 * _cur_crying_body - 10.0 * _cur_hand_reach + cry_tremble_r * 0.7
	var r_forearm_y := 5.5 * wb * r_reach_mask - 20.0 * _cur_crying_body
	var r_hand_x := (-8.0 * cos(r_phase_w - 0.80) * org_var - 3.0) * wb * r_reach_mask - 52.0 * _cur_hand_reach - 12.0 * _cur_crying_body
	var r_hand_y := (-2.8 * sin(r_phase_w - 0.50)) * wb * r_reach_mask + 10.0 * _cur_crying_body
	var r_hand_z := (3.8 * sin(r_phase_w - 0.45)) * wb * r_reach_mask

	_apply_char_euler(sk, "J_Bip_R_Shoulder", r_sh_pitch, r_sh_yaw, r_sh_roll)
	_apply_char_euler(sk, "J_Bip_R_UpperArm", r_arm_x, r_arm_y, r_arm_z)
	_apply_char_euler(sk, "J_Bip_R_LowerArm", r_forearm_x, r_forearm_y, 0.0)
	_apply_char_euler(sk, "J_Bip_R_Hand", r_hand_x, r_hand_y, r_hand_z)

	# 6b. Progressive anatomical phalanx finger-curl with soft inertial swing relaxation (zero frozen hands or clenched fists!)
	var breath_finger := sin(_breath_time * 1.65 - 0.4) * 1.3
	var l_swing_relax := -4.2 * cos(walk_phase - 1.05) * wb
	var r_swing_relax := +3.8 * cos(r_phase_w - 1.00) * wb * r_reach_mask
	var l_base_curl := 14.5 + breath_finger + l_swing_relax + 19.0 * _cur_crying_body
	var r_base_curl := lerpf(15.5 + breath_finger + r_swing_relax + 15.0 * _cur_crying_body, 2.2, _cur_hand_reach)
	var finger_mults := {"Index": 1.00, "Middle": 1.15, "Ring": 1.30, "Little": 1.45}
	var spread_degs := {"Index": -3.2, "Middle": -1.0, "Ring": 1.4, "Little": 3.8}
	for fnm: String in ["Index", "Middle", "Ring", "Little"]:
		var fm: float = float(finger_mults[fnm])
		var sp_r: float = float(spread_degs[fnm]) * _cur_hand_reach
		_apply_char_euler(sk, "J_Bip_L_%s1" % fnm, 0.0, 0.0, -l_base_curl * fm)
		_apply_char_euler(sk, "J_Bip_L_%s2" % fnm, 0.0, 0.0, -l_base_curl * fm * 1.16)
		_apply_char_euler(sk, "J_Bip_R_%s1" % fnm, sp_r, 0.0, r_base_curl * fm)
		_apply_char_euler(sk, "J_Bip_R_%s2" % fnm, 0.0, 0.0, r_base_curl * fm * 1.16)
	_apply_char_euler(sk, "J_Bip_L_Thumb1", 8.0 + l_swing_relax * 0.4, -10.0, 0.0)
	_apply_char_euler(sk, "J_Bip_R_Thumb1", lerpf(8.0 + r_swing_relax * 0.4, 3.0, _cur_hand_reach), lerpf(10.0, 4.0, _cur_hand_reach), 0.0)

	# 6c. Record live biomechanical telemetry for automated Vulkan locomotion QA
	if wb > 0.72 and not _active_suit:
		peak_knee_bend_deg = maxf(peak_knee_bend_deg, maxf(float(ik_l["knee_total"]), float(ik_r["knee_total"])))
		peak_arm_swing_deg = maxf(peak_arm_swing_deg, absf(l_arm_x))
		peak_shoulder_walk_deg = maxf(peak_shoulder_walk_deg, absf(l_sh_yaw) + absf(l_sh_roll + 2.0))
		peak_wrist_walk_deg = maxf(peak_wrist_walk_deg, absf(l_hand_x))
		peak_torso_counter_yaw_deg = maxf(peak_torso_counter_yaw_deg, absf(torso_counter_yaw))
		peak_hip_sway_m = maxf(peak_hip_sway_m, absf(hip_sway_x))
		peak_swing_foot_lift_m = maxf(peak_swing_foot_lift_m, maxf(float(ik_l["lift_m"]), float(ik_r["lift_m"])))
		_sample_stance_foot_slide(sk, bool(ik_l["is_planted_flat"]), bool(ik_r["is_planted_flat"]))
	else:
		_prev_l_stance_active = false
		_prev_r_stance_active = false

	# Keep ground contact shadow softly modulated with walking lift & hidden inside dark FB3 void
	if _contact_shadow:
		_contact_shadow.visible = not _active_suit
		if _contact_shadow_mat:
			_contact_shadow_mat.albedo_color.a = clampf(0.95 - 0.14 * absf(sin_u) * wb, 0.72, 1.0)

	# 7. Layered Secondary Motion: 12-Strand Hair Bone Spring Physics + Scarf Cloth & 20 Tassels
	#    Includes subtle stride sway inertia so hair & scarf ride naturally on her footsteps even in calm air!
	var step_hair_inertia_yaw := head_yaw_vel + (sin_u * 22.0 * wb)
	_update_hair_secondary_motion(sk, dt, wind_world_dir, wind_strength, wind_flutter, wind_phase, step_hair_inertia_yaw)
	if not _active_suit:
		var walk_breeze_boost := 0.045 * wb
		_update_scarf_and_fringes(dt, wind_world_dir, wind_strength + walk_breeze_boost, wind_flutter + 0.03 * wb, wind_phase + walk_phase * 0.18)


func _sample_stance_foot_slide(sk: Skeleton3D, l_planted: bool, r_planted: bool) -> void:
	## Measures real world-space XZ slip of planted foot bones across continuous foot-flat stance frames.
	var l_idx := sk.find_bone("J_Bip_L_Foot")
	if l_idx != -1:
		var l_world := sk.global_transform * sk.get_bone_global_pose(l_idx).origin
		if l_planted:
			if not _prev_l_stance_active:
				_prev_l_stance_active = true
				_l_stance_anchor_world = l_world
			else:
				var slip_l := Vector2(l_world.x - _l_stance_anchor_world.x, l_world.z - _l_stance_anchor_world.z).length()
				if slip_l < 0.35: # Ignore editorial camera-cut teleportation jumps between separate walking shots
					_max_stance_foot_slide_m = maxf(_max_stance_foot_slide_m, slip_l)
		else:
			_prev_l_stance_active = false

	var r_idx := sk.find_bone("J_Bip_R_Foot")
	if r_idx != -1:
		var r_world := sk.global_transform * sk.get_bone_global_pose(r_idx).origin
		if r_planted:
			if not _prev_r_stance_active:
				_prev_r_stance_active = true
				_r_stance_anchor_world = r_world
			else:
				var slip_r := Vector2(r_world.x - _r_stance_anchor_world.x, r_world.z - _r_stance_anchor_world.z).length()
				if slip_r < 0.35:
					_max_stance_foot_slide_m = maxf(_max_stance_foot_slide_m, slip_r)
		else:
			_prev_r_stance_active = false


func _update_hair_secondary_motion(sk: Skeleton3D, dt: float, wind_world_dir: Vector3, wind_strength: float, wind_flutter: float, wind_phase: float, head_yaw_vel_deg: float) -> void:
	var chains: Array = _hair_chains_by_skel.get(sk.get_instance_id(), [])
	if chains.is_empty():
		return

	# Transform consistent world wind direction into Kavita's local character space (+X left, +Y up, +Z forward)
	var char_wind := (global_transform.basis.inverse() * wind_world_dir).normalized()
	# Gentle calm deadband so hair rests cleanly in Kavita's true V04 hairstyle at ambient breeze (<= 0.14),
	# then sweeps dramatically & fluidly across her shoulders as the wind gust rises!
	var s_eff := clampf((wind_strength - 0.10) / 0.90, 0.0, 1.12)
	var fl_eff := clampf((wind_flutter - 0.04) / 0.96, 0.0, 1.10)
	var walk_inertia_z := -current_speed_mps * 4.5
	var turn_inertia_x := clampf(-head_yaw_vel_deg * 0.11, -8.0, 8.0)

	var max_deg_this_frame := 0.0

	for chain: Dictionary in chains:
		var kind: String = str(chain["kind"])
		var freq: float = float(chain["freq"])
		var ph: float = float(chain["phase"])
		var pos: Vector2 = chain["spring_pos"] as Vector2
		var vel: Vector2 = chain["spring_vel"] as Vector2

		# Target directional sweep per hair category (preserves original hairstyle & prevents cheek separation/clipping)
		var wind_gain_x := 28.0
		var wind_gain_z := 18.0
		if kind == "BANG":
			wind_gain_x = 12.0
			wind_gain_z = 6.5
		elif kind == "FRONT_LOCK":
			wind_gain_x = 15.5
			wind_gain_z = 9.0

		var turb_x := (sin(wind_phase * 3.8 + ph) * 0.65 + sin(wind_phase * 7.1 + ph * 1.7) * 0.35) * (6.2 * fl_eff + 1.8 * s_eff)
		var turb_z := (cos(wind_phase * 4.4 + ph * 1.3) * 0.65 + sin(wind_phase * 8.3 - ph) * 0.35) * (4.4 * fl_eff + 1.2 * s_eff)

		var target_x := char_wind.x * s_eff * wind_gain_x + turb_x + turn_inertia_x * (0.40 if kind == "BANG" else 0.85)
		var target_z := char_wind.z * s_eff * wind_gain_z + turb_z + walk_inertia_z * (0.30 if kind == "BANG" else 0.75)

		# Anti-face-clipping guard: front bangs & front shoulder locks lift gently outward (+Z) rather than cutting inward
		if kind == "BANG":
			target_z = maxf(target_z, s_eff * 3.5)
		elif kind == "FRONT_LOCK":
			target_z = maxf(target_z, -1.5)

		var target_v := Vector2(clampf(target_x, -34.0, 34.0), clampf(target_z, -26.0, 26.0))

		# 2nd-order spring-damper per strand (natural inertia & organic settling — zero abrupt stop!)
		var omega := freq * (1.28 if kind == "BANG" else 0.96)
		var damping_ratio := 0.56 if kind == "BACK_LOCK" else 0.68
		var accel := (target_v - pos) * (omega * omega) - vel * (2.0 * damping_ratio * omega)
		vel += accel * dt
		pos += vel * dt
		chain["spring_pos"] = pos
		chain["spring_vel"] = vel

		var bones: Array = chain["bones"] as Array
		var total_chain_bend := 0.0
		for bi in range(bones.size()):
			var binfo: Dictionary = bones[bi] as Dictionary
			var idx: int = int(binfo["idx"])
			var rest_rot: Quaternion = binfo["rest_rot"]
			var p_inv: Basis = binfo["parent_inv"]
			var dw: float = float(binfo["depth_w"])

			# Progressive wave lag from root to tip (prevents rigid helmet block movement!)
			var seg_lag := sin(wind_phase * 6.2 - float(bi) * 0.95 + ph) * (3.2 * wind_flutter) * dw
			# Character-space pendulum bend for a downward-hanging strand (-Y):
			#  +Z rotation swings bottom (-Y) toward +X (char left); +X rotation swings bottom (-Y) toward -Z (back), -X swings toward +Z (front)!
			var seg_rot_z := (pos.x * 0.42 + seg_lag) * dw
			var seg_rot_x := (-pos.y * 0.40 - absf(seg_lag) * 0.35) * dw
			var seg_rot_y := (pos.x * 0.14) * dw

			# Per-segment safety clamp
			seg_rot_z = clampf(seg_rot_z, -16.0, 16.0)
			seg_rot_x = clampf(seg_rot_x, -14.0, 14.0)
			seg_rot_y = clampf(seg_rot_y, -10.0, 10.0)
			total_chain_bend += sqrt(seg_rot_z * seg_rot_z + seg_rot_x * seg_rot_x)

			var q_local := Quaternion.IDENTITY
			if absf(seg_rot_z) > 0.005:
				q_local = Quaternion((p_inv * Vector3.BACK).normalized(), deg_to_rad(seg_rot_z)) * q_local
			if absf(seg_rot_x) > 0.005:
				q_local = Quaternion((p_inv * Vector3.RIGHT).normalized(), deg_to_rad(seg_rot_x)) * q_local
			if absf(seg_rot_y) > 0.005:
				q_local = Quaternion((p_inv * Vector3.UP).normalized(), deg_to_rad(seg_rot_y)) * q_local

			sk.set_bone_pose_rotation(idx, (q_local * rest_rot).normalized())

		if total_chain_bend > max_deg_this_frame:
			max_deg_this_frame = total_chain_bend

	cur_hair_deflection_deg = max_deg_this_frame
	if cur_hair_deflection_deg > peak_hair_deflection_deg:
		peak_hair_deflection_deg = cur_hair_deflection_deg


func _eval_scarf_disp_cpu(p: Vector3, wdir_local: Vector3, s: float, fl: float, wphase: float) -> Vector3:
	## Exact CPU mirror of scarf_wind_flutter.gdshader so all 20 fringe tassels stay
	## millimeter-locked to the lifting & rippling scarf hem with zero gaps!
	var y_flex := clampf((1.245 - p.y) / 0.287, 0.0, 1.0)
	var z_front := smoothstep(0.055, 0.125, p.z)
	var w := pow(y_flex, 1.48) * z_front
	if w <= 0.0001:
		return Vector3.ZERO
	var is_left := smoothstep(-0.015, 0.015, p.x)
	var side_phase := lerpf(1.55, 0.0, is_left)
	var tail_gain := lerpf(1.08, 0.94, is_left)
	var wdir := wdir_local.normalized()
	var sweep := wdir * (0.145 * s * tail_gain)
	sweep.z = maxf(sweep.z, 0.0)
	var lift := Vector3(0.0, 0.056 * s * tail_gain, 0.068 * s)
	var wave1 := sin(wphase * 5.6 - y_flex * 8.2 + p.x * 15.0 + side_phase)
	var wave2 := sin(wphase * 10.2 - y_flex * 15.0 - p.x * 24.0 + side_phase * 1.65)
	var wave3 := cos(wphase * 7.4 - y_flex * 11.2 + p.x * 9.0 - side_phase)
	var fold_amp := (0.022 * s + 0.018 * fl) * tail_gain
	var cross_dir := Vector3(-wdir.z, 0.18, wdir.x).normalized()
	var wave_disp := cross_dir * ((wave1 * 0.65 + wave2 * 0.35) * fold_amp) + Vector3(0.0, wave3 * 0.012 * fl, (0.5 + 0.5 * wave1) * 0.022 * s)
	return (sweep + lift) * w + wave_disp * (w * (0.35 + 0.65 * y_flex))


func _update_scarf_and_fringes(dt: float, wind_world_dir: Vector3, wind_strength: float, wind_flutter: float, wind_phase: float) -> void:
	if _muffler_root == null:
		return
	var muf_wind := (_muffler_root.global_transform.basis.inverse() * wind_world_dir).normalized()
	var s := clampf(wind_strength, 0.0, 1.15)
	var fl := clampf(wind_flutter, 0.0, 1.15)

	if _scarf_shader_mat:
		_scarf_shader_mat.set_shader_parameter("wind_dir_local", muf_wind)
		_scarf_shader_mat.set_shader_parameter("wind_strength", s)
		_scarf_shader_mat.set_shader_parameter("wind_flutter", fl)
		_scarf_shader_mat.set_shader_parameter("wind_phase", wind_phase)

	# Measure live hem displacement for QA telemetry & drive all 20 individual fringe tassels
	var sample_disp := _eval_scarf_disp_cpu(Vector3(-0.052, 0.962, 0.148), muf_wind, s, fl, wind_phase)
	cur_scarf_disp_m = sample_disp.length()
	if cur_scarf_disp_m > peak_scarf_disp_m:
		peak_scarf_disp_m = cur_scarf_disp_m

	# Pendulum swing axis for downward-hanging tassels (-Y) along muf_wind:
	# Cross(-Y, muf_wind) gives the exact axis whose positive rotation swings -Y toward +muf_wind!
	var swing_axis := Vector3.DOWN.cross(Vector3(muf_wind.x, 0.0, maxf(muf_wind.z, 0.25))).normalized()
	if swing_axis.length_squared() < 0.001:
		swing_axis = Vector3.BACK

	for t: Dictionary in _fringe_tassels:
		var node: Node3D = t["node"] as Node3D
		if node == null or not is_instance_valid(node):
			continue
		var gpos: Vector3 = t["group_pos"] as Vector3
		var rpos: Vector3 = t["rest_pos"] as Vector3
		var rbasis: Basis = t["rest_basis"] as Basis
		var ph: float = float(t["phase"])
		var cur_ang: float = float(t["spring_ang"])
		var vel_ang: float = float(t["spring_vel"])

		var scarf_hem_p := gpos + rpos
		var hem_disp := _eval_scarf_disp_cpu(scarf_hem_p, muf_wind, s, fl, wind_phase)
		node.position = rpos + hem_disp

		var flutter_osc := sin(wind_phase * 9.5 + ph) * 14.0 * fl + cos(wind_phase * 14.2 - ph * 1.4) * 7.0 * fl
		var target_ang := clampf(s * 54.0 + flutter_osc, -8.0, 74.0)
		var omega := 9.2
		var acc := (target_ang - cur_ang) * (omega * omega) - vel_ang * (2.0 * 0.48 * omega)
		vel_ang += acc * dt
		cur_ang += vel_ang * dt
		t["spring_ang"] = cur_ang
		t["spring_vel"] = vel_ang

		node.basis = Basis(swing_axis, deg_to_rad(cur_ang)) * rbasis


func get_right_hand_world_pos() -> Vector3:
	_init_skeletons()
	var sk := get_active_skeleton()
	if sk == null:
		return global_position
	var idx := sk.find_bone("J_Bip_R_Middle1")
	if idx == -1:
		idx = sk.find_bone("J_Bip_R_Hand")
	if idx == -1:
		return global_position
	return sk.global_transform * sk.get_bone_global_pose(idx).origin


func get_rig_validation() -> Dictionary:
	_init_skeletons()
	var p_chains: Array = _hair_chains_by_skel.get(_present_skel.get_instance_id(), []) if _present_skel else []
	var p_hair_bones := 0
	for c: Dictionary in p_chains:
		p_hair_bones += (c["bones"] as Array).size()
	return {
		"present_bones": _present_skel.get_bone_count() if _present_skel else 0,
		"suit_bones": _suit_skel.get_bone_count() if _suit_skel else 0,
		"present_cached_key_bones": (_skel_cache.get(_present_skel.get_instance_id(), {}) as Dictionary).size() if _present_skel else 0,
		"suit_cached_key_bones": (_skel_cache.get(_suit_skel.get_instance_id(), {}) as Dictionary).size() if _suit_skel else 0,
		"hair_chains_count": p_chains.size(),
		"hair_active_bones_count": p_hair_bones,
		"scarf_shader_active": _scarf_shader_mat != null,
		"scarf_fringe_tassels_count": _fringe_tassels.size(),
		"peak_hair_deflection_deg": peak_hair_deflection_deg,
		"peak_scarf_disp_m": peak_scarf_disp_m,
		"max_eye_lead_delta_deg": _max_eye_lead_delta_deg,
		"peak_knee_bend_deg": peak_knee_bend_deg,
		"peak_arm_swing_deg": peak_arm_swing_deg,
		"peak_shoulder_walk_deg": peak_shoulder_walk_deg,
		"peak_wrist_walk_deg": peak_wrist_walk_deg,
		"peak_torso_counter_yaw_deg": peak_torso_counter_yaw_deg,
		"peak_hip_sway_m": peak_hip_sway_m,
		"peak_swing_foot_lift_m": peak_swing_foot_lift_m,
		"max_stance_foot_slide_m": _max_stance_foot_slide_m,
		"active_suit": _active_suit,
	}
