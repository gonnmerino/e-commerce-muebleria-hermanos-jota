import { useState } from 'react';

export default function ProductImage({ src, alt = '', ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span
        className="image-placeholder"
        role="img"
        aria-label={alt || 'Sin imagen'}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m21 16-5-5-8 8" />
        </svg>
      </span>
    );
  }

  return <img src={src} alt={alt} onError={() => setFailedSrc(src)} {...props} />;
}
