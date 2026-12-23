"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState } from "react";
import PostArticle from "@/components/blocks/PostArticle";
import { BLOG_URL } from "@/lib/constants";
import { renderPreview } from "./actions";

const Editor = dynamic(() => import("./Editor"), {
    ssr: false,
});

const PREVIEW_DEBOUNCE_MS = 300;

type DraftMeta = { slug: string; reading_time_min: number };

export default function NewPost() {
    const [content, setContent] = useState("");
    const [title, setTitle] = useState("");
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState("");

    const [previewHtml, setPreviewHtml] = useState("");
    const [meta, setMeta] = useState<DraftMeta | null>(null);
    const [publishing, setPublishing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const previewRequest = useRef(0);
    useEffect(() => {
        const id = ++previewRequest.current;
        const timer = setTimeout(async () => {
            try {
                const [html, metaRes] = await Promise.all([
                    renderPreview(content),
                    fetch("/api/blog/preview", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ title, content }),
                        credentials: "include",
                    }),
                ]);
                if (id !== previewRequest.current) return;
                setPreviewHtml(html);
                if (metaRes.ok) setMeta(await metaRes.json());
            } catch {
                // keep showing the last good preview
            }
        }, PREVIEW_DEBOUNCE_MS);

        return () => clearTimeout(timer);
    }, [title, content]);

    async function submit() {
        if (!title.trim()) {
            setError("title is required");
            return;
        }

        setPublishing(true);
        setError(null);

        try {
            const res = await fetch("/api/blog", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    content,
                    title,
                    tags,
                }),
                credentials: "include",
            });

            if (!res.ok) throw new Error(`publish failed (${res.status})`);

            const slug: string = await res.json();
            window.location.href = `${BLOG_URL}/${encodeURIComponent(slug)}`;
        } catch (e) {
            setError(e instanceof Error ? e.message : "publish failed");
            setPublishing(false);
        }
    }

    function addTag(tag: string) {
        const normalized = tag.trim().toLowerCase();
        if (!normalized) return;
        if (tags.includes(normalized)) return;

        setTags([...tags, normalized]);
    }

    function removeTag(tag: string) {
        setTags(tags.filter((t) => t !== tag));
    }

    function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(tagInput);
            setTagInput("");
        }

        if (e.key === "Backspace" && tagInput === "" && tags.length) {
            removeTag(tags[tags.length - 1]);
        }
    }

    return (
        <div className="p-6 space-y-4">
            <input
                placeholder="title"
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black border p-2"
            />

            <div className="w-full text-center font-mono text-sm text-white/60">
                {meta ? `${BLOG_URL}/${meta.slug}` : " "}
            </div>

            <div className="border p-2 flex flex-wrap gap-2 bg-black">
                {tags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 px-2 py-1 text-sm bg-white/10 rounded-full" >
                        #{tag}
                        <button onClick={() => removeTag(tag)} className="text-white/50 hover:text-white">
                            &times;
                        </button>
                    </span>
                ))}

                <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder="add tag..."
                    className="flex-1 min-w-[120px] bg-transparent outline-none"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                <div className="border border-white/10 min-w-0">
                    <Suspense fallback={null}>
                        <Editor markdown={content} onChange={setContent} />
                    </Suspense>
                </div>

                <div className="border border-white/10 p-6 min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
                    <PostArticle
                        title={title || "untitled"}
                        readingTimeMin={meta?.reading_time_min ?? 1}
                        html={previewHtml}
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button onClick={submit} disabled={publishing} className="disabled:opacity-50">
                    {publishing ? "publishing..." : "publish"}
                </button>
                {error && <span className="text-sm text-red-400">{error}</span>}
            </div>
        </div>
    );
}
