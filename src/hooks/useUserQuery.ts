import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';

import { onUserStateChange } from '@/database/queries';

/** Runs a learner-state query and re-runs it whenever learner state changes. */
export function useUserQuery<T>(query: (db: SQLiteDatabase) => Promise<T>, initial: T, deps: unknown[] = []): T {
  const db = useSQLiteContext();
  const [value, setValue] = useState<T>(initial);
  const queryRef = useRef(query);
  // Keep the latest query without re-subscribing; declared first so it runs before the effect below.
  useEffect(() => {
    queryRef.current = query;
  });

  useEffect(() => {
    let alive = true;
    const run = () => {
      queryRef.current(db).then((v) => alive && setValue(v), () => {});
    };
    run();
    const off = onUserStateChange(run);
    return () => {
      alive = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, ...deps]);

  return value;
}
