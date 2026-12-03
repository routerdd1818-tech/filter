// WebGL2 Film Grading, Auto-Color, 3D LUT (.cube), BlackPoint, 3-Mode GPU Blur,
// Halation, Light Leak, Grain & Vignette Engine (with full Canvas 2D fallback).

import { applyLutSample2D } from './lut.js';

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_tex;
uniform sampler2D u_lutTex;
uniform float u_hasLut;
uniform float u_lutSize;
uniform vec2 u_texelSize;
uniform vec2 u_resolution;

// Auto color
uniform float u_autoStrength;
uniform float u_autoExposure;
uniform float u_autoContrast;
uniform vec3 u_autoWB;

// User manual tune (including per-slot overrides)
uniform float u_userExposure;
uniform float u_userWarmth;
uniform float u_filmStrength;
uniform float u_grain;
uniform float u_vignette;
uniform float u_halation;
uniform int u_leakMode;
uniform float u_leakStrength;
uniform int u_blurMode;
uniform float u_blurStrength;
uniform float u_bypass;
uniform float u_seed;

// Film preset parameters
uniform float u_pExposure;
uniform float u_pContrast;
uniform float u_pSaturation;
uniform float u_pWarmth;
uniform float u_pTint;
uniform float u_pFade;
uniform float u_pBlackPoint;
uniform float u_pHighlights;
uniform float u_pShadows;
uniform vec3 u_pShadowTint;
uniform vec3 u_pHighlightTint;
uniform mat3 u_pMatrix;
uniform float u_pClarity;
uniform float u_pIsBW;

