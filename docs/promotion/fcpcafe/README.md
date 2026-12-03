# FCP Cafe 投稿文件（2026-12-03 准备）

FCP Cafe（https://fcp.cafe）是 Final Cut 社区站，开源在 GitHub 的 CommandPost/FCPCafe。投稿方式是提 PR，不收邮件投稿。

| 文件 | 放到对方仓库的位置 | 显示在哪页 |
|---|---|---|
| openolder.md | docs/_includes/tools/openolder.md | https://fcp.cafe/ecosystem/tools/ |
| fcpxml-premiere-xml.md | docs/_includes/developer-tools-and-frameworks/fcpxml-premiere-xml.md | https://fcp.cafe/developers/toolsandframeworks/ |

## Jiayi 的步骤（用自己的 GitHub 账号，约 5 分钟）

1. 打开 https://github.com/CommandPost/FCPCafe ，点右上角 Fork，复制一份到你的账号下。
2. 在你的副本里进入 `docs/_includes/tools/`，点 Add file → Create new file。
3. 文件名填 `openolder.md`，内容粘贴本目录 openolder.md 的全部文字，然后点 Commit changes。
4. 用同样的方法，在 `docs/_includes/developer-tools-and-frameworks/` 里建 `fcpxml-premiere-xml.md`。
5. 回到你的副本首页，点 Contribute → Open pull request。
   - 标题：`Add OpenOlder FCPXML Converter and fcpxml-premiere-xml`
   - 说明（英文，可以自己改）：
     > Adds a free, browser-based FCPXML ⇄ Premiere XML converter to Tools, and its open-source (MIT) library to Developer Tools & Frameworks. I'm the developer. Happy to adjust the wording.
6. 页面上的列表是对方的 GitHub Action 自动生成的，你只要加文件，不用改别的。
7. 如果维护者在 PR 里提修改意见，把意见发给 Claude，改好再提交。
