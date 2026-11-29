import { createContext } from "react";

export const CourseSyncContext = createContext({ version: 0, bump: () => { } });