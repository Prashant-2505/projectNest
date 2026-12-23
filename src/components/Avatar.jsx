import React, { useState } from "react";
import { getAvatarTone, getInitials, isDefaultAvatar } from "@/utils/helpers";

const SIZE_MAP = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-2xl",
};

export default function Avatar({ name, email, src, size = "md", className = "" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;
  const shouldShowImage = src && !isDefaultAvatar(src) && !imgFailed;

  if (shouldShowImage) {
    return (
      <img
        src={src}
        alt={name || email || "User avatar"}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 border border-surface-border bg-surface-subtle ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name || email || "User"}
      className={`${sizeClass} ${getAvatarTone(name || email)} rounded-full shrink-0 flex items-center justify-center font-semibold select-none ${className}`}
    >
      {getInitials(name, email)}
    </div>
  );
}
