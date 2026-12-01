import { useContext } from "react";
import { ProfileContext } from "../context/profileContext";

export function useProfile() {
    return useContext(ProfileContext);
}