"use client";

import { HOME_URL, BLOG_URL } from "@/lib/constants";

export default function Header() {
    const links = [
        { href: HOME_URL, label: "home" },
        { href: BLOG_URL, label: "blog" },
    ];

    return (
        <header className="border-b border-white/10 backdrop-blur sticky top-0 z-50">
            <div className="flex justify-between items-center py-4 px-4 sm:px-6 lg:px-8 xl:px-12">
                <span className="font-bold text-(--accent)">doleckijakub</span>
                <nav className="flex gap-6">
                    {links.map((l) => (
                        <a key={l.href} href={l.href} className="text-(--accent)">
                            {l.label}
                        </a>
                    ))}
                </nav>
            </div>
        </header>
    );
}