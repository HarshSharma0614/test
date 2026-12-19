extends Node3D
## Non-destructive runtime material darkening for flat ash mounds and paving
## bases so nocturnal debris clusters blend naturally into grass and cobbles
## without modifying any read-only GLB files.

@export var ash_tint: Color = Color(0.46, 0.44, 0.43, 1.0)
@export var paving_tint: Color = Color(0.58, 0.56, 0.54, 1.0)


func _ready() -> void:
	_blend_materials(self)


func _blend_materials(node: Node) -> void:
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		if mi.mesh:
			for si in range(mi.mesh.get_surface_count()):
				var mat := mi.get_active_material(si)
				if mat is StandardMaterial3D:
					var mname := mat.resource_name.to_lower()
					if mname.contains("ash") or mname.contains("rubble") or mname.contains("dirt") or mname.contains("soil"):
						var dup := (mat as StandardMaterial3D).duplicate() as StandardMaterial3D
						dup.albedo_color = dup.albedo_color * ash_tint
						dup.roughness = maxf(dup.roughness, 0.92)
						mi.set_surface_override_material(si, dup)
					elif mname.contains("paving") or mname.contains("stone") or mname.contains("slab"):
						var dup2 := (mat as StandardMaterial3D).duplicate() as StandardMaterial3D
						dup2.albedo_color = dup2.albedo_color * paving_tint
						mi.set_surface_override_material(si, dup2)
	for ch in node.get_children():
		_blend_materials(ch)
