import type { Translations } from '../types'

export const zh: Translations = {
  common: {
    confirm: '确认',
    cancel: '取消',
    save: '保存',
    close: '关闭',
    reset: '重置',
    loading: '加载中...',
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '信息',
    all: '全部',
    delete: '删除',
    export: '导出',
    import: '导入'
  },
  ui: {
    buttons: {
      openFile: '打开文件',
      openFolder: '打开文件夹',
      settings: '设置',
      about: '关于',
      expandSidebar: '展开侧边栏',
      collapseSidebar: '收起侧边栏',
      expandRightSidebar: '展开右侧栏',
      collapseRightSidebar: '收起右侧栏',
      reloadPage: '刷新页面',
      toggleTheme: '切换主题',
      refreshFiles: '刷新文件列表',
      resizeSidebar: '拖动调整宽度',
      close: '关闭',
      home: '首页'
    },
    messages: {
      notifications: '通知',
      selectFile: '选择文件',
      selectFromList: '从左侧文件列表中选择一个文件来开始阅读',
      selectFromListCollapsed: '点击左侧的按钮展开文件列表，然后选择一个文件来开始阅读',
      dragDropSupport: '支持 Markdown、PDF、EPUB、HTML 文件及包含这些文件的文件夹。',
      dragDropHint: '直接拖拽文件或文件夹到此窗口',
      releaseToOpen: '释放以打开',
      readSmarter: '更轻松地阅读，更快地理解。',
      fileLoadFailed: '文件加载失败',
      directoryLoadFailed: '文件夹打开失败',
      noMarkdownFiles: '该文件夹中没有找到支持的文件',
      noMatchingFiles: '未找到匹配的文件',
      processing: '正在处理文件...',
      cannotRefreshDragMode: '无法刷新拖拽的文件。请使用"打开文件夹"按钮打开目录以启用刷新功能。',
      recentItems: '最近打开',
      justNow: '刚刚',
      noRecentItems: '暂无最近打开的文件',
      clearRecent: '清除',
      openFailed: '打开失败，文件或文件夹可能已被移动或删除。',
      requiresElectron: '请在 Electron 桌面应用中打开 HyperRead。',
      selectPanel: '点击上方标签打开面板。',
      logoAlt: 'HyperRead 标志',
      tabSwitchFailed: '切换标签失败。',
      fileOpenFailed: '无法打开文件。',
      unsupportedDrop: '未找到支持的文件。请拖入 Markdown、PDF、EPUB、HTML 文件或包含这些文件的文件夹。',
      dropFailed: '无法打开拖入的文件或文件夹。',
      relativeLinkFailed: '无法跳转到“{path}”。请使用“打开文件”重新打开当前文档，以便解析相对链接。',
      linkFailed: '无法打开链接指向的文件“{path}”。',
      fileReadingUnavailable: '当前无法读取文件。'
    },
    tabs: {
      label: '文档标签',
      close: '关闭标签',
      closeOthers: '关闭其他标签',
      closeAll: '关闭全部标签'
    },
    refreshHint: {
      title: '重新加载文件',
      description: '请将文件夹重新拖入 HyperRead 以刷新文件列表。',
      folders: '之前拖入的文件夹',
      dropAgain: '将文件夹拖到这里',
      useOpenFolder: '也可以点击下方的“打开文件夹”。',
      later: '稍后处理'
    },
    placeholders: {
      searchFiles: '搜索文件...'
    }
  },
  file: {
    operations: {
      loading: '正在加载文件...',
      loaded: '文件加载成功',
      failed: '文件加载失败'
    },
    types: {
      markdown: 'Markdown 文件',
      directory: '文件夹',
      file: '文件'
    }
  },
  settings: {
    title: '设置',
    categories: {
      general: '通用设置',
      reading: '字体大小',
      language: '界面语言',
      shortcuts: '快捷键',
      defaultApps: '默认应用',
      plugins: '插件',
      aiAssistant: 'AI 助手',
      ai: 'API 配置',
      roles: '角色管理',
      history: '对话历史'
    },
    plugins: {
      title: '已安装插件',
      description: '请选择包含 manifest.json 和 main.js 的 ZIP 文件。',
      install: '安装插件',
      refresh: '刷新',
      empty: '尚未安装插件',
      emptyHint: '点击“安装插件”选择 ZIP 文件。',
      dialogTitle: '选择插件文件',
      dialogFilter: 'HyperRead 插件',
      installed: '已安装插件“{name}”。',
      installErrors: {
        failed: '无法安装插件，请检查 ZIP 文件后重试。',
        invalidManifest: '插件包中缺少有效的 manifest.json 文件。',
        missingId: 'manifest.json 中缺少 id 字段。',
        missingMain: 'manifest.json 中缺少 main 字段。',
        missingEntry: '插件包中缺少 manifest.json 指定的入口文件。'
      },
      author: '由 {author} 开发',
      enable: '启用',
      disable: '禁用',
      processing: '处理中…',
      uninstall: '卸载',
      uninstalling: '正在卸载…',
      confirmUninstall: '确定要卸载插件“{name}”吗？',
      uninstallFailed: '无法卸载插件“{name}”。',
      loadErrors: {
        entry: '无法读取插件入口文件。',
        invalid: '插件未导出 onload 函数。',
        details: '错误详情'
      },
      states: {
        DISCOVERED: '已安装',
        LOADING: '正在启用…',
        ACTIVE: '已启用',
        UNLOADING: '正在禁用…',
        DISABLED: '已禁用',
        ERRORED: '加载失败'
      }
    },
    reading: {
      fontSize: '字体大小',
      fontSizeDesc: '调整阅读时的字体大小',
      resetDefault: '重置默认',
      increase: '增大字体',
      decrease: '减小字体',
      contentWidth: '内容宽度',
      contentWidthDesc: '设置阅读内容区域的最大宽度',
      widthNarrow: '窄',
      widthMedium: '中等',
      widthWide: '宽',
      widthFull: '全屏',
      widthFullDesc: '无限制',
      primaryColor: '主配色',
      primaryColorDesc: '选择应用的主题配色方案',
      showDocumentTitle: '侧栏显示文档标题',
      showDocumentTitleDesc: '开启后，Markdown 文件会优先显示文档内的标题；其他格式仍显示文件名',
      colorCyan: '青色',
      colorBlue: '蓝色',
      colorPurple: '紫色',
      colorGreen: '绿色',
      colorOrange: '橙色',
      colorPink: '粉色'
    },
    language: {
      title: '界面语言',
      description: '选择应用程序的显示语言',
      current: '当前语言',
      names: {
        en: '英语',
        zh: '中文'
      }
    },
    defaultApps: {
      title: '默认打开方式',
      description: '将 HyperRead 设为 Markdown 和 PDF 文档的默认应用。',
      setButton: '设为默认',
      settingButton: '处理中…',
      alreadyDefault: '已是默认',
      refresh: '刷新状态',
      unsupported: '此设置仅支持 macOS。',
      devMode: '开发模式下只能查看当前设置。请安装正式版 HyperRead.app 后再更改默认应用。',
      unavailable: '当前环境不支持设置默认应用。',
      loadFailed: '无法读取默认应用设置。',
      success: '已将 HyperRead 设为默认应用。',
      failed: '无法将 HyperRead 设为默认应用。',
      statusOther: '当前使用 {handler}',
      statusUnknown: '未设置'
    },
    ai: {
      title: 'AI 配置',
      description: '配置 AI 助手设置',
      provider: 'AI 服务商',
      apiKey: 'API 密钥',
      apiKeyPlaceholder: '请输入您的 API 密钥',
      apiUrl: 'API 地址',
      apiUrlPlaceholder: '请输入 API 端点地址',
      model: 'AI 模型',
      modelPlaceholder: '选择或输入模型名称',
      testConnection: '测试连接',
      saveConfig: '保存配置',
      providerOptions: {
        openai: 'OpenAI',
        anthropic: 'Anthropic',
        custom: '自定义服务商'
      },
      status: {
        notConfigured: '未配置',
        configured: '已配置',
        testing: '正在测试连接...',
        success: '连接成功',
        failed: '连接失败'
      }
    },
    roles: {
      title: 'AI 角色管理',
      description: '创建和管理不同的 AI 角色，每个角色可以有独特的对话风格和专业领域',
      roleName: '角色名称',
      roleNamePlaceholder: '例如：翻译专家',
      roleDescription: '角色描述',
      roleDescriptionPlaceholder: '简短描述这个角色的特点',
      systemPrompt: '系统提示词',
      systemPromptPlaceholder: '定义 AI 的行为和专业领域...',
      addRole: '添加新角色',
      editRole: '编辑角色',
      deleteRole: '删除角色',
      saveRole: '保存',
      cancelEdit: '取消',
      defaultRole: '默认',
      cannotDeleteDefault: '默认角色不能删除',
      roleSaved: '角色配置已保存',
      saveFailed: '保存失败',
      switchedTo: '已切换到',
      selectRole: '选择角色',
      defaultRoles: {
        documentAssistant: {
          name: '文档助手',
          description: '通用文档分析助手，适合各类文档问答'
        },
        translator: {
          name: '翻译专家',
          description: '专业翻译助手，提供准确流畅的翻译'
        },
        summarizer: {
          name: '总结专家',
          description: '擅长提取关键信息，生成简洁的文档摘要'
        }
      }
    },
    history: {
      title: '对话历史',
      storageStatus: '存储状态',
      storageStatusDesc: '本地保存的对话历史信息',
      savedConversations: '保存的对话',
      storageSize: '存储大小',
      historyList: '对话历史',
      historyListDesc: '最近的文档对话记录',
      messages: '条消息',
      deleteConversation: '删除此对话历史',
      clearAll: '清空所有历史',
      clearAllConfirm: '确定要清空所有对话历史吗？此操作不可恢复。',
      clearAllAction: '确定清空',
      clearAllSuccess: '已清空所有对话历史',
      exportBackup: '导出备份',
      exportSuccess: '对话历史已导出',
      importHistory: '导入对话历史',
      importSuccess: '对话历史导入成功',
      importFailed: '导入失败，请检查文件格式',
      importError: '导入失败，文件格式错误',
      noHistory: '暂无对话历史',
      noHistoryDesc: '开始与文档对话后，历史记录会自动保存',
      aiConfig: '自定义 AI 服务配置',
      aiConfigDesc: '配置您的自定义 AI API 服务'
    }
  },
  app: {
    name: 'HyperRead',
    subtitle: '更轻松地阅读，更快地理解。'
  },
  about: {
    title: '关于 HyperRead',
    logo: 'HyperRead 标志',
    web: '网页版',
    copyLink: '复制 {site} 链接（{url}）',
    copiedLink: '已复制 {site} 链接',
    copyright: '© 2025 theJoven。保留所有权利。',
    description: '现代化的文档阅读器，支持 Markdown、PDF、EPUB、HTML',
    version: '版本',
    author: '作者',
    license: '许可证',
    website: '官方网站',
    feedback: '反馈建议',
    appInfo: '应用信息',
    platform: '平台',
    features: '主要特性',
    featureList: {
      dragDrop: '支持 Markdown、PDF、EPUB、HTML 文件',
      fileTree: '完整目录浏览和文件树',
      charts: 'Mermaid 图表和代码高亮',
      themes: '浅色/深色主题切换',
      multiLang: '多语言支持',
      macOS: 'macOS 原生界面风格'
    }
  },
  viewers: {
    pdfLoading: '正在加载 PDF…',
    openFile: '打开文件 {path}',
    unavailableLink: '此链接在单文件模式下不可用',
    toc: {
      title: '目录',
      label: '文档目录',
      close: '关闭目录',
      expand: '展开目录',
      collapse: '收起目录'
    },
    image: {
      preview: '点击查看大图',
      fullscreen: '全屏查看图片',
      loading: '正在加载图片…',
      failed: '图片加载失败',
      unavailable: '图片来源不可用。',
      notFound: '找不到图片文件 {path}。',
      unsupported: '不支持的图片格式',
      displayFailed: '无法显示图片。',
      retry: '重试'
    }
  },
  mermaid: {
    label: 'Mermaid 图表',
    loading: '正在加载图表…',
    rendering: '正在渲染 Mermaid 图表…',
    failed: 'Mermaid 图表渲染失败',
    unknownError: '渲染图表时发生未知错误。',
    fullscreen: '全屏查看图表',
    closeFullscreen: '关闭全屏',
    enableDrag: '开启拖拽模式',
    disableDrag: '关闭拖拽模式',
    zoomIn: '放大',
    zoomOut: '缩小',
    resetZoom: '重置缩放和位置',
    resetPosition: '回到原点',
    drag: '拖拽',
    zoom: '缩放'
  },
  aiSidebar: {
    title: 'AI 助手',
    placeholders: {
      input: '输入问题...',
      inputDisabled: '请先配置 AI 服务',
      longDocProcessing: '长文档处理中...'
    },
    buttons: {
      configure: '配置',
      clearChat: '清空对话',
      send: '发送'
    },
    tooltips: {
      configureAi: '配置 AI',
      clearChat: '清空对话',
      close: '关闭'
    },
    status: {
      configured: '已配置',
      longDocSupport: '长文档支持',
      processing: '长文档处理中',
      thinking: '思考中',
      enterToSend: 'Enter 发送',
      shiftEnterForNewLine: 'Shift+Enter 换行'
    },
    messages: {
      startConversation: '开始对话',
      analysisReady: '正在分析 "{fileName}"，问我相关问题。',
      analysisReadyWithHistory: '正在分析 "{fileName}"，问我相关问题。已恢复历史对话。',
      generalAssistant: '我可以帮助您分析文档内容和回答问题。',
      errorPrefix: '抱歉，AI 服务出现错误：',
      errorNetwork: '。请检查您的网络连接和 AI 配置。',
      longDocDetected: '📄 检测到长文档 ({size}k字符)，正在分段处理...',
      longDocChunks: '🔄 已分成 {count} 个片段，开始并行处理...',
      longDocProgress: '⚡ 处理进度: {completed}/{total} (正在处理第{current}部分)',
      longDocFailed: '❌ 长文档处理失败：',
      needConfiguration: '需要配置 AI 服务'
    },
    suggestions: {
      title: '建议问题：',
      whatIsThis: '这个文档讲什么？',
      summarize: '总结一下要点',
      analyzeStructure: '分析文档结构',
      extractKeyInfo: '提取关键信息',
      explainConcept: '解释这个概念',
      summarizeLongDoc: '📄 总结这个长文档',
      analyzeLongDocStructure: '🔍 分析文档结构',
      extractLongDocKeyInfo: '📋 提取关键信息',
      whatDoesLongDocSay: '💡 这个文档讲什么？'
    }
  },
  search: {
    panel: '搜索面板',
    query: '搜索内容',
    previousMatch: '上一个匹配项',
    nextMatch: '下一个匹配项',
    results: '搜索结果',
    resultAtLine: '第 {line} 行的搜索结果',
    line: '第 {line} 行',
    elapsed: '{time} 毫秒',
    placeholder: '搜索文档内容...',
    close: '关闭搜索',
    noResults: '未找到匹配结果',
    resultCount: '{current}/{total} 个结果',
    modes: {
      document: '文档搜索',
      global: '全局搜索'
    },
    placeholders: {
      document: '在文档中搜索...',
      global: '在所有文件中搜索...'
    },
    actions: {
      close: '关闭',
      next: '下一个',
      previous: '上一个',
      select: '选择',
      indexDirectory: '索引目录'
    },
    status: {
      indexing: '正在索引...',
      error: '错误',
      searching: '搜索中...',
      noResultsFound: '无结果',
      oneResult: '1 项结果',
      resultsCount: '{count} 项结果',
      enterSearchTerm: '输入搜索内容'
    },
    messages: {
      noResults: '未找到匹配结果',
      needIndex: '请先索引目录',
      noMatchesFound: '未找到匹配项',
      tryDifferentTerms: '尝试不同的搜索词或搜索选项',
      startSearching: '开始搜索文档'
    },
    shortcuts: {
      next: '下一个',
      previous: '上一个',
      close: '关闭',
      select: '选择',
      switchMode: '切换模式',
      nextHint: '下一个 (Enter)',
      previousHint: '上一个 (Shift+Enter)'
    },
    options: {
      title: '搜索选项',
      caseSensitive: '区分大小写',
      wholeWord: '全词匹配',
      wholeWordShort: '词',
      regex: '正则表达式'
    }
  },
  tableOfContents: {
    placeholder: '搜索目录...',
    clearSearch: '清除搜索',
    collapse: '收起目录',
    openToc: '打开目录',
    expandToc: '展开目录',
    noMatchingItems: '未找到匹配的目录项',
    tryOtherKeywords: '尝试使用其他关键词',
    noToc: '暂无目录',
    jumpTo: '跳转到',
    itemsCount: '{count}项'
  },
  shortcuts: {
    title: '快捷键设置',
    description: '自定义各种操作的快捷键',
    search: '搜索',
    searchPlaceholder: '搜索快捷键...',
    category: '分类',
    action: '操作',
    keys: '按键',
    status: '状态',
    enabled: '已启用',
    disabled: '已禁用',
    enable: '启用快捷键',
    disable: '禁用快捷键',
    modified: '已修改',
    space: '空格',
    edit: '编辑',
    reset: '重置',
    resetAll: '全部重置为默认',
    export: '导出配置',
    import: '导入配置',
    recording: '录制中',
    pressKeys: '按下组合键...',
    recordingHint: '也可以快速按两次同一个修饰键。',
    cancel: '取消',
    confirm: '确认',
    conflict: '冲突',
    conflictTitle: '检测到快捷键冲突',
    conflictMessage: '此组合键已被分配给其他操作',
    override: '覆盖',
    keepBoth: '保留两者',
    conflictResolution: '冲突解决',
    newKeys: '新按键',
    existingKeys: '当前按键',
    overrideDescription: '选择“覆盖”会将这组按键用于新操作，并禁用冲突的快捷键。',
    cancelDescription: '选择“取消”会保留原有快捷键，并返回录制界面。',
    currentShortcut: '当前快捷键',
    conflictingShortcut: '冲突的快捷键',
    suggestions: '建议',
    noConflict: '无冲突',
    categories: {
      general: '通用',
      navigation: '导航',
      editor: '编辑器',
      search: '搜索',
      view: '视图',
      reading: '阅读',
      system: '系统',
      ai: 'AI 助手',
      window: '窗口'
    },
    actions: {
      openFile: '打开文件',
      openFolder: '打开文件夹',
      settings: '打开设置',
      closeWindow: '关闭窗口',
      quitApp: '退出应用',
      nextFile: '下一个文件',
      prevFile: '上一个文件',
      goBack: '后退',
      goForward: '前进',
      searchDocument: '文档内搜索',
      searchGlobal: '全局搜索',
      nextResult: '下一个搜索结果',
      prevResult: '上一个搜索结果',
      toggleSidebar: '切换侧边栏',
      toggleAi: '切换 AI 助手',
      toggleTheme: '切换主题',
      zoomIn: '放大',
      zoomOut: '缩小',
      resetZoom: '重置字号',
      increaseFont: '增大字号',
      decreaseFont: '减小字号',
      searchOpen: '打开搜索',
      searchClose: '关闭搜索',
      searchNext: '下一个搜索结果',
      searchPrev: '上一个搜索结果',
      prevPage: '上一页',
      nextPage: '下一页',
      prevPageK: '上一页 (K)',
      nextPageJ: '下一页 (J)',
      prevPageSpace: '上一页 (Shift+空格)',
      nextPageSpace: '下一页 (空格)',
      firstPage: '跳到首页',
      lastPage: '跳到末页'
    },
    messages: {
      resetAllConfirm: '确定要将所有快捷键重置为默认值吗？',
      resetSuccess: '快捷键重置成功',
      exportSuccess: '配置导出成功',
      importSuccess: '配置导入成功',
      importFailed: '导入配置失败，请检查文件格式',
      conflictDetected: '检测到与现有快捷键冲突',
      noShortcuts: '此分类下没有快捷键'
    }
  },
  help: {
    title: '使用帮助',
    subtitle: '快速掌握打开、阅读、搜索、插件和快捷键',
    buttonText: '使用帮助',
    navTitle: 'HyperRead 指南',
    navDescription: '按你的当前任务选择主题，右侧会显示对应步骤和常用操作。',
    highlights: {
      formats: '支持格式',
      workflow: '阅读流程',
      workflowValue: '打开、阅读、检索、扩展',
      customizable: '可自定义',
      customizableValue: '主题、宽度、快捷键'
    },
    tags: {
      singleFile: '单文件',
      folder: '文件夹',
      theme: '主题',
      readingWidth: '阅读宽度',
      recent: '最近打开',
      tabs: '标签页',
      dragDrop: '拖拽',
      fileTree: '文件树',
      filter: '筛选',
      codeHighlight: '代码高亮',
      progress: '阅读进度',
      doubleShift: '双击 Shift',
      index: '索引',
      enable: '启用',
      disable: '停用',
      uninstall: '卸载',
      toolbar: '工具栏',
      sidebar: '侧边栏',
      viewer: '查看器',
      localData: '本地数据',
      settings: '设置项',
      rightPanel: '右侧面板',
      pluginPanel: '插件面板',
      currentDocument: '当前文档',
      summary: '总结',
      translation: '翻译',
      extraction: '提取'
    },
    sections: {
      gettingStarted: '快速开始',
      fileManagement: '文件管理',
      reading: '阅读功能',
      search: '搜索功能',
      plugins: '插件扩展',
      aiAssistant: 'AI 助手',
      shortcuts: '快捷键'
    },
    sectionSummaries: {
      gettingStarted: '从打开第一个文档开始',
      fileManagement: '文件树、格式和标签页',
      reading: '主题、排版和阅读体验',
      search: '文档内和文件列表检索',
      plugins: '安装和管理扩展能力',
      aiAssistant: '使用右侧助手面板',
      shortcuts: '高频按键速查'
    },
    gettingStarted: {
      title: '快速开始使用 HyperRead',
      description: '从一个文件或一个文件夹进入阅读，再按自己的习惯调整界面。',
      step1: {
        title: '打开单个文档',
        description: '点击顶部工具栏的“打开文件”，或使用快捷键 Cmd/Ctrl + O，适合临时查看一个 Markdown、PDF、EPUB 或 HTML 文件。'
      },
      step2: {
        title: '打开整个文件夹',
        description: '使用“打开文件夹”或 Cmd/Ctrl + Shift + O 进入文件夹模式，左侧会显示可筛选的文件树，适合阅读一组文档。'
      },
      step3: {
        title: '调整阅读环境',
        description: '在设置中选择字体大小、内容宽度和主配色，也可以用主题按钮在浅色和深色界面之间切换。'
      },
      step4: {
        title: '从最近打开继续',
        description: '首页会保留最近打开的文档和文件夹；阅读多个文件时，顶部标签页可以帮助你快速切换上下文。'
      }
    },
    fileManagement: {
      title: '文件管理功能',
      description: '围绕“快速打开、快速定位、快速切换”组织本地文档。',
      dragDrop: {
        title: '拖拽打开',
        description: '将文件或文件夹直接拖到窗口中即可打开。拖拽文件适合临时阅读，拖拽文件夹适合进入完整目录浏览。'
      },
      folderMode: {
        title: '文件夹模式',
        description: '打开文件夹后，左侧文件树会保留目录层级，并提供文件名搜索，适合在大型文档库中定位目标文件。'
      },
      supportedFormats: {
        title: '支持的格式',
        description: 'Markdown 支持 GFM、代码高亮和 Mermaid；PDF 使用独立查看器；EPUB 支持分页阅读；HTML 会在沙盒查看器中预览。'
      },
      recentAndTabs: {
        title: '最近打开与标签页',
        description: '首页可继续最近访问的项目；打开多个文档后，顶部标签页用于切换、关闭或整理当前阅读队列。'
      }
    },
    reading: {
      title: '阅读功能',
      description: '让文档尽量少打扰你，把注意力留给内容本身。',
      markdown: {
        title: 'Markdown 增强阅读',
        description: 'Markdown 文档支持表格、任务列表、代码高亮、内嵌图片和 Mermaid 图表，适合阅读技术文档与项目说明。'
      },
      fontSize: {
        title: '字体大小调整',
        description: '在设置中调整 12-24px 的阅读字号，也可以用 Cmd/Ctrl + =、Cmd/Ctrl + - 和 Cmd/Ctrl + 0 快速缩放或重置。'
      },
      contentWidth: {
        title: '内容宽度',
        description: '窄、中等、宽、全屏四种宽度适合不同屏幕和文档类型。长段落通常适合较窄宽度，表格或代码适合更宽。'
      },
      sidebar: {
        title: '侧边栏调整',
        description: '拖动侧边栏边缘调整宽度（200-600px），双击边缘可以快速展开/收起。点击展开按钮也可以切换侧边栏。'
      },
      themeAndSidebar: {
        title: '主题与侧边栏',
        description: '使用主题按钮或快捷键切换明暗主题；用 Cmd/Ctrl + B 或工具栏按钮折叠侧边栏，给正文留出更多空间。'
      },
      epubPdf: {
        title: 'EPUB 与 PDF 阅读',
        description: 'EPUB 支持上一页、下一页和继续阅读；PDF 查看器提供缩放、旋转和页码导航，适合论文或扫描件。'
      }
    },
    search: {
      title: '搜索功能',
      description: '在当前文档、文件列表和文件夹内容之间快速定位信息。',
      inDocument: {
        title: '文档内搜索',
        description: '连续按两次 Shift 打开搜索面板。搜索结果支持 Enter 跳转下一项、Shift + Enter 跳转上一项。'
      },
      inSidebar: {
        title: '文件名搜索',
        description: '在左侧文件列表中输入关键词即可筛选文件名，适合在文件夹模式下快速缩小范围。'
      },
      options: {
        title: '搜索选项',
        description: '搜索面板提供区分大小写、全词匹配和正则表达式选项，适合从简单关键词逐步收窄到精确匹配。'
      },
      global: {
        title: '全文索引',
        description: '打开文件夹后，可以对目录内容建立索引并进行全局搜索，用于跨文档查找同一概念或关键词。'
      }
    },
    plugins: {
      title: '插件扩展',
      description: '通过插件为 HyperRead 增加工具栏按钮、侧边栏面板、查看器和设置项。',
      install: {
        title: '安装插件',
        description: '进入设置里的“插件”，选择插件 zip 包安装。插件包需要包含 manifest.json 和入口 main.js。'
      },
      manage: {
        title: '启用、停用和卸载',
        description: '已安装插件会显示在插件设置页中，你可以按需启用、停用、刷新或卸载，不必重启整个应用。'
      },
      ui: {
        title: '插件能添加什么',
        description: '插件可以注册工具栏按钮、右侧面板、状态栏内容、设置面板，也可以为特定文件扩展名提供自定义查看器。'
      },
      safety: {
        title: '数据和设置',
        description: '插件数据保存在本地插件数据目录中。安装不熟悉的插件前，建议确认来源和权限边界。'
      }
    },
    aiAssistant: {
      title: 'AI 助手功能',
      description: '右侧面板可承载 AI 助手或由插件注册的阅读辅助工具。',
      setup: {
        title: '打开右侧助手面板',
        description: '点击右上角的助手入口展开右侧面板。若插件注册了助手面板，也会在这里作为标签出现。'
      },
      usage: {
        title: '使用 AI 助手',
        description: '使用 Cmd/Ctrl + Shift + A 可以切换助手面板。打开文档后，助手可以围绕当前内容做总结、解释、翻译或信息提取。'
      },
      context: {
        title: '围绕当前文档提问',
        description: '先打开目标文档，再向助手提出具体问题。对于较长文档，优先询问范围明确的问题，例如“总结第二节”或“提取 API 参数”。'
      },
      roles: {
        title: '角色管理',
        description: '在设置中创建不同的 AI 角色（翻译专家、总结专家等），每个角色有独特的对话风格和专业领域。'
      }
    },
    shortcuts: {
      title: '常用快捷键',
      description: '使用快捷键提高效率，所有快捷键均可在设置中自定义。',
      general: '通用快捷键',
      epubReading: 'EPUB 阅读快捷键',
      groups: {
        navigation: '导航与文件',
        viewSearch: '搜索与视图',
        reading: '阅读显示',
        epub: 'EPUB/PDF 翻页'
      },
      list: {
        openFile: '打开文件',
        openFolder: '打开文件夹',
        refresh: '刷新文件列表',
        search: '打开搜索面板',
        nextResult: '下一个搜索结果',
        prevResult: '上一个搜索结果',
        aiAssistant: '打开 AI 助手',
        settings: '打开设置',
        toggleSidebar: '切换侧边栏',
        increaseFontSize: '增大字体',
        decreaseFontSize: '减小字体',
        resetFontSize: '重置字体大小',
        toggleTheme: '切换主题',
        prevPage: '上一页',
        nextPage: '下一页',
        prevPageVim: '上一页 (Vim 风格)',
        nextPageVim: '下一页 (Vim 风格)',
        prevPageSpace: '上一页',
        nextPageSpace: '下一页',
        firstPage: '跳到首页',
        lastPage: '跳到末页'
      }
    }
  },
  epub: {
    previousPage: '上一页',
    nextPage: '下一页',
    loading: '正在加载 EPUB…',
    paginating: '正在计算页码，大型书籍可能需要几秒钟。',
    adjusting: '正在调整布局…',
    errorTitle: '无法打开 EPUB',
    errors: {
      emptyPath: 'EPUB 文件路径为空。',
      noContainer: '阅读器不可用。',
      unreadable: '无法读取文件或解码 EPUB 数据。',
      failed: '无法加载此文件。'
    },
    fileName: '文件名',
    filePath: '文件路径',
    reload: '重新加载',
    resumeReading: {
      title: '继续阅读',
      subtitle: '检测到上次阅读进度',
      message: '是否跳转到上次阅读的位置？',
      continue: '继续阅读',
      startOver: '从头开始',
      page: '页',
      pages: '页',
      progress: '进度'
    }
  }
}
