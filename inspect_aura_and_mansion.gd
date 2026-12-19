extends SceneTree

const AURA_GLB := "res://assets/cutscenes/opening_cinematic/character/temporary/AURA_Character_With_Outfit_And_Anime_Hair.glb"
const MANSION_SCENE := "res://assets/cutscenes/opening_flashback/scenes/Burned_Mansion_Exterior.tscn"


func _init() -> void:
	call_deferred("_run")


func _compute_world_aabb(node: Node3D) -> AABB:
	var has_box := false
	var total := AABB()
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			if mi.mesh and mi.visible:
				var local_aabb := mi.mesh.get_aabb()
				var xf := mi.global_transform
				var corners := [
					xf * Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.position.z),
					xf * Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.position.z),
					xf * Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.position.z),
					xf * Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.end.z),
					xf * Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.position.z),
					xf * Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.end.z),
					xf * Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.end.z),
					xf * Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.end.z),
				]
				for c in corners:
					if not has_box:
						total = AABB(c, Vector3.ZERO)
						has_box = true
					else:
						total = total.expand(c)
		for ch in cur.get_children():
			stack.append(ch)
	return total


func _run() -> void:
	print("=== AURA BASIC IMPORT & RIG CHECK (NO FACIAL BLENDSHAPE TESTS) ===")
	var aura_ps := load(AURA_GLB) as PackedScene
	if aura_ps == null:
		push_error("Failed to load AURA GLB: " + AURA_GLB)
		quit(1)
		return
	var aura := aura_ps.instantiate() as Node3D
	root.add_child(aura)
	await process_frame

	var skel_count := 0
	var bone_count := 0
	var skinned_meshes := 0
	var mesh_names: Array[String] = []
	var anim_names: Array[String] = []
	var stack: Array[Node] = [aura]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Skeleton3D:
			var sk := cur as Skeleton3D
			skel_count += 1
			bone_count += sk.get_bone_count()
			print("SKELETON: %s | bones=%d" % [sk.name, sk.get_bone_count()])
			for bi in range(min(sk.get_bone_count(), 25)):
				print("  bone[%d]=%s" % [bi, sk.get_bone_name(bi)])
		elif cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			mesh_names.append(mi.name)
			if mi.skin != null or not mi.skeleton.is_empty():
				skinned_meshes += 1
		elif cur is AnimationPlayer:
			var ap := cur as AnimationPlayer
			for an in ap.get_animation_list():
				anim_names.append(str(an))
		for ch in cur.get_children():
			stack.append(ch)

	var aabb := _compute_world_aabb(aura)
	print("AURA_SKELETONS=%d BONES=%d SKINNED_MESHES=%d TOTAL_MESHES=%d" % [skel_count, bone_count, skinned_meshes, mesh_names.size()])
	print("AURA_EMBEDDED_ANIMATIONS=%d (%s)" % [anim_names.size(), ", ".join(anim_names)])
	print("AURA_MESH_NAMES=%s" % ", ".join(mesh_names))
	print("AURA_WORLD_AABB_MIN=%s MAX=%s SIZE=%s" % [aabb.position, aabb.end, aabb.size])
	aura.queue_free()

	print("=== MANSION INNER FRONT ENTRANCE GEOMETRY CHECK ===")
	var m_ps := load(MANSION_SCENE) as PackedScene
	var mansion := m_ps.instantiate() as Node3D
	root.add_child(mansion)
	await process_frame

	var mstack: Array[Node] = [mansion]
	while not mstack.is_empty():
		var cur: Node = mstack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			var low := mi.name.to_lower()
			if ("door" in low or "entrance" in low or "porch" in low or "g01" in low or "step" in low) and mi.visible:
				var ma := _compute_world_aabb(mi)
				if ma.end.z > 4.0 and ma.position.z < 14.0 and absf(ma.get_center().x) < 6.0:
					print("ENTRANCE_NODE: %s | min=%s max=%s center=%s" % [mi.name, ma.position, ma.end, ma.get_center()])
		for ch in cur.get_children():
			mstack.append(ch)

	mansion.queue_free()
	quit(0)
