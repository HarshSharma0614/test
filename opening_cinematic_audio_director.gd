extends Node3D
## ASHES AT 2:13 — Layered Cinematic Soundscape & Bus-Routed Audio Director
## Routes all tracks cleanly across Godot Audio Buses (Ambience, SFX, Voice), applies smooth
## exponential fades (zero clipping or abrupt pops), synchronizes multi-layered wind audio directly
## to CinematicWindController (ambient wind, directional gust swell, scarf/cloth flutter, spatial tree
## foliage wind), pairs gravel & stone footsteps with subtle cloth rustle, and preserves clearly
## labelled replaceable tracks for still-pending human voice recordings (Kavita & 4 distinct crowd actors).

const SFX_ROOT := "res://assets/cutscenes/opening_cinematic/audio/sfx/"
const SILENT_DB := -60.0

signal audio_cue_fired(cue_id: String, category: String, metadata: Dictionary)
signal dialogue_cue_fired(cue_id: String, text: String, delivery: String, voice_recording_present: bool)

# Core Ambience & Wind Bed Players (Ambience bus)
var _drone_player: AudioStreamPlayer = null
var _wind_ambient_player: AudioStreamPlayer = null
var _trees_wind_spatial: AudioStreamPlayer3D = null
var _sfx_fire: AudioStreamPlayer = null
var _sfx_siren_spatial: AudioStreamPlayer3D = null

# Core Foley, Wind Gust & Transition Players (SFX bus)
var _sfx_one_shot: AudioStreamPlayer = null
var _sfx_transition: AudioStreamPlayer = null
var _sfx_footstep_gravel: AudioStreamPlayer = null
var _sfx_footstep_stone: AudioStreamPlayer = null
var _sfx_cloth_move: AudioStreamPlayer = null
var _sfx_wind_gust: AudioStreamPlayer = null
var _sfx_scarf_flutter: AudioStreamPlayer = null

# Replaceable Human Voice & 4 Distinct Spatial Crowd Anchors (Voice bus — recordings pending)
var _voice_kavita_fb3: AudioStreamPlayer = null
var _voice_kavita_final: AudioStreamPlayer = null
var _crowd_spatial_players: Array[AudioStreamPlayer3D] = []

var _streams: Dictionary = {}
var _cues_logged: Array[String] = []

# Smooth fade targets in dB (prevents volume spikes, pops, or hard audio drops)
var _tgt_drone_db: float = -17.0
var _tgt_fire_db: float = SILENT_DB
var _tgt_siren_db: float = SILENT_DB
var _tgt_wind_amb_db: float = SILENT_DB
var _tgt_wind_gust_db: float = SILENT_DB
var _tgt_scarf_db: float = SILENT_DB
var _tgt_trees_db: float = SILENT_DB
var _ducking_timer: float = 0.0
var _jcut_preroll_timer: float = 0.0
var _voice_bus_idx: int = -1

# Telemetry for Vulkan runtime QA verification
var peak_wind_gust_audio_db: float = SILENT_DB
var peak_scarf_audio_db: float = SILENT_DB
var footsteps_gravel_played: int = 0
var footsteps_stone_played: int = 0
var jcut_prerolls_fired: int = 0


func _ready() -> void:
	_voice_bus_idx = AudioServer.get_bus_index("Voice")
	_setup_players()
	_load_sfx_streams()


func _resolve_bus(preferred: String) -> StringName:
	if AudioServer.get_bus_index(preferred) != -1:
		return StringName(preferred)
	return &"Master"


func _enable_wav_loop(stream: Resource) -> void:
	if stream is AudioStreamWAV:
		var wav := stream as AudioStreamWAV
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin = 0
		if wav.data.size() > 0:
			var bytes_per_sample := 2 if wav.format == AudioStreamWAV.FORMAT_16_BITS else 1
			var channels := 2 if wav.stereo else 1
			wav.loop_end = int(wav.data.size() / (bytes_per_sample * channels))


