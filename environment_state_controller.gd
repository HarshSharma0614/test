extends Node3D
## ASHES AT 2:13 — Cinematic Nighttime Lighting, 4-Split Shadow, Fire-Bounce & ACES Color-Grading Controller
## Separates the present-day burned aftermath (deep cool-blue cloudy night with architectural contrast)
## from active-fire flashbacks (living flickering fire bounce on walls/ground/trees + warm/cool contrast)
## and suit memory, with smooth non-abrupt runtime interpolation and zero modification to Opening_Flashback.tscn.

const BLUE_CLOUDY_SKY_SHADER := preload("res://assets/cutscenes/opening_cinematic/resources/blue_cloudy_horror_sky.gdshader")

enum EnvState {
	PRESENT_DAY_BURNED_AFTERMATH,
	FLASHBACK_1_ACTIVE_HOUSE_FIRE,
	FLASHBACK_2_ACTIVE_BENCH_FIRE,
	FLASHBACK_3_KAVITA_SUIT_MEMORY,
}

signal state_changed(new_state: int, state_name: String)

@export var exterior_root_path: NodePath = ^"../Environment_Exterior"
@export var bench_blockout_path: NodePath = ^"../Beat05_BurnedBench_Final"
@export var suit_memory_stage_path: NodePath = ^"../Beat07_SuitMemory_StageBackdrop"
@export var outer_gate_left_open_deg: float = 56.0
@export var outer_gate_right_open_deg: float = 42.0

var current_state: EnvState = EnvState.PRESENT_DAY_BURNED_AFTERMATH

var _house_fire_emitters: Array[GPUParticles3D] = []
var _house_smoke_emitters: Array[GPUParticles3D] = []
var _embers_emitter: GPUParticles3D = null
var _ash_emitter: GPUParticles3D = null
var _house_fire_lights: Array[OmniLight3D] = []
var _house_fire_glass_meshes: Array[MeshInstance3D] = []
var _bench_fire_emitters: Array[GPUParticles3D] = []
var _bench_fire_lights: Array[OmniLight3D] = []
var _world_env: WorldEnvironment = null
var _env_runtime: Environment = null
var _sky_shader_mat: ShaderMaterial = null
var _moon_light: DirectionalLight3D = null
var _suit_stage: Node3D = null
var _exterior_root: Node3D = null
var _cached_light_base_energies: Dictionary = {}

# Dynamic flickering fire-bounce lights for FB1 (forecourt/trees/walls) & FB2 (bench cobblestones/foliage)
var _fb1_bounce_lights: Array[Dictionary] = [] # {light, base_energy, phase, speed}
var _fb2_bounce_lights: Array[Dictionary] = []
# NEON-P0-04 & NEON-P1-01: Zero-OmniLight-cost interior window fire-glow cards (FB1) & Fire-Night memory embers/smoke (FB3)
var _fb1_interior_window_glows: Array[Dictionary] = [] # {mesh, mat, phase, speed}
var _fb3_memory_embers: GPUParticles3D = null
var _fb3_memory_smoke: GPUParticles3D = null
var _fb3_rim_light: OmniLight3D = null
var _fb3_horizon_light: OmniLight3D = null
var _flicker_time: float = 0.0
var _initialized: bool = false

# Smoothly interpolated atmosphere & color-grading targets (zero abrupt exposure/color jumps)
var _menu_darkness: float = 0.0
var _menu_override_active: bool = false
var _cur_fire_glow: float = 0.0
var _tgt_fire_glow: float = 0.0
var _cur_suit_blend: float = 0.0
var _tgt_suit_blend: float = 0.0

var _tgt_moon_color: Color = Color(0.70, 0.82, 0.99, 1.0)
var _tgt_moon_energy: float = 0.96
var _tgt_ambient_color: Color = Color(0.19, 0.29, 0.46, 1.0)
var _tgt_ambient_energy: float = 0.36
var _tgt_fog_color: Color = Color(0.10, 0.17, 0.29, 1.0)
var _tgt_fog_density: float = 0.0031
var _tgt_fog_sky_affect: float = 0.14
var _tgt_exposure: float = 0.98
var _tgt_brightness: float = 0.98
var _tgt_contrast: float = 1.12
var _tgt_saturation: float = 0.84

var _cloud_drift_offset: float = 0.0
var _wind_dir_xz: Vector2 = Vector2(0.91, -0.41)
var _shadows_upgraded: bool = false


func _ready() -> void:
	_discover_nodes()
	apply_state(EnvState.PRESENT_DAY_BURNED_AFTERMATH, true)


