// src/main.ts
var language = () => document.documentElement.lang.startsWith("zh") ? "zh" : "en";
var tooltip = { zh: "\u6587\u6863\u7EDF\u8BA1\uFF08\u70B9\u51FB\u67E5\u770B\u8BE6\u60C5\uFF09", en: "Click to view document statistics" };
var labels = {
  zh: {
    title: "\u6587\u6863\u7EDF\u8BA1",
    paragraphs: "\u6BB5\u843D",
    sentences: "\u53E5\u5B50",
    lines: "\u884C\u6570",
    chineseChars: "\u4E2D\u6587\u5B57",
    englishWords: "\u82F1\u6587\u8BCD",
    totalChars: "\u603B\u5B57\u7B26"
  },
  en: {
    title: "Document Statistics",
    paragraphs: "Paragraphs",
    sentences: "Sentences",
    lines: "Lines",
    chineseChars: "Chinese characters",
    englishWords: "English words",
    totalChars: "Total characters"
  }
};
function analyze(text) {
  const lines = text.split("\n").length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  const sentences = text.split(/[。！？.!?]+/).filter((s) => s.trim().length > 0).length;
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const nonCn = text.replace(/[一-鿿\u3000-〿＀-￯]/g, " ");
  const englishWords = nonCn.trim().split(/\s+/).filter((w) => /[a-zA-Z]/.test(w)).length;
  const totalChars = text.replace(/\s/g, "").length;
  return { paragraphs, sentences, chineseChars, englishWords, totalChars, lines };
}
var detailPanel = null;
function showStats(panel, stats) {
  const locale = language();
  const copy = labels[locale];
  const fields = ["paragraphs", "sentences", "lines", "chineseChars", "englishWords", "totalChars"];
  panel.innerHTML = `
    <div style="font-weight:600;margin-bottom:8px;">\u{1F4CA} ${copy.title}</div>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 12px;">
      ${fields.map((key) => `<span style="opacity:0.6">${copy[key]}</span><span>${stats[key].toLocaleString(locale)}</span>`).join("")}
    </div>
  `;
}
var main_default = {
  async onload(api) {
    let stats = null;
    const statusItem = api.addStatusBarItem({
      id: "doc-stats",
      text: "\u{1F4CA} \u2014",
      tooltip: tooltip[language()],
      tooltipLocales: tooltip,
      onClick: showDetail
    });
    function showDetail() {
      if (!stats)
        return;
      if (detailPanel) {
        detailPanel.remove();
        detailPanel = null;
        return;
      }
      detailPanel = document.createElement("div");
      detailPanel.className = "doc-stats-detail";
      detailPanel.style.cssText = "position:fixed;bottom:40px;right:16px;background:var(--background,#1e1e1e);border:1px solid var(--border,#333);border-radius:8px;padding:16px;z-index:9999;box-shadow:0 4px 12px rgba(0,0,0,0.3);font-size:13px;min-width:220px;";
      showStats(detailPanel, stats);
      document.body.appendChild(detailPanel);
      const close = (e) => {
        if (detailPanel && !detailPanel.contains(e.target)) {
          detailPanel.remove();
          detailPanel = null;
          document.removeEventListener("click", close);
        }
      };
      setTimeout(() => document.addEventListener("click", close), 50);
    }
    function displayStats() {
      if (!stats) {
        statusItem.update("\u{1F4CA} \u2014");
        return;
      }
      const words = stats.chineseChars + stats.englishWords;
      const { paragraphs } = stats;
      statusItem.update(language() === "zh" ? `\u{1F4CA} ${words} \u5B57 \xB7 ${paragraphs} \u6BB5` : `\u{1F4CA} ${words} ${words === 1 ? "word" : "words"} \xB7 ${paragraphs} ${paragraphs === 1 ? "paragraph" : "paragraphs"}`);
      if (detailPanel)
        showStats(detailPanel, stats);
    }
    function updateStats() {
      const doc = api.getActiveDocument();
      stats = doc ? analyze(doc.content) : null;
      displayStats();
    }
    api.on("document:open", updateStats);
    api.on("document:close", () => {
      stats = null;
      detailPanel?.remove();
      detailPanel = null;
      displayStats();
    });
    api.on("language:change", displayStats);
    api.on("app:ready", updateStats);
    updateStats();
    api.log("Doc Stats plugin loaded");
  },
  async onunload() {
    if (detailPanel) {
      detailPanel.remove();
      detailPanel = null;
    }
  }
};
export {
  main_default as default
};
