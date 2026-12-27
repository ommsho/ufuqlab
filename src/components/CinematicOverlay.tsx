import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Cairo";
import { evolvePath } from "@remotion/paths";
import { makeStar } from "@remotion/shapes";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700", "900"],
  subsets: ["arabic", "latin"]
});

interface Chapter {
  start: number;
  end: number;
  title: string;
  subtitle: string;
}

const CHAPTERS: Chapter[] = [
  {
    start: 10,
    end: 215,
    title: "الساحلُ الحَيُّ وَالمَرْفَأُ المُشْرِق",
    subtitle: "أمواجٌ ثلاثيةُ الأبعادِ وسُفُنٌ تطفو فيزيائياً"
  },
  {
    start: 225,
    end: 470,
    title: "نَبْضُ الشَّارِعِ وَالحُشُودِ المُتَحَرِّكَة",
    subtitle: "مفاصلُ مشيٍ متكاملةٌ وطيورٌ وخيولٌ في مسارٍ واحد"
  },
  {
    start: 480,
    end: 710,
    title: "سَاحَةُ الآلَاتِ وَالتُّرُوسِ الدَّوَّارَة",
    subtitle: "هندسةٌ حركيةٌ متشابكةٌ وتوربيناتٌ وقطارٌ معلق"
  },
  {
    start: 720,
    end: 895,
    title: "آفَاقُ المَدِينَةِ وَالمَشْهَدِ الجَامِع",
    subtitle: "اختبارُ الإجهادِ الكاملِ حتى الإطارِ الأخير"
  }
];

export const CinematicOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const progress = Math.min(1, frame / durationInFrames);
  const seconds = (frame / fps).toFixed(1);

  const activeChapter = CHAPTERS.find((c) => frame >= c.start && frame <= c.end);

  const circleD = "M 36 8 A 28 28 0 1 1 35.99 8 Z";
  const evolved = evolvePath(progress, circleD);
  const star = makeStar({
    points: 8,
    innerRadius: 7,
    outerRadius: 15
  });

  let titleOpacity = 0;
  let titleSlide = 48;
  let titleScale = 0.94;

  if (activeChapter) {
    const enter = spring({
      frame: frame - activeChapter.start,
      fps,
      config: { damping: 16, stiffness: 120 }
    });
    const exit = interpolate(frame, [activeChapter.end - 18, activeChapter.end], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp"
    });
    const breathe = 1 + Math.sin(frame * 0.08) * 0.012;
    titleOpacity = Math.min(enter, exit);
    titleSlide = interpolate(enter, [0, 1], [64, 0]);
    titleScale = interpolate(enter, [0, 1], [0.92, 1]) * breathe;
  }

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        fontFamily: `${fontFamily}, Tahoma, Arial, sans-serif`,
        direction: "rtl"
      }}
    >
      {/* Subtle Radial Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at center, rgba(15,23,42,0) 62%, rgba(15,23,42,0.34) 100%)"
        }}
      />

      {/* Top Cinema Header & Telemetry */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "rgba(15, 23, 42, 0.58)",
            backdropFilter: "blur(8px)",
            padding: "12px 22px",
            borderRadius: 16,
            border: "1px solid rgba(255, 255, 255, 0.22)",
            color: "#f8fafc"
          }}
        >
          <svg width={72} height={72} viewBox="0 0 72 72">
            <path d={circleD} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
            <path
              d={circleD}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={evolved.strokeDasharray}
              strokeDashoffset={evolved.strokeDashoffset}
            />
            <g transform="translate(21, 21) scale(0.95)">
              <path d={star.path} fill="#38bdf8" />
            </g>
          </svg>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#fef08a" }}>
              مُخْتَبَرُ الحُدُودِ القُصْوَى
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginTop: 2 }}>
              الإطار {String(frame).padStart(3, "0")} / {durationInFrames} — {seconds} ث
            </div>
          </div>
        </div>

        <div
          style={{
            background: "rgba(15, 23, 42, 0.58)",
            backdropFilter: "blur(8px)",
            padding: "12px 22px",
            borderRadius: 16,
            border: "1px solid rgba(255, 255, 255, 0.22)",
            color: "#f8fafc",
            textAlign: "left",
            direction: "ltr"
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, color: "#7dd3fc" }}>
            3D OCEAN + 18 BUILDINGS + MACHINES + 36 HUMANS + BIRDS + HORSES
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "#cbd5e1", marginTop: 3 }}>
            240 NOISE PARTICLES — 1920x1080 — 30 FPS
          </div>
        </div>
      </div>

      {/* Dynamic RTL Chapter Card */}
      {activeChapter ? (
        <div
          style={{
            position: "absolute",
            bottom: 52,
            right: 48,
            maxWidth: 820,
            opacity: titleOpacity,
            transform: `translateX(${titleSlide}px) scale(${titleScale})`,
            background: "rgba(15, 23, 42, 0.72)",
            backdropFilter: "blur(10px)",
            padding: "20px 30px",
            borderRadius: 20,
            borderRight: "6px solid #fbbf24",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            borderLeft: "1px solid rgba(255,255,255,0.2)",
            borderBottom: "1px solid rgba(255,255,255,0.2)"
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 900, color: "#ffffff", lineHeight: 1.25 }}>
            {activeChapter.title}
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, color: "#fde68a", marginTop: 6 }}>
            {activeChapter.subtitle}
          </div>
        </div>
      ) : null}

      {/* Continuous Bottom Progress Strip */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          height: 6,
          width: `${progress * 100}%`,
          background: "linear-gradient(90deg, #38bdf8, #fbbf24)"
        }}
      />
    </AbsoluteFill>
  );
};
