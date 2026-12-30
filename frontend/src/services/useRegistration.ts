import { useEffect, useState } from 'react';
import { request } from './api';
export function useRegistration(feature: 'enabled' | 'deletion' = 'enabled') {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let active = true;
    request<{ enabled: boolean; deletion: boolean }>('/registration-status')
      .then((data) => {
        if (active) setEnabled(data[feature] === true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [feature]);
  return enabled;
}
