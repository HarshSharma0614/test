extends Node3D
## ASHES AT 2:13 — Phase 1 Master Opening Cinematic Deterministic Timeline Director
## Implements all 8 canonical story beats, all 3 flashback triggers, all 21 required camera shots,
## deterministic 4-state environment switching, static blocking waypoints (no foot-sliding),
## and prepared audio/dialogue/animation/handoff signals without connecting to production gameplay.

const EnvCtrlScript := preload("res://assets/cutscenes/opening_cinematic/scripts/environment_state_controller.gd")

signal beat_started(beat_id: String, beat_name: String)
signal shot_changed(shot_index: int, shot_id: String, beat_id: String)
signal environment_state_changed(state_name: String)
signal flashback_triggered(order: int, trigger_anchor: String, env_state: String)
signal audio_cue_triggered(cue_id: String, beat_id: String, metadata: Dictionary)
signal dialogue_cue_triggered(cue_id: String, text: String, delivery: String, beat_id: String)
signal animation_cue_triggered(cue_id: String, waypoint_name: String, beat_id: String)
signal hand_contact_started(anchor_name: String, hold_seconds: float)
signal gameplay_handoff_requested(reason: String)

@export var auto_play: bool = false
@export var loop_playback: bool = false

const TOTAL_DURATION: float = 71.0
const HAND_CONTACT_TIME: float = 65.0
const HAND_HOLD_DURATION: float = 1.5 # Canonical 1-2 second hold
const FINAL_ARAV_SHOUT_TIME: float = 66.5
const GAMEPLAY_HANDOFF_TIME: float = 70.5

@onready var _camera: Camera3D = get_node_or_null("CinematicCamera") as Camera3D
@onready var _env_ctrl: Node3D = get_node_or_null("EnvironmentStateController") as Node3D
@onready var _exterior_root: Node3D = get_node_or_null("Environment_Exterior") as Node3D
@onready var _play_nameplate: Node3D = get_node_or_null("Beat01_PlayNameplate_TEMP_BLOCKOUT") as Node3D
@onready var _kavita_present: Node3D = get_node_or_null("Kavita_Present_Character") as Node3D
@onready var _suit_stage: Node3D = get_node_or_null("Beat07_SuitMemory_Staging") as Node3D
@onready var _hand_anchor: Marker3D = get_node_or_null("Story_Anchors_And_Waypoints/InnerEntrance_HandContactAnchor") as Marker3D

var current_time: float = 0.0
var current_shot_index: int = -1
var current_beat_id: String = ""
var _fired_events: Dictionary = {}
var _runtime_capture_done: bool = false

