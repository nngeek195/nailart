"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useRouter, usePathname } from "next/navigation";

export default function Sidebar() {

    const { appUser } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const navItems = [
        {
            label: "Home",
            path: "/",
            roles: ["user", "editor", "admin"],
        },
        {
            label: "Profile",
            path: "/profile",
            roles: ["user", "editor", "admin"],
        },
        {
            label: "Editor",
            path: "/editor",
            roles: ["editor"],
        },
        {
            label: "Admin",
            path: "/admin",
            roles: ["admin"],
        },
    ];

    const allowedNav = navItems.filter(item =>
        appUser && item.roles.includes(appUser.role)
    );

    return (
        <aside className="h-screen w-56 bg-white border-r p-4 flex flex-col">

            {/* LOGO */}
            <div
                className="text-xl font-bold mb-8 cursor-pointer"
                onClick={() => router.push("/")}
            >
                NailAI
            </div>

            {/* NAVIGATION */}
            <div className="space-y-2">

                {allowedNav.map(item => (

                    <button
                        key={item.path}
                        onClick={() => router.push(item.path)}
                        className={`w-full text-left px-3 py-2 rounded transition ${pathname === item.path
                            ? "bg-black text-white"
                            : "hover:bg-gray-100"
                            }`}
                    >
                        {item.label}
                    </button>

                ))}

            </div>

            {/* PROFILE ICON */}
            <div className="mt-auto pt-6 border-t">

                {appUser && (
                    <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold">
                            {appUser.username.charAt(0)}
                        </div>

                        <div>
                            <p className="font-medium">{appUser.username}</p>
                            <p className="text-xs text-gray-500">
                                {appUser.role}
                            </p>
                        </div>

                    </div>
                )}

            </div>

        </aside>
    );
}