func _discover_nodes() -> void:
	if _initialized:
		return
	_initialized = true
	_house_fire_emitters.clear()
	_house_smoke_emitters.clear()
	_house_fire_lights.clear()
	_house_fire_glass_meshes.clear()
	_bench_fire_emitters.clear()
	_bench_fire_lights.clear()
	_cached_light_base_energies.clear()

	_exterior_root = get_node_or_null(exterior_root_path) as Node3D
	if _exterior_root:
		if _exterior_root.get("auto_play") != null:
			_exterior_root.set("auto_play", false)
		var ext_cam := _exterior_root.get_node_or_null("CinematicCamera") as Camera3D
		if ext_cam:
			ext_cam.current = false

		_world_env = _exterior_root.get_node_or_null("WorldEnvironment") as WorldEnvironment
		_moon_light = _exterior_root.get_node_or_null("MoonLight") as DirectionalLight3D

		# Upgrade MoonLight to smooth, crisp 4K 4-split blended nocturnal shadows (fixes detachment, jaggedness & popping)
		if _moon_light:
			_moon_light.shadow_enabled = true
			_moon_light.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
			_moon_light.directional_shadow_max_distance = 120.0
			_moon_light.directional_shadow_split_1 = 0.06
			_moon_light.directional_shadow_split_2 = 0.18
			_moon_light.directional_shadow_split_3 = 0.48
			_moon_light.directional_shadow_blend_splits = true
			_moon_light.directional_shadow_fade_start = 0.85
			_moon_light.shadow_bias = 0.012
			_moon_light.shadow_normal_bias = 0.72
			_moon_light.shadow_blur = 1.25
			_moon_light.shadow_opacity = 0.76
			_shadows_upgraded = true

		# Non-destructively upgrade runtime Environment: blue cloudy sky + ACES Filmic + balanced nighttime grading
		if _world_env and _world_env.environment:
			_env_runtime = _world_env.environment.duplicate(true) as Environment
			_sky_shader_mat = ShaderMaterial.new()
			_sky_shader_mat.shader = BLUE_CLOUDY_SKY_SHADER
			var new_sky := Sky.new()
			new_sky.sky_material = _sky_shader_mat
			new_sky.radiance_size = Sky.RADIANCE_SIZE_128
			_env_runtime.background_mode = Environment.BG_SKY
			_env_runtime.sky = new_sky
			_env_runtime.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
			_env_runtime.ambient_light_sky_contribution = 0.56
			_env_runtime.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
			_env_runtime.tonemap_mode = Environment.TONE_MAPPER_ACES
			_env_runtime.tonemap_exposure = 1.18
			_env_runtime.tonemap_white = 4.5
			_env_runtime.adjustment_enabled = true
			_env_runtime.adjustment_brightness = 1.03
			_env_runtime.adjustment_contrast = 1.07
			_env_runtime.adjustment_saturation = 0.86
			_env_runtime.glow_enabled = true
			_env_runtime.glow_intensity = 0.16
			_env_runtime.glow_bloom = 0.05
			_env_runtime.glow_hdr_threshold = 1.15
			_world_env.environment = _env_runtime

		# Ensure the outer boundary gate starts clearly open (Beat 02 continuity rule).
		var gate := _exterior_root.get_node_or_null("Estate_Boundary_And_Gate")
		if gate:
			gate.set("left_open_degrees", outer_gate_left_open_deg)
			gate.set("right_open_degrees", outer_gate_right_open_deg)

		var fire_root := _exterior_root.get_node_or_null("Burned_Debris_And_Fire")
		if fire_root:
			for ch in fire_root.get_children():
				if ch is GPUParticles3D:
					var nm := ch.name
					if nm.begins_with("Fire_"):
						_house_fire_emitters.append(ch as GPUParticles3D)
					elif nm.begins_with("Smoke_"):
						_house_smoke_emitters.append(ch as GPUParticles3D)
					elif nm == "Embers_EstateWide":
						_embers_emitter = ch as GPUParticles3D
					elif nm == "Ash_EstateDrift":
						_ash_emitter = ch as GPUParticles3D
				elif ch is OmniLight3D and ch.name.begins_with("FireLight_"):
					var ol := ch as OmniLight3D
					_house_fire_lights.append(ol)
					var be: Variant = ol.get("base_energy")
					_cached_light_base_energies[ol.get_instance_id()] = float(be) if be != null else ol.light_energy

		var mansion := _exterior_root.get_node_or_null("Burned_Mansion_Exterior")
		if mansion:
			var added_wins := mansion.get_node_or_null("Added_G09_EastWall_Windows")
			if added_wins:
				for ch in added_wins.get_children():
					if ch is MeshInstance3D and "FireGlass" in ch.name:
						_house_fire_glass_meshes.append(ch as MeshInstance3D)

	var bench_root := get_node_or_null(bench_blockout_path) as Node3D
	if bench_root:
		var vfx := bench_root.get_node_or_null("BenchFire_VFX")
		if vfx:
			for ch in vfx.get_children():
				if ch is GPUParticles3D:
					_bench_fire_emitters.append(ch as GPUParticles3D)
				elif ch is OmniLight3D:
					_bench_fire_lights.append(ch as OmniLight3D)

	_suit_stage = get_node_or_null(suit_memory_stage_path) as Node3D
	_upgrade_fb1_particle_camera_safety()
	_create_fb1_interior_window_glows()
	_create_fb3_memory_atmosphere()
	_create_flashback_bounce_lights()


