import PostArticle from "@/components/blocks/PostArticle";
import { renderMarkdown } from "@/lib/renderMarkdown";

async function getPost(slug: string) {
    const res = await fetch(
        process.env.LOCAL_API_URL + "/blog/" + slug,
        { cache: "no-store" }
    );
    if (!res.ok) throw new Error("failed to fetch blog");
    return res.json();
}

async function loadPost(slug: string) {
    try {
        const { content, meta } = await getPost(slug);
        return { meta, html: await renderMarkdown(content) };
    } catch {
        return null;
    }
}

export default async function PostPage(props: { params: Promise<{ slug: string }> }) {
    const { slug } = await props.params;
    const post = slug ? await loadPost(slug) : null;

    if (!post) return <div>post not found</div>;

    return (
        <PostArticle
            title={post.meta.title}
            readingTimeMin={post.meta.reading_time_min}
            html={post.html}
        />
    );
}
