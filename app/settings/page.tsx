import { getSystemInstructions } from "./actions"
import { SettingsForm } from "./settings-form"

export default async function SettingsPage() {
    const data = await getSystemInstructions()

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Agent Settings</h1>
            </div>
            <SettingsForm initialData={data} />
        </div>
    )
}
