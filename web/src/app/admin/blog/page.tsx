"use client";

import { useEffect, useState } from "react";
import PostPreview from "@/components/blocks/PostPreview";
import Divider from "@/components/ui/Divider";
import Section from "@/components/ui/Section";
import { API_URL } from "@/lib/constants";

type Post = {
    slug: string;
    title: string;
    reading_time_min: number;
    tags: [{ name: string; color: string }];
    posted_at: string;
};

function groupByMonth(posts: Post[]): Record<string, Post[]> {
    const map: Record<string, Post[]> = {};
    for (const p of posts) {
        const d = new Date(p.posted_at);
        const key = `${d.toLocaleString("default", { month: "long" })} ${d.getFullYear()}`;
        if (!map[key]) map[key] = [];
        map[key].push(p);
    }
    return map;
}

function DeleteModal({
    slug,
    onConfirm,
    onCancel,
}: {
    slug: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const [input, setInput] = useState("");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-[#0b0f1a] border border-white/10 rounded-2xl p-8 w-full max-w-md space-y-5">
                <h2 className="text-lg font-semibold text-red-400">delete post</h2>
                <p className="text-sm text-white/70">
                    this action is irreversible. type{" "}
                    <span className="text-(--accent) font-mono">{slug}</span> to confirm.
                </p>
                <input
                    autoFocus
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && input === slug) onConfirm(); }}
                    placeholder={slug}
                    className="w-full bg-black border border-white/10 rounded px-3 py-2 font-mono text-sm outline-none focus:border-red-400/50 transition"
                />
                <div className="flex gap-3 justify-end">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm border border-white/10 rounded hover:border-white/30 transition"
                    >
                        cancel
                    </button>
                    <button
                        disabled={input !== slug}
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm bg-red-800 rounded hover:bg-red-700 transition disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        delete
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AdminBlogPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pendingDelete, setPendingDelete] = useState<Post | null>(null);

    async function fetchPosts() {
        try {
            const res = await fetch(API_URL + "/blog");
            if (!res.ok) throw new Error("failed to fetch");
            setPosts(await res.json());
        } catch {
            setError("could not load posts");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchPosts(); }, []);

    async function handleDelete(post: Post) {
        const res = await fetch(`/api/blog/${post.slug}`, {
            method: "DELETE",
            credentials: "include",
        });
        if (res.ok) {
            setPosts((prev) => prev.filter((p) => p.slug !== post.slug));
        }
        setPendingDelete(null);
    }

    const grouped = groupByMonth(posts);

    return (
        <main className="py-10">
            <Section title="admin / blog">
                <div className="flex justify-end mb-4">
                    <a
                        href="/blog/new-post"
                        className="px-4 py-2 text-sm bg-green-800 hover:bg-green-700 border border-green-600/50 rounded-lg transition font-semibold"
                    >
                        + new post
                    </a>
                </div>

                {loading && <p className="text-white/50">loading...</p>}
                {error && <p className="text-white/50">{error}</p>}

                {!loading && !error && posts.length === 0 && (
                    <p className="text-white/50">no posts</p>
                )}

                {!loading && !error && posts.length > 0 && (
                    <div className="w-full">
                        {Object.entries(grouped).map(([month, monthPosts]) => (
                            <div key={month}>
                                <Divider text={month} />
                                <div className="flex flex-col">
                                    {monthPosts.map((p) => (
                                        <PostPreview
                                            key={p.slug}
                                            post={p}
                                            onDelete={() => setPendingDelete(p)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Section>

            {pendingDelete && (
                <DeleteModal
                    slug={pendingDelete.slug}
                    onConfirm={() => handleDelete(pendingDelete)}
                    onCancel={() => setPendingDelete(null)}
                />
            )}
        </main>
    );
}
