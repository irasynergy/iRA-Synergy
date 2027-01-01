"use client";

type LogoSize = "launcher" | "header" | "sm";

const SIZE_CLASSES: Record<LogoSize, { wrap: string; img: number; sparkle: string }> = {
  launcher: {
    wrap: "w-9 h-9 md:w-10 md:h-10",
    img: 40,
    sparkle: "w-3.5 h-3.5 -top-0.5 -left-0.5",
  },
  header: {
    wrap: "w-9 h-9",
    img: 36,
    sparkle: "w-3 h-3 -top-0.5 -right-0.5",
  },
  sm: {
    wrap: "w-5 h-5",
    img: 20,
    sparkle: "w-2.5 h-2.5 -top-0.5 -right-0.5",
  },
};

export function IraAssistantLogo({
  size = "header",
  showSparkle = true,
  className = "",
}: {
  size?: LogoSize;
  showSparkle?: boolean;
  className?: string;
}) {
  const cfg = SIZE_CLASSES[size];

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full bg-white ring-1 ring-emerald-500/25 shrink-0 select-none ${cfg.wrap} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ira-assistant-logo.png"
        alt="iRA Assistant"
        width={cfg.img}
        height={cfg.img}
        decoding="async"
        className="w-full h-full rounded-full object-contain p-0.5"
      />
      {showSparkle && (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`absolute pointer-events-none drop-shadow-xs ${cfg.sparkle}`}
        >
          <defs>
            <linearGradient id={`ira-sparkle-${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#ira-sparkle-${size})`}
            d="M12 1.5l2.35 7.15L21.5 11l-7.15 2.35L12 20.5l-2.35-7.15L2.5 11l7.15-2.35L12 1.5z"
          />
        </svg>
      )}
    </span>
  );
}
