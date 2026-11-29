import { runAgent } from "@/lib/agent/agent";
import { agentRequestSchema } from "@/lib/validation";
import { apiError, handleRouteError, json } from "@/lib/api";
import { checkRateLimit, clientIp, rateLimitHeaders } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const limit = checkRateLimit(`agent:${clientIp(request.headers)}`, 15, 60_000);
  if (!limit.allowed) {
    return json(
      { error: { message: "Demasiadas consultas al agente. Intenta en un minuto.", code: "RATE_LIMITED" } },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = agentRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Mensaje inválido", 422, "INVALID_MESSAGE");
    }

    const result = await runAgent(parsed.data.messages);
    return json(result, { headers: rateLimitHeaders(limit) });
  } catch (error) {
    return handleRouteError(error);
  }
}
