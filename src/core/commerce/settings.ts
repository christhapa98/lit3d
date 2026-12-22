import "server-only";
import { adminDatabase } from "@/core/supabase/server";
import { settingsSchema } from "@/core/commerce/settings-schema";
import { expireTag, sharedCache } from "@/core/lib/shared-cache";

export const settingsTag = "store-settings";

async function loadSettings() {
    const { data, error } = await adminDatabase().from("business_settings").select("value").eq("id", "store").single();
    if (error || !data)
        throw new Error("SETUP_REQUIRED");
    return settingsSchema.parse(data.value);
}

// Read on nearly every page. Cached across requests; saveSettings expires the tag at once.
const sharedSettings = sharedCache(loadSettings, ["business-settings-v1"], { revalidate: 5 * 60, tags: () => [settingsTag] });

export async function getSettings() {
    return sharedSettings();
}

export function invalidateSettings() {
    expireTag(settingsTag);
}
