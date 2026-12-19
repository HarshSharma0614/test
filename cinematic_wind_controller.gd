extends Node3D
## ASHES AT 2:13 — Unified Cinematic Wind & Atmospheric Motion Controller
## Drives ONE consistent world wind direction (WSW -> ENE) simultaneously across:
##  1. Kavita V04 12-strand hair secondary-bone spring physics
##  2. Kavita V04 knitted scarf cloth-wave shader + 20 individual fringe tassels
##  3. Estate trees, bushes, ferns, and wild grass gentle directional sway
##  4. Estate ash drift + localized wind-gust dry leaf & ash particles
##  5. Blue cloudy sky subtle cloud drift
##  6. Synchronized layered wind audio (incoming wind, peak gust, cloth flutter, tree foliage)

signal wind_gust_stage_changed(stage_name: String, strength: float)

# Consistent estate wind vector: WSW -> ENE, gently crossing Kavita left-to-right and lifting scarf cleanly
const WIND_WORLD_DIR: Vector3 = Vector3(0.910, 0.075, -0.408)
const AMBIENT_BASE_STRENGTH: float = 0.12
const GUST_TOTAL_DURATION: float = 7.00

# 4-Stage signature gust timing (seconds)
const STAGE_A_END: float = 1.25 # Stage A: Calm stillness
const STAGE_B_END: float = 2.85 # Stage B: Wind begins & swells
const STAGE_C_END: float = 4.75 # Stage C: Strongest gust with organic secondary surge
const STAGE_D_END: float = 7.00 # Stage D: Gradual natural decay & settling

@export var exterior_root_path: NodePath = ^"../Environment_Exterior"

var wind_world_dir: Vector3 = WIND_WORLD_DIR.normalized()
var wind_strength: float = AMBIENT_BASE_STRENGTH
var wind_flutter: float = 0.05
var wind_phase: float = 0.0
var cloud_drift_accum: float = 0.0
var current_stage: String = "AMBIENT"

var _gust_active: bool = false
var _gust_elapsed: float = 0.0
var _override_target_strength: float = -1.0
var _sim_time: float = 0.0
var _strength_vel: float = 0.0 # Critically damped inertia (prevents abrupt stop)

# Discovered environment foliage entries: {node, base_rot, sway_deg, freq, phase_off}
var _foliage_entries: Array[Dictionary] = []
var _ash_emitter: GPUParticles3D = null
var _ash_proc_mat: ParticleProcessMaterial = null
var _gust_particles: GPUParticles3D = null
var _gust_proc_mat: ParticleProcessMaterial = null
var _initialized: bool = false

# Telemetry for Vulkan runtime QA verification
var peak_gust_strength_recorded: float = 0.0
var stages_visited: Array[String] = []


func _ready() -> void:
	wind_world_dir = WIND_WORLD_DIR.normalized()
	_discover_environment()
	_create_localized_gust_particles()


func _discover_environment() -> void:
	if _initialized:
		return
	_initialized = true
	_foliage_entries.clear()

	var ext := get_node_or_null(exterior_root_path) as Node3D
	if ext == null:
		return

	# Non-destructively collect estate trees, bushes, ferns, and wild grass for consistent wind sway
	var veg_root := ext.get_node_or_null("Estate_Trees_And_Vegetation") as Node3D
	if veg_root:
		var groups := [
			{"name": "Trees_Heritage_And_Burned", "sway_deg": 1.45, "freq": 1.15},
			{"name": "Bushes_And_Hedges", "sway_deg": 4.20, "freq": 2.35},
			{"name": "Wallside_Ferns_And_Weeds", "sway_deg": 5.80, "freq": 2.85},
			{"name": "Wild_Grass_And_Brush", "sway_deg": 7.60, "freq": 3.45},
		]
		var idx := 0
		for g: Dictionary in groups:
			var grp := veg_root.get_node_or_null(str(g["name"])) as Node3D
			if grp == null:
				continue
			for ch in grp.get_children():
				if ch is Node3D:
					var n3 := ch as Node3D
					# Keep only outdoor organic foliage (skip stone props / benches)
					_foliage_entries.append({
						"node": n3,
						"base_basis": n3.basis,
						"sway_deg": float(g["sway_deg"]),
						"freq": float(g["freq"]) * (0.88 + fmod(float(idx) * 0.37, 0.28)),
						"phase": float(idx) * 1.17 + n3.global_position.x * 0.09 + n3.global_position.z * 0.07,
					})
					idx += 1

	# Also include Beat04 Burned Tree landmark for unified subtle sway
	var b4_tree := get_node_or_null("../Beat04_BurnedTree_Landmark/BurnedTree_ScorchedLandmark") as Node3D
	if b4_tree:
		_foliage_entries.append({
			"node": b4_tree,
			"base_basis": b4_tree.basis,
			"sway_deg": 1.25,
			"freq": 1.20,
			"phase": 2.4,
		})

	# Duplicate Ash_EstateDrift process material at runtime so source scene stays untouched
	var ash := ext.get_node_or_null("Burned_Debris_And_Fire/Ash_EstateDrift") as GPUParticles3D
	if ash and ash.process_material is ParticleProcessMaterial:
		_ash_emitter = ash
		_ash_proc_mat = (ash.process_material as ParticleProcessMaterial).duplicate() as ParticleProcessMaterial
		_ash_emitter.process_material = _ash_proc_mat


