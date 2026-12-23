"use client";

const tagColors: Record<string, string> = {
    red: "bg-red-800",
    orange: "bg-orange-800",
    amber: "bg-amber-800",
    yellow: "bg-yellow-800",
    lime: "bg-lime-800",
    green: "bg-green-800",
    emerald: "bg-emerald-800",
    teal: "bg-teal-800",
    cyan: "bg-cyan-800",
    sky: "bg-sky-800",
    blue: "bg-blue-800",
    indigo: "bg-indigo-800",
    violet: "bg-violet-800",
    purple: "bg-purple-800",
    fuchsia: "bg-fuchsia-800",
    pink: "bg-pink-800",
    rose: "bg-rose-800",
    slate: "bg-slate-800",
    gray: "bg-gray-800",
    zinc: "bg-zinc-800",
    neutral: "bg-neutral-800",
    stone: "bg-stone-800",
    mauve: "bg-mauve-800",
    olive: "bg-olive-800",
    mist: "bg-mist-800",
    taupe: "bg-taupe-800",
};

export default function PostPreview({ post, onDelete }: {
    post: {
        title: string,
        reading_time_min: number,
        tags: [{ name: string, color: string }],
        posted_at: string,
    },
    onDelete?: () => void,
}) {
    const formattedDate = new Date(post.posted_at).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });

    return (
        <article className="group border border-white/10 rounded-2xl p-4 my-4 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-semibold group-hover:underline">
                    {post.title}
                </h2>
                {onDelete && (
                    <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
                        className="shrink-0 text-xs text-red-400/70 hover:text-red-400 border border-red-400/20 hover:border-red-400/50 rounded px-2 py-1 transition"
                    >
                        delete
                    </button>
                )}
            </div>

            <div className="text-sm text-gray-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{formattedDate}</span>
                <span>&#8226;</span>
                <span>{post.reading_time_min} min read</span>
            </div>

            {post.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                        <span
                            key={tag.name}
                            className={`text-xs px-2 py-1 rounded-full ${tagColors[tag.color] ?? tag.color}`}
                        >
                            #{tag.name}
                        </span>
                    ))}
                </div>
            )}
        </article>
    );
}