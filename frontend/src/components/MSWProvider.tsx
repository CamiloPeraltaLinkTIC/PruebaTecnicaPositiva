// components/MSWProvider.tsx
"use client";

export function MSWProvider({ children }: { children: React.ReactNode }) {
  // Renderizar directamente sin delay
  return <>{children}</>;
}
