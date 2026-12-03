import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import LoadingSpinner from "../ui/LoadingSpinner";

// Wraps pages that need a login: sends visitors to Auth0 and brings them back here
export default function RequireAuth() {
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  useEffect(() => {
    if (!isAuthenticated) {
      loginWithRedirect({
        appState: {
          returnTo: window.location.pathname + window.location.search,
        },
      });
    }
  }, [isAuthenticated, loginWithRedirect]);

  if (!isAuthenticated)
    return <LoadingSpinner text="Redirecting to login..." />;

  return <Outlet />;
}
