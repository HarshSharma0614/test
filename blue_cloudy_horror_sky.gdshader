shader_type sky;

// ASHES AT 2:13 — Dramatic Atmospheric Cool-Blue Cloudy Psychological-Horror Sky
// Optimized for Godot 4.6.1 Forward Mobile (Vulkan) — pure procedural multi-layered clouds.
// Features deep restrained twilight-blue sky pockets, sculpted billowing storm/overcast clouds
// with luminous silver-blue lit crests and moody indigo-slate undersides, directional wind drift,
// and seamless transitions from dark menu void -> cool blue aftermath -> warm active-fire flashbacks.

uniform float menu_darkness : hint_range(0.0, 1.0) = 0.0;
uniform float fire_glow_blend : hint_range(0.0, 1.0) = 0.0;
uniform float suit_memory_blend : hint_range(0.0, 1.0) = 0.0;
uniform float wind_drift_offset = 0.0;
uniform vec2 wind_dir_xz = vec2(0.91, -0.41);

// Deep restrained psychological-horror blue & muted indigo sky palette (calibrated for ACES Filmic)
uniform vec3 sky_zenith_color : source_color = vec3(0.022, 0.056, 0.155);
uniform vec3 sky_mid_color : source_color = vec3(0.055, 0.132, 0.285);
uniform vec3 sky_horizon_color : source_color = vec3(0.135, 0.230, 0.375);
uniform vec3 ground_horizon_color : source_color = vec3(0.052, 0.082, 0.132);
uniform vec3 ground_bottom_color : source_color = vec3(0.014, 0.022, 0.036);

// High-contrast sculptural cloud palette (muted indigo bellies -> cool slate mid -> soft silver-blue rims)
uniform vec3 cloud_shadow_color : source_color = vec3(0.032, 0.056, 0.115);
uniform vec3 cloud_mid_color : source_color = vec3(0.145, 0.225, 0.355);
uniform vec3 cloud_lit_color : source_color = vec3(0.495, 0.610, 0.760);
uniform vec3 cloud_high_wisps_color : source_color = vec3(0.320, 0.440, 0.600);

// Active-fire flashback warm under-lighting & smoky horizon glow
uniform vec3 fire_horizon_glow : source_color = vec3(0.54, 0.20, 0.06);
uniform vec3 fire_cloud_underlight : source_color = vec3(0.62, 0.25, 0.08);

// Cool sky key / moon glow direction
uniform vec3 key_light_dir = vec3(0.42, 0.52, 0.74);

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Rotated multi-octave FBM normalized cleanly to [0, 1] with zero grid repetition
float fbm5(vec2 p) {
	mat2 rot = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80));
	float v = 0.0;
	float amp = 0.50;
	float norm = 0.0;
	for (int i = 0; i < 5; i++) {
		v += amp * vnoise(p);
		norm += amp;
		p = rot * p * 2.04 + vec2(17.3, 9.1);
		amp *= 0.50;
	}
	return v / norm;
}

float fbm3(vec2 p) {
	mat2 rot = mat2(vec2(0.80, -0.60), vec2(0.60, 0.80));
	float v = 0.0;
	float amp = 0.52;
	float norm = 0.0;
	for (int i = 0; i < 3; i++) {
		v += amp * vnoise(p);
		norm += amp;
		p = rot * p * 2.11 + vec2(-11.4, 21.7);
		amp *= 0.48;
	}
	return v / norm;
}

float sample_cloud_deck(vec2 uv, float t_drift) {
	vec2 wdir = normalize(wind_dir_xz);
	vec2 base_uv = uv * 0.68 - wdir * (t_drift * 0.030);
	// Gentle domain warp + high-frequency wispy breakup for natural photographic cloud silhouettes
	vec2 warp = vec2(
		fbm3(base_uv * 0.62 + vec2(2.7, -4.3)),
		fbm3(base_uv * 0.62 + vec2(-6.1, 5.8))
	);
	float broad = fbm5(base_uv + (warp - 0.5) * 0.82);
	float fine_wisp = fbm3(base_uv * 3.85 - wdir * (t_drift * 0.068) + vec2(11.3, -7.2));
	float n = broad * 0.84 + fine_wisp * 0.16;
	// Soft layered transition creates fluffy wispy cloud fringes & rich cool-blue sky pockets
	return smoothstep(0.40, 0.69, n);
}

