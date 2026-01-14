"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function updateSystemInstructions(formData: FormData) {
    const instructions = formData.get("instructions") as string
    const start_message = formData.get("start_message") as string
    const model = formData.get("model") as string

    // Mock delay
    // await new Promise((resolve) => setTimeout(resolve, 1000))

    const supabase = await createClient()

    // Upsert config. In a real app we might have a specific row ID or key.
    // We'll use 'agent_config' as the singleton key.
    const { error } = await supabase
        .from("config")
        .upsert({
            key: "agent_config",
            value: {
                system_prompt: instructions,
                start_message,
                model
            }
        })

    if (error) {
        console.error("Error updating config:", error)
        // In strict mode we'd throw, but for now returned state is fine or handling it in UI
        return { success: false, message: "Failed to save settings" }
    }

    revalidatePath("/settings")
    return { success: true, message: "Settings saved successfully" }
}

export async function getSystemInstructions() {
    const supabase = await createClient()
    const { data } = await supabase
        .from("config")
        .select("value")
        .eq("key", "agent_config")
        .single()

    if (!data) return null
    return data.value
}