func _setup_players() -> void:
	var bus_amb := _resolve_bus("Ambience")
	var bus_sfx := _resolve_bus("SFX")
	var bus_vox := _resolve_bus("Voice")

	# 1. Ambience layer
	_drone_player = AudioStreamPlayer.new()
	_drone_player.name = "Ambience_HorrorDrone"
	_drone_player.bus = bus_amb
	_drone_player.volume_db = -17.0
	add_child(_drone_player)

	_wind_ambient_player = AudioStreamPlayer.new()
	_wind_ambient_player.name = "Ambience_OutdoorWindBase"
	_wind_ambient_player.bus = bus_amb
	_wind_ambient_player.volume_db = SILENT_DB
	add_child(_wind_ambient_player)

	_trees_wind_spatial = AudioStreamPlayer3D.new()
	_trees_wind_spatial.name = "Ambience_TreesFoliageWind_3D"
	_trees_wind_spatial.bus = bus_amb
	_trees_wind_spatial.position = Vector3(-5.8, 3.2, 60.5)
	_trees_wind_spatial.unit_size = 12.0
	_trees_wind_spatial.max_distance = 75.0
	_trees_wind_spatial.volume_db = SILENT_DB
	add_child(_trees_wind_spatial)

	_sfx_fire = AudioStreamPlayer.new()
	_sfx_fire.name = "Ambience_FlashbackFireBed"
	_sfx_fire.bus = bus_amb
	_sfx_fire.volume_db = SILENT_DB
	add_child(_sfx_fire)

	_sfx_siren_spatial = AudioStreamPlayer3D.new()
	_sfx_siren_spatial.name = "Ambience_FireBrigadeSiren_3D"
	_sfx_siren_spatial.bus = bus_amb
	# Believable distant road approach position so siren stays spacious & never overpowers
	_sfx_siren_spatial.position = Vector3(-28.0, 4.0, 56.0)
	_sfx_siren_spatial.unit_size = 24.0
	_sfx_siren_spatial.max_distance = 130.0
	_sfx_siren_spatial.volume_db = SILENT_DB
	add_child(_sfx_siren_spatial)

	# 2. SFX & Wind-Synchronized Foley layer
	_sfx_one_shot = AudioStreamPlayer.new()
	_sfx_one_shot.name = "SFX_OneShot"
	_sfx_one_shot.bus = bus_sfx
	_sfx_one_shot.volume_db = -6.0
	add_child(_sfx_one_shot)

	_sfx_transition = AudioStreamPlayer.new()
	_sfx_transition.name = "SFX_TransitionWhoosh"
	_sfx_transition.bus = bus_sfx
	_sfx_transition.volume_db = -9.0
	add_child(_sfx_transition)

	_sfx_footstep_gravel = AudioStreamPlayer.new()
	_sfx_footstep_gravel.name = "SFX_Footsteps_Gravel"
	_sfx_footstep_gravel.bus = bus_sfx
	_sfx_footstep_gravel.volume_db = -11.5
	add_child(_sfx_footstep_gravel)

	_sfx_footstep_stone = AudioStreamPlayer.new()
	_sfx_footstep_stone.name = "SFX_Footsteps_Stone"
	_sfx_footstep_stone.bus = bus_sfx
	_sfx_footstep_stone.volume_db = -10.5
	add_child(_sfx_footstep_stone)

	_sfx_cloth_move = AudioStreamPlayer.new()
	_sfx_cloth_move.name = "SFX_ClothMovement"
	_sfx_cloth_move.bus = bus_sfx
	_sfx_cloth_move.volume_db = -17.5
	add_child(_sfx_cloth_move)

	_sfx_wind_gust = AudioStreamPlayer.new()
	_sfx_wind_gust.name = "SFX_WindGustDirectional"
	_sfx_wind_gust.bus = bus_sfx
	_sfx_wind_gust.volume_db = SILENT_DB
	add_child(_sfx_wind_gust)

	_sfx_scarf_flutter = AudioStreamPlayer.new()
	_sfx_scarf_flutter.name = "SFX_ScarfClothFlutter"
	_sfx_scarf_flutter.bus = bus_sfx
	_sfx_scarf_flutter.volume_db = SILENT_DB
	add_child(_sfx_scarf_flutter)

	# 3. Replaceable Human Voice & 4 Distinct Spatial Crowd Anchors (Voice bus)
	_voice_kavita_fb3 = AudioStreamPlayer.new()
	_voice_kavita_fb3.name = "REPLACEABLE_Voice_Kavita_FB3_Arav"
	_voice_kavita_fb3.bus = bus_vox
	add_child(_voice_kavita_fb3)

	_voice_kavita_final = AudioStreamPlayer.new()
	_voice_kavita_final.name = "REPLACEABLE_Voice_Kavita_Beat08_Arav"
	_voice_kavita_final.bus = bus_vox
	add_child(_voice_kavita_final)

	var crowd_positions := [
		Vector3(-8.5, 2.2, 12.0),
		Vector3(14.0, 2.8, 10.5),
		Vector3(18.5, 2.0, 19.0),
		Vector3(-18.0, 1.8, 34.0),
	]
	for i in range(crowd_positions.size()):
		var p3d := AudioStreamPlayer3D.new()
		p3d.name = "REPLACEABLE_CrowdVoice_Spatial_%02d" % (i + 1)
		p3d.bus = bus_vox
		p3d.position = crowd_positions[i]
		p3d.max_distance = 65.0
		add_child(p3d)
		_crowd_spatial_players.append(p3d)


