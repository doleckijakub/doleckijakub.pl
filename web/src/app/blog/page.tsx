import PostPreview from "@/components/blocks/PostPreview";
import Divider from "@/components/ui/Divider";

async function getPosts() {
    const res = await fetch(process.env.LOCAL_API_URL + "/blog", {
        cache: "no-store",
    });

    if (!res.ok) {
        throw new Error("failed to fetch blog");
    }

    return res.json();
}

function groupByMonth(posts: any[]) {
    const map: Record<string, any[]> = {};

    for (const p of posts) {
        const d = new Date(p.posted_at);
        const key = `${d.toLocaleString("default", { month: "long" })} ${d.getFullYear()}`;

        if (!map[key]) map[key] = [];
        map[key].push(p);
    }

    return map;
}

export default async function BlogPage() {
    try {
        const posts = await getPosts();

        if (posts.length === 0) {
            return (
                <div className="text-white/50">
                    no posts
                </div>
            );
        }

        const grouped = groupByMonth(posts);

        return (
            <div className="w-full">
                {Object.entries(grouped).map(([key, posts]) => (
                    <div key={key}>
                        <Divider text={key} />

                        <div className="flex flex-col">
                            {posts.map((p: any) => (
                                <a href={"/" + p.slug} key={p.slug}>
                                    <PostPreview post={p} />
                                </a>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    } catch {
        return (
            <div className="text-white/50">
                blog unavailable
            </div>
        );
    }
}