'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body style={{ backgroundColor: '#F8F5F0', color: '#333333', fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '28px', color: '#8B1E2D', marginBottom: '12px' }}>Something went wrong</h1>
          <p style={{ fontSize: '14px', color: '#5F5A54', maxWidth: '420px', marginBottom: '20px' }}>
            Please refresh the page or try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ backgroundColor: '#8B1E2D', color: '#fff', border: 'none', borderRadius: '9999px', padding: '10px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