func _load_sfx_streams() -> void:
	var loop_names := {
		"sfx_horror_drone_loop": true,
		"sfx_wind_ambient_loop": true,
		"sfx_wind_gust_swell": true,
		"sfx_scarf_cloth_flutter": true,
		"sfx_trees_foliage_wind": true,
	}
	var names := [
		"sfx_horror_drone_loop",
		"sfx_play_click",
		"sfx_plate_metal_impact",
		"sfx_road_reveal_swell",
		"sfx_footstep_gravel",
		"sfx_footstep_stone",
		"sfx_cloth_movement",
		"sfx_wind_ambient_loop",
		"sfx_wind_gust_swell",
		"sfx_scarf_cloth_flutter",
		"sfx_trees_foliage_wind",
		"sfx_flashback_whoosh_drop",
		"sfx_fire_house_roar",
		"sfx_fire_bench_crackle",
		"sfx_fire_brigade_siren",
		"sfx_door_hand_contact",
	]
	for nm: String in names:
		var path: String = SFX_ROOT + nm + ".wav"
		if ResourceLoader.exists(path):
			var st := load(path)
			if st != null:
				if loop_names.has(nm):
					_enable_wav_loop(st)
				_streams[nm] = st


func _process(delta: float) -> void:
	var dt := clampf(delta, 0.0001, 0.05)
	if _ducking_timer > 0.0:
		_ducking_timer = maxf(0.0, _ducking_timer - dt)
	if _jcut_preroll_timer > 0.0:
		_jcut_preroll_timer = maxf(0.0, _jcut_preroll_timer - dt)
	var duck_db := -5.0 if _ducking_timer > 0.0 else 0.0

	var k_smooth := 1.0 - exp(-5.2 * dt)
	var k_fast := 1.0 - exp(-7.5 * dt)
	# NEON-P2-01: Smooth L-cut reverberant decay (~0.40s natural tail) when returning from fire flashbacks to quiet present
	var k_fire_decay := (1.0 - exp(-4.2 * dt)) if _tgt_fire_db <= SILENT_DB + 1.0 else k_fast
	var k_siren_decay := (1.0 - exp(-3.8 * dt)) if _tgt_siren_db <= SILENT_DB + 1.0 else k_smooth

	if _drone_player:
		_drone_player.volume_db = lerpf(_drone_player.volume_db, _tgt_drone_db + duck_db, k_smooth)
	if _wind_ambient_player:
		_wind_ambient_player.volume_db = lerpf(_wind_ambient_player.volume_db, _tgt_wind_amb_db + duck_db * 0.6, k_smooth)
	if _sfx_wind_gust:
		_sfx_wind_gust.volume_db = lerpf(_sfx_wind_gust.volume_db, _tgt_wind_gust_db + duck_db * 0.7, k_fast)
		if _sfx_wind_gust.volume_db > peak_wind_gust_audio_db:
			peak_wind_gust_audio_db = _sfx_wind_gust.volume_db
	if _sfx_scarf_flutter:
		_sfx_scarf_flutter.volume_db = lerpf(_sfx_scarf_flutter.volume_db, _tgt_scarf_db + duck_db * 0.7, k_fast)
		if _sfx_scarf_flutter.volume_db > peak_scarf_audio_db:
			peak_scarf_audio_db = _sfx_scarf_flutter.volume_db
	if _trees_wind_spatial:
		_trees_wind_spatial.volume_db = lerpf(_trees_wind_spatial.volume_db, _tgt_trees_db + duck_db * 0.6, k_smooth)

	if _sfx_fire:
		_sfx_fire.volume_db = lerpf(_sfx_fire.volume_db, _tgt_fire_db + duck_db, k_fire_decay)
		if _tgt_fire_db <= SILENT_DB + 1.0 and _sfx_fire.volume_db < -50.0 and _sfx_fire.playing:
			_sfx_fire.stop()
	if _sfx_siren_spatial:
		_sfx_siren_spatial.volume_db = lerpf(_sfx_siren_spatial.volume_db, _tgt_siren_db + duck_db, k_siren_decay)
		if _tgt_siren_db <= SILENT_DB + 1.0 and _sfx_siren_spatial.volume_db < -48.0 and _sfx_siren_spatial.playing:
			_sfx_siren_spatial.stop()


