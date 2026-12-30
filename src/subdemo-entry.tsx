// Minimal entry used by the cloud (GitHub Actions) render: only the 10s SubDemo.
// Keeps the bundle small and avoids the unrelated StoryComposition / audio imports.
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { SubDemo } from './videos/subdemo/SubDemo';
import { DURATION, FPS, HEIGHT, WIDTH } from './videos/subdemo/timeline';

const CloudRoot: React.FC = () => {
  return (
    <Composition
      id="SubDemo"
      component={SubDemo}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

registerRoot(CloudRoot);
