import { useProfile } from "../../hooks/useProfile";
import UsernameDialog from "./UsernameDialog";

// Shows the "Choose a username" dialog until a logged-in user has one
export default function UsernameGate({ children }) {
  const { profile, saveUsername } = useProfile();
  const needsUsername = profile !== null && !profile.username;

  return (
    <>
      {children}
      {needsUsername && <UsernameDialog required onSave={saveUsername} />}
    </>
  );
}
