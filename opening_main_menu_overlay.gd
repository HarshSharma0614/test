extends CanvasLayer
## ASHES AT 2:13 — Full-Screen Psychological Horror Main Menu Overlay
## Displays title + non-functional visual entries (SETTINGS, GRAPHICS, AUDIO, CONTROLS, CREDITS, QUIT).
## Mouse input passes cleanly through (MOUSE_FILTER_IGNORE) so only the real 3D physical PLAY plate responds to click.

# DEC-01 Safe Default: Preserves clean single-word horror label "GRAPHICS" matching sibling entries,
# while exposing a 1-line export override if "GRAPHICS / GAME SETTINGS" is ever desired.
@export var graphics_label_text: String = "GRAPHICS"

@onready var _root_ctrl: Control = get_node_or_null("MenuRoot") as Control
@onready var _play_hint: Label = get_node_or_null("MenuRoot/CenterPlaySpacer/PlayHoverHint") as Label
@onready var _graphics_lbl: Label = get_node_or_null("MenuRoot/MenuItemsContainer/Item_GRAPHICS") as Label

var _fade_tween: Tween = null


func _ready() -> void:
	if _root_ctrl:
		_root_ctrl.modulate = Color(1.0, 1.0, 1.0, 1.0)
		_root_ctrl.visible = true
		_root_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if _graphics_lbl and not graphics_label_text.is_empty():
		_graphics_lbl.text = graphics_label_text
	# NEON-P2-03: Ensure all 6 non-functional entries keep restrained muted-ash horror hierarchy & ignore clicks
	var list_box := get_node_or_null("MenuRoot/MenuItemsContainer")
	if list_box:
		for ch in list_box.get_children():
			if ch is Label:
				var lbl := ch as Label
				lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
				lbl.add_theme_color_override("font_color", Color(0.62, 0.60, 0.57, 0.66))
	set_play_hovered(false)


func set_play_hovered(hovered: bool) -> void:
	if _play_hint:
		_play_hint.modulate = Color(0.92, 0.82, 0.62, 0.86) if hovered else Color(0.68, 0.64, 0.58, 0.34)


func fade_out_menu(duration: float = 0.55) -> void:
	if _root_ctrl == null:
		return
	if _fade_tween and _fade_tween.is_valid():
		_fade_tween.kill()
	_fade_tween = create_tween()
	_fade_tween.set_trans(Tween.TRANS_SINE)
	_fade_tween.set_ease(Tween.EASE_OUT)
	_fade_tween.tween_property(_root_ctrl, "modulate:a", 0.0, duration)
	_fade_tween.tween_callback(func():
		if _root_ctrl:
			_root_ctrl.visible = false
	)


func get_non_functional_entries() -> Array[String]:
	var entries: Array[String] = []
	var list_box := get_node_or_null("MenuRoot/MenuItemsContainer")
	if list_box:
		for ch in list_box.get_children():
			if ch is Label:
				entries.append((ch as Label).text)
	return entries
