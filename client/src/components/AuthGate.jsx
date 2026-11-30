import { useLayoutEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { setTokenGetter } from "../utils/api";
import LoadingSpinner from "./LoadingSpinner";
import Welcome from "../pages/Welcome";

function Centered({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-6 text-fg">
      {children}
    </div>
  );
}

export default function AuthGate({ children }) {
  const {
    isLoading,
    isAuthenticated,
    error,
    getAccessTokenSilently,
    loginWithRedirect,
  } = useAuth0();

  // Layout effects run before any child effect, so API calls always find the token getter
  useLayoutEffect(() => {
    setTokenGetter(getAccessTokenSilently);
  }, [getAccessTokenSilently]);

  if (isLoading) {
    return (
      <Centered>
        <LoadingSpinner text="Loading..." />
      </Centered>
    );
  }

  if (error) {
    return (
      <Centered>
        <div className="max-w-sm text-center">
          <p className="font-semibold">Login failed</p>
          <p className="mt-2 text-sm text-muted">{error.message}</p>
          <button
            type="button"
            onClick={() => loginWithRedirect()}
            className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-95"
          >
            Try again
          </button>
        </div>
      </Centered>
    );
  }

  if (!isAuthenticated) return <Welcome />;

  return children;
}
