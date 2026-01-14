import { Client, GatewayIntentBits, Message, Partials } from "discord.js"
import { createClient } from "@supabase/supabase-js"
import { GoogleGenerativeAI } from "@google/generative-ai"
import * as dotenv from "dotenv"
import path from "path"

// Load env from admin folder if running from there (or adjusting path)
dotenv.config({ path: path.resolve(__dirname, "../.env.local") })

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ],
    partials: [Partials.Channel]
})

async function getSystemInstruction() {
    const { data } = await supabase
        .from("config")
        .select("value")
        .eq("key", "agent_config")
        .single()
    return data?.value?.system_prompt || "You are a helpful assistant."
}

// Simple allow list check - can be enhanced to DB check
function isAllowedChannel(channelId: string) {
    const allowedEnv = process.env.ALLOWED_CHANNELS || ""
    return allowedEnv.includes(channelId)
}

client.once("ready", () => {
    console.log(`Ready! Logged in as ${client.user?.tag}`)
})

client.on("messageCreate", async (message: Message) => {
    if (message.author.bot) return

    // 1. Check Allow List (skip DMs or handle them differently)
    if (message.guildId && !isAllowedChannel(message.channelId)) {
        // Optional: Reply if mentioned but not in allowed channel?
        // For now, ignore.
        return
    }

    // 2. Check mention (Optional - if we want it to only reply on mention)
    // For this brief, we'll reply to everything in allowed channels OR if mentioned.
    const isMentioned = client.user && message.mentions.users.has(client.user.id)
    const isAllowed = isAllowedChannel(message.channelId)

    if (!isAllowed && !isMentioned) return

    try {
        if ('sendTyping' in message.channel) {
            await message.channel.sendTyping()
        }

        // 3. Fetch Context
        const systemPrompt = await getSystemInstruction()

        // 3.5. RAG Retrieval
        let context = ""
        try {
            // Generate embedding for query
            const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" })
            const embeddingResult = await embeddingModel.embedContent(message.content)
            const embedding = embeddingResult.embedding.values

            const { data: documents } = await supabase.rpc("match_documents", {
                query_embedding: embedding,
                match_threshold: 0.5,
                match_count: 3
            })

            if (documents && documents.length > 0) {
                context = "\n\nRELEVANT KNOWLEDGE BASE CONTEXT:\n" +
                    documents.map((doc: any) => doc.content).join("\n---\n")
            }
        } catch (e) {
            console.error("RAG Error:", e)
        }

        // 4. Call LLM
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: systemPrompt + context
        })

        const result = await model.generateContent(message.content)
        const response = result.response
        const reply = response.text()

        if (reply) {
            await message.reply(reply)

            // 5. Log Interaction
            await supabase.from("logs").insert({
                user_message: message.content,
                bot_response: reply,
                channel_id: message.channelId,
                user_id: message.author.id,
                created_at: new Date().toISOString()
            })
        }

    } catch (error) {
        console.error("Error processing message:", error)
        // Only reply error if mentioned to avoid spam loops
        if (isMentioned) message.reply("I encountered an error processing your request.")
    }
})

client.login(process.env.DISCORD_TOKEN)
