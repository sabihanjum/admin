"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Upload, X, FileText } from "lucide-react"
import { uploadDocument } from "./actions"

interface KnowledgeProps {
    documents: any[]
}

export function KnowledgeBase({ documents }: KnowledgeProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [message, setMessage] = useState("")

    async function handleUpload(formData: FormData) {
        setIsUploading(true)
        setMessage("Uploading and processing... this may take a moment.")

        const res = await uploadDocument(formData)

        setIsUploading(false)
        setMessage(res.message)
    }

    return (
        <div className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800 text-zinc-100">
                <CardHeader>
                    <CardTitle>Upload Knowledge</CardTitle>
                    <CardDescription>Upload PDF files to train the agent.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={handleUpload} className="flex gap-4 items-center">
                        <Input
                            name="file"
                            type="file"
                            accept=".pdf"
                            required
                            className="bg-zinc-950 border-zinc-800 text-zinc-400 file:bg-zinc-800 file:text-zinc-200 file:border-0 file:rounded-md"
                        />
                        <Button type="submit" disabled={isUploading}>
                            {isUploading ? "Processing..." : <><Upload className="w-4 h-4 mr-2" /> Upload</>}
                        </Button>
                    </form>
                    {message && <p className="text-sm text-zinc-400 mt-2">{message}</p>}
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {documents.map((doc) => (
                    <Card key={doc.id} className="bg-zinc-900 border-zinc-800 text-zinc-100">
                        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium truncate pr-4">
                                {doc.metadata?.source || "Unknown Document"}
                            </CardTitle>
                            <FileText className="h-4 w-4 text-zinc-400" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-zinc-500 mb-2">
                                {doc.content.substring(0, 100)}...
                            </p>
                            <div className="flex justify-end">
                                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-red-500">
                                    <X className="h-3 w-3" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