float luma(vec3 c) {
  return dot(c, vec3(0.2126, 0.7152, 0.0722));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 applyContrast(vec3 c, float amount) {
  vec3 lin = (c - 0.5) * (1.0 + amount) + 0.5;
  vec3 s = c * c * (3.0 - 2.0 * c);
  return mix(lin, mix(c, s, clamp(amount * 1.15, -0.5, 0.9)), 0.35);
}

vec3 applyWarmthTint(vec3 c, float warmth, float tint) {
  vec3 shift = vec3(
    1.0 + warmth * 0.18 + tint * 0.05,
    1.0 + warmth * 0.02 - tint * 0.09,
    1.0 - warmth * 0.20 + tint * 0.05
  );
  return c * shift;
}

vec3 screenBlend(vec3 base, vec3 blend) {
  return 1.0 - (1.0 - base) * (1.0 - blend);
}

// Trilinear 3D LUT sampling packed as 2D strip (width = N*N, height = N)
vec3 sample3DLut(vec3 c) {
  float N = max(2.0, u_lutSize);
  vec3 cc = clamp(c, 0.0, 1.0);
  float bScaled = cc.b * (N - 1.0);
  float slice0 = floor(bScaled);
  float slice1 = min(N - 1.0, slice0 + 1.0);
  float bFrac = bScaled - slice0;

  float uInSlice = (cc.r * (N - 1.0) + 0.5) / N;
  float v = (cc.g * (N - 1.0) + 0.5) / N;

  vec2 uv0 = vec2((slice0 + uInSlice) / N, v);
  vec2 uv1 = vec2((slice1 + uInSlice) / N, v);

  vec3 col0 = texture(u_lutTex, uv0).rgb;
  vec3 col1 = texture(u_lutTex, uv1).rgb;
  return mix(col0, col1, bFrac);
}

vec3 sampleVogelBlur(vec2 uv, float normRadius) {
  float minDim = min(u_resolution.x, u_resolution.y);
  vec2 radUv = vec2(normRadius * minDim) * u_texelSize;
  float rot = hash12(floor(uv * u_resolution) + 3.7) * 6.2831853;
  vec3 acc = texture(u_tex, uv).rgb;
  float totalW = 1.0;
  for (int i = 0; i < 16; i++) {
    float fi = float(i) + 0.5;
    float r = sqrt(fi / 16.0);
    float theta = fi * 2.3999632 + rot;
    vec2 off = vec2(cos(theta), sin(theta)) * r * radUv;
    vec2 suv = clamp(uv + off, vec2(0.001), vec2(0.999));
    float w = 1.0 - r * 0.25;
    acc += texture(u_tex, suv).rgb * w;
    totalW += w;
  }
  return acc / totalW;
}

vec3 gradeColor(vec3 rawCol, bool useClarity) {
  vec3 col = rawCol;

  // 1. Auto-Color Correction
  vec3 wbGain = mix(vec3(1.0), u_autoWB, u_autoStrength);
  col *= wbGain;
  col *= pow(2.0, u_autoExposure * u_autoStrength);
  col = applyContrast(col, u_autoContrast * u_autoStrength);
  col = clamp(col, 0.0, 1.0);

  // 2. Manual Exposure & Warmth (global + per-slot offset)
  col *= pow(2.0, u_userExposure);
  col = applyWarmthTint(col, u_userWarmth, 0.0);
  col = clamp(col, 0.0, 1.0);

  // 3. Either Imported .cube 3D LUT or Parametric Film Emulation
  vec3 graded;
  if (u_hasLut > 0.5) {
    graded = sample3DLut(col);
  } else {
    graded = col;
    graded *= pow(2.0, u_pExposure);
    graded = applyWarmthTint(graded, u_pWarmth, u_pTint);

    if (useClarity && abs(u_pClarity) > 0.005) {
      vec2 stepUv = u_texelSize * 2.2;
      vec3 blur = (
        texture(u_tex, v_uv + vec2(stepUv.x, 0.0)).rgb +
        texture(u_tex, v_uv - vec2(stepUv.x, 0.0)).rgb +
        texture(u_tex, v_uv + vec2(0.0, stepUv.y)).rgb +
        texture(u_tex, v_uv - vec2(0.0, stepUv.y)).rgb
      ) * 0.25;
      blur *= wbGain * pow(2.0, u_autoExposure * u_autoStrength + u_userExposure + u_pExposure);
      graded = graded + (graded - clamp(blur, 0.0, 1.0)) * u_pClarity * 0.9;
    }

    graded = clamp(graded, 0.0, 1.0);

    float y0 = luma(graded);
    float shadowMask = pow(1.0 - y0, 2.2);
    float highMask = pow(y0, 2.0);
    graded += vec3(u_pShadows * 0.16 * shadowMask);
    graded += vec3(u_pHighlights * 0.18 * highMask);
    graded = applyContrast(clamp(graded, 0.0, 1.0), u_pContrast);
    graded = clamp(u_pMatrix * graded, 0.0, 1.0);

    float y1 = luma(graded);
    if (u_pIsBW > 0.5) {
      float bw = dot(graded, vec3(0.34, 0.54, 0.12));
      graded = vec3(bw);
    } else {
      graded = mix(vec3(y1), graded, 1.0 + u_pSaturation);
    }

    float y2 = luma(clamp(graded, 0.0, 1.0));
    graded += u_pShadowTint * pow(1.0 - y2, 1.8);
    graded += u_pHighlightTint * pow(y2, 1.8);

    if (u_pBlackPoint > 0.0005) {
      graded = max(vec3(0.0), (graded - vec3(u_pBlackPoint)) / max(0.001, 1.0 - u_pBlackPoint));
    }
    graded = mix(vec3(u_pFade), vec3(1.0), clamp(graded, 0.0, 1.0));
  }

  return mix(col, clamp(graded, 0.0, 1.0), u_filmStrength);
}

vec3 computeLightLeak(vec2 uv, int mode, float strength) {
  if (mode == 0 || strength <= 0.001) return vec3(0.0);
  vec3 leak = vec3(0.0);
  if (mode == 1) {
    float edge = smoothstep(0.42, 0.0, uv.x + sin(uv.y * 4.5) * 0.045);
    float band = 0.65 + 0.35 * sin(uv.y * 3.14159);
    float hot = smoothstep(0.18, 0.0, uv.x);
    leak = (vec3(1.0, 0.36, 0.08) * edge * band + vec3(1.0, 0.72, 0.25) * hot * 0.55) * 0.85;
  } else if (mode == 2) {
    float d1 = length((uv - vec2(0.95, 0.06)) * vec2(1.0, 1.35));
    float d2 = length((uv - vec2(0.76, 0.20)) * vec2(1.1, 1.4));
    float g1 = smoothstep(0.68, 0.0, d1);
    float g2 = smoothstep(0.50, 0.0, d2);
    leak = vec3(1.0, 0.44, 0.12) * g1 * 0.85 + vec3(0.95, 0.18, 0.16) * g2 * 0.45;
  } else if (mode == 3) {
    float strip = smoothstep(0.32, 0.0, uv.x + (uv.y - 0.5) * 0.08);
    float core = smoothstep(0.14, 0.0, uv.x);
    float bottomGlow = smoothstep(0.45, 0.0, 1.0 - uv.y) * smoothstep(0.65, 0.0, uv.x);
    leak = vec3(0.96, 0.22, 0.06) * strip * 0.85
         + vec3(1.0, 0.76, 0.22) * core * 0.65
         + vec3(0.72, 0.14, 0.28) * bottomGlow * 0.35;
  }
  return clamp(leak * strength, 0.0, 1.0);
}

void main() {
  vec4 src = texture(u_tex, v_uv);
  if (u_bypass > 0.5) {
    outColor = src;
    return;
  }

  vec3 col = gradeColor(src.rgb, true);

  if (u_blurMode > 0 && u_blurStrength > 0.01) {
    if (u_blurMode == 1) {
      vec3 rawBlur = sampleVogelBlur(v_uv, 0.020 * u_blurStrength);
      vec3 gradedBlur = gradeColor(rawBlur, false);
      float hiWeight = smoothstep(0.45, 0.95, luma(gradedBlur));
      vec3 glow = screenBlend(col, gradedBlur * (0.35 + hiWeight * 0.45) * u_blurStrength);
      col = mix(glow, gradedBlur, u_blurStrength * 0.26);
    } else if (u_blurMode == 2) {
      vec2 aspect = vec2(u_resolution.x / max(1.0, u_resolution.y), 1.0);
      float dist = length((v_uv - 0.5) * aspect) / max(0.75, min(aspect.x, 1.25));
      float mask = smoothstep(0.22, 0.72, dist);
      if (mask > 0.005) {
        vec3 rawBlur = sampleVogelBlur(v_uv, 0.026 * u_blurStrength * mask);
        vec3 gradedBlur = gradeColor(rawBlur, false);
        col = mix(col, gradedBlur, mask);
      }
    } else if (u_blurMode == 3) {
      vec3 rawBlur = sampleVogelBlur(v_uv, 0.028 * u_blurStrength);
      col = gradeColor(rawBlur, false);
    }
  }

  if (u_halation > 0.01) {
    vec3 bloom = vec3(0.0);
    float radii[2] = float[2](5.0, 11.0);
    for (int rIdx = 0; rIdx < 2; rIdx++) {
      float rad = radii[rIdx];
      vec2 off = u_texelSize * rad;
      vec3 s1 = texture(u_tex, v_uv + vec2(off.x, 0.0)).rgb;
      vec3 s2 = texture(u_tex, v_uv - vec2(off.x, 0.0)).rgb;
      vec3 s3 = texture(u_tex, v_uv + vec2(0.0, off.y)).rgb;
      vec3 s4 = texture(u_tex, v_uv - vec2(0.0, off.y)).rgb;
      float h = (
        max(0.0, luma(s1) - 0.72) +
        max(0.0, luma(s2) - 0.72) +
        max(0.0, luma(s3) - 0.72) +
        max(0.0, luma(s4) - 0.72)
      ) * 0.25;
      bloom += vec3(1.0, 0.22, 0.06) * h * (rIdx == 0 ? 1.45 : 0.95);
    }
    col = screenBlend(col, clamp(bloom * u_halation * 1.25, 0.0, 0.95));
  }

  if (u_leakMode > 0 && u_leakStrength > 0.01) {
    vec3 leak = computeLightLeak(v_uv, u_leakMode, u_leakStrength);
    col = screenBlend(col, leak);
  }

  if (u_grain > 0.005) {
    vec2 grainCoord = floor(v_uv / (u_texelSize * 1.45));
    float n = (hash12(grainCoord + u_seed) - 0.5) * 2.0;
    float lum = luma(col);
    float weight = 1.0 - smoothstep(0.65, 1.0, lum) * 0.65;
    col += vec3(n * u_grain * 0.095 * weight);
  }

  if (u_vignette > 0.005) {
    vec2 d = (v_uv - 0.5);
    float dist = length(d) * 1.42;
    float vig = smoothstep(0.48, 1.25, dist);
    col *= 1.0 - vig * u_vignette * 0.62;
  }

  outColor = vec4(clamp(col, 0.0, 1.0), src.a);
}
`;

function compileShader(gl, type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log}`);
  }
  return shader;
}