func start_drone(volume_db: float = -17.0) -> void:
	_tgt_drone_db = volume_db
	if _drone_player and _streams.has("sfx_horror_drone_loop"):
		_drone_player.stream = _streams["sfx_horror_drone_loop"]
		_drone_player.volume_db = volume_db
		if not _drone_player.playing:
			_drone_player.play()
	_emit_cue("AMB_HORROR_DRONE_START", "AMBIENCE", {"volume_db": volume_db, "bus": "Ambience"})


func set_drone_volume(volume_db: float) -> void:
	_tgt_drone_db = volume_db


func start_outdoor_wind_ambience() -> void:
	if _wind_ambient_player and _streams.has("sfx_wind_ambient_loop"):
		_wind_ambient_player.stream = _streams["sfx_wind_ambient_loop"]
		if not _wind_ambient_player.playing:
			_wind_ambient_player.play()
	if _sfx_wind_gust and _streams.has("sfx_wind_gust_swell"):
		_sfx_wind_gust.stream = _streams["sfx_wind_gust_swell"]
		if not _sfx_wind_gust.playing:
			_sfx_wind_gust.play()
	if _sfx_scarf_flutter and _streams.has("sfx_scarf_cloth_flutter"):
		_sfx_scarf_flutter.stream = _streams["sfx_scarf_cloth_flutter"]
		if not _sfx_scarf_flutter.playing:
			_sfx_scarf_flutter.play()
	if _trees_wind_spatial and _streams.has("sfx_trees_foliage_wind"):
		_trees_wind_spatial.stream = _streams["sfx_trees_foliage_wind"]
		if not _trees_wind_spatial.playing:
			_trees_wind_spatial.play()
	_emit_cue("AMB_OUTDOOR_WIND_LAYERS_ONLINE", "AMBIENCE", {"layers": 4})


