extends Node3D
## Resolves frontal low-angle camera occlusion from GF_SouthForecourtCloister_G07_G09
## and hides intact window nodes replaced by broken exterior window frames
## without mutating the read-only Mansion_Exterior_Original.glb or
## Mansion_Exterior_Burned_Flashback.glb assets.

@export var hide_south_cloister_for_cinematic: bool = true:
	set(value):
		hide_south_cloister_for_cinematic = value
		_apply_cloister_visibility()

const OCCLUDING_NODE_NAMES: PackedStringArray = [
	"GF_SouthForecourtCloister_G07_G09",
	"Roof_SouthCloister_Main",
	"Roof_SouthCloister_EastLeg",
	"Plinth_SouthCloister_Main",
	"Plinth_SouthCloister_WestLeg",
	"Plinth_SouthCloister_EastLeg",
	"BasementVent_South_-12",
	"BasementVent_South_-4",
	"BasementVent_South_4",
	"BasementVent_South_12",
]

const REMOVED_SHED_NODE_NAMES: PackedStringArray = [
	"Roof_SouthCloister_WestLeg",
	"G07_Arch_688_Mesh372",
	"G07_Arch_689_Mesh371",
]

const REPLACED_DAMAGED_WINDOW_NODES: PackedStringArray = [
	"Win_G01_SouthE",
	"Win_G01_SouthW",
	"Win_CourtyardEast_12_5",
]


func _ready() -> void:
	_apply_cloister_visibility()


func _apply_cloister_visibility() -> void:
	if not is_inside_tree():
		return
	for target_name in OCCLUDING_NODE_NAMES:
		var node := find_child(target_name, true, false)
		if node is Node3D:
			(node as Node3D).visible = not hide_south_cloister_for_cinematic
	for shed_name in REMOVED_SHED_NODE_NAMES:
		var shed := find_child(shed_name, true, false)
		if shed is Node3D:
			(shed as Node3D).visible = false
	for win_name in REPLACED_DAMAGED_WINDOW_NODES:
		var win_node := find_child(win_name, true, false)
		if win_node is Node3D:
			(win_node as Node3D).visible = false
