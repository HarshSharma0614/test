extends Node3D
## Controls Y-axis swinging motion of the wrought-iron entrance gate leaves
## while preserving their GLB hinge-axis pivots at X = 0, Y = 0, Z = 0.
## Positive rotation on Left (+X leaf) and negative rotation on Right (-X leaf)
## swing both leaves inward (-Z) toward the mansion grounds.

@export_range(0.0, 110.0, 0.5) var left_open_degrees: float = 26.0:
	set(value):
		left_open_degrees = value
		_apply_gate_angles()

@export_range(0.0, 110.0, 0.5) var right_open_degrees: float = 14.0:
	set(value):
		right_open_degrees = value
		_apply_gate_angles()

@export var left_hinge_path: NodePath = ^"GateHinge_Left"
@export var right_hinge_path: NodePath = ^"GateHinge_Right"


func _ready() -> void:
	_apply_gate_angles()


func _apply_gate_angles() -> void:
	if not is_inside_tree():
		return
	var left_hinge := get_node_or_null(left_hinge_path) as Node3D
	if left_hinge:
		left_hinge.rotation.y = deg_to_rad(left_open_degrees)
	var right_hinge := get_node_or_null(right_hinge_path) as Node3D
	if right_hinge:
		right_hinge.rotation.y = -deg_to_rad(right_open_degrees)
