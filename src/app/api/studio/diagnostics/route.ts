import { launchDiagnostics } from "@/core/commerce/launch-diagnostics";
import { commerceError } from "@/core/commerce/api-error";
export async function GET() { try { return Response.json(await launchDiagnostics()); } catch (error) { return commerceError(error); } }
