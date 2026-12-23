import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";

function rehypeInlineCode() {
    return (tree: any) => {
        visit(tree, "element", (node, _, parent) => {
            if (
                node.tagName === "code" &&
                parent?.tagName !== "pre"
            ) {
                node.properties.className = [
                    ...(node.properties.className ?? []),
                    "before:content-none",
                    "after:content-none",
                    "bg-white/10",
                    "text-pink-300",
                    "px-1.5",
                    "py-0.5",
                    "rounded",
                    "font-mono",
                    "text-sm",
                ];
            }
        });
    };
}

export async function renderMarkdown(content: string): Promise<string> {
    const preprocessed = content.replace(/==(.+?)==/g, "<mark>$1</mark>");

    const html = await unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeInlineCode)
        .use(rehypePrettyCode, {
            theme: "catppuccin-mocha",
            keepBackground: true,
        })
        .use(rehypeStringify)
        .process(preprocessed);

    return String(html);
}