func _create_flashback_bounce_lights() -> void:
	## Lightweight warm flickering fire-bounce lights (Forward Mobile friendly) that cast realistic
	## orange firelight onto surrounding cobblestones, walls, and trees during Flashbacks 1 & 2.
	_fb1_bounce_lights.clear()
	_fb2_bounce_lights.clear()

	var fb1_specs := [
		{"name": "FB1_Bounce_ForecourtCenter", "pos": Vector3(-1.5, 4.4, 17.5), "col": Color(1.0, 0.52, 0.20), "energy": 3.4, "range": 34.0, "phase": 0.2, "speed": 6.8},
		{"name": "FB1_Bounce_WestWingGround", "pos": Vector3(-14.5, 4.2, 22.0), "col": Color(1.0, 0.48, 0.16), "energy": 2.9, "range": 28.0, "phase": 1.9, "speed": 7.9},
		{"name": "FB1_Bounce_EastConservatory", "pos": Vector3(13.5, 4.6, 22.5), "col": Color(1.0, 0.50, 0.18), "energy": 2.8, "range": 28.0, "phase": 3.7, "speed": 6.1},
	]
	for sp: Dictionary in fb1_specs:
		var ol := OmniLight3D.new()
		ol.name = str(sp["name"])
		ol.position = sp["pos"] as Vector3
		ol.light_color = sp["col"] as Color
		ol.light_energy = 0.0
		ol.omni_range = float(sp["range"])
		ol.omni_attenuation = 1.45
		ol.shadow_enabled = false
		ol.visible = false
		add_child(ol)
		_fb1_bounce_lights.append({"light": ol, "base": float(sp["energy"]), "phase": float(sp["phase"]), "speed": float(sp["speed"])})

	var fb2_specs := [
		{"name": "FB2_Bounce_BenchCobbleGlow", "pos": Vector3(-10.2, 1.45, 34.1), "col": Color(1.0, 0.50, 0.17), "energy": 3.2, "range": 14.5, "phase": 0.6, "speed": 8.4},
		{"name": "FB2_Bounce_BenchTreesWall", "pos": Vector3(-12.4, 2.55, 31.8), "col": Color(1.0, 0.44, 0.14), "energy": 2.1, "range": 16.0, "phase": 2.8, "speed": 6.5},
	]
	for sp: Dictionary in fb2_specs:
		var ol := OmniLight3D.new()
		ol.name = str(sp["name"])
		ol.position = sp["pos"] as Vector3
		ol.light_color = sp["col"] as Color
		ol.light_energy = 0.0
		ol.omni_range = float(sp["range"])
		ol.omni_attenuation = 1.55
		ol.shadow_enabled = false
		ol.visible = false
		add_child(ol)
		_fb2_bounce_lights.append({"light": ol, "base": float(sp["energy"]), "phase": float(sp["phase"]), "speed": float(sp["speed"])})


func get_runtime_environment() -> Environment:
	_discover_nodes()
	return _env_runtime


func get_sky_shader_material() -> ShaderMaterial:
	_discover_nodes()
	return _sky_shader_mat


func get_moon_light() -> DirectionalLight3D:
	_discover_nodes()
	return _moon_light


func get_ash_emitter() -> GPUParticles3D:
	_discover_nodes()
	return _ash_emitter


func set_menu_atmosphere_override(active: bool, darkness: float) -> void:
	_menu_override_active = active
	_menu_darkness = clampf(darkness, 0.0, 1.0)
	if _sky_shader_mat:
		_sky_shader_mat.set_shader_parameter("menu_darkness", _menu_darkness)


func set_wind_cloud_motion(drift_offset: float, wind_dir_xz: Vector2) -> void:
	_cloud_drift_offset = drift_offset
	if wind_dir_xz.length_squared() > 0.0001:
		_wind_dir_xz = wind_dir_xz.normalized()
	if _sky_shader_mat:
		_sky_shader_mat.set_shader_parameter("wind_drift_offset", _cloud_drift_offset)
		_sky_shader_mat.set_shader_parameter("wind_dir_xz", _wind_dir_xz)


static func state_to_string(state: EnvState) -> String:
	match state:
		EnvState.PRESENT_DAY_BURNED_AFTERMATH:
			return "STATE_A_PRESENT_DAY_BURNED_AFTERMATH"
		EnvState.FLASHBACK_1_ACTIVE_HOUSE_FIRE:
			return "STATE_B_FLASHBACK_1_ACTIVE_HOUSE_FIRE"
		EnvState.FLASHBACK_2_ACTIVE_BENCH_FIRE:
			return "STATE_C_FLASHBACK_2_ACTIVE_BENCH_FIRE"
		EnvState.FLASHBACK_3_KAVITA_SUIT_MEMORY:
			return "STATE_D_FLASHBACK_3_KAVITA_SUIT_MEMORY"
	return "UNKNOWN"


