import {
  clamp,
  createFragmentShader,
  defineShaderFunction,
  defineUniforms,
  dot,
  floor,
  fract,
  length,
  max,
  min,
  mix,
  pow,
  sin,
  smoothstep,
  sqrt,
  vec2,
  vec3,
  vec4,
} from "shdr";
import type { Expr, F32, Vec2, Vec3 } from "shdr";

// Distances are in drawing-buffer pixels. Time is elapsed seconds × speed,
// so changing speed live can shift the phase.
const uniforms = defineUniforms((u) => ({
  speed: u.f32(0.6),
  gridSpacing: u.f32(10),
  aberration: u.f32(2.6),
}));

const gradientDot = defineShaderFunction(
  (cell: Expr<Vec3<F32>>, offset: Expr<Vec3<F32>>) => {
    const p = fract(cell * vec3(0.1031, 0.103, 0.0973));
    const q = p + dot(p, vec3(p.y, p.x, p.z) + 33.33);
    const gradient =
      fract((vec3(q.x, q.x, q.y) + vec3(q.y, q.x, q.x)) * vec3(q.z, q.y, q.x)) *
        2 -
      1;
    return dot(gradient, offset);
  },
);

// Deterministic 3D gradient noise; the third axis makes the field evolve smoothly.
const noise = defineShaderFunction((p: Expr<Vec3<F32>>) => {
  const cell = floor(p);
  const f = fract(p);
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  const n000 = gradientDot(cell, f);
  const n100 = gradientDot(cell + vec3(1, 0, 0), f - vec3(1, 0, 0));
  const n010 = gradientDot(cell + vec3(0, 1, 0), f - vec3(0, 1, 0));
  const n110 = gradientDot(cell + vec3(1, 1, 0), f - vec3(1, 1, 0));
  const n001 = gradientDot(cell + vec3(0, 0, 1), f - vec3(0, 0, 1));
  const n101 = gradientDot(cell + vec3(1, 0, 1), f - vec3(1, 0, 1));
  const n011 = gradientDot(cell + vec3(0, 1, 1), f - vec3(0, 1, 1));
  const n111 = gradientDot(cell + vec3(1, 1, 1), f - vec3(1, 1, 1));
  const lower = mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y);
  const upper = mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y);
  return clamp(mix(lower, upper, u.z) * 1.65, -1, 1);
});

const dotProfile = defineShaderFunction(
  (centered: Expr<Vec2<F32>>, spacing: Expr<F32>, radius: Expr<F32>) => {
    // Undo the 0.49 radian rotation in screen coordinates (Y points down).
    const c = 0.8823328586101215;
    const s = 0.470625888171158;
    const p =
      vec2(c * centered.x + s * centered.y, c * centered.y - s * centered.x) /
      spacing;
    // A staggered lattice is two rectangular grids, separated by half a cell.
    const pitch = vec2(1, 1.7320508075688772);
    const grid = p / pitch;
    const a = (fract(grid + 0.5) - 0.5) * pitch;
    const b = (fract(grid) - 0.5) * pitch;
    const d = sqrt(min(dot(a, a), dot(b, b))) / radius;

    // Reconstruct the canvas sprite's piecewise-linear alpha stops.
    const inner = min(d / 0.46, 1) * 0.12;
    const middle = clamp((d - 0.46) / 0.3, 0, 1) * 0.6;
    const edge = clamp((d - 0.76) / 0.24, 0, 1) * 0.28;
    return max(1 - inner - middle - edge, 0);
  },
);

export default createFragmentShader(
  ($) => {
    const size = $.u.resolution;
    const frag = $.coord.xy;
    const centered = frag - size * 0.5;
    const p = frag / min(size.x, size.y);
    const t = $.u.time * $.u.speed;
    const spacing = max($.u.gridSpacing, 1);

    const warp =
      vec2(
        noise(vec3(p.x * 1.15 + t * 0.22, p.y * 1.15 - t * 0.18, t * 0.15)),
        noise(
          vec3(
            p.x * 1.15 - t * 0.16 + 13.7,
            p.y * 1.15 + t * 0.24,
            t * 0.15 + 5.2,
          ),
        ),
      ) * 0.48;
    const w = p + warp;
    const primary = sin(w.x * 3.1 + w.y * 2.4 - t * 0.95);
    const secondary = noise(
      vec3(w.x * 1.65 - t * 0.28, w.y * 1.65 + t * 0.22, t * 0.18),
    );
    const light = smoothstep(-0.85, 0.85, primary * 0.56 + secondary * 0.44);
    const spread = clamp(
      0.68 +
        noise(vec3(w.x * 1.85 + 7.1, w.y * 1.85 - t * 0.25, t * 0.22)) * 0.65,
      0.08,
      1.35,
    );
    const phase = w.x * 4.2 - w.y * 3.4 + secondary * 2.8 + t * 0.75;
    const veil = (vec3(23, 23, 26) + vec3(62, 61, 66) * pow(light, 1.3)) / 255;

    const pull = 1 - pow(light, 2.2) * 0.58;
    const split = $.u.aberration * spread * pull;
    const radius = (0.44 + light * 0.24) * (1 + (1 - pull) * 0.32) * 0.5;
    const alpha = pow(light, 0.82) * 0.88;
    // Sample the field once per fragment and undo the local displacement,
    // rather than reevaluating it at every nearby sprite center.
    const lattice = centered - warp * spacing * 1.15;
    const r = dotProfile(lattice - vec2(-0.52, -0.58) * split, spacing, radius);
    const g = dotProfile(lattice - vec2(0.68, -0.05) * split, spacing, radius);
    const b = dotProfile(lattice - vec2(-0.22, 0.62) * split, spacing, radius);
    const weight = (0.72 + sin(vec3(0, 2.094, 4.188) + phase) * 0.34) * alpha;
    const red = (vec3(255, 36, 98) / 255) * (r * weight.x);
    const green = (vec3(32, 255, 118) / 255) * (g * weight.y);
    const blue = (vec3(118, 72, 255) / 255) * (b * weight.z);
    const screen = 1 - (1 - veil) * (1 - red) * (1 - green) * (1 - blue);

    const contrast = clamp((screen - 0.5) * 1.06 + 0.5, 0, 1);
    const gray = dot(contrast, vec3(0.213, 0.715, 0.072));
    const saturated = clamp(gray + (contrast - gray) * 1.18, 0, 1);
    const cornerFraction = length(centered) / length(size * 0.5);
    const vignette = clamp((cornerFraction - 0.58) / 0.42, 0, 1) * 0.72;
    return vec4(mix(saturated, vec3(12, 12, 14) / 255, vignette), 1);
  },
  { uniforms },
);
