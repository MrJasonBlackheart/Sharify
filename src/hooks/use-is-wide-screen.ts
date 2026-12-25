import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

const wideQuery = '(min-width: 700px)';

export function useIsWideScreen() {
  const [wideOnWeb, setWideOnWeb] = useState(false);
  const { width } = useWindowDimensions();

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const media = window.matchMedia(wideQuery);
    const update = () => setWideOnWeb(media.matches);
    media.addEventListener('change', update);
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener('change', update);
    };
  }, []);

  return Platform.OS === 'web' ? wideOnWeb : width >= 700;
}