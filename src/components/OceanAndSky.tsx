import React, { useMemo } from "react";
import * as THREE from "three";

export const getWaveHeight = (x: number, z: number, frame: number): number => {
  const t = frame * 0.085;
  const primary = Math.sin(x * 0.14 + t) * 0.55;
  const cross = Math.cos(z * 0.18 - t * 0.8) * 0.38;
  const ripple = Math.sin((x + z) * 0.32 + t * 1.35) * 0.18;
  return primary + cross + ripple - 0.15;
};

interface OceanAndSkyProps {
  frame: number;
}

const SkyDome: React.FC = () => {
  const skyGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(240, 32, 20);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const topColor = new THREE.Color("#1d6fe8");
    const midColor = new THREE.Color("#7dd3fc");
    const horizonColor = new THREE.Color("#fef3c7");
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      const h = THREE.MathUtils.clamp((y + 20) / 220, 0, 1);
      if (h < 0.35) {
        temp.lerpColors(horizonColor, midColor, h / 0.35);
      } else {
        temp.lerpColors(midColor, topColor, (h - 0.35) / 0.65);
      }
      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  return (
    <mesh geometry={skyGeo}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} />
    </mesh>
  );
};

const CloudCluster: React.FC<{
  baseX: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  frame: number;
}> = ({ baseX, y, z, scale, speed, frame }) => {
  const x = ((baseX + frame * speed + 140) % 280) - 140;
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[2.6, 12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
      <mesh position={[-2.1, -0.35, 0.2]}>
        <sphereGeometry args={[1.9, 10, 8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[2.2, -0.4, -0.1]}>
        <sphereGeometry args={[2.1, 10, 8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.9, 0.2]}>
        <sphereGeometry args={[1.8, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
    </group>
  );
};

const StylizedShip: React.FC<{
  startX: number;
  z: number;
  speed: number;
  hullColor: string;
  sailColor: string;
  scale: number;
  frame: number;
}> = ({ startX, z, speed, hullColor, sailColor, scale, frame }) => {
  const x = ((startX + frame * speed + 70) % 140) - 70;
  const hCenter = getWaveHeight(x, z, frame);
  const hFront = getWaveHeight(x + 1.4, z, frame);
  const hSide = getWaveHeight(x, z + 0.9, frame);
  const roll = Math.atan2(hFront - hCenter, 1.4) * 0.65;
  const pitch = Math.atan2(hSide - hCenter, 0.9) * 0.55;

  return (
    <group position={[x, hCenter + 0.35, z]} rotation={[pitch, 0, roll]} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[4.4, 0.9, 1.7]} />
        <meshStandardMaterial color={hullColor} roughness={0.5} />
      </mesh>
      <mesh position={[2.5, 0.15, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.2, 0.85, 1.2]} />
        <meshStandardMaterial color={hullColor} roughness={0.5} />
      </mesh>
      <mesh position={[-0.6, 0.85, 0]}>
        <boxGeometry args={[1.8, 0.8, 1.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0.5, 2.3, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 4.2, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      <mesh position={[0.9, 2.4, 0]} rotation={[0, 0, -0.1]}>
        <coneGeometry args={[1.4, 3.2, 3]} />
        <meshStandardMaterial color={sailColor} roughness={0.6} />
      </mesh>
    </group>
  );
};

export const OceanAndSky: React.FC<OceanAndSkyProps> = ({ frame }) => {
  const { geometry, baseXZ } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(190, 110, 72, 44);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const xz = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i += 1) {
      xz[i * 2] = pos.getX(i);
      xz[i * 2 + 1] = pos.getZ(i) - 52;
      pos.setZ(i, xz[i * 2 + 1]);
    }
    const colors = new Float32Array(pos.count * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, baseXZ: xz };
  }, []);

  useMemo(() => {
    const pos = geometry.attributes.position;
    const col = geometry.attributes.color;
    const deep = new THREE.Color("#0369a1");
    const mid = new THREE.Color("#0ea5e9");
    const crest = new THREE.Color("#e0f2fe");
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = baseXZ[i * 2];
      const z = baseXZ[i * 2 + 1];
      const y = getWaveHeight(x, z, frame);
      pos.setY(i, y);

      const factor = THREE.MathUtils.clamp((y + 0.9) / 1.8, 0, 1);
      if (factor < 0.65) {
        temp.lerpColors(deep, mid, factor / 0.65);
      } else {
        temp.lerpColors(mid, crest, (factor - 0.65) / 0.35);
      }
      col.setXYZ(i, temp.r, temp.g, temp.b);
    }

    pos.needsUpdate = true;
    col.needsUpdate = true;
    geometry.computeVertexNormals();
  }, [frame, geometry, baseXZ]);

  const clouds = useMemo(
    () => [
      { baseX: -90, y: 34, z: -70, scale: 2.2, speed: 0.04 },
      { baseX: -45, y: 39, z: -55, scale: 1.8, speed: 0.06 },
      { baseX: -10, y: 32, z: -80, scale: 2.5, speed: 0.035 },
      { baseX: 30, y: 42, z: -45, scale: 1.6, speed: 0.055 },
      { baseX: 70, y: 36, z: -65, scale: 2.1, speed: 0.045 },
      { baseX: -65, y: 44, z: 25, scale: 2.0, speed: 0.05 },
      { baseX: 15, y: 46, z: 35, scale: 2.4, speed: 0.04 },
      { baseX: 85, y: 40, z: 18, scale: 1.7, speed: 0.065 }
    ],
    []
  );

  return (
    <group>
      <SkyDome />

      <group position={[55, 42, -95]}>
        <mesh>
          <sphereGeometry args={[7.5, 24, 18]} />
          <meshBasicMaterial color="#fde047" />
        </mesh>
        <mesh>
          <sphereGeometry args={[10.5, 20, 16]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.28} />
        </mesh>
      </group>

      {clouds.map((c, idx) => (
        <CloudCluster key={idx} {...c} frame={frame} />
      ))}

      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.28} metalness={0.12} />
      </mesh>

      <StylizedShip
        startX={-35}
        z={-16}
        speed={0.075}
        hullColor="#b45309"
        sailColor="#ffffff"
        scale={1.15}
        frame={frame}
      />
      <StylizedShip
        startX={20}
        z={-28}
        speed={-0.06}
        hullColor="#0f766e"
        sailColor="#fef3c7"
        scale={1.45}
        frame={frame}
      />
      <StylizedShip
        startX={-5}
        z={-42}
        speed={0.05}
        hullColor="#9f1239"
        sailColor="#f8fafc"
        scale={0.95}
        frame={frame}
      />
    </group>
  );
};
