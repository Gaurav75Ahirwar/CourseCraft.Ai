import { useAuth0 } from "@auth0/auth0-react";
import { useProfile } from "./useProfile";

export function useDisplayName() {
    const { user } = useAuth0();
    const { profile } = useProfile();

    if (profile?.username) return profile.username;

    const raw = user?.given_name || user?.name || "";
    return raw && !raw.includes("@") ? raw.split(" ")[0] : "";
}