void sky() {
	vec3 dir = normalize(EYEDIR);
	vec3 ldir = normalize(key_light_dir);
	float elev = dir.y;

	// 1. Rich multi-stop cool-blue twilight sky gradient
	float h_band = pow(1.0 - clamp(elev, 0.0, 1.0), 2.5);
	vec3 base_sky = mix(sky_mid_color, sky_zenith_color, smoothstep(0.16, 0.85, elev));
	base_sky = mix(base_sky, sky_horizon_color, h_band * 0.90);

	// Soft luminous silver-blue moonlight / overcast break glow
	float sun_dot = max(dot(dir, ldir), 0.0);
	float sky_glow = pow(sun_dot, 4.0) * 0.22 + pow(sun_dot, 18.0) * 0.16;
	base_sky += vec3(0.36, 0.54, 0.78) * sky_glow * smoothstep(-0.04, 0.16, elev);

	vec3 col = base_sky;

	// 2. Multi-layered visible clouds sculpted clearly right down to low establishing angles
	if (elev > -0.02) {
		// Gentle dome curvature keeps clouds large, natural, and crisp even at elev = 0.04..0.35
		float dome_h = pow(max(elev, 0.0) + 0.22, 0.86);
		vec2 sky_uv = dir.xz / dome_h;
		float horizon_fade = smoothstep(-0.005, 0.075, elev);
		float dist_atten = exp(-length(sky_uv) * 0.024);

		float t_drift = TIME * 0.24 + wind_drift_offset;
		vec2 wdir = normalize(wind_dir_xz);

		// Layer A: High-altitude soft silver-blue cirrus streaks
		vec2 high_uv = sky_uv * 0.52 - wdir * (t_drift * 0.018);
		float wisp_w = fbm3(high_uv * 1.3 + vec2(5.1, -3.2));
		float wisps = smoothstep(0.47, 0.67, fbm3(high_uv * 1.65 + vec2(wisp_w * 0.9, -wisp_w * 0.6)));
		col = mix(col, cloud_high_wisps_color, wisps * 0.44 * horizon_fade * dist_atten);

		// Layer B: Primary billowing dramatic cloud banks with directional self-shadowing
		float c_density = sample_cloud_deck(sky_uv, t_drift);
		vec2 light_step = normalize(ldir.xz + vec2(0.0001)) * 0.24;
		float c_toward_light = sample_cloud_deck(sky_uv + light_step, t_drift);
		// Positive where cloud edge faces the cool sky light -> luminous silver-blue rim; negative -> dark shadow belly
		float rim_light = clamp((c_density - c_toward_light) * 2.2 + 0.46, 0.0, 1.0);

		// Fine internal cloud billow detail
		float billow = fbm3(sky_uv * 2.15 - wdir * (t_drift * 0.052));
		float illum = clamp(rim_light * 0.66 + billow * 0.36 + pow(sun_dot, 3.0) * 0.22 - c_density * 0.22, 0.0, 1.0);

		vec3 c_col = mix(cloud_shadow_color, cloud_mid_color, smoothstep(0.14, 0.56, illum));
		c_col = mix(c_col, cloud_lit_color, smoothstep(0.52, 0.88, illum));

		// Soft aerial depth tinting only far horizon clouds into cool horizon mist
		vec3 horizon_tint = mix(sky_horizon_color * 0.96, fire_horizon_glow, fire_glow_blend * 0.72);
		c_col = mix(horizon_tint, c_col, clamp(dist_atten * 0.82 + 0.18, 0.0, 1.0));

		// Active-fire flashbacks illuminate dark cloud bellies with warm amber fire reflection
		if (fire_glow_blend > 0.001) {
			float under = (1.0 - smoothstep(0.20, 0.82, illum)) * (1.0 - smoothstep(0.04, 0.68, elev));
			c_col = mix(c_col, fire_cloud_underlight, fire_glow_blend * (0.30 + 0.52 * under));
		}

		float cloud_alpha = clamp(c_density * 0.90 * horizon_fade, 0.0, 0.92);
		col = mix(col, c_col, cloud_alpha);
	} else {
		float g_t = smoothstep(0.0, -0.35, elev);
		col = mix(ground_horizon_color, ground_bottom_color, g_t);
	}

	// 3. Active-fire flashback warm horizon contrast
	if (fire_glow_blend > 0.001) {
		float fire_band = exp(-max(elev, 0.0) * 3.8) * smoothstep(-0.15, 0.05, elev);
		col = mix(col, col * vec3(0.80, 0.62, 0.54), fire_glow_blend * 0.52);
		col += fire_horizon_glow * fire_band * fire_glow_blend * 0.65;
	}

	// 4. Flashback 3 dark introspective backdrop
	if (suit_memory_blend > 0.001) {
		col = mix(col, vec3(0.014, 0.016, 0.026), suit_memory_blend);
	}

	// 5. Stage 0 Main Menu darkness transition
	if (menu_darkness > 0.001) {
		col = mix(col, vec3(0.009, 0.011, 0.017), menu_darkness);
	}

	COLOR = col;
}
