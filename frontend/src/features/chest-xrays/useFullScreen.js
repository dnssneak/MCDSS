// Full screen for the XR-12 viewer. Browsers with the Fullscreen API use it; Safari on iPhone
// allows it only for video, so there the viewer fills the window instead, until Exit full
// screen or Escape.
import { useEffect, useState } from "react";

export default function useFullScreen(element) {
  const [native, setNative] = useState(false);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const update = () => setNative(document.fullscreenElement === element.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, [element]);

  useEffect(() => {
    if (!filled) return undefined;
    const close = (event) => event.key === "Escape" && setFilled(false);
    document.addEventListener("keydown", close);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", close);
      document.body.classList.remove("no-scroll");
    };
  }, [filled]);

  function toggle() {
    if (native) document.exitFullscreen();
    else if (filled) setFilled(false);
    else if (document.fullscreenEnabled && element.current.requestFullscreen) {
      element.current.requestFullscreen().catch(() => setFilled(true));
    } else setFilled(true);
  }

  return { on: native || filled, filled, toggle };
}
