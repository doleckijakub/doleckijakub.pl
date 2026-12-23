export default function PostArticle({ title, readingTimeMin, html }: {
    title: string,
    readingTimeMin: number,
    html: string,
}) {
    return (
        <div className="prose prose-invert max-w-none
                        prose-pre:p-0 prose-pre:bg-transparent
                        prose-code:before:content-none
                        prose-code:after:content-none
                        prose-table:block prose-table:overflow-x-auto">
            <h1>{title}</h1>
            <p className="text-sm text-white/50">
                {readingTimeMin} min read
            </p>
            <div dangerouslySetInnerHTML={{ __html: html }} />
        </div>
    );
}
