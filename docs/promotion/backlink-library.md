# OpenOlder 外链资源库（2026-12-08 建）

按「不晚」老词实战（哥飞公众号 2026-12-07）第 04 节建库：跳出 AI 圈，看传统剪辑和音乐软件的教程站、高校资源页、论坛、评测站和开源项目。优先记能带来真实用户的渠道，不只看 DR。

- 已经拿到的外链继续记在 `PLAN-2026-12.md` 第 5 节；竞品外链的原始研究在 `backlink-research-2026-12.md`。这里是总库，每条一行，状态有变化就改。
- 规则（哥飞和 Google 链接规范）：
  - 不买链接，不做互换徽章；
  - 论坛只回真实提问，写明 "I built this"；
  - 高校和教程作者用一对一的邮件，不群发。
  - 「不晚」会买 PR 稿（单条 100～200 美元起），**和哥飞知识库冲突，按哥飞来，不做**。

## 1. 哪类内容资产值得别人引用

| 资产 | 我们已有 | 谁会引用 | 判断 |
|---|---|---|---|
| 技术解释：为什么 2026 起“改版本号”会报损坏 | 每个工具页都有一节 | 写过“改版本号”教程的作者、高校帮助页、论坛老帖 | **最值钱**：网上大量旧教程已经失效，这是给它们读者的更新，不是广告 |
| 开源代码 | fcpxml-premiere-xml（MIT）；prproj 代码移植自 prem-down | GitHub awesome 列表、FCP Cafe、开发者论坛 | 已在做（FCP Cafe、awesome.video） |
| 版本对照表（项目版本号 ↔ Premiere 版本） | 数据在 RELEASES 里，页面上没有成表 | 教程作者、Reddit/论坛回答者 | vakago 靠这张表被引用；可以在 2026→2023 页现有一节里放表，不新增页面（第 10 项待确认） |
| 样例文件 | 测试用的 prproj 样例只在仓库里 | 开发者 | 价值低，暂不做 |
| 对比表（XML 导出 vs 直接降版本） | /open-premiere-project-in-older-version/（12-18 起旧 xml-vs 网址 301 到这里） | 高校帮助页（它们现在只推 XML 方法） | 可以在写给高校的邮件里附上 |

## 2. 资源库

字段：来源网址｜主题｜类型｜能否提交、怎么提交｜成本｜有没有真实访问（判断依据）｜对应落地页｜发布或更新日期｜状态｜是否已收录（我们的链接被 Google 收录后再填）。

### A. 高校和培训机构帮助页（学生用学校机房的旧版 Premiere，这是最准的人群）

| 来源 | 主题 | 提交方式 | 成本 | 真实访问 | 落地页 | 页面日期 | 状态 |
|---|---|---|---|---|---|---|---|
| support.emerson.edu …/48214856551067（爱默生学院） | 新版项目怎么在机房旧版打开；已为 2026 更新，只推 XML 方法，提到“机房版本” | 给 Technology & Media 帮助台写信 | 0 | Google "open premiere project in older version" 美国第 4 | / 或 /open-premiere-project-in-older-version/ | 2026 已更新 | 待写信 |
| cloud.wikis.utexas.edu …How to Revert Project Version（UT Austin 传播学院） | 教人改版本号（2026 已失效） | 找维基页面的维护人 | 0 | 同一词美国第 7，也排在 "check premiere pro project version" | / | 未查 | 待写信 |
| sussex.ac.uk 媒体与电影系 links 页 | 实用链接里有 josh 的转换器 | 系技术服务团队 | 0 | 学生 | / | 未查 | 已在 PLAN 第 2 周 |
| dvctraining.co.uk 支持页 | 培训公司的“旧版本打开项目”说明 | 联系表单 | 0 | 学员 | / | 未查 | 待核实 |
| 布莱顿大学 2019 PDF | 降版本说明 | 作者可能已离职 | 0 | 低 | / | 2019 | 低优先级 |

### B. 论坛和问答（只回真实提问）

