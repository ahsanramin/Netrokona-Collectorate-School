import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

/**
 * Better Auth Client Configuration
 * 
 * Using Vercel Rewrites: The browser thinks it is talking to the frontend,
 * but vercel.json proxies the /api requests to the backend. This eliminates 
 * all cross-domain cookie issues.
 */
const getAuthBaseURL = () => {
  // In production, always call auth through the frontend origin. Vercel
  // rewrites /api/* to the backend, so the session cookie is first-party
  // and survives the redirect to the dashboard. Calling the backend
  // domain directly makes the cookie cross-site and the session is lost.
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return window.location.origin;
  }

  const configuredUrl =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL || process.env.NEXT_PUBLIC_API_URL;
  if (configuredUrl) return configuredUrl.replace(/\/+$/, "");

  return process.env.NODE_ENV === "production"
    ? "https://netrokona-collectorate-school.vercel.app"
    : "http://localhost:5000";
};

export const authClient = createAuthClient({
  // Remove any trailing slashes to prevent double-slash errors
  baseURL: getAuthBaseURL().replace(/\/+$/, ""),
  
  plugins: [inferAdditionalFields()],
  
  fetchOptions: {
    // CRITICAL: This must be "include" to send cookies
    credentials: "include", 
  },
});

// Export the methods for easy use in your components
export const { 
  useSession, 
  signIn, 
  signUp, 
  signOut,
  getSession, 
} = authClient;

// Types for your custom user fields
export type SessionUser = {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role?: "admin" | "member";
  phone?: string;
  address?: string;
  emailVerified?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
};

export type Session = typeof authClient.$Infer.Session;