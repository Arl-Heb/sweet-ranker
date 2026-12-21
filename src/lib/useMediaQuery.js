import { useEffect, useState } from 'react';

// True while the media query matches, and updates when the window is resized
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false);
  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return;
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}

// Wide enough for the side-by-side desktop layouts
export const DESKTOP = '(min-width: 960px) and (min-height: 620px)';

// Portrait phones, where the two cards stack on top of each other
export const PHONE = '(max-width: 640px) and (min-height: 560px)';
