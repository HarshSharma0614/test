extends OmniLight3D
## Multi-frequency organic firelight flicker optimized for Godot 4.6.1 Forward Mobile.

@export var base_energy: float = 4.2
@export var flicker_amplitude: float = 1.15
@export var flicker_speed: float = 6.8
@export var phase_offset: float = 0.0

var _elapsed: float = 0.0


func _process(delta: float) -> void:
	_elapsed += delta * flicker_speed
	var t := _elapsed + phase_offset
	var wave := (
		sin(t * 1.7) * 0.45
		+ sin(t * 3.9 + 1.3) * 0.30
		+ sin(t * 7.3 + 2.7) * 0.25
	)
	light_energy = maxf(0.4, base_energy + wave * flicker_amplitude)
