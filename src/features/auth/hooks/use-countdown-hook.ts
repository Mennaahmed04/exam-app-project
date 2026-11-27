
import { useEffect, useState } from 'react';

// Tracks a countdown and exposes a restart action.
export function useCountdown(initial = 60) {
  const [secondsLeft, setSecondsLeft] = useState(initial);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);   // cleanup: no timer left behind
  }, [secondsLeft]);

  // Resets the timer to its starting duration.
  const restart = () => setSecondsLeft(initial);
  return { secondsLeft, restart };
}