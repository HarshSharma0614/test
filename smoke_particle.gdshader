shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

uniform float smoke_speed = 0.45;
uniform float smoke_scale = 3.6;

float hash21(vec2 p) {
	p = fract(p * vec2(234.34, 435.345));
	p += dot(p, p + 34.23);
	return fract(p.x * p.y);
}

float noise(vec2 p) {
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
	float a = 0.5;
	for (int i = 0; i < 3; i++) {
		v += a * noise(p);
		p *= 2.02;
		a *= 0.5;
	}
	return v;
}

void vertex() {
	mat4 mv = mat4(
		vec4(INV_VIEW_MATRIX[0].xyz, 0.0),
		vec4(INV_VIEW_MATRIX[1].xyz, 0.0),
		vec4(INV_VIEW_MATRIX[2].xyz, 0.0),
		vec4(MODEL_MATRIX[3].xyz, 1.0)
	);
	float sx = length(MODEL_MATRIX[0].xyz);
	float sy = length(MODEL_MATRIX[1].xyz);
	VERTEX.x *= sx;
	VERTEX.y *= sy;
	MODELVIEW_MATRIX = VIEW_MATRIX * mv;
}

void fragment() {
	vec2 d = UV - vec2(0.5, 0.5);
	float radial = clamp(1.0 - length(d) * 2.05, 0.0, 1.0);
	radial = smoothstep(0.0, 1.0, radial);

	float n = fbm(UV * smoke_scale + vec2(TIME * smoke_speed * 0.4, TIME * smoke_speed) + COLOR.rb * 11.3);
	float wisp = smoothstep(0.24, 0.86, radial * 0.78 + n * 0.46);

	ALBEDO = COLOR.rgb * (0.6 + 0.5 * n);
	ALPHA = COLOR.a * wisp * radial;
}
