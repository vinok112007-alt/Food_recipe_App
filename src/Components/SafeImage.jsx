import { useState } from "react";

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFE5CC"/>
          <stop offset="100%" stop-color="#FFC28A"/>
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill="url(#g)"/>
      <circle cx="200" cy="140" r="70" fill="#FFF7EF" stroke="#FF7A00" stroke-width="5"/>
      <text x="200" y="155" font-size="52" text-anchor="middle">🍲</text>
    </svg>`
  );

export default function SafeImage({ src, alt, className = "", style = {} }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  return (
    <img
      src={imgSrc}
      alt={alt || "Recipe dish"}
      className={className}
      style={style}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) {
          setImgSrc(FALLBACK_SVG);
        }
      }}
    />
  );
}
