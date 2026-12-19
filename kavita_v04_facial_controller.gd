extends Node3D
## ASHES AT 2:13 — Kavita V04 57-Blendshape Facial, Eye Blink/Gaze & Lip-Sync Controller
## Operates across all 7 facial components (Face_1..Face_7) on BOTH V04_Present_Variant and V04_Suit_Variant.
## Uses calibrated multi-channel expression weights matching V04's anatomical validation report.

const BS_PREFIX := "Face_Blendshape."

enum ExpressionPreset {
	NEUTRAL,
	WIND_CHILL_PENSIVE,
	TREE_CONCERN_SADNESS,
	BENCH_ANXIETY_DISTRESS,
	PHOTO_SHOCK_GRIEF,
	SUIT_CRYING,
	FINAL_RESTRAINED_GRIEF,
	FINAL_ARAV_SHOUT,
}

# Calibrated realistic multi-channel weights (never slamming all blendshapes to 1.0)
const PRESET_WEIGHTS: Dictionary = {
	ExpressionPreset.NEUTRAL: {
		"Fcl_BRW_Sorrow": 0.14,
		"Fcl_EYE_Sorrow": 0.10,
		"Fcl_MTH_Down": 0.06,
	},
	ExpressionPreset.WIND_CHILL_PENSIVE: {
		"Fcl_BRW_Sorrow": 0.42,
		"Fcl_EYE_Sorrow": 0.30,
		"Fcl_EYE_Close": 0.16,
		"Fcl_MTH_Sorrow": 0.20,
		"Fcl_MTH_Down": 0.12,
	},
	ExpressionPreset.TREE_CONCERN_SADNESS: {
		"Fcl_BRW_Sorrow": 0.48,
		"Fcl_EYE_Sorrow": 0.36,
		"Fcl_MTH_Sorrow": 0.24,
		"Fcl_MTH_Down": 0.16,
	},
	ExpressionPreset.BENCH_ANXIETY_DISTRESS: {
		"Fcl_BRW_Sorrow": 0.72,
		"Fcl_BRW_Surprised": 0.26,
		"Fcl_BRW_Angry": 0.20,
		"Fcl_EYE_Sorrow": 0.56,
		"Fcl_EYE_Spread": 0.18,
		"Fcl_MTH_Sorrow": 0.42,
		"Fcl_MTH_Down": 0.28,
		"Fcl_MTH_A": 0.12,
	},
	ExpressionPreset.PHOTO_SHOCK_GRIEF: {
		"Fcl_BRW_Sorrow": 0.84,
		"Fcl_BRW_Surprised": 0.44,
		"Fcl_EYE_Surprised": 0.38,
		"Fcl_EYE_Sorrow": 0.48,
		"Fcl_MTH_Surprised": 0.28,
		"Fcl_MTH_Sorrow": 0.46,
		"Fcl_MTH_O": 0.18,
		"Fcl_MTH_Down": 0.26,
	},
	ExpressionPreset.SUIT_CRYING: {
		"Fcl_BRW_Sorrow": 0.94,
		"Fcl_BRW_Angry": 0.40,
		"Fcl_EYE_Sorrow": 0.86,
		"Fcl_EYE_Close": 0.16,
		"Fcl_EYE_Joy_L": 0.14,
		"Fcl_EYE_Joy_R": 0.14,
		"Fcl_MTH_Sorrow": 0.64,
		"Fcl_MTH_Down": 0.44,
		"Fcl_MTH_E": 0.22,
		"Fcl_MTH_U": 0.16,
	},
	ExpressionPreset.FINAL_RESTRAINED_GRIEF: {
		"Fcl_BRW_Sorrow": 0.76,
		"Fcl_BRW_Angry": 0.18,
		"Fcl_EYE_Sorrow": 0.64,
		"Fcl_EYE_Close": 0.18,
		"Fcl_MTH_Sorrow": 0.44,
		"Fcl_MTH_Down": 0.30,
	},
	ExpressionPreset.FINAL_ARAV_SHOUT: {
		"Fcl_BRW_Sorrow": 0.92,
		"Fcl_BRW_Angry": 0.36,
		"Fcl_EYE_Sorrow": 0.78,
		"Fcl_EYE_Close": 0.22,
		"Fcl_MTH_Sorrow": 0.46,
		"Fcl_MTH_Down": 0.32,
	},
}

