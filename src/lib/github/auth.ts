import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";

export function maskToken(token: string): string {
  return `${"*".repeat(Math.max(0, token.length - 4))}${token.slice(-4)}`;
}

export async function getGitHubToken(): Promise<string | null> {
  const db = getDb();
  const tokenRow = await db.select().from(settings).where(eq(settings.key, "github_token")).get();
  return tokenRow?.value?.trim() || null;
}
