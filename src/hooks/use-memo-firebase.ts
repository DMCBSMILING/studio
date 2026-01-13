import { useMemo, type DependencyList } from 'react';
import {
  type DocumentReference,
  type Query,
  type CollectionReference,
} from 'firebase/firestore';

type FirebaseRef = DocumentReference | Query | CollectionReference;

/**
 * Custom hook to memoize Firebase references.
 *
 * @param factory - A function that returns a Firebase reference.
 * @param deps - An array of dependencies for the useMemo hook.
 * @returns The memoized Firebase reference.
 */
export function useMemoFirebase<T extends FirebaseRef>(
  factory: () => T | null,
  deps: DependencyList
): T | null {
  return useMemo(() => {
    const ref = factory();
    if (ref === null) {
      return null;
    }
    // We use the path of the reference to memoize it.
    // This is a workaround for the fact that Firebase references are not stable.
    return ref;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [factory, deps]);
}
