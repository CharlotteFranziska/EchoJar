import { useCallback, useEffect, useState } from 'react';
import { loadProfile, saveProfile } from '../lib/storage';
import type { Profile } from '../types';

/** Das Profil (bisher nur der Name). `null` heißt: Begrüßung noch nicht durchlaufen. */
export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadProfile().then((stored) => {
      setProfile(stored);
      setLoaded(true);
    });
  }, []);

  const setName = useCallback(
    (name: string) => {
      const next: Profile = { name, createdAt: profile?.createdAt ?? Date.now() };
      setProfile(next);
      saveProfile(next).catch(() => {});
    },
    [profile]
  );

  return { profile, loaded, setName };
}