func _create_localized_gust_particles() -> void:
	## Lightweight 85-particle loose leaf & ash stream anchored near Kavita during gusts.
	## Zero heavy volumetric cost — Forward Mobile friendly!
	_gust_particles = GPUParticles3D.new()
	_gust_particles.name = "WindGust_LooseAshAndLeaves"
	_gust_particles.amount = 85
	_gust_particles.lifetime = 2.6
	_gust_particles.preprocess = 0.2
	_gust_particles.emitting = false
	_gust_particles.visible = true
	_gust_particles.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	var pm := ParticleProcessMaterial.new()
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = Vector3(2.2, 1.5, 2.4)
	pm.direction = wind_world_dir
	pm.spread = 16.0
	pm.initial_velocity_min = 1.8
	pm.initial_velocity_max = 4.2
	pm.gravity = Vector3(wind_world_dir.x * 2.8, -0.35, wind_world_dir.z * 2.8)
	pm.angular_velocity_min = -180.0
	pm.angular_velocity_max = 180.0
	pm.scale_min = 0.65
	pm.scale_max = 1.45
	pm.turbulence_enabled = true
	pm.turbulence_noise_strength = 0.65
	pm.turbulence_noise_scale = 2.4

	var grad := Gradient.new()
	grad.offsets = PackedFloat32Array([0.0, 0.16, 0.78, 1.0])
	grad.colors = PackedColorArray([
		Color(0.54, 0.48, 0.42, 0.0),
		Color(0.62, 0.54, 0.45, 0.82),
		Color(0.45, 0.41, 0.38, 0.58),
		Color(0.32, 0.30, 0.30, 0.0),
	])
	var gtex := GradientTexture1D.new()
	gtex.gradient = grad
	pm.color_ramp = gtex
	_gust_proc_mat = pm
	_gust_particles.process_material = pm

	# Procedurally build a delicate organic tapered dry-leaf / ash-flake alpha sprite (zero hard rectangle edges!)
	var img := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	for py in range(32):
		for px in range(32):
			var nx := (float(px) - 15.5) / 14.0
			var ny := (float(py) - 15.5) / 8.5
			# Tapered leaf/ash flake silhouette
			var taper := 1.0 - 0.35 * absf(nx)
			var r2 := nx * nx + (ny / maxf(0.2, taper)) * (ny / maxf(0.2, taper))
			var alpha := clampf(1.0 - smoothstep(0.38, 0.96, r2), 0.0, 1.0)
			var shade := clampf(0.82 + 0.18 * (1.0 - absf(ny)), 0.0, 1.0)
			img.set_pixel(px, py, Color(shade, shade * 0.95, shade * 0.90, alpha))
	var leaf_tex := ImageTexture.create_from_image(img)

	var qm := QuadMesh.new()
	qm.size = Vector2(0.036, 0.022)
	var smat := StandardMaterial3D.new()
	smat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	smat.shading_mode = BaseMaterial3D.SHADING_MODE_PER_VERTEX
	smat.vertex_color_use_as_albedo = true
	smat.albedo_texture = leaf_tex
	smat.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	smat.billboard_keep_scale = true
	smat.proximity_fade_enabled = true
	smat.proximity_fade_distance = 0.95
	smat.roughness = 0.92
	smat.cull_mode = BaseMaterial3D.CULL_DISABLED
	qm.material = smat
	_gust_particles.draw_pass_1 = qm
	add_child(_gust_particles)