| 来源 | 主题 | 状态 |
|---|---|---|
| reddit.com/r/premiere/comments/1rhutvi | Premiere 2026 怎么转成旧版本；Google 多个词排第 1～4 | 待回（Reddit 按之前的分工交给 GPT 写） |
| reddit.com/r/premiere/comments/1xzavf1 | Premiere 2027 项目降到 2026；"27 to 26" 排第 1 | 12-28 Jiayi 已回，01-08 复查，落地页 /premiere-27-to-2026/ |
| community.adobe.com feature-requests "Downgrading PR 2026 Projects to Earlier Version" | 官方社区功能请求帖；"2026 to 2025" 排第 4 | 待回 |
| community.adobe.com "Revert back to premiere 26" | 27 降回 26 | 待回 |
| creativecow.net "open a newer premiere pro project on a slightly older" | "downgrade premiere pro project" 排第 6 | 待回 |
| creativecow.net "How can I know with which version of PPro a project file" | 查项目版本，落地页 /prproj-viewer/ | 待回 |
| reddit.com/r/premiere/comments/4w4iap | 看项目是哪个版本做的（老帖，可能已存档不能回） | 先看能不能回 |
| video.stackexchange.com/questions/3804 | 降版本经典问答，25 万浏览 | 已在 backlink-research 第 2 节，Jiayi 自己写 |
| reddit.com/r/ableton/comments/1dhrxzp | Ableton 12 工程用 11 打开 | 待回，落地页 /ableton-12-to-11/（页面不能做推广，回答里只给链接和说明） |
| forum.ableton.com viewtopic.php?t=253025 | L12 转 L11 | 待回 |

### C. 教程和资料站（给作者写信，说明 2026 的变化）

| 来源 | 主题 | 状态 |
|---|---|---|
| 7 个日语教程（vook.vc、tourboxtech.com/jp、jpc-ltd、note.com/kokoshiridouga、studio-bouzu、eguweb、yamatomizu） | 日语降版本教程 | 已在 backlink-research 第 2 节 ；12-28 逐个核实：studio-bouzu、yamatomizu 已提交表单，等回复；tourboxtech 页面无联系方式，不做；jpc-ltd 表单是客户询价用、必填电话，不做；note/kokoshiridouga（2023）只能登录 note 发私信，暂不做；eguweb 打不开；vook 有通用表单，但没看到工具链接，暂不做 |
| note.com/fit_minnow1060/n/n8a6729707c61 | 日语「2026 降到 2025」，"premiere pro 2026 to 2025" 美国第 7 | 12-28 排除：同行，只推自己的转换器（fascomlife.com），没有留言区 |
| larryjordan.com “Transfer Projects Between Final Cut Pro and Adobe Premiere Pro CC” | 只推荐 XtoCC，评论区开着 | 12-28 Jiayi 已发，公开页未见，01-08 复查；/fcpxml-to-xml/ |
| fileinfo.com/extension/prproj | Web 一栏空着，没提版本不兼容（页面 2023-01 更新） | 12-28 Jiayi 已提交，01-08 复查；/prproj-viewer/ |
| Jonathan Rijo 西语教程（2026-11-30） | 教手工改版本号 | 等 01-04 定西语页去留 |
| bbuning.fr/ressources、theavcoach.com/premiere-tips | 法语资源页、英语技巧页 | 已在 backlink-research |
| musicelectronic.co.uk “Loading projects into an older version of Ableton Live” | Ableton 旧版本打开 | 新增，给作者写信 |
| nofilmschool.com “Adobe Premiere update 27.0” | 27 发布文章 | 只作参考，新闻站不收工具链接，暂不做 |

### D. 开源、目录和评测站

| 来源 | 状态 |
|---|---|
| FCP Cafe（GitHub PR） | 等合并 |
| awesome.video（krzemienski）、awesome-video（sitkevij） | 前者等审核，后者第 2 周 |
| AlternativeTo、VideoHelp | 审核中 |
| SaaSHub、Product Hunt | 已上线 |
| Adobe Exchange | vakago 在这里卖 $9.95 面板插件。我们若将来做免费面板插件可以上架，**要新开发，先不做** |
| github.com/itsAnchorpoint/AEP-Downgrader | After Effects 降版本的开源项目，和我们没有直接关系，留作找词参考 |

## 3. 什么样的渠道算“能带来真实用户”

一条资源要满足下面任意一条，才排进优先队列：
- 页面本身在 Google 上有排名，且就是我们的目标词：A、B 两组大多是这样，排名是 12-08 在美国 Google 上看到的；
- 是目标人群自己的地方，比如学校帮助页、剪辑师论坛、制作人论坛；
- 我们的链接能被 utm 或 Cloudflare 的引荐来源看到，以后有真实访问就把访问数记进表里。

已经上线的外链，每周在周报里看一次引荐来源。没有访问、也没有被收录的，就不再投入。
