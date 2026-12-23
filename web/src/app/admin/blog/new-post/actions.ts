"use server";

import { cookies } from "next/headers";
import { renderMarkdown } from "@/lib/renderMarkdown";

async function isAdmin(): Promise<boolean> {
    const session = (await cookies()).get("admin_session");
    if (!session) return false;

    const res = await fetch(process.env.LOCAL_API_URL + "/admin/session", {
        headers: { cookie: `admin_session=${session.value}` },
        cache: "no-store",
    });
    return res.ok;
}

export async function renderPreview(content: string): Promise<string> {
    if (!(await isAdmin())) throw new Error("Unauthorized");
    return renderMarkdown(content);
}
