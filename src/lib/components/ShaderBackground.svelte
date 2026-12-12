<script>
  import { onMount } from "svelte";

  const VERTEX_SHADER = `#version 300 es
precision highp float;

in vec2 aPosition;
uniform vec3 iResolution;
uniform vec4 iMouse;

flat out vec4 vEnvRot;
out vec3 vRay;

#define ENV_ROT 1.40
#define CAM_TILT -0.39

const float CAM_YAW = CAM_TILT;
const float CAM_PITCH = -CAM_TILT * 0.55;
const vec3 CAM_RO = vec3(sin(CAM_YAW) * 3.6, sin(CAM_PITCH) * 3.6, cos(CAM_YAW) * cos(CAM_PITCH) * 3.6);
const vec3 CAM_FW = normalize(-CAM_RO);
const vec3 CAM_RI = normalize(cross(CAM_FW, vec3(0.0, 1.0, 0.0)));
const vec3 CAM_UP = cross(CAM_RI, CAM_FW);

void main() {
  float mouseOffset = (iMouse.x > 0.0) ? ((iMouse.x / max(iResolution.x, 1.0)) - 0.5) * 6.2831853 : 0.0;
  float angle = ENV_ROT + mouseOffset;
  float s = sin(angle);
  float c = cos(angle);
  vEnvRot = vec4(c, -s, s, c);

  float minRes = max(min(iResolution.x, iResolution.y), 1.0);
  vec2 uv = 0.5 * aPosition * (iResolution.xy / minRes);
  vRay = CAM_FW * 2.45 + CAM_RI * (uv.x * 1.45) + CAM_UP * (uv.y * 1.45);

  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

  // Shader: "Iridescent Liquid Chrome" by Pavlo Zhukov (zhukovfx.com)
  // Source: https://www.shadertoy.com/view/7clyWX
  // Tuned for real-time 60fps web backdrop: 1x hardware-derivative AA pass + bounded raymarch steps
  const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform vec3 iResolution;
uniform float iTime;
uniform int iFrame;
uniform vec4 iMouse;

flat in vec4 vEnvRot;
in vec3 vRay;
out vec4 fragColorOut;

// Geometry & Animation
#define SPEED 0.45
#define CASCADE_ANGLE -0.46
#define CAM_TILT -0.39
#define FOLD_SCALE 1.52
#define SCALE_X 1.82
#define SCALE_Y 1.14
#define FOLD_AMP 0.70
#define WAVE_STEEP 0.69
#define FLOW_WARP 1.40
#define OVERHANG 0.38
#define S_CURVE 0.84

// Shading & Studio Lighting
#define EXPOSURE 0.73
#define SATIN_ROUGH 0.07
#define IRIDESCENCE 0.32
#define WARM_GOLD 1.12
#define CONTRAST_FLAGS 0.36

#define ZERO (min(iFrame, 0))

const float CA_S = sin(CASCADE_ANGLE);
const float CA_C = cos(CASCADE_ANGLE);
const mat2 Q_MAT = mat2(
  CA_C * FOLD_SCALE * SCALE_X,
  -CA_S * FOLD_SCALE * SCALE_Y,
  CA_S * FOLD_SCALE * SCALE_X,
  CA_C * FOLD_SCALE * SCALE_Y
);
const float LIP_K = 0.19 / max(0.75, FOLD_AMP * 0.75 + OVERHANG * 0.65);

const float CAM_YAW = CAM_TILT;
const float CAM_PITCH = -CAM_TILT * 0.55;
const vec3 CAM_RO = vec3(sin(CAM_YAW) * 3.6, sin(CAM_PITCH) * 3.6, cos(CAM_YAW) * cos(CAM_PITCH) * 3.6);

float silkTube(float x, float steep) {
  float s = sin(x + steep * sin(x));
  return s - 0.22 * (1.0 - s * s);
}

float map(vec3 p) {
  float t = iTime * SPEED;

  vec2 q = Q_MAT * p.xy;

  q.x += S_CURVE * (
    0.72 * sin(q.y * 1.15 + 0.45 + t * 0.35) +
    0.28 * cos(q.y * 2.05 - 0.70 - t * 0.25)
  );

  vec2 f1 = vec2(
    sin(q.y * 1.25 + q.x * 0.48 + 0.35 + t * 0.30),
    cos(q.x * 1.05 - q.y * 0.65 - 0.30 - t * 0.22)
  );
  vec2 w = q + FLOW_WARP * 0.52 * f1;

  vec2 f2 = vec2(
    cos(w.y * 1.70 - w.x * 0.62 + 0.75 - t * 0.18),
    sin(w.x * 1.40 + w.y * 0.78 - 0.45 + t * 0.16)
  );
  w += FLOW_WARP * 0.26 * f2;

  float zSmooth = 0.55 * tanh(p.z / 0.55);
  float leanX = OVERHANG * (
    0.85 * sin(w.y * 1.15 + w.x * 0.65 + 0.3) +
    0.40 * cos(w.x * 1.30 - w.y * 0.50)
  );
  float leanY = OVERHANG * 0.30 * cos(w.x * 1.05 + w.y * 0.82);
  w += vec2(leanX, leanY) * zSmooth;

  float ph1 = w.x * 2.65 + 0.65 * sin(w.y * 1.25 + 0.25 + t * 0.28);
  float wave1 = silkTube(ph1, WAVE_STEEP);

  float ph2 = (w.x * 1.85 + w.y * 1.35) + 0.58 * cos(w.y * 1.35 - w.x * 0.55 - t * 0.22);
  float wave2 = silkTube(ph2, WAVE_STEEP * 0.80);

  float ph3 = w.x * 5.10 + 1.25 * sin(w.y * 1.45 + w.x * 0.65 + 0.5);
  float wave3 = sin(ph3 + 0.35 * sin(ph3));

  float macro = sin(w.x * 0.95 - w.y * 0.75 + 0.45 * sin(w.y * 0.95));

  float h = (0.38 * wave1 + 0.27 * wave2 + 0.14 * wave3 + 0.24 * macro) * FOLD_AMP;
  return (p.z - h) * LIP_K;
}

vec3 calcNormal(vec3 p, float eps) {
  const vec3 TET[4] = vec3[4](
    vec3( 0.57735027, -0.57735027, -0.57735027),
    vec3(-0.57735027, -0.57735027,  0.57735027),
    vec3(-0.57735027,  0.57735027, -0.57735027),
    vec3( 0.57735027,  0.57735027,  0.57735027)
  );
  vec3 n = vec3(0.0);
  for (int i = ZERO; i < 4; i++) {
    vec3 e = TET[i];
    n += e * map(p + e * eps);
  }
  return normalize(n);
}

float calcAO(vec3 p, vec3 n) {
  const vec3 dists = vec3(0.028, 0.090, 0.180);
  const vec3 weights = vec3(1.15, 0.72, 0.42);
  float occ = 0.0;
  for (int i = ZERO; i < 3; i++) {
    float h = dists[i];
    occ += max(h - map(p + n * h), 0.0) * weights[i];
  }
  return clamp(1.0 - 2.25 * occ, 0.06, 1.0);
}

float calcSoftShadow(vec3 p, vec3 n) {
  const vec3 lDir = normalize(vec3(0.45, 0.50, 0.74));
  float res = 1.0;
  float t = 0.04;
  for (int i = ZERO; i < 3; i++) {
    float h = map(p + n * 0.014 + lDir * t);
    res = min(res, 3.0 * h / t);
    t += clamp(h, 0.05, 0.22);
  }
  return clamp(res, 0.25, 1.0);
}

float studioStrip(vec3 d, vec3 nAxis, vec3 tAxis, float width, float lenLim, float rough) {
  float w = width + rough * 0.20;
  float comp = width / w;
  float normDist = abs(dot(d, nAxis)) / w;
  float along = abs(dot(d, tAxis));
  return exp(-(normDist * normDist)) * smoothstep(lenLim, lenLim * 0.25, along) * mix(1.0, comp, 0.55);
}

vec3 sampleFiniteStudio(vec3 P, vec3 R, float rough, float crestMask, mat2 envRotMat) {
  const float rad2 = 3.4 * 3.4;
  float b = dot(P, R);
  float c = dot(P, P) - rad2;
  float tHit = -b + sqrt(max(b * b - c, 0.0));
  vec3 hitDir = normalize(P + R * tHit);

  hitDir.xz = envRotMat * hitDir.xz;
  vec3 d = R;
  d.xz = envRotMat * d.xz;

  float k = 11.5 / (1.0 + rough * 2.2);

  const vec3 dirCobalt = normalize(vec3(-0.18, -0.10, 0.98));
  const vec3 dirCyan = normalize(vec3( 0.45, -0.32, 0.83));
  const vec3 dirTealTop = normalize(vec3(-0.12, 0.65, 0.75));
  const vec3 dirGold = normalize(vec3( 0.52, 0.46, 0.72));
  const vec3 dirAmberLo = normalize(vec3( 0.05, -0.62, 0.78));
  const vec3 dirRed = normalize(vec3(-0.62, 0.24, 0.75));
  const vec3 dirCrimsonC = normalize(vec3(-0.38, 0.08, 0.92));
  const vec3 dirViolet = normalize(vec3(-0.55, -0.52, 0.65));

  // 平移指数至 <= 0，避免跨 GPU/低精度路径 exp(11.5) 溢出产生 NaN，比例严格等价
  float wCobalt = exp(k * (dot(hitDir, dirCobalt) - 1.0));
  float wCyan = exp(k * (dot(hitDir, dirCyan) - 1.0));
  float wTealTop = exp(k * (dot(hitDir, dirTealTop) - 1.0));
  float wGold = exp(k * (dot(hitDir, dirGold) - 1.0));
  float wAmberLo = exp(k * (dot(hitDir, dirAmberLo) - 1.0));
  float wRed = exp(k * (dot(hitDir, dirRed) - 1.0));
  float wCrimsonC = exp(k * (dot(hitDir, dirCrimsonC) - 1.0));
  float wViolet = exp(k * (dot(hitDir, dirViolet) - 1.0));

  float wSum = wCobalt + wCyan + wTealTop + wGold + wAmberLo + wRed + wCrimsonC + wViolet + 0.0001 * exp(-k);

  const vec3 cCobalt = vec3(0.02, 0.48, 3.45);
  const vec3 cCyan = vec3(0.00, 2.55, 4.10);
  const vec3 cTealTop = vec3(0.00, 2.15, 3.10);
  const vec3 cGold = vec3(4.60, 1.55, 0.04) * WARM_GOLD;
  const vec3 cAmberLo = vec3(4.00, 2.05, 0.06) * WARM_GOLD;
  const vec3 cRed = vec3(4.20, 0.06, 0.14);
  const vec3 cCrimsonC = vec3(4.80, 0.10, 0.16);
  const vec3 cViolet = vec3(0.60, 0.08, 2.95);

  vec3 col = (
    cCobalt * wCobalt +
    cCyan * wCyan +
    cTealTop * wTealTop +
    cGold * wGold +
    cAmberLo * wAmberLo +
    cRed * wRed +
    cCrimsonC * wCrimsonC +
    cViolet * wViolet
  ) / wSum;

  float envBright = 0.28 + 1.10 * smoothstep(-0.35, 0.85, hitDir.z);
  col *= envBright;

  const vec3 dirGoldPeak = normalize(vec3( 0.50, 0.44, 0.75));
  const vec3 dirCyanPeak = normalize(vec3( 0.50, -0.30, 0.81));
  const vec3 dirRedPeak = normalize(vec3(-0.48, 0.16, 0.86));

  float pS = 1.0 / (1.0 + rough * 2.4);
  float dGold = max(dot(hitDir, dirGoldPeak), 0.0);
  float dCyan = max(dot(hitDir, dirCyanPeak), 0.0);
  float dRed = max(dot(hitDir, dirRedPeak), 0.0);
  float goldPeak = (dGold > 0.001) ? pow(dGold, 16.0 * pS) : 0.0;
  float cyanPeak = (dCyan > 0.001) ? pow(dCyan, 14.0 * pS) : 0.0;
  float redPeak = (dRed > 0.001) ? pow(dRed, 14.0 * pS) : 0.0;
  col += vec3(7.5, 4.8, 0.65) * goldPeak * WARM_GOLD * (0.40 + 0.60 * crestMask);
  col += vec3(0.25, 3.40, 4.80) * cyanPeak * (0.45 + 0.55 * crestMask);
  col += vec3(4.80, 0.18, 0.22) * redPeak * (0.45 + 0.55 * crestMask);

  const vec3 dirSilverN = normalize(vec3(0.74, -0.50, -0.45));
  const vec3 dirSilverT = normalize(vec3(0.56, 0.80, -0.20));
  float silverBand = studioStrip(d, dirSilverN, dirSilverT, 0.080, 0.86, rough);
  col += vec3(1.10, 1.65, 2.75) * silverBand;

  const vec3 dirFlag1 = normalize(vec3( 0.28, -0.15, 0.95));
  const vec3 dirFlag2 = normalize(vec3(-0.44, 0.28, 0.85));
  float invFw = 1.0 / (0.15 + rough * 0.16);
  float fl1 = dot(d, dirFlag1) * invFw;
  float fl2 = dot(d, dirFlag2) * invFw;
  col *= (1.0 - CONTRAST_FLAGS * 0.90 * exp(-fl1 * fl1));
  col *= (1.0 - CONTRAST_FLAGS * 0.82 * exp(-fl2 * fl2));

  vec3 sectorHue = normalize(col + vec3(0.25));
  vec3 glintTint1 = mix(vec3(1.0, 0.72, 0.22), sectorHue, 0.35);
  vec3 glintTint2 = mix(vec3(0.95, 0.82, 0.45), sectorHue, 0.50);
  float aaDamp = 1.0 / (1.0 + rough * 3.2);
  const vec3 dirGlint1N = normalize(vec3( 0.84, 0.42, -0.34));
  const vec3 dirGlint1T = normalize(vec3(-0.40, 0.88, 0.25));
  const vec3 dirGlint2N = normalize(vec3( 0.10, 0.92, -0.38));
  const vec3 dirGlint2T = normalize(vec3( 0.95, -0.14, 0.26));
  float gl1 = studioStrip(d, dirGlint1N, dirGlint1T, 0.042, 0.85, rough);
  float gl2 = studioStrip(d, dirGlint2N, dirGlint2T, 0.038, 0.76, rough);
  col += glintTint1 * 9.0 * gl1 * aaDamp * (0.55 + 0.50 * WARM_GOLD) * (0.35 + 0.65 * crestMask);
  col += glintTint2 * 7.6 * gl2 * aaDamp * (0.35 + 0.65 * crestMask);

  return col;
}

vec3 thinFilmIridescence(float ndotv, float filmThickness) {
  float opd = filmThickness * (0.42 + 0.58 * ndotv);
  const vec3 phase = vec3(0.0, 0.33, 0.67);
  vec3 irid = 0.5 + 0.5 * cos(6.28318 * (opd * vec3(1.0, 1.15, 1.34) + phase));
  return mix(vec3(0.88), 0.40 + 1.15 * irid, 0.58);
}

float march(vec3 ro, vec3 rd, float tMin, float prevTInit, float tMax, int maxSteps) {
  float t = tMin;
  float prevT = prevTInit;
  for (int i = ZERO; i < 96; i++) {
    if (i >= maxSteps) break;
    float d = map(ro + rd * t);
    if (d < 0.0012) {
      if (d < 0.0) {
        float a = prevT, b = t;
        for (int j = ZERO; j < 4; j++) {
          float m = 0.5 * (a + b);
          if (map(ro + rd * m) < 0.0) b = m; else a = m;
        }
        return 0.5 * (a + b);
      }
      return t;
    }
    prevT = t;
    t += d;
    if (t > tMax) break;
  }
  return -1.0;
}

vec3 acesFilm(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 toneMap(vec3 hdr) {
  vec3 scaled = max(hdr, vec3(0.0)) * EXPOSURE;
  vec3 aces = acesFilm(scaled);
  float lum = max(dot(scaled, vec3(0.2126, 0.7152, 0.0722)), 0.0001);
  float peak = max(scaled.r, max(scaled.g, scaled.b));
  vec3 huePreserved = scaled / (1.0 + max(lum * 0.85, peak * 0.95));
  vec3 col = mix(aces, clamp(huePreserved, 0.0, 1.0), 0.40);
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 sat = max(mix(vec3(luma), col, 1.15), vec3(0.0));
  vec3 over = max(sat - 0.90, vec3(0.0));
  col = min(sat, vec3(0.90)) + 0.10 * tanh(over * 10.0);
  col = pow(max(col, vec3(1e-5)), vec3(0.45454545));
  vec3 softCurve = col * col * (3.0 - 2.0 * col);
  col = mix(col, softCurve, 0.22);
  col = col * 0.93 + vec3(0.014, 0.022, 0.044) * (1.0 - col);
  float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float tri = ign * 2.0 - 1.0;
  float dither = sign(tri) * (1.0 - sqrt(max(1.0 - abs(tri), 0.0))) * (1.0 / 255.0);
  return clamp(col + dither, 0.0, 1.0);
}

vec3 shadePixel(mat2 envRotMat) {
  vec3 ro = CAM_RO;
  vec3 rd = normalize(vRay);

  const float hMax = 1.12 * FOLD_AMP + 0.05;
  float t1 = -1.0;
  if (rd.z < -0.05) {
    float tStart = max(0.2, (hMax - ro.z) / rd.z);
    float tEnd = min(10.5, (-hMax - ro.z) / rd.z + 0.55);
    if (tStart < tEnd) {
      t1 = march(ro, rd, tStart, tStart, tEnd, 88);
    }
  }

  vec3 P1 = ro;
  vec3 N1 = vec3(0.0, 0.0, 1.0);
  vec3 R1 = rd;
  if (t1 >= 0.0) {
    P1 = ro + rd * t1;
    N1 = calcNormal(P1, 0.0036);
    R1 = reflect(rd, N1);
  }
  // 统一在分支外求导，避免极端长宽比下 2x2 像素块出现未定义导数
  float hwCurv = clamp(length(fwidth(N1)) * 1.85 + length(fwidth(R1)) * 1.10, 0.0, 0.76);
  if (t1 < 0.0) {
    return sampleFiniteStudio(ro, rd, 0.12, 0.5, envRotMat);
  }

  float ao1 = calcAO(P1, N1);
  float sh1 = calcSoftShadow(P1, N1);
  float ndotv1 = clamp(dot(N1, -rd), 0.0, 1.0);
  float oneMinusNdotV1 = 1.0 - ndotv1;
  float omv1Sq = oneMinusNdotV1 * oneMinusNdotV1;
  float omv1Sqrt = sqrt(oneMinusNdotV1);

  float fresnel1 = 0.18 + 0.82 * omv1Sq * oneMinusNdotV1;
  float crestHeight = smoothstep(-0.75 * FOLD_AMP, 0.50 * FOLD_AMP, P1.z);
  float crestMask1 = clamp(ao1 * (0.30 + 0.70 * crestHeight) * (0.45 + 0.55 * sh1), 0.0, 1.0);

  float rough1 = clamp(SATIN_ROUGH + hwCurv + omv1Sq * omv1Sqrt * 0.44, 0.0, 0.92);

  float film1 = 1.30 + 0.45 * sin(P1.x * 0.95 - P1.y * 0.75 + P1.z * 1.10);
  vec3 irid1 = thinFilmIridescence(ndotv1, film1);

  vec3 envDirect = sampleFiniteStudio(P1, R1, rough1, crestMask1, envRotMat);

  float t2 = -1.0;
  vec3 bounceOrigin = P1 + N1 * 0.024;
  if (R1.z < 0.48 || bounceOrigin.z < hMax * 0.82) {
    float t2Max = (R1.z > 0.08) ? min(3.5, (hMax - bounceOrigin.z) / R1.z) : 3.5;
    if (t2Max > 0.02) {
      float dBounce0 = map(bounceOrigin);
      if (dBounce0 < t2Max) {
        // 紧贴折谷内壁时不跳过二次反弹，防止谷底出现亮天光漏点
        t2 = (dBounce0 < 0.0012) ? 0.01 : march(bounceOrigin, R1, dBounce0, 0.0, t2Max, 24);
      }
    }
  }

  vec3 reflCol = envDirect;
  if (t2 > 0.0) {
    vec3 P2 = bounceOrigin + R1 * t2;
    vec3 N2 = calcNormal(P2, 0.0044);
    float ao2 = clamp(0.24 + 0.76 * smoothstep(0.06, 1.35, t2), 0.16, 1.0);
    float ndotv2 = clamp(dot(N2, -R1), 0.0, 1.0);
    float omv2 = 1.0 - ndotv2;
    float omv2Sq = omv2 * omv2;
    vec3 R2 = reflect(R1, N2);

    float rough2 = clamp(rough1 + 0.24 + omv2Sq * (0.8 + 0.2 * omv2) * 0.36, 0.18, 0.95);
    float film2 = 1.45 + 0.40 * cos(P2.y * 1.0 + P2.x * 0.85);
    vec3 irid2 = thinFilmIridescence(ndotv2, film2);
    vec3 env2 = sampleFiniteStudio(P2, R2, rough2, 0.22 * ao2, envRotMat);

    vec3 bounceCol = env2 * mix(vec3(1.0), irid2, IRIDESCENCE * 0.75) * (0.20 + 0.80 * ao2) * 0.85;
    float grazingFade = smoothstep(0.0, 0.14, ndotv2);
    float fade = smoothstep(3.5, 2.0, t2) * grazingFade;
    reflCol = mix(envDirect, bounceCol, fade);
  }

  float iridCurve = mix(omv1Sq, oneMinusNdotV1 * omv1Sqrt, 0.82);
  vec3 metalTint = mix(vec3(1.0), irid1, IRIDESCENCE * (0.25 + 0.75 * iridCurve));
  float occ = (0.14 + 0.86 * ao1) * (0.58 + 0.42 * sh1) * (0.48 + 0.52 * crestHeight);
  vec3 col = reflCol * metalTint * occ;
  col = mix(col, envDirect * (0.32 + 0.68 * ao1), fresnel1 * 0.32);

  return max(col, vec3(0.0));
}

void main() {
  mat2 envRotMat = mat2(vEnvRot.xy, vEnvRot.zw);
  fragColorOut = vec4(toneMap(shadePixel(envRotMat)), 1.0);
}`;

  let canvas;
  let glReady = $state(false);
  let contextLostUi = $state(false);

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  onMount(() => {
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });

    if (!gl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");

    // 控制像素上限在 340k，兼顾移动端 1:1 CSS 清晰度、桌面端边缘平滑度与 60fps（自适应门控兜底）
    const MAX_PIXELS = 340_000;
    const STATIC_TIME = 4.2;

    let disposed = false;
    let contextLost = false;
    let resources = null;

    let width = 560;
    let height = 390;
    let adaptiveScale = 1.0;
    let ceilingScale = 1.0;
    let lastVw = 0;
    let lastVh = 0;
    let lastDprCap = 1;
    let resizeTimer;
    let resizeObserver = null;
    let dprMql = null;
    let pendingResize = false;

    let rafId = 0;
    let revealRaf = 0;
    let hasRevealed = false;
    let frameIndex = 0;
    let pausedElapsed = STATIC_TIME;
    let lastDrawTime = 0;
    let avgDeltaMs = 16.67;
    let slowFrames = 0;
    let fastFrames = 0;
    let scaleCooldownFrames = 0;
    let lastScaledUpAt = 0;

    let targetMouseOffset = 0.5;
    let currentMouseOffset = 0.5;
    let pointerActive = false;
    let pointerInside = false;

    const createResources = () => {
      if (gl.isContextLost()) return null;

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        return null;
      }

      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        return null;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }

      const vao = gl.createVertexArray();
      const buffer = gl.createBuffer();
      if (!vao || !buffer) {
        if (buffer) gl.deleteBuffer(buffer);
        if (vao) gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
        return null;
      }

      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(program, "aPosition");
      if (aPos >= 0) {
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      // 单管线专用画布：初始化时绑定 program 与 VAO，避免每帧重复切换 GL 状态
      gl.useProgram(program);

      const uMouse = gl.getUniformLocation(program, "iMouse");
      gl.uniform4f(uMouse, 0.0, 0.0, 0.0, 0.0);

      return {
        program,
        vao,
        buffer,
        uResolution: gl.getUniformLocation(program, "iResolution"),
        uTime: gl.getUniformLocation(program, "iTime"),
        uFrame: gl.getUniformLocation(program, "iFrame"),
        uMouse,
        lastMouseX: 0
      };
    };

    const destroyResources = () => {
      const current = resources;
      resources = null;
      if (!current || gl.isContextLost()) return;
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.useProgram(null);
      gl.deleteBuffer(current.buffer);
      gl.deleteVertexArray(current.vao);
      gl.deleteProgram(current.program);
    };

    const scheduleReveal = () => {
      if (hasRevealed || revealRaf || disposed || contextLost || !resources) return;
      // 至少隔一次合成帧再切换 is-ready，确保 opacity: 0 先完成首帧绘制且首帧画面已就绪，杜绝闪黑或跳过渐变
      revealRaf = requestAnimationFrame(() => {
        revealRaf = 0;
        if (disposed || contextLost || !resources || gl.isContextLost()) return;
        revealRaf = requestAnimationFrame(() => {
          revealRaf = 0;
          if (disposed || contextLost || !resources || gl.isContextLost()) return;
          hasRevealed = true;
          glReady = true;
        });
      });
    };

    const getViewportBox = () => {
      const vw = Math.max(canvas.clientWidth || window.innerWidth, 1);
      const vh = Math.max(canvas.clientHeight || window.innerHeight, 1);
      const dprCap = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5);
      return { vw, vh, dprCap };
    };

    const applyResize = (forceViewport = false) => {
      const { vw, vh, dprCap } = getViewportBox();
      lastVw = vw;
      lastVh = vh;
      lastDprCap = dprCap;
      const baseScale = Math.min(dprCap, Math.sqrt(MAX_PIXELS / (vw * vh))) * adaptiveScale;
      width = Math.max(64, Math.round(vw * baseScale));
      height = Math.max(64, Math.round(vh * baseScale));

      const sizeChanged = canvas.width !== width || canvas.height !== height;
      if (sizeChanged) {
        canvas.width = width;
        canvas.height = height;
      }
      if (sizeChanged || forceViewport) {
        gl.viewport(0, 0, width, height);
        if (resources && !gl.isContextLost()) {
          gl.uniform3f(resources.uResolution, width, height, 1.0);
          resources.lastMouseX = -1;
        }
      }
      pendingResize = false;
      return sizeChanged;
    };

    const drawFrame = (elapsedSec, dtSec = 1 / 60) => {
      if (disposed || contextLost || !resources || gl.isContextLost()) return false;

      gl.uniform1f(resources.uTime, elapsedSec);
      gl.uniform1i(resources.uFrame, frameIndex);

      if (pointerActive && !reducedMotion.matches) {
        const diff = targetMouseOffset - currentMouseOffset;
        const speed = pointerInside ? 5.5 : 2.4;
        if (Math.abs(diff) > 0.0002) {
          const blend = 1 - Math.exp(-speed * dtSec);
          currentMouseOffset += diff * blend;
        } else {
          currentMouseOffset = targetMouseOffset;
          if (!pointerInside && Math.abs(currentMouseOffset - 0.5) <= 0.0002) {
            currentMouseOffset = 0.5;
            pointerActive = false;
          }
        }
      }

      if (pointerActive && !reducedMotion.matches) {
        const nextMouseX = currentMouseOffset * width;
        if (nextMouseX !== resources.lastMouseX) {
          resources.lastMouseX = nextMouseX;
          gl.uniform4f(resources.uMouse, nextMouseX, height * 0.5, 0.0, 0.0);
        }
      } else if (resources.lastMouseX !== 0) {
        resources.lastMouseX = 0;
        gl.uniform4f(resources.uMouse, 0.0, 0.0, 0.0, 0.0);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frameIndex += 1;
      scheduleReveal();
      return true;
    };

    const onWindowResize = () => {
      const { vw, vh, dprCap } = getViewportBox();
      if (vw === lastVw && vh === lastVh && dprCap === lastDprCap) return;
      // 仅对粗指针（移动端地址栏收放）忽略小幅高度抖动，桌面端保持实时纵横比精度
      if (!finePointer.matches && Math.abs(vw - lastVw) <= 2 && Math.abs(vh - lastVh) < 90 && dprCap === lastDprCap) {
        return;
      }
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (disposed || contextLost || !resources) return;
        if (document.hidden || (rafId && !reducedMotion.matches)) {
          // 动画中或后台页签延迟到下一渲染帧前同步调整尺寸与重绘，杜绝中间黑帧
          pendingResize = true;
        } else if (applyResize()) {
          drawFrame(pausedElapsed, 1 / 60);
        }
      }, 120);
    };

    const tick = (now) => {
      if (disposed || contextLost || document.hidden || reducedMotion.matches || !resources) {
        rafId = 0;
        return;
      }

      const rawDeltaMs = lastDrawTime ? now - lastDrawTime : 16.67;
      lastDrawTime = now;
      const clampedDeltaMs = Math.min(Math.max(rawDeltaMs, 1), 64);

      if (rawDeltaMs < 200) {
        avgDeltaMs += (rawDeltaMs - avgDeltaMs) * 0.15;
      }
      if (scaleCooldownFrames > 0) {
        scaleCooldownFrames -= 1;
      }

      if (
        frameIndex > 8 &&
        rawDeltaMs < 200 &&
        avgDeltaMs > 26 &&
        adaptiveScale > 0.62 &&
        scaleCooldownFrames === 0
      ) {
        slowFrames += 1;
        fastFrames = 0;
        if (slowFrames >= 6) {
          const nextScale = Math.max(0.62, adaptiveScale - 0.12);
          if (lastScaledUpAt && now - lastScaledUpAt < 10_000) {
            ceilingScale = nextScale;
          }
          adaptiveScale = nextScale;
          slowFrames = 0;
          scaleCooldownFrames = 90;
          pendingResize = true;
        }
      } else {
        if (avgDeltaMs <= 24) slowFrames = 0;
        if (
          frameIndex > 30 &&
          rawDeltaMs < 200 &&
          avgDeltaMs < 18.5 &&
          adaptiveScale < ceilingScale &&
          scaleCooldownFrames === 0
        ) {
          fastFrames += 1;
          if (fastFrames >= 120) {
            adaptiveScale = Math.min(ceilingScale, adaptiveScale + 0.08);
            fastFrames = 0;
            lastScaledUpAt = now;
            scaleCooldownFrames = 240;
            pendingResize = true;
          }
        } else if (avgDeltaMs >= 20) {
          fastFrames = 0;
        }
      }

      if (pendingResize) {
        applyResize();
      }

      pausedElapsed += clampedDeltaMs * 0.001;
      drawFrame(pausedElapsed, clampedDeltaMs * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || contextLost || !resources || document.hidden) return;
      if (reducedMotion.matches) {
        pointerInside = false;
        pointerActive = false;
        currentMouseOffset = 0.5;
        targetMouseOffset = 0.5;
        applyResize();
        drawFrame(pausedElapsed, 1 / 60);
        return;
      }
      if (!rafId) {
        lastDrawTime = 0;
        const resized = pendingResize ? applyResize() : false;
        if (frameIndex === 0 || resized) {
          drawFrame(pausedElapsed, 1 / 60);
        } else if (!hasRevealed) {
          scheduleReveal();
        }
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        cancelAnimationFrame(revealRaf);
        rafId = 0;
        revealRaf = 0;
        lastDrawTime = 0;
      } else {
        startLoop();
      }
    };

    const onPageShow = (event) => {
      if (!event.persisted || disposed || contextLost || !resources) return;
      if (applyResize() || reducedMotion.matches) {
        drawFrame(pausedElapsed, 1 / 60);
      }
      startLoop();
    };

    const onReducedMotionChange = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastDrawTime = 0;
      startLoop();
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "touch" || !finePointer.matches || reducedMotion.matches) return;
      pointerInside = true;
      pointerActive = true;
      const nx = event.clientX / Math.max(window.innerWidth, 1);
      targetMouseOffset = 0.5 + (nx - 0.5) * 0.08;
    };

    const onPointerReset = () => {
      pointerInside = false;
      if (pointerActive) {
        targetMouseOffset = 0.5;
      }
    };

    const onContextLost = (event) => {
      event.preventDefault();
      contextLost = true;
      contextLostUi = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(revealRaf);
      clearTimeout(resizeTimer);
      rafId = 0;
      revealRaf = 0;
      hasRevealed = false;
      glReady = false;
      resources = null;
    };

    const onContextRestored = () => {
      if (disposed) return;
      contextLost = false;
      resources = createResources();
      if (!resources) {
        glReady = false;
        return;
      }
      contextLostUi = false;
      frameIndex = 0;
      avgDeltaMs = 16.67;
      slowFrames = 0;
      fastFrames = 0;
      scaleCooldownFrames = 0;
      lastDrawTime = 0;
      pendingResize = false;
      applyResize(true);
      startLoop();
    };

    resources = createResources();
    if (!resources) return;

    applyResize(true);
    startLoop();

    const onDprChange = () => {
      watchDpr();
      onWindowResize();
    };

    const watchDpr = () => {
      dprMql?.removeEventListener("change", onDprChange);
      const dpr = window.devicePixelRatio || 1;
      dprMql = window.matchMedia(`(resolution: ${dpr}dppx)`);
      dprMql.addEventListener("change", onDprChange);
    };

    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(onWindowResize);
      resizeObserver.observe(canvas);
    }
    watchDpr();
    window.addEventListener("resize", onWindowResize, { passive: true });
    window.visualViewport?.addEventListener("resize", onWindowResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerReset, { passive: true });
    window.addEventListener("blur", onPointerReset);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotion.addEventListener("change", onReducedMotionChange);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    return () => {
      disposed = true;
      clearTimeout(resizeTimer);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(revealRaf);
      resizeObserver?.disconnect();
      resizeObserver = null;
      dprMql?.removeEventListener("change", onDprChange);
      dprMql = null;
      window.removeEventListener("resize", onWindowResize);
      window.visualViewport?.removeEventListener("resize", onWindowResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerReset);
      window.removeEventListener("blur", onPointerReset);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      destroyResources();
    };
  });
</script>

<div class="shader-stage" aria-hidden="true">
  <div class="shader-fallback"></div>
  <canvas
    bind:this={canvas}
    class="shader-canvas"
    class:is-ready={glReady}
    style:transition={contextLostUi ? "none" : undefined}
  ></canvas>
  <div class="shader-scrim"></div>
</div>
