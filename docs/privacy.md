# HyperRead Privacy Policy

This policy covers the Mac App Store edition of HyperRead.

## Documents and local data

HyperRead opens the files and folders you select on your Mac. It needs no account. The developer does not receive your documents, file paths or reading history. Editing and saving a Markdown file updates your local file. If you choose a folder managed by a sync service, that service may sync the file according to your settings.

HyperRead stores preferences, window layout, built-in editor settings, up to 20 recent items, file access bookmarks and reading progress for up to 200 EPUB books on your Mac. Bookmarks let the app reopen previously selected items. Choose **Clear** under **Recently Opened** on the home screen to remove the recent list and saved access bookmarks. Access already in use can continue until the windows close. This does not delete your documents or saved EPUB progress. To remove reading positions, close your books and choose **Settings → About → Privacy Policy → Clear EPUB progress**.

## Images in the Markdown editor

When you paste or drag an image into the built-in editor, it stores a copy in a local database (IndexedDB) on this Mac. The copy can remain even if you discard your edits. Saved Markdown contains a local image reference. Clearing recent items or EPUB progress leaves these images in place.

Deleting the image database breaks those references in all affected documents. Save any images you need separately first. To remove all editor images, quit HyperRead. In Finder, choose **Go → Go to Folder** and enter `~/Library/Containers/com.thejoven.hyperread/Data/Library/Application Support/hyperread/IndexedDB/`. Move only the entries beginning with `domd_local_` to the Trash. If you cannot find those entries, leave the other files in place and contact support.

## Network requests and support

Documents can reference external images, fonts or other resources. Opening a document may cause your Mac to request those resources directly from their hosts. Those hosts can receive your IP address, the requested URL and standard request information. Links opened in your browser are subject to the destination site's privacy policy.

HyperRead does not include advertising or analytics SDKs. The developer does not sell your data or track you across other apps or websites. Apple handles App Store downloads and any diagnostics you choose to share under your Apple settings.

For support or privacy questions, visit [HyperRead Issues](https://github.com/thejoven/HyperRead/issues). GitHub issues are public. Do not post private documents, personal information or unredacted file paths. You can edit or delete your own comments on GitHub. Information posted there is handled under [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

# HyperRead 隐私政策

本政策适用于通过 Mac App Store 分发的 HyperRead。

## 文档和本地数据

HyperRead 在 Mac 上打开你选择的文件和文件夹，无需注册账号。开发者不会收到你的文档、文件路径或阅读历史。在编辑器里保存 Markdown 文件会更新本地文件。如果你选择的文件夹由同步服务管理，该服务可能按你的设置同步文件。

HyperRead 在这台 Mac 上保存偏好设置、窗口布局、内置编辑器设置、最多 20 条最近打开记录、文件访问书签和最多 200 本 EPUB 电子书的阅读进度。书签用于重新打开你曾选择的文档。在首页「最近打开」中点「清除」可移除最近打开记录和已保存的访问书签。已使用的访问权限可能持续到窗口关闭。清除记录会保留原始文档和 EPUB 进度。要移除阅读位置，请先关闭电子书，再前往「设置 → 关于 → 隐私政策 → 清除 EPUB 阅读进度」。

## Markdown 编辑器中的图片

将图片粘贴或拖入内置编辑器时，编辑器会把一份副本保存到这台 Mac 的本地数据库（IndexedDB）中。即使放弃编辑，副本也可能保留。保存后的 Markdown 文件通过本地链接引用这些图片。清除最近打开记录或 EPUB 阅读进度会保留图片副本。

删除图片数据库会导致所有相关文档中的本地图片链接失效，请先另行保存需要保留的图片。要移除全部编辑器图片，请退出 HyperRead，在「访达」中选择「前往 → 前往文件夹」，输入 `~/Library/Containers/com.thejoven.hyperread/Data/Library/Application Support/hyperread/IndexedDB/`。仅将名称以 `domd_local_` 开头的项目移到废纸篓。如果找不到这些项目，请保留其他文件并联系技术支持。

## 网络请求与支持

文档可能引用远程图片、字体或其他资源。打开文档时，Mac 可能直接向资源所在的网站发出请求，网站会收到你的 IP 地址、请求的网址和常规请求信息。通过浏览器打开外部链接时，目标网站的隐私政策适用。

HyperRead 没有内置广告或分析 SDK。开发者不会出售你的数据或跨应用、跨网站追踪你。Apple 负责处理商店下载和你在系统设置中选择共享的诊断信息。

如需帮助或有隐私问题，可访问 [HyperRead 问题反馈页](https://github.com/thejoven/HyperRead/issues)。GitHub 问题和评论公开可见，请勿提交私人文档、个人信息或未脱敏的文件路径。你可以在 GitHub 编辑或删除自己的评论。相关信息由 GitHub 按其[隐私声明](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)处理。
