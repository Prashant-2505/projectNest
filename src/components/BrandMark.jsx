import React from "react";

export default function BrandMark({ size = 32, dark = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        style={{ width: size, height: size }}
        className={`rounded-xl flex items-center justify-center shrink-0 ${
          dark ? "bg-white text-ink-primary" : "bg-ink-primary text-white"
        }`}
      >
        <svg
          width={Math.round(size * 0.56)}
          height={Math.round(size * 0.56)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3L3 8l9 5 9-5-9-5Z" />
          <path d="M3 13l9 5 9-5" />
          <path d="M3 18l9 5 9-5" />
        </svg>
      </div>
      <span
        className={`font-display font-bold tracking-tight text-lg ${
          dark ? "text-white" : "text-ink-primary"
        }`}
      >
        ProjectNest
      </span>
    </div>
  );
}
