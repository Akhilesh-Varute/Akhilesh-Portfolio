// The gate in 3D (public/lab/gate-3d.html is the sketch it came from). Every lane, comet, spark and the
// gate's frame is a segment or point in 3D; each pixel's ray measures its closest distance to them (no ray
// marching), and the glow widens away from the focus distance, which gives the depth of field.
export const LANES = 16;

export const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `#version 300 es
  precision highp float;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec3 uCam;
  uniform vec3 uTarget;
  uniform float uFocus;
  uniform vec4 uLane[${LANES}];
  uniform float uClock[${LANES}];
  const vec3 BG = vec3(0.086, 0.110, 0.102);
  const vec3 INK = vec3(0.67, 0.67, 0.64);
  const vec3 OK = vec3(0.624, 0.780, 0.722);
  const vec3 BAD = vec3(0.898, 0.396, 0.310);
  const float GX = 2.0;

  float h21(vec2 q) { vec3 r = fract(vec3(q.xyx) * 0.1031); r += dot(r, r.yzx + 33.33); return fract((r.x + r.y) * r.z); }

  // closest distance between the ray and segment a-b: x = distance, y = ray depth, z = position on the segment (0..1)
  vec3 raySeg(vec3 ro, vec3 rd, vec3 a, vec3 b) {
    vec3 ba = b - a, w0 = ro - a;
    float bb = dot(rd, ba), c = dot(ba, ba), d = dot(rd, w0), e = dot(ba, w0);
    float den = max(c - bb * bb, 1e-5);
    float s = clamp((e - bb * d) / den, 0.0, 1.0);
    vec3 q = a + ba * s;
    float t = max(dot(q - ro, rd), 0.0);
    return vec3(length(ro + rd * t - q), t, s);
  }
  vec2 rayPt(vec3 ro, vec3 rd, vec3 p) {
    float t = max(dot(p - ro, rd), 0.0);
    return vec2(length(ro + rd * t - p), t);
  }
  // a glowing line seen at depth t: it widens and dims away from the focus distance (depth of field), and fades with distance
  float glow(float d, float t, float w) {
    float wf = w * (1.0 + 0.55 * abs(t - uFocus));
    float k = w / wf;
    return (exp(-d * d / (wf * wf)) + 0.12 * exp(-d / (wf * 4.0))) * k * exp(-t * 0.045);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    vec3 f = normalize(uTarget - uCam);
    vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));
    vec3 u = cross(r, f);
    vec3 rd = normalize(f * 1.7 + uv.x * r + uv.y * u);
    vec3 ro = uCam;

    vec3 acc = vec3(0.0);
    float flash = 0.0;

    for (int i = 0; i < ${LANES}; i++) {
      vec4 L = uLane[i];
      float y = L.x, z = L.y;
      // the thread
      vec3 th = raySeg(ro, rd, vec3(-8.0, y, z), vec3(9.0, y, z));
      acc += INK * glow(th.x, th.y, 0.006) * 0.16;

      for (int k = 0; k < 2; k++) {
        float run = uClock[i] * 0.07 + float(k) * 0.5 + L.w;
        float ph = fract(run);
        float cyc = floor(run);
        bool bad = h21(vec2(float(i) * 17.0 + float(k) * 5.0, cyc)) < 0.24;
        float hx = -8.0 + ph * 17.0;
        float tail = 2.4;
        float head = hx, fade = 1.0;
        float past = hx - GX;
        if (bad && past > 0.0) {
          head = GX;
          tail *= max(0.0, 1.0 - past / 1.6);
          fade = max(0.0, 1.0 - past / 2.4);
        }
        vec3 a = vec3(head - tail, y, z), b = vec3(head, y, z);
        vec3 cs = raySeg(ro, rd, a, b);
        float px = mix(a.x, b.x, cs.z);
        vec3 col = (bad && past > 0.0) ? BAD : (px > GX ? OK : INK);
        acc += col * glow(cs.x, cs.y, 0.012) * cs.z * cs.z * fade * 1.4;
        vec2 hp = rayPt(ro, rd, b);
        acc += col * glow(hp.x, hp.y, 0.022) * fade * 1.6;

        if (bad && past > 0.0 && past < 2.6) {
          float life = 1.0 - past / 2.6;
          vec3 hit = vec3(GX, y, z);
          vec2 fp = rayPt(ro, rd, hit);
          acc += BAD * glow(fp.x, fp.y, 0.05 + 0.08 * (1.0 - life)) * life * 1.2;
          for (int j = 0; j < 6; j++) {
            float ang = h21(vec2(float(i) * 3.0 + float(j), cyc)) * 6.2831;
            float up = h21(vec2(float(j), cyc + float(i))) - 0.5;
            vec3 dir = normalize(vec3(-0.7, cos(ang) * 0.8 + up, sin(ang) * 0.8));
            vec2 sp = rayPt(ro, rd, hit + dir * past * 0.55);
            acc += BAD * glow(sp.x, sp.y, 0.014) * life * 1.1;
          }
          flash = max(flash, life);
        }
      }
    }

    // the scripted call: one bad call near the middle of the field reaches the gate every 3.4 s and breaks,
    // so the story's moment is on screen at every stop, not left to chance
    {
      float ht = fract(uTime / 3.4);
      float y = 0.15, z = 0.9;
      float hx = mix(-1.5, GX + 3.0, ht);
      float past = hx - GX;
      float head = min(hx, GX);
      float tail = 2.4 * (past > 0.0 ? max(0.0, 1.0 - past / 1.6) : 1.0);
      float fade = past > 0.0 ? max(0.0, 1.0 - past / 2.4) : 1.0;
      vec3 col = past > 0.0 ? BAD : INK;
      vec3 a = vec3(head - tail, y, z), b = vec3(head, y, z);
      vec3 cs = raySeg(ro, rd, a, b);
      acc += col * glow(cs.x, cs.y, 0.014) * cs.z * cs.z * fade * 1.6;
      vec2 hp = rayPt(ro, rd, b);
      acc += col * glow(hp.x, hp.y, 0.026) * fade * 1.8;
      if (past > 0.0) {
        float life = max(0.0, 1.0 - past / 3.0);
        vec3 hit = vec3(GX, y, z);
        vec2 fp = rayPt(ro, rd, hit);
        acc += BAD * glow(fp.x, fp.y, 0.06 + 0.1 * (1.0 - life)) * life * 1.5;
        for (int j = 0; j < 8; j++) {
          float ang = float(j) * 0.785 + 0.3;
          vec3 dir = normalize(vec3(-0.6, cos(ang), sin(ang)));
          vec2 sp = rayPt(ro, rd, hit + dir * past * 0.5);
          acc += BAD * glow(sp.x, sp.y, 0.016) * life * 1.3;
        }
        flash = max(flash, life);
      }
    }

    // the gate: a frame of four edges at x = GX, and a faint pane inside it
    vec3 gc = mix(OK, BAD, clamp(flash * 0.8, 0.0, 1.0));
    float H = 1.75, W = 2.5;
    vec3 c0 = vec3(GX, -H, -W), c1 = vec3(GX, H, -W), c2 = vec3(GX, H, W), c3 = vec3(GX, -H, W);
    vec3 e;
    e = raySeg(ro, rd, c0, c1); acc += gc * glow(e.x, e.y, 0.01) * 1.1;
    e = raySeg(ro, rd, c1, c2); acc += gc * glow(e.x, e.y, 0.01) * 1.1;
    e = raySeg(ro, rd, c2, c3); acc += gc * glow(e.x, e.y, 0.01) * 1.1;
    e = raySeg(ro, rd, c3, c0); acc += gc * glow(e.x, e.y, 0.01) * 1.1;
    if (abs(rd.x) > 1e-4) {
      float tp = (GX - ro.x) / rd.x;
      if (tp > 0.0) {
        vec3 pp = ro + rd * tp;
        if (abs(pp.y) < H && abs(pp.z) < W) {
          float ribs = 0.5 + 0.5 * sin(pp.y * 40.0 + uTime * 0.8);
          acc += gc * (0.035 + 0.02 * ribs) * exp(-tp * 0.05) * (1.0 + 2.0 * flash);
        }
      }
    }

    vec3 col = BG + acc;
    vec2 q = gl_FragCoord.xy / uRes - 0.5;
    col *= mix(0.78, 1.0, smoothstep(0.95, 0.2, length(q * vec2(1.0, 0.85))));
    col += (h21(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.016;
    fragColor = vec4(col, 1.0);
  }`;