# 21 canonical camera shots covering Beats 01-08 and all 3 flashbacks.
# Character positions use discrete static blocking waypoints (zero root-sliding fake walk).
var _shots: Array[Dictionary] = [
	{
		"index": 1, "id": "shot_01_play_click_fall", "beat": "01", "beat_name": "PLAY_BUTTON_FALL_AND_NAMEPLATE_TRANSFORMATION",
		"start": 0.0, "end": 2.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-3.77, 3.72, 65.15), "cam_to": Vector3(-3.77, 2.55, 65.05),
		"look_from": Vector3(-3.77, 3.65, 62.74), "look_to": Vector3(-3.77, 2.38, 62.74), "fov": 38.0,
		"play_fall_from": 0.0, "play_fall_to": 1.0, "play_plate_from": 0.0, "play_plate_to": 0.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 2, "id": "shot_02_fallen_play_angle2", "beat": "01", "beat_name": "PLAY_BUTTON_FALL_AND_NAMEPLATE_TRANSFORMATION",
		"start": 2.5, "end": 4.8, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-2.15, 2.48, 64.55), "cam_to": Vector3(-2.35, 2.44, 64.65),
		"look_from": Vector3(-3.77, 2.35, 62.74), "look_to": Vector3(-3.77, 2.35, 62.74), "fov": 36.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 0.0, "play_plate_to": 0.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 3, "id": "shot_03_play_to_nameplate", "beat": "01", "beat_name": "PLAY_BUTTON_FALL_AND_NAMEPLATE_TRANSFORMATION",
		"start": 4.8, "end": 8.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-2.55, 2.42, 64.80), "cam_to": Vector3(-3.35, 2.42, 65.25),
		"look_from": Vector3(-3.77, 2.35, 62.74), "look_to": Vector3(-3.77, 2.35, 62.74), "fov": 36.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 0.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 4, "id": "shot_04_slow_house_reveal", "beat": "01", "beat_name": "PLAY_BUTTON_FALL_AND_NAMEPLATE_TRANSFORMATION",
		"start": 8.5, "end": 12.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-3.35, 2.65, 65.8), "cam_to": Vector3(-2.4, 5.2, 68.0),
		"look_from": Vector3(-3.0, 2.6, 62.5), "look_to": Vector3(0.0, 5.2, 10.0), "fov": 44.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 5, "id": "shot_05_wide_property_open_gate", "beat": "02", "beat_name": "HOUSE_REVEAL_AND_OPEN_OUTER_BOUNDARY_GATE",
		"start": 12.5, "end": 16.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-2.4, 5.2, 68.0), "cam_to": Vector3(2.2, 5.0, 77.5),
		"look_from": Vector3(0.0, 4.8, 16.0), "look_to": Vector3(0.0, 4.2, 22.0), "fov": 45.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 6, "id": "shot_06_kavita_at_outer_gate", "beat": "02", "beat_name": "HOUSE_REVEAL_AND_OPEN_OUTER_BOUNDARY_GATE",
		"start": 16.5, "end": 19.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(2.4, 1.55, 67.6), "cam_to": Vector3(2.1, 1.62, 67.1),
		"look_from": Vector3(0.0, 1.35, 61.5), "look_to": Vector3(0.0, 1.4, 60.5), "fov": 40.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.0, 0.022, 64.2), "kavita_look": Vector3(0.0, 0.022, 50.0),
		"waypoint": "WP_00_OuterGateStart",
	},
	{
		"index": 7, "id": "shot_07_kavita_entering_angles", "beat": "03", "beat_name": "KAVITA_ENTERS_THROUGH_OPEN_BOUNDARY_GATE",
		"start": 19.5, "end": 26.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-4.2, 2.0, 56.5), "cam_to": Vector3(2.2, 1.85, 58.6),
		"look_from": Vector3(0.0, 1.25, 61.2), "look_to": Vector3(-0.6, 1.35, 52.0), "fov": 42.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-0.4, 0.022, 56.8), "kavita_look": Vector3(-0.6, 0.022, 46.0),
		"waypoint": "WP_02_DrivewaySouth",
	},
	{
		"index": 8, "id": "shot_08_burned_tree_close", "beat": "04", "beat_name": "FIRST_FLASHBACK_BURNED_TREE_ACTIVE_HOUSE_FIRE",
		"start": 26.5, "end": 29.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(0.9, 1.85, 51.8), "cam_to": Vector3(0.4, 1.88, 51.1),
		"look_from": Vector3(-6.4, 2.1, 47.2), "look_to": Vector3(-7.2, 2.2, 47.2), "fov": 40.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-1.6, 0.022, 48.2), "kavita_look": Vector3(-7.4, 0.0, 47.2),
		"waypoint": "WP_03_BurnedTreeStop",
	},
	{
		"index": 9, "id": "shot_09_flashback1_burning_house", "beat": "04", "beat_name": "FIRST_FLASHBACK_BURNED_TREE_ACTIVE_HOUSE_FIRE",
		"start": 29.5, "end": 34.5, "state": EnvCtrlScript.EnvState.FLASHBACK_1_ACTIVE_HOUSE_FIRE,
		"cam_from": Vector3(-14.5, 6.2, 44.0), "cam_to": Vector3(-10.5, 5.8, 38.0),
		"look_from": Vector3(0.0, 6.4, 8.0), "look_to": Vector3(0.0, 6.6, 6.5), "fov": 46.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": false, "kavita_pos": Vector3(-1.6, 0.022, 48.2), "kavita_look": Vector3(-7.4, 0.0, 47.2),
		"waypoint": "WP_03_BurnedTreeStop",
	},
	{
		"index": 10, "id": "shot_10_return_present_post_tree", "beat": "04", "beat_name": "FIRST_FLASHBACK_BURNED_TREE_ACTIVE_HOUSE_FIRE",
		"start": 34.5, "end": 37.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-2.1, 2.15, 43.8), "cam_to": Vector3(-2.5, 2.1, 42.8),
		"look_from": Vector3(-5.0, 1.5, 36.5), "look_to": Vector3(-5.5, 1.5, 34.5), "fov": 42.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-5.2, 0.018, 39.5), "kavita_look": Vector3(-6.8, 0.018, 33.8),
		"waypoint": "WP_04_TurnaroundWest",
	},
	{
		"index": 11, "id": "shot_11_burned_bench_discovery", "beat": "05", "beat_name": "SECOND_FLASHBACK_BURNED_BENCH_ACTIVE_BENCH_FIRE",
		"start": 37.5, "end": 40.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-5.0, 1.75, 36.8), "cam_to": Vector3(-5.3, 1.65, 36.3),
		"look_from": Vector3(-10.4, 0.72, 33.6), "look_to": Vector3(-10.8, 0.65, 33.6), "fov": 40.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-6.8, 0.018, 33.8), "kavita_look": Vector3(-10.8, 0.0, 33.6),
		"waypoint": "WP_05_BurnedBenchStop",
	},
	{
		"index": 12, "id": "shot_12_flashback2_burning_bench", "beat": "05", "beat_name": "SECOND_FLASHBACK_BURNED_BENCH_ACTIVE_BENCH_FIRE",
		"start": 40.5, "end": 45.5, "state": EnvCtrlScript.EnvState.FLASHBACK_2_ACTIVE_BENCH_FIRE,
		"cam_from": Vector3(-7.4, 1.35, 35.6), "cam_to": Vector3(-7.9, 1.45, 34.9),
		"look_from": Vector3(-10.8, 0.75, 33.6), "look_to": Vector3(-10.8, 0.80, 33.6), "fov": 38.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": false, "kavita_pos": Vector3(-6.8, 0.018, 33.8), "kavita_look": Vector3(-10.8, 0.0, 33.6),
		"waypoint": "WP_05_BurnedBenchStop",
	},
	{
		"index": 13, "id": "shot_13_return_present_post_bench", "beat": "05", "beat_name": "SECOND_FLASHBACK_BURNED_BENCH_ACTIVE_BENCH_FIRE",
		"start": 45.5, "end": 48.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(3.2, 2.35, 24.8), "cam_to": Vector3(2.8, 2.32, 23.8),
		"look_from": Vector3(-0.6, 2.1, 13.5), "look_to": Vector3(-0.4, 2.2, 10.5), "fov": 42.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-0.8, 0.926, 20.5), "kavita_look": Vector3(0.0, 1.16, 6.0),
		"waypoint": "WP_07_ForecourtMid",
	},
	{
		"index": 14, "id": "shot_14_inner_burned_entrance", "beat": "06", "beat_name": "APPROACH_INNER_BURNED_ENTRANCE_AND_BROKEN_PHOTO_FRAME",
		"start": 48.5, "end": 51.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-1.18, 2.2, 10.1), "cam_to": Vector3(-0.98, 2.15, 9.55),
		"look_from": Vector3(0.05, 2.1, 5.7), "look_to": Vector3(0.05, 2.05, 5.7), "fov": 44.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-0.18, 1.16, 7.65), "kavita_look": Vector3(0.32, 1.162, 6.68),
		"waypoint": "WP_09_PhotoDiscovery",
	},
	{
		"index": 15, "id": "shot_15_broken_photo_frame_closeup", "beat": "06", "beat_name": "APPROACH_INNER_BURNED_ENTRANCE_AND_BROKEN_PHOTO_FRAME",
		"start": 51.5, "end": 54.2, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(0.05, 1.56, 7.36), "cam_to": Vector3(0.14, 1.52, 7.26),
		"look_from": Vector3(0.32, 1.18, 6.68), "look_to": Vector3(0.32, 1.18, 6.68), "fov": 34.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-0.35, 1.16, 7.85), "kavita_look": Vector3(0.32, 1.162, 6.68),
		"waypoint": "WP_09_PhotoDiscovery",
	},
	{
		"index": 16, "id": "shot_16_temp_photo_image_view", "beat": "06", "beat_name": "APPROACH_INNER_BURNED_ENTRANCE_AND_BROKEN_PHOTO_FRAME",
		"start": 54.2, "end": 56.8, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(0.32, 1.68, 6.92), "cam_to": Vector3(0.32, 1.58, 6.86),
		"look_from": Vector3(0.32, 1.165, 6.68), "look_to": Vector3(0.32, 1.165, 6.68), "fov": 32.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(-0.35, 1.16, 7.85), "kavita_look": Vector3(0.32, 1.162, 6.68),
		"waypoint": "WP_09_PhotoDiscovery",
	},
	{
		"index": 17, "id": "shot_17_flashback3_suit_memory", "beat": "07", "beat_name": "THIRD_FLASHBACK_KAVITA_IN_SUIT_CRYING_AND_SHOUTING_ARAV",
		"start": 56.8, "end": 62.3, "state": EnvCtrlScript.EnvState.FLASHBACK_3_KAVITA_SUIT_MEMORY,
		"cam_from": Vector3(0.0, 1.42, -87.35), "cam_to": Vector3(0.0, 1.44, -87.85),
		"look_from": Vector3(0.0, 1.32, -90.0), "look_to": Vector3(0.0, 1.34, -90.0), "fov": 36.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": false, "kavita_pos": Vector3(0.18, 1.16, 6.28), "kavita_look": Vector3(0.18, 1.16, 5.66),
		"waypoint": "WP_10_InnerEntranceContact",
	},
	{
		"index": 18, "id": "shot_18_flashback3_return_present", "beat": "07", "beat_name": "THIRD_FLASHBACK_KAVITA_IN_SUIT_CRYING_AND_SHOUTING_ARAV",
		"start": 62.3, "end": 64.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-1.6, 2.2, 8.6), "cam_to": Vector3(-1.35, 2.22, 8.2),
		"look_from": Vector3(0.18, 2.15, 5.75), "look_to": Vector3(0.18, 2.2, 5.70), "fov": 40.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.18, 1.16, 6.28), "kavita_look": Vector3(0.18, 1.16, 5.66),
		"waypoint": "WP_10_InnerEntranceContact",
	},
	{
		"index": 19, "id": "shot_19_hand_touch_inner_entrance", "beat": "08", "beat_name": "PRESENT_DAY_HAND_CONTACT_HOLD_AND_FINAL_LOUD_ARAV_SHOUT",
		"start": 64.5, "end": 66.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(1.55, 2.28, 7.15), "cam_to": Vector3(1.42, 2.28, 7.05),
		"look_from": Vector3(0.24, 2.28, 5.70), "look_to": Vector3(0.28, 2.30, 5.68), "fov": 38.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.18, 1.16, 6.28), "kavita_look": Vector3(0.18, 1.16, 5.66),
		"waypoint": "WP_10_InnerEntranceContact",
	},
	{
		"index": 20, "id": "shot_20_final_arav_call_framing", "beat": "08", "beat_name": "PRESENT_DAY_HAND_CONTACT_HOLD_AND_FINAL_LOUD_ARAV_SHOUT",
		"start": 66.5, "end": 69.5, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(-1.45, 2.38, 7.85), "cam_to": Vector3(-1.3, 2.42, 7.65),
		"look_from": Vector3(0.15, 2.25, 5.95), "look_to": Vector3(0.18, 2.32, 5.80), "fov": 38.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.18, 1.16, 6.28), "kavita_look": Vector3(0.18, 1.16, 5.66),
		"waypoint": "WP_10_InnerEntranceContact",
	},
	{
		"index": 21, "id": "shot_21_gameplay_handoff_marker", "beat": "08", "beat_name": "PRESENT_DAY_HAND_CONTACT_HOLD_AND_FINAL_LOUD_ARAV_SHOUT",
		"start": 69.5, "end": 71.0, "state": EnvCtrlScript.EnvState.PRESENT_DAY_BURNED_AFTERMATH,
		"cam_from": Vector3(0.18, 2.62, 7.45), "cam_to": Vector3(0.18, 2.65, 7.15),
		"look_from": Vector3(0.18, 2.38, 5.65), "look_to": Vector3(0.18, 2.40, 5.60), "fov": 44.0,
		"play_fall_from": 1.0, "play_fall_to": 1.0, "play_plate_from": 1.0, "play_plate_to": 1.0,
		"kavita_visible": true, "kavita_pos": Vector3(0.18, 1.16, 6.28), "kavita_look": Vector3(0.18, 1.16, 5.66),
		"waypoint": "WP_10_InnerEntranceContact",
	},
]

