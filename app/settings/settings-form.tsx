"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateSystemInstructions } from "./actions"
import { Loader2 } from "lucide-react"

interface SettingsFormProps {
    initialData: any
}

export function SettingsForm({ initialData }: SettingsFormProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [message, setMessage] = useState("")

    async function handleSubmit(formData: FormData) {
        setIsLoading(true)
        setMessage("")
        try {
            const result = await updateSystemInstructions(formData)
            if (result.success) {
                setMessage("Settings saved successfully.")
            } else {
                setMessage("Error saving settings.")
            }
        } catch (e) {
            setMessage("An unexpected error occurred.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form action={handleSubmit}>
            <Card className="bg-zinc-900 border-zinc-800 text-zinc-100">
                <CardHeader>
                    <CardTitle>Agent Instructions</CardTitle>
                    <CardDescription>Define how the agent should behave and respond.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="model">Model</Label>
                        <Input
                            id="model"
                            name="model"
                            defaultValue={initialData?.model || "gemini-1.5-flash"}
                            className="bg-zinc-950 border-zinc-800"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="instructions">System Prompt</Label>
                        <Textarea
                            id="instructions"
                            name="instructions"
                            placeholder="You are a helpful assistant..."
                            className="min-h-[300px] bg-zinc-950 border-zinc-800 font-mono text-sm"
                            defaultValue={initialData?.system_prompt || ""}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="start_message">Conversation Starter (Hidden System Note)</Label>
                        <Input
                            id="start_message"
                            name="start_message"
                            placeholder="Optional context injected at start of session"
                            className="bg-zinc-950 border-zinc-800"
                            defaultValue={initialData?.start_message || ""}
                        />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t border-zinc-800 px-6 py-4">
                    <span className="text-sm text-zinc-500">{message}</span>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </CardFooter>
            </Card>
        </form>
    )
}
