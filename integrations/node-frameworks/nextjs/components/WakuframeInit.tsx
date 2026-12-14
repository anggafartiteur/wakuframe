'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function WakuframeInit() {
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    let wkInstance: { init: () => void; destroy: () => void } | null = null;

    import('wakuframe').then((mod) => {
      if (!active) {
        return;
      }
      wkInstance = mod.default;
      wkInstance.init();
    });

    return () => {
      active = false;
      wkInstance?.destroy();
    };
  }, [pathname]);

  return null;
}
