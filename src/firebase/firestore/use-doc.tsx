'use client';

import { useEffect, useState } from 'react';
import type { DocumentReference, DocumentData, DocumentSnapshot } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

export function useDoc<T = DocumentData>(ref: DocumentReference<T> | null) {
  const [snapshot, setSnapshot] = useState<DocumentSnapshot<T> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ref) {
      setSnapshot(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      setSnapshot(snapshot);
      setLoading(false);
    },
    async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: ref.path,
        operation: 'get',
      } satisfies SecurityRuleContext);
      errorEmitter.emit('permission-error', permissionError);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [ref]);

  const data = snapshot?.exists() ? { id: snapshot.id, ...snapshot.data() } : undefined;

  return { data, loading, snapshot };
}
