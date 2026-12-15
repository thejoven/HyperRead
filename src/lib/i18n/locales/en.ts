export const en = {
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    save: 'Save',
    close: 'Close',
    reset: 'Reset',
    loading: 'Loading...',
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Information',
    all: 'All',
    delete: 'Delete',
    export: 'Export',
    import: 'Import'
  },
  ui: {
    buttons: {
      openFile: 'Open File',
      openFolder: 'Open Folder',
      settings: 'Settings',
      about: 'About',
      expandSidebar: 'Expand Sidebar',
      collapseSidebar: 'Collapse Sidebar',
      expandRightSidebar: 'Expand right sidebar',
      collapseRightSidebar: 'Collapse right sidebar',
      reloadPage: 'Reload',
      toggleTheme: 'Toggle Theme',
      refreshFiles: 'Refresh file list',
      resizeSidebar: 'Drag to resize sidebar',
      close: 'Close',
      home: 'Home'
    },
    messages: {
      notifications: 'Notifications',
      selectFile: 'Select File',
      selectFromList: 'Select a file from the left file list to start reading',
      selectFromListCollapsed: 'Click the button on the left to expand the file list, then select a file to start reading',
      dragDropSupport: 'Drop Markdown, PDF, EPUB or HTML files, or a folder containing them.',
      dragDropHint: 'Drag and drop files or folders directly to this window',
      releaseToOpen: 'Release to Open',
      readSmarter: 'Read smarter. Read faster.',
      fileLoadFailed: 'Failed to load file',
      directoryLoadFailed: 'Failed to open directory',
      noMarkdownFiles: 'No supported files found in this folder',
      noMatchingFiles: 'No matching files found',
      processing: 'Processing files...',
      cannotRefreshDragMode: 'Cannot refresh files from drag-drop operation. Please open a directory using the "Open Folder" button to enable refresh functionality.',
      recentItems: 'Recently Opened',
      justNow: 'Just now',
      noRecentItems: 'No recently opened files',
      clearRecent: 'Clear',
      openFailed: 'Could not open this item. It may have been moved or deleted.',
      requiresElectron: 'Open HyperRead in the Electron desktop app to continue.',
      selectPanel: 'Select a tab above to open a panel.',
      logoAlt: 'HyperRead logo',
      tabSwitchFailed: 'Could not switch tabs.',
      fileOpenFailed: 'Could not open the file.',
      unsupportedDrop: 'No supported files found. Drop Markdown, PDF, EPUB or HTML files, or a folder containing them.',
      dropFailed: 'Could not open the dropped items.',
      relativeLinkFailed: 'Could not follow the link to “{path}”. Use Open File to reopen this document so HyperRead can resolve relative links.',
      linkFailed: 'Could not open the linked file “{path}”.',
      fileReadingUnavailable: 'File access is unavailable.'
    },
    tabs: {
      label: 'Document tabs',
      close: 'Close tab',
      closeOthers: 'Close other tabs',
      closeAll: 'Close all tabs'
    },
    refreshHint: {
      title: 'Reload files',
      description: 'To refresh the file list, drop the folder into HyperRead again.',
      folders: 'Previously dropped folders',
      dropAgain: 'Drop the folder here',
      useOpenFolder: 'Or select Open Folder below.',
      later: 'Not now'
    },
    placeholders: {
      searchFiles: 'Search files...'
    }
  },
  file: {
    operations: {
      loading: 'Loading file...',
      loaded: 'File loaded successfully',
      failed: 'Failed to load file'
    },
    types: {
      markdown: 'Markdown File',
      directory: 'Directory',
      file: 'File'
    }
  },
  settings: {
    title: 'Settings',
    categories: {
      general: 'General',
      reading: 'Font Size',
      language: 'Language',
      shortcuts: 'Shortcuts',
      defaultApps: 'Default App',
      plugins: 'Plugins',
      aiAssistant: 'AI Assistant',
      ai: 'API Configuration',
      roles: 'Role Management',
      history: 'Conversation History'
    },
    plugins: {
      title: 'Installed Plugins',
      description: 'Choose a ZIP file containing manifest.json and main.js.',
      install: 'Install Plugin',
      refresh: 'Refresh',
      empty: 'No plugins installed',
      emptyHint: 'Click “Install Plugin” to choose a ZIP file.',
      dialogTitle: 'Choose a Plugin File',
      dialogFilter: 'HyperRead Plugins',
      installed: 'Installed “{name}”.',
      installErrors: {
        failed: 'Could not install the plugin. Check the ZIP file and try again.',
        invalidManifest: 'The plugin package needs a valid manifest.json file.',
        missingId: 'The id field is missing from manifest.json.',
        missingMain: 'The main field is missing from manifest.json.',
        missingEntry: 'The entry file specified in manifest.json is missing.'
      },
      author: 'By {author}',
      enable: 'Enable',
      disable: 'Disable',
      processing: 'Working…',
      uninstall: 'Uninstall',
      uninstalling: 'Uninstalling…',
      confirmUninstall: 'Uninstall “{name}”?',
      uninstallFailed: 'Could not uninstall “{name}”.',
      loadErrors: {
        entry: 'Could not read the plugin’s entry file.',
        invalid: 'The plugin does not export an onload function.',
        details: 'Error details'
      },
      states: {
        DISCOVERED: 'Installed',
        LOADING: 'Enabling…',
        ACTIVE: 'Enabled',
        UNLOADING: 'Disabling…',
        DISABLED: 'Disabled',
        ERRORED: 'Failed to load'
      }
    },
    reading: {
      fontSize: 'Font Size',
      fontSizeDesc: 'Adjust the font size for reading',
      resetDefault: 'Reset to Default',
      increase: 'Increase Font',
      decrease: 'Decrease Font',
      contentWidth: 'Content Width',
      contentWidthDesc: 'Set the maximum width of the reading content area',
      widthNarrow: 'Narrow',
      widthMedium: 'Medium',
      widthWide: 'Wide',
      widthFull: 'Full',
      widthFullDesc: 'Unlimited',
      primaryColor: 'Primary Color',
      primaryColorDesc: 'Choose the primary color scheme for the app',
      showDocumentTitle: 'Show Document Title in Sidebar',
      showDocumentTitleDesc: 'When enabled, Markdown files use their document title; other formats still show file names',
      colorCyan: 'Cyan',
      colorBlue: 'Blue',
      colorPurple: 'Purple',
      colorGreen: 'Green',
      colorOrange: 'Orange',
      colorPink: 'Pink'
    },
    language: {
      title: 'Interface Language',
      description: 'Choose the display language for the application',
      current: 'Current Language',
      names: {
        en: 'English',
        zh: 'Chinese'
      }
    },
    defaultApps: {
      title: 'Default Document App',
      description: 'Set HyperRead as the default app for Markdown and PDF documents.',
      setButton: 'Set as Default',
      settingButton: 'Working…',
      alreadyDefault: 'Already Default',
      refresh: 'Refresh Status',
      unsupported: 'This setting is only available on macOS.',
      devMode: 'You can check the current settings in development mode. Install HyperRead.app to change them.',
      unavailable: 'Default app settings are unavailable in this environment.',
      loadFailed: 'Could not check the default document app.',
      success: 'HyperRead is now the default document app.',
      failed: 'Could not set HyperRead as the default document app.',
      statusOther: 'Currently {handler}',
      statusUnknown: 'Not set'
    },
    ai: {
      title: 'AI Configuration',
      description: 'Configure AI assistant settings',
      provider: 'AI Provider',
      apiKey: 'API Key',
      apiKeyPlaceholder: 'Enter your API key',
      apiUrl: 'API URL',
      apiUrlPlaceholder: 'Enter API endpoint URL',
      model: 'AI Model',
      modelPlaceholder: 'Select or enter model name',
      testConnection: 'Test Connection',
      saveConfig: 'Save Configuration',
      providerOptions: {
        openai: 'OpenAI',
        anthropic: 'Anthropic',
        custom: 'Custom Provider'
      },
      status: {
        notConfigured: 'Not configured',
        configured: 'Configured',
        testing: 'Testing connection...',
        success: 'Connection successful',
        failed: 'Connection failed'
      }
    },
    roles: {
      title: 'AI Role Management',
      description: 'Create and manage different AI roles, each with unique conversation styles and expertise',
      roleName: 'Role Name',
      roleNamePlaceholder: 'e.g., Translation Expert',
      roleDescription: 'Role Description',
      roleDescriptionPlaceholder: 'Brief description of the role characteristics',
      systemPrompt: 'System Prompt',
      systemPromptPlaceholder: 'Define AI behavior and expertise area...',
      addRole: 'Add New Role',
      editRole: 'Edit Role',
      deleteRole: 'Delete Role',
      saveRole: 'Save',
      cancelEdit: 'Cancel',
      defaultRole: 'Default',
      cannotDeleteDefault: 'Cannot delete default role',
      roleSaved: 'Role configuration saved',
      saveFailed: 'Save failed',
      switchedTo: 'Switched to',
      selectRole: 'Select Role',
      defaultRoles: {
        documentAssistant: {
          name: 'Document Assistant',
          description: 'General document analysis assistant for various document Q&A'
        },
        translator: {
          name: 'Translation Expert',
          description: 'Professional translation assistant providing accurate and fluent translations'
        },
        summarizer: {
          name: 'Summarization Expert',
          description: 'Skilled at extracting key information and generating concise document summaries'
        }
      }
    },
    history: {
      title: 'Conversation History',
      storageStatus: 'Storage Status',
      storageStatusDesc: 'Information about locally saved conversation history',
      savedConversations: 'Saved Conversations',
      storageSize: 'Storage Size',
      historyList: 'Conversation History',
      historyListDesc: 'Recent document conversation records',
      messages: 'messages',
      deleteConversation: 'Delete this conversation history',
      clearAll: 'Clear All History',
      clearAllConfirm: 'Are you sure you want to clear all conversation history? This action cannot be undone.',
      clearAllAction: 'Confirm Clear',
      clearAllSuccess: 'All conversation history cleared',
      exportBackup: 'Export Backup',
      exportSuccess: 'Conversation history exported',
      importHistory: 'Import Conversation History',
      importSuccess: 'Conversation history imported successfully',
      importFailed: 'Import failed, please check the file format',
      importError: 'Import failed, file format error',
      noHistory: 'No conversation history',
      noHistoryDesc: 'History will be automatically saved after you start chatting with documents',
      aiConfig: 'Custom AI Service Configuration',
      aiConfigDesc: 'Configure your custom AI API service'
    }
  },
  app: {
    name: 'HyperRead',
    subtitle: 'Read smarter. Read faster.'
  },
  about: {
    title: 'About HyperRead',
    logo: 'HyperRead logo',
    web: 'Web',
    copyLink: 'Copy the {site} link ({url})',
    copiedLink: 'Copied the {site} link',
    copyright: '© 2025 theJoven. All rights reserved.',
    description: 'A modern document reader supporting Markdown, PDF, EPUB, and HTML',
    version: 'Version',
    author: 'Author',
    license: 'License',
    website: 'Website',
    feedback: 'Feedback',
    appInfo: 'Application Info',
    platform: 'Platform',
    features: 'Key Features',
    featureList: {
      dragDrop: 'Supports Markdown, PDF, EPUB, and HTML files',
      fileTree: 'Complete directory browsing and file tree',
      charts: 'Mermaid charts and code highlighting',
      themes: 'Light/dark theme switching',
      multiLang: 'Multi-language support',
      macOS: 'Native macOS interface style'
    }
  },
  viewers: {
    pdfLoading: 'Loading PDF…',
    openFile: 'Open {path}',
    unavailableLink: 'This link is unavailable in single-file mode.',
    toc: {
      title: 'Contents',
      label: 'Table of Contents',
      close: 'Close Table of Contents',
      expand: 'Expand Table of Contents',
      collapse: 'Collapse Table of Contents'
    },
    image: {
      preview: 'Click to enlarge',
      fullscreen: 'View Image in Fullscreen',
      loading: 'Loading image…',
      failed: 'Could not load the image',
      unavailable: 'The image source is unavailable.',
      notFound: 'The image file could not be found at {path}.',
      unsupported: 'Unsupported image format',
      displayFailed: 'The image could not be displayed.',
      retry: 'Retry'
    }
  },
  mermaid: {
    label: 'Mermaid diagram',
    loading: 'Loading diagram…',
    rendering: 'Rendering Mermaid diagram…',
    failed: 'Could not render the Mermaid diagram',
    unknownError: 'An unknown rendering error occurred.',
    fullscreen: 'View Chart in Fullscreen',
    closeFullscreen: 'Close Fullscreen',
    enableDrag: 'Enable Drag Mode',
    disableDrag: 'Disable Drag Mode',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetZoom: 'Reset Zoom and Position',
    resetPosition: 'Reset to Center',
    drag: 'Drag',
    zoom: 'Zoom'
  },
  aiSidebar: {
    title: 'AI Assistant',
    placeholders: {
      input: 'Ask a question...',
      inputDisabled: 'Please configure AI service first',
      longDocProcessing: 'Processing long document...'
    },
    buttons: {
      configure: 'Configure',
      clearChat: 'Clear Chat',
      send: 'Send'
    },
    tooltips: {
      configureAi: 'Configure AI',
      clearChat: 'Clear Chat',
      close: 'Close'
    },
    status: {
      configured: 'Configured',
      longDocSupport: 'Long document support',
      processing: 'Processing long document',
      thinking: 'Thinking',
      enterToSend: 'Enter to send',
      shiftEnterForNewLine: 'Shift+Enter for new line'
    },
    messages: {
      startConversation: 'Start Conversation',
      analysisReady: 'Analyzing "{fileName}", ask me questions about it.',
      analysisReadyWithHistory: 'Analyzing "{fileName}", ask me questions about it. Conversation history restored.',
      generalAssistant: 'I can help you analyze document content and answer questions.',
      errorPrefix: 'Sorry, AI service error:',
      errorNetwork: '. Please check your network connection and AI configuration.',
      longDocDetected: '📄 Long document detected ({size}k characters), processing in chunks...',
      longDocChunks: '🔄 Split into {count} chunks, starting parallel processing...',
      longDocProgress: '⚡ Progress: {completed}/{total} (processing part {current})',
      longDocFailed: '❌ Long document processing failed:',
      needConfiguration: 'AI service configuration required'
    },
    suggestions: {
      title: 'Suggested Questions:',
      whatIsThis: 'What does this document say?',
      summarize: 'Summarize the key points',
      analyzeStructure: 'Analyze document structure',
      extractKeyInfo: 'Extract key information',
      explainConcept: 'Explain this concept',
      summarizeLongDoc: '📄 Summarize this long document',
      analyzeLongDocStructure: '🔍 Analyze document structure',
      extractLongDocKeyInfo: '📋 Extract key information',
      whatDoesLongDocSay: '💡 What does this document say?'
    }
  },
  search: {
    panel: 'Search panel',
    query: 'Search query',
    previousMatch: 'Previous match',
    nextMatch: 'Next match',
    results: 'Search results',
    resultAtLine: 'Search result at line {line}',
    line: 'Line {line}',
    elapsed: '{time} ms',
    placeholder: 'Search document content...',
    close: 'Close search',
    noResults: 'No results found',
    resultCount: '{current}/{total} results',
    modes: {
      document: 'Document',
      global: 'Global'
    },
    placeholders: {
      document: 'Search in document...',
      global: 'Search across all files...'
    },
    actions: {
      close: 'Close',
      next: 'Next',
      previous: 'Previous',
      select: 'Select',
      indexDirectory: 'Index Directory'
    },
    status: {
      indexing: 'Indexing...',
      error: 'Error',
      searching: 'Searching...',
      noResultsFound: 'No results',
      oneResult: '1 result',
      resultsCount: '{count} results',
      enterSearchTerm: 'Enter search term'
    },
    messages: {
      noResults: 'No results found',
      needIndex: 'Please index the directory first',
      noMatchesFound: 'No matches found',
      tryDifferentTerms: 'Try different search terms or options',
      startSearching: 'Start searching document'
    },
    shortcuts: {
      next: 'Next',
      previous: 'Previous',
      close: 'Close',
      select: 'Select',
      switchMode: 'Switch Mode',
      nextHint: 'Next (Enter)',
      previousHint: 'Previous (Shift+Enter)'
    },
    options: {
      title: 'Search Options',
      caseSensitive: 'Case Sensitive',
      wholeWord: 'Whole Word',
      wholeWordShort: 'Word',
      regex: 'Regular Expression'
    }
  },
  tableOfContents: {
    placeholder: 'Search table of contents...',
    clearSearch: 'Clear search',
    collapse: 'Collapse',
    openToc: 'Open table of contents',
    expandToc: 'Expand table of contents',
    noMatchingItems: 'No matching items found',
    tryOtherKeywords: 'Try other keywords',
    noToc: 'No table of contents',
    jumpTo: 'Jump to',
    itemsCount: '{count} items'
  },
  shortcuts: {
    title: 'Keyboard Shortcuts',
    description: 'Customize keyboard shortcuts for various actions',
    search: 'Search',
    searchPlaceholder: 'Search shortcuts...',
    category: 'Category',
    action: 'Action',
    keys: 'Keys',
    status: 'Status',
    enabled: 'Enabled',
    disabled: 'Disabled',
    enable: 'Enable Shortcut',
    disable: 'Disable Shortcut',
    modified: 'Modified',
    space: 'Space',
    edit: 'Edit',
    reset: 'Reset',
    resetAll: 'Reset All to Defaults',
    export: 'Export Configuration',
    import: 'Import Configuration',
    recording: 'Recording',
    pressKeys: 'Press key combination...',
    recordingHint: 'You can also press the same modifier key twice.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    conflict: 'Conflict',
    conflictTitle: 'Shortcut Conflict Detected',
    conflictMessage: 'This key combination is already assigned to another action',
    override: 'Override',
    keepBoth: 'Keep Both',
    conflictResolution: 'Conflict Resolution',
    newKeys: 'New keys',
    existingKeys: 'Current keys',
    overrideDescription: 'Choose “Override” to assign these keys to the new action and disable the conflicting shortcut.',
    cancelDescription: 'Choose “Cancel” to keep the existing shortcut and try different keys.',
    currentShortcut: 'Current Shortcut',
    conflictingShortcut: 'Conflicting Shortcut',
    suggestions: 'Suggestions',
    noConflict: 'No conflicts',
    categories: {
      general: 'General',
      navigation: 'Navigation',
      editor: 'Editor',
      search: 'Search',
      view: 'View',
      reading: 'Reading',
      system: 'System',
      ai: 'AI Assistant',
      window: 'Window'
    },
    actions: {
      openFile: 'Open File',
      openFolder: 'Open Folder',
      settings: 'Open Settings',
      closeWindow: 'Close Window',
      quitApp: 'Quit Application',
      nextFile: 'Next File',
      prevFile: 'Previous File',
      goBack: 'Go Back',
      goForward: 'Go Forward',
      searchDocument: 'Search in Document',
      searchGlobal: 'Search Globally',
      nextResult: 'Next Search Result',
      prevResult: 'Previous Search Result',
      toggleSidebar: 'Toggle Sidebar',
      toggleAi: 'Toggle AI Assistant',
      toggleTheme: 'Toggle Theme',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      resetZoom: 'Reset Font Size',
      increaseFont: 'Increase Font Size',
      decreaseFont: 'Decrease Font Size',
      searchOpen: 'Open Search',
      searchClose: 'Close Search',
      searchNext: 'Next Search Result',
      searchPrev: 'Previous Search Result',
      prevPage: 'Previous Page',
      nextPage: 'Next Page',
      prevPageK: 'Previous Page (K)',
      nextPageJ: 'Next Page (J)',
      prevPageSpace: 'Previous Page (Shift+Space)',
      nextPageSpace: 'Next Page (Space)',
      firstPage: 'Go to First Page',
      lastPage: 'Go to Last Page'
    },
    messages: {
      resetAllConfirm: 'Are you sure you want to reset all shortcuts to defaults?',
      resetSuccess: 'Shortcuts reset successfully',
      exportSuccess: 'Configuration exported successfully',
      importSuccess: 'Configuration imported successfully',
      importFailed: 'Failed to import configuration. Please check the file format.',
      conflictDetected: 'Conflict detected with existing shortcut',
      noShortcuts: 'No shortcuts in this category'
    }
  },
  help: {
    title: 'User Guide',
    subtitle: 'Open, read, search, extend, and move faster with shortcuts',
    buttonText: 'User Guide',
    navTitle: 'HyperRead Guide',
    navDescription: 'Choose the task you are working on. The right side shows the matching steps and common actions.',
    highlights: {
      formats: 'Formats',
      workflow: 'Workflow',
      workflowValue: 'Open, read, search, extend',
      customizable: 'Customizable',
      customizableValue: 'Theme, width, shortcuts'
    },
    tags: {
      singleFile: 'Single file',
      folder: 'Folder',
      theme: 'Theme',
      readingWidth: 'Reading width',
      recent: 'Recent',
      tabs: 'Tabs',
      dragDrop: 'Drag and drop',
      fileTree: 'File tree',
      filter: 'Filter',
      codeHighlight: 'Code highlight',
      progress: 'Progress',
      doubleShift: 'Double Shift',
      index: 'Index',
      enable: 'Enable',
      disable: 'Disable',
      uninstall: 'Uninstall',
      toolbar: 'Toolbar',
      sidebar: 'Sidebar',
      viewer: 'Viewer',
      localData: 'Local data',
      settings: 'Settings',
      rightPanel: 'Right panel',
      pluginPanel: 'Plugin panel',
      currentDocument: 'Current document',
      summary: 'Summary',
      translation: 'Translation',
      extraction: 'Extraction'
    },
    sections: {
      gettingStarted: 'Getting Started',
      fileManagement: 'File Management',
      reading: 'Reading Features',
      search: 'Search Features',
      plugins: 'Plugins',
      aiAssistant: 'AI Assistant',
      shortcuts: 'Keyboard Shortcuts'
    },
    sectionSummaries: {
      gettingStarted: 'Start with your first document',
      fileManagement: 'File tree, formats, and tabs',
      reading: 'Theme, layout, and comfort',
      search: 'Find text and files quickly',
      plugins: 'Install and manage extensions',
      aiAssistant: 'Use the right-side assistant',
      shortcuts: 'High-frequency key reference'
    },
    gettingStarted: {
      title: 'Quick Start with HyperRead',
      description: 'Open a file or folder, then shape the reading surface around your habits.',
      step1: {
        title: 'Open a Single Document',
        description: 'Use Open File in the toolbar or Cmd/Ctrl + O when you want to quickly view one Markdown, PDF, EPUB, or HTML file.'
      },
      step2: {
        title: 'Open a Whole Folder',
        description: 'Use Open Folder or Cmd/Ctrl + Shift + O for folder mode. The left file tree can be filtered and is ideal for reading a documentation set.'
      },
      step3: {
        title: 'Tune the Reading Surface',
        description: 'Adjust font size, content width, and primary color in settings. Use the theme button to switch between light and dark modes.'
      },
      step4: {
        title: 'Continue from Recent Items',
        description: 'The home screen keeps recent files and folders. When several documents are open, the top tabs help you switch context quickly.'
      }
    },
    fileManagement: {
      title: 'File Management Features',
      description: 'Local documents are organized around fast opening, fast locating, and fast switching.',
      dragDrop: {
        title: 'Drag and Drop',
        description: 'Drop a file or folder into the window to open it. Dropping a file is best for a quick read; dropping a folder enters full browsing mode.'
      },
      folderMode: {
        title: 'Folder Mode',
        description: 'Folder mode preserves the directory hierarchy in the left file tree and includes filename filtering for larger document libraries.'
      },
      supportedFormats: {
        title: 'Supported Formats',
        description: 'Markdown supports GFM, code highlighting, and Mermaid. PDF uses a dedicated viewer, EPUB supports paged reading, and HTML opens in a sandboxed preview.'
      },
      recentAndTabs: {
        title: 'Recent Items and Tabs',
        description: 'Resume recent files from the home screen. Use the top tabs to switch, close, or organize the documents currently in your reading queue.'
      }
    },
    reading: {
      title: 'Reading Features',
      description: 'Keep the interface quiet so the document can take the foreground.',
      markdown: {
        title: 'Enhanced Markdown Reading',
        description: 'Markdown documents support tables, task lists, code highlighting, inline images, and Mermaid diagrams for technical documentation.'
      },
      fontSize: {
        title: 'Font Size Adjustment',
        description: 'Set the reading font between 12 and 24px in settings, or use Cmd/Ctrl + =, Cmd/Ctrl + -, and Cmd/Ctrl + 0 to zoom or reset.'
      },
      contentWidth: {
        title: 'Content Width',
        description: 'Narrow, Medium, Wide, and Full widths suit different documents. Long prose often reads better narrow; tables and code benefit from more width.'
      },
      sidebar: {
        title: 'Sidebar Adjustment',
        description: 'Drag the sidebar edge to adjust width (200-600px), double-click the edge to quickly expand/collapse. The expand button also toggles the sidebar.'
      },
      themeAndSidebar: {
        title: 'Theme and Sidebar',
        description: 'Switch light and dark themes from the toolbar or shortcut. Use Cmd/Ctrl + B or the toolbar button to collapse the sidebar and give the document more room.'
      },
      epubPdf: {
        title: 'EPUB and PDF Reading',
        description: 'EPUB supports previous/next page navigation and resume reading. The PDF viewer includes zoom, rotation, and page navigation for papers or scans.'
      }
    },
    search: {
      title: 'Search Features',
      description: 'Find information across the current document, the file list, and indexed folder content.',
      inDocument: {
        title: 'In-Document Search',
        description: 'Press Shift twice to open the search panel. Use Enter for the next result and Shift + Enter for the previous result.'
      },
      inSidebar: {
        title: 'File Name Search',
        description: 'Type in the left file list search box to filter filenames, especially useful when working inside a folder.'
      },
      options: {
        title: 'Search Options',
        description: 'Use case sensitivity, whole-word matching, and regular expressions when a simple keyword needs to become an exact query.'
      },
      global: {
        title: 'Full-Text Indexing',
        description: 'After opening a folder, index its contents to search across documents for the same term, concept, or API name.'
      }
    },
    plugins: {
      title: 'Plugins',
      description: 'Plugins can add toolbar buttons, sidebar panels, viewers, status items, and settings to HyperRead.',
      install: {
        title: 'Install a Plugin',
        description: 'Open Settings > Plugins and choose a plugin zip file. A plugin package must include manifest.json and its main.js entry.'
      },
      manage: {
        title: 'Enable, Disable, and Uninstall',
        description: 'Installed plugins appear in the plugin settings page. You can enable, disable, refresh, or uninstall them without restarting the whole app.'
      },
      ui: {
        title: 'What Plugins Can Add',
        description: 'Plugins can register toolbar buttons, right-side panels, status bar content, settings panels, and custom viewers for file extensions.'
      },
      safety: {
        title: 'Data and Settings',
        description: 'Plugin data is stored locally in the plugin data directory. Before installing an unfamiliar plugin, check its source and permission boundary.'
      }
    },
    aiAssistant: {
      title: 'AI Assistant Features',
      description: 'The right panel can host an AI assistant or reading tools registered by plugins.',
      setup: {
        title: 'Open the Right-Side Assistant',
        description: 'Click the assistant entry in the top right to expand the right panel. Assistant panels registered by plugins appear there as tabs.'
      },
      usage: {
        title: 'Using AI Assistant',
        description: 'Use Cmd/Ctrl + Shift + A to toggle the assistant panel. With a document open, ask for summaries, explanations, translations, or extraction.'
      },
      context: {
        title: 'Ask About the Current Document',
        description: 'Open the target document first, then ask a specific question. For long documents, focused prompts such as "summarize section two" work best.'
      },
      roles: {
        title: 'Role Management',
        description: 'Create different AI roles in settings (Translator Expert, Summarizer Expert, etc.), each with unique conversation style and expertise.'
      }
    },
    shortcuts: {
      title: 'Common Keyboard Shortcuts',
      description: 'Use shortcuts to improve efficiency. All shortcuts can be customized in settings.',
      general: 'General Shortcuts',
      epubReading: 'EPUB Reading Shortcuts',
      groups: {
        navigation: 'Navigation and Files',
        viewSearch: 'Search and View',
        reading: 'Reading Display',
        epub: 'EPUB/PDF Paging'
      },
      list: {
        openFile: 'Open File',
        openFolder: 'Open Folder',
        refresh: 'Refresh File List',
        search: 'Open Search Panel',
        nextResult: 'Next Search Result',
        prevResult: 'Previous Search Result',
        aiAssistant: 'Open AI Assistant',
        settings: 'Open Settings',
        toggleSidebar: 'Toggle Sidebar',
        increaseFontSize: 'Increase Font Size',
        decreaseFontSize: 'Decrease Font Size',
        resetFontSize: 'Reset Font Size',
        toggleTheme: 'Toggle Theme',
        prevPage: 'Previous Page',
        nextPage: 'Next Page',
        prevPageVim: 'Previous Page (Vim)',
        nextPageVim: 'Next Page (Vim)',
        prevPageSpace: 'Previous Page',
        nextPageSpace: 'Next Page',
        firstPage: 'Go to First Page',
        lastPage: 'Go to Last Page'
      }
    }
  },
  epub: {
    previousPage: 'Previous Page',
    nextPage: 'Next Page',
    loading: 'Loading EPUB…',
    paginating: 'Calculating page numbers. Large books may take a few seconds.',
    adjusting: 'Adjusting layout…',
    errorTitle: 'Could not open the EPUB',
    errors: {
      emptyPath: 'The EPUB file path is empty.',
      noContainer: 'The reader is unavailable.',
      unreadable: 'Could not read or decode the EPUB file.',
      failed: 'Could not load this file.'
    },
    fileName: 'File name',
    filePath: 'File path',
    reload: 'Reload',
    resumeReading: {
      title: 'Resume Reading',
      subtitle: 'Previous reading progress found',
      message: 'Would you like to continue from where you left off?',
      continue: 'Continue Reading',
      startOver: 'Start Over',
      page: 'page',
      pages: 'pages',
      progress: 'Progress'
    }
  }
}
