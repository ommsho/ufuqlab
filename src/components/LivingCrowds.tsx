import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { noise3D } from "@remotion/noise";

interface LivingCrowdsProps {
  frame: number;
}

const HUMAN_COUNT = 36;
const BIRD_COUNT = 12;
const ANIMAL_COUNT = 8;
const PARTICLE_COUNT = 240;

const seeded = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const LivingCrowds: React.FC<LivingCrowdsProps> = ({ frame }) => {
  const headsRef = useRef<THREE.InstancedMesh>(null);
  const torsosRef = useRef<THREE.InstancedMesh>(null);
  const leftLegsRef = useRef<THREE.InstancedMesh>(null);
  const rightLegsRef = useRef<THREE.InstancedMesh>(null);
  const leftArmsRef = useRef<THREE.InstancedMesh>(null);
  const rightArmsRef = useRef<THREE.InstancedMesh>(null);
  const humanShadowsRef = useRef<THREE.InstancedMesh>(null);

  const birdBodiesRef = useRef<THREE.InstancedMesh>(null);
  const birdLeftWingsRef = useRef<THREE.InstancedMesh>(null);
  const birdRightWingsRef = useRef<THREE.InstancedMesh>(null);

  const animalBodiesRef = useRef<THREE.InstancedMesh>(null);
  const animalNecksRef = useRef<THREE.InstancedMesh>(null);
  const animalLegsRef = useRef<THREE.InstancedMesh>(null);
  const animalShadowsRef = useRef<THREE.InstancedMesh>(null);

  const particlesRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const humansData = useMemo(
    () =>
      Array.from({ length: HUMAN_COUNT }).map((_, i) => ({
        startX: -52 + seeded(i * 3 + 1) * 104,
        z: i % 3 === 0 ? 0.5 + seeded(i * 5) * 2.2 : 11.8 + seeded(i * 7) * 2.6,
        speed: (0.045 + seeded(i * 11) * 0.055) * (i % 2 === 0 ? 1 : -1),
        scale: 0.88 + seeded(i * 13) * 0.24,
        phase: seeded(i * 17) * Math.PI * 2,
        shirtColor: ["#ef4444", "#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#0f766e"][
          i % 7
        ]
      })),
    []
  );

  const birdsData = useMemo(
    () =>
      Array.from({ length: BIRD_COUNT }).map((_, i) => ({
        centerX: -30 + seeded(i * 19) * 60,
        centerZ: -28 + seeded(i * 23) * 44,
        baseY: 11 + seeded(i * 29) * 12,
        rx: 12 + seeded(i * 31) * 18,
        rz: 7 + seeded(i * 37) * 12,
        speed: 0.014 + seeded(i * 41) * 0.012,
        phase: seeded(i * 43) * Math.PI * 2
      })),
    []
  );

  const animalsData = useMemo(
    () =>
      Array.from({ length: ANIMAL_COUNT }).map((_, i) => ({
        startX: -45 + seeded(i * 47) * 90,
        z: i < 4 ? -3.4 - seeded(i * 53) * 2.2 : 13.5 + seeded(i * 59) * 2.0,
        speed: (0.08 + seeded(i * 61) * 0.06) * (i % 2 === 0 ? 1 : -1),
        phase: seeded(i * 67) * Math.PI * 2,
        color: ["#92400e", "#d97706", "#f8fafc", "#78350f"][i % 4]
      })),
    []
  );

  useLayoutEffect(() => {
    const torsos = torsosRef.current;
    const animals = animalBodiesRef.current;
    const necks = animalNecksRef.current;
    const color = new THREE.Color();

    if (torsos) {
      humansData.forEach((h, i) => {
        color.set(h.shirtColor);
        torsos.setColorAt(i, color);
      });
      if (torsos.instanceColor) {
        torsos.instanceColor.needsUpdate = true;
      }
    }

    if (animals && necks) {
      animalsData.forEach((a, i) => {
        color.set(a.color);
        animals.setColorAt(i, color);
        necks.setColorAt(i, color);
      });
      if (animals.instanceColor) {
        animals.instanceColor.needsUpdate = true;
      }
      if (necks.instanceColor) {
        necks.instanceColor.needsUpdate = true;
      }
    }
  }, [humansData, animalsData]);

  useLayoutEffect(() => {
    const heads = headsRef.current;
    const torsos = torsosRef.current;
    const lLegs = leftLegsRef.current;
    const rLegs = rightLegsRef.current;
    const lArms = leftArmsRef.current;
    const rArms = rightArmsRef.current;
    const hShadows = humanShadowsRef.current;

    if (heads && torsos && lLegs && rLegs && lArms && rArms && hShadows) {
      humansData.forEach((h, i) => {
        const x = ((h.startX + frame * h.speed + 60) % 120) - 60;
        const dir = h.speed > 0 ? 1 : -1;
        const walk = frame * 0.24 + h.phase;
        const swing = Math.sin(walk) * 0.55;
        const bob = Math.abs(Math.cos(walk)) * 0.08 * h.scale;
        const groundY = 0.66;

        dummy.scale.set(h.scale, h.scale, h.scale);
        dummy.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);

        dummy.position.set(x, groundY + 1.58 * h.scale + bob, h.z);
        dummy.updateMatrix();
        heads.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, groundY + 1.05 * h.scale + bob, h.z);
        dummy.updateMatrix();
        torsos.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(swing, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.position.set(x, groundY + 0.42 * h.scale + bob, h.z + 0.12 * h.scale);
        dummy.updateMatrix();
        lLegs.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(-swing, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.position.set(x, groundY + 0.42 * h.scale + bob, h.z - 0.12 * h.scale);
        dummy.updateMatrix();
        rLegs.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(-swing * 0.85, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.position.set(x, groundY + 1.02 * h.scale + bob, h.z + 0.28 * h.scale);
        dummy.updateMatrix();
        lArms.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(swing * 0.85, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.position.set(x, groundY + 1.02 * h.scale + bob, h.z - 0.28 * h.scale);
        dummy.updateMatrix();
        rArms.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.position.set(x, groundY + 0.02, h.z);
        dummy.updateMatrix();
        hShadows.setMatrixAt(i, dummy.matrix);
      });

      heads.instanceMatrix.needsUpdate = true;
      torsos.instanceMatrix.needsUpdate = true;
      lLegs.instanceMatrix.needsUpdate = true;
      rLegs.instanceMatrix.needsUpdate = true;
      lArms.instanceMatrix.needsUpdate = true;
      rArms.instanceMatrix.needsUpdate = true;
      hShadows.instanceMatrix.needsUpdate = true;
    }

    const bBodies = birdBodiesRef.current;
    const bLeft = birdLeftWingsRef.current;
    const bRight = birdRightWingsRef.current;

    if (bBodies && bLeft && bRight) {
      birdsData.forEach((b, i) => {
        const t = frame * b.speed + b.phase;
        const x = b.centerX + Math.cos(t) * b.rx;
        const z = b.centerZ + Math.sin(t) * b.rz;
        const y = b.baseY + Math.sin(t * 2) * 1.4;
        const yaw = Math.atan2(-Math.sin(t) * b.rx, Math.cos(t) * b.rz);
        const flap = Math.sin(frame * 0.36 + b.phase * 2) * 0.68;

        dummy.scale.set(1, 1, 1);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, yaw, 0);
        dummy.updateMatrix();
        bBodies.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, yaw, flap);
        dummy.translateX(0.42);
        dummy.updateMatrix();
        bLeft.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, yaw, -flap);
        dummy.translateX(-0.42);
        dummy.updateMatrix();
        bRight.setMatrixAt(i, dummy.matrix);
      });

      bBodies.instanceMatrix.needsUpdate = true;
      bLeft.instanceMatrix.needsUpdate = true;
      bRight.instanceMatrix.needsUpdate = true;
    }

    const aBodies = animalBodiesRef.current;
    const aNecks = animalNecksRef.current;
    const aLegs = animalLegsRef.current;
    const aShadows = animalShadowsRef.current;

    if (aBodies && aNecks && aLegs && aShadows) {
      animalsData.forEach((a, i) => {
        const x = ((a.startX + frame * a.speed + 55) % 110) - 55;
        const dir = a.speed > 0 ? 1 : -1;
        const stride = frame * 0.3 + a.phase;
        const bounce = Math.abs(Math.sin(stride)) * 0.14;
        const baseY = a.z < 0 ? 0.48 : 0.66;

        dummy.scale.set(1, 1, 1);
        dummy.rotation.set(0, dir > 0 ? 0 : Math.PI, 0);
        dummy.position.set(x, baseY + 0.95 + bounce, a.z);
        dummy.updateMatrix();
        aBodies.setMatrixAt(i, dummy.matrix);

        dummy.rotation.set(0, dir > 0 ? 0 : Math.PI, dir > 0 ? -0.35 : 0.35);
        dummy.position.set(x + dir * 0.68, baseY + 1.48 + bounce, a.z);
        dummy.updateMatrix();
        aNecks.setMatrixAt(i, dummy.matrix);

        const legOffsets = [
          [0.45, 0.2, Math.sin(stride) * 0.48],
          [0.45, -0.2, -Math.sin(stride) * 0.48],
          [-0.45, 0.2, -Math.sin(stride) * 0.48],
          [-0.45, -0.2, Math.sin(stride) * 0.48]
        ];
        legOffsets.forEach((lo, legIdx) => {
          dummy.rotation.set(0, dir > 0 ? 0 : Math.PI, lo[2]);
          dummy.position.set(x + dir * lo[0], baseY + 0.42 + bounce * 0.4, a.z + lo[1]);
          dummy.updateMatrix();
          aLegs.setMatrixAt(i * 4 + legIdx, dummy.matrix);
        });

        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.position.set(x, baseY + 0.02, a.z);
        dummy.updateMatrix();
        aShadows.setMatrixAt(i, dummy.matrix);
      });

      aBodies.instanceMatrix.needsUpdate = true;
      aNecks.instanceMatrix.needsUpdate = true;
      aLegs.instanceMatrix.needsUpdate = true;
      aShadows.instanceMatrix.needsUpdate = true;
    }

    const particles = particlesRef.current;
    if (particles) {
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const bx = (seeded(i * 3 + 100) - 0.5) * 110;
        const by = 2 + seeded(i * 3 + 101) * 22;
        const bz = -36 + seeded(i * 3 + 102) * 70;
        const nx = noise3D("px", i * 0.2, frame * 0.015, 0) * 3.5;
        const ny = noise3D("py", i * 0.2, frame * 0.02, 1) * 2.2;
        const nz = noise3D("pz", i * 0.2, frame * 0.015, 2) * 3.5;
        const pulse = 0.65 + Math.sin(frame * 0.1 + i) * 0.35;

        dummy.position.set(bx + nx, by + ny, bz + nz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(pulse, pulse, pulse);
        dummy.updateMatrix();
        particles.setMatrixAt(i, dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;
    }
  }, [frame, dummy, humansData, birdsData, animalsData]);

  return (
    <group>
      {/* Articulated Humans */}
      <instancedMesh ref={headsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.2, 10, 8]} />
        <meshStandardMaterial color="#f5d0a9" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={torsosRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.42, 0.72, 0.26]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={leftLegsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.15, 0.72, 0.15]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={rightLegsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.15, 0.72, 0.15]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={leftArmsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.62, 0.12]} />
        <meshStandardMaterial color="#f5d0a9" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={rightArmsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.62, 0.12]} />
        <meshStandardMaterial color="#f5d0a9" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={humanShadowsRef} args={[undefined, undefined, HUMAN_COUNT]} frustumCulled={false}>
        <circleGeometry args={[0.38, 12]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.28} />
      </instancedMesh>

      {/* Flapping Birds */}
      <instancedMesh ref={birdBodiesRef} args={[undefined, undefined, BIRD_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.24, 0.18, 0.65]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={birdLeftWingsRef} args={[undefined, undefined, BIRD_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.85, 0.05, 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={birdRightWingsRef} args={[undefined, undefined, BIRD_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.85, 0.05, 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </instancedMesh>

      {/* Trotting Horses */}
      <instancedMesh ref={animalBodiesRef} args={[undefined, undefined, ANIMAL_COUNT]} frustumCulled={false}>
        <boxGeometry args={[1.35, 0.56, 0.52]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={animalNecksRef} args={[undefined, undefined, ANIMAL_COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.36, 0.72, 0.34]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={animalLegsRef} args={[undefined, undefined, ANIMAL_COUNT * 4]} frustumCulled={false}>
        <boxGeometry args={[0.14, 0.85, 0.14]} />
        <meshStandardMaterial color="#451a03" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={animalShadowsRef} args={[undefined, undefined, ANIMAL_COUNT]} frustumCulled={false}>
        <circleGeometry args={[0.78, 12]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.26} />
      </instancedMesh>

      {/* Golden Sun Motes & Sea Spray Particles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, PARTICLE_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[0.12, 6, 6]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.75} />
      </instancedMesh>
    </group>
  );
};