func apply_state(state: EnvState, immediate: bool = false) -> void:
	_discover_nodes()
	current_state = state

	var house_fire_on := (state == EnvState.FLASHBACK_1_ACTIVE_HOUSE_FIRE)
	var bench_fire_on := (state == EnvState.FLASHBACK_2_ACTIVE_BENCH_FIRE)
	var suit_mem_on := (state == EnvState.FLASHBACK_3_KAVITA_SUIT_MEMORY)
	var present_on := (state == EnvState.PRESENT_DAY_BURNED_AFTERMATH)

	# 1. House active fire flames (strictly FB1 only)
	for gp in _house_fire_emitters:
		gp.emitting = house_fire_on
		gp.visible = house_fire_on

	# 2. House smoke plumes: heavy plumes in FB1; restrained cool ash wisps in Present Day
	for gp in _house_smoke_emitters:
		if house_fire_on:
			gp.visible = true
			gp.emitting = true
			gp.amount_ratio = 1.0
		elif present_on and (gp.name == "Smoke_CentralPlume" or gp.name == "Smoke_ConservatoryPlume"):
			gp.visible = true
			gp.emitting = true
			gp.amount_ratio = 0.18
		else:
			gp.emitting = false
			gp.visible = false

	# 3. Embers & Ash (strictly no glowing orange embers floating in cool blue present-day sky)
	if _embers_emitter:
		if house_fire_on:
			_embers_emitter.visible = true
			_embers_emitter.emitting = true
			_embers_emitter.amount_ratio = 1.0
		elif bench_fire_on:
			_embers_emitter.visible = true
			_embers_emitter.emitting = true
			_embers_emitter.amount_ratio = 0.45
		else:
			_embers_emitter.emitting = false
			_embers_emitter.visible = false

	if _ash_emitter:
		if suit_mem_on:
			_ash_emitter.emitting = false
			_ash_emitter.visible = false
		else:
			_ash_emitter.visible = true
			_ash_emitter.emitting = true
			_ash_emitter.amount_ratio = 1.0 if house_fire_on else 0.48

	# 4. House fire OmniLights + dynamic FB1 bounce lights
	for ol in _house_fire_lights:
		ol.visible = house_fire_on
		ol.set_process(house_fire_on)
		if house_fire_on:
			var orig_e: float = float(_cached_light_base_energies.get(ol.get_instance_id(), 3.2))
			ol.light_energy = orig_e * 1.12
		else:
			ol.light_energy = 0.0

	for b: Dictionary in _fb1_bounce_lights:
		var ol := b["light"] as OmniLight3D
		ol.visible = house_fire_on
		if not house_fire_on:
			ol.light_energy = 0.0

	# 5. Glowing fire-window meshes + NEON-P0-04 interior room fire-glow planes (strictly active house fire only!)
	for mi in _house_fire_glass_meshes:
		mi.visible = house_fire_on
	for wg: Dictionary in _fb1_interior_window_glows:
		var wmi := wg["mesh"] as MeshInstance3D
		if wmi:
			wmi.visible = house_fire_on

	# 6. Bench fire VFX + dynamic FB2 bounce lights (strictly FB2 only)
	for gp in _bench_fire_emitters:
		gp.emitting = bench_fire_on
		gp.visible = bench_fire_on
	for ol in _bench_fire_lights:
		ol.visible = bench_fire_on
		ol.set_process(bench_fire_on)
	for b: Dictionary in _fb2_bounce_lights:
		var ol := b["light"] as OmniLight3D
		ol.visible = bench_fire_on
		if not bench_fire_on:
			ol.light_energy = 0.0

	# 7. Suit memory stage + NEON-P1-01 fire-night smoke/embers (strictly Flashback 3 only)
	if _suit_stage:
		_suit_stage.visible = suit_mem_on
	if _fb3_memory_embers:
		_fb3_memory_embers.visible = suit_mem_on
		_fb3_memory_embers.emitting = suit_mem_on
	if _fb3_memory_smoke:
		_fb3_memory_smoke.visible = suit_mem_on
		_fb3_memory_smoke.emitting = suit_mem_on

	# 8. Target lighting, atmospheric separation & ACES Filmic color grading per state (deep yet readable shadows!)
	if present_on:
		_tgt_fire_glow = 0.0
		_tgt_suit_blend = 0.0
		_tgt_moon_color = Color(0.72, 0.84, 1.0, 1.0)
		_tgt_moon_energy = 1.16
		_tgt_ambient_color = Color(0.24, 0.35, 0.54, 1.0)
		_tgt_ambient_energy = 0.54
		_tgt_fog_color = Color(0.11, 0.18, 0.31, 1.0)
		_tgt_fog_density = 0.0029
		_tgt_fog_sky_affect = 0.14
		_tgt_exposure = 1.18
		_tgt_brightness = 1.03
		_tgt_contrast = 1.07
		_tgt_saturation = 0.86
	elif house_fire_on:
		_tgt_fire_glow = 1.0
		_tgt_suit_blend = 0.0
		_tgt_moon_color = Color(0.80, 0.70, 0.72, 1.0)
		_tgt_moon_energy = 0.66
		_tgt_ambient_color = Color(0.38, 0.25, 0.18, 1.0)
		_tgt_ambient_energy = 0.48
		_tgt_fog_color = Color(0.20, 0.11, 0.07, 1.0)
		_tgt_fog_density = 0.0044
		_tgt_fog_sky_affect = 0.34
		_tgt_exposure = 1.16
		_tgt_brightness = 1.02
		_tgt_contrast = 1.09
		_tgt_saturation = 0.94
	elif bench_fire_on:
		_tgt_fire_glow = 0.76
		_tgt_suit_blend = 0.0
		_tgt_moon_color = Color(0.76, 0.78, 0.90, 1.0)
		_tgt_moon_energy = 0.72
		_tgt_ambient_color = Color(0.34, 0.25, 0.20, 1.0)
		_tgt_ambient_energy = 0.48
		_tgt_fog_color = Color(0.17, 0.11, 0.08, 1.0)
		_tgt_fog_density = 0.0040
		_tgt_fog_sky_affect = 0.30
		_tgt_exposure = 1.16
		_tgt_brightness = 1.02
		_tgt_contrast = 1.08
		_tgt_saturation = 0.92
	else:
		_tgt_fire_glow = 0.0
		_tgt_suit_blend = 1.0
		_tgt_moon_color = Color(0.54, 0.64, 0.82, 1.0)
		_tgt_moon_energy = 0.30
		_tgt_ambient_color = Color(0.18, 0.21, 0.30, 1.0)
		_tgt_ambient_energy = 0.36
		_tgt_fog_color = Color(0.032, 0.036, 0.050, 1.0)
		_tgt_fog_density = 0.0012
		_tgt_fog_sky_affect = 0.85
		_tgt_exposure = 1.12
		_tgt_brightness = 1.01
		_tgt_contrast = 1.05
		_tgt_saturation = 0.90

	if immediate:
		_cur_fire_glow = _tgt_fire_glow
		_cur_suit_blend = _tgt_suit_blend
		_apply_env_values(1.0)

	state_changed.emit(int(state), state_to_string(state))


