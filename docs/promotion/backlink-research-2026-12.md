# 竞品外链研究和新外链机会（2026-12-03）

PLAN-2026-12.md 第 3B、3C 项的结果。研究方法：在 Jiayi 的 Chrome 里用 Ahrefs 免费外链查询，每个网站只看前 100 条；另外用网页搜索，并逐个打开页面核实。这次没有遇到人机验证。

## 1. 竞品外链：他们的链接从哪来

| 竞品 | DR | 外链来源网站数 | 真实、有价值的来源 | 结论 |
|---|---|---|---|---|
| joshcluderay.com（老牌在线降版本工具，要上传，限 50 MB） | 21 | 1.1K | 见下面第 2 节，大多是教程、大学资源页、问答帖 | **最值得学**：照着它的来源一个个去争取 |
| vakago-tools.com | 32 | 1.1K | 它的 DR 主要来自以前的显示器软件 ClickMonitorDDC。和 Premiere 相关的只有 4 个：Creative COW “backwards compatible” 帖（就是我们清单里的 #3）、kakati.in 的工具介绍文、premiereplugins.de、dataclay 论坛 | #3 帖子要尽快回 |
| downgradekit.com（**新竞品，12-02 刚上线**） | 0 | 19 | 两个目录站：findly.tools（DR 82）、thehackstack.com（DR 26）。其余都是垃圾外链站 | 见第 3 节，这两个目录我们不跟 |
| prprojrescue.com | 0 | 258 | 几乎全是 .shop 之类的垃圾外链站 | 没什么可学的 |
| cutconvert.com | 2 | 1.0K | 大多是垃圾外链。只有 liststartup.in 和几个 MCP 工具目录（不对口） | 没什么可学的 |
| prem-down（GitHub） | — | — | 免费版只能查整个 github.com，查不到单个仓库 | 跳过 |

**DowngradeKit 情况：**
- 12-02 上线，定位和我们很接近：浏览器里处理、不上传。
- 它把 .prproj 直接转成 FCP7 XML 或 FCPXML，正好对上我们 Search Console 里 “prproj to xml converter” 这类搜索。
- 收费方式：免费预览，导出前 60 秒；完整导出 $5 买 24 小时，或 $15 买 30 天。
- 这条只作为 12-21 复盘时 prproj-to-xml 页的参考，现在不动页面。

**被别人抢的空位：** joshcluderay 的老链接里，很多页面是教人“手动改版本号”或“用 josh 的工具”。这两种办法对 2026 工程都不管用了：改版本号会报“工程损坏”；josh 的工具要上传，还限 50 MB。所以给这些页面的作者写信说明“2026 起老方法失效了，这里有个免费、不上传的工具”，是对读者真有用的更新，不是硬塞广告。

## 2. 可以争取的具体页面（都来自 joshcluderay 的外链，已核实存在）

**英语和法语页面（第 2 周的邮件任务）：**

| 页面 | 是什么 | 怎么争取 |
|---|---|---|
| https://www.sussex.ac.uk/schools/media-arts-humanities/internal/students/technicalservices/ccp/mediafilm/links | 苏塞克斯大学媒体与电影系的“实用链接”页，里面有一项 “Premiere File Version Converter”，链到 joshcluderay | 给系里技术服务团队写邮件（邮箱第 2 周再找），说明 2026 起旧链接失效、建议补一个 |
| https://bpb-eu-w2.wpmucdn.com/blogs.brighton.ac.uk/dist/1/4178/files/2019/03/Premiere-DownConversion-Instructions-20um793.pdf | 布莱顿大学 2019 年的降版本说明 PDF | 文件太旧，作者可能已经不在了，优先级低 |
| https://bbuning.fr/ressources | 法语的资源汇总页 | Jiayi 法语好，可以自己用法语写一封短信 |
| https://theavcoach.com/premiere-tips/ | 英语的 Premiere 技巧页 | 邮件或留言 |

**日语页面（我们有 /ja/ 页面，正好能用上）：** vook.vc/n/1264（DR 63）、tourboxtech.com/jp/news/premiere-pro-downgrade.html（DR 60）、jpc-ltd.co.jp/movie/blog/premiere/、note.com/kokoshiridouga/n/n90c74954cc7a、studio-bouzu.net/premierpro-file-downgrade/、eguweb.jp/premierepro/74912/、yamatomizu.com/premier-version/。
- 这些都是“Premiere 怎么打开旧版本”的日语教程。
- 可以给作者发信，或在文章下面留言，说明 2026 的变化，并附上 https://openolder.com/ja/ 。
- 邮件可以用日语，要请 Jiayi 确认措辞；不要群发同一封信。

