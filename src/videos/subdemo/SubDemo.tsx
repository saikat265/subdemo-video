import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { EffectComposer } from './r3fPost';
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { LensBlur, GrainEffect } from './lensblur';
import { GradeEffect, GRADES, gradeFor } from './grade';
import { buildStage, buildTexPack, CREW_NAMES, TexPack } from './stage';
import { DURATION, FPS, HEIGHT, WIDTH } from './timeline';

// ---------------------------------------------------------------- texture keys
const CHAR_KEYS: string[] = [
  'hero_idle',
  'hero_talk',
  'hero_blink',
  'hero_smug',
  'hero_shock',
  'hero_point',
  'hero_happy',
  ...CREW_NAMES.flatMap((n) => [0, 1, 2, 3].map((i) => `crew_${n}_${i}`)),
];

function useStageTextures(): TexPack | null {
  const [pack, setPack] = useState<TexPack | null>(null);
  const [handle] = useState(() => delayRender('subdemo textures'));
  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    const chars: Record<string, THREE.Texture> = {};
    let left = CHAR_KEYS.length;
    let failed = false;
    for (const key of CHAR_KEYS) {
      loader.load(
        staticFile(`subdemo/${key}.png`),
        (t) => {
          if (!alive) return;
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          t.needsUpdate = true;
          chars[key] = t;
          left -= 1;
          if (left === 0) {
            setPack(buildTexPack(chars));
            continueRender(handle);
          }
        },
        undefined,
        (err) => {
          if (failed) return;
          failed = true;
          console.error('texture load failed', key, err);
        },
      );
    }
    return () => {
      alive = false;
    };
  }, [handle]);
  return pack;
}

// ---------------------------------------------------------------- font (self-hosted so cloud renders look identical)
let fontPromise: Promise<void> | null = null;
function ensureMontserrat(): Promise<void> {
  if (!fontPromise) {
    fontPromise = (async () => {
      if (typeof document === 'undefined') return;
      const style = document.createElement('style');
      style.setAttribute('data-subdemo-font', '1');
      style.textContent = `@font-face{font-family:'Montserrat';src:url('${staticFile(
        'subdemo/fonts/Montserrat-VariableFont_wght.ttf',
      )}') format('truetype');font-weight:100 900;font-style:normal;font-display:block;}`;
      document.head.appendChild(style);
      try {
        await document.fonts.load('900 57px Montserrat');
        await document.fonts.ready;
      } catch {
        // fall back to system fonts if the font API is unavailable
      }
    })();
  }
  return fontPromise;
}

// ---------------------------------------------------------------- bloom
const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.6,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.22,
    mipmapBlur: true,
    levels: 6,
    radius: 0.62,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

// ---------------------------------------------------------------- 3D inner
const Inner: React.FC<{ tex: TexPack }> = ({ tex }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const stage = useMemo(() => buildStage(tex), [tex]);
  const fx = useMemo(
    () => ({
      lens: new LensBlur({ maxCoC: 22, nearScale: 1.12 }),
      bloom: makeBloom(),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
      grade: new GradeEffect(GRADES.day, 1),
      grain: new GrainEffect({ amount: 0.014, cellPx: 1.5 }),
    }),
    [],
  );
  useEffect(
    () => () => {
      fx.lens.dispose();
      fx.bloom.dispose();
      fx.tone.dispose();
      fx.grade.dispose();
      fx.grain.dispose();
    },
    [fx],
  );

  const look = stage.update(f, camera as THREE.PerspectiveCamera);
  fx.lens.focus = Math.max(0.4, look.focus);
  fx.lens.cInf = look.cInf;
  fx.bloom.intensity = look.bloom;
  gradeFor(fx.grade, look.light);
  fx.grain.seed = f;

  return (
    <>
      <primitive object={stage.root} dispose={null} />
      <EffectComposer multisampling={4}>
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
        <primitive object={fx.grain} dispose={null} />
      </EffectComposer>
    </>
  );
};

// ---------------------------------------------------------------- captions
type Cap = { from: number; to: number; words: string[]; hl: number[] };

