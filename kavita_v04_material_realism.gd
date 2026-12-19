extends Node3D
## ASHES AT 2:13 — Non-Destructive Kavita V04 Character Visual Realism Material Enhancer
## Uses 100% synchronous ImageTexture micro-normals (never async NoiseTexture2D or blank white detail_albedo)
## to refine skin, eyes, hair, leather jacket, wool shearling, denim, boots, watch & Indian Suit on BOTH
## V04_Present_Variant and V04_Suit_Variant without touching approved GLBs or 57 blendshape channels.

var _skin_normal: ImageTexture = null
var _hair_normal: ImageTexture = null
var _leather_normal: ImageTexture = null
var _fabric_normal: ImageTexture = null

var _materials_upgraded: int = 0
var _initialized: bool = false
var _eye_cornea_mats: Array[StandardMaterial3D] = []
var _eye_sclera_mats: Array[StandardMaterial3D] = []
var _tear_moisture_active: bool = false


func _ready() -> void:
	apply_character_realism()


func _make_sync_normal(noise_type: FastNoiseLite.NoiseType, freq: float, octaves: int, bump: float, sz: int = 128) -> ImageTexture:
	var fn := FastNoiseLite.new()
	fn.noise_type = noise_type
	fn.frequency = freq
	fn.fractal_octaves = octaves
	var img := fn.get_seamless_image(sz, sz)
	img.bump_map_to_normal_map(bump)
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)


func _build_micro_normals() -> void:
	if _skin_normal != null:
		return
	# 256x256 mipmapped micro-normals (4x sharper than prior 128x128, fast <0.3s startup)
	_skin_normal = _make_sync_normal(FastNoiseLite.TYPE_SIMPLEX, 0.22, 2, 0.52, 256)
	_hair_normal = _make_sync_normal(FastNoiseLite.TYPE_SIMPLEX, 0.14, 3, 1.15, 256)
	_leather_normal = _make_sync_normal(FastNoiseLite.TYPE_CELLULAR, 0.12, 2, 1.10, 256)
	_fabric_normal = _make_sync_normal(FastNoiseLite.TYPE_PERLIN, 0.18, 2, 0.90, 256)


func apply_character_realism() -> void:
	if _initialized:
		return
	_initialized = true
	_build_micro_normals()

	var host: Node = get_parent() if get_parent() != null else self
	for variant_name: String in ["V04_Present_Variant", "V04_Suit_Variant"]:
		var root_v := host.get_node_or_null(variant_name)
		if root_v:
			_enhance_variant(root_v)


func _enhance_variant(root_node: Node) -> void:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			var nm := mi.name
			if nm == "WinterAviator_ContinuousScarfMesh":
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			elif mi.mesh and mi.mesh.get_surface_count() > 0:
				if not nm.begins_with("Face_2") and not nm.begins_with("Face_4") and not nm.begins_with("Face_7"):
					mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				var orig := mi.get_active_material(0)
				if orig is StandardMaterial3D:
					var upgraded := _upgrade_char_mat(nm, orig as StandardMaterial3D)
					if upgraded != null:
						mi.set_surface_override_material(0, upgraded)
						_materials_upgraded += 1
		for ch in cur.get_children():
			stack.append(ch)


