extends Node3D
## ASHES AT 2:13 — Non-Destructive Environment Visual Realism Material Overrider
## Generates 100% SYNCHRONOUS seamless ImageTexture normal & subtle weathering maps at startup
## (preventing async NoiseTexture2D black-frame artifacts on Frame 0), enhancing mansion walls,
## stone pillars, cobbles, wet asphalt, terrain, charred wood/bark, foliage, broken glass & doors
## WITHOUT overwriting any approved GLB or opening_flashback source resource.

const TERRAIN_REALISM_SHADER := preload("res://assets/cutscenes/opening_cinematic/resources/estate_terrain_realism.gdshader")

@export var exterior_root_path: NodePath = ^"../Environment_Exterior"
@export var burned_tree_path: NodePath = ^"../Beat04_BurnedTree_Landmark"
@export var burned_bench_path: NodePath = ^"../Beat05_BurnedBench_Final"
@export var broken_photo_path: NodePath = ^"../Beat06_BrokenPhotoFrame_Final"

var _stone_normal_tex: ImageTexture = null
var _asphalt_normal_tex: ImageTexture = null
var _wood_normal_tex: ImageTexture = null
var _pond_water_mat: StandardMaterial3D = null
var _water_shimmer_t: float = 0.0

var _overrides_applied: int = 0
var _shadow_casters_verified: int = 0
var _terrain_upgraded: bool = false
var _asphalt_fixed: bool = false
var _grass_tufts_upgraded: int = 0
var _initialized: bool = false


func _ready() -> void:
	apply_realism_pass()


func _process(delta: float) -> void:
	# NEON-P3-02: Subtle dormant octagonal fountain water micro-normal moonlight shimmer (< 0.05 ms GPU)
	if _pond_water_mat != null:
		_water_shimmer_t += delta
		_pond_water_mat.uv1_offset = Vector3(_water_shimmer_t * 0.006, _water_shimmer_t * 0.004, 0.0)


func _make_sync_normal(noise_type: FastNoiseLite.NoiseType, freq: float, fractal: FastNoiseLite.FractalType, octaves: int, bump: float, sz: int = 256) -> ImageTexture:
	var fn := FastNoiseLite.new()
	fn.noise_type = noise_type
	fn.frequency = freq
	fn.fractal_type = fractal
	fn.fractal_octaves = octaves
	var img := fn.get_seamless_image(sz, sz)
	img.bump_map_to_normal_map(bump)
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)


func _build_procedural_detail_maps() -> void:
	if _stone_normal_tex != null:
		return
	# Clean 256x256 mipmapped seamless micro-normals (fast startup, gentler bump prevents blocky close-up relief)
	_stone_normal_tex = _make_sync_normal(FastNoiseLite.TYPE_CELLULAR, 0.045, FastNoiseLite.FRACTAL_FBM, 3, 2.2, 256)
	_asphalt_normal_tex = _make_sync_normal(FastNoiseLite.TYPE_SIMPLEX, 0.16, FastNoiseLite.FRACTAL_FBM, 3, 1.8, 256)
	_wood_normal_tex = _make_sync_normal(FastNoiseLite.TYPE_PERLIN, 0.075, FastNoiseLite.FRACTAL_RIDGED, 4, 2.6, 256)


func apply_realism_pass() -> void:
	if _initialized:
		return
	_initialized = true
	_build_procedural_detail_maps()

	var ext := get_node_or_null(exterior_root_path) as Node3D
	if ext:
		_upgrade_terrain(ext)
		_upgrade_smoke_materials(ext)
		_process_subtree(ext)

	for extra_path in [burned_tree_path, burned_bench_path, broken_photo_path]:
		var nd := get_node_or_null(extra_path) as Node3D
		if nd:
			_process_subtree(nd)


func _upgrade_terrain(ext: Node3D) -> void:
	var terrain := ext.get_node_or_null("Estate_Terrain/TerrainGround") as MeshInstance3D
	if terrain == null:
		return
	var orig := terrain.get_active_material(0)
	if orig is ShaderMaterial:
		var om := orig as ShaderMaterial
		var sm := ShaderMaterial.new()
		sm.shader = TERRAIN_REALISM_SHADER
		sm.set_shader_parameter("grass_tex", om.get_shader_parameter("grass_tex"))
		sm.set_shader_parameter("soil_tex", om.get_shader_parameter("soil_tex"))
		sm.set_shader_parameter("cobble_tex", om.get_shader_parameter("cobble_tex"))
		sm.set_shader_parameter("detail_uv_scale", 0.16)
		sm.set_shader_parameter("macro_uv_scale", 0.024)
		sm.set_shader_parameter("roughness_base", 0.90)
		terrain.set_surface_override_material(0, sm)
		_terrain_upgraded = true
		_overrides_applied += 1


