shader_type spatial;
render_mode blend_mix, cull_back;

uniform vec4 base_color : source_color = vec4(0.026, 0.028, 0.034, 1.0);
uniform float roughness_val : hint_range(0.0, 1.0) = 0.88;
uniform vec3 reveal_origin = vec3(0.0, 0.025, 70.5);
uniform float reveal_radius = 0.0;
uniform float edge_softness = 2.8;
uniform float veil_opacity : hint_range(0.0, 1.0) = 1.0;

varying vec3 world_pos;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float value_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * value_noise(p);
		p *= 2.07;
		amp *= 0.5;
	}
	return v;
}

void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	float dist = length(world_pos.xz - reveal_origin.xz);
	float n = fbm(world_pos.xz * 0.42) * 2.1 - 1.05;
	float perturbed_dist = dist + n * min(edge_softness * 0.65, reveal_radius * 0.35 + 0.15);
	float mask = smoothstep(reveal_radius - edge_softness, reveal_radius + edge_softness * 0.45, perturbed_dist);
	// When reveal_radius is 0, keep full solid dark menu floor around the falling plate.
	float active_mask = mix(1.0, mask, clamp(reveal_radius * 1.5, 0.0, 1.0));
	float dither = (hash21(FRAGCOORD.xy) - 0.5) * 0.010;
	ALBEDO = base_color.rgb + vec3(dither);
	ROUGHNESS = roughness_val;
	METALLIC = 0.02;
	float alpha_val = clamp(active_mask * veil_opacity, 0.0, 1.0);
	if (alpha_val < 0.004) {
		discard;
	}
	ALPHA = alpha_val;
}
