extends Node3D
## ASHES AT 2:13 — Runtime PBR Texture Binder for Opening Cinematic Final Props
## Binds external BaseColor, Normal, Roughness, and Mask maps onto the three final prop GLBs
## without destructively modifying the source GLB files, and hides the internal collision proxy mesh.

const TEX_ROOT := "res://assets/cutscenes/opening_cinematic/textures/final_props/"

@export_enum("BENCH", "PHOTO_FRAME", "PLAY_PLATE") var prop_type: int = 0
@export var replaceable_photo_texture: Texture2D = null


func _ready() -> void:
	apply_pbr_materials()


func _load_tex(fname: String) -> Texture2D:
	var p := TEX_ROOT + fname
	if ResourceLoader.exists(p):
		return load(p) as Texture2D
	return null


func _make_pbr(albedo_file: String, normal_file: String, rough_file: String, base_col: Color, rough_val: float, met_val: float, normal_scale: float = 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = base_col
	var alb := _load_tex(albedo_file) if not albedo_file.is_empty() else null
	if alb:
		m.albedo_texture = alb
	var nrm := _load_tex(normal_file) if not normal_file.is_empty() else null
	if nrm:
		m.normal_enabled = true
		m.normal_texture = nrm
		m.normal_scale = normal_scale
	var rgh := _load_tex(rough_file) if not rough_file.is_empty() else null
	if rgh:
		m.roughness_texture = rgh
		m.roughness_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_GREEN
	m.roughness = rough_val
	m.metallic = met_val
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m


func apply_pbr_materials() -> void:
	var stack: Array[Node] = [self]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			var nm := mi.name
			if prop_type == 0: # BENCH
				if nm == "Bench_CharredWood_Mesh":
					var bm := _make_pbr(
						"T_Bench_CharredWood_Albedo.png",
						"T_Bench_CharredWood_Normal.png",
						"T_Bench_CharredWood_Roughness.png",
						Color(0.80, 0.76, 0.72, 1.0), 0.91, 0.03, 1.25
					)
					bm.metallic_specular = 0.22
					mi.material_override = bm
				elif nm == "Bench_WeatheredIron_Mesh":
					var im := _make_pbr(
						"T_Bench_WeatheredIron_Albedo.png",
						"T_Bench_WeatheredIron_Normal.png",
						"T_Bench_WeatheredIron_Roughness.png",
						Color(0.68, 0.66, 0.68, 1.0), 0.68, 0.76, 1.05
					)
					mi.material_override = im
			elif prop_type == 1: # PHOTO_FRAME
				if nm == "PhotoFrame_BrokenWood":
					var fm := _make_pbr(
						"T_PhotoFrame_WoodBronze_Albedo.png",
						"T_PhotoFrame_WoodBronze_Normal.png",
						"T_PhotoFrame_WoodBronze_Roughness.png",
						Color(0.76, 0.70, 0.66, 1.0), 0.82, 0.14, 1.12
					)
					fm.metallic_specular = 0.24
					mi.material_override = fm
				elif nm == "Photo_Image_Replaceable":
					# NEON-P0-05: Ultra-fine archival photographic paper (normal_scale <= 0.05 eliminates quilted polka-dot bump!)
					var pm := _make_pbr(
						"Photo_Image_Replaceable_Sepia.png",
						"T_PhotoPaper_Subtle_Normal.png",
						"T_PhotoPaper_Roughness.png",
						Color(0.90, 0.87, 0.82, 1.0), 0.62, 0.0, 0.04
					)
					pm.metallic_specular = 0.28
					if replaceable_photo_texture != null:
						pm.albedo_texture = replaceable_photo_texture
					mi.material_override = pm
				elif nm == "PhotoGlass_Remnant":
					# NEON-P0-05: Razor-sharp smoked-silver moonlit broken glass with crisp grazing clearcoat specular
					var gm := _make_pbr(
						"",
						"T_GlassFracture_Normal.png",
						"T_GlassRemnant_Roughness.png",
						Color(0.52, 0.60, 0.70, 0.38), 0.04, 0.14, 0.36
					)
					gm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
					gm.metallic_specular = 0.94
					gm.clearcoat_enabled = true
					gm.clearcoat = 0.96
					gm.clearcoat_roughness = 0.03
					mi.material_override = gm
			elif prop_type == 2: # PLAY_PLATE
				if nm == "PLAYPlate_CollisionProxy":
					# Hide collision proxy visually so beveled cast bronze plate & raised lettering render cleanly.
					mi.visible = false
				elif nm == "PLAYPlate_MainBody":
					# Matte weathered dark antique bronze (eliminates bright hammered polka-dot specular hotspots)
					var pb := _make_pbr(
						"T_PLAYPlate_AgedBronze_Albedo.png",
						"T_PLAYPlate_AgedBronze_Normal.png",
						"",
						Color(0.26, 0.21, 0.16, 1.0), 0.78, 0.46, 0.12
					)
					pb.metallic_specular = 0.36
					mi.material_override = pb
				elif nm == "PLAYPlate_Lettering":
					var lm := _make_pbr(
						"T_PLAYPlate_RaisedBrass_Albedo.png",
						"T_PLAYPlate_AgedBronze_Normal.png",
						"",
						Color(0.96, 0.88, 0.70, 1.0), 0.38, 0.54, 0.08
					)
					lm.emission_enabled = true
					lm.emission = Color(0.58, 0.46, 0.26, 1.0)
					lm.emission_energy_multiplier = 0.58
					mi.material_override = lm
				elif nm == "PLAYPlate_Fasteners":
					mi.material_override = _make_pbr(
						"T_PLAYPlate_AgedBronze_Albedo.png",
						"T_PLAYPlate_AgedBronze_Normal.png",
						"T_PLAYPlate_AgedBronze_Roughness.png",
						Color(0.45, 0.38, 0.32, 1.0), 0.60, 0.84, 0.9
					)
		for ch in cur.get_children():
			stack.append(ch)
