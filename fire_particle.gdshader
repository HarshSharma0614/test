shader_type spatial;
render_mode blend_add, depth_draw_never, cull_disabled, unshaded;

uniform float flame_speed = 2.6;
uniform float flame_detail = 4.2;

float hash21(vec2 p) {
	p = fract(p * vec2(127.1, 311.7));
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
		p *= 2.05;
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
	vec2 centered = UV - vec2(0.5, 0.62);
	centered.x *= 1.35;
	float dist = length(centered) * 2.0;
	float radial = clamp(1.0 - dist, 0.0, 1.0);
	radial = pow(radial, 1.5);

	float n = fbm(vec2(UV.x * flame_detail, UV.y * flame_detail + TIME * flame_speed) + COLOR.rg * 5.7);
	float tongue = smoothstep(0.22, 0.82, radial * 0.72 + n * 0.52);

	ALBEDO = COLOR.rgb * (0.75 + 0.55 * n);
	ALPHA = COLOR.a * tongue * radial;
}
