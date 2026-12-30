import React from 'react';
import { loadFont } from '@remotion/google-fonts/HindSiliguri';

const { fontFamily } = loadFont();

interface SubtitleOverlayProps {
  text: string;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({ text }) => {
  if (!text || text.trim() === '') return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 44,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        paddingLeft: '20px',
        paddingRight: '20px',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(10, 12, 18, 0.82)',
          padding: '14px 34px',
          borderRadius: '14px',
          maxWidth: '85%',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <p
          style={{
            fontFamily,
            fontSize: '44px',
            fontWeight: 600,
            lineHeight: 1.45,
            color: '#FFFFFF',
            margin: 0,
            textAlign: 'center',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
          }}
        >
          {text}
        </p>
      </div>
    </div>
  );
};
