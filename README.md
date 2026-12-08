<div align="center">

# HyperRead

<img src="./logo/logo.png" alt="HyperRead Logo" width="200" />

**Read smarter. Read faster.**

A beautiful macOS-style document reader supporting Markdown, PDF, and EPUB, built with Electron.


<a href="https://www.producthunt.com/products/hyperread?embed=true&utm_source=badge-featured&utm_medium=badge&utm_source=badge-hyperread" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1032883&theme=light&t=1761980700711" alt="HyperRead - HyperRead&#0032;Read&#0032;smarter&#0046;&#0032;Read&#0032;faster&#0046; | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>

[![Version](https://img.shields.io/badge/version-5.6.9-blue.svg)](https://github.com/thejoven/HyperRead/releases/tag/v5.6.9)
[![Platform](https://img.shields.io/badge/platform-macOS-lightgrey.svg)](https://github.com/thejoven/HyperRead)
[![License](https://img.shields.io/badge/license-AGPL--3.0-green.svg)](LICENSE)
[![Downloads](https://img.shields.io/badge/downloads-latest-brightgreen.svg)](https://github.com/thejoven/HyperRead/releases/latest)
[![Twitter](https://img.shields.io/badge/Twitter-@thejoven_com-1DA1F2.svg?logo=twitter)](https://x.com/thejoven_com)

English | [简体中文](./docs/user-guide/README-zh.md)

</div>

## ✨ Features

<table>
<tr>
<td width="50%">

- 🎨 **Native macOS Interface** - Perfect macOS design with blur effects and smooth animations
- 📁 **Multi-Format Support** - Supports Markdown (.md/.markdown), PDF (.pdf), EPUB (.epub), HTML (.html/.htm) files
- 📖 **Professional EPUB Reader** - Apple Books-style reading experience with accurate pagination
- 🌳 **File Tree Explorer** - Recursively scan and display all document files in directory structure with drag & drop
- 🎯 **High Performance Rendering** - Support for Mermaid charts, code highlighting, math formulas (KaTeX)

</td>
<td width="50%">

- ⚙️ **Settings Center** - Centralized management of font size, multi-language, AI assistant, and shortcuts
- 🔌 **Plugin System** - Obsidian-style plugin API with sidebar panels, status bar, custom views, and npm support
- 🔍 **Advanced Search** - Full-text search with highlighting across all markdown elements
- ⌨️ **Keyboard Shortcuts** - Customizable shortcuts system with double-press support
- 🖼️ **Image Preview & Zoom** - Click to zoom images with pan and drag controls
- 🌓 **Theme Toggle** - Support for automatic light/dark theme switching

</td>
</tr>
</table>

## 🚀 Quick Start

### Option 1: Download Pre-compiled Version (Recommended)

<div align="center">

[![Download](https://img.shields.io/badge/Download-HyperRead%205.6.9-blue?style=for-the-badge&logo=apple)](https://github.com/thejoven/HyperRead/releases/download/v5.6.9/HyperRead-5.6.9-arm64.dmg)

</div>

1. Download `HyperRead-5.6.9-arm64.dmg` installer
2. Double-click the DMG file
3. Drag HyperRead to Applications folder
4. First run may require permission in "System Preferences > Security & Privacy"

### Option 2: Build from Source

```bash
# Clone repository
git clone https://github.com/thejoven/HyperRead.git
cd HyperRead

# Install dependencies
npm install

# Run in development mode (recommended)
npm run start-dev    # With developer tools
npm run start        # Production mode
```

## 📖 Usage

### Opening Files

<table>
<tr>
<td width="33%">

**🖱️ Drag & Drop**
Directly drag `.md`, `.pdf`, `.epub`, or `.html` files, or folders to the application window

</td>
<td width="33%">

**📂 Menu Method**
Click "Open File" or "Open Folder" buttons at the top to browse files

</td>
<td width="33%">

**⌨️ Keyboard Shortcuts**
Support for common file operations and navigation shortcuts

</td>
</tr>
</table>

### Supported Features

#### 📝 Markdown
<table>
<tr>
<td width="50%">

- ✅ **Standard Markdown** - Support for all standard Markdown syntax
- ✅ **Code Highlighting** - Based on highlight.js, supporting multiple programming languages
- ✅ **Math Formulas** - Support for LaTeX format math formula rendering

</td>
<td width="50%">

- ✅ **Mermaid Charts** - Support for flowcharts, sequence diagrams, Gantt charts, etc., with fullscreen zoom and drag functionality
- ✅ **Tables and Lists** - Full support for GFM (GitHub Flavored Markdown)
- ✅ **Image Display** - Support for local and remote images

</td>
</tr>
</table>

#### 📖 EPUB Reader
<table>
<tr>
<td width="50%">

- ✅ **Apple Books Style** - Professional typography with justified text and hyphenation
- ✅ **Accurate Pagination** - CFI-based location tracking for precise page numbers
- ✅ **Reading Progress Memory** - Auto-save reading position with resume dialog on reopen
- ✅ **Keyboard Navigation** - Arrow keys, J/K, Space, Page Up/Down for smooth navigation

</td>
<td width="50%">

- ✅ **Responsive Layout** - Optimized padding and margins for comfortable reading
- ✅ **Theme Integration** - Seamless light/dark theme switching
- ✅ **Interactive Content** - Support for EPUB with embedded scripts and media
- ✅ **In-iframe Shortcuts** - Keyboard shortcuts work even after clicking content

</td>
</tr>
</table>

#### 📄 PDF Viewer
- ✅ **High-Quality Rendering** - Powered by PDF.js for accurate document display
- ✅ **Page Navigation** - Easy navigation with page controls and keyboard shortcuts

## 🛠️ Development

### Tech Stack

<table>
<tr>
<td width="50%">

**🎨 Frontend Technologies**
- React 19 + TypeScript
- Vite 7 (Build tool)
- Tailwind CSS 4 (Styling)

**📱 Desktop Framework**
- Electron 38

</td>
<td width="50%">

**📝 Content Rendering**
- react-markdown + remark/rehype (Markdown)
- epub.js (EPUB rendering)
- PDF.js (PDF rendering)
- Mermaid (Charts)
- KaTeX (Math formulas)
- highlight.js (Code highlighting)

</td>
</tr>
</table>

### Project Structure

```
├── src/                    # Frontend source code
│   ├── components/         # React components
│   ├── styles/            # Style files
│   └── electron-app.tsx   # Main application entry
├── electron/              # Electron main process
│   ├── main.js           # Main process entry
│   └── preload.js        # Preload script
├── dist/                  # Build output
├── release/               # Package output
└── package.json          # Project configuration
```

### Development Commands

```bash
# Development
npm run dev                # Vite development server
npm run start-dev         # Build + Electron development mode
npm run start             # Build + Electron production mode

# Build
npm run build             # Build frontend resources

# Package
npm run dist              # Package macOS app
npm run dist-all          # Package all platforms (macOS + Windows + Linux)

# Code check
npm run lint              # ESLint check
```

### Performance Optimization

The project employs multiple performance optimization measures:

- **Code Splitting**: On-demand loading of large libraries like Mermaid, KaTeX
- **Tree Shaking**: Removal of unused code
- **Bundle Analysis**: 81% total size reduction after optimization
- **Memory Optimization**: React memo, useMemo, useCallback
- **Lazy Loading**: On-demand loading of large components

## 📋 System Requirements

- **Operating System**: macOS 10.15+ (Catalina or higher)
- **Architecture**: Apple Silicon (M1/M2) or Intel x64
- **Memory**: 4GB+ recommended
- **Storage**: ~150MB installation space

## 🔌 Plugin Development

HyperRead supports an Obsidian-style plugin system. Plugins can add sidebar panels, status bar items, settings pages, custom file viewers, and react to application events.

### Quickstart

```bash
cp -r plugin-template my-plugin
cd my-plugin
npm install
npm run build
# symlink for live dev:
ln -s "$(pwd)" ~/.hyperread/plugins/my-plugin
```

### Minimal Plugin

```javascript
// src/main.js
export default {
  async onload(api) {
    api.addStatusBarItem({ id: 'hello', text: '👋 Hello' })

    api.on('document:open', (file) => {
      const words = file.content.trim().split(/\s+/).length
      api.addStatusBarItem({ id: 'wc', text: `Words: ${words}` })
    })
  },
  async onunload() {}
}
```

### Plugin Extension Points

| API | Description |
|-----|-------------|
| `api.registerSidebarPanel(opts)` | Add a panel to the right sidebar |
| `api.registerSettingsPanel(opts)` | Add a tab in Settings → Plugins |
| `api.addStatusBarItem(opts)` | Add an item to the bottom status bar |
| `api.registerViewType(opts)` | Custom renderer for file extensions |
| `api.on(event, handler)` | Subscribe to app events (`document:open`, `theme:change`, …) |
| `api.loadData() / saveData()` | Persist arbitrary JSON data |
| `api.getSetting() / setSetting()` | Read/write plugin settings |

### Plugin List

| Plugin | What it demonstrates | Related docs |
|--------|----------------------|--------------|
| [Word Count Template][tpl] | Minimal structure and status bar updates | [Quick Start][quick] |
| [Word Count Demo][wc] | Word, character, and line counts in the status bar | [Status Bar][bar] |
| [AI Assistant][ai] | Sidebar chat, settings, npm dependencies, and persistence | [Guide][guide] |
| [Document Assistant][doc] | Sidebar document summary and Q&A | [Sidebar Panel][side] |
| [TOC Minimap][toc] | Floating heading navigation and click-to-jump behavior | [UI Extensions][ui] |
| [Article Notebook][notes] | Per-article notes, highlights, and AI handoff | [Data Persistence][data] |

[tpl]: ./plugin-template/
[wc]: ./demo-plugin/word-count/
[ai]: ./demo-plugin/ai-assistant/
[doc]: ./demo-plugin/doc-assistant/
[toc]: ./demo-plugin/toc-minimap/
[notes]: ./demo-plugin/article-notebook/
[quick]: ./docs/plugin-system/plugin-development-en.md#quick-start
[bar]: ./docs/plugin-system/plugin-development-en.md#status-bar
[guide]: ./docs/plugin-system/plugin-development-en.md
[side]: ./docs/plugin-system/plugin-development-en.md#sidebar-panel
[ui]: ./docs/plugin-system/plugin-development-en.md#ui-extensions
[data]: ./docs/plugin-system/plugin-development-en.md#data-persistence

### Packaged Demo Plugins

Users can install the ready-made demo packages from `demo-plugin/*.zip` without building from source.

| Package | Plugin | What it adds |
|---------|--------|--------------|
| [`demo-plugin/ai-assistant.zip`](./demo-plugin/ai-assistant.zip) | AI Assistant | Right sidebar chat, custom API endpoint settings, roles, and conversation history |
| [`demo-plugin/article-notebook.zip`](./demo-plugin/article-notebook.zip) | Article Notebook | Per-document notes, text highlights, and send-to-AI handoff |
| [`demo-plugin/doc-assistant.zip`](./demo-plugin/doc-assistant.zip) | Document Assistant | Local document summary and reading helpers |
| [`demo-plugin/toc-minimap.zip`](./demo-plugin/toc-minimap.zip) | TOC Minimap | Floating heading map for Markdown navigation |
| [`demo-plugin/word-count.zip`](./demo-plugin/word-count.zip) | Word Count | Status bar word, character, and line counts |

### Documentation

| Link | Description |
|------|-------------|
| [**Plugin Development Guide (English)**](./docs/plugin-system/plugin-development-en.md) | Full English guide — events, UI APIs, npm deps, TypeScript, hot reload, packaging |
| [Plugin System Overview](./docs/plugin-system/README.md) | Architecture and core concepts (中文) |
| [Developer Guide](./docs/plugin-system/developer-guide.md) | Step-by-step tutorial (中文) |
| [API Reference](./docs/plugin-system/api-reference.md) | Full API type definitions (中文) |
| [Quick Reference](./docs/plugin-system/quick-reference.md) | Cheat sheet (中文) |
| [Word Count Template](./plugin-template/) | Minimal starter plugin |
| [AI Assistant Demo](./demo-plugin/ai-assistant/) | Full-featured example plugin |

### Installing a Plugin

1. Open HyperRead → **Settings → Plugins**
2. Click **Install Plugin**
3. Select the plugin `.zip` file
4. Toggle to enable

---

## 🤝 Contributing

We welcome contributions of any kind! Please follow these steps:

1. 🍴 Fork this repository
2. 🌿 Create feature branch (`git checkout -b feature/AmazingFeature`)
3. 💾 Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. 📤 Push to the branch (`git push origin feature/AmazingFeature`)
5. 🔄 Create a Pull Request

## 📄 License

This project is open source under the [GNU Affero General Public License v3.0](LICENSE).

## 🔗 Related Links

<div align="center">

[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/thejoven/HyperRead)
[![Twitter](https://img.shields.io/badge/Twitter-@thejoven_com-1DA1F2?style=for-the-badge&logo=twitter)](https://x.com/thejoven_com)
[![Issues](https://img.shields.io/badge/Issues-Bug_Reports-red?style=for-the-badge&logo=github)](https://github.com/thejoven/HyperRead/issues)
[![Releases](https://img.shields.io/badge/Releases-Latest-blue?style=for-the-badge&logo=github)](https://github.com/thejoven/HyperRead/releases)

</div>

## 📝 What's New

### 🎉 Version 5.6.9 (Latest)

**Performance & Release Improvements:**
- ⚡ **Faster Document Loading** - Optimized directory scanning with bounded concurrency and parallel Markdown title extraction
- 📖 **Rendering Hot Paths** - Improved Markdown rendering, search, TOC extraction, and document navigation
- 📦 **Leaner Startup** - Kept Mermaid and EPUB on lazy-loaded paths and removed unused dependencies
- 🛠️ **Release Workflow** - Added hot-path benchmarks, regression tests, and macOS signing and notarization validation

### Version 5.6.8

**Highlights:**
- 🔗 **Chinese Path Compatibility** - Fixed URL-encoded Chinese paths in Markdown file links and local images
- ⌨️ **Configurable App Shortcuts** - Unified shortcut matching and conflict handling across document views
- 📌 **macOS Default App Setting** - Set HyperRead as the default app for Markdown and PDF documents from Settings
- 🔌 **Bundled Plugin Management** - Improved packaged plugin and resource loading, with default-enabled plugin state management
- 🖱️ **Drag & Drop Refinements** - Improved dragged-file state handling and editor toolbar UI

**Fixes:**
- 📄 **Packaged PDF Rendering** - Resolved PDF display issues in packaged builds

### Version 5.6.2

**Improvements:**
- 📁 **HTML Document Support** - Added `.html` and `.htm` loading, file association, and viewer support
- 🧭 **TOC Minimap** - Improved heading extraction and floating document navigation for long reads
- 🔌 **Plugin Demos** - Added TOC Minimap and Article Notebook demo plugins with packaged examples
- 📊 **Mermaid Rendering** - Refined Mermaid diagram rendering with the new `beautiful-mermaid` integration
- 🔌 **Plugin System Docs** - Added comprehensive English plugin development guide with full API reference, UI extension examples, npm dependency support, TypeScript, and hot reload workflow
- 📖 **README Plugin Section** - Added Plugin Development section with quickstart, extension points table, and links to all docs
- 🎨 **About Modal Redesign** - Polished macOS-style About dialog with hero header, gradient icon, version badges, icon-grid feature list, and improved social links

### Version 5.2.1

**Critical Fixes:**
- 📁 **Native Directory Refresh** - Implemented robust system path tracking for dragged folders, enabling native "Refresh" functionality without re-dragging.
- 📚 **EPUB Association Crash Fix** - Resolved a main process crash when opening large EPUB files via "Open With" by optimizing IPC data transfer.
- 🎯 **Reliable File Reading** - Consistently use absolute system paths for all file operations to ensure document content loads correctly after external modifications.

### Version 5.1.0

**Major Updates:**
- 📖 **EPUB Reading Progress Memory** - Auto-save reading position with elegant resume dialog when reopening books
- ⌨️ **Enhanced EPUB Shortcuts** - Keyboard navigation now works seamlessly even after clicking inside EPUB content
- 🏗️ **Major Code Refactoring** - electron-app.tsx reduced from 2065 lines to 475 lines (77% reduction)
- 🎨 **Modular Architecture** - New hooks (use-settings, use-directory, use-drag-drop) and components for better maintainability
- 🔧 **Improved Type Safety** - Enhanced TypeScript definitions and better code organization

👀 **[View Full Changelog](./docs/release/changelog.md)** - Detailed release notes and version history

---

<div align="center">

## 👨‍💻 Author

If this project helps you, please give it a ⭐️

[![Star](https://img.shields.io/github/stars/thejoven/HyperRead?style=social)](https://github.com/thejoven/HyperRead)

</div>
