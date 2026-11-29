import { useContext } from "react";
import { CourseSyncContext } from "../context/courseSyncContext";

export function useCourseSync() {
    return useContext(CourseSyncContext);
}