# Deterministic cue event schedule (audio, dialogue, flashback triggers, hand contact, handoff).
var _timed_events: Array[Dictionary] = [
	{ "time": 0.05, "type": "audio", "id": "SFX_PLAY_CLICK", "beat": "01" },
	{ "time": 0.25, "type": "audio", "id": "SFX_PLAY_FALL_WHOOSH", "beat": "01" },
	{ "time": 2.35, "type": "audio", "id": "SFX_PLAY_GROUNDED_IMPACT", "beat": "01" },
	{ "time": 4.90, "type": "audio", "id": "SFX_NAMEPLATE_MECHANICAL_TRANSFORM", "beat": "01" },
	{ "time": 8.50, "type": "audio", "id": "MUS_REVEAL_SOFT_SWELL_AND_ESTATE_DRONE", "beat": "01" },
	{ "time": 12.60, "type": "audio", "id": "AMB_PRESENT_ESTATE_WIND_AND_DRONE", "beat": "02" },
	{ "time": 19.60, "type": "anim", "id": "ANIM_KAVITA_WALK_SLOW_START_PENDING_V03", "beat": "03", "waypoint": "WP_01_GateThreshold" },
	{ "time": 19.65, "type": "audio", "id": "SFX_FOOTSTEPS_GRAVEL_DELIBERATE", "beat": "03" },
	{ "time": 26.60, "type": "anim", "id": "ANIM_KAVITA_PAUSE_LOOK_BURNED_TREE_PENDING_V03", "beat": "04", "waypoint": "WP_03_BurnedTreeStop" },
	{ "time": 29.40, "type": "audio", "id": "SFX_TRANSITION_WHOOSH_INTO_FLASHBACK_1", "beat": "04" },
	{ "time": 29.50, "type": "flashback", "order": 1, "anchor": "BurnedTree_TriggerAnchor", "env_state": "FLASHBACK_1_ACTIVE_HOUSE_FIRE", "beat": "04" },
	{ "time": 29.55, "type": "audio", "id": "SFX_FB1_ACTIVE_HOUSE_FIRE_ROAR_AND_DISTINCT_CROWD_SHOUTS", "beat": "04" },
	{ "time": 34.50, "type": "audio", "id": "SFX_RETURN_PRESENT_SOUND_DROP_POST_FB1", "beat": "04" },
	{ "time": 37.60, "type": "anim", "id": "ANIM_KAVITA_PAUSE_LOOK_BURNED_BENCH_PENDING_V03", "beat": "05", "waypoint": "WP_05_BurnedBenchStop" },
	{ "time": 40.40, "type": "audio", "id": "SFX_TRANSITION_INTO_FLASHBACK_2", "beat": "05" },
	{ "time": 40.50, "type": "flashback", "order": 2, "anchor": "BurnedBench_TriggerAnchor", "env_state": "FLASHBACK_2_ACTIVE_BENCH_FIRE", "beat": "05" },
	{ "time": 40.55, "type": "audio", "id": "SFX_FB2_BURNING_BENCH_CRACKLE_CROWD_AND_FIRE_BRIGADE_SIREN", "beat": "05" },
	{ "time": 45.50, "type": "audio", "id": "SFX_RETURN_PRESENT_SIREN_RECEDE_POST_FB2", "beat": "05" },
	{ "time": 48.60, "type": "audio", "id": "SFX_PHOTO_DISCOVERY_FOOTSTEPS_STOP_GLASS_AMBIENCE", "beat": "06" },
	{ "time": 51.60, "type": "anim", "id": "ANIM_KAVITA_LOOK_DOWN_AT_PHOTO_PENDING_V03", "beat": "06", "waypoint": "WP_09_PhotoDiscovery" },
	{ "time": 56.80, "type": "flashback", "order": 3, "anchor": "PhotoFrame_DiscoveryAnchor", "env_state": "FLASHBACK_3_KAVITA_SUIT_MEMORY", "beat": "07" },
	{ "time": 56.85, "type": "audio", "id": "SFX_FB3_CLOSE_SOBS_AND_BROKEN_BREATHS", "beat": "07" },
	{ "time": 58.20, "type": "dialogue", "id": "DLG_FB3_ARAV_CALL_1", "text": "Arav! Arav!", "delivery": "LOUD_CRYING_GRIEF_AND_DISTRESS", "beat": "07" },
	{ "time": 60.40, "type": "dialogue", "id": "DLG_FB3_ARAV_CALL_2", "text": "Arav! Arav!", "delivery": "LOUD_CRYING_GRIEF_AND_DISTRESS_REPEATED", "beat": "07" },
	{ "time": 62.30, "type": "audio", "id": "SFX_RETURN_PRESENT_POST_FB3", "beat": "07" },
	{ "time": 65.00, "type": "hand_contact", "anchor": "InnerEntrance_HandContactAnchor", "hold_seconds": HAND_HOLD_DURATION, "beat": "08" },
	{ "time": 65.00, "type": "audio", "id": "SFX_HAND_CONTACT_BURNED_DOOR_AND_HOLD_SILENCE", "beat": "08" },
	{ "time": 66.50, "type": "dialogue", "id": "DLG_BEAT08_FINAL_ARAV_SHOUT", "text": "Arav!", "delivery": "LOUD_EMOTIONALLY_BROKEN_DEEP_SORROW_NOT_A_WHISPER", "beat": "08" },
	{ "time": 70.50, "type": "handoff", "reason": "OPENING_CINEMATIC_COMPLETE_PASS_CONTROL_TO_PLAYER", "beat": "08" },
]


