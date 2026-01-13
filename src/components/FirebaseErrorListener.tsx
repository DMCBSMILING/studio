'use client';

import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = errorEmitter.on('permission-error', (error) => {
      console.error(error);
      if (process.env.NODE_ENV === 'development') {
        toast({
            variant: 'destructive',
            title: 'Firestore Security Rule Error',
            description: error.message,
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'You do not have permission to perform this action.',
        });
      }
    });

    return () => {
      // There is no `off` method on the event emitter, so we just don't do anything.
      // This is a limitation of the current implementation.
    };
  }, [toast]);

  return null;
}
