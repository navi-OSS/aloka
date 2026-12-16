export function SuttaIllustration({
  suttaId,
  nikaya,
}: {
  suttaId: string;
  nikaya: string;
}) {
  const id = suttaId.toLowerCase();

  // Dhammacakka (Wheel of Dhamma) for SN 56.11 or SN
  if (id === "sn56.11" || nikaya === "sn") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-24 w-24 text-primary/25 sm:h-28 sm:w-28"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="34" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="10" stroke="currentColor" strokeWidth="2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="60"
            y1="16"
            x2="60"
            y2="50"
            stroke="currentColor"
            strokeWidth="1.5"
            transform={`rotate(${deg} 60 60)`}
          />
        ))}
      </svg>
    );
  }

  // Bodhi Leaf for MN / Mindfulness suttas
  if (id === "mn10" || id === "dn22" || id === "mn118" || nikaya === "mn") {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-24 w-24 text-primary/25 sm:h-28 sm:w-28"
        aria-hidden="true"
      >
        <path
          d="M60 14C60 14 26 42 26 70C26 88 41 100 60 100C79 100 94 88 94 70C94 42 60 14 60 14Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M60 100V112" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M60 28V96" stroke="currentColor" strokeWidth="1.4" />
        <path d="M60 50L40 64M60 64L38 78M60 50L80 64M60 64L82 78" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  // Lotus for KN / Dhp / KP / AN
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className="h-24 w-24 text-primary/25 sm:h-28 sm:w-28"
      aria-hidden="true"
    >
      <path
        d="M60 22C68 40 70 62 60 84C50 62 52 40 60 22Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M60 84C42 74 32 54 36 34C48 44 56 62 60 84Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M60 84C78 74 88 54 84 34C72 44 64 62 60 84Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M60 84C34 84 18 72 16 52C30 56 46 68 60 84Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M60 84C86 84 102 72 104 52C90 56 74 68 60 84Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M28 94H92" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
