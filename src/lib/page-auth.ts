import { redirect } from "next/navigation";
import { getAuthState, getSession } from "./auth";
import { isProduction } from "./env";

export type ConsoleMode = "issuer" | "demo";

/**
 * Guards issuer pages. In production, missing credentials block access instead
 * of silently exposing the console.
 */
export async function requireIssuerPage(): Promise<ConsoleMode> {
  const state = getAuthState();

  if (state === "disabled") {
    if (isProduction()) redirect("/login?error=not-configured");
    return "demo";
  }

  if (state === "misconfigured") {
    redirect("/login?error=misconfigured");
  }

  if (!(await getSession())) {
    redirect("/login");
  }

  return "issuer";
}