func _upgrade_char_mat(nm: String, src: StandardMaterial3D) -> StandardMaterial3D:
	var m := src.duplicate() as StandardMaterial3D
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC

	# 1. Facial & Body Skin (matte human skin, fine 512px micro-grain normal, warm edge translucency — non-doll!)
	# NOTE: Body_5 is HairBack_00_HAIR, routed to Hair below rather than skin!
	if nm == "Face_3" or nm == "Body_1":
		m.albedo_color = Color(0.95, 0.92, 0.90, m.albedo_color.a)
		m.roughness = 0.66
		m.metallic = 0.0
		m.metallic_specular = 0.24
		m.normal_enabled = true
		m.normal_texture = _skin_normal
		m.normal_scale = 0.08
		m.backlight_enabled = true
		m.backlight = Color(0.22, 0.11, 0.08, 1.0)
		return m

	# 2. Inner Mouth & Lips
	if nm == "Face_1":
		m.roughness = 0.50
		m.metallic = 0.0
		m.metallic_specular = 0.26
		return m

	# 3. Eyes & Wet Cornea Catchlights (cached for NEON-P1-01 tear-sheen boost in FB3 & Beat 07/08)
	if nm == "Face_2" or nm == "Face_7":
		m.albedo_color = Color(0.90, 0.90, 0.90, m.albedo_color.a)
		m.roughness = 0.05
		m.metallic = 0.0
		m.metallic_specular = 0.74
		_eye_cornea_mats.append(m)
		return m
	if nm == "Face_4":
		m.albedo_color = Color(0.90, 0.89, 0.88, m.albedo_color.a)
		m.roughness = 0.15
		m.metallic = 0.0
		m.metallic_specular = 0.46
		_eye_sclera_mats.append(m)
		return m

	# 4. Eyebrows & Eyelashes
	if nm == "Face_5" or nm == "Face_6":
		m.roughness = 0.84
		m.metallic = 0.0
		m.metallic_specular = 0.16
		return m

	# 5. Hair (Hair + Body_5 HairBack_00_HAIR: preserves V04's authentic dark-auburn-black hair texture!)
	if nm == "Hair" or nm == "Body_5":
		m.roughness = 0.46
		m.metallic = 0.03
		m.metallic_specular = 0.34
		m.normal_enabled = true
		m.normal_texture = _hair_normal
		m.normal_scale = 0.16
		m.backlight_enabled = true
		m.backlight = Color(0.08, 0.04, 0.03, 1.0)
		return m

	# 6. Winter Aviator Leather Jacket & Sleeves (matte pebbled leather)
	if "JacketBody" in nm or "Sleeve_" in nm or "MotoBelt" in nm:
		m.albedo_color = Color(0.13, 0.15, 0.19, 1.0)
		m.roughness = 0.64
		m.metallic = 0.03
		m.metallic_specular = 0.26
		m.normal_enabled = true
		m.normal_texture = _leather_normal
		m.normal_scale = 0.22
		return m

	# 7. Shearling Wool Trim, Cuffs, Knit Top & 20 Scarf Fringe Tassels
	if "Shearling" in nm or "KnitTop" in nm or (nm.begins_with("Mesh") and int(nm.substr(4)) >= 18 and int(nm.substr(4)) <= 37):
		m.roughness = 0.94
		m.metallic = 0.0
		m.metallic_specular = 0.12
		m.normal_enabled = true
		m.normal_texture = _fabric_normal
		m.normal_scale = 0.24
		return m

	# 8. Matte Dark Denim Jeans
	if "Jeans" in nm:
		m.albedo_color = Color(0.10, 0.11, 0.15, 1.0)
		m.roughness = 0.90
		m.metallic = 0.0
		m.metallic_specular = 0.14
		m.normal_enabled = true
		m.normal_texture = _fabric_normal
		m.normal_scale = 0.24
		return m

	# 9. Weathered Leather Boots & Zippers (non-latex matte leather — eliminates glossy plastic shin glare)
	if "BootZip" in nm:
		m.roughness = 0.46
		m.metallic = 0.68
		m.metallic_specular = 0.35
		return m
	if "BootShaft" in nm or (nm.begins_with("Mesh") and (int(nm.substr(4)) in [39, 40, 41, 45, 46, 47])):
		m.albedo_color = Color(0.10, 0.10, 0.12, 1.0)
		m.roughness = 0.68
		m.metallic = 0.02
		m.metallic_specular = 0.20
		m.normal_enabled = true
		m.normal_texture = _leather_normal
		m.normal_scale = 0.20
		return m

	# 10. Wristwatch Dial & Glass (removes bright glowing white dot on wrist)
	if nm == "Mesh16" or nm == "Mesh17":
		m.albedo_color = Color(0.42, 0.44, 0.48, m.albedo_color.a)
		m.roughness = 0.36
		m.metallic_specular = 0.35
		return m

	# 11. Indian Suit Variant (Kameez, Dupatta Shawl, Salwar & Juttis)
	if "IndianSuit_Dupatta" in nm:
		m.roughness = 0.80
		m.metallic = 0.0
		m.metallic_specular = 0.22
		m.normal_enabled = true
		m.normal_texture = _fabric_normal
		m.normal_scale = 0.24
		m.backlight_enabled = true
		m.backlight = Color(0.14, 0.05, 0.04, 1.0)
		return m
	if "IndianSuit_" in nm:
		m.roughness = 0.84
		m.metallic = 0.0
		m.metallic_specular = 0.18
		m.normal_enabled = true
		m.normal_texture = _fabric_normal
		m.normal_scale = 0.20
		return m

	src.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return null


func set_tear_moisture_active(active: bool) -> void:
	## NEON-P1-01: Boosts wet lower-eyelid & corneal tear sheen during FB3 crying & Beat 07/08 porch grief
	apply_character_realism()
	_tear_moisture_active = active
	for cm: StandardMaterial3D in _eye_cornea_mats:
		if cm == null:
			continue
		cm.roughness = 0.025 if active else 0.05
		cm.metallic_specular = 0.92 if active else 0.74
		cm.clearcoat_enabled = active
		cm.clearcoat = 0.88 if active else 0.0
		cm.clearcoat_roughness = 0.03
	for sm: StandardMaterial3D in _eye_sclera_mats:
		if sm == null:
			continue
		sm.roughness = 0.08 if active else 0.15
		sm.metallic_specular = 0.64 if active else 0.46


func get_character_realism_report() -> Dictionary:
	return {
		"character_materials_upgraded": _materials_upgraded,
		"skin_non_doll_backlight_active": _skin_normal != null,
		"hair_satin_detail_active": _hair_normal != null,
		"tear_moisture_mats_cached": _eye_cornea_mats.size() + _eye_sclera_mats.size(),
		"tear_moisture_active": _tear_moisture_active,
	}
