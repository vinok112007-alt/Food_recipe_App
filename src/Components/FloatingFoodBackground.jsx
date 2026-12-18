const FLOATING_DISHES = [
  { src: "/food/masaladosa.png", label: "Masala Dosa", left: "4%", size: 74, delay: "0s", duration: "19s", rot: "-8deg" },
  { src: "/food/pulao.png", label: "Veg Pulao", left: "14%", size: 64, delay: "4s", duration: "22s", rot: "10deg" },
  { src: "/food/butterchicken.png", label: "Butter Chicken", left: "24%", size: 80, delay: "2s", duration: "24s", rot: "-6deg" },
  { src: "/food/samosa.png", label: "Samosa", left: "36%", size: 60, delay: "7s", duration: "20s", rot: "12deg" },
  { src: "/food/gulab-jamun.png", label: "Gulab Jamun", left: "48%", size: 68, delay: "1s", duration: "23s", rot: "-10deg" },
  { src: "/food/paneer.png", label: "Paneer Masala", left: "60%", size: 76, delay: "5s", duration: "21s", rot: "7deg" },
  { src: "/food/PaniPuri.jpg", label: "Pani Puri", left: "71%", size: 62, delay: "9s", duration: "18s", rot: "-12deg" },
  { src: "/food/jalebi.png", label: "Jalebi", left: "82%", size: 70, delay: "3s", duration: "25s", rot: "9deg" },
  { src: "/food/vadapav.png", label: "Vada Pav", left: "91%", size: 66, delay: "6s", duration: "20s", rot: "-7deg" },
  { src: "/food/idly.png", label: "Soft Idli", left: "9%", size: 58, delay: "11s", duration: "22s", rot: "6deg" },
  { src: "/food/kaju-katli.png", label: "Kaju Katli", left: "42%", size: 62, delay: "12s", duration: "24s", rot: "-5deg" },
  { src: "/food/fries.png", label: "Crispy Fries", left: "76%", size: 64, delay: "10s", duration: "21s", rot: "11deg" },
  { src: "/food/Lassi.png", label: "Mango Lassi", left: "87%", size: 58, delay: "14s", duration: "19s", rot: "-9deg" },
  { src: "/food/eggpuffs.png", label: "Egg Puffs", left: "30%", size: 62, delay: "13s", duration: "23s", rot: "8deg" },
];

export default function FloatingFoodBackground() {
  return (
    <div className="floating-food-bg" aria-hidden="true">
      {FLOATING_DISHES.map((dish, idx) => (
        <div
          key={idx}
          className="floating-dish-orb"
          style={{
            left: dish.left,
            width: `${dish.size}px`,
            height: `${dish.size}px`,
            animationDelay: dish.delay,
            animationDuration: dish.duration,
            "--start-rot": dish.rot,
          }}
        >
          <img src={dish.src} alt="" loading="lazy" />
        </div>
      ))}
    </div>
  );
}
