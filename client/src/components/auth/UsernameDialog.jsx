import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import Dialog from "../ui/Dialog";

const USERNAME_RE = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
const RULES =
  "3 to 20 characters: letters, numbers and underscores, starting with a letter.";

export default function UsernameDialog({
  required = false,
  initialValue = "",
  onSave,
  onClose,
}) {
  const { logout } = useAuth0();
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = value.trim();

    if (!USERNAME_RE.test(name)) {
      setError(`Use ${RULES}`);
      return;
    }
    if (name === initialValue) {
      onClose?.();
      return;
    }

    setSaving(true);
    try {
      await onSave(name);
      onClose?.();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Dialog
      title={required ? "Choose a username" : "Change username"}
      onClose={onClose ?? (() => {})}
      dismissible={!required}
    >
      {required && (
        <p className="mt-2 text-sm text-muted">
          This is how we will greet you. You can change it later in your
          profile.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          onFocus={(e) => e.target.select()}
          maxLength={20}
          autoComplete="username"
          aria-label="Username"
          className="w-full rounded-xl border border-line bg-page px-3 py-2 text-sm text-fg focus:border-fg/40 focus:outline-none"
        />
        <p className="mt-2 text-xs text-muted">{RULES}</p>
        {error && (
          <p
            role="alert"
            className="mt-2 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          {required ? (
            <button
              type="button"
              onClick={() =>
                logout({ logoutParams: { returnTo: window.location.origin } })
              }
              className="mr-auto text-xs text-muted hover:text-fg hover:underline"
            >
              Log out
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition hover:brightness-95 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
