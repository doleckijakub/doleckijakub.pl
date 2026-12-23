"use client";

import {
    AdmonitionDirectiveDescriptor,
    codeBlockPlugin,
    codeMirrorPlugin,
    directivesPlugin,
    frontmatterPlugin,
    headingsPlugin,
    imagePlugin,
    KitchenSinkToolbar,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    MDXEditor,
    MDXEditorMethods,
    quotePlugin,
    tablePlugin,
    thematicBreakPlugin,
    toolbarPlugin
} from "@mdxeditor/editor";

import "@mdxeditor/editor/style.css";
import { FC } from "react";

interface EditorProps {
    markdown: string;
    editorRef?: React.RefObject<MDXEditorMethods | null>;
    onChange: (v: string) => void,
}

const Editor: FC<EditorProps> = ({
    markdown,
    editorRef,
    onChange,
}) => {
    return (
        <MDXEditor
            markdown={markdown}
            ref={editorRef}
            onChange={onChange}
            className="dark-theme"
            plugins={
                [
                    toolbarPlugin({ toolbarContents: () => <KitchenSinkToolbar /> }),
                    listsPlugin(),
                    quotePlugin(),
                    headingsPlugin(),
                    linkPlugin(),
                    linkDialogPlugin(),
                    // imagePlugin(), // TODO: imageUploadHandler
                    tablePlugin(),
                    thematicBreakPlugin(),
                    frontmatterPlugin(),
                    codeBlockPlugin({ defaultCodeBlockLanguage: 'txt' }),
                    codeMirrorPlugin({
                        codeBlockLanguages: {
                            txt: 'text',
                            js: 'JavaScript',
                            css: 'CSS',
                            tsx: 'TypeScript',
                            rust: 'Rust',
                            cpp: 'C++',
                            c: 'C'
                        }
                    }),
                    directivesPlugin({ directiveDescriptors: [AdmonitionDirectiveDescriptor] }),
                    markdownShortcutPlugin(),
                ]}
        />
    );
}

export default Editor;