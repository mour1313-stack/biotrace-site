/* eslint-disable */
// @ts-nocheck — code d'origine (21st.dev « Admit One Ticket ») en JavaScript non typé.
"use client";

/**
 * Adaptation de « Admit One Ticket » (21st.dev, textures Paper Shaders).
 * Conservé : la forme du ticket, la texture animée en WebGL, l'inclinaison au survol.
 * Retiré : la texture à partir d'image, les remix aléatoires et le son d'obturateur.
 * Ajouté : `stub` pour placer un contenu (QR code, prix) dans le talon,
 * et un repli sur la couleur de fond si WebGL n'est pas disponible.
 */

import * as React from "react";
import { forwardRef, memo, useEffect, useRef, useState } from "react";

var vertexShaderSource = `#version 300 es
precision mediump float;
layout(location = 0) in vec4 a_position;
void main() {
  gl_Position = a_position;
}`;

var DEFAULT_MAX_PIXEL_COUNT = 1920 * 1080 * 4;

class ShaderMount {
  rafId = null;
  lastRenderTime = 0;
  currentFrame = 0;
  speed = 0;
  currentSpeed = 0;
  hasBeenDisposed = false;
  resolutionChanged = true;
  uniformCache = {};
  renderScale = 1;
  parentWidth = 0;
  parentHeight = 0;
  parentDevicePixelWidth = 0;
  parentDevicePixelHeight = 0;
  devicePixelsSupported = false;
  resizeObserver = null;
  program = null;

