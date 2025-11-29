import { RedirectToSignIn, useUser } from "@clerk/clerk-react";

export default function ProtectedRoute({ children }) {
  const { isLoaded, isSignedIn } = useUser();

  // Wait until Clerk loads user state
  if (!isLoaded) return null;

  // If user not signed in → redirect to login
  if (!isSignedIn) return <RedirectToSignIn path="/login" />;

  // If signed in → allow access
  return children;
}