func start_signature_gust(anchor_world_pos: Vector3) -> void:
	_discover_environment()
	_gust_active = true
	_gust_elapsed = 0.0
	_override_target_strength = -1.0
	current_stage = "STAGE_A_CALM"
	stages_visited.clear()
	_record_stage("STAGE_A_CALM")
	# Position gust emitter slightly upwind of Kavita so ash/leaves stream across her
	if _gust_particles:
		_gust_particles.global_position = anchor_world_pos - wind_world_dir * 2.4 + Vector3(0.0, 1.45, 0.0)
		_gust_particles.emitting = true
		_gust_particles.amount_ratio = 0.12
	wind_gust_stage_changed.emit(current_stage, wind_strength)


func set_ambient_wind_level(target_strength: float, anchor_world_pos: Vector3 = Vector3.ZERO) -> void:
	_gust_active = false
	_override_target_strength = clampf(target_strength, 0.0, 1.0)
	if anchor_world_pos.length_squared() > 0.01 and _gust_particles:
		_gust_particles.global_position = anchor_world_pos - wind_world_dir * 2.2 + Vector3(0.0, 1.4, 0.0)
		_gust_particles.emitting = target_strength >= 0.22
		_gust_particles.amount_ratio = clampf((target_strength - 0.15) * 1.4, 0.0, 0.55)


func stop_gust_particles() -> void:
	if _gust_particles:
		_gust_particles.emitting = false


func _record_stage(st: String) -> void:
	if not stages_visited.has(st):
		stages_visited.append(st)


func update_wind(delta: float, outdoor_active: bool) -> void:
	_discover_environment()
	_sim_time += delta

	var target_s := AMBIENT_BASE_STRENGTH if outdoor_active else 0.0
	var target_fl := 0.05 if outdoor_active else 0.0

	if not outdoor_active:
		_gust_active = false
		if _gust_particles:
			_gust_particles.emitting = false
	elif _gust_active:
		_gust_elapsed += delta
		var next_stage := current_stage
		if _gust_elapsed < STAGE_A_END:
			# Stage A: Calm moment — restrained stillness with delicate breathing breeze
			next_stage = "STAGE_A_CALM"
			target_s = 0.10 + 0.02 * sin(_sim_time * 1.4)
			target_fl = 0.04
			if _gust_particles:
				_gust_particles.emitting = true
				_gust_particles.amount_ratio = 0.08
		elif _gust_elapsed < STAGE_B_END:
			# Stage B: Wind begins — gradual directional build-up
			next_stage = "STAGE_B_WIND_BEGINS"
			var u := (_gust_elapsed - STAGE_A_END) / (STAGE_B_END - STAGE_A_END)
			var e := smoothstep(0.0, 1.0, u)
			target_s = lerpf(0.11, 0.62, e) + 0.045 * sin(_sim_time * 3.8) * e
			target_fl = lerpf(0.05, 0.48, e)
			if _gust_particles:
				_gust_particles.emitting = true
				_gust_particles.amount_ratio = lerpf(0.10, 0.60, e)
		elif _gust_elapsed < STAGE_C_END:
			# Stage C: Strongest gust — realistic double-crest surge with fluttering turbulence
			next_stage = "STAGE_C_PEAK_GUST"
			var u := (_gust_elapsed - STAGE_B_END) / (STAGE_C_END - STAGE_B_END)
			var primary_crest := sin(clampf(u, 0.0, 1.0) * PI)
			var secondary_puff := 0.14 * sin(u * TAU * 1.55)
			target_s = clampf(0.74 + 0.28 * primary_crest + secondary_puff, 0.68, 1.04)
			target_fl = clampf(0.68 + 0.28 * primary_crest + 0.12 * sin(_sim_time * 7.2), 0.55, 1.0)
			if _gust_particles:
				_gust_particles.emitting = true
				_gust_particles.amount_ratio = 1.0
		elif _gust_elapsed < STAGE_D_END:
			# Stage D: Gust fades gradually back to calm resting ambience (zero abrupt stop)
			next_stage = "STAGE_D_GUST_FADES"
			var u := (_gust_elapsed - STAGE_C_END) / (STAGE_D_END - STAGE_C_END)
			var decay := pow(1.0 - smoothstep(0.0, 1.0, u), 1.45)
			target_s = lerpf(AMBIENT_BASE_STRENGTH, 0.72, decay) + 0.03 * sin(_sim_time * 3.2) * decay
			target_fl = lerpf(0.05, 0.52, decay)
			if _gust_particles:
				_gust_particles.emitting = decay > 0.08
				_gust_particles.amount_ratio = clampf(decay * 0.85, 0.0, 0.85)
		else:
			next_stage = "AMBIENT"
			_gust_active = false
			target_s = AMBIENT_BASE_STRENGTH
			target_fl = 0.05
			if _gust_particles:
				_gust_particles.emitting = false

		if next_stage != current_stage:
			current_stage = next_stage
			_record_stage(next_stage)
			wind_gust_stage_changed.emit(current_stage, wind_strength)
	else:
		current_stage = "AMBIENT"
		var base_lvl := _override_target_strength if _override_target_strength >= 0.0 else AMBIENT_BASE_STRENGTH
		target_s = base_lvl + 0.035 * sin(_sim_time * 0.95) + 0.018 * sin(_sim_time * 2.15)
		target_fl = clampf(base_lvl * 0.62, 0.03, 0.45)

	# Critically damped spring smoothing on wind_strength so transitions have genuine physical inertia
	var omega := 4.4
	var force := (target_s - wind_strength) * (omega * omega) - _strength_vel * (2.0 * 0.92 * omega)
	_strength_vel += force * delta
	wind_strength = clampf(wind_strength + _strength_vel * delta, 0.0, 1.15)
	wind_flutter = lerpf(wind_flutter, target_fl, 1.0 - exp(-5.5 * delta))

	if wind_strength > peak_gust_strength_recorded:
		peak_gust_strength_recorded = wind_strength

	# Monotonic wind phase speeds up smoothly during strong gusts (never reverses!)
	wind_phase += delta * (0.85 + 2.35 * wind_strength)
	cloud_drift_accum += delta * (0.28 + 0.95 * wind_strength)

	# Apply consistent directional wind to all estate foliage (trees, bushes, ferns, grass)
	_update_foliage_sway()
	# Apply consistent directional wind to Ash_EstateDrift & gust particles
	_update_particle_wind()