func _upgrade_smoke_materials(ext: Node3D) -> void:
	var fire_root := ext.get_node_or_null("Burned_Debris_And_Fire") as Node3D
	if fire_root == null:
		return
	for nm: String in ["Smoke_CentralPlume", "Smoke_ConservatoryPlume"]:
		var gp := fire_root.get_node_or_null(nm) as GPUParticles3D
		if gp and gp.draw_pass_1 is QuadMesh:
			var qm := (gp.draw_pass_1 as QuadMesh).duplicate() as QuadMesh
			if qm.material is StandardMaterial3D:
				var sm := (qm.material as StandardMaterial3D).duplicate() as StandardMaterial3D
				sm.albedo_color = Color(0.30, 0.34, 0.42, 0.38)
				qm.material = sm
				gp.draw_pass_1 = qm
				_overrides_applied += 1


func _process_subtree(root_node: Node) -> void:
	var cloned_cache: Dictionary = {}
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			var nm := mi.name
			if mi.visible and not ("FireGlass" in nm or "InteriorVoid" in nm or "Collision" in nm or "GlassShard" in nm):
				if mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					_shadow_casters_verified += 1
			if mi.mesh:
				var sc := mi.mesh.get_surface_count()
				for si in range(sc):
					var m := mi.get_active_material(si)
					if m is StandardMaterial3D:
						var sm := m as StandardMaterial3D
						var cat := _classify_node(nm, sm.resource_name)
						var key := "%d|%s" % [sm.get_instance_id(), cat]
						var upgraded: StandardMaterial3D = null
						if cloned_cache.has(key):
							upgraded = cloned_cache[key] as StandardMaterial3D
						else:
							upgraded = _build_upgraded_material(nm, sm)
							if upgraded != null:
								cloned_cache[key] = upgraded
						if upgraded != null:
							mi.set_surface_override_material(si, upgraded)
							_overrides_applied += 1
							if cat == "GROUND_GRASS_TUFTS":
								_grass_tufts_upgraded += 1
		for ch in cur.get_children():
			stack.append(ch)


func _classify_node(node_name: String, mat_name: String) -> String:
	if node_name == "MainCountryRoad":
		return "ASPHALT"
	if node_name == "EstateDriveway" or node_name == "CircularTurnaroundApron":
		return "COBBLE_DRIVEWAY"
	if node_name == "Forecourt_Geometric_Sandstone_Paving":
		return "FORECOURT_STONE"
	if "BoundaryWall" in node_name or "GatePillar" in node_name or "DrivewayCurb" in node_name or node_name.begins_with("Step"):
		return "STONE_WALL_STEPS"
	if "Octagonal" in node_name or "Fountain" in node_name:
		return "FOUNTAIN_STONE"
	if node_name == "StillPondWater":
		return "POND_WATER"
	if "FrontDoor_Leaf" in node_name or mat_name == "Mat_Exterior_Mahogany":
		return "INNER_DOOR_TIMBER"
	if "Broken_AntiqueGlass" in mat_name or "GlassShard" in node_name or "GlassSmall" in node_name or "GlassMedium" in node_name or "GlassLarge" in node_name:
		return "BROKEN_GLASS"
	if "Burned_ShatteredGlass" in mat_name or ("G09_East_Added" in node_name and "Frame" in node_name):
		return "BOARDED_OR_SHATTERED_WIN"
	if "ScorchedPlaster" in mat_name or "WeatheredPlaster" in mat_name or "UpperPlaster" in mat_name or "FoundationPlinth" in mat_name or "SandstoneTrim" in mat_name or "ChimneyStone" in mat_name:
		return "MANSION_PLASTER_STONE"
	if "CharredWood" in mat_name or "CharredCarvedWood" in mat_name or "CharredTimber" in mat_name or "TreeBark" in mat_name or "Tree_PartiallyBurned" in node_name or "Tree_Dead_CharredSnag" in node_name:
		return "CHARRED_WOOD_BARK"
	if "WildGrass" in mat_name or "WallFerns" in mat_name or "FallenLeaves" in mat_name or node_name.begins_with("Grass_") or node_name.begins_with("Ferns_") or node_name.begins_with("DeadBrush_"):
		return "GROUND_GRASS_TUFTS"
	if "Foliage" in mat_name or node_name.begins_with("Bush_"):
		return "VEGETATION_FOLIAGE"
	if "WroughtIron" in mat_name or "RustedIron" in mat_name or "AgedBrass" in mat_name or "TarnishedBrass" in mat_name:
		return "AGED_METAL"
	if "RoofTile" in mat_name or "Terracotta" in mat_name:
		return "ROOF_TILE"
	if mat_name.begins_with("material_") and ("G07_Arch" in node_name):
		return "ARCH_INTERIOR_TRIM"
	return "DEFAULT"


