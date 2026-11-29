import { useCallback, useMemo, useState } from "react";
import { CourseSyncContext } from "./courseSyncContext";

// Lets the lesson page tell the sidebar "course data changed, reload it"
export function CourseSyncProvider({ children }) {
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const value = useMemo(() => ({ version, bump }), [version, bump]);

  return (
    <CourseSyncContext.Provider value={value}>
      {children}
    </CourseSyncContext.Provider>
  );
}
