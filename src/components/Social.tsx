"use client";

export const FACEBOOK_URL = "https://www.facebook.com/share/1Fk25qmke9/";
export const INSTAGRAM_URL = "https://www.instagram.com/libaro_tapiceria?jplx=cGhyZGd3cWY1MDNn";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M14 8.2h2.6V4.6H14c-2.5 0-4.6 2.1-4.6 4.6v2.1H7v3.6h2.4V21h3.6v-6.1h2.7l.6-3.6h-3.3V9.4c0-.7.5-1.2 1-1.2z"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <span className={className}>
      <a
        href={FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook de LÍBARO"
        title="Facebook"
      >
        <FacebookIcon />
      </a>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram de LÍBARO"
        title="Instagram"
      >
        <InstagramIcon />
      </a>
    </span>
  );
}
