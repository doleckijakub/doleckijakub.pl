import { NextRequest, NextResponse } from "next/server";

const hostPathMap: Record<string, string> = {
    'localhost': 'home',
    'doleckijakub.pl': 'home',
    'blog.localhost': 'blog',
    'blog.doleckijakub.pl': 'blog',
    'admin.localhost': 'admin',
    'admin.doleckijakub.pl': 'admin',
};

export function proxy(req: NextRequest) {
    const host = (req.headers.get("host") || "").split(":")[0];
    const url = req.nextUrl.clone();

    if (url.pathname.startsWith("/_next")) {
        return NextResponse.next();
    }

    const mapped = hostPathMap[host];
    if (!mapped) return NextResponse.next();
    url.pathname = "/" + mapped + (url.pathname === "/" ? "" : url.pathname);
    return NextResponse.rewrite(url);
}
