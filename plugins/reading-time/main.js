// src/main.ts
var tooltip = { zh: "\u9884\u8BA1\u9605\u8BFB\u65F6\u95F4", en: "Estimated Reading Time" };
var language = () => document.documentElement.lang.startsWith("zh") ? "zh" : "en";
function estimateReadingTime(text, cnSpeed, enSpeed) {
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const nonChineseText = text.replace(/[一-鿿\u3000-〿＀-￯]/g, " ");
  const enWordCount = nonChineseText.trim().split(/\s+/).filter((w) => /[a-zA-Z]/.test(w)).length;
  return chineseChars / cnSpeed + enWordCount / enSpeed;
}
function formatTime(totalMinutes) {
  const zh = language() === "zh";
  if (totalMinutes < 1)
    return zh ? "\u4E0D\u5230 1 \u5206\u949F" : "Under 1 min";
  if (totalMinutes < 60)
    return Math.ceil(totalMinutes) + (zh ? " \u5206\u949F" : " min");
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.ceil(totalMinutes % 60);
  return zh ? `${hours} \u5C0F\u65F6 ${mins} \u5206\u949F` : `${hours} hr ${mins} min`;
}
var main_default = {
  async onload(api) {
    const statusItem = api.addStatusBarItem({
      id: "reading-time",
      text: "\u23F1 \u2014",
      tooltip: tooltip[language()],
      tooltipLocales: tooltip
    });
    let minutes = null;
    function displayTime() {
      statusItem.update(minutes === null ? "\u23F1 \u2014" : "\u23F1 " + formatTime(minutes));
    }
    function updateTime() {
      const doc = api.getActiveDocument();
      if (doc) {
        const cnSpeed = api.getSetting("chineseCharsPerMin") || 400;
        const enSpeed = api.getSetting("englishWordsPerMin") || 200;
        minutes = estimateReadingTime(doc.content, cnSpeed, enSpeed);
      } else {
        minutes = null;
      }
      displayTime();
    }
    api.on("document:open", updateTime);
    api.on("document:close", () => {
      minutes = null;
      displayTime();
    });
    api.on("language:change", displayTime);
    api.on("app:ready", updateTime);
    updateTime();
    api.log("Reading Time plugin loaded");
  },
  async onunload() {
  }
};
export {
  main_default as default
};
