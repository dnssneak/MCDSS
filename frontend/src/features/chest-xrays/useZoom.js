// Zoom for the XR-12 viewer. "Fit" shows the whole image in the box; zooming steps from the
// current size. The percentage is of the image's real size, as the board shows ("Fit · 38%").
import { useCallback, useEffect, useState } from "react";

const STEP = 1.25;
const MIN = 0.05;
const MAX = 4;

export default function useZoom(box, image) {
  const [natural, setNatural] = useState(null);
  const [fitScale, setFitScale] = useState(1);
  const [scale, setScale] = useState(null); // null means "Fit"

  const measure = useCallback(() => {
    if (!box.current || !natural) return;
    const { clientWidth, clientHeight } = box.current;
    setFitScale(Math.min(clientWidth / natural.width, clientHeight / natural.height, MAX));
  }, [box, natural]);

  useEffect(() => {
    measure();
    if (!box.current) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [box, measure, image]);

  const current = scale ?? fitScale;
  const zoomTo = (next) => setScale(Math.min(MAX, Math.max(MIN, next)));
  return {
    fit: scale === null,
    percent: Math.round(current * 100),
    size: natural && { width: natural.width * current, height: natural.height * current },
    onLoad: (event) => {
      const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
      setNatural({ width, height });
    },
    zoomIn: () => zoomTo(current * STEP),
    zoomOut: () => zoomTo(current / STEP),
    fitToBox: () => setScale(null),
  };
}
