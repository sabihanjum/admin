import { createClient } from "@/lib/supabase/server"
import { KnowledgeBase } from "./knowledge-base"

export default async function KnowledgePage() {
    const supabase = await createClient()

    // Fetch unique documents (grouped by source) or just list chunks?
    // For simplicity in this brief, we just list a subset or group them.
    // Let's just fetch all chunks and display them (or distinct sources).
    const { data } = await supabase.from("documents").select("*").limit(50)

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Knowledge Base</h1>
            </div>
            <KnowledgeBase documents={data || []} />
        </div>
    )
}
