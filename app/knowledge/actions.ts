"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { GoogleGenerativeAI } from "@google/generative-ai"
const pdf = require("pdf-parse")

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function uploadDocument(formData: FormData) {
    const file = formData.get("file") as File
    if (!file) {
        return { success: false, message: "No file provided" }
    }

    try {
        const buffer = Buffer.from(await file.arrayBuffer())
        const data = await pdf(buffer)
        const text = data.text

        // Simple chunking (by paragraphs or fixed length)
        // For simplicity, we'll do rough 1000 char chunks with overlap
        const chunks = splitText(text, 1000, 200)

        const supabase = await createClient()

        // Generate embeddings and store
        const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" })

        for (const chunk of chunks) {
            const embeddingResult = await embeddingModel.embedContent(chunk)
            const embedding = embeddingResult.embedding.values

            await supabase.from("documents").insert({
                content: chunk,
                metadata: { source: file.name },
                embedding: embedding as any
            })
        }

        revalidatePath("/knowledge")
        return { success: true, message: `Processed ${chunks.length} chunks from ${file.name}` }
    } catch (e) {
        console.error(e)
        return { success: false, message: "Error processing file" }
    }
}

function splitText(text: string, chunkSize: number, overlap: number) {
    const chunks = []
    let i = 0
    while (i < text.length) {
        chunks.push(text.slice(i, i + chunkSize))
        i += chunkSize - overlap
    }
    return chunks
}

export async function deleteDocument(id: string) {
    const supabase = await createClient()
    await supabase.from("documents").delete().eq("id", id)
    revalidatePath("/knowledge")
}
