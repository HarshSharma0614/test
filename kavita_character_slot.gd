extends Node3D
## ASHES AT 2:13 — Replaceable Character Visual Slot Controller
## Hosts temporary AURA in Phase 1 (neutral face untouched; zero facial blendshape edits)
## and exposes a clean drop-in swap API for the future approved V03 Kavita model.

@export var character_version_tag: String = "TEMP_AURA_ORIGINAL"
@export var visual_slot_path: NodePath = ^"VisualSlot"
## Temporary AURA glTF faces +Z in local space (+1.0). Override to -1.0 if future V03 faces -Z.
@export var model_forward_sign: float = 1.0


func _ready() -> void:
	align_feet_to_local_zero()


func _find_skeleton(root_node: Node) -> Skeleton3D:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Skeleton3D:
			return cur as Skeleton3D
		for ch in cur.get_children():
			stack.append(ch)
	return null


func align_feet_to_local_zero() -> void:
	var slot := get_node_or_null(visual_slot_path) as Node3D
	if slot == null:
		return
	# Compute lowest mesh vertex in slot space and offset vertically so feet sit flush on Y=0.
	var has_box := false
	var min_y := 0.0
	var stack: Array[Node] = [slot]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi := cur as MeshInstance3D
			if mi.mesh and mi.visible:
				var aabb := mi.mesh.get_aabb()
				if not has_box or aabb.position.y < min_y:
					min_y = aabb.position.y
					has_box = true
		for ch in cur.get_children():
			stack.append(ch)
	if has_box and absf(min_y) > 0.002 and absf(min_y) < 1.5:
		slot.position.y = -min_y


func place_at_waypoint(world_pos: Vector3, look_target: Vector3) -> void:
	## Static blocking placement (no root-sliding fake walk).
	global_position = world_pos
	var flat_dir := Vector3(look_target.x - world_pos.x, 0.0, look_target.z - world_pos.z)
	if flat_dir.length_squared() > 0.0001:
		flat_dir = flat_dir.normalized()
		# atan2(x, z) gives yaw when model faces +Z; add PI if model faces -Z.
		var yaw := atan2(flat_dir.x, flat_dir.z)
		if model_forward_sign < 0.0:
			yaw += PI
		rotation = Vector3(0.0, yaw, 0.0)


func get_rig_summary() -> Dictionary:
	var slot := get_node_or_null(visual_slot_path) as Node3D
	var skel := _find_skeleton(slot) if slot else null
	return {
		"version_tag": character_version_tag,
		"has_skeleton": skel != null,
		"bone_count": skel.get_bone_count() if skel else 0,
		"forward_local_sign": model_forward_sign,
	}
