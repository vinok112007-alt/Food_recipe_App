import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";

const STAGES = [
  "Packing fresh world recipes from the kitchen...",
  "Zooming fast on the Food Recipe Express...",
  "Arriving hot at your dashboard!",
];

export default function RapidoDeliveryIntro({ user, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 3400;

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 38) setStageIdx(0);
      else if (pct < 78) setStageIdx(1);
      else setStageIdx(2);

      if (elapsed >= duration) {
        clearInterval(interval);
        setExiting(true);
        setTimeout(() => {
          onComplete();
        }, 420);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    setTimeout(() => onComplete(), 250);
  };

  const isAdmin = user?.role === "admin";
  const firstName = user?.name?.split(" ")[0] || "Chef";

  return (
    <div className={`rapido-overlay ${exiting ? "rapido-exit" : ""}`}>
      <button type="button" className="rapido-skip-btn" onClick={handleSkip}>
        Skip <ArrowRight size={16} />
      </button>

      {/* Top Route Pill */}
      <div className="rapido-route-card">
        <div className="rapido-route-badge">
          <Sparkles size={15} />
          <span>FOOD RECIPE EXPRESS</span>
        </div>
        <h2>
          Welcome aboard, <span>{firstName}</span>! 🛵💨
        </h2>
        <p className="rapido-stage-text">{STAGES[stageIdx]}</p>

        <div className="rapido-route-line">
          <div className="route-stop">
            <span className="stop-dot active">🍳</span>
            <small>Global Kitchen</small>
          </div>
          <div className="route-track">
            <div className="route-fill" style={{ width: `${progress}%` }} />
            <div className="route-mini-bike" style={{ left: `calc(${progress}% - 14px)` }}>
              🛵
            </div>
          </div>
          <div className="route-stop">
            <span className={`stop-dot ${progress > 88 ? "active" : ""}`}>
              {isAdmin ? "👑" : "🍽️"}
            </span>
            <small>{isAdmin ? "Admin Panel" : "Your Dashboard"}</small>
          </div>
        </div>
      </div>

      {/* Animated Rapido Scooter Scene */}
      <div className="rapido-scene">
        {/* Clouds */}
        <div className="rapido-cloud c1" />
        <div className="rapido-cloud c2" />
        <div className="rapido-cloud c3" />

        {/* City Skyline */}
        <div className="rapido-skyline">
          <div className="skyline-strip" />
          <div className="skyline-strip" />
        </div>

        {/* Passing Trees / Lamps */}
        <div className="rapido-trees">
          <span className="tree t1">🌴</span>
          <span className="tree t2">🌳</span>
          <span className="tree t3">🏪</span>
          <span className="tree t4">🌴</span>
          <span className="tree t5">🌳</span>
        </div>

        {/* Floating Food Aroma Icons */}
        <div className="rapido-floating-foods">
          <span className="ff ff1">🍛</span>
          <span className="ff ff2">🍕</span>
          <span className="ff ff3">🌮</span>
          <span className="ff ff4">🍜</span>
          <span className="ff ff5">🧁</span>
        </div>

        {/* Speed Lines */}
        <div className="rapido-speed-lines">
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* Animated Rapido-Style Delivery Scooter + Rider SVG */}
        <div className="rapido-scooter-rig">
          {/* Exhaust puffs */}
          <div className="exhaust-puff p1" />
          <div className="exhaust-puff p2" />
          <div className="exhaust-puff p3" />

          <svg viewBox="0 0 360 220" className="rapido-scooter-svg" aria-label="Food delivery rider animation">
            {/* Ground shadow */}
            <ellipse cx="185" cy="198" rx="115" ry="11" fill="rgba(61, 30, 13, 0.22)" />

            {/* Rear Wheel */}
            <g className="wheel-spin" style={{ transformOrigin: "95px 168px" }}>
              <circle cx="95" cy="168" r="28" fill="#231915" />
              <circle cx="95" cy="168" r="18" fill="#FFE066" />
              <circle cx="95" cy="168" r="9" fill="#FF7A00" />
              <line x1="95" y1="149" x2="95" y2="187" stroke="#231915" strokeWidth="2.5" />
              <line x1="76" y1="168" x2="114" y2="168" stroke="#231915" strokeWidth="2.5" />
            </g>

            {/* Front Wheel */}
            <g className="wheel-spin" style={{ transformOrigin: "268px 168px" }}>
              <circle cx="268" cy="168" r="28" fill="#231915" />
              <circle cx="268" cy="168" r="18" fill="#FFE066" />
              <circle cx="268" cy="168" r="9" fill="#FF7A00" />
              <line x1="268" y1="149" x2="268" y2="187" stroke="#231915" strokeWidth="2.5" />
              <line x1="249" y1="168" x2="287" y2="168" stroke="#231915" strokeWidth="2.5" />
            </g>

            {/* Headlight Beam */}
            <polygon points="282,102 360,82 360,136" fill="url(#beamGrad)" opacity="0.55" />
            <defs>
              <linearGradient id="beamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#FFF59D" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FFF59D" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFD426" />
                <stop offset="100%" stopColor="#FF7A00" />
              </linearGradient>
            </defs>

            {/* Delivery Hot Box on Rear Rack */}
            <rect x="44" y="72" width="66" height="54" rx="10" fill="#FF5722" stroke="#3D1E0D" strokeWidth="3" />
            <rect x="44" y="72" width="66" height="14" rx="6" fill="#FFD426" stroke="#3D1E0D" strokeWidth="2.5" />
            <text x="77" y="107" fontSize="11" fontWeight="800" fill="#FFFFFF" textAnchor="middle">
              FOOD
            </text>
            <text x="77" y="119" fontSize="9.5" fontWeight="700" fill="#FFE082" textAnchor="middle">
              RECIPE
            </text>
            {/* Steam over delivery box */}
            <path d="M62 66 Q58 56 64 48" stroke="#FFF" strokeWidth="2.5" fill="none" strokeLinecap="round" className="steam s1" />
            <path d="M77 65 Q73 53 79 44" stroke="#FFF" strokeWidth="2.5" fill="none" strokeLinecap="round" className="steam s2" />
            <path d="M92 66 Q88 56 94 48" stroke="#FFF" strokeWidth="2.5" fill="none" strokeLinecap="round" className="steam s3" />

            {/* Scooter Chassis & Mudguards */}
            <path
              d="M65 152 Q95 124 132 146 L205 146 L236 102 L264 156 L220 166 L98 166 Z"
              fill="url(#bodyGrad)"
              stroke="#3D1E0D"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Front Fork & Handlebar */}
            <path d="M236 90 L268 168" stroke="#3D1E0D" strokeWidth="6" strokeLinecap="round" />
            <path d="M225 84 L248 84" stroke="#3D1E0D" strokeWidth="6" strokeLinecap="round" />
            {/* Headlight */}
            <circle cx="256" cy="102" r="9" fill="#FFF9C4" stroke="#3D1E0D" strokeWidth="2.5" />
            {/* Seat */}
            <path d="M114 114 Q150 110 176 122 L116 126 Z" fill="#3D1E0D" />

            {/* Fluttering Scarf / Cape */}
            <path
              d="M148 76 Q116 70 94 84 Q118 89 144 88 Z"
              fill="#FF3D00"
              className="scarf-wave"
            />

            {/* Rider Legs & Shoes */}
            <path d="M158 118 L188 136 L184 156" stroke="#1E3A8A" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <ellipse cx="189" cy="158" rx="12" ry="6" fill="#FFFFFF" stroke="#3D1E0D" strokeWidth="2" />

            {/* Rider Torso (Rapido-style Yellow/Orange Jacket) */}
            <path
              d="M145 72 Q170 68 186 112 L144 118 Z"
              fill="#FFD426"
              stroke="#3D1E0D"
              strokeWidth="3"
            />
            {/* Rider Arm holding handlebar */}
            <path d="M172 82 L205 94 L230 85" stroke="#FF7A00" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="231" cy="85" r="6" fill="#FDBA74" stroke="#3D1E0D" strokeWidth="2" />

            {/* Rider Head & Helmet */}
            <circle cx="172" cy="54" r="18" fill="#FDBA74" stroke="#3D1E0D" strokeWidth="2.5" />
            {/* Helmet */}
            <path
              d="M152 54 C152 34, 192 32, 192 52 L176 54 Z"
              fill="#FF7A00"
              stroke="#3D1E0D"
              strokeWidth="2.8"
            />
            {/* Helmet Visor */}
            <path d="M175 45 L192 48 L190 56 L174 53 Z" fill="#1E293B" />
            {/* Happy Smile */}
            <path d="M176 62 Q181 66 185 62" stroke="#3D1E0D" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </div>

        {/* Moving Asphalt Road */}
        <div className="rapido-road">
          <div className="road-dashes" />
        </div>
      </div>

      {/* Bottom Progress */}
      <div className="rapido-footer">
        <div className="rapido-progress-bar">
          <div className="rapido-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span>{progress}% Ready</span>
      </div>
    </div>
  );
}
