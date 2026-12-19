shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

uniform sampler2D grass_tex : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D soil_tex : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D cobble_tex : source_color, filter_linear_mipmap, repeat_enable;
uniform float detail_uv_scale = 0.16;
uniform float macro_uv_scale = 0.025;
uniform float roughness_base : hint_range(0.0, 1.0) = 0.92;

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

void vertex() {
	vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	// Keep the mansion footprint, forecourt, turnaround, driveway, and main road completely flat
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

	vec3 grass = texture(grass_tex, uv_detail).rgb;
	vec3 grass_var = texture(grass_tex, uv_detail * 0.37 + vec2(0.41, 0.19)).rgb;
	grass = mix(grass, grass_var, 0.42);

	vec3 soil = texture(soil_tex, uv_detail * 0.85).rgb;
	vec3 gravel = texture(cobble_tex, uv_detail * 1.15).rgb;

	float macro_n = value_noise(uv_macro * 3.5);
	float patch_n = value_noise(uv_macro * 9.0 + vec2(11.3, 4.7));

	// Natural soil/ash darkening near mansion perimeter
	float dx_mansion = max(0.0, abs(world_pos.x) - 36.0);
	float dz_mansion = max(0.0, max(-24.0 - world_pos.z, world_pos.z - 25.0));
	float mansion_dist = length(vec2(dx_mansion, dz_mansion));
	float scorch_soil_mask = 1.0 - smoothstep(0.0, 11.0, mansion_dist);

	// Gravel/soil shoulders along driveway (X ~ 0, Z in [22, 72]) and main road (Z ~ 75.5)
	float drive_band = (1.0 - smoothstep(4.2, 8.2, abs(world_pos.x))) * smoothstep(20.0, 25.0, world_pos.z) * (1.0 - smoothstep(69.0, 74.0, world_pos.z));
	float road_shoulder = 1.0 - smoothstep(4.8, 9.2, abs(world_pos.z - 75.5));
	float turn_ring = 1.0 - smoothstep(10.8, 14.5, length(world_pos.xz - vec2(0.0, 34.0)));
	float gravel_mask = clamp(max(drive_band, max(road_shoulder, turn_ring)), 0.0, 1.0);

	// Blend grass -> patchy soil -> gravel shoulders
	float natural_soil = smoothstep(0.46, 0.78, macro_n * 0.65 + patch_n * 0.35) * 0.55;
	vec3 ground = mix(grass * vec3(0.46, 0.54, 0.40), soil * vec3(0.48, 0.43, 0.38), clamp(natural_soil + scorch_soil_mask * 0.65, 0.0, 0.9));
	ground = mix(ground, mix(soil, gravel, 0.55) * vec3(0.42, 0.39, 0.36), gravel_mask * 0.85);

	// Subtle ash soot tint right around the burning structure
	ground *= mix(1.0, 0.68, scorch_soil_mask * 0.7);

	ALBEDO = ground;
	ROUGHNESS = mix(roughness_base, 0.97, scorch_soil_mask * 0.5 + gravel_mask * 0.3);
	SPECULAR = 0.14;
}