export class FilmEngine {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.gl = null;
    this.program = null;
    this.uniforms = {};
    this.texture = null;
    this.lutTexture = null;
    this.boundLutId = null;
    this.mode = '2d';

    try {
      const gl = this.canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      if (gl) {
        this._initWebGL(gl);
        this.gl = gl;
        this.mode = 'webgl2';
      }
    } catch (err) {
      console.warn('WebGL2 unavailable, falling back to Canvas 2D pipeline:', err);
      this.gl = null;
      this.mode = '2d';
    }
  }

  _initWebGL(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const names = [
      'u_tex', 'u_lutTex', 'u_hasLut', 'u_lutSize', 'u_texelSize', 'u_resolution',
      'u_autoStrength', 'u_autoExposure', 'u_autoContrast', 'u_autoWB',
      'u_userExposure', 'u_userWarmth', 'u_filmStrength',
      'u_grain', 'u_vignette', 'u_halation', 'u_leakMode', 'u_leakStrength',
      'u_blurMode', 'u_blurStrength', 'u_bypass', 'u_seed',
      'u_pExposure', 'u_pContrast', 'u_pSaturation', 'u_pWarmth', 'u_pTint',
      'u_pFade', 'u_pBlackPoint', 'u_pHighlights', 'u_pShadows', 'u_pShadowTint', 'u_pHighlightTint',
      'u_pMatrix', 'u_pClarity', 'u_pIsBW',
    ];
    for (const name of names) {
      this.uniforms[name] = gl.getUniformLocation(prog, name);
    }

    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.lutTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.lutTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // 1x1 dummy pixel so sampler2D unit 1 is always complete
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  }

  renderToCanvas(source, autoParams, preset, tune, options = {}) {
    const sw = source.naturalWidth || source.width;
    const sh = source.naturalHeight || source.height;
    const maxDim = options.maxDim || 1440;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const w = Math.max(1, Math.round(sw * scale));
    const h = Math.max(1, Math.round(sh * scale));

    const outCanvas = options.targetCanvas || document.createElement('canvas');
    if (outCanvas.width !== w || outCanvas.height !== h) {
      outCanvas.width = w;
      outCanvas.height = h;
    }

    if (this.mode === 'webgl2' && this.gl) {
      this._renderWebGL(source, w, h, autoParams, preset, tune, options.bypass || false, options.lut || null);
      const ctx = outCanvas.getContext('2d');
      ctx.drawImage(this.canvas, 0, 0, w, h);
    } else {
      this._renderFallback2D(source, outCanvas, w, h, autoParams, preset, tune, options.bypass || false, options.lut || null);
    }
    return outCanvas;
  }

  _renderWebGL(source, w, h, autoParams, preset, tune, bypass, lut) {
    const gl = this.gl;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.lutTexture);
    if (lut && lut.rgba && lut.size >= 2) {
      if (this.boundLutId !== lut.id) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          lut.size * lut.size,
          lut.size,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          lut.rgba
        );
        this.boundLutId = lut.id;
      }
    }

    const u = this.uniforms;
    const auto = autoParams || { exposure: 0, contrast: 0, wbR: 1, wbG: 1, wbB: 1 };
    const autoStr = tune.autoEnabled ? tune.autoStrength : 0;

    gl.uniform1i(u.u_tex, 0);
    gl.uniform1i(u.u_lutTex, 1);
    gl.uniform1f(u.u_hasLut, lut && lut.rgba ? 1.0 : 0.0);
    gl.uniform1f(u.u_lutSize, lut && lut.size ? lut.size : 2.0);
    gl.uniform2f(u.u_texelSize, 1 / w, 1 / h);
    gl.uniform2f(u.u_resolution, w, h);
    gl.uniform1f(u.u_autoStrength, autoStr);
    gl.uniform1f(u.u_autoExposure, auto.exposure);
    gl.uniform1f(u.u_autoContrast, auto.contrast);
    gl.uniform3f(u.u_autoWB, auto.wbR, auto.wbG, auto.wbB);

    gl.uniform1f(u.u_userExposure, tune.exposure);
    gl.uniform1f(u.u_userWarmth, tune.warmth);
    gl.uniform1f(u.u_filmStrength, tune.filmStrength);
    gl.uniform1f(u.u_grain, tune.grain);
    gl.uniform1f(u.u_vignette, tune.vignette);
    gl.uniform1f(u.u_halation, tune.halation);
    gl.uniform1i(u.u_leakMode, tune.leakMode || 0);
    gl.uniform1f(u.u_leakStrength, tune.leakStrength || 0);
    gl.uniform1i(u.u_blurMode, tune.blurMode || 0);
    gl.uniform1f(u.u_blurStrength, tune.blurStrength || 0);
    gl.uniform1f(u.u_bypass, bypass ? 1.0 : 0.0);
    gl.uniform1f(u.u_seed, 17.3);

    gl.uniform1f(u.u_pExposure, preset.exposure || 0);
    gl.uniform1f(u.u_pContrast, preset.contrast || 0);
    gl.uniform1f(u.u_pSaturation, preset.saturation || 0);
    gl.uniform1f(u.u_pWarmth, preset.warmth || 0);
    gl.uniform1f(u.u_pTint, preset.tint || 0);
    gl.uniform1f(u.u_pFade, preset.fade || 0);
    gl.uniform1f(u.u_pBlackPoint, preset.blackPoint || 0);
    gl.uniform1f(u.u_pHighlights, preset.highlights || 0);
    gl.uniform1f(u.u_pShadows, preset.shadows || 0);
    gl.uniform3fv(u.u_pShadowTint, preset.shadowTint || [0, 0, 0]);
    gl.uniform3fv(u.u_pHighlightTint, preset.highlightTint || [0, 0, 0]);
    const m = preset.matrix || [1, 0, 0, 0, 1, 0, 0, 0, 1];
    gl.uniformMatrix3fv(
      u.u_pMatrix,
      false,
      new Float32Array([m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]])
    );
    gl.uniform1f(u.u_pClarity, preset.clarity || 0);
    gl.uniform1f(u.u_pIsBW, preset.isBW ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _renderFallback2D(source, outCanvas, w, h, autoParams, preset, tune, bypass, lut) {
    const ctx = outCanvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, w, h);
    if (bypass) return;

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const auto = autoParams || { exposure: 0, contrast: 0, wbR: 1, wbG: 1, wbB: 1 };
    const autoStr = tune.autoEnabled ? tune.autoStrength : 0;
    const wbR = 1 + (auto.wbR - 1) * autoStr;
    const wbG = 1 + (auto.wbG - 1) * autoStr;
    const wbB = 1 + (auto.wbB - 1) * autoStr;
    const expGain = Math.pow(2, auto.exposure * autoStr + tune.exposure);
    const pExp = Math.pow(2, preset.exposure || 0);
    const bp = preset.blackPoint || 0;
    const fStr = tune.filmStrength;
    const m = preset.matrix || [1, 0, 0, 0, 1, 0, 0, 0, 1];

    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

    for (let i = 0; i < d.length; i += 4) {
      let r = clamp01((d[i] / 255) * wbR * expGain * (1 + tune.warmth * 0.18));
      let g = clamp01((d[i + 1] / 255) * wbG * expGain);
      let b = clamp01((d[i + 2] / 255) * wbB * expGain * (1 - tune.warmth * 0.20));

      let gr, gg, gb;
      if (lut && lut.rgba) {
        [gr, gg, gb] = applyLutSample2D(r, g, b, lut);
      } else {
        gr = clamp01(r * pExp * (1 + (preset.warmth || 0) * 0.18));
        gg = clamp01(g * pExp);
        gb = clamp01(b * pExp * (1 - (preset.warmth || 0) * 0.20));

        const mr = clamp01(m[0] * gr + m[1] * gg + m[2] * gb);
        const mg = clamp01(m[3] * gr + m[4] * gg + m[5] * gb);
        const mb = clamp01(m[6] * gr + m[7] * gg + m[8] * gb);
        gr = mr; gg = mg; gb = mb;

        const cFactor = 1 + (preset.contrast || 0);
        gr = clamp01((gr - 0.5) * cFactor + 0.5);
        gg = clamp01((gg - 0.5) * cFactor + 0.5);
        gb = clamp01((gb - 0.5) * cFactor + 0.5);

        if (preset.isBW) {
          const bw = 0.34 * gr + 0.54 * gg + 0.12 * gb;
          gr = gg = gb = bw;
        } else {
          const lum = 0.2126 * gr + 0.7152 * gg + 0.0722 * gb;
          const sat = 1 + (preset.saturation || 0);
          gr = clamp01(lum + (gr - lum) * sat);
          gg = clamp01(lum + (gg - lum) * sat);
          gb = clamp01(lum + (gb - lum) * sat);
        }

        if (bp > 0.0005) {
          gr = clamp01((gr - bp) / (1 - bp));
          gg = clamp01((gg - bp) / (1 - bp));
          gb = clamp01((gb - bp) / (1 - bp));
        }
        const fade = preset.fade || 0;
        gr = fade + gr * (1 - fade);
        gg = fade + gg * (1 - fade);
        gb = fade + gb * (1 - fade);
      }

      r = r + (gr - r) * fStr;
      g = g + (gg - g) * fStr;
      b = b + (gb - b) * fStr;

      d[i] = Math.round(clamp01(r) * 255);
      d[i + 1] = Math.round(clamp01(g) * 255);
      d[i + 2] = Math.round(clamp01(b) * 255);
    }
    ctx.putImageData(img, 0, 0);

    if (tune.blurMode > 0 && tune.blurStrength > 0.01) {
      const blurPx = Math.max(1, Math.round(Math.min(w, h) * 0.014 * tune.blurStrength));
      const tmp = document.createElement('canvas');
      tmp.width = w;
      tmp.height = h;
      const tctx = tmp.getContext('2d');
      tctx.filter = `blur(${blurPx}px)`;
      tctx.drawImage(outCanvas, 0, 0);
      ctx.save();
      if (tune.blurMode === 3) {
        ctx.drawImage(tmp, 0, 0);
      } else if (tune.blurMode === 1) {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.38 * tune.blurStrength;
        ctx.drawImage(tmp, 0, 0);
      } else if (tune.blurMode === 2) {
        const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.22, w / 2, h / 2, Math.max(w, h) * 0.6);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        const sharp = document.createElement('canvas');
        sharp.width = w;
        sharp.height = h;
        const sctx = sharp.getContext('2d');
        sctx.drawImage(outCanvas, 0, 0);
        sctx.globalCompositeOperation = 'destination-in';
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, w, h);
        ctx.drawImage(tmp, 0, 0);
        ctx.drawImage(sharp, 0, 0);
      }
      ctx.restore();
    }
  }
}