func _process(delta: float) -> void:
	if not _initialized:
		return
	var dt := clampf(delta, 0.0001, 0.05)
	_flicker_time += dt

	var k := 1.0 - exp(-5.4 * dt)
	_cur_fire_glow = lerpf(_cur_fire_glow, _tgt_fire_glow, k)
	_cur_suit_blend = lerpf(_cur_suit_blend, _tgt_suit_blend, k)
	if _sky_shader_mat:
		_sky_shader_mat.set_shader_parameter("fire_glow_blend", _cur_fire_glow)
		_sky_shader_mat.set_shader_parameter("suit_memory_blend", _cur_suit_blend)
		_sky_shader_mat.set_shader_parameter("menu_darkness", _menu_darkness)
	if not _menu_override_active:
		_apply_env_values(k)

	# Drive realistic organic multi-frequency flickering on active flashback fire-bounce lights & interior window glows
	if current_state == EnvState.FLASHBACK_1_ACTIVE_HOUSE_FIRE:
		for b: Dictionary in _fb1_bounce_lights:
			var ol := b["light"] as OmniLight3D
			var base_e: float = float(b["base"])
			var ph: float = float(b["phase"])
			var spd: float = float(b["speed"])
			var fl := 0.82 + 0.18 * sin(_flicker_time * spd + ph) + 0.12 * sin(_flicker_time * spd * 2.17 + ph * 1.6)
			ol.light_energy = base_e * fl
		for wg: Dictionary in _fb1_interior_window_glows:
			var wmat := wg["mat"] as StandardMaterial3D
			var wph: float = float(wg["phase"])
			var wspd: float = float(wg["speed"])
			var wfl := clampf(0.84 + 0.20 * sin(_flicker_time * wspd + wph) + 0.14 * cos(_flicker_time * wspd * 2.1 - wph), 0.58, 1.24)
			if wmat:
				wmat.albedo_color = Color(1.0, 0.52 * wfl + 0.18, 0.14 * wfl, 0.92 * clampf(wfl, 0.72, 1.0))
	elif current_state == EnvState.FLASHBACK_2_ACTIVE_BENCH_FIRE:
		for b: Dictionary in _fb2_bounce_lights:
			var ol := b["light"] as OmniLight3D
			var base_e: float = float(b["base"])
			var ph: float = float(b["phase"])
			var spd: float = float(b["speed"])
			var fl := 0.80 + 0.20 * sin(_flicker_time * spd + ph) + 0.14 * cos(_flicker_time * spd * 1.93 - ph)
			ol.light_energy = base_e * fl
	elif current_state == EnvState.FLASHBACK_3_KAVITA_SUIT_MEMORY:
		var r_fl := 3.20 + 0.36 * sin(_flicker_time * 5.6 + 0.4) + 0.20 * sin(_flicker_time * 11.3 + 1.7)
		if _fb3_rim_light:
			_fb3_rim_light.light_energy = r_fl
		if _fb3_horizon_light:
			_fb3_horizon_light.light_energy = 0.58 + 0.16 * sin(_flicker_time * 4.3 + 1.1)


