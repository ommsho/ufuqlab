import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { OceanAndSky } from "./components/OceanAndSky";
import { CityAndMachines } from "./components/CityAndMachines";
import { LivingCrowds } from "./components/LivingCrowds";
import { CinematicOverlay } from "./components/CinematicOverlay";

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((state) => state.camera);

  const keys = [0, 225, 480, 720, 900];
  const opts = {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const
  };

  const posX = interpolate(frame, keys, [-36, -16, 16, 44, -22], opts);
  const posY = interpolate(frame, keys, [7.5, 5.2, 13.5, 22, 34], opts);
  const posZ = interpolate(frame, keys, [-36, -8, -4, 6, -48], opts);

  const lookX = interpolate(frame, keys, [-10, 0, 12, 6, 0], opts);
  const lookY = interpolate(frame, keys, [2.2, 2.5, 8.2, 11, 5.5], opts);
  const lookZ = interpolate(frame, keys, [-12, 8, 15, 22, 10], opts);

  camera.position.set(posX, posY, posZ);
  camera.lookAt(lookX, lookY, lookZ);
  camera.updateProjectionMatrix();

  return null;
};

export const LivingWorld30s: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#7dd3fc" }}>
      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        shadows={false}
        camera={{ fov: 50, near: 0.5, far: 450 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <CameraRig frame={frame} />

        <ambientLight intensity={0.65} color="#fffbeb" />
        <hemisphereLight args={["#e0f2fe", "#78350f", 0.75]} />
        <directionalLight position={[55, 65, -45]} intensity={1.45} color="#fff7ed" />
        <directionalLight position={[-40, 28, 35]} intensity={0.55} color="#bae6fd" />

        <OceanAndSky frame={frame} />
        <CityAndMachines frame={frame} />
        <LivingCrowds frame={frame} />
      </ThreeCanvas>

      <CinematicOverlay />
    </AbsoluteFill>
  );
};