func start_wind_gust_sequence() -> void:
	start_outdoor_wind_ambience()
	_emit_cue("WIND_GUST_4STAGE_AUDIO_SYNC_START", "WIND_GUST", {
		"synced_to_wind_controller": true,
		"layers": ["ambient_wind", "directional_gust", "scarf_cloth_flutter", "spatial_tree_foliage"],
	})


func update_wind_audio(_delta: float, wind_strength: float, wind_flutter: float, outdoor_active: bool, is_gust_hero_shot: bool) -> void:
	## Directly locks multi-layered wind audio volume & pitch to live CinematicWindController simulation!
	if not outdoor_active:
		_tgt_wind_amb_db = SILENT_DB
		_tgt_wind_gust_db = SILENT_DB
		_tgt_scarf_db = SILENT_DB
		_tgt_trees_db = SILENT_DB
		return

	var s := clampf(wind_strength, 0.0, 1.1)
	var fl := clampf(wind_flutter, 0.0, 1.1)
	var hero_boost := 2.5 if is_gust_hero_shot else 0.0

	# Ambient distant wind bed: soft calm (-24 dB) rising smoothly to -13 dB
	_tgt_wind_amb_db = lerpf(-26.0, -13.5, clampf(s, 0.0, 1.0))

	# Directional wind rush: quiet below 0.20, swells organically to -8.0 dB at peak gust
	var gust_u := clampf((s - 0.16) / 0.84, 0.0, 1.0)
	_tgt_wind_gust_db = lerpf(-52.0, -8.5 + hero_boost * 0.5, pow(gust_u, 0.72))
	if _sfx_wind_gust:
		_sfx_wind_gust.pitch_scale = lerpf(0.92, 1.14, gust_u)

	# Scarf/muffler flutter & hair cloth rustle: audible specifically during gust lift & flutter
	var cloth_u := clampf((fl - 0.10) / 0.88, 0.0, 1.0)
	_tgt_scarf_db = lerpf(-54.0, -13.0 + hero_boost, pow(cloth_u, 0.78))
	if _sfx_scarf_flutter:
		_sfx_scarf_flutter.pitch_scale = lerpf(0.95, 1.12, cloth_u)

	# Spatialized tree & foliage wind passing through nearby estate trees
	var tree_u := clampf((s - 0.12) / 0.88, 0.0, 1.0)
	_tgt_trees_db = lerpf(-44.0, -10.5 + hero_boost * 0.5, pow(tree_u, 0.75))


func play_sfx(sfx_name: String, volume_db: float = -6.0, pitch: float = 1.0) -> void:
	if _sfx_one_shot and _streams.has(sfx_name):
		_sfx_one_shot.stream = _streams[sfx_name]
		_sfx_one_shot.volume_db = volume_db
		_sfx_one_shot.pitch_scale = pitch
		_sfx_one_shot.play()
	_emit_cue(sfx_name.to_upper(), "SFX", {"present": _streams.has(sfx_name), "bus": "SFX"})


func _play_transition_whoosh(volume_db: float = -9.5, pitch: float = 1.0) -> void:
	if _sfx_transition and _streams.has("sfx_flashback_whoosh_drop"):
		_sfx_transition.stream = _streams["sfx_flashback_whoosh_drop"]
		_sfx_transition.volume_db = volume_db
		_sfx_transition.pitch_scale = pitch
		_sfx_transition.play()


func play_footstep(pitch_jitter: float = 1.0, is_stone_surface: bool = false) -> void:
	if is_stone_surface and _sfx_footstep_stone and _streams.has("sfx_footstep_stone"):
		_sfx_footstep_stone.stream = _streams["sfx_footstep_stone"]
		_sfx_footstep_stone.pitch_scale = pitch_jitter
		_sfx_footstep_stone.play()
		footsteps_stone_played += 1
	elif _sfx_footstep_gravel and _streams.has("sfx_footstep_gravel"):
		_sfx_footstep_gravel.stream = _streams["sfx_footstep_gravel"]
		_sfx_footstep_gravel.pitch_scale = pitch_jitter
		_sfx_footstep_gravel.play()
		footsteps_gravel_played += 1

	# Pair delicate jacket/cloth movement rustle softly with walking cadence
	if _sfx_cloth_move and _streams.has("sfx_cloth_movement"):
		_sfx_cloth_move.stream = _streams["sfx_cloth_movement"]
		_sfx_cloth_move.volume_db = -18.5
		_sfx_cloth_move.pitch_scale = clampf(pitch_jitter * 0.96, 0.88, 1.08)
		_sfx_cloth_move.play()


