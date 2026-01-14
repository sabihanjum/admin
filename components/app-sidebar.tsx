"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Settings, Radio, History, Bot, FileText } from 'lucide-react'
import { cn } from "@/lib/utils"

const items = [
    {
        title: "Dashboard",
        url: "/",
        icon: LayoutDashboard,
    },
    {
        title: "Agent Settings",
        url: "/settings",
        icon: Bot,
    },
    {
        title: "Channels",
        url: "/channels",
        icon: Radio,
    },
    {
        title: "Knowledge Base",
        url: "/knowledge",
        icon: FileText,
    },
    {
        title: "Memory",
        url: "/memory",
        icon: History,
    },
]

export function AppSidebar() {
    const pathname = usePathname()

    return (
        <div className="hidden h-screen w-64 flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-50 md:flex">
            <div className="flex h-14 items-center border-b border-zinc-800 px-6">
                <Bot className="mr-2 h-6 w-6 text-indigo-500" />
                <span className="font-bold tracking-tight">Discord Admin</span>
            </div>
            <div className="flex-1 overflow-auto py-6">
                <nav className="grid items-start px-4 text-sm font-medium gap-1">
                    {items.map((item, index) => (
                        <Link
                            key={index}
                            href={item.url}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-white",
                                pathname === item.url
                                    ? "bg-zinc-800 text-white shadow-sm"
                                    : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-100"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.title}
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="border-t border-zinc-800 p-4">
                <p className="text-xs text-zinc-500 uppercase font-semibold">System Status</p>
                <div className="flex items-center gap-2 mt-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs text-zinc-400">Agent Active</span>
                </div>
            </div>
        </div>
    )
}
