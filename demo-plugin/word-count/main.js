// Word Count Plugin for HyperRead
// 在状态栏显示字数、字符数、行数统计

export default {
  async onload(api) {
    const isChinese = () => document.documentElement.lang === 'zh';
    const empty = () => isChinese() ? '字数统计：—' : 'Word count: —';
    let counts = null;

    // 统计中英文混排字数
    function countWords(text) {
      const chinese = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
      const english = (text.match(/\b[a-zA-Z']+\b/g) || []).length;
      return chinese + english;
    }

    function countChars(text) {
      return text.replace(/\s/g, '').length;
    }

    function countLines(text) {
      return text ? text.split('\n').length : 0;
    }

    function measure(text) {
      return { words: countWords(text), chars: countChars(text), lines: countLines(text) };
    }

    function displayStatus() {
      if (!counts) return statusHandle.update(empty());
      const { words, chars, lines } = counts;
      const count = (n, unit) => `${n.toLocaleString('en')} ${unit}${n === 1 ? '' : 's'}`;
      statusHandle.update(isChinese()
        ? `${words.toLocaleString('zh')} 词  ${chars.toLocaleString('zh')} 字符  ${lines.toLocaleString('zh')} 行`
        : [count(words, 'word'), count(chars, 'character'), count(lines, 'line')].join('  '));
    }

    function updateStatus() {
      const text = api.getActiveDocument()?.content;
      counts = text ? measure(text) : null;
      displayStatus();
    }

    // 注册状态栏项
    const statusHandle = api.addStatusBarItem({
      id: 'word-count-bar',
      text: empty(),
      tooltip: '字数 · 字符数 · 行数',
      tooltipLocales: { en: 'Words · Characters · Lines' }
    });

    // 监听文档事件
    api.on('document:open', updateStatus);
    api.on('document:close', () => { counts = null; displayStatus(); });
    api.on('language:change', displayStatus);
    api.on('app:ready', updateStatus);

    // 注册命令
    api.addCommand({
      id: 'show-stats',
      name: '字数统计: 显示详情',
      nameLocales: { en: 'Show Word Count Details' },
      callback() {
        const doc = api.getActiveDocument();
        const zh = isChinese();
        if (!doc) {
          alert(zh ? '当前没有打开的文档' : 'No document is open.');
          return;
        }
        const { words, chars, lines } = measure(doc.content);
        const labels = zh
          ? ['词数（中英混计）', '字符数（不含空白）', '字符数（含空白）', '行数']
          : ['Words (Chinese and English)', 'Characters excluding spaces', 'Characters including spaces', 'Lines'];
        const details = [words, chars, doc.content.length, lines].map((n, i) =>
          labels[i] + (zh ? '：' : ': ') + n.toLocaleString(zh ? 'zh' : 'en'));
        alert(`📄 ${doc.fileName}\n\n${details.join('\n')}`);
      }
    });

    // 立即更新一次
    updateStatus();
    api.log('字数统计插件已加载');
  },

  async onunload() {
    // 状态栏项和命令由框架自动清理
  }
};
