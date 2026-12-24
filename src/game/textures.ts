import * as THREE from "three";
import type { Tone, Vec3 } from "./world";

export const DISPLAY_FONT = '"Dela Gothic One", "Arial Black", sans-serif';
export const BODY_FONT = '"Inter", "Segoe UI", sans-serif';

export const TONES: Record<Tone, { base: string; line: string; text: string }> = {
  white: { base: "#e9e6df", line: "#c3beb3", text: "#9c968a" },
  orange: { base: "#f08a24", line: "#ffb566", text: "#ffe2c2" },
  dark: { base: "#3b4048", line: "#565d68", text: "#7d8694" },
  teal: { base: "#1d8f8a", line: "#58bdb7", text: "#c9f1ee" },
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const protoCache = new Map<Tone, THREE.Texture>();
/** The classic prototype grid. One tile covers 2 x 2 metres. */
export function protoTexture(tone: Tone) {
  const cached = protoCache.get(tone);
  if (cached) return cached;
  const { base, line, text } = TONES[tone];
  const [c, g] = canvas(512, 512);
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = line;
  g.globalAlpha = 0.45;
  g.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(i * 128, 0);
    g.lineTo(i * 128, 512);
    g.moveTo(0, i * 128);
    g.lineTo(512, i * 128);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.lineWidth = 8;
  g.strokeRect(0, 0, 512, 512);
  g.fillStyle = text;
  g.font = `600 26px ${BODY_FONT}`;
  g.fillText("2 m", 22, 46);
  const t = finish(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  protoCache.set(tone, t);
  return t;
}

/** Box whose UVs are in world units, so the grid stays 2 m wide on every block. */
export function protoBox([w, h, d]: Vec3) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes["uv"] as THREE.BufferAttribute;
  const faces = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ] as const;
  faces.forEach(([u, v], f) => {
    for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, (uv.getX(i) * u) / 2, (uv.getY(i) * v) / 2);
  });
  return geo;
}

export type Line = {
  text: string;
  size: number;
  color: string; /** Body text weight. Leave out for the display face. */
  body?: number;
  gap?: number;
};

export function signTexture(lines: Line[], w: number, h: number, bg?: string, radius = 0) {
  const [c, g] = canvas(w, h);
  if (bg) {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(0, 0, w, h, radius);
    g.fill();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  const lineHeight = (l: Line) => l.size * 1.2 + (l.gap ?? 0);
  let y = h / 2 - lines.reduce((sum, l) => sum + lineHeight(l), 0) / 2;
  for (const l of lines) {
    y += l.gap ?? 0;
    let size = l.size;
    const setFont = () =>
      (g.font = l.body ? `${l.body} ${size}px ${BODY_FONT}` : `${size}px ${DISPLAY_FONT}`);
    setFont();
    while (g.measureText(l.text).width > w * 0.92 && size > 10) {
      size -= 2;
      setFont();
    }
    g.fillStyle = l.color;
    g.fillText(l.text, w / 2, y + l.size * 0.6);
    y += l.size * 1.2;
  }
  return finish(c);
}

/** The magenta checkerboard every game developer fears. Used for bullet holes. */
export function missingTexture() {
  const [c, g] = canvas(64, 64);
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      g.fillStyle = (x + y) % 2 ? "#ff00dc" : "#140012";
      g.fillRect(x * 16, y * 16, 16, 16);
    }
  const t = finish(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}
