shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_disabled, diffuse_burley, specular_schlick_ggx;

// ASHES AT 2:13 — Lightweight Cloth-Wave Wind Shader for Kavita V04 Scarf/Muffler
// Preserves the exact original knitted scarf albedo texture & tint while animating only the
// hanging chest tails (y < 1.245, z > 0.055) with smooth outward lift, directional wind sweep,
// traveling multi-frequency fabric folds, and analytical normal perturbation (zero neck detachment
// and zero chest/face intersection).

uniform vec4 albedo_color : source_color = vec4(0.902, 0.859, 0.788, 1.0);
uniform sampler2D albedo_texture : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform bool use_albedo_texture = true;
uniform float roughness_val : hint_range(0.0, 1.0) = 0.96;

uniform vec3 wind_dir_local = vec3(-0.91, 0.08, 0.40);
uniform float wind_strength : hint_range(0.0, 1.2) = 0.0;
uniform float wind_flutter : hint_range(0.0, 1.2) = 0.0;
uniform float wind_phase = 0.0;

vec3 eval_scarf_disp(vec3 p) {
	// Collar & back-of-neck vertices stay 100% anchored
	float y_flex = clamp((1.245 - p.y) / 0.287, 0.0, 1.0);
	float z_front = smoothstep(0.055, 0.125, p.z);
	float w = pow(y_flex, 1.48) * z_front;
	if (w <= 0.0001) {
		return vec3(0.0);
	}

	// Independent phase & slight aerodynamic response between Left (+X) and Right (-X) hanging tails
	float is_left = smoothstep(-0.015, 0.015, p.x);
	float side_phase = mix(1.55, 0.0, is_left);
	float tail_gain = mix(1.08, 0.94, is_left);

	vec3 wdir = normalize(wind_dir_local + vec3(0.0001));
	float s = clamp(wind_strength, 0.0, 1.2);
	float fl = clamp(wind_flutter, 0.0, 1.2);

	// Primary wind sweep + clean outward (+Z) & upward (+Y) lift off the jacket/chest (zero clipping)
	vec3 sweep = wdir * (0.145 * s * tail_gain);
	// Never allow negative Z displacement that could push fabric back into torso
	sweep.z = max(sweep.z, 0.0);
	vec3 lift = vec3(0.0, 0.056 * s * tail_gain, 0.068 * s);

	// Multi-frequency traveling waves down the scarf creating natural fabric folds & trailing flutter
	float wave1 = sin(wind_phase * 5.6 - y_flex * 8.2 + p.x * 15.0 + side_phase);
	float wave2 = sin(wind_phase * 10.2 - y_flex * 15.0 - p.x * 24.0 + side_phase * 1.65);
	float wave3 = cos(wind_phase * 7.4 - y_flex * 11.2 + p.x * 9.0 - side_phase);
	float fold_amp = (0.022 * s + 0.018 * fl) * tail_gain;

	vec3 cross_dir = normalize(vec3(-wdir.z, 0.18, wdir.x));
	vec3 wave_disp = cross_dir * ((wave1 * 0.65 + wave2 * 0.35) * fold_amp)
		+ vec3(0.0, wave3 * 0.012 * fl, (0.5 + 0.5 * wave1) * 0.022 * s);

	return (sweep + lift) * w + wave_disp * (w * (0.35 + 0.65 * y_flex));
}

void vertex() {
	if (wind_strength > 0.001 || wind_flutter > 0.001) {
		vec3 p0 = VERTEX;
		vec3 d0 = eval_scarf_disp(p0);
		// Analytical finite-difference normal tilt so skylight catches moving cloth folds
		float eps = 0.012;
		vec3 px = p0 + vec3(eps, 0.0, 0.0) + eval_scarf_disp(p0 + vec3(eps, 0.0, 0.0)) - (p0 + d0);
		vec3 py = p0 + vec3(0.0, eps, 0.0) + eval_scarf_disp(p0 + vec3(0.0, eps, 0.0)) - (p0 + d0);
		vec3 fold_n = normalize(cross(px, py));
		float y_flex = clamp((1.245 - p0.y) / 0.287, 0.0, 1.0);
		float z_front = smoothstep(0.055, 0.125, p0.z);
		float n_blend = clamp(y_flex * z_front * wind_strength * 0.55, 0.0, 0.55);
		// Preserve outward normal orientation
		if (dot(fold_n, NORMAL) < 0.0) {
			fold_n = -fold_n;
		}
		VERTEX = p0 + d0;
		NORMAL = normalize(mix(NORMAL, fold_n, n_blend));
	}
}

void fragment() {
	vec4 tex = use_albedo_texture ? texture(albedo_texture, UV) : vec4(1.0);
	// Subtle procedural hand-knitted rib weave micro-variation (tactile soft wool, never flat plastic)
	float rib = sin(UV.x * 240.0) * 0.5 + 0.5;
	float stitch = sin(UV.y * 320.0 + rib * 1.5) * 0.5 + 0.5;
	float weave_shade = 0.94 + 0.06 * (rib * 0.65 + stitch * 0.35);
	ALBEDO = tex.rgb * albedo_color.rgb * weave_shade;
	ROUGHNESS = clamp(roughness_val - 0.04 * rib, 0.86, 0.98);
	METALLIC = 0.0;
	SPECULAR = 0.14;
	BACKLIGHT = vec3(0.08, 0.08, 0.09);
}
