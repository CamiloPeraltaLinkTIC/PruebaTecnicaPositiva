// components/MSWProvider.tsx
"use client";

import { useEffect, useState } from 'react';

export function MSWProvider({ children }: { children: React.ReactNode }) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    const initMSW = async () => {
      if (process.env.NODE_ENV === 'development') {
        const { worker } = await import('../../lib/msw-browser');
        await worker.start({
          onUnhandledRequest: 'bypass',
        });
      }
      setMswReady(true);
    };

    initMSW();
  }, []);

  // En producción, siempre renderizar los children
  if (process.env.NODE_ENV === 'production') {
    return <>{children}</>;
  }

  // En desarrollo, esperar a que MSW esté listo
  if (!mswReady) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Inicializando Mock API...
      </div>
    );
  }

  return <>{children}</>;
}
