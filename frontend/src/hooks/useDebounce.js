// Returns the value once it has stopped changing, so a search does not run on every key press.
import { useEffect, useState } from "react";

export default function useDebounce(value, delay = 300) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}
