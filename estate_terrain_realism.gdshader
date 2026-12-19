shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

// ASHES AT 2:13 — Non-Destructive Nocturnal Visual-Realism Estate Terrain Shader
// Replaces bright saturated daytime lawn green with desaturated, ash-dusted nocturnal damp turf,
// organic soil/gravel shoulder blending, subtle macro-weathering variation (zero visible tiling),
// and micro-surface normal relief that catches cool moonlight and warm flashback fire bounce.

uniform sampler2D grass_tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D soil_tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D cobble_tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float detail_uv_scale = 0.16;
uniform float macro_uv_scale = 0.024;
uniform float roughness_base : hint_range(0.0, 1.0) = 0.91;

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

float fbm3(vec2 p) {
	mat2 rot = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80));
	float v = 0.0;
	float a = 0.52;
	for (int i = 0; i < 3; i++) {
		v += a * value_noise(p);
		p = rot * p * 2.08 + vec2(7.3, -5.1);
		a *= 0.48;
	}
	return v;
}

void vertex() {
	vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	// Preserve exact flat footprint for mansion, forecourt, turnaround, driveway, and main road
	float in_mansion_x = smoothstep(38.0, 62.0, abs(wp.x));
	float in_mansion_z = smoothstep(-28.0, -52.0, wp.z) + smoothstep(82.0, 110.0, wp.z);
	float outside_road_band = smoothstep(10.0, 26.0, abs(wp.x)) * (1.0 - smoothstep(66.0, 86.0, wp.z) * (1.0 - smoothstep(82.0, 102.0, wp.z)));
	float flat_mask = clamp(max(in_mansion_x, in_mansion_z) * clamp(outside_road_band + step(86.0, wp.z) + step(wp.z, -30.0), 0.0, 1.0), 0.0, 1.0);
	float hill = (value_noise(wp.xz * 0.022) - 0.35) * 3.8 + (value_noise(wp.xz * 0.065) - 0.5) * 0.9;
	VERTEX.y += max(-0.25, hill) * flat_mask;
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 uv_detail = world_pos.xz * detail_uv_scale;
	vec2 uv_macro = world_pos.xz * macro_uv_scale;

	// Dual rotated UV lookup eliminates repeating grass/soil tile seams
	mat2 r_uv = mat2(vec2(0.766, 0.642), vec2(-0.642, 0.766));
	vec3 grass_a = texture(grass_tex, uv_detail).rgb;
	vec3 grass_b = texture(grass_tex, r_uv * (uv_detail * 0.41) + vec2(0.37, 0.61)).rgb;
	vec3 grass_raw = mix(grass_a, grass_b, 0.48);

	// Desaturate vivid daytime green into restrained, readable nocturnal damp olive-slate grass
	float g_luma = dot(grass_raw, vec3(0.299, 0.587, 0.114));
	vec3 grass_muted = mix(vec3(g_luma), grass_raw, 0.46) * vec3(0.46, 0.52, 0.43);

	vec3 soil_a = texture(soil_tex, uv_detail * 0.78).rgb;
	vec3 soil_b = texture(soil_tex, r_uv * (uv_detail * 0.33) + vec2(0.19, 0.73)).rgb;
	vec3 soil = mix(soil_a, soil_b, 0.45) * vec3(0.46, 0.41, 0.37);

	vec3 gravel = texture(cobble_tex, uv_detail * 1.12).rgb * vec3(0.48, 0.46, 0.45);

	float macro_n = fbm3(uv_macro * 3.4);
	float patch_n = fbm3(uv_macro * 10.5 + vec2(11.3, 4.7));
	float ash_dust = smoothstep(0.54, 0.84, fbm3(world_pos.xz * 0.12 + vec2(-4.2, 8.9)));

	// Natural soot/ash soil darkening near burned mansion perimeter & burned tree / bench zones
	float dx_mansion = max(0.0, abs(world_pos.x) - 36.0);
	float dz_mansion = max(0.0, max(-24.0 - world_pos.z, world_pos.z - 25.0));
	float mansion_dist = length(vec2(dx_mansion, dz_mansion));
	float scorch_soil_mask = 1.0 - smoothstep(0.0, 14.0, mansion_dist);
	float tree_scorch = 1.0 - smoothstep(1.2, 6.2, length(world_pos.xz - vec2(-7.4, 47.2)));
	float bench_scorch = 1.0 - smoothstep(1.0, 5.4, length(world_pos.xz - vec2(-10.8, 33.6)));
	float total_scorch = clamp(max(scorch_soil_mask, max(tree_scorch * 0.85, bench_scorch * 0.80)), 0.0, 1.0);

	// Gravel/soil shoulders along driveway, turnaround ring, and main country road
	float drive_band = (1.0 - smoothstep(3.8, 7.6, abs(world_pos.x))) * smoothstep(20.0, 25.0, world_pos.z) * (1.0 - smoothstep(69.0, 74.0, world_pos.z));
	float road_shoulder = 1.0 - smoothstep(4.8, 9.4, abs(world_pos.z - 75.5));
	float turn_ring = 1.0 - smoothstep(10.8, 14.8, length(world_pos.xz - vec2(0.0, 34.0)));
	float gravel_mask = clamp(max(drive_band, max(road_shoulder, turn_ring)), 0.0, 1.0);

	// Blend damp muted grass -> dry soil patches -> gravel shoulders -> charred ash perimeter
	float natural_soil = smoothstep(0.42, 0.74, macro_n * 0.62 + patch_n * 0.38) * 0.68;
	vec3 ground = mix(grass_muted, soil, clamp(natural_soil + total_scorch * 0.72, 0.0, 0.92));
	ground = mix(ground, mix(soil, gravel, 0.56), gravel_mask * 0.86);

	// Subtle ash & soot mottling (genuine charred-earth look, never pure solid black)
	vec3 ash_tone = vec3(0.11, 0.11, 0.12);
	ground = mix(ground, ash_tone, clamp(total_scorch * 0.45 + ash_dust * 0.16 * (0.35 + total_scorch), 0.0, 0.62));
	ground *= (0.86 + 0.24 * macro_n);

	// Micro-bump roughness & normal perturbation via screen-space derivatives
	float h_micro = value_noise(world_pos.xz * 2.8) * 0.55 + value_noise(world_pos.xz * 7.5) * 0.45;
	vec3 d_world = vec3(dFdx(h_micro), 0.0, dFdy(h_micro));
	NORMAL = normalize(NORMAL - (VIEW_MATRIX * vec4(d_world * 0.16, 0.0)).xyz);

	ALBEDO = ground;
	ROUGHNESS = clamp(mix(roughness_base, 0.97, total_scorch * 0.45 + gravel_mask * 0.25) - (1.0 - macro_n) * 0.08, 0.80, 0.98);
	SPECULAR = 0.15;
}
