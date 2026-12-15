export default {
  async onload(api) {
    api.registerDocumentAction({
      id: 'open-editor',
      title: 'Edit with DOMD',
      titleLocales: { zh: '使用 DOMD 编辑' },
      icon: 'edit',
      fileTypes: ['markdown'],
      async onClick({ fileData }) {
        if (!fileData?.filePath) {
          throw new Error(document.documentElement.lang === 'zh' ? '当前文档没有文件路径。' : 'Current document does not have a file path.')
        }

        await api.openMarkdownEditor({ filePath: fileData.filePath })
      }
    })

    api.log('DOMD Markdown Editor plugin loaded')
  },

  async onunload() {
    // UI contributions are cleaned up by HyperRead.
  }
}
