import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { api } from "../utils/api";
import { ProfileContext } from "./profileContext";

// Loads the user's own profile (username, email) once they are logged in
export function ProfileProvider({ children }) {
  const { isAuthenticated } = useAuth0();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    api
      .getMe()
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const saveUsername = useCallback(async (username) => {
    const data = await api.setUsername(username);
    setProfile(data);
  }, []);

  const value = useMemo(
    () => ({ profile: isAuthenticated ? profile : null, saveUsername }),
    [isAuthenticated, profile, saveUsername],
  );

  return (
    <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
  );
}