func _ready() -> void:
	if _camera:
		_camera.current = true
	if _suit_stage:
		var suit_slot := _suit_stage.get_node_or_null("Kavita_Flashback_Suit_VisualSlot")
		if suit_slot and suit_slot.has_method("place_at_waypoint"):
			suit_slot.call("place_at_waypoint", _suit_stage.global_position, _suit_stage.global_position + Vector3(0.0, 0.0, 5.0))
	# Enable playback automatically when launched directly as a standalone scene (e.g. RUN_OPENING_CINEMATIC.bat),
	# while keeping headless/scripted QA runs (where current_scene != self) 100% manual & deterministic.
	if get_tree() and get_tree().current_scene == self:
		auto_play = true
	seek_to_time(0.0)


func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventKey) or not event.pressed or event.echo:
		return
	var key_ev := event as InputEventKey
	if key_ev.keycode == KEY_SPACE:
		auto_play = not auto_play
	elif key_ev.keycode == KEY_R:
		_fired_events.clear()
		auto_play = true
		seek_to_time(0.0)
	elif key_ev.keycode == KEY_RIGHT:
		var next_shot := clampi(current_shot_index + 1, 1, _shots.size())
		jump_to_shot(next_shot, 0.05)
	elif key_ev.keycode == KEY_LEFT:
		var prev_shot := clampi(current_shot_index - 1, 1, _shots.size())
		jump_to_shot(prev_shot, 0.05)


func _process(delta: float) -> void:
	if not auto_play:
		return
	var next_t := current_time + delta
	if next_t > TOTAL_DURATION:
		if loop_playback:
			_fired_events.clear()
			next_t = 0.0
		else:
			next_t = TOTAL_DURATION
			auto_play = false
	seek_to_time(next_t)
	if not _runtime_capture_done and current_time >= 16.6:
		var cap_path := OS.get_environment("ASHES_CINEMATIC_CAPTURE_PATH")
		if not cap_path.is_empty():
			_runtime_capture_done = true
			var img := get_viewport().get_texture().get_image()
			if img and img.save_png(cap_path) == OK:
				print("[OPENING_CINEMATIC] Saved live Vulkan runtime screenshot: %s (%dx%d)" % [cap_path, img.get_width(), img.get_height()])


func get_shot_count() -> int:
	return _shots.size()


func get_shot_definition(shot_index_1_based: int) -> Dictionary:
	var idx := shot_index_1_based - 1
	if idx < 0 or idx >= _shots.size():
		return {}
	return _shots[idx]


func jump_to_shot(shot_index_1_based: int, normalized_progress: float = 0.5) -> bool:
	var shot := get_shot_definition(shot_index_1_based)
	if shot.is_empty():
		return false
	var s_start: float = float(shot["start"])
	var s_end: float = float(shot["end"])
	var t := lerpf(s_start, s_end, clampf(normalized_progress, 0.0, 1.0))
	# Reset event firing if jumping backward so deterministic inspection replays events accurately.
	if t < current_time:
		_fired_events.clear()
	seek_to_time(t)
	return true


