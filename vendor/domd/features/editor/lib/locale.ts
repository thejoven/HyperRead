import { useSyncExternalStore } from "react";

const en = {
    editor: "Editor", placeholder: "Start writing Markdown…", drop: "Release to open",
    undo: "Undo", redo: "Redo", h1: "Heading 1", h2: "Heading 2",
    bold: "Bold", italic: "Italic", list: "Bulleted list", quote: "Blockquote",
    code: "Code block", table: "Table", link: "Link",
    boldText: "Bold text", italicText: "Italic text", item: "List item",
    quoted: "Quoted text", linkText: "Link text", column: "Column", value: "Value", name: "Name",
    openUrl: "Open from URL", urlLabel: "URL or GitHub repository", urlHint: "URL or gh:owner/repo",
    open: "Open", cancel: "Cancel", help: "Help", close: "Close",
    save: "Save", saving: "Saving…", saved: "Saved",
    helpTitle: "Markdown editing help", basics: "Common actions", example: "Markdown example",
    toolbar: "Use the toolbar to add headings, bold or italic text, lists, quotes, code blocks, tables and links.",
    live: "Type Markdown directly in the document to preview formatting as you go.",
    shortcut: "Click Save or press", end: ".",
    preview: "HyperRead updates the preview and the open tab after you save.",
};

const zh: typeof en = {
    editor: "编辑器", placeholder: "开始编写 Markdown…", drop: "松开以打开",
    undo: "撤销", redo: "重做", h1: "一级标题", h2: "二级标题",
    bold: "加粗", italic: "斜体", list: "无序列表", quote: "引用块",
    code: "代码块", table: "表格", link: "链接",
    boldText: "加粗文字", italicText: "斜体文字", item: "列表项",
    quoted: "引用内容", linkText: "链接文字", column: "列", value: "值", name: "名称",
    openUrl: "打开链接", urlLabel: "网址或 GitHub 仓库", urlHint: "网址或 gh:owner/repo",
    open: "打开", cancel: "取消", help: "帮助", close: "关闭",
    save: "保存", saving: "保存中…", saved: "已保存",
    helpTitle: "Markdown 编辑帮助", basics: "常用操作", example: "Markdown 示例",
    toolbar: "顶部按钮可插入标题、加粗、斜体、列表、引用、代码块、表格和链接。",
    live: "直接在正文中输入 Markdown，DOMD 会即时渲染结构。",
    shortcut: "点击“保存”，也可以按", end: "。",
    preview: "保存后，HyperRead 会刷新当前预览和已打开的标签页。",
};

const subscribe = (notify: () => void) => window.domdElectron?.onLanguageChange?.(notify) ?? (() => {});
const getCopy = () => window.domdElectron?.getLanguage?.() === "zh" ? zh : en;

// Language changes must not remount DOMDProvider or reload unsaved Markdown.
export function useEditorCopy() {
    return useSyncExternalStore(subscribe, getCopy, () => en);
}
