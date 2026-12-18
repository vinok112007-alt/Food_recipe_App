export default function BrandLogo({ dark = false, centered = false }) {
  return (
    <div className={`brand-logo ${dark ? "brand-logo-dark" : ""} ${centered ? "brand-logo-centered" : ""}`}>
      {centered ? (
        <div className="brand-centered-stack">
          <svg viewBox="0 0 80 46" className="brand-hat-top" aria-hidden="true">
            <path
              d="M22 33c-6.5 0-11-4.3-11-9.8 0-4.9 3.7-8.9 8.6-9.6C21.8 8.3 29.8 4 40 4s18.2 4.3 20.4 9.6c4.9.7 8.6 4.7 8.6 9.6 0 5.5-4.5 9.8-11 9.8H22z"
              fill="none"
              stroke={dark ? "#FFF6EC" : "#4E2712"}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path d="M22 34h36v6H22z" fill="none" stroke={dark ? "#FFF6EC" : "#4E2712"} strokeWidth="2.8" rx="2" />
            <line x1="33" y1="24" x2="33" y2="30" stroke={dark ? "#FFF6EC" : "#4E2712"} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="40" y1="22" x2="40" y2="30" stroke={dark ? "#FFF6EC" : "#4E2712"} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="47" y1="24" x2="47" y2="30" stroke={dark ? "#FFF6EC" : "#4E2712"} strokeWidth="2.4" strokeLinecap="round" />
          </svg>

          <div className="brand-title big-auth">
            <span className="brand-food">Food</span>{" "}
            <span className="brand-recipe">Recipe</span>
          </div>

          <svg viewBox="0 0 180 18" className="brand-utensil-bar" aria-hidden="true">
            <path d="M12 10 Q90 6 155 9" stroke="#7C3B10" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M155 6 L168 6 M155 9 L169 9 M155 12 L168 12" stroke="#FF7A00" strokeWidth="2.3" strokeLinecap="round" />
          </svg>

          <div className="brand-tagline big-tag">
            Cook • Discover • Enjoy <span className="brand-heart-outline">♡</span>
          </div>
        </div>
      ) : (
        <>
          <div className="brand-emblem">
            <svg viewBox="0 0 64 64" className="brand-svg" aria-hidden="true">
              <path
                d="M20 26c-4.5 0-8-3.4-8-7.6 0-3.7 2.8-6.8 6.4-7.4C20 7.2 25.5 4 32 4s12 3.2 13.6 7c3.6.6 6.4 3.7 6.4 7.4 0 4.2-3.5 7.6-8 7.6H20z"
                fill={dark ? "#FFF7EF" : "#FFFFFF"}
                stroke="#FF7A00"
                strokeWidth="3"
              />
              <rect x="20" y="24" width="24" height="6" rx="2" fill="#FF7A00" />
              <path d="M18 35 L46 55" stroke={dark ? "#FFB26B" : "#7C3B10"} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M46 35 L18 55" stroke="#FF7A00" strokeWidth="3.5" strokeLinecap="round" />
              <ellipse cx="47" cy="56" rx="4" ry="2.8" transform="rotate(35 47 56)" fill={dark ? "#FFB26B" : "#7C3B10"} />
              <path d="M15 53 L19 57 M17 51 L21 55" stroke="#FF7A00" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="brand-text-wrap">
            <div className="brand-title">
              <span className="brand-food">Food</span>{" "}
              <span className="brand-recipe">Recipe</span>
            </div>
            <div className="brand-tagline">
              Cook • Discover • Enjoy <span className="brand-heart">❤</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
