import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { LocationType } from './types';

interface BackgroundProps {
  location: LocationType;
  lighting?: 'day' | 'night' | 'dusk' | 'dawn' | 'dramatically_lit';
}

export const Backgrounds: React.FC<BackgroundProps> = ({ location, lighting = 'day' }) => {
  const frame = useCurrentFrame();

  // Subtle 60fps parallax floating particles / atmospheric dust / steam
  const steamY = (frame * 1.5) % 80;
  const flickeringLightOpacity = 0.85 + Math.sin(frame * 0.25) * 0.1;

  // Render Dhaka Mess
  if (location === 'dhaka_mess') {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', backgroundColor: '#1C212B' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Textured Wall */}
          <rect width="1920" height="1080" fill="#2A313E" />
          <path d="M 0 300 Q 960 320 1920 300 L 1920 1080 L 0 1080 Z" fill="#1F2530" />

          {/* Wooden Floor */}
          <rect y="820" width="1920" height="260" fill="#3D291D" />
          <line x1="0" y1="880" x2="1920" y2="880" stroke="#281A12" strokeWidth="4" />
          <line x1="0" y1="960" x2="1920" y2="960" stroke="#281A12" strokeWidth="4" />

          {/* Window Grill */}
          <g transform="translate(1300, 150)">
            <rect width="380" height="480" fill="#141820" stroke="#4F5D73" strokeWidth="12" rx="8" />
            <line x1="95" y1="0" x2="95" y2="480" stroke="#4F5D73" strokeWidth="6" />
            <line x1="190" y1="0" x2="190" y2="480" stroke="#4F5D73" strokeWidth="6" />
            <line x1="285" y1="0" x2="285" y2="480" stroke="#4F5D73" strokeWidth="6" />
            <line x1="0" y1="240" x2="380" y2="240" stroke="#4F5D73" strokeWidth="6" />
            {/* Moonlight / Streetlight beam */}
            <path d="M 0 0 L -400 930 L 400 930 L 380 0 Z" fill="rgba(180, 210, 255, 0.08)" />
          </g>

          {/* Single Bed */}
          <g transform="translate(150, 620)">
            {/* Bed Frame */}
            <rect width="550" height="220" fill="#4A3425" rx="6" stroke="#1A1512" strokeWidth="3" />
            {/* Thin Mattress */}
            <rect x="10" y="-30" width="530" height="50" rx="10" fill="#8B3A3A" stroke="#1A1512" strokeWidth="3" />
            {/* Pillow */}
            <rect x="20" y="-55" width="140" height="35" rx="8" fill="#EAEAEA" stroke="#1A1512" strokeWidth="2.5" />
          </g>

          {/* Study Table with Books & Job Forms */}
          <g transform="translate(820, 600)">
            <rect width="360" height="240" fill="#5C4033" stroke="#1A1512" strokeWidth="3" />
            <rect x="-10" y="-15" width="380" height="20" rx="4" fill="#3D291D" stroke="#1A1512" strokeWidth="3" />
            {/* Piled Books */}
            <rect x="30" y="-65" width="90" height="50" fill="#3B5998" rx="3" stroke="#1A1512" strokeWidth="2" />
            <rect x="35" y="-95" width="80" height="30" fill="#A83232" rx="3" stroke="#1A1512" strokeWidth="2" />
            {/* Application Paper Forms */}
            <polygon points="180,-10 280,-10 290,40 170,40" fill="#F4F4F0" stroke="#1A1512" strokeWidth="2" />
            <line x1="190" y1="0" x2="270" y2="0" stroke="#888" strokeWidth="2" />
            <line x1="190" y1="12" x2="260" y2="12" stroke="#888" strokeWidth="2" />
          </g>

          {/* Hanging Tube Light with Warm/Dim Glow */}
          <g transform="translate(800, 40)">
            <rect x="0" y="0" width="320" height="22" rx="11" fill="#FFFFFF" opacity={flickeringLightOpacity} />
            <circle cx="160" cy="11" r="220" fill="radial-gradient(circle, rgba(255,235,170,0.2) 0%, transparent 70%)" />
          </g>
        </svg>
      </div>
    );
  }

  // Render Rural Bazaar Shop (Abba's Grocery Shop)
  if (location === 'rural_bazaar_shop') {
    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', backgroundColor: '#1A1412' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Wooden Wall & Shelves */}
          <rect width="1920" height="1080" fill="#2E2018" />
          <rect x="100" y="120" width="1720" height="40" fill="#422D22" stroke="#1A1512" strokeWidth="3" />
          <rect x="100" y="320" width="1720" height="40" fill="#422D22" stroke="#1A1512" strokeWidth="3" />

          {/* Glass Jars on Shelves */}
          <g transform="translate(200, 210)">
            <rect x="0" y="0" width="60" height="110" rx="10" fill="rgba(255,255,255,0.25)" stroke="#1A1512" strokeWidth="2.5" />
            <rect x="5" y="20" width="50" height="80" rx="5" fill="#E28743" /> {/* Red candies */}
            <rect x="100" y="0" width="60" height="110" rx="10" fill="rgba(255,255,255,0.25)" stroke="#1A1512" strokeWidth="2.5" />
            <rect x="105" y="30" width="50" height="70" rx="5" fill="#EAB676" /> {/* Biscuits */}
            <rect x="200" y="0" width="60" height="110" rx="10" fill="rgba(255,255,255,0.25)" stroke="#1A1512" strokeWidth="2.5" />
            <rect x="205" y="15" width="50" height="85" rx="5" fill="#2596BE" />
          </g>

          {/* Shop Counter */}
          <rect y="680" width="1920" height="400" fill="#3D281C" stroke="#1A1512" strokeWidth="4" />
          <rect y="680" width="1920" height="35" fill="#523727" stroke="#1A1512" strokeWidth="3" />

          {/* Wooden Cashbox on Counter */}
          <g transform="translate(1100, 580)">
            <rect width="280" height="120" rx="6" fill="#5C3A21" stroke="#1A1512" strokeWidth="3.5" />
            <rect x="120" y="50" width="40" height="25" fill="#C5A059" stroke="#1A1512" strokeWidth="2" /> {/* Brass lock */}
          </g>

          {/* Kerosene Lantern Hanging */}
          <g transform="translate(960, 80)">
            <line x1="0" y1="-80" x2="0" y2="40" stroke="#1A1512" strokeWidth="4" />
            <path d="M -30 40 L 30 40 L 40 120 L -40 120 Z" fill="rgba(255,200,100,0.3)" stroke="#1A1512" strokeWidth="3" />
            <circle cx="0" cy="80" r="15" fill="#FFC107" opacity={0.9} />
          </g>
        </svg>
      </div>
    );
  }

  // Render Rural Home Courtyard (Village Home)
  if (location === 'rural_home' || location === 'hospital_exterior') {
    const isDawn = lighting === 'dawn' || location === 'hospital_exterior';
    const skyGradient = isDawn ? 'linear-gradient(to bottom, #1E293B, #475569)' : 'linear-gradient(to bottom, #7C2D12, #D97706)';

    return (
      <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: skyGradient }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Banana Trees & Distant Foliage Silhouette */}
          <path d="M 0 500 Q 300 420 600 480 T 1200 440 T 1920 500 L 1920 1080 L 0 1080 Z" fill={isDawn ? '#1E293B' : '#362115'} />

          {/* Courtyard Mud Ground */}
          <rect y="650" width="1920" height="430" fill={isDawn ? '#334155' : '#5C4033'} />

          {/* Tin-Shed Village House Roof & Wall */}
          <g transform="translate(100, 280)">
            {/* Corrugated Tin Roof */}
            <polygon points="-50,120 700,40 750,150 -10,210" fill="#64748B" stroke="#1A1512" strokeWidth="3" />
            {/* Wall */}
            <rect x="20" y="190" width="650" height="320" fill={isDawn ? '#475569' : '#8C6239'} stroke="#1A1512" strokeWidth="3.5" />
            {/* Wooden Door */}
            <rect x="260" y="260" width="160" height="250" fill="#3D271D" stroke="#1A1512" strokeWidth="3" />
          </g>

          {/* Vintage Bicycle */}
          <g transform="translate(1050, 620)">
            <circle cx="0" cy="100" r="75" fill="none" stroke="#1A1512" strokeWidth="5" />
            <circle cx="220" cy="100" r="75" fill="none" stroke="#1A1512" strokeWidth="5" />
            <line x1="0" y1="100" x2="110" y2="100" stroke="#1A1512" strokeWidth="5" />
            <line x1="110" y1="100" x2="220" y2="100" stroke="#1A1512" strokeWidth="5" />
            <line x1="110" y1="100" x2="80" y2="20" stroke="#1A1512" strokeWidth="5" />
            <line x1="80" y1="20" x2="160" y2="20" stroke="#1A1512" strokeWidth="6" /> {/* Handlebars */}
          </g>
        </svg>
      </div>
    );
  }

  // Render Notebook Macro Shot (Father's Handwritten Notebook)
  if (location === 'notebook_macro') {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1612' }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* Aged Yellowed Notebook Page */}
          <rect x="360" y="120" width="1200" height="840" rx="12" fill="#FDF6E2" stroke="#4A3B2C" strokeWidth="6" />

          {/* Red Margin Line */}
          <line x1="560" y1="120" x2="560" y2="960" stroke="#E57373" strokeWidth="3" />

          {/* Blue Writing Lines */}
          {[220, 310, 400, 490, 580, 670, 760, 850].map((yVal, idx) => (
            <line key={idx} x1="360" y1={yVal} x2="1560" y2={yVal} stroke="#BBDEFB" strokeWidth="2" />
          ))}

          {/* Bengali Handwritten Text Rendering */}
          <g fontFamily="Hind Siliguri, Noto Sans Bengali, sans-serif" fill="#1B2A4A" fontWeight="600">
            <text x="600" y="290" fontSize="48">খোকার মেস ভাড়া — ৩,০০০ টাকা</text>
            <text x="600" y="380" fontSize="48">খোকার ফর্মের টাকা — ২,৫০০ টাকা</text>
            <text x="600" y="470" fontSize="48">খোকার ঢাকা যাওয়ার ভাড়া — ১,২০০ টাকা</text>

            <line x1="600" y1="520" x2="1400" y2="520" stroke="#1B2A4A" strokeWidth="3" />

            <text x="600" y="640" fontSize="52" fill="#B71C1C" fontWeight="700">
              খোকার চাকরি হইলে লোন শোধ হইবো,
            </text>
            <text x="600" y="730" fontSize="56" fill="#B71C1C" fontWeight="700">
              ইনশাআল্লাহ।
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // Default fallback (Bank / Office Street)
  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1E293B', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <rect width="1920" height="1080" fill="#2D3748" />
        <rect y="700" width="1920" height="380" fill="#1A202C" />
      </svg>
    </div>
  );
};