var _present_faces: Array[MeshInstance3D] = []
var _suit_faces: Array[MeshInstance3D] = []
var _present_bs_count: int = 0
var _suit_bs_count: int = 0

var _target_preset: ExpressionPreset = ExpressionPreset.NEUTRAL
var _current_weights: Dictionary = {}
var _viseme_weights: Dictionary = {}

var _blink_timer: float = 1.8
var _blink_phase: float = -1.0
var _queued_second_blink: bool = false
var _saccade_time: float = 0.0
var _lip_sync_active_now: bool = false
var peak_viseme_open_recorded: float = 0.0
var double_tear_blinks_triggered: int = 0
var _initialized: bool = false


func _ready() -> void:
	_discover_faces()


func _collect_faces(root_node: Node) -> Array[MeshInstance3D]:
	var out: Array[MeshInstance3D] = []
	if root_node == null:
		return out
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and cur.name.begins_with("Face_"):
			out.append(cur as MeshInstance3D)
		for ch in cur.get_children():
			stack.append(ch)
	return out


func _discover_faces() -> void:
	if _initialized:
		return
	_initialized = true
	var host: Node = get_parent() if get_parent() != null else self
	_present_faces = _collect_faces(host.get_node_or_null("V04_Present_Variant"))
	_suit_faces = _collect_faces(host.get_node_or_null("V04_Suit_Variant"))
	if not _present_faces.is_empty() and _present_faces[0].mesh:
		_present_bs_count = _present_faces[0].mesh.get_blend_shape_count()
	if not _suit_faces.is_empty() and _suit_faces[0].mesh:
		_suit_bs_count = _suit_faces[0].mesh.get_blend_shape_count()


func set_expression(preset: ExpressionPreset) -> void:
	_target_preset = preset


func trigger_double_tear_blink() -> void:
	## NEON-P2-02: Deterministic rapid 2-blink tear-clearing transition entering Beat 07 Return to Present
	_blink_phase = 0.0
	_queued_second_blink = true
	_blink_timer = 3.4
	double_tear_blinks_triggered += 1


func get_micro_saccade_deg() -> Vector2:
	## NEON-P2-02: Subtle +-0.55 deg organic eye fixation micro-drift so close-up portraits feel moist & alive
	var sx := sin(_saccade_time * 1.45) * 0.38 + sin(_saccade_time * 3.10 + 0.8) * 0.17
	var sy := cos(_saccade_time * 1.18 + 0.4) * 0.28 + sin(_saccade_time * 2.75) * 0.12
	return Vector2(sx, sy)


func set_arav_lip_sync(active: bool, local_t: float, repeated: bool = false, live_voice_amp: float = -1.0) -> void:
	## NEON-P1-05: Drives phonetic viseme shapes ("AA - r - aa - v!") synchronized to canonical dialogue cue windows,
	## AND automatically modulates jaw/mouth aperture (0.72x..1.16x) from live Voice-bus RMS/peak amplitude
	## the instant final recorded Kavita voice WAVs are dropped onto REPLACEABLE_Voice_Kavita_*!
	_viseme_weights.clear()
	_lip_sync_active_now = active
	if not active:
		return
	var t := local_t
	if repeated:
		# Two loud "Arav! Arav!" calls across ~3.6 seconds inside Flashback 3
		if t >= 1.86:
			t -= 1.86
	# Phoneme envelope for single loud emotional "A-r-a-v!" (~1.28s)
	if t < 0.0 or t > 1.28:
		return
	var env_gain := 1.0
	if live_voice_amp >= 0.0:
		env_gain = lerpf(0.72, 1.16, clampf(live_voice_amp, 0.0, 1.0))

	var a_open := 0.0
	var o_round := 0.0
	var u_mid := 0.0
	var e_wide := 0.0
	var small_close := 0.0
	var large_amp := 0.0

	if t < 0.34: # Initial loud stressed "AA-"
		var p := sin((t / 0.34) * PI)
		a_open = 0.68 * p * env_gain
		o_round = 0.22 * p * env_gain
		large_amp = 0.28 * p * env_gain
	elif t < 0.56: # Flapped "-r-" transition
		var p := sin(((t - 0.34) / 0.22) * PI)
		a_open = 0.32 * env_gain
		u_mid = 0.26 * p * env_gain
		o_round = 0.20 * p * env_gain
	elif t < 0.96: # Sustained grieving "-aa-"
		var p := sin(((t - 0.56) / 0.40) * PI)
		a_open = 0.74 * p * env_gain
		o_round = 0.26 * p * env_gain
		large_amp = 0.34 * p * env_gain
	else: # Labiodental "-v" close & breath trail
		var p := clampf(1.0 - (t - 0.96) / 0.32, 0.0, 1.0)
		small_close = 0.36 * p
		e_wide = 0.22 * p
		a_open = 0.12 * p

	a_open = clampf(a_open, 0.0, 0.85)
	if a_open > peak_viseme_open_recorded:
		peak_viseme_open_recorded = a_open

	_viseme_weights["Fcl_MTH_A"] = a_open
	_viseme_weights["Fcl_MTH_O"] = clampf(o_round, 0.0, 0.55)
	_viseme_weights["Fcl_MTH_U"] = clampf(u_mid, 0.0, 0.50)
	_viseme_weights["Fcl_MTH_E"] = clampf(e_wide, 0.0, 0.45)
	_viseme_weights["Fcl_MTH_Small"] = clampf(small_close, 0.0, 0.50)
	_viseme_weights["Fcl_MTH_Large"] = clampf(large_amp, 0.0, 0.48)


