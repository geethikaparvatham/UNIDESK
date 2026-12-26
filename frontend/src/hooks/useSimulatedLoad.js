import { useEffect, useState } from 'react';

// Brief subtle skeleton on first mount of dashboard views for polished SaaS feel
export function useSimulatedLoad(duration = 280) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);
  return loading;
}
