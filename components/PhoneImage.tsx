/*
Name: Adrian Lexter Paule
Date: December 5, 2026
File: components/PhoneImage.tsx

This component renders a phone's product image using Next.js Image with
graceful error handling. When a phone has no valid image URL or the remote
image fails to load, it displays a clean placeholder phone icon instead.
*/

"use client";

import Image from "next/image";
import { useState } from "react";

interface PhoneImageProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

export default function PhoneImage({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  className = "object-contain p-4",
  priority = false,
}: PhoneImageProps) {
  const [failed, setFailed] = useState(false);
  const trimmedSrc = src.trim();
  const hasValidUrl =
    !failed &&
    (trimmedSrc.startsWith("https://") ||
      trimmedSrc.startsWith("http://") ||
      trimmedSrc.startsWith("/"));

  if (!hasValidUrl) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#9C8675]"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-12 w-12"
          aria-hidden="true"
        >
          <rect x="6" y="2" width="12" height="20" rx="2.5" />
          <line x1="10" y1="18.5" x2="14" y2="18.5" strokeLinecap="round" />
        </svg>
        <span className="text-xs font-medium">No image available</span>
      </div>
    );
  }

  return (
    <Image
      src={trimmedSrc}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
