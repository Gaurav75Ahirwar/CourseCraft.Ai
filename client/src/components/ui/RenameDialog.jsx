import { useState } from "react";
import Dialog from "./Dialog";

export default function RenameDialog({ title, initialValue, onSave, onClose }) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = value.trim();

    if (!name) {
      setError("Name cannot be empty.");
      return;
    }
    if (name === initialValue) {
      onClose();
      return;
    }

    setSaving(true);
    try {
      await onSave(name);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="mt-4">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          onFocus={(e) => e.target.select()}
          maxLength={200}
          aria-label={title}
          className="w-full rounded-xl border border-line bg-page px-3 py-2 text-sm text-fg focus:border-fg/40 focus:outline-none"
        />
        {error && (
          <p
            role="alert"
            className="mt-2 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line px-4 py-2 text-sm font-medium transition hover:border-fg/40"
          >
            Cancel
          </button>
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
