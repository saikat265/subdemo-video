import React from 'react';
import { Composition } from 'remotion';
import { StoryComposition } from './StoryComposition';
import { SubDemo } from './videos/subdemo/SubDemo';
import { DURATION, FPS, HEIGHT, WIDTH } from './videos/subdemo/timeline';
import lipSyncData from '../audio/lip_sync.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StoryComposition"
        component={StoryComposition}
        durationInFrames={lipSyncData.totalFrames}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="SubDemo"
        component={SubDemo}
        durationInFrames={DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
