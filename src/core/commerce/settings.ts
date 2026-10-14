import "server-only";
import { adminDatabase } from "@/core/supabase/server";
import { settingsSchema } from "@/core/commerce/settings-schema";
export async function getSettings() {
    const { data, error } = await adminDatabase().from("business_settings").select("value").eq("id", "store").single();
    if (error || !data)
        throw new Error("SETUP_REQUIRED");
    return settingsSchema.parse(data.value);
}
