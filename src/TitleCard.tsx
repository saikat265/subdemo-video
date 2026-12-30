import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/HindSiliguri';

const { fontFamily } = loadFont();

export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 45, 180, 220], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const underlineWidth = interpolate(frame, [20, 90], [0, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (frame > 220) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(5, 7, 12, 0.72)',
        zIndex: 90,
        opacity,
      }}
    >
      <h1
        style={{
          fontFamily,
          fontSize: '92px',
          fontWeight: 700,
          color: '#FFFFFF',
          margin: 0,
          textShadow: '0 6px 28px rgba(0,0,0,0.92)',
          letterSpacing: '2px',
        }}
      >
        বয়স ২৫
      </h1>

      <div
        style={{
          width: underlineWidth,
          height: 4,
          backgroundColor: '#C0392B',
          marginTop: 18,
          marginBottom: 24,
          borderRadius: 2,
        }}
      />

      <p
        style={{
          fontFamily,
          fontSize: '36px',
          fontWeight: 500,
          color: '#E2E8F0',
          margin: 0,
          textShadow: '0 4px 16px rgba(0,0,0,0.8)',
        }}
      >
        একটি সত্য জীবনচিত্র
      </p>
    </div>
  );
};