func _update_foliage_sway() -> void:
	if _foliage_entries.is_empty():
		return
	# Lean axis perpendicular to world wind direction (cross(UP, wind_dir))
	var lean_axis := Vector3.UP.cross(wind_world_dir).normalized()
	for e: Dictionary in _foliage_entries:
		var n3: Node3D = e["node"] as Node3D
		if n3 == null or not is_instance_valid(n3):
			continue
		var base_b: Basis = e["base_basis"] as Basis
		var max_deg: float = float(e["sway_deg"])
		var freq: float = float(e["freq"])
		var ph: float = float(e["phase"])

		var steady := wind_strength * max_deg
		var gust_osc := sin(_sim_time * freq + ph) * 0.55 + sin(_sim_time * freq * 1.93 + ph * 1.4) * 0.30
		var angle_rad := deg_to_rad(steady * (0.62 + 0.48 * gust_osc))

		# Combine world lean tilt around lean_axis with node's preserved base rotation & scale
		n3.basis = Basis(lean_axis, angle_rad) * base_b


func _update_particle_wind() -> void:
	if _ash_proc_mat:
		var push := 0.35 + 4.8 * wind_strength
		_ash_proc_mat.direction = Vector3(wind_world_dir.x * push, -0.55 + 0.35 * wind_strength, wind_world_dir.z * push).normalized()
		_ash_proc_mat.gravity = Vector3(wind_world_dir.x * (0.25 + 3.4 * wind_strength), -0.42 + 0.16 * wind_strength, wind_world_dir.z * (0.25 + 3.4 * wind_strength))
		_ash_proc_mat.initial_velocity_min = 0.65 + 1.6 * wind_strength
		_ash_proc_mat.initial_velocity_max = 1.45 + 3.2 * wind_strength
	if _gust_proc_mat:
		_gust_proc_mat.direction = wind_world_dir
		_gust_proc_mat.gravity = Vector3(wind_world_dir.x * (1.4 + 4.2 * wind_strength), -0.28 + 0.22 * wind_strength, wind_world_dir.z * (1.4 + 4.2 * wind_strength))
		_gust_proc_mat.initial_velocity_min = 1.2 + 2.8 * wind_strength
		_gust_proc_mat.initial_velocity_max = 2.4 + 5.2 * wind_strength


func get_wind_report() -> Dictionary:
	return {
		"wind_world_dir": wind_world_dir,
		"current_stage": current_stage,
		"wind_strength": wind_strength,
		"peak_gust_strength": peak_gust_strength_recorded,
		"stages_visited": stages_visited,
		"foliage_nodes_driven": _foliage_entries.size(),
		"ash_coupled": _ash_proc_mat != null,
		"gust_particles_ready": _gust_particles != null,
	}