func _apply_env_values(blend_k: float) -> void:
	if _moon_light:
		_moon_light.light_color = _moon_light.light_color.lerp(_tgt_moon_color, blend_k)
		_moon_light.light_energy = lerpf(_moon_light.light_energy, _tgt_moon_energy, blend_k)
	if _env_runtime:
		_env_runtime.ambient_light_color = _env_runtime.ambient_light_color.lerp(_tgt_ambient_color, blend_k)
		_env_runtime.ambient_light_energy = lerpf(_env_runtime.ambient_light_energy, _tgt_ambient_energy, blend_k)
		_env_runtime.fog_light_color = _env_runtime.fog_light_color.lerp(_tgt_fog_color, blend_k)
		_env_runtime.fog_density = lerpf(_env_runtime.fog_density, _tgt_fog_density, blend_k)
		_env_runtime.fog_sky_affect = lerpf(_env_runtime.fog_sky_affect, _tgt_fog_sky_affect, blend_k)
		_env_runtime.tonemap_exposure = lerpf(_env_runtime.tonemap_exposure, _tgt_exposure, blend_k)
		_env_runtime.adjustment_brightness = lerpf(_env_runtime.adjustment_brightness, _tgt_brightness, blend_k)
		_env_runtime.adjustment_contrast = lerpf(_env_runtime.adjustment_contrast, _tgt_contrast, blend_k)
		_env_runtime.adjustment_saturation = lerpf(_env_runtime.adjustment_saturation, _tgt_saturation, blend_k)


func get_active_house_fire_count() -> int:
	var n := 0
	for gp in _house_fire_emitters:
		if gp.visible and gp.emitting:
			n += 1
	return n


func get_active_bench_fire_count() -> int:
	var n := 0
	for gp in _bench_fire_emitters:
		if gp.visible and gp.emitting:
			n += 1
	return n


func is_suit_stage_visible() -> bool:
	return _suit_stage != null and _suit_stage.visible


func _upgrade_fb1_particle_camera_safety() -> void:
	## NEON-P0-04: Prevents oversized orange ember/fire billboards from clipping near the FB1 crane lens (DEF-04)
	## without modifying Burned_Debris_And_Fire.tscn on disk.
	if _embers_emitter:
		if _embers_emitter.process_material is ParticleProcessMaterial:
			var pm := (_embers_emitter.process_material as ParticleProcessMaterial).duplicate() as ParticleProcessMaterial
			pm.emission_box_extents = Vector3(24.0, 7.5, 14.5)
			_embers_emitter.process_material = pm
		if _embers_emitter.draw_pass_1 is QuadMesh:
			var qm := (_embers_emitter.draw_pass_1 as QuadMesh).duplicate() as QuadMesh
			qm.size = Vector2(0.075, 0.075)
			if qm.material is StandardMaterial3D:
				var sm := (qm.material as StandardMaterial3D).duplicate() as StandardMaterial3D
				sm.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
				sm.billboard_keep_scale = true
				sm.proximity_fade_enabled = true
				sm.proximity_fade_distance = 3.6
				qm.material = sm
			_embers_emitter.draw_pass_1 = qm
	for gp: GPUParticles3D in _house_fire_emitters:
		if gp and gp.draw_pass_1 is QuadMesh:
			var fqm := (gp.draw_pass_1 as QuadMesh).duplicate() as QuadMesh
			if fqm.material is StandardMaterial3D:
				var fsm := (fqm.material as StandardMaterial3D).duplicate() as StandardMaterial3D
				fsm.billboard_keep_scale = true
				fsm.proximity_fade_enabled = true
				fsm.proximity_fade_distance = 2.8
				fqm.material = fsm
				gp.draw_pass_1 = fqm