  constructor(parentElement, fragmentShader, uniforms, speed = 0, frame = 0, minPixelRatio = 2, maxPixelCount = DEFAULT_MAX_PIXEL_COUNT) {
    this.parentElement = parentElement;
    if (!document.querySelector("style[data-paper-shader]")) {
      const styleElement = document.createElement("style");
      styleElement.innerHTML = defaultStyle;
      styleElement.setAttribute("data-paper-shader", "");
      document.head.prepend(styleElement);
    }
    const canvasElement = document.createElement("canvas");
    this.canvasElement = canvasElement;
    this.parentElement.prepend(canvasElement);
    this.fragmentShader = fragmentShader;
    this.providedUniforms = uniforms;
    this.currentFrame = frame;
    this.minPixelRatio = minPixelRatio;
    this.maxPixelCount = maxPixelCount;
    const gl = canvasElement.getContext("webgl2", { premultipliedAlpha: true });
    if (!gl) {
      canvasElement.remove();
      throw new Error("WebGL2 indisponible");
    }
    this.gl = gl;
    this.program = createProgram(gl, vertexShaderSource, fragmentShader);
    if (!this.program) {
      canvasElement.remove();
      throw new Error("Shader non compilé");
    }
    const loc = gl.getAttribLocation(this.program, "a_position");
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.uniformLocations = {
      u_time: gl.getUniformLocation(this.program, "u_time"),
      u_pixelRatio: gl.getUniformLocation(this.program, "u_pixelRatio"),
      u_resolution: gl.getUniformLocation(this.program, "u_resolution"),
    };
    Object.keys(uniforms).forEach((key) => {
      this.uniformLocations[key] = gl.getUniformLocation(this.program, key);
    });
    this.setUniformValues(uniforms);
    this.setupResizeObserver();
    this.setSpeed(speed);
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  setupResizeObserver = () => {
    this.resizeObserver = new ResizeObserver(([entry]) => {
      if (entry?.borderBoxSize?.[0]) {
        const px = entry.devicePixelContentBoxSize?.[0];
        if (px !== undefined) {
          this.devicePixelsSupported = true;
          this.parentDevicePixelWidth = px.inlineSize;
          this.parentDevicePixelHeight = px.blockSize;
        }
        this.parentWidth = entry.borderBoxSize[0].inlineSize;
        this.parentHeight = entry.borderBoxSize[0].blockSize;
      }
      this.handleResize();
    });
    this.resizeObserver.observe(this.parentElement);
  };

  handleResize = () => {
    const dpr = Math.max(1, window.devicePixelRatio);
    let w, h;
    if (this.devicePixelsSupported) {
      const s = Math.max(1, this.minPixelRatio / dpr);
      w = this.parentDevicePixelWidth * s;
      h = this.parentDevicePixelHeight * s;
    } else {
      const s = Math.max(dpr, this.minPixelRatio);
      w = Math.round(this.parentWidth) * s;
      h = Math.round(this.parentHeight) * s;
    }
    const k = Math.min(1, Math.sqrt(this.maxPixelCount) / Math.sqrt(Math.max(1, w * h)));
    const nw = Math.max(1, Math.round(w * k));
    const nh = Math.max(1, Math.round(h * k));
    const scale = nw / Math.max(1, Math.round(this.parentWidth));
    if (this.canvasElement.width !== nw || this.canvasElement.height !== nh || this.renderScale !== scale) {
      this.renderScale = scale;
      this.canvasElement.width = nw;
      this.canvasElement.height = nh;
      this.resolutionChanged = true;
      this.gl.viewport(0, 0, nw, nh);
      this.render(performance.now());
    }
  };

  render = (now) => {
    if (this.hasBeenDisposed || !this.program) return;
    const dt = now - this.lastRenderTime;
    this.lastRenderTime = now;
    if (this.currentSpeed !== 0) this.currentFrame += dt * this.currentSpeed;
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform1f(this.uniformLocations.u_time, this.currentFrame * 1e-3);
    if (this.resolutionChanged) {
      gl.uniform2f(this.uniformLocations.u_resolution, gl.canvas.width, gl.canvas.height);
      gl.uniform1f(this.uniformLocations.u_pixelRatio, this.renderScale);
      this.resolutionChanged = false;
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (this.currentSpeed !== 0) this.rafId = requestAnimationFrame(this.render);
    else this.rafId = null;
  };

  setUniformValues = (updated) => {
    const gl = this.gl;
    gl.useProgram(this.program);
    Object.entries(updated).forEach(([key, value]) => {
      const cacheValue = Array.isArray(value) ? value.join(",") : value;
      if (this.uniformCache[key] === cacheValue) return;
      this.uniformCache[key] = cacheValue;
      const location = this.uniformLocations[key];
      if (!location) return;
      if (Array.isArray(value)) {
        if (value.length === 2) gl.uniform2fv(location, value);
        else if (value.length === 3) gl.uniform3fv(location, value);
        else if (value.length === 4) gl.uniform4fv(location, value);
      } else if (typeof value === "number") gl.uniform1f(location, value);
      else if (typeof value === "boolean") gl.uniform1i(location, value ? 1 : 0);
    });
  };

  setUniforms = (u) => {
    this.setUniformValues(u);
    this.render(performance.now());
  };

  setSpeed = (s = 1) => {
    this.speed = s;
    this.setCurrentSpeed(document.hidden ? 0 : s);
  };

  setCurrentSpeed = (s) => {
    this.currentSpeed = s;
    if (this.rafId === null && s !== 0) {
      this.lastRenderTime = performance.now();
      this.rafId = requestAnimationFrame(this.render);
    }
    if (this.rafId !== null && s === 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  handleVisibility = () => this.setCurrentSpeed(document.hidden ? 0 : this.speed);

  dispose = () => {
    this.hasBeenDisposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.program) this.gl.deleteProgram(this.program);
    this.program = null;
    this.resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.canvasElement.remove();
  };
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("Shader : " + gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vs, fs) {
  const format = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.MEDIUM_FLOAT);
  if (format && format.precision < 23) {
    vs = vs.replace(/precision\s+(lowp|mediump)\s+float;/g, "precision highp float;");
    fs = fs.replace(/precision\s+(lowp|mediump)\s+float/g, "precision highp float");
  }
  const v = createShader(gl, gl.VERTEX_SHADER, vs);
  const f = createShader(gl, gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  const program = gl.createProgram();
  gl.attachShader(program, v);
  gl.attachShader(program, f);
  gl.linkProgram(program);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

var defaultStyle = `@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;
    & canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }
  }
}`;

var simplexNoise = `
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

var ditheringFragmentShader = `#version 300 es
precision mediump float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;
uniform float u_pxSize;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_shape;
uniform float u_type;

out vec4 fragColor;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

${simplexNoise}

float hash11(float p) {
  p = fract(p * 0.3183099) + 0.1;
  p *= p + 19.19;
  return fract(p * p);
}
float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;
  if (size == 2) return float(bayer2x2[index]) / 4.0;
  if (size == 4) return float(bayer4x4[index]) / 16.0;
  if (size == 8) return float(bayer8x8[index]) / 64.0;
  return 0.0;
}

void main() {
  float t = .5 * u_time;
  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  float r = u_rotation * PI / 180.;
  mat2 rot = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 shapeUV = (normalizedUV - .5) * u_resolution / u_pixelRatio;
  shapeUV += vec2(-u_offsetX, u_offsetY) * u_resolution / u_pixelRatio;
  shapeUV /= u_scale;
  shapeUV = rot * shapeUV;

  float shape = 0.;
  if (u_shape < 1.5) {
    shapeUV *= .001;
    float noise = .5 * snoise(shapeUV - vec2(0., .3 * t));
    noise += .5 * snoise(2. * shapeUV + vec2(0., .32 * t));
    shape = smoothstep(0.3, 0.9, 0.5 + 0.5 * noise);
  } else if (u_shape < 2.5) {
    shapeUV *= .003;
    for (float i = 1.0; i < 6.0; i++) {
      shapeUV.x += 0.6 / i * cos(i * 2.5 * shapeUV.y + t);
      shapeUV.y += 0.6 / i * cos(i * 1.5 * shapeUV.x + t);
    }
    shape = .15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
    shape = smoothstep(0.02, 1., shape);
  } else {
    shapeUV *= .05;
    float stripeIdx = floor(2. * shapeUV.x / TWO_PI);
    float rand = hash11(stripeIdx * 10.);
    rand = sign(rand - .5) * pow(.1 + abs(rand), .4);
    shape = sin(shapeUV.x) * cos(shapeUV.y - 5. * rand * t);
    shape = pow(abs(shape), 6.);
  }

  int type = int(floor(u_type));
  float dithering = 0.0;
  if (type == 1) dithering = step(hash21(canvasPixelizedUV), shape);
  else if (type == 2) dithering = getBayerValue(pxSizeUV, 2);
  else if (type == 3) dithering = getBayerValue(pxSizeUV, 4);
  else dithering = getBayerValue(pxSizeUV, 8);

  dithering -= .5;
  float res = step(.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;
  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;
  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);
  fragColor = vec4(color, opacity);
}
`;

var DitheringShapes = { simplex: 1, warp: 2, dots: 3 };
var DitheringTypes = { random: 1, "2x2": 2, "4x4": 3, "8x8": 4 };

function hexToRgba(hex) {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  if (hex.length === 6) hex = hex + "ff";
  return [0, 2, 4, 6].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

var ShaderMountComponent = forwardRef(function ShaderMountImpl(
  { fragmentShader, uniforms, speed = 0, frame = 0, style, ...divProps },
  forwardedRef,
) {
  const divRef = useRef(null);
  const mountRef = useRef(null);

  useEffect(() => {
    if (!divRef.current) return;
    try {
      mountRef.current = new ShaderMount(divRef.current, fragmentShader, uniforms, speed, frame);
      divRef.current.setAttribute("data-paper-shader", "");
    } catch {
      // Pas de WebGL : la couleur de fond du ticket reste visible.
      mountRef.current = null;
    }
    return () => {
      mountRef.current?.dispose();
      mountRef.current = null;
    };
  }, [fragmentShader]);

  useEffect(() => {
    mountRef.current?.setUniforms(uniforms);
  }, [uniforms]);

  useEffect(() => {
    mountRef.current?.setSpeed(speed);
  }, [speed]);

  return (
    <div
      ref={(el) => {
        divRef.current = el;
        if (typeof forwardedRef === "function") forwardedRef(el);
        else if (forwardedRef) forwardedRef.current = el;
      }}
      style={style}
      {...divProps}
    />
  );
});

var Dithering = memo(function DitheringImpl({
  speed = 1,
  colorBack = "#000000",
  colorFront = "#00b2ff",
  shape = "warp",
  type = "random",
  size = 2,
  scale = 1,
  rotation = 0,
  offsetX = 0,
  offsetY = 0,
  ...props
}) {
  const uniforms = React.useMemo(
    () => ({
      u_colorBack: hexToRgba(colorBack),
      u_colorFront: hexToRgba(colorFront),
      u_shape: DitheringShapes[shape] ?? 2,
      u_type: DitheringTypes[type] ?? 1,
      u_pxSize: size,
      u_scale: scale,
      u_rotation: rotation,
      u_offsetX: offsetX,
      u_offsetY: offsetY,
    }),
    [colorBack, colorFront, shape, type, size, scale, rotation, offsetX, offsetY],
  );
  return <ShaderMountComponent {...props} speed={speed} fragmentShader={ditheringFragmentShader} uniforms={uniforms} />;
});

const REF = 741;

export const TICKET_GEOMETRY = {
  aspect: 741 / 425,
  cornerRadius: 25 / REF,
  notchRadius: 21 / REF,
  perforation: 520 / REF,
};

export const TICKET_LAYOUT = {
  padding: 50 / REF,
  labelTop: 50 / REF,
  labelSize: 19.72 / REF,
  labelLead: 28 / REF,
  labelTracking: 0.016,
  nameTop: 150 / REF,
  nameSize: 64.79 / REF,
  nameLead: 65 / REF,
  nameTracking: -0.01,
  footerTop: 350 / REF,
  footerSize: 17 / REF,
  footerTracking: 0.016,
  stubSize: 67.61 / REF,
  stubOpacity: 0.88,
  watermarkSize: 144 / REF,
  watermarkOpacity: 0.6,
  watermarkColor: "#ffdcbe",
  inkColor: "#5a3520",
};

export const TICKET_TEXTURE = {
  colorBack: "#ef671c",
  colorFront: "#ffc691",
  shape: "warp",
  type: "random",
  size: 0.5,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  speed: 0.4,
};

export function ticketClipPath(width, height, geometry = TICKET_GEOMETRY) {
  const r = geometry.cornerRadius * width;
  const n = geometry.notchRadius * width;
  const p = geometry.perforation * width;
  return [
    `M ${r} 0`,
    `L ${p - n} 0`,
    `A ${n} ${n} 0 0 0 ${p + n} 0`,
    `L ${width - r} 0`,
    `A ${r} ${r} 0 0 0 ${width} ${r}`,
    `L ${width} ${height - r}`,
    `A ${r} ${r} 0 0 0 ${width - r} ${height}`,
    `L ${p + n} ${height}`,
    `A ${n} ${n} 0 0 0 ${p - n} ${height}`,
    `L ${r} ${height}`,
    `A ${r} ${r} 0 0 0 0 ${height - r}`,
    `L 0 ${r}`,
    `A ${r} ${r} 0 0 0 ${r} 0`,
    "Z",
  ].join(" ");
}

function splitName(name, max = 3) {
  const clean = name.trim().replace(/\s+/g, " ").toUpperCase();
  if (!clean) return [];
  const lines = [];
  for (const word of clean.split(" ")) {
    if (lines.length < max) lines.push(word);
    else lines[lines.length - 1] = `${lines[lines.length - 1]} ${word}`;
  }
  return lines;
}

function fitScale(lines, { availableWidth, availableHeight, fontSize, lineHeight, tracking }) {
  if (lines.length === 0 || fontSize <= 0 || availableWidth <= 0) return 1;
  const longest = Math.max(...lines.map((l) => l.length));
  const charWidth = (0.6 + tracking) * fontSize;
  const block = lines.length * lineHeight;
  return Math.max(
    0.05,
    Math.min(1, availableWidth / (longest * charWidth), block > 0 && availableHeight > 0 ? availableHeight / block : 1),
  );
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(MOTION_QUERY);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
}

export function TicketCard({
  name,
  lines: linesProp,
  presenter,
  event,
  venue,
  dates,
  stubText,
  stub,
  watermark,
  width = REF,
  geometry = TICKET_GEOMETRY,
  layout = TICKET_LAYOUT,
  texture = TICKET_TEXTURE,
  className,
}) {
  const height = width / geometry.aspect;
  const perfX = geometry.perforation * width;
  const reduced = usePrefersReducedMotion();
  const lines = linesProp ?? splitName(name ?? "");
  const scale = fitScale(lines, {
    availableWidth: perfX - layout.padding * width - 0.03 * width,
    availableHeight: layout.footerTop * width - layout.nameTop * width - 0.02 * width,
    fontSize: layout.nameSize * width,
    lineHeight: layout.nameLead * width,
    tracking: layout.nameTracking,
  });
  const shaderStyle = { position: "absolute", inset: 0, width, height };

  return (
    <div
      className={`relative select-none ${className ?? ""}`}
      style={{ width, height, clipPath: `path('${ticketClipPath(width, height, geometry)}')` }}
    >
      <div className="absolute inset-0" style={{ background: texture.colorBack }} />
      <Dithering
        aria-hidden
        colorBack={texture.colorBack}
        colorFront={texture.colorFront}
        shape={texture.shape}
        type={texture.type}
        size={texture.size}
        scale={texture.scale}
        rotation={texture.rotation}
        offsetX={texture.offsetX}
        offsetY={texture.offsetY}
        speed={reduced ? 0 : texture.speed}
        style={shaderStyle}
      />
      <div
        aria-hidden
        className="absolute top-0 bottom-0"
        style={{
          left: perfX,
          width: Math.max(1, 0.0022 * width),
          backgroundImage: `repeating-linear-gradient(to bottom, ${layout.inkColor}55 0 ${0.012 * width}px, transparent ${0.012 * width}px ${0.024 * width}px)`,
        }}
      />
      {watermark ? (
        <div
          aria-hidden
          className="pointer-events-none absolute grid place-items-center font-bold tabular-nums"
          style={{ left: perfX, top: 0, width: width - perfX, height, color: layout.watermarkColor, opacity: layout.watermarkOpacity }}
        >
          <span style={{ writingMode: "vertical-rl", fontSize: layout.watermarkSize * width, lineHeight: 1, letterSpacing: "-0.04em" }}>
            {watermark}
          </span>
        </div>
      ) : null}
      <div className="absolute inset-0" style={{ color: layout.inkColor }}>
        <div
          className="absolute whitespace-pre uppercase"
          style={{
            left: layout.padding * width,
            top: layout.labelTop * width,
            fontSize: layout.labelSize * width,
            lineHeight: `${layout.labelLead * width}px`,
            letterSpacing: `${layout.labelTracking}em`,
          }}
        >
          {presenter}
          {"\n"}
          {event}
        </div>
        <div
          className="absolute font-bold"
          style={{
            left: layout.padding * width,
            top: layout.nameTop * width,
            fontSize: layout.nameSize * width * scale,
            lineHeight: `${layout.nameLead * width * scale}px`,
            letterSpacing: `${layout.nameTracking}em`,
          }}
        >
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
        <div
          className="absolute whitespace-nowrap uppercase"
          style={{
            left: layout.padding * width,
            top: layout.footerTop * width,
            fontSize: layout.footerSize * width,
            letterSpacing: `${layout.footerTracking}em`,
          }}
        >
          {venue}
          {dates ? ` · ${dates}` : null}
        </div>
        <div
          className="absolute grid place-items-center font-medium whitespace-nowrap uppercase"
          style={{ left: perfX, top: 0, width: width - perfX, height, opacity: stub ? 1 : layout.stubOpacity }}
        >
          {stub ?? (
            <span style={{ writingMode: "vertical-rl", fontSize: layout.stubSize * width }}>{stubText}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export function TiltCard({ children, clipPath, maxTilt = 9, scale = 1.02, glare = 0.16, className }) {
  const cardRef = React.useRef(null);
  const glareRef = React.useRef(null);
  const [hovering, setHovering] = React.useState(false);
  const reduced = usePrefersReducedMotion();
  const onMove = React.useCallback(
    (e) => {
      const el = cardRef.current;
      if (!el || reduced || e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1200px) rotateX(${-(dy * 2) * maxTilt}deg) rotateY(${dx * 2 * maxTilt}deg) scale(${scale})`;
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(38% 55% at ${(dx + 0.5) * 100}% ${(dy + 0.5) * 100}%, rgba(255,255,255,${glare}) 0%, rgba(255,255,255,0) 70%)`;
      }
    },
    [maxTilt, scale, glare, reduced],
  );
  const onLeave = React.useCallback(() => {
    setHovering(false);
    if (cardRef.current) cardRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)";
    if (glareRef.current) glareRef.current.style.background = "transparent";
  }, []);
  return (
    <div
      ref={cardRef}
      onPointerEnter={() => setHovering(true)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative w-fit will-change-transform ${className ?? ""}`}
      style={{
        transition: hovering ? "none" : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)",
        transformStyle: "preserve-3d",
      }}
    >
      {children}
      {glare > 0 ? (
        <div
          ref={glareRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ clipPath, transition: hovering ? "none" : "background 420ms ease-out" }}
        />
      ) : null}
    </div>
  );
}

export function AdmitOneTicket({ tilt, ...props }) {
  const width = props.width ?? REF;
  const geometry = props.geometry ?? TICKET_GEOMETRY;
  if (tilt === false) return <TicketCard {...props} />;
  return (
    <TiltCard clipPath={`path('${ticketClipPath(width, width / geometry.aspect, geometry)}')`} {...tilt}>
      <TicketCard {...props} />
    </TiltCard>
  );
}

/** Ticket qui prend la largeur de son conteneur (jusqu'à `maxWidth`). */
export function AdmitOneTicketResponsive({ maxWidth = REF, className, ...props }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.min(maxWidth, Math.floor(entry.contentRect.width)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth]);
  const geometry = props.geometry ?? TICKET_GEOMETRY;
  return (
    <div ref={ref} className={className} style={{ width: "100%", maxWidth }}>
      {width > 0 ? (
        <AdmitOneTicket {...props} width={width} />
      ) : (
        <div style={{ aspectRatio: `${geometry.aspect}` }} />
      )}
    </div>
  );
}

export default AdmitOneTicket;
