import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { Backgrounds } from './Backgrounds';
import { CharacterRig } from './CharacterRig';
import { SubtitleOverlay } from './SubtitleOverlay';
import { TitleCard } from './TitleCard';
import { TimelineCue, LipSyncData, MouthState, CharacterType, CharacterPose, LocationType } from './types';

import timelineData from '../script/timeline.json';
import lipSyncData from '../audio/lip_sync.json';

const timeline = timelineData as TimelineCue[];
const lipSync = lipSyncData as LipSyncData;

export const StoryComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Find current scene cue
  const currentCue = useMemo(() => {
    return timeline.find((cue) => frame >= cue.startFrame && frame < cue.endFrame) || timeline[timeline.length - 1];
  }, [frame]);

  // Get mouth state for current frame
  const mouthState: MouthState = lipSync.frames[frame] || 'closed';

  // Determine if character should be speaking (not narration)
  const isSpeaking = currentCue && currentCue.text.length > 0 && currentCue.character !== 'none';

  // Character type mapping
  const characterType: CharacterType = (() => {
    if (currentCue.character === 'khoka') return 'khoka';
    if (currentCue.character === 'abba') return 'abba';
    if (currentCue.character === 'amma') return 'amma';
    if (currentCue.character === 'manager') return 'manager';
    return 'khoka';
  })();

  // Pose mapping
  const pose: CharacterPose = (() => {
    if (currentCue.action === 'cycling') return 'walking';
    if (currentCue.action === 'chest_pain') return 'chest_pain';
    if (currentCue.action === 'crying') return 'crying';
    if (currentCue.action === 'shaving') return 'shaving';
    if (currentCue.action === 'filling_forms') return 'filling_forms';
    if (currentCue.action === 'idle_breathing') return 'idle';
    return 'speaking';
  })();

  // Location type mapping
  const location: LocationType = (() => {
    if (currentCue.location === 'dhaka_mess') return 'dhaka_mess';
    if (currentCue.location === 'rural_bazaar_shop') return 'rural_bazaar_shop';
    if (currentCue.location === 'rural_home') return 'rural_home';
    if (currentCue.location === 'hospital_exterior') return 'hospital_exterior';
    if (currentCue.location === 'notebook_macro') return 'notebook_macro';
    return 'rural_home';
  })();

  // Check if white hair should be shown (for khoka at end)
  const showWhiteHair = frame > (lipSync.totalFrames - 180);

  // Camera angle transforms
  const cameraTransform = useMemo(() => {
    if (currentCue.cameraAngle === 'extreme_close_up') {
      return { scale: 2.8, translateY: -80 };
    }
    if (currentCue.cameraAngle === 'close_up') {
      return { scale: 1.8, translateY: -40 };
    }
    if (currentCue.cameraAngle === 'medium_shot') {
      return { scale: 1.2, translateY: 0 };
    }
    return { scale: 1.0, translateY: 0 };
  }, [currentCue.cameraAngle]);

  // Fade in/out transitions between scenes
  const sceneOpacity = useMemo(() => {
    const cueStart = currentCue.startFrame;
    const cueEnd = currentCue.endFrame;
    const sceneDuration = cueEnd - cueStart;

    const fadeDuration = 12;

    const input = [
      cueStart,
      cueStart + fadeDuration,
      cueEnd - fadeDuration,
      cueEnd,
    ];

    return interpolate(frame, input, [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }, [frame, currentCue]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0a' }}>
      {/* Background Layer */}
      <div style={{ opacity: sceneOpacity, flex: 1 }}>
        <Backgrounds location={location} lighting="dramatically_lit" />
      </div>

      {/* Character Layer */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          paddingBottom: '80px',
          opacity: sceneOpacity,
          transform: `scale(${cameraTransform.scale}) translateY(${cameraTransform.translateY}px)`,
          transformOrigin: 'center bottom',
        }}
      >
        <CharacterRig
          character={characterType}
          pose={pose}
          mouthState={mouthState}
          isSpeaking={isSpeaking}
          scale={1}
          flipX={false}
          customWhiteHair={showWhiteHair}
        />
      </div>

      {/* Subtitle Overlay */}
      <SubtitleOverlay text={currentCue.text} />

      {/* Opening Title Card */}
      <TitleCard />
    </AbsoluteFill>
  );
};
