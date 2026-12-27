import React, { useMemo } from "react";
import * as THREE from "three";

interface CityAndMachinesProps {
  frame: number;
}

const createGearGeometry = (
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  depth: number
): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const baseR = outerRadius * 0.82;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    } else {
      shape.lineTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    }
    shape.lineTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * baseR, Math.sin(a4) * baseR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2
  });
  geo.center();
  return geo;
};

const Building: React.FC<{
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  wallColor: string;
  accentColor: string;
  hasDome: boolean;
}> = ({ x, z, w, d, h, wallColor, accentColor, hasDome }) => {
  const floors = Math.max(2, Math.floor(h / 2.6));

  return (
    <group position={[x, 0.6, z]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[w + 0.5, 0.9, d + 0.5]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, h / 2 + 0.6, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.65} />
      </mesh>
      <mesh position={[0, h + 0.8, 0]}>
        <boxGeometry args={[w + 0.45, 0.45, d + 0.45]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} />
      </mesh>

      {Array.from({ length: floors }).map((_, fIdx) => (
        <mesh key={fIdx} position={[0, 2.0 + fIdx * 2.4, 0]}>
          <boxGeometry args={[w + 0.12, 0.85, d + 0.12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.35} />
        </mesh>
      ))}

      {hasDome ? (
        <mesh position={[0, h + 1.0, 0]}>
          <sphereGeometry args={[Math.min(w, d) * 0.34, 16, 12]} />
          <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.25} />
        </mesh>
      ) : (
        <mesh position={[0, h + 2.1, 0]}>
          <cylinderGeometry args={[0.08, 0.14, 2.4, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.4} />
        </mesh>
      )}
    </group>
  );
};

const PalmTree: React.FC<{ x: number; z: number; scale: number; phase: number; frame: number }> = ({
  x,
  z,
  scale,
  phase,
  frame
}) => {
  const sway = Math.sin(frame * 0.06 + phase) * 0.07;
  return (
    <group position={[x, 0.6, z]} scale={scale} rotation={[sway * 0.6, 0, sway]}>
      <mesh position={[0, 2.1, 0]}>
        <cylinderGeometry args={[0.16, 0.28, 4.2, 8]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>
      <group position={[0, 4.2, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            rotation={[0.55, (i * Math.PI) / 3, 0]}
            position={[Math.sin((i * Math.PI) / 3) * 0.9, -0.1, Math.cos((i * Math.PI) / 3) * 0.9]}
          >
            <coneGeometry args={[0.45, 2.2, 5]} />
            <meshStandardMaterial color="#16a34a" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const WindTurbine: React.FC<{ x: number; z: number; phase: number; frame: number }> = ({
  x,
  z,
  phase,
  frame
}) => {
  const rot = frame * 0.09 + phase;
  return (
    <group position={[x, 0.6, z]}>
      <mesh position={[0, 7.5, 0]}>
        <cylinderGeometry args={[0.25, 0.52, 15, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <mesh position={[0, 15, 0.4]}>
        <boxGeometry args={[1.0, 0.9, 1.8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </mesh>
      <group position={[0, 15, -0.6]} rotation={[0, 0, rot]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.45, 1.1, 10]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
        {[0, 1, 2].map((b) => (
          <group key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
            <mesh position={[0, 2.9, 0]}>
              <boxGeometry args={[0.38, 5.6, 0.12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

const FerrisWheel: React.FC<{ x: number; z: number; frame: number }> = ({ x, z, frame }) => {
  const wheelRot = frame * 0.018;
  const cabins = 12;
  const radius = 8.2;

  return (
    <group position={[x, 0.6, z]}>
      <mesh position={[-3.2, 5.0, 0]} rotation={[0, 0, -0.28]}>
        <cylinderGeometry args={[0.28, 0.38, 10.6, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[3.2, 5.0, 0]} rotation={[0, 0, 0.28]}>
        <cylinderGeometry args={[0.28, 0.38, 10.6, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.4} roughness={0.4} />
      </mesh>

      <group position={[0, 9.8, 0]} rotation={[0, 0, wheelRot]}>
        <mesh>
          <torusGeometry args={[radius, 0.26, 8, 36]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.45} roughness={0.35} />
        </mesh>
        {Array.from({ length: cabins }).map((_, i) => {
          const angle = (i * Math.PI * 2) / cabins;
          const cx = Math.cos(angle) * radius;
          const cy = Math.sin(angle) * radius;
          const colors = ["#ef4444", "#0ea5e9", "#10b981", "#8b5cf6"];
          return (
            <group key={i}>
              <mesh position={[cx / 2, cy / 2, 0]} rotation={[0, 0, angle + Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, radius, 6]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
              </mesh>
              <group position={[cx, cy, 0]} rotation={[0, 0, -wheelRot]}>
                <mesh position={[0, -0.65, 0]}>
                  <boxGeometry args={[1.15, 1.15, 1.15]} />
                  <meshStandardMaterial color={colors[i % colors.length]} roughness={0.4} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

const MovingVehicle: React.FC<{
  startX: number;
  z: number;
  speed: number;
  color: string;
  frame: number;
}> = ({ startX, z, speed, color, frame }) => {
  const x = ((startX + frame * speed + 85) % 170) - 85;
  return (
    <group position={[x, 1.15, z]}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[3.4, 0.85, 1.55]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[-0.1, 0.9, 0]}>
        <boxGeometry args={[1.9, 0.65, 1.35]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.2} metalness={0.3} />
      </mesh>
      {[
        [-1.0, -0.25, 0.8],
        [1.0, -0.25, 0.8],
        [-1.0, -0.25, -0.8],
        [1.0, -0.25, -0.8]
      ].map((pos, idx) => (
        <mesh key={idx} position={[pos[0], pos[1], pos[2]]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const CityAndMachines: React.FC<CityAndMachinesProps> = ({ frame }) => {
  const gearLarge = useMemo(() => createGearGeometry(5.2, 1.2, 18, 1.1), []);
  const gearMed = useMemo(() => createGearGeometry(3.5, 0.9, 12, 1.1), []);
  const gearSmall = useMemo(() => createGearGeometry(2.6, 0.7, 9, 1.1), []);

  const buildings = useMemo(
    () => [
      { x: -42, z: 18, w: 6.5, d: 6.0, h: 15, wallColor: "#fef3c7", accentColor: "#d97706", hasDome: true },
      { x: -32, z: 20, w: 5.5, d: 5.5, h: 21, wallColor: "#f8fafc", accentColor: "#0284c7", hasDome: false },
      { x: -22, z: 17, w: 6.2, d: 5.8, h: 13, wallColor: "#fed7aa", accentColor: "#ea580c", hasDome: true },
      { x: -12, z: 22, w: 6.0, d: 6.5, h: 25, wallColor: "#e2e8f0", accentColor: "#2563eb", hasDome: false },
      { x: -2, z: 19, w: 5.8, d: 5.4, h: 17, wallColor: "#fef9c3", accentColor: "#ca8a04", hasDome: true },
      { x: 10, z: 21, w: 6.4, d: 6.2, h: 28, wallColor: "#f1f5f9", accentColor: "#0ea5e9", hasDome: false },
      { x: 22, z: 18, w: 6.0, d: 5.5, h: 16, wallColor: "#ffedd5", accentColor: "#dc2626", hasDome: true },
      { x: 34, z: 22, w: 7.0, d: 6.5, h: 23, wallColor: "#f8fafc", accentColor: "#0d9488", hasDome: false },
      { x: 46, z: 19, w: 5.8, d: 5.8, h: 14, wallColor: "#fef3c7", accentColor: "#b45309", hasDome: true },
      { x: -38, z: 33, w: 7.5, d: 7.0, h: 29, wallColor: "#e0f2fe", accentColor: "#1d4ed8", hasDome: false },
      { x: -24, z: 35, w: 6.8, d: 6.5, h: 22, wallColor: "#fef2f2", accentColor: "#be123c", hasDome: true },
      { x: -8, z: 34, w: 7.2, d: 7.0, h: 33, wallColor: "#f8fafc", accentColor: "#0369a1", hasDome: false },
      { x: 8, z: 36, w: 6.5, d: 6.8, h: 24, wallColor: "#fefce8", accentColor: "#d97706", hasDome: true },
      { x: 26, z: 34, w: 7.4, d: 6.6, h: 31, wallColor: "#ecfeff", accentColor: "#0891b2", hasDome: false },
      { x: 42, z: 35, w: 6.6, d: 6.4, h: 19, wallColor: "#fff7ed", accentColor: "#ea580c", hasDome: true }
    ],
    []
  );

  const trees = useMemo(
    () => [
      { x: -46, z: 1.8, scale: 1.0, phase: 0.2 },
      { x: -34, z: 1.8, scale: 1.15, phase: 1.1 },
      { x: -22, z: 1.8, scale: 0.95, phase: 2.0 },
      { x: -10, z: 1.8, scale: 1.1, phase: 0.7 },
      { x: 2, z: 1.8, scale: 1.2, phase: 1.8 },
      { x: 14, z: 1.8, scale: 0.9, phase: 2.7 },
      { x: 26, z: 1.8, scale: 1.1, phase: 0.4 },
      { x: 38, z: 1.8, scale: 1.05, phase: 1.5 },
      { x: -30, z: 12.2, scale: 1.0, phase: 0.9 },
      { x: -16, z: 12.2, scale: 1.15, phase: 2.1 },
      { x: 4, z: 12.2, scale: 1.0, phase: 1.3 },
      { x: 20, z: 12.2, scale: 1.2, phase: 0.6 },
      { x: 34, z: 12.2, scale: 0.95, phase: 2.4 }
    ],
    []
  );

  const gearAngle = frame * 0.032;
  const tramX = ((frame * 0.35 + 85) % 170) - 85;

  return (
    <group>
      {/* Beach & Coastline */}
      <mesh position={[0, 0.2, -5.5]}>
        <boxGeometry args={[190, 0.5, 9]} />
        <meshStandardMaterial color="#f3d59b" roughness={0.9} />
      </mesh>
      {/* Stone Promenade */}
      <mesh position={[0, 0.35, 1.5]}>
        <boxGeometry args={[190, 0.6, 5.5]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
      </mesh>
      {/* Main Avenue */}
      <mesh position={[0, 0.34, 7.5]}>
        <boxGeometry args={[190, 0.58, 6.8]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      {/* Dashed Road Markings */}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={i} position={[-80 + i * 7, 0.65, 7.5]}>
          <boxGeometry args={[3.4, 0.04, 0.24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      ))}
      {/* Urban Park & City Base */}
      <mesh position={[0, 0.34, 30]}>
        <boxGeometry args={[190, 0.58, 38]} />
        <meshStandardMaterial color="#86efac" roughness={0.88} />
      </mesh>

      {/* Harbor Lighthouse */}
      <group position={[-48, 0.6, -6.5]}>
        <mesh position={[0, 6.5, 0]}>
          <cylinderGeometry args={[1.1, 1.8, 13, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
        <mesh position={[0, 7.5, 0]}>
          <cylinderGeometry args={[1.38, 1.55, 3.0, 16]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        <mesh position={[0, 13.8, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 1.8, 12]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 15.2, 0]}>
          <coneGeometry args={[1.5, 1.6, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
      </group>

      {buildings.map((b, idx) => (
        <Building key={idx} {...b} />
      ))}

      {trees.map((t, idx) => (
        <PalmTree key={idx} {...t} frame={frame} />
      ))}

      {/* Giant Interlocking Gears Plaza */}
      <group position={[18, 6.8, 14.5]}>
        <mesh geometry={gearLarge} position={[0, 0, 0]} rotation={[0, 0, gearAngle]}>
          <meshStandardMaterial color="#f59e0b" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh
          geometry={gearMed}
          position={[7.6, 2.2, 0.2]}
          rotation={[0, 0, -gearAngle * 1.5 + 0.25]}
        >
          <meshStandardMaterial color="#d97706" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh
          geometry={gearSmall}
          position={[-6.8, -2.1, -0.2]}
          rotation={[0, 0, -gearAngle * 2.0 + 0.1]}
        >
          <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>

      {/* Wind Turbines */}
      <WindTurbine x={-30} z={13.8} phase={0} frame={frame} />
      <WindTurbine x={-16} z={14.5} phase={1.2} frame={frame} />
      <WindTurbine x={38} z={14.2} phase={2.4} frame={frame} />

      {/* Giant Ferris Wheel */}
      <FerrisWheel x={-4} z={15.5} frame={frame} />

      {/* Street Vehicles */}
      <MovingVehicle startX={-65} z={5.8} speed={0.26} color="#ef4444" frame={frame} />
      <MovingVehicle startX={-15} z={5.8} speed={0.26} color="#0ea5e9" frame={frame} />
      <MovingVehicle startX={35} z={5.8} speed={0.26} color="#f59e0b" frame={frame} />
      <MovingVehicle startX={-45} z={9.1} speed={-0.31} color="#10b981" frame={frame} />
      <MovingVehicle startX={10} z={9.1} speed={-0.31} color="#8b5cf6" frame={frame} />
      <MovingVehicle startX={58} z={9.1} speed={-0.31} color="#f43f5e" frame={frame} />

      {/* Elevated Monorail Bridge & Express Tram */}
      <mesh position={[0, 6.2, 26]}>
        <boxGeometry args={[180, 0.7, 2.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.5} />
      </mesh>
      {[-60, -30, 0, 30, 60].map((px, idx) => (
        <mesh key={idx} position={[px, 3.2, 26]}>
          <cylinderGeometry args={[0.45, 0.55, 6, 10]} />
          <meshStandardMaterial color="#64748b" roughness={0.6} />
        </mesh>
      ))}
      <group position={[tramX, 7.2, 26]}>
        <mesh position={[-5.5, 0, 0]}>
          <boxGeometry args={[4.8, 1.3, 1.6]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[4.8, 1.3, 1.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[5.5, 0, 0]}>
          <boxGeometry args={[4.8, 1.3, 1.6]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};