func _build_upgraded_material(node_name: String, src: StandardMaterial3D) -> StandardMaterial3D:
	var cat := _classify_node(node_name, src.resource_name)
	if cat == "DEFAULT":
		# Enable 16x anisotropic filtering & alpha-to-coverage directly on the in-memory shared runtime
		# material (never writes to disk/GLB) so Godot preserves full mesh/shadow batching!
		src.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
		if src.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR:
			src.alpha_antialiasing_mode = BaseMaterial3D.ALPHA_ANTIALIASING_ALPHA_TO_COVERAGE
			src.alpha_antialiasing_edge = 0.28
		return null

	var m := src.duplicate() as StandardMaterial3D
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	if m.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR:
		m.alpha_antialiasing_mode = BaseMaterial3D.ALPHA_ANTIALIASING_ALPHA_TO_COVERAGE
		m.alpha_antialiasing_edge = 0.28
	match cat:
		"ASPHALT":
			# Dark matte-damp weathered country asphalt (completely eliminates bright white mirror reflection!)
			m.albedo_color = Color(0.14, 0.15, 0.18, 1.0)
			m.roughness = 0.80
			m.metallic = 0.0
			m.metallic_specular = 0.22
			m.normal_enabled = true
			m.normal_texture = _asphalt_normal_tex
			m.normal_scale = 0.52
			m.uv1_triplanar = true
			m.uv1_world_triplanar = true
			_asphalt_fixed = true
			return m

		"COBBLE_DRIVEWAY":
			m.albedo_color = Color(0.56, 0.54, 0.52, 1.0)
			m.roughness = 0.80
			m.metallic_specular = 0.26
			m.normal_enabled = true
			m.normal_texture = _stone_normal_tex
			m.normal_scale = 0.46
			return m

		"FORECOURT_STONE":
			m.albedo_color = Color(0.64, 0.58, 0.51, 1.0)
			m.roughness = 0.84
			m.metallic_specular = 0.22
			m.normal_enabled = true
			m.normal_texture = _stone_normal_tex
			m.normal_scale = 0.42
			return m

		"STONE_WALL_STEPS":
			m.albedo_color = Color(0.52, 0.48, 0.44, 1.0)
			m.roughness = 0.88
			m.metallic_specular = 0.20
			m.normal_enabled = true
			m.normal_texture = _stone_normal_tex
			m.normal_scale = 0.56
			return m

		"FOUNTAIN_STONE":
			m.albedo_color = Color(0.62, 0.58, 0.54, 1.0)
			m.roughness = 0.85
			m.metallic_specular = 0.24
			m.normal_enabled = true
			m.normal_texture = _stone_normal_tex
			m.normal_scale = 0.68
			return m

		"POND_WATER":
			m.albedo_color = Color(0.08, 0.13, 0.20, 0.88)
			m.roughness = 0.14
			m.metallic = 0.18
			m.metallic_specular = 0.65
			m.clearcoat = 0.55
			m.normal_enabled = true
			m.normal_texture = _asphalt_normal_tex
			m.normal_scale = 0.08
			m.uv1_scale = Vector3(2.8, 2.8, 2.8)
			_pond_water_mat = m
			return m

		"INNER_DOOR_TIMBER":
			# Rich matte-weathered scorched mahogany carved door (visible carved detail under porch moonlight)
			m.albedo_color = Color(0.68, 0.58, 0.48, 1.0)
			m.roughness = 0.64
			m.metallic = 0.03
			m.metallic_specular = 0.30
			m.normal_scale = maxf(m.normal_scale, 1.15)
			return m

		"BROKEN_GLASS":
			# Moody dark moonlit broken glass shards (replaces overly bright baby-blue opaque tint)
			m.albedo_color = Color(0.32, 0.40, 0.52, 0.60)
			m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
			m.roughness = 0.08
			m.metallic = 0.12
			m.metallic_specular = 0.90
			m.clearcoat_enabled = true
			m.clearcoat = 0.85
			m.clearcoat_roughness = 0.06
			return m

		"BOARDED_OR_SHATTERED_WIN":
			# Weathered charred dark wood/smoky glass (replaces bright flat grey rectangles on west wing)
			m.albedo_color = Color(0.18, 0.16, 0.16, 1.0)
			m.roughness = 0.86
			m.metallic = 0.04
			m.metallic_specular = 0.22
			m.normal_enabled = true
			m.normal_texture = _wood_normal_tex
			m.normal_scale = 0.80
			return m

		"MANSION_PLASTER_STONE":
			# Preserves approved warm-ochre/charred plaster identity while keeping normal_scale controlled
			# so 512x512 GLB normal maps stay crisp without amplifying texel blocks on close-up porch walls
			m.albedo_color = Color(m.albedo_color.r * 0.96, m.albedo_color.g * 0.94, m.albedo_color.b * 0.92, m.albedo_color.a)
			m.roughness = clampf(maxf(m.roughness, 0.88), 0.86, 0.96)
			m.metallic = minf(m.metallic, 0.02)
			m.metallic_specular = 0.18
			m.normal_scale = clampf(m.normal_scale * 0.72, 0.45, 0.74)
			return m

		"CHARRED_WOOD_BARK":
			# Authentic fissured charcoal-ash bark & charred timber (never flat featureless black!)
			var c := m.albedo_color
			m.albedo_color = Color(maxf(c.r * 0.98, 0.30), maxf(c.g * 0.96, 0.28), maxf(c.b * 0.94, 0.27), c.a)
			m.roughness = clampf(m.roughness, 0.86, 0.94)
			m.metallic = 0.04
			m.metallic_specular = 0.24
			if not m.normal_enabled:
				m.normal_enabled = true
				m.normal_texture = _wood_normal_tex
				m.normal_scale = 0.82
			else:
				m.normal_scale = clampf(m.normal_scale, 0.72, 0.96)
			return m

		"GROUND_GRASS_TUFTS":
			# NEON-P1-04 + MSAA Alpha-to-Coverage: Neutral-cool multiplier + smooth AA grass edges
			var gc := m.albedo_color
			m.albedo_color = Color(0.84, 0.90, 0.80, gc.a)
			m.roughness = 0.88
			m.metallic = 0.0
			m.metallic_specular = 0.16
			m.backlight_enabled = true
			m.backlight = Color(0.18, 0.24, 0.19, 1.0)
			m.emission_enabled = true
			m.emission = Color(0.06, 0.085, 0.065, 1.0)
			m.emission_energy_multiplier = 0.48
			if m.transparency == BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR:
				m.alpha_scissor_threshold = clampf(m.alpha_scissor_threshold, 0.28, 0.42)
				m.alpha_antialiasing_mode = BaseMaterial3D.ALPHA_ANTIALIASING_ALPHA_TO_COVERAGE
				m.alpha_antialiasing_edge = 0.28
			return m

		"VEGETATION_FOLIAGE":
			# Desaturated nocturnal moonlit estate foliage with subtle translucency (no neon daytime green)
			m.albedo_color = Color(m.albedo_color.r * 0.70, m.albedo_color.g * 0.74, m.albedo_color.b * 0.68, m.albedo_color.a)
			m.roughness = clampf(maxf(m.roughness, 0.88), 0.86, 0.96)
			m.metallic = 0.0
			m.metallic_specular = 0.14
			m.backlight_enabled = true
			m.backlight = Color(0.10, 0.14, 0.18, 1.0)
			return m

		"AGED_METAL":
			m.roughness = clampf(maxf(m.roughness, 0.48), 0.46, 0.76)
			m.metallic = clampf(m.metallic, 0.55, 0.84)
			m.metallic_specular = 0.45
			return m

		"ROOF_TILE":
			m.albedo_color = Color(m.albedo_color.r * 0.90, m.albedo_color.g * 0.86, m.albedo_color.b * 0.84, m.albedo_color.a)
			m.roughness = clampf(maxf(m.roughness, 0.86), 0.84, 0.94)
			m.metallic = 0.0
			m.metallic_specular = 0.20
			if not m.normal_enabled:
				m.normal_enabled = true
				m.normal_texture = _stone_normal_tex
				m.normal_scale = 0.55
			return m

		"ARCH_INTERIOR_TRIM":
			if m.roughness < 0.35 and m.metallic < 0.5:
				m.roughness = clampf(m.roughness + 0.32, 0.45, 0.85)
				m.metallic_specular = 0.25
				return m
			src.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
			return null

	return null


func get_realism_report() -> Dictionary:
	return {
		"material_overrides_applied": _overrides_applied,
		"shadow_casters_verified": _shadow_casters_verified,
		"terrain_realism_shader_active": _terrain_upgraded,
		"wet_asphalt_mirror_fixed": _asphalt_fixed,
		"grass_tufts_upgraded": _grass_tufts_upgraded,
		"fountain_water_shimmer_active": _pond_water_mat != null,
	}
