import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { CharacterPose, CharacterType, MouthState } from './types';

interface CharacterRigProps {
  character: CharacterType;
  pose: CharacterPose;
  mouthState: MouthState;
  isSpeaking: boolean;
  scale?: number;
  flipX?: boolean;
  customWhiteHair?: boolean;
}

export const CharacterRig: React.FC<CharacterRigProps> = ({
  character,
  pose,
  mouthState,
  isSpeaking,
  scale = 1,
  flipX = false,
  customWhiteHair = false,
}) => {
  const frame = useCurrentFrame();

  // 60fps harmonic idle breathing
  const breathingScaleY = 1 + Math.sin(frame * 0.04) * 0.012;
  const breathingOffsetY = Math.cos(frame * 0.04) * 1.5;

  // Natural eye blink calculation (every ~210 frames at 60fps)
  const isBlinking = frame % 210 < 6;

  // Walking cycle logic
  const walkCycle = Math.sin(frame * 0.12);
  const armSwing = pose === 'walking' ? walkCycle * 25 : 0;
  const legSwing = pose === 'walking' ? walkCycle * 18 : 0;
  const headBob = pose === 'walking' ? Math.abs(Math.cos(frame * 0.12)) * 4 : 0;

  // Render mouth SVG based on state
  const renderMouth = () => {
    if (!isSpeaking || mouthState === 'closed') {
      return <path d="M 92 112 Q 100 115 108 112" stroke="#1A1512" strokeWidth="2.8" fill="none" strokeLinecap="round" />;
    }
    if (mouthState === 'small') {
      return <ellipse cx="100" cy="113" rx="4" ry="3" fill="#6B1D1D" stroke="#1A1512" strokeWidth="2" />;
    }
    if (mouthState === 'open') {
      return (
        <path
          d="M 92 110 Q 100 108 108 110 Q 108 120 100 120 Q 92 120 92 110 Z"
          fill="#8B2525"
          stroke="#1A1512"
          strokeWidth="2.2"
        />
      );
    }
    // Wide mouth
    return (
      <path
        d="M 90 108 Q 100 105 110 108 Q 112 124 100 124 Q 88 124 90 108 Z"
        fill="#9E2A2A"
        stroke="#1A1512"
        strokeWidth="2.5"
      />
    );
  };

  // Render Eyes
  const renderEyes = (eyeMood: 'sad' | 'normal' | 'closed_crying') => {
    if (isBlinking || eyeMood === 'closed_crying') {
      return (
        <g stroke="#1A1512" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M 82 88 Q 88 92 94 88" />
          <path d="M 106 88 Q 112 92 118 88" />
        </g>
      );
    }

    return (
      <g>
        {/* Left Eye */}
        <ellipse cx="88" cy="88" rx="6" ry="7" fill="#FFFFFF" stroke="#1A1512" strokeWidth="2.5" />
        <circle cx="88" cy="88" r="3.5" fill="#1A1512" />
        <circle cx="89.5" cy="86.5" r="1.2" fill="#FFFFFF" />

        {/* Right Eye */}
        <ellipse cx="112" cy="88" rx="6" ry="7" fill="#FFFFFF" stroke="#1A1512" strokeWidth="2.5" />
        <circle cx="112" cy="88" r="3.5" fill="#1A1512" />
        <circle cx="113.5" cy="86.5" r="1.2" fill="#FFFFFF" />

        {/* Tear drops if crying */}
        {pose === 'crying' && (
          <path d="M 88 96 Q 86 104 87 110 Q 89 104 88 96 Z" fill="rgba(180, 220, 255, 0.85)" />
        )}
      </g>
    );
  };

  // Color schemes for characters
  const getSkinColor = () => {
    if (character === 'abba') return '#C8936B';
    if (character === 'amma') return '#D8A078';
    return '#E0A882'; // Khoka
  };

  const getShirtColor = () => {
    if (character === 'khoka') return '#7BB3D6'; // Soft blue
    if (character === 'abba') return '#A8B28B';  // Worn greenish sage
    if (character === 'amma') return '#C06B6B';  // Soft red/maroon saree
    if (character === 'manager') return '#3B4856'; // Dark suit
    return '#8D99AE';
  };

  return (
    <div
      style={{
        transform: `scale(${scale}) scaleX(${flipX ? -1 : 1})`,
        transformOrigin: 'bottom center',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        width: 300,
        height: 600,
      }}
    >
      <svg
        width="300"
        height="600"
        viewBox="0 0 200 400"
        style={{
          overflow: 'visible',
          filter: 'drop-shadow(0px 8px 16px rgba(0,0,0,0.25))',
        }}
      >
        <g transform={`translate(0, ${breathingOffsetY - headBob})`}>
          {/* Shadow beneath character */}
          <ellipse cx="100" cy="385" rx="55" ry="10" fill="rgba(15, 18, 25, 0.45)" filter="blur(4px)" />

          {/* LEGS / LUNGI / PANTS */}
          <g>
            {character === 'amma' ? (
              // Saree lower fold
              <path
                d="M 65 240 L 55 375 Q 100 385 145 375 L 135 240 Z"
                fill="#C06B6B"
                stroke="#1A1512"
                strokeWidth="2.8"
              />
            ) : character === 'abba' ? (
              // Lungi
              <path
                d="M 65 230 L 58 375 Q 100 382 142 375 L 135 230 Z"
                fill="#5B7065"
                stroke="#1A1512"
                strokeWidth="2.8"
              />
            ) : (
              // Trousers (Khoka / Manager)
              <g transform={`rotate(${legSwing}, 100, 230)`}>
                {/* Left Leg */}
                <rect x="70" y="230" width="26" height="145" rx="8" fill="#2B303A" stroke="#1A1512" strokeWidth="2.8" />
                {/* Right Leg */}
                <rect x="104" y="230" width="26" height="145" rx="8" fill="#22262E" stroke="#1A1512" strokeWidth="2.8" />
                {/* Shoes */}
                <ellipse cx="80" cy="375" rx="16" ry="7" fill="#151515" />
                <ellipse cx="120" cy="375" rx="16" ry="7" fill="#151515" />
              </g>
            )}
          </g>

          {/* TORSO / BODY */}
          <g transform={`scale(1, ${breathingScaleY})`} transformOrigin="100px 200px">
            {/* Shirt / Dress */}
            <path
              d="M 62 135 C 55 180, 58 235, 65 240 L 135 240 C 142 235, 145 180, 138 135 Z"
              fill={getShirtColor()}
              stroke="#1A1512"
              strokeWidth="2.8"
            />

            {/* Collar / Neckline details */}
            <path d="M 85 135 L 100 155 L 115 135" stroke="#1A1512" strokeWidth="2.5" fill="none" />

            {/* Abba hand on chest pose */}
            {pose === 'chest_pain' && (
              <path
                d="M 135 150 Q 105 165 95 175"
                stroke={getSkinColor()}
                strokeWidth="16"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>

          {/* ARMS */}
          <g>
            {/* Left Arm */}
            <path
              d={`M 62 140 Q ${45 - armSwing} 180 ${55 - armSwing} 220`}
              stroke={getShirtColor()}
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={55 - armSwing} cy={225} r="9" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2" />

            {/* Right Arm */}
            <path
              d={`M 138 140 Q ${155 + armSwing} 180 ${145 + armSwing} 220`}
              stroke={getShirtColor()}
              strokeWidth="18"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={145 + armSwing} cy={225} r="9" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2" />
          </g>

          {/* NECK */}
          <rect x="90" y="118" width="20" height="22" rx="4" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2.5" />

          {/* HEAD */}
          <g transform={`translate(0, ${-headBob})`}>
            {/* Base Head Shape */}
            <ellipse cx="100" cy="85" rx="32" ry="38" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2.8" />

            {/* Ears */}
            <ellipse cx="68" cy="85" rx="6" ry="10" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2.2" />
            <ellipse cx="132" cy="85" rx="6" ry="10" fill={getSkinColor()} stroke="#1A1512" strokeWidth="2.2" />

            {/* Nose */}
            <path d="M 98 84 Q 102 96 96 98" stroke="#1A1512" strokeWidth="2.5" fill="none" strokeLinecap="round" />

            {/* Eyebrows */}
            <g stroke="#1A1512" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M 80 76 Q 88 72 94 77" />
              <path d="M 106 77 Q 112 72 120 76" />
            </g>

            {/* Eyes */}
            {renderEyes(pose === 'crying' ? 'closed_crying' : 'normal')}

            {/* Mouth */}
            {renderMouth()}

            {/* HAIR & FACIAL FEATURES */}
            {character === 'khoka' && (
              <g>
                {/* Hair */}
                <path
                  d="M 68 78 Q 70 42 100 42 Q 130 42 132 78 Q 120 50 100 52 Q 80 50 68 78 Z"
                  fill="#1C1B20"
                  stroke="#1A1512"
                  strokeWidth="2.5"
                />
                {/* Noticeable White Hair strand near ear if customWhiteHair */}
                {(customWhiteHair || pose === 'shaving') && (
                  <path d="M 126 78 Q 134 82 130 92" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                )}
              </g>
            )}

            {character === 'abba' && (
              <g>
                {/* Thinning Grey Hair */}
                <path
                  d="M 68 80 Q 72 48 100 48 Q 128 48 132 80 Q 122 56 100 58 Q 78 56 68 80 Z"
                  fill="#5A5C66"
                  stroke="#1A1512"
                  strokeWidth="2.5"
                />
                {/* White beard stubble */}
                <path d="M 75 100 Q 100 128 125 100" stroke="#CCCCCC" strokeWidth="2" strokeDasharray="3 3" fill="none" />
              </g>
            )}

            {character === 'amma' && (
              <g>
                {/* Saree Bun / Hair */}
                <path
                  d="M 66 82 Q 68 40 100 40 Q 132 40 134 82 Q 120 48 100 50 Q 80 48 66 82 Z"
                  fill={customWhiteHair ? '#EAEAEA' : '#4B4D58'}
                  stroke="#1A1512"
                  strokeWidth="2.5"
                />
                {/* Saree drape over head */}
                <path
                  d="M 60 90 Q 62 30 100 28 Q 138 30 140 90 Q 148 160 142 220"
                  fill="none"
                  stroke="#C06B6B"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};
