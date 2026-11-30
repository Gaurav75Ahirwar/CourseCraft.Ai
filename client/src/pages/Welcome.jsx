import { useAuth0 } from "@auth0/auth0-react";

const FEATURES = [
  "Tell us a topic and your level, and get a full course",
  "Lessons with examples, videos and quizzes",
  "Pick up exactly where you left off",
];

export default function Welcome() {
  const { loginWithRedirect } = useAuth0();
  const appState = {
    returnTo: window.location.pathname + window.location.search,
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-6 font-sans text-fg">
      <div className="w-full max-w-md">
        <p className="text-xl font-extrabold">CourseCraft</p>
        <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
          Learn anything with just a text
        </h1>
        <p className="mt-3 text-muted">
          Describe a topic and get a structured course built around you.
        </p>

        <ul className="mt-6 space-y-2 text-sm text-muted">
          {FEATURES.map((f) => (
            <li key={f} className="flex gap-2">
              <span className="text-fg">✓</span>
              {f}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => loginWithRedirect({ appState })}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:brightness-95 active:scale-[0.98]"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() =>
              loginWithRedirect({
                appState,
                authorizationParams: { screen_hint: "signup" },
              })
            }
            className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold transition hover:border-fg/40"
          >
            Create account
          </button>
        </div>
      </div>
    </div>
  );
}