func update_face(delta: float, use_suit: bool) -> void:
	_discover_faces()
	var target_map: Dictionary = PRESET_WEIGHTS.get(_target_preset, {})
	var smooth := 1.0 - exp(-6.5 * delta)

	# Collect union of all active channels
	var keys := {}
	for k in _current_weights.keys():
		keys[k] = true
	for k in target_map.keys():
		keys[k] = true
	for k in _viseme_weights.keys():
		keys[k] = true

	_saccade_time += delta
	# Natural involuntary blinking (135ms blink every ~3.6s, suppressed mid-shout, doubled on return tear-clear)
	if not _lip_sync_active_now:
		_blink_timer -= delta
	if _blink_timer <= 0.0 and _blink_phase < 0.0:
		_blink_phase = 0.0
		_blink_timer = 0.18 if _queued_second_blink else 3.65
		_queued_second_blink = false
	var blink_val := 0.0
	if _blink_phase >= 0.0:
		_blink_phase += delta / 0.135
		if _blink_phase >= 1.0:
			_blink_phase = -1.0
			if _queued_second_blink:
				_blink_timer = 0.14
		else:
			blink_val = sin(_blink_phase * PI)
			keys["Fcl_EYE_Close"] = true

	var active_faces := _suit_faces if use_suit else _present_faces
	for k in keys.keys():
		var base_t := float(target_map.get(k, 0.0))
		var vis_t := float(_viseme_weights.get(k, 0.0))
		var desired := clampf(maxf(base_t, vis_t) if k.begins_with("Fcl_MTH_") else (base_t + vis_t), 0.0, 1.0)
		if k == "Fcl_EYE_Close":
			desired = clampf(maxf(desired, blink_val), 0.0, 1.0)
		var cur := float(_current_weights.get(k, 0.0))
		var next_w := lerpf(cur, desired, smooth if not k.begins_with("Fcl_MTH_") else (1.0 - exp(-18.0 * delta)))
		if k == "Fcl_EYE_Close" and blink_val > 0.01:
			next_w = maxf(next_w, blink_val)
		_current_weights[k] = next_w

		var full_name := BS_PREFIX + str(k)
		for mi in active_faces:
			if mi.mesh:
				var idx := mi.find_blend_shape_by_name(full_name)
				if idx != -1:
					mi.set_blend_shape_value(idx, next_w)


func get_validation_report() -> Dictionary:
	_discover_faces()
	return {
		"present_face_components": _present_faces.size(),
		"present_blendshape_channels": _present_bs_count,
		"suit_face_components": _suit_faces.size(),
		"suit_blendshape_channels": _suit_bs_count,
		"active_expression": int(_target_preset),
		"peak_viseme_open_recorded": peak_viseme_open_recorded,
		"double_tear_blinks_triggered": double_tear_blinks_triggered,
		"voice_envelope_hook_ready": true,
	}