func _create_fb1_interior_window_glows() -> void:
	## NEON-P0-04: Adds 5 flickering unshaded interior room fire-glow planes behind shattered haveli windows
	## (0 extra OmniLight3D slots — preserves strict <= 8 OmniLight per-mesh Forward Mobile ceiling!).
	_fb1_interior_window_glows.clear()
	var img := Image.create(64, 64, false, Image.FORMAT_RGBA8)
	for py in range(64):
		for px in range(64):
			var u := (float(px) - 31.5) / 31.5
			var v := float(py) / 63.0 # 0 top -> 1 bottom
			var edge_x := clampf(1.0 - smoothstep(0.55, 1.0, absf(u)), 0.0, 1.0)
			var edge_y := clampf(smoothstep(0.02, 0.24, v) * (1.0 - smoothstep(0.84, 1.0, v)), 0.0, 1.0)
			var flame_core := pow(clampf(v * 1.12, 0.0, 1.0), 0.78) * (0.76 + 0.24 * cos(u * 2.6))
			var alpha := clampf(edge_x * edge_y * (0.55 + 0.45 * flame_core), 0.0, 1.0)
			var r := 1.0
			var g := clampf(0.24 + 0.56 * flame_core, 0.16, 0.86)
			var b := clampf(0.04 + 0.22 * pow(flame_core, 2.0), 0.02, 0.32)
			img.set_pixel(px, py, Color(r, g, b, alpha))
	var glow_tex := ImageTexture.create_from_image(img)

	var win_specs := [
		{"name": "FB1_WinGlow_G01_SouthE", "pos": Vector3(4.10, 3.22, 6.13), "rot_y": 0.0, "size": Vector2(1.42, 1.98), "phase": 0.3, "speed": 7.4},
		{"name": "FB1_WinGlow_G01_SouthW", "pos": Vector3(-4.10, 3.16, 6.13), "rot_y": 0.0, "size": Vector2(1.38, 1.88), "phase": 1.7, "speed": 8.1},
		{"name": "FB1_WinGlow_CourtyardEast", "pos": Vector3(6.76, 3.14, 12.50), "rot_y": -90.0, "size": Vector2(1.26, 1.74), "phase": 2.9, "speed": 6.8},
		{"name": "FB1_WinGlow_StairTowerSouth", "pos": Vector3(-14.72, 3.74, 10.53), "rot_y": 0.0, "size": Vector2(1.16, 1.82), "phase": 4.1, "speed": 7.7},
		{"name": "FB1_WinGlow_AtriumClerestory", "pos": Vector3(-0.30, 7.12, 3.86), "rot_y": 0.0, "size": Vector2(2.25, 1.85), "phase": 5.2, "speed": 6.5},
	]
	for sp: Dictionary in win_specs:
		var mat := StandardMaterial3D.new()
		mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mat.cull_mode = BaseMaterial3D.CULL_DISABLED
		mat.albedo_texture = glow_tex
		mat.albedo_color = Color(1.0, 0.62, 0.18, 0.92)

		var qm := QuadMesh.new()
		qm.size = sp["size"] as Vector2
		qm.material = mat

		var mi := MeshInstance3D.new()
		mi.name = str(sp["name"])
		mi.mesh = qm
		mi.position = sp["pos"] as Vector3
		mi.rotation_degrees = Vector3(0.0, float(sp["rot_y"]), 0.0)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.visible = false
		add_child(mi)
		_fb1_interior_window_glows.append({"mesh": mi, "mat": mat, "phase": float(sp["phase"]), "speed": float(sp["speed"])})


