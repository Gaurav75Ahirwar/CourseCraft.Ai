import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import LoadingSpinner from "../components/ui/LoadingSpinner";

export default function AuthRedirect({ signup = false }) {
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  useEffect(() => {
    if (!isAuthenticated) {
      loginWithRedirect({
        appState: { returnTo: "/" },
        authorizationParams: signup ? { screen_hint: "signup" } : undefined,
      });
    }
  }, [isAuthenticated, loginWithRedirect, signup]);

  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-6 text-fg">
      <LoadingSpinner text="Redirecting..." />
    </div>
  );
}
