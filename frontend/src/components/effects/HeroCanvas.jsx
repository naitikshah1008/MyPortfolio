import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

// Domain-warped fractal noise ("aurora"), tinted with the site palette and
// gently pulled toward the cursor. Rendered at reduced resolution: the field
// is soft, so this keeps it cheap without visible loss.
const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_bg;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform float u_strength;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 m = vec2(u_mouse.x * aspect, u_mouse.y);
  float t = u_time * 0.045;

  // Pull the field toward the cursor.
  vec2 toMouse = m - p;
  p += toMouse * 0.12 * exp(-dot(toMouse, toMouse) * 2.5);

  vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 - t + 4.3));
  vec2 r = vec2(fbm(p * 1.5 + 2.0 * q + vec2(1.7, 9.2) + t * 1.3),
                fbm(p * 1.5 + 2.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.3 + 2.4 * r);

  vec3 col = mix(u_c1, u_c2, clamp(f * f * 2.2, 0.0, 1.0));
  col = mix(col, u_c3, clamp(length(q) * 0.55, 0.0, 1.0) * 0.55);

  float glow = exp(-length(p - m) * 2.2) * 0.35;
  float intensity = smoothstep(0.3, 0.95, f) + glow;

  // Fade out toward the bottom and the left (behind the text) so the
  // content stays readable and the hero blends into the page.
  float fade = smoothstep(0.0, 0.6, uv.y) * mix(0.45, 1.0, smoothstep(0.1, 0.75, uv.x));

  gl_FragColor = vec4(mix(u_bg, col, clamp(intensity * u_strength * fade, 0.0, 1.0)), 1.0);
}
`;

const hex = (value) => {
  const n = parseInt(value.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const PALETTES = {
  light: {
    bg: hex("#fafaf9"),
    c1: hex("#a5b4fc"),
    c2: hex("#c4b5fd"),
    c3: hex("#fdba8c"),
    strength: 1.15,
  },
  dark: {
    bg: hex("#121214"),
    c1: hex("#26358a"),
    c2: hex("#4662e2"),
    c3: hex("#5b21b6"),
    strength: 0.7,
  },
};

const RENDER_SCALE = 0.5;

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const HeroCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl =
      canvas?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ||
      null;
    if (!gl) return undefined; // CSS fallback behind the canvas stays visible

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) return undefined;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name) => gl.getUniformLocation(program, name);
    const uniforms = {
      res: u("u_res"),
      time: u("u_time"),
      mouse: u("u_mouse"),
      bg: u("u_bg"),
      c1: u("u_c1"),
      c2: u("u_c2"),
      c3: u("u_c3"),
      strength: u("u_strength"),
    };

    const applyPalette = () => {
      const palette = document.documentElement.classList.contains("dark")
        ? PALETTES.dark
        : PALETTES.light;
      gl.uniform3fv(uniforms.bg, palette.bg);
      gl.uniform3fv(uniforms.c1, palette.c1);
      gl.uniform3fv(uniforms.c2, palette.c2);
      gl.uniform3fv(uniforms.c3, palette.c3);
      gl.uniform1f(uniforms.strength, palette.strength);
    };

    const resize = () => {
      const width = Math.max(1, Math.round(canvas.clientWidth * RENDER_SCALE));
      const height = Math.max(1, Math.round(canvas.clientHeight * RENDER_SCALE));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.res, width, height);
      }
    };

    const reduced = prefersReducedMotion();
    const mouse = { x: 0.75, y: 0.6, tx: 0.75, ty: 0.6 };
    const start = performance.now() - 20000; // start mid-flow, not from a blank field
    let frame = 0;
    let visible = true;

    const draw = (now) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform1f(uniforms.time, (now - start) / 1000);
      gl.uniform2f(uniforms.mouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      draw(now);
      frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };

    const play = () => {
      if (!reduced && !frame && visible && !document.hidden) {
        frame = requestAnimationFrame(loop);
      }
    };

    applyPalette();
    resize();
    draw(performance.now());
    canvas.classList.add("is-ready");
    play();

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      mouse.tx = (event.clientX - rect.left) / rect.width;
      mouse.ty = 1 - (event.clientY - rect.top) / rect.height;
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced || !frame) draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      play();
    });
    visibilityObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      applyPalette();
      if (reduced || !frame) draw(performance.now());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onVisibility = () => play();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
};

export default HeroCanvas;
