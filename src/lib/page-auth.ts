import { redirect } from "next/navigation";
import { getAuthState, getSessionRole } from "./auth";
import { isProduction } from "./env";

export type ConsoleMode = "issuer" | "reviewer" | "local-demo";

/**
 * Guards the issuer console. In production, missing credentials block access
 * instead of silently exposing the dashboard. Reviewers get read-only access.
 */
export async function requireConsolePage(): Promise<ConsoleMode> {
  const state = getAuthState();

  if (state === "disabled") {
    if (isProduction()) redirect("/login?error=not-configured");
    return "local-demo";
  }

  if (state === "misconfigured") {
    redirect("/login?error=misconfigured");
  }

  const role = await getSessionRole();
  if (!role) redirect("/login");
  return role;
}

/** Guards write-enabled issuer pages. Reviewers are sent back to the panel. */
export async function requireIssuerPage(): Promise<"issuer" | "local-demo"> {
  const state = getAuthState();

  if (state === "disabled") {
    if (isProduction()) redirect("/login?error=not-configured");
    return "local-demo";
  }

  if (state === "misconfigured") {
    redirect("/login?error=misconfigured");
  }

  const role = await getSessionRole();
  if (!role) redirect("/login");
  if (role === "reviewer") redirect("/dashboard?readonly=1");
  return "issuer";
}