func play_jcut_flashback_preroll(volume_db: float = -9.2, pitch: float = 0.98) -> void:
	## NEON-P2-01: Fires sfx_flashback_whoosh_drop 0.18s BEFORE the visual flashback cut (J-cut)
	## and suppresses duplicate restart on the cut frame so transitions feel theatrical & pop-free.
	_play_transition_whoosh(volume_db, pitch)
	_jcut_preroll_timer = 0.45
	jcut_prerolls_fired += 1
	_emit_cue("FLASHBACK_JCUT_WHOOSH_PREROLL", "TRANSITION", {"volume_db": volume_db, "pitch": pitch})


func get_voice_peak_amplitude() -> float:
	## NEON-P1-05: Returns -1.0 when pending voice streams are unassigned/inactive, or normalized [0..1]
	## live Voice-bus envelope amplitude when recorded human WAVs are playing.
	var fb3_playing := (_voice_kavita_fb3 != null and _voice_kavita_fb3.stream != null and _voice_kavita_fb3.playing)
	var fin_playing := (_voice_kavita_final != null and _voice_kavita_final.stream != null and _voice_kavita_final.playing)
	if not fb3_playing and not fin_playing:
		return -1.0
	if _voice_bus_idx == -1:
		return -1.0
	var pk_db := maxf(
		AudioServer.get_bus_peak_volume_left_db(_voice_bus_idx, 0),
		AudioServer.get_bus_peak_volume_right_db(_voice_bus_idx, 0)
	)
	return clampf((pk_db + 36.0) / 32.0, 0.0, 1.0)


func start_flashback_1_audio() -> void:
	if _jcut_preroll_timer <= 0.0:
		_play_transition_whoosh(-9.0, 0.96)
	_tgt_drone_db = -23.0
	if _sfx_fire and _streams.has("sfx_fire_house_roar"):
		_sfx_fire.stream = _streams["sfx_fire_house_roar"]
		_sfx_fire.volume_db = -26.0
		_sfx_fire.play()
	_tgt_fire_db = -5.5
	_emit_cue("FB1_ACTIVE_HOUSE_FIRE_AND_4_DISTINCT_CROWD_VOICES", "FLASHBACK_1", {
		"fire_sfx_loaded": _streams.has("sfx_fire_house_roar"),
		"crowd_spatial_tracks": _crowd_spatial_players.size(),
		"crowd_recordings_status": "PENDING_DISTINCT_VOICE_ACTORS",
	})


func start_flashback_2_audio() -> void:
	if _jcut_preroll_timer <= 0.0:
		_play_transition_whoosh(-9.5, 1.04)
	_tgt_drone_db = -23.0
	if _sfx_fire and _streams.has("sfx_fire_bench_crackle"):
		_sfx_fire.stream = _streams["sfx_fire_bench_crackle"]
		_sfx_fire.volume_db = -26.0
		_sfx_fire.play()
	_tgt_fire_db = -5.0
	if _sfx_siren_spatial and _streams.has("sfx_fire_brigade_siren"):
		_sfx_siren_spatial.stream = _streams["sfx_fire_brigade_siren"]
		_sfx_siren_spatial.volume_db = -30.0
		_sfx_siren_spatial.play()
	_tgt_siren_db = -8.5
	_emit_cue("FB2_BURNING_BENCH_CROWD_AND_FIRE_BRIGADE_SIREN", "FLASHBACK_2", {
		"bench_fire_sfx_loaded": _streams.has("sfx_fire_bench_crackle"),
		"siren_sfx_loaded": _streams.has("sfx_fire_brigade_siren"),
		"crowd_recordings_status": "PENDING_DISTINCT_VOICE_ACTORS",
	})


