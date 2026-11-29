import { getRepository, getStorageBackend } from "@/lib/repository";
import { json, handleRouteError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getRepository().stats();
    return json({ ...stats, backend: getStorageBackend() });
  } catch (error) {
    return handleRouteError(error);
  }
}
