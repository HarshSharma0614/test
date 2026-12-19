extends SceneTree

const PROP_BENCH := "res://assets/cutscenes/opening_cinematic/models/final_props/Opening_Bench_Burned_Final.glb"
const PROP_PHOTO := "res://assets/cutscenes/opening_cinematic/models/final_props/Opening_PhotoFrame_Broken_Final.glb"
const PROP_PLAY := "res://assets/cutscenes/opening_cinematic/models/final_props/Opening_PLAY_PhysicalPlate_Final.glb"
const PROP_PROXY := "res://assets/cutscenes/opening_cinematic/models/final_props/PLAYPlate_CollisionProxy.glb"
const V04_MAIN := "res://assets/cutscenes/opening_cinematic/character/v04/KAVITA_AURA_MainCharacter_FaceRefined_V04.glb"
const V04_SUIT := "res://assets/cutscenes/opening_cinematic/character/v04/KAVITA_V04_SuitVariant.glb"


func _init() -> void:
	call_deferred("_run")


func _inspect_glb(label: String, path: String, dump_bones: bool = false, dump_blendshapes: bool = false) -> void:
	print("=== INSPECT: %s (%s) ===" % [label, path.get_file()])
	var ps := load(path) as PackedScene
	if ps == null:
		push_error("FAILED TO LOAD: " + path)
		return
	var inst := ps.instantiate() as Node3D
	root.add_child(inst)
	await process_frame

	var total_verts := 0
	var total_tris := 0
	var mesh_count := 0
	var skinned_count := 0
	var has_aabb := false
	var world_aabb := AABB()
	var face_meshes: Array[String] = []
	var suit_meshes: Array[String] = []
	var bs_names: Array[String] = []
	var anim_list: Array[String] = []

	var stack: Array[Node] = [inst]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			mesh_count += 1
			if mi.skin != null or not mi.skeleton.is_empty():
				skinned_count += 1
			if mi.name.begins_with("Face_"):
				face_meshes.append(mi.name)
				if bs_names.is_empty() and mi.mesh:
					for bi in range(mi.mesh.get_blend_shape_count()):
						bs_names.append(str(mi.mesh.get_blend_shape_name(bi)))
			if "IndianSuit" in mi.name or "Suit" in mi.name:
				suit_meshes.append(mi.name)
			if mi.mesh:
				var m_verts := 0
				var m_tris := 0
				for si in range(mi.mesh.get_surface_count()):
					var arr := mi.mesh.surface_get_arrays(si)
					var v_arr: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
					var idx_arr = arr[Mesh.ARRAY_INDEX]
					m_verts += v_arr.size()
					if idx_arr != null and idx_arr.size() > 0:
						m_tris += idx_arr.size() / 3
					else:
						m_tris += v_arr.size() / 3
				total_verts += m_verts
				total_tris += m_tris
				var lb := mi.mesh.get_aabb()
				var xf := mi.global_transform
				for cx in [lb.position.x, lb.end.x]:
					for cy in [lb.position.y, lb.end.y]:
						for cz in [lb.position.z, lb.end.z]:
							var wp := xf * Vector3(cx, cy, cz)
							if not has_aabb:
								world_aabb = AABB(wp, Vector3.ZERO)
								has_aabb = true
							else:
								world_aabb = world_aabb.expand(wp)
				if not dump_bones:
					var mat := mi.get_active_material(0)
					var mat_info := "NONE"
					if mat is StandardMaterial3D:
						var sm := mat as StandardMaterial3D
						mat_info = "StdMat(name=%s, albTex=%s, nrmTex=%s, roughTex=%s, rough=%.2f, met=%.2f)" % [
							sm.resource_name, str(sm.albedo_texture != null), str(sm.normal_texture != null),
							str(sm.roughness_texture != null), sm.roughness, sm.metallic
						]
					print("  MESH: %s | verts=%d tris=%d | pos=%s | mat=%s" % [mi.name, m_verts, m_tris, mi.global_position, mat_info])
		elif cur is Skeleton3D:
			var sk := cur as Skeleton3D
			print("  SKELETON: %s | bones=%d" % [sk.name, sk.get_bone_count()])
			if dump_bones:
				var key_bones := [
					"J_Bip_C_Hips", "J_Bip_C_Spine", "J_Bip_C_Chest", "J_Bip_C_UpperChest",
					"J_Bip_C_Neck", "J_Bip_C_Head",
					"J_Bip_L_Shoulder", "J_Bip_L_UpperArm", "J_Bip_L_LowerArm", "J_Bip_L_Hand",
					"J_Bip_R_Shoulder", "J_Bip_R_UpperArm", "J_Bip_R_LowerArm", "J_Bip_R_Hand",
					"J_Bip_L_UpperLeg", "J_Bip_L_LowerLeg", "J_Bip_L_Foot", "J_Bip_L_ToeBase",
					"J_Bip_R_UpperLeg", "J_Bip_R_LowerLeg", "J_Bip_R_Foot", "J_Bip_R_ToeBase",
					"J_Adj_L_FaceEye", "J_Adj_R_FaceEye",
				]
				for kb in key_bones:
					var bidx := sk.find_bone(kb)
					if bidx != -1:
						var rp := sk.get_bone_rest(bidx)
						var gp := sk.get_bone_global_rest(bidx)
						print("    BONE[%d] %s | parent=%d | global_origin=%s | rest_basis_y=%s" % [bidx, kb, sk.get_bone_parent(bidx), gp.origin, rp.basis.y])
					else:
						print("    BONE MISSING: %s" % kb)
		elif cur is AnimationPlayer:
			var ap := cur as AnimationPlayer
			for an in ap.get_animation_list():
				var a := ap.get_animation(an)
				anim_list.append("%s(len=%.2fs,tracks=%d)" % [an, a.length, a.get_track_count()])
		elif cur is Node3D and not dump_bones and cur != inst:
			print("  NODE/LOCATOR: %s | pos=%s" % [cur.name, (cur as Node3D).global_position])
		for ch in cur.get_children():
			stack.append(ch)

	print("  TOTALS: meshes=%d skinned=%d verts=%d tris=%d | AABB min=%s max=%s size=%s" % [
		mesh_count, skinned_count, total_verts, total_tris, world_aabb.position, world_aabb.end, world_aabb.size
	])
	if not anim_list.is_empty():
		print("  ANIMATIONS: %s" % ", ".join(anim_list))
	if not face_meshes.is_empty():
		print("  FACE_MESHES(%d): %s" % [face_meshes.size(), ", ".join(face_meshes)])
	if not suit_meshes.is_empty():
		print("  SUIT_MESHES(%d): %s" % [suit_meshes.size(), ", ".join(suit_meshes)])
	if dump_blendshapes and not bs_names.is_empty():
		print("  BLENDSHAPES(%d): %s" % [bs_names.size(), ", ".join(bs_names)])

	inst.queue_free()
	await process_frame


func _run() -> void:
	await _inspect_glb("FINAL_BENCH", PROP_BENCH)
	await _inspect_glb("FINAL_PHOTO_FRAME", PROP_PHOTO)
	await _inspect_glb("FINAL_PLAY_PLATE", PROP_PLAY)
	await _inspect_glb("PLAY_COLLISION_PROXY", PROP_PROXY)
	await _inspect_glb("KAVITA_V04_MAIN", V04_MAIN, true, true)
	await _inspect_glb("KAVITA_V04_SUIT_VARIANT", V04_SUIT, false, false)
	quit(0)