func stop_flashback_sfx() -> void:
	_play_transition_whoosh(-13.5, 0.82)
	_tgt_fire_db = SILENT_DB
	_tgt_siren_db = SILENT_DB
	_tgt_drone_db = -17.5
	_emit_cue("RETURN_PRESENT_AUDIO_SMOOTH_DROP", "TRANSITION", {})


func start_flashback_3_audio() -> void:
	if _jcut_preroll_timer <= 0.0:
		_play_transition_whoosh(-11.0, 0.88)
	_tgt_drone_db = -24.5
	_tgt_fire_db = SILENT_DB
	_tgt_siren_db = SILENT_DB
	if _sfx_cloth_move and _streams.has("sfx_cloth_movement"):
		_sfx_cloth_move.stream = _streams["sfx_cloth_movement"]
		_sfx_cloth_move.volume_db = -15.5
		_sfx_cloth_move.play()
	_emit_cue("FB3_SUIT_MEMORY_SUBDUED_BED_AND_CLOTH", "FLASHBACK_3", {
		"kavita_voice_status": "PENDING_HUMAN_VOICE_RECORDING",
	})


func return_to_present_from_fb3() -> void:
	_play_transition_whoosh(-14.5, 0.84)
	_tgt_drone_db = -19.5
	_emit_cue("RETURN_PRESENT_FROM_FB3", "TRANSITION", {})


func enter_final_stillness_hold() -> void:
	# Canonical 1-2s near-silence hold after hand contacts the burned inner door
	_tgt_drone_db = -28.0
	_emit_cue("BEAT08_STILLNESS_NEAR_SILENCE_HOLD", "AMBIENCE", {"target_drone_db": -28.0})


func transition_to_gameplay_ambience() -> void:
	_tgt_drone_db = -16.5
	_emit_cue("BEAT08_GAMEPLAY_AMBIENCE_HANDOFF", "TRANSITION", {})


func trigger_dialogue_cue(cue_id: String, text: String, delivery: String, is_fb3: bool) -> void:
	# Subdue ambience cleanly underneath loud vocal peaks so dialogue stays 100% intelligible
	_ducking_timer = 1.65
	var player := _voice_kavita_fb3 if is_fb3 else _voice_kavita_final
	var has_recording := (player != null and player.stream != null)
	if has_recording:
		player.play()
	dialogue_cue_fired.emit(cue_id, text, delivery, has_recording)
	_emit_cue(cue_id, "DIALOGUE", {
		"text": text,
		"delivery": delivery,
		"bus": "Voice",
		"voice_recording_present": has_recording,
	})


func _emit_cue(cue_id: String, category: String, meta: Dictionary) -> void:
	_cues_logged.append(cue_id)
	audio_cue_fired.emit(cue_id, category, meta)


func get_audio_summary() -> Dictionary:
	return {
		"loaded_sfx_count": _streams.size(),
		"buses_used": ["Ambience", "SFX", "Voice"],
		"crowd_spatial_anchors": _crowd_spatial_players.size(),
		"kavita_fb3_voice_present": _voice_kavita_fb3 != null and _voice_kavita_fb3.stream != null,
		"kavita_final_voice_present": _voice_kavita_final != null and _voice_kavita_final.stream != null,
		"peak_wind_gust_audio_db": peak_wind_gust_audio_db,
		"peak_scarf_audio_db": peak_scarf_audio_db,
		"footsteps_gravel_played": footsteps_gravel_played,
		"footsteps_stone_played": footsteps_stone_played,
		"jcut_prerolls_fired": jcut_prerolls_fired,
		"cues_fired_count": _cues_logged.size(),
	}
