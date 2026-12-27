import React from "react";
import { Composition, registerRoot } from "remotion";
import { LivingWorld30s } from "./LivingWorld30s";

const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LivingWorld30s"
      component={LivingWorld30s}
      durationInFrames={900}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};

registerRoot(RemotionRoot);