func seek_to_time(t: float) -> void:
	current_time = clampf(t, 0.0, TOTAL_DURATION)
	var active_shot: Dictionary = _shots[_shots.size() - 1]
	for sh in _shots:
		if current_time >= float(sh["start"]) and current_time < float(sh["end"]):
			active_shot = sh
			break

	var s_idx: int = int(active_shot["index"])
	var s_beat: String = str(active_shot["beat"])
	var s_start: float = float(active_shot["start"])
	var s_end: float = float(active_shot["end"])
	var local_t := clampf((current_time - s_start) / maxf(0.0001, s_end - s_start), 0.0, 1.0)
	var smooth_t := smoothstep(0.0, 1.0, local_t)

	if s_beat != current_beat_id:
		current_beat_id = s_beat
		beat_started.emit(s_beat, str(active_shot["beat_name"]))

	if s_idx != current_shot_index:
		current_shot_index = s_idx
		shot_changed.emit(s_idx, str(active_shot["id"]), s_beat)

	# 1. Deterministic environment state switching
	if _env_ctrl and _env_ctrl.has_method("apply_state"):
		var target_state: int = int(active_shot["state"])
		if int(_env_ctrl.get("current_state")) != target_state:
			_env_ctrl.call("apply_state", target_state)
			environment_state_changed.emit(EnvCtrlScript.state_to_string(target_state))

	# 2. Beat 01 PLAY button fall & nameplate transformation state
	if _play_nameplate and _play_nameplate.has_method("set_beat01_state"):
		var p_fall := lerpf(float(active_shot["play_fall_from"]), float(active_shot["play_fall_to"]), local_t)
		var p_plate := lerpf(float(active_shot["play_plate_from"]), float(active_shot["play_plate_to"]), local_t)
		_play_nameplate.call("set_beat01_state", p_fall, p_plate)

	# 3. Present-day Kavita static blocking waypoint placement (no foot sliding)
	if _kavita_present:
		_kavita_present.visible = bool(active_shot["kavita_visible"])
		if _kavita_present.visible and _kavita_present.has_method("place_at_waypoint"):
			_kavita_present.call("place_at_waypoint", active_shot["kavita_pos"] as Vector3, active_shot["kavita_look"] as Vector3)

	# 4. Camera framing
	if _camera:
		_camera.current = true
		_camera.fov = float(active_shot["fov"])
		var cam_pos: Vector3 = (active_shot["cam_from"] as Vector3).lerp(active_shot["cam_to"] as Vector3, smooth_t)
		var look_pos: Vector3 = (active_shot["look_from"] as Vector3).lerp(active_shot["look_to"] as Vector3, smooth_t)
		_camera.global_position = cam_pos
		_camera.look_at(look_pos, Vector3.UP)

	# 5. Fire deterministic timed cue events up to current_time
	for i in range(_timed_events.size()):
		if _fired_events.has(i):
			continue
		var ev: Dictionary = _timed_events[i]
		if current_time >= float(ev["time"]):
			_fired_events[i] = true
			var etype: String = str(ev["type"])
			if etype == "audio":
				audio_cue_triggered.emit(str(ev["id"]), str(ev["beat"]), ev)
			elif etype == "dialogue":
				dialogue_cue_triggered.emit(str(ev["id"]), str(ev["text"]), str(ev["delivery"]), str(ev["beat"]))
			elif etype == "anim":
				animation_cue_triggered.emit(str(ev["id"]), str(ev.get("waypoint", "")), str(ev["beat"]))
			elif etype == "flashback":
				flashback_triggered.emit(int(ev["order"]), str(ev["anchor"]), str(ev["env_state"]))
			elif etype == "hand_contact":
				hand_contact_started.emit(str(ev["anchor"]), float(ev["hold_seconds"]))
			elif etype == "handoff":
				gameplay_handoff_requested.emit(str(ev["reason"]))


# Pass-through preservation of all existing Opening_Flashback exterior camera presets.
func get_exterior_presets() -> Array[String]:
	if _exterior_root and _exterior_root.has_method("get_preview_presets"):
		return _exterior_root.call("get_preview_presets")
	return []


func set_exterior_preset(preset_name: String) -> bool:
	if _exterior_root == null or not _exterior_root.has_method("set_preview_preset"):
		return false
	auto_play = false
	if _camera:
		_camera.current = false
	return bool(_exterior_root.call("set_preview_preset", preset_name))
