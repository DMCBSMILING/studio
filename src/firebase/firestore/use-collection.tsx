'use client';

import { useEffect, useState } from 'react';
import type { DatabaseReference } from 'firebase/database';
import { onValue } from 'firebase/database';

// This hook is now adapted for Realtime Database
export function useCollection<T>(query: DatabaseReference | null) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onValue(
      query,
      (snapshot) => {
        if (snapshot.exists()) {
          const snapshotVal = snapshot.val();
          const dataArray = Object.keys(snapshotVal).map(key => ({
            id: key,
            ...snapshotVal[key]
          }));
          setData(dataArray as T[]);
        } else {
          setData([]);
        }
        setLoading(false);
      },
      (error) => {
        // Basic error handling for RTDB.
        // A more robust implementation could use a centralized error emitter like the Firestore version.
        console.error("RTDB onValue error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [query]);

  return { data, loading };
}