func _create_fb3_memory_atmosphere() -> void:
	## NEON-P1-01: Transforms Beat07_SuitMemory_StageBackdrop from a bare black void into an atmospheric
	## fire-night memory space using out-of-focus drifting smoke wisps & rising warm embers (0 invented rooms!).
	if _suit_stage == null:
		return
	_fb3_rim_light = _suit_stage.get_node_or_null("MemoryRimLight_WarmFireEcho") as OmniLight3D
	_fb3_horizon_light = _suit_stage.get_node_or_null("MemoryHorizon_FireGlow") as OmniLight3D

	# Soft radial particle texture (shared by embers and smoke puffs with billboard_keep_scale = true)
	var e_img := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	for py in range(32):
		for px in range(32):
			var nx := (float(px) - 15.5) / 15.5
			var ny := (float(py) - 15.5) / 15.5
			var r := sqrt(nx * nx + ny * ny)
			var a := pow(clampf(1.0 - smoothstep(0.05, 0.96, r), 0.0, 1.0), 1.8)
			e_img.set_pixel(px, py, Color(1.0, 1.0, 1.0, a))
	var soft_dot_tex := ImageTexture.create_from_image(e_img)

	# 1. Softly defocused rising warm embers (22 particles, z = -1.8..-3.1 in stage local space -> world z = -91.8..-93.1)
	_fb3_memory_embers = GPUParticles3D.new()
	_fb3_memory_embers.name = "MemoryFireNight_DefocusedEmbers"
	_fb3_memory_embers.position = Vector3(0.0, 1.15, -2.35)
	_fb3_memory_embers.amount = 24
	_fb3_memory_embers.lifetime = 3.4
	_fb3_memory_embers.preprocess = 1.6
	_fb3_memory_embers.emitting = false
	_fb3_memory_embers.visible = false
	_fb3_memory_embers.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	var e_pm := ParticleProcessMaterial.new()
	e_pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	e_pm.emission_box_extents = Vector3(1.85, 1.15, 0.75)
	e_pm.direction = Vector3(0.28, 1.0, 0.05).normalized()
	e_pm.spread = 24.0
	e_pm.initial_velocity_min = 0.28
	e_pm.initial_velocity_max = 0.68
	e_pm.gravity = Vector3(0.12, 0.18, 0.0)
	e_pm.scale_min = 0.75
	e_pm.scale_max = 1.55
	e_pm.turbulence_enabled = true
	e_pm.turbulence_noise_strength = 0.35
	var e_grad := Gradient.new()
	e_grad.offsets = PackedFloat32Array([0.0, 0.22, 0.76, 1.0])
	e_grad.colors = PackedColorArray([
		Color(1.0, 0.52, 0.14, 0.0),
		Color(1.0, 0.58, 0.18, 0.78),
		Color(0.95, 0.34, 0.08, 0.52),
		Color(0.60, 0.16, 0.04, 0.0),
	])
	var e_gtex := GradientTexture1D.new()
	e_gtex.gradient = e_grad
	e_pm.color_ramp = e_gtex
	_fb3_memory_embers.process_material = e_pm

	var e_qm := QuadMesh.new()
	e_qm.size = Vector2(0.034, 0.034)
	var e_mat := StandardMaterial3D.new()
	e_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	e_mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	e_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	e_mat.vertex_color_use_as_albedo = true
	e_mat.albedo_texture = soft_dot_tex
	e_mat.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	e_mat.billboard_keep_scale = true
	e_qm.material = e_mat
	_fb3_memory_embers.draw_pass_1 = e_qm
	_suit_stage.add_child(_fb3_memory_embers)

	# 2. Slow warm-rimmed drifting background smoke haze (10 large soft puffs at z = -2.7)
	_fb3_memory_smoke = GPUParticles3D.new()
	_fb3_memory_smoke.name = "MemoryFireNight_SmokeHaze"
	_fb3_memory_smoke.position = Vector3(0.0, 1.25, -2.75)
	_fb3_memory_smoke.amount = 10
	_fb3_memory_smoke.lifetime = 4.6
	_fb3_memory_smoke.preprocess = 2.2
	_fb3_memory_smoke.emitting = false
	_fb3_memory_smoke.visible = false
	_fb3_memory_smoke.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	var s_pm := ParticleProcessMaterial.new()
	s_pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	s_pm.emission_box_extents = Vector3(2.2, 1.1, 0.45)
	s_pm.direction = Vector3(0.35, 0.85, 0.0).normalized()
	s_pm.spread = 22.0
	s_pm.initial_velocity_min = 0.10
	s_pm.initial_velocity_max = 0.24
	s_pm.gravity = Vector3(0.06, 0.05, 0.0)
	s_pm.scale_min = 0.85
	s_pm.scale_max = 1.45
	var s_grad := Gradient.new()
	s_grad.offsets = PackedFloat32Array([0.0, 0.30, 0.75, 1.0])
	s_grad.colors = PackedColorArray([
		Color(0.22, 0.12, 0.09, 0.0),
		Color(0.26, 0.14, 0.10, 0.085),
		Color(0.18, 0.11, 0.11, 0.065),
		Color(0.10, 0.08, 0.10, 0.0),
	])
	var s_gtex := GradientTexture1D.new()
	s_gtex.gradient = s_grad
	s_pm.color_ramp = s_gtex
	_fb3_memory_smoke.process_material = s_pm

	var s_qm := QuadMesh.new()
	s_qm.size = Vector2(2.60, 2.20)
	var s_mat := StandardMaterial3D.new()
	s_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	s_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	s_mat.vertex_color_use_as_albedo = true
	s_mat.albedo_texture = soft_dot_tex
	s_mat.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	s_mat.billboard_keep_scale = true
	s_qm.material = s_mat
	_fb3_memory_smoke.draw_pass_1 = s_qm
	_suit_stage.add_child(_fb3_memory_smoke)


func get_sky_validation() -> Dictionary:
	return {
		"blue_cloudy_shader_active": _sky_shader_mat != null and _sky_shader_mat.shader == BLUE_CLOUDY_SKY_SHADER,
		"shadows_4split_blended": _shadows_upgraded,
		"aces_color_grading_active": _env_runtime != null and _env_runtime.tonemap_mode == Environment.TONE_MAPPER_ACES and _env_runtime.adjustment_enabled,
		"fb1_bounce_lights": _fb1_bounce_lights.size(),
		"fb1_interior_window_glows": _fb1_interior_window_glows.size(),
		"fb2_bounce_lights": _fb2_bounce_lights.size(),
		"fb3_memory_atmosphere_ready": _fb3_memory_embers != null and _fb3_memory_smoke != null,
		"menu_darkness": _menu_darkness,
		"fire_glow_blend": _cur_fire_glow,
		"suit_memory_blend": _cur_suit_blend,
	}