const CAPS: Cap[] = [
  { from: 3, to: 15, words: ['If', 'you'], hl: [0] },
  { from: 12, to: 23, words: ['think'], hl: [0] },
  { from: 20, to: 33, words: ['this', 'is'], hl: [1] },
  { from: 31, to: 42, words: ['just', 'a'], hl: [0] },
  { from: 41, to: 69, words: ['steel', 'door...'], hl: [0, 1] },
  { from: 72, to: 98, words: ['think', 'again.'], hl: [0, 1] },
  { from: 120, to: 142, words: ["It's", 'a', 'home'], hl: [2] },
  { from: 142, to: 178, words: ['for', 'thirty', 'days.'], hl: [1, 2] },
  { from: 198, to: 236, words: ['Step', 'inside,'], hl: [0, 1] },
  { from: 238, to: 256, words: ['and', 'it', 'locks'], hl: [2] },
  { from: 256, to: 288, words: ['behind', 'you.'], hl: [0, 1] },
];

const easeOutBack = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const Captions: React.FC<{ f: number }> = ({ f }) => {
  const active = CAPS.find((c) => f >= c.from && f < c.to);
  if (!active) return null;
  const u = clamp01((f - active.from) / 5);
  const scale = 0.82 + 0.18 * easeOutBack(u);
  const out = clamp01((active.to - f) / 3);
  const opacity = u < 1 ? 0.35 + 0.65 * u : out;
  const tilt = (1 - clamp01((f - active.from) / 8)) * ((active.from % 2 ? 1 : -1) * 2.2);

  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none' }}>
      <div
        style={{
          position: 'absolute',
          bottom: 292,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          opacity,
          transform: `scale(${scale}) translateY(${(1 - u) * 14}px) rotate(${tilt}deg)`,
          transformOrigin: '50% 60%',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: 'Montserrat, "Segoe UI", Arial, sans-serif',
            fontWeight: 900,
            fontSize: 57,
            letterSpacing: '-0.5px',
            lineHeight: 1.05,
            whiteSpace: 'nowrap',
          }}
        >
          {active.words.map((w, i) => {
            const isHl = active.hl.includes(i);
            return (
              <span
                key={`${active.from}-${i}`}
                style={
                  isHl
                    ? {
                        display: 'inline-block',
                        background: '#ffd23a',
                        color: '#1c130a',
                        padding: '3px 15px 8px',
                        borderRadius: 12,
                        boxShadow: '0 5px 0 rgba(126,72,10,0.85), 0 10px 20px rgba(0,0,0,0.28)',
                        transform: `rotate(${i % 2 ? 1.6 : -1.8}deg) translateY(-2px)`,
                      }
                    : {
                        display: 'inline-block',
                        color: '#ffffff',
                        WebkitTextStroke: '11px #1b1410',
                        paintOrder: 'stroke fill',
                        textShadow: '0 6px 0 rgba(15,10,8,0.55), 0 10px 24px rgba(0,0,0,0.35)',
                      } as React.CSSProperties
                }
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- composition
export const SubDemo: React.FC = () => {
  const f = useCurrentFrame();
  const tex = useStageTextures();
  const [fontHandle] = useState(() => delayRender('subdemo font'));
  useEffect(() => {
    let alive = true;
    ensureMontserrat().then(() => {
      if (alive) continueRender(fontHandle);
    });
    return () => {
      alive = false;
    };
  }, [fontHandle]);

  // white flash on the hatch clunk
  const flash = f === 247 ? 0.2 : f === 248 ? 0.09 : f === 249 ? 0.035 : 0;
  // quick fade from white on the very first frames
  const introWhite = f === 0 ? 0.35 : f === 1 ? 0.14 : 0;

  return (
    <AbsoluteFill style={{ background: '#0d5fb8' }}>
      {tex ? (
        <AbsoluteFill>
          <ThreeCanvas
            width={WIDTH}
            height={HEIGHT}
            shadows
            gl={{ antialias: false, stencil: false, powerPreference: 'high-performance' }}
            camera={{ fov: 38, near: 0.1, far: 200 }}
          >
            <Inner tex={tex} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}

      <Captions f={f} />

      {(flash > 0 || introWhite > 0) && (
        <AbsoluteFill style={{ background: '#fff7e6', opacity: Math.max(flash, introWhite), pointerEvents: 'none' }} />
      )}
      <Audio src={staticFile('subdemo/mix.wav')} />
    </AbsoluteFill>
  );
};

export const SUBDEMO_META = { FPS, WIDTH, HEIGHT, DURATION };