**问答站：**
- **https://video.stackexchange.com/questions/3804**：“How do I downgrade an Adobe Premiere Pro project file”。
  - 浏览 25 万次，有 6 个回答，最后一次修改是 5 年前，没有人讲 2026 以后的变化。
  - 这个问题是受保护问题，回答者要在 Video Production 站上有 10 点声望。在其他 Stack Exchange 站有 200 点以上的话，会自动送 100 点。
  - 这个站允许用 AI 起草，但必须在回答里写清楚哪些内容是 AI 写的、用的是哪个工具，否则会被删帖。所以最好由 Jiayi 自己写。要点：
    - 2026 起手动改版本号会报“损坏”，原因是旧版本需要的字段在 2026 存档里没有了；
    - 官方办法是导出 XML；
    - 工具可以补回这些字段，写明 “I built this”；
    - 说明限制：新功能比如 Object Mask 带不过去，要保留原文件。

## 3. 新目录和开源列表（PLAN 3B）

| 名称 | 核实结果 | 建议 |
|---|---|---|
| **FCP Cafe**（fcp.cafe，Final Cut 专业社区站，开源在 GitHub CommandPost/FCPCafe，12-03 还有更新） | 1. “Tools”页收录配合 Final Cut 用的工具，已经收录了同类付费工具 Conform（FCPXML 转 Premiere XML）。<br>2. “Developer Tools & Frameworks”页收录开发库，比如 OpenTimelineIO、SwiftSecuencia。<br>3. 投稿方式是在 GitHub 提 PR：每个工具一个 markdown 文件，放在 `docs/_includes/tools/` 和 `docs/_includes/developer-tools-and-frameworks/`。<br>4. 官方写明“不要发邮件投稿”，也明说可以让 AI 帮忙做 PR。 | **第 1 优先。** 两个文件已写好，在 `docs/promotion/fcpcafe/`，Jiayi 用自己的 GitHub 账号提 PR |
| **awesome-video**（krzemienski，约 1.5K 星，10-25 还有更新） | README 里有 “Conversion & Format Tools” 和 “Non-linear Editing Suites” 两节，已经收了浏览器里本地处理的转换器和 OpenTimelineIO 相关工具。官方推荐在 https://awesome.video 点 “Submit Resource” 投稿 | 投 fcpxml-premiere-xml 仓库，文案见下 |
| **awesome-video**（sitkevij，262 星，10-11 还有更新） | 收开源框架和库，有 “Javascript” 一节；规则是按字母排序、描述不能有推广口吻、提 PR 前要跑排序脚本 | 第 2 周可以投 fcpxml-premiere-xml，放进 Javascript 一节 |
| findly.tools（DR 82） | 免费收录要求在我们网站挂它的徽章，等于互换链接；付费 $29 换 4 条 dofollow 外链，等于买链接 | **不做**：谷歌把这两种都算作链接操纵 |
| thehackstack.com（DR 26） | 要注册账号；是泛泛的新产品目录 | 价值低，暂不做 |

### 给 awesome.video 表单的文案

- **Title:** fcpxml-premiere-xml
- **URL:** https://github.com/shenjiayi692-maker/fcpxml-premiere-xml
- **Description:** Dependency-free JavaScript library that converts Final Cut Pro FCPXML timelines to Premiere Pro XML (FCP7 XMEML) and back: tracks, clip positions, gaps, compound and multicam clips, media links. Runs in the browser or Node; MIT.
- **Category:** Conversion & Format Tools；表单里没有的话，选最接近的 Media Tools。

## 4. Video Production Stack Exchange #3804 的回答草稿（留着以后用）

- **12-03 检查结果：** 回答这个受保护问题，需要在 Video Production 站上**自己挣到** 10 点声望，别的站带过来的关联加分不算。Jiayi 现在还不能回答。
- **怎么挣到 10 点：** 先在这个站认真回答 1～2 个普通问题，不放链接，拿到一个赞就是 10 点。
- **AI 声明必须保留：** 站规允许 AI 起草，但必须注明。下面草稿最后一行就是这句声明，不能删。

```
**Update for Premiere Pro 2026 and later**

The approach above (unzip the .prproj, lower `Project Version`, zip it again) no longer works for projects saved by Premiere Pro 2026 (project version 45) when you open them in 2025 (version 43) or older. 2026 writes a more compact project file and leaves out some fields that older versions require, for example the lower and upper bounds on video effect parameters. With only the version number changed, the older Premiere says "The project could not be loaded, it may be damaged or contain outdated elements."

What works now:

1. **Official route:** in 2026, select the sequence and use File > Export > Final Cut Pro XML, then File > Import in the older version. Fine for cuts; many effects, masks, captions and transitions can be lost.
2. **Restore the missing fields, then lower the version.** The open-source command-line tool prem-down (https://github.com/lucuma13/prem-down) does this. I also built a free browser version based on it, OpenOlder (https://openolder.com/premiere-2026-to-2025/). It runs locally in the browser, so the project isn't uploaded, and it writes a new copy. Disclosure: OpenOlder is my project.
3. **Premiere 27 to 2026:** 27 keeps the 2026 file layout, so lowering the version is enough there.

In every case, features that only exist in the newer version (for example Object Mask) won't appear in the older one, so keep the original file.

*Parts of this answer were drafted with Claude (Anthropic's AI assistant); I checked them against my own tests in Premiere 2026, 2025 and 27.*
```

