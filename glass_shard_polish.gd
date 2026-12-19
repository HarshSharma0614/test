extends Node3D
## Non-destructive runtime material polish for shattered antique glass surfaces
## in Vulkan Forward Mobile. Enhances crisp specular highlights, cool moonlight
## tint, and double-sided readability without mutating any read-only GLB files.

@export var glass_albedo_tint: Color = Color(0.86, 0.94, 1.0, 0.80)
@export var glass_roughness: float = 0.07
@export var glass_metallic: float = 0.30
@export var glass_specular: float = 0.98


func _ready() -> void:
	_polish_glass_materials(self)


func _polish_glass_materials(node: Node) -> void:
	if node is MeshInstance3D:
		var mi := node as MeshInstance3D
		if mi.mesh:
			for si in range(mi.mesh.get_surface_count()):
				var mat := mi.get_active_material(si)
				if mat is StandardMaterial3D and mat.resource_name.contains("Glass"):
					var dup := (mat as StandardMaterial3D).duplicate() as StandardMaterial3D
					dup.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
					dup.cull_mode = BaseMaterial3D.CULL_DISABLED
					dup.albedo_color = glass_albedo_tint
					dup.roughness = glass_roughness
					dup.metallic = glass_metallic
					dup.metallic_specular = glass_specular
					dup.clearcoat_enabled = true
					dup.clearcoat = 0.92
					dup.clearcoat_roughness = 0.06
					dup.rim_enabled = true
					dup.rim = 0.62
					dup.rim_tint = 0.25
					mi.set_surface_override_material(si, dup)
	for ch in node.get_children():
		_polish_glass_materials(ch)
