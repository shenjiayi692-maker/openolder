# OpenOlder 待办清单

这是 openolder 唯一的待修、待办清单。任何会话开工前先读这里；做完一项，就把状态和日期写回来。
已做好没上线、以后再定、评估过不做、最近上线的一览在 `docs/UNRELEASED.md`，有变化时同一次提交里更新。
策略、扫词规则和候选词不放在这里，放在 Jiayi 的《新词工具站执行手册》（Claude 文档）里。

每条写清楚：问题、证据、状态、下一步、日期。完成的项移到“最近完成”，只保留最近一个月的。

## 待办

### 1. 读取失败：剩下 zip 类失败待查
- 证据（D1，11-24 至 11-27）：`analyze_fail` 里 `error:zip:zip` 5 次（首页 3、/pt/ 1、/premiere-2026-to-2025/ 1，其中 2 个大于 50 MB），说明用户传了 zip 但里面没找到 .prproj，或解压失败；另有 `error:mp4` 1 次、`error:prin` 1 次（传错文件）。`not_project:prproj:xml` 0 次，“用户传未压缩 XML”的推测目前没有证据。
- 11-28 起分开统计 ZIP 解压失败（zip_unpack）和单个 ZIP 解开后缺少工程（zip_no_project）。旧的 5 次无法追溯归类。按自然使用的新增原因决定是否调整入口说明或优化解压。
- 12-12 查 D1（11-28 至 12-11）：ZIP 解压失败 0 次，ZIP 里没有工程 2 次（1 个大于 50 MB）。同期单个转换约 1000 次以上，读取失败总共约 20 次，失败率很低。.prp 后缀（12-08 已按内容识别）、After Effects 文件（12-08 已提示）、拖进 FCPXML（12-11 已提示并指向 /fcpxml-to-xml/）都已由其他会话修好，修好后没再出现。剩下的 no_older 7 次是工程本来就是目标版本或更旧，提示文字已说明，不改。/fcpxml-to-xml/ 上 .fcpxmld 包失败 7 次（同期成功 37 次），12-12 已改成直接拖整个包也能读（读包里的 Info.fcpxml），smoke-tools 加了用例。
- 状态：ZIP 这一项可以关闭；01-04 再看一次 tl_fail bundle 是否降下来（用文件选择器选包仍会失败，提示已改成“把包直接拖进来”）。
- 日期：2026-12-12 更新

### 2. “工程可能已损坏”页：4 周后看效果
- 状态：11-23 已在页面上加了从 Auto-Save 找回旧版本的步骤（da7a28c）。
- 下一步：12-21 前后看这一页的点击和分析失败有没有变化。
- 日期：2026-11-24 记录

- 11-28 查 GSC，过去 3 个月窗口里有数据的日期为 11-11 至 11-26。全站 59 点击 / 752 曝光；27→2026 页 2 / 84，平均排名 7.1，可见查询只有两条各 1 次曝光；损坏页 0 / 23，平均排名 11，完整报错词 4 次曝光。当前保留两个标题，12-21 按页和查询复查。另关注 PRPROJ→XML 页（0 / 78）和 Production 页（0 / 66）。

### 4. Shorts 置顶评论和相关视频（等手机号验证）
- 状态：横屏视频 11-27 已发布 https://youtu.be/QFufWWuYIzQ ；Shorts 11-27 已发布 https://youtube.com/shorts/pMvr-etf9OE 。
- 11-27 已用 @JiayiBuildsTools 在 Shorts 下发了带 openolder.com 链接和完整视频链接的评论。
- 12-02 已用 @JiayiBuildsTools 在第二条 Shorts（Dh_ag3iuMhM）下发了评论，带横屏版和 /fcpxml-to-xml/ 链接（Shorts 评论里的链接点不了，只能复制）。注意：Jiayi 的 Chrome 里 YouTube 默认可能是 China Care Explained 频道，发评论前先确认头像是粉色 J。
- 12-02：第二条视频的 Shorts（Dh_ag3iuMhM）也想把“相关视频”设为横屏版 RaOVKaLzZ1A，同样要求先验证手机号，验证后一起做。
- 11-28 决定（Jiayi）：暂不验证手机号，先不置顶，不影响发布。12-01 再次确认先放着。以后方便时去 youtube.com/verify 验证，再在评论 ⋮ → Pin；验证后也能传自定义缩略图。
- 日期：2026-11-27 记录

### 5. 目录站收录
- AlternativeTo：11-15 已提交，在审核队列（Gmail 有提醒），不要重复提交。
- VideoHelp：11-25 表单已填好，Jiayi 已提交，等审核（官方说可能要几周）。
- SaaSHub：要 Jiayi 自己注册、自己填（提交页要求 AI 代理让真人提交）。12-01 已在 Jiayi 的 Chrome 打开提交页（已登录），文案用对话里给的新版（含 27、查看器和 FCPXML 转换），由她提交。12-01 Jiayi 已提交；为加快审核，模板 head 加了 SaaSHub 验证 meta（saashub-verification），验证已通过（状态 ACTIVE，每季度要在 https://www.saashub.com/manage/openolder 点一次 Verify，下次约 2027-03）。资料已改：描述换新版、分类只留 Video + File Converter、竞品 Adobe Premiere Elements / Premiere Pro / Final Cut Pro / DaVinci Resolve、价格 Free；Features 页面找不到，暂不填。验证 meta 留着。填法见 `docs/promotion/directories.md` 顶部状态说明；联系邮箱用 hello@openolder.com，竞品至少填一个。
- Product Hunt：12-01 在 Jiayi 的账号里建了发布草稿（名称、标语、描述已填，新产品页）。素材放在 https://openolder.com/press/ （logo-240.png 和 3 张 2540×1520 截图）。12-01 晚已补齐 logo、3 张图、演示视频（YouTube 横屏那条）、价格 Free、标签 Video + Productivity、角色 Maker、第一条评论；Jiayi 已排期：2026-12-02 00:01 PST 发布（北京时间 12-02 16:01），产品页 https://www.producthunt.com/posts/openolder 。发布当天在评论区回复问题；不要求人点赞。
- Adobe 论坛 #4（“Has version 2026 killed…”）：12-01 Jiayi 已发出（12-01，帖子回复数 7→8）；同帖 12-01 有人推 downgradekit.com（只转 XML）。
- Show HN：12-01 Jiayi 注册了 HN 账号，但发帖时被拦到 news.ycombinator.com/showlim：HN 暂时限制新用户发 Show HN（新人涌入太多），要求先正常参与社区一段时间。决定：先放着；Jiayi 有空时在视频剪辑 / 开发相关帖子里正常评论（不提自己网站），2027-01 再试一次。HN 规定帖子里不能放 AI 生成的文字、也不能自动发帖，所以标题和正文由她自己写，Claude 只给要点。
- 12-02 推广外链执行计划写进 `docs/promotion/PLAN-2026-12.md`（依据哥飞知识库，12 月页面冻结期以推广为主，目标 12-31 前新增 10～15 个真实引荐域名，外链记录表在第 5 节）。定时任务“OpenOlder 每日待回复巡检”每天北京时间 08:43 在 Jiayi 的 Chrome 里查 Gmail、Product Hunt、YouTube、GitHub、Adobe 帖子和 HN 回复，只读不发，附回复草稿（HN、V2EX 不附）；12-02 21:47 另有一次 Product Hunt 当天加检。
- 12-03 竞品外链研究和新目录核实完成（`docs/promotion/backlink-research-2026-12.md`）。本周可做：
  - FCP Cafe 的 GitHub PR，文件在 `docs/promotion/fcpcafe/`；
  - awesome.video 表单；
  - Video Production Stack Exchange 老问题 #3804 下作答，由 Jiayi 自己写。
  - 另外，新竞品 DowngradeKit（12-02 上线，把 .prproj 转成 XML 或 FCPXML，免费预览，$5 或 $15 付费导出）留作 12-21 复盘 prproj-to-xml 页的参考。
- 下一步：12 月中查一次三家有没有通过；通过后把链接记到这里。
- 日期：2026-11-27 记录

### 7. 扩展页候选（选词线 11-28 路线图）
- 来源：选词线的补充（Jiayi 本机 `~/Projects/哥飞知识库/页面路线图-openolder-2026-11-28.md`）。降版本类词在 Semrush 美国库单个只有每月 20–30 次，以后选页以本站 Search Console 的真实查询为准，Semrush 只作参考。
- 11-28 Jiayi 决定 ①②③ 都做（“都做了吧”）。① ② 已上线，见“最近完成”；下面是还要人做和要看的。
- **① /prproj-viewer/ 待办**：11-29 上线（Jiayi 同意推到 demo-v0.1）。12-01 Jiayi 已推 IndexNow；同日在 Search Console 检查网址，/prproj-viewer/ 和 /fcpxml-to-xml/ 都已是“网址已收录”，无需再请求编入索引。12-21 看 Search Console 里 prproj file / prproj viewer / open prproj 一类查询和 D1 的 view_ok / view_fail。
- **② /fcpxml-to-xml/ 待办**：11-29 Jiayi 回复“测试通过”（真软件导入测试），已去掉 beta 标签。12-21 看 D1 的 tl_ok / tl_fail 和 Search Console 里 fcpxml 相关查询。
- **③ After Effects 降版本：技术检查结论（11-29）——技术上有门路，但这次不做页面。**
  - .aep 是 RIFX 二进制（大端 RIFF），开头 `head` 块里有一个“文件格式版本”字节（AE 大版本号 + 71，AE 26 = 97），AE 打开时只要这个值比自己大就拒绝。这和 Premiere 27→2026 的情况类似：门槛可能主要是版本号。
  - 但不只是版本号：开源的 MIT 解析库 forticheprod/aep_parser（py_aep，能读也能写 .aep）整理了各版本新建工程写入的块的差异（例如 AE 26 新增 UTF-8 代码页标记和视图图层字段，AE 25 新增标记材质阴影 alpha 等）。真实工程里新版本特效、表达式引擎等数据更多，降版本要按版本删改这些块，风险比 Premiere 高。
  - 需求面：AE 自带“另存为前两个大版本”（26 可存 25.x / 24.x），所以真正需要的是“手上没有新版 AE 的人”，和 Premiere 那边的用户是同一类人。
  - 没法在这里验证：该库的 AE 2018 / 2022–2026 样例工程存在 Git LFS 里，这里拿不到实体文件；更关键的是要真 AE 打开才算数。
  - 如果以后要做，第一步：Jiayi 在 Creative Cloud 装 AE 2026 和 2025，用同一个简单工程分别保存两份发给 Claude 比对；先只做“新一版 → 上一版”，并且等本站 Search Console 出现 after effects / aep 相关查询再排期。
- **不做**：prproj 转 mp4（要渲染整个工程，浏览器做不到）；不给 SketchUp、Illustrator 等专有格式做假的降版本工具，最多写“各软件如何另存旧版本”的教程页。
- 日期：2026-11-29 更新

### 8. 批量上页面风险自评（2026-12-02，只评估未改代码）
- 背景：哥飞“新站批量上页面必死”+ 2026-03 核心更新打击换词模板页。按他的标准逐页自查。
- 新站判断：是新站。域名 2026-11-13 在 Cloudflare 注册（RDAP），同日起正式收录（之前 pages.dev 预览为 noindex）；GSC 外部链接 0（报告有滞后，已知外链只有 GitHub 仓库、SaaSHub、YouTube 简介、Adobe 论坛帖，远少于 100）；DR 未知（Ahrefs 查不到，3 周新域名按接近 0 看待）。
- 收录（GSC 页面报告，更新到 11-27）：已编入 21，未编入 4 = 3 个 http/www 跳转（正常）+ 1 个 /cdn-cgi/l/email-protection 404（Cloudflare 邮箱混淆，无害）；“已发现-尚未编入”0，“已抓取-尚未编入”0。11-29 后的 3 个新工具页不在这份报告里，之前检查网址时已收录。
- 效果（GSC，数据到 11-29；28 天和 3 个月相同，因为站点从 11 月中才有数据）：全站 81 点击 / 1030 展示。
- 可收录页面 24 个（sitemap 23 + /licenses/），分组：
  - 版本组合工具页 4（pages.json）：27→2026（6/118，位 6.8）、2026→2025（14/194，位 5.0）、2026→2023（7/74）、2026→2024（1/75）。同一个工具，差异是默认目标版本和文案；27→2026、2025、2023 各有独立内容（27 新命名 / 2026 缺字段 / 可选到 CS4），2024 页正文基本是“和 2025 一样”，最像换词模板。
  - 报错/问题页 2：project-saved-in-newer-version（0/37）、project-could-not-be-loaded-damaged（0/41，有 Auto-Save 找回步骤）。真实报错词，有展示无点击。
  - 指南/对比页 4：open-premiere-project-in-older-version（0/75，位 28）、premiere-xml-vs-project-downgrade（0/28，位 33.5）、premiere-production-downgrade（0/82，Production 文件夹是独立功能）、prproj-to-xml（1/93，位 31.7，查询多是“prproj to xml converter”，但页面并不提供 XML 转换，需求和页面有错位）。前两页互相重叠，也和首页抢“open in older version”。
  - 手写工具页 4：ableton-12-to-11（7/135）、prproj-viewer、fcpxml-to-xml、xml-to-fcpxml（后三页 11-29 至 12-01 上线，尚无数据）。功能各不相同；fcpxml-to-xml 和 xml-to-fcpxml 是同一转换器的两个方向。
  - 站点页 3：about（7/40）、changelog（0/17）、licenses（0/5）。
  - 多语言 6（11-21 上线，Claude 翻译，未经母语者校对）：es/ja/pt 首页（5/2/4 展示）和 es/ja/pt 的 2026→2025（31/16/7 展示），合计 1 点击。GSC 可见查询里没有西/日/葡语词（反而有几条法语“prproj en xml”）。工具界面也已翻译，所以不是纯文字复制，但需求证据很弱。
- 分类：
  - A 保留：首页、27→2026、2026→2025、2026→2023、两个报错页、production-downgrade、ableton、prproj-viewer、fcpxml-to-xml、about、changelog、licenses。
  - B 改进（12-21 看数据再动，一次只改一处）：2026→2024（补 2024 独有内容，或并入 2026→2023 的“2023 及更早”页并 301）；open-premiere-project-in-older-version 与 premiere-xml-vs-project-downgrade（考虑合并成一页并 301）；prproj-to-xml（标题和开头对准页面真能做的事）；6 个多语言页（不再扩语言、不再加译页）；xml-to-fcpxml（观察）。
  - C 合并或 noindex：目前没有。在 openolder.com 上最早的页面才上线约 3 周，不满 4～6 周，且几乎每页都有展示。
- 结论：风险等级“中”。不是高：页面少（24 个），每个英文页都带能用的工具，全部被收录，绝大多数有展示。不是低：新站，且有 3 处符合被打击的形态（2024 换词页、两个重叠的指南页、无需求证据的机器翻译页）。
- 12-02 Jiayi 确认按此执行（“按你说的做”）。已在本对话排了 3 个定时提醒：12-21 10:17、2027-01-04 10:23、2027-01-12 10:29（北京时间），到时 Claude 拉 Search Console 数据、提方案，Jiayi 确认后才改代码。
- 待办（Jiayi 确认后才动代码）：
  1. 现在：不删页、不新增页面。11-29～12-01 这批 3 个工具页就是当前批次。
  2. 12-21 复盘（已排期）按上面 B 项逐个决定，每次只做一项合并或改写，合并用 301 不用删除。
  3. 2027-01-04（多语言上线满 6 周）：6 个译页若仍几乎 0 点击，先给 ja、pt 两组加 noindex，es 视数据定；不加法语页，除非法语查询继续增多。
  4. 2027-01-12（xml-to-fcpxml 满 6 周）：若 0 展示，并入 fcpxml-to-xml（301）。
- 12-05 Cloudflare 数据补充（给 01-04 多语言复查用）：
  - Web Analytics（已排除机器人）近 30 天：1.3k 次访问。
  - 访问最多的国家：美国 190、印度 180、日本 160、韩国 130、巴西 80。
  - 来源：直接访问 1.05k、Google 180、Reddit 30、ChatGPT 20、Bing 10。
  - 落地页：首页 570、27→2026 310、2026→2025 250。B 类页面几乎没有真人访问。
  - 日本访问多，但落地页前 5 名里没有 /ja/，所以日本访客多半是落在英文页上。01-04 复查时要单独看 /ja/ 页本身有没有访问，不能直接当成日语页有需求的证据。韩国没有对应页面，暂不加。
  - 看真人数据用 Web Analytics；Cloudflare 首页的 Unique Visitors 含爬虫和扫描器，偏高约 3 倍。
- 今后上新页节奏：每批最多 5 个（全站规模小，比哥飞的 10 个更保守）；上一批在 GSC 有收录和展示后（约 2～3 周）再上下一批；每页必须是独立能用的工具或独立功能，一个页面对应一个关键词；不再做版本组合页（Premiere 出新版时只加一页“新版→上一版”），不再加语言，除非 GSC 出现该语言的真实查询。
- 日期：2026-12-02 记录
- **12-18 复盘（Jiayi 12-18 同意复盘直接做第一步）**
  - GSC 最近 28 天（到 12-17 左右）：全站 317 点击 / 3.06k 展示，CTR 10.3%，平均排名 15.5（12-02 时是 81 / 1030）。收录报告（更新到 12-14）：已编入 24，未编入 4 = 3 个跳转 + 1 个 404（和 12-02 相同，无“已发现/已抓取-尚未编入”）。
  - 查询：品牌词 openolder / open older 69 点击；“how to open premiere project in older version”类长尾排第 1；“premiere pro downgrader / downgrade premiere”排 50 左右；“prproj to xml”一族约 30 个变体、每个 6～10 展示、排 26～50、0 点击（含法语“prproj en xml”）；“ableton 12 to 11 converter”排 6。
  - D1（11-20 起，含少量测试）各页成功/失败：首页 convert_ok 1005 / analyze_fail 46 / crash 8；27→2026 632 / 18 / convert_fail 3；2026→2025 396 / 5；2026→2023 114 / 2；2026→2024 31 / 0；ableton als_convert_ok 39 / als_fail 1；fcpxml-to-xml tl_ok 50 / tl_fail 17；xml-to-fcpxml 18 / 4；prproj-viewer view_ok 7 / view_fail 2；prproj-to-xml convert 11 + xml_extract_ok 5；ja 首页 46、pt 首页 33（另 /pt 无斜杠 5）、es 首页 21；damaged 10 / analyze_fail 5；saved-in-newer 14；open-in-older 5；production 2；xml-vs 0（3 次访问）。
  - 每页结论（点击/展示 · D1 转换）：
    | 页面 | 28 天 GSC | D1 | 结论 |
    |---|---|---|---|
    | 首页 | 130/535 | 1005 | 保留 |
    | 2026→2025 | 59/601，位 6.6 | 396 | 保留 |
    | 27→2026 | 55/573，位 5.7 | 632 | 保留 |
    | ableton-12-to-11 | 26/330 | 39 | 保留 |
    | about | 12/153 | — | 保留 |
    | 2026→2023 | 5/204，位 21 | 114 | 保留 |
    | 2026→2024 | 3/126，位 15 | 31 | 先保留：有点击、有转换，不比 2023 页差；01-04 再看，若仍只有个位数点击再并入 2023 页 |
    | prproj-to-xml | 4/249，位 35 | 11 + 提取 5 | 改写（下一步）：标题和开头对准“prproj to xml converter”一族查询，说清楚页面能提取什么、不能做什么 |
    | project-saved-in-newer-version | 0/116，位 15 | 14 | 改写（之后）：标题/描述，有展示无点击 |
    | project-could-not-be-loaded-damaged | 0/48，位 8.4 | 10 | 改写（之后）：排第 8 仍 0 点击，改标题 |
    | open-premiere-project-in-older-version | 1/149，位 24 | 5 | 保留，已吸收 xml-vs 页内容 |
    | premiere-xml-vs-project-downgrade | 0/51，位 30 | 0 | **合并（已做）** → 301 到 open-premiere-project-in-older-version |
    | premiere-production-downgrade | 0/209，位 36 | 2 | 保留观察（独立功能） |
    | prproj-viewer | 0/29 | 7 | 保留（上线不满 3 周） |
    | fcpxml-to-xml | 1/32 | 50 | 保留 |
    | xml-to-fcpxml | 2/37，位 39 | 18 | 保留：有展示有点击，01-12 的“0 展示就合并”条件已不成立 |
    | es / ja / pt 首页 | 10/51、7/17、3/34 | 21、46、33 | 保留：有点击有转换（比 12-02 证据强） |
    | es / ja / pt 2026→2025 | 2/52、0/27、0/7 | 4、10、1 | 01-04 按原计划判断（pt 最弱） |
    | changelog / licenses | 0/33、0/26 | — | 保留（站点页） |
  - 12-18 已做（一次只动一处）：premiere-xml-vs-project-downgrade 并入 open-premiere-project-in-older-version。对比表补了 4 行（项目设置、效果和关键帧、字幕图形、能否给其他剪辑软件用），3 条 FAQ 搬过去；旧网址在 public/_redirects 301 到合并页；从 pages.json、站点地图、计数白名单里去掉。全站可收录页 24 → 23。npm test 47/47，三个 smoke 都 failures: 0。
  - 12-18 Jiayi：“都做，开并行 agent 做”。①② 当天一起做了（所以这三页的效果和 xml-vs 合并分不开，看 GSC 时按页面分别看）：
    - prproj-to-xml：标题 → “PRPROJ to XML Online: Free Premiere Project Converter”；描述、副标题、开头一上来说清楚下载的是 Premiere 自己的项目 XML，不是 Final Cut Pro XML，怎么拿 FCP XML。顺手改掉两处原有错误：第 4 步说 Final Cut / Avid 能导入 FCP XML（Final Cut 只认 .fcpxml，改为指向本站 XML→FCPXML 工具，删 Avid）；FAQ 说“只有 Premiere 能写 FCP XML”（付费服务 PR2XML 已能从上传的项目重建，改为不点名的说法）。新增一条 FAQ 指向 PRPROJ 查看器。能力描述已逐条对照代码（xmlExtract 只做解压，不转格式）。
    - project-saved-in-newer-version：标题 → “Saved in a Newer Version of Premiere Pro? Open It in Yours”；开头补“Premiere 没有另存为旧版本”。
    - project-could-not-be-loaded-damaged：标题 → “"The Project Could Not Be Loaded, It May Be Damaged": 3 Fixes”（三种办法页面原本就有）；副标题和开头写明两种原因，并说明工具修不了真正损坏的文件。
    - npm test 47/47，三个 smoke 都 failures: 0。
  - 12-19 Jiayi：真 Premiere 打开同名批量（_2 后缀）两个都能打开 ✔；真手机看“有点挤”。当天修手机排版（只在 560px 以下生效）：对比表改成一行一张卡片（之前 4 列挤成 5 行一格），4 条 ✓ 卖点排成一列，More free tools 工具名不再从中间断行；并把合并页里“XML 也能给 Avid 用”改成“例如 DaVinci Resolve”（与 prproj-to-xml 页一致，没有 Avid 能导入的依据）。关于页“based in Canada”：Jiayi 之前已定“都写加拿大”，不再待办。
  - **12-21 定时复盘**（只提方案，不改代码）：Chrome 未连接，Search Console 和 Cloudflare Web Analytics 这次没拉到，GSC 沿用 12-18 的数据（12-18 改的 4 处才 3 天，GSC 本来也看不出变化）。D1（12-05 起 view 来源）：chatgpt.com 1204（落地页：首页 483、27→2026 403、2026→2025 170、2026→2023 44）、direct 764、google 321、站内 186、Adobe 社区 utm 54（全到 27→2026）、bing 42、reddit 33（27→2026，不是我们发的）、videohelp.com 10（到首页，12-07 起，收录页面待 Chrome 恢复后核实）、youtube 6、fcp.cafe 1。ChatGPT 是最大来源，约为 Google 的 4 倍。每日访问工作日约 200～270、周末约 100（12-19/20 下降是周末，不是改版影响）。11-21 起完成情况：analyze_ok 2452 → convert_ok 2529（批量会多出），analyze_fail 81；时间线 tl_ok 82 → tl_download 74（90%）；查看器 view_ok 7 / view_fail 2；Ableton als_ok 41 → 42；opened 17；video_play 22；tip_click 1。最常见失败：no_older 16（文件本来就是旧版）、worker 崩溃 9、FCPXML 拖到 Premiere 页约 12（55e14a2 已加跳转提示）、.fcpxmld 包 7（12-12 已修）、After Effects .aep 约 5（需求信号，不在本站范围）、not_project 6。
    - 方案（一次一处，按先后）：① 现在不再动页面：12-18/19 刚改了 4 处（xml-vs 合并、prproj-to-xml、两个报错页），至少等到 01-04 再看效果；② 01-04（已有定时）：2026→2024 页（保留，除非仍只有个位数点击 → 301 到 2023 页）；pt 的 2026→2025（最弱，仍 ~0 点击就 noindex）；es/ja 2026→2025 和三个语言首页保留；对比三页改写后的点击（基线 prproj-to-xml 4/249、saved-in-newer 0/116、damaged 0/48）；③ 27→2026 和损坏页标题：前者 55/573 排 5.7、CTR 9.6% 保留；损坏页 12-18 已改，01-04 一起看；④ xml-to-fcpxml 保留（2/37，已有外链 12-20 Adobe 社区）；fcpxml-to-xml 保留（12-20 Adobe 社区外链）；prproj-viewer 保留观察。⑤ Live 13→12 页仍在 live13-prep 分支，等真实 Live 13 工程。
  - 12-24（工具改动，不是页面改动；Jiayi 同意）：12-23 有访客在 /xml-to-fcpxml/ 连续 5 次失败（4 次 empty、1 次 bundle_empty），提示只说“没有链接到素材的片段”。现在提示会列出文件里有几个嵌套序列 / 多机位 / 字幕图形，并告诉 Premiere 用户：打开嵌套序列，单独导出它的 XML 再拖进来。计数里的原因细分为 empty:nested / empty:multicam / empty:titles，以后能看出卡在哪。开源仓库 fcpxml-premiere-xml 同步到 1.0.1。npm test 48/48，三个 smoke failures: 0。
  - 剩下：③ 01-04 多语言 + 2024 页一起看（要满 6 周数据，不提前做）。01-04 复查时也看这三页的点击有没有起来（基线：prproj-to-xml 4/249，saved-in-newer 0/116，damaged 0/48）。

### 9. 按哥飞 19 条 SEO 技巧评估（2026-12-06，只评估未改代码）
- 依据：哥飞 2026-12-03《我在深圳讲的19个SEO实战技巧》第 10、11、16～19 条，加 12-05 外部体检。
- 核对方式：12-06 重新抓线上 24 页，线上与仓库构建一致。GSC 取近 3 个月数据，到 12-06：全站 155 点击 / 1690 展示，平均位置 15.8。收录 24 页，未收录 4 页：3 个跳转属正常，1 个 404 是旧网址。
- 外部体检核对：
  - Ableton 页正文只有 130 词（体检说 205 词，是把页头页脚算进去了），5 个内链，2 个 H2。确实偏薄。
  - 日语页：/ja/ 867 字，/ja/2026→2025 1427 字。按日文 2～2.5 字约等于 1 个英文词折算，分别和英文首页（312 词）、英文 2026→2025（447 词）的篇幅相当。内容是同一套段落的完整翻译，不算薄。
  - 精确词 "premiere pro 2026 to 2025" 不在标题、开头、H2 里，但 GSC 里也没有这个词的展示。
- 各页 GSC 数据（点击/展示/平均位置）和主要查询：
  - 首页 76/282/14.8：一半是品牌词 openolder；非品牌词 "convert premiere (pro) project to older version" 位置 8.4，展示 25，但这个词组不在标题、开头、H2 里。
  - 2026→2025 30/333/6.2：查询多是 "how to open (premiere) project in older version"（位置 1），"how to open premiere pro 2026 project in 2025" 位置 8.1。
  - 27→2026 14/206/6.5：可见查询很少。
  - ableton 11/176/7.3：可见查询有 "open ableton 12 project in 11"（位置 1）、"convert ableton 12 project to 11"（位置 17），大部分展示被 GSC 隐去了。
  - 2026→2023 7/117/16.2；2026→2024 3/110/10.2：2024 页几乎只有品牌词。
  - prproj-to-xml 2/162/35.7：全是 "prproj to xml (online) converter" 类查询，还有法语 "convertisseur prproj en xml"。用户要的是在线转换，页面却在解释为什么转不了，需求和页面错位。
  - production-downgrade 0/129/28.0、open-premiere-project-in-older-version 0/107/26.5：查询是 "save premiere project as older version"、"premiere pro downgrader" 一类，和首页抢同一批词。
  - 两个报错页 0/54 和 0/46；es/ja/pt 六页合计 2 点击、约 100 展示，几乎全是品牌词，只出现过一条西语词 "como guardar un proyecto de premiere en una version anterior"（位置 32）。
- 改动清单（按优先级）。全部只改现有页面、不新增页面；每次只做一项，做完等 1～2 周看 GSC 再做下一项：
  1. **prproj-to-xml：补工具能力 + 改标题和开头。** 在现有页面加一个“下载项目里的原始 XML”按钮（在浏览器里解压 .prproj 即可，不上传）。标题和开头改成真实能做的事，例如 "PRPROJ to XML: Extract the XML from a Premiere Project (Online, Free)"，并写明这不是 Final Cut Pro XML。展示最多、错位最明显（原第 8 项 B 类，提前做）。
  2. **首页：把 "convert a Premiere Pro project to an older version" 放进开头第一句和一个 H2。** 标题先不动，品牌词点击都来自首页。
  3. **Ableton 页：加内容，不 noindex。** 它有 176 展示、11 点击，体检里“没有曝光才 noindex”的条件不成立。补“怎么用”步骤、Live 11 打不开或缺设备时怎么办、哪些 Live 12 功能会丢、FAQ，加一个 H2 "Convert an Ableton 12 project to 11"，正文补到约 500～800 词，不注水。页面继续免费、无广告、无付费推广（live_set 非商业许可）。
  4. **2026→2025：在 H2 和开头里写一次 "Premiere Pro 2026 to 2025"。** 标题不动，这页位置 6.2、点击率 9%，已经在涨。
  5. **2026→2023：补“选 2023 还是 2022、更老版本会丢哪些东西”。** 正文只有 247 词；查询里有 "downgrade premiere project 2026 to 2023"。
  6. **多语言页本地化（第 16 条），先核实再改：**
     - es 页没有西语官方报错原文 "Este proyecto se ha guardado en una versión más reciente de Adobe Premiere Pro y no se puede abrir"，西语用户在 Adobe 论坛发帖时用的就是这句（官方原文的重音和大小写要再核实）；首页也没有 "guardar"。
     - pt 页没有 "salvar" 和葡语报错原文。
     - ja 页通篇用“旧バージョン”，没有“下位バージョン”“下位互換”等日本用户常用说法，也没有日文官方报错原文。日文原文要在日文版 Premiere 截图或日文 Adobe 社区里核实，不能凭翻译猜。
     - 做法：每种语言在标题、开头、一个 H2 里各补当地说法和报错原文，一次改一种语言。01-04 的 noindex 判断照旧。
  7. **留到 12-21 复盘再定（原第 8 项 B 类）：** 2026→2024 并入 2023 页；open-premiere-project-in-older-version 和 premiere-xml-vs-project-downgrade 合并；production-downgrade 的标题对准 "Production"，避免和首页抢 "downgrader"。
  - 不改的：FAQPage/HowTo 结构化数据已不出富结果，但无害，不专门去删。
- 收费设计（第 18、19 条，目前未收款，只是方案）：
  - 现状：Cloudflare 真人访问近 30 天约 1.3k。按哥飞粗算，挂广告约 $5/千访问，即每月约 $6；付费工具约 $100/千访问，即每月约 $130。付费比广告合理，但量还小。
  - 竞品参照：DowngradeKit（12-02 上线）免费预览，导出 $5 买 24 小时、$15 买 30 天。
  - 免费做到哪一步（获客）：单个项目降到任意版本、两个报错页、PRPROJ 查看器、FCPXML/XML 互转（已 MIT 开源，留作外链和信任来源）。Ableton 页因许可必须永久免费。标题里 "Free" 的页面，免费承诺保持不变。
  - 可收费的：批量转换（一次多个项目）和整个 Production 文件夹/zip，这两类是工作室和团队的需求，愿意付钱的概率更高。可选价格：参照 DowngradeKit 的 $5/天、$15/30 天，或一次性 $9～19 买断。
  - 风险：
    - 收费逻辑在浏览器里，懂技术的人能绕过；接受这一点，目标用户是赶时间的剪辑师。
    - 收费需要 Jiayi 开 Lemon Squeezy 或 Paddle 这类代收税的平台账号。
    - production-downgrade 页标题含 "Free"，开收费时要改，点击率可能掉。
    - prem-down 是 MIT 许可，商用没问题，归属声明照留。
  - 什么时候定：先确认 D1 有没有分开记录“批量”和“Production”的使用次数，没有就先加计数（要改代码，等确认）。等 GSC 加 Cloudflare 每周来自搜索的真人访问稳定在约 300 以上，且批量/Production 有人在用，再开收费。建议在 12-28 月底总结时看数据决定。
- 状态（2026-12-06 晚）：Jiayi 说“能做的全部开并行agent做”，第 1～6 项已一起上线（4 个分支合并，测试全过）：
  - 1 prproj-to-xml：页面新增“Download the project XML”（浏览器里解压，多项目/Production 打包 zip；计数 xml_extract_ok/fail），标题改为 "PRPROJ to XML: Extract the XML from a Premiere Pro Project (Free, Online)"，写明不是 Final Cut Pro XML。changelog 1.9。
  - 2 首页：开头第一句和新 H2 都含 "convert a Premiere Pro project to an older version"；标题未动。
  - 3 Ableton：正文约 130 → 约 790 词（步骤、转换改了什么、Live 11 没有的功能、打不开怎么办、报告说明、FAQ）。仍免费、无广告、无付费推广。注意：als.js 会清空 Mixer/Sends，页面没有承诺混音设置全保留，提示用户检查发送量；有真实工程时验证一次发送量是否保留。
  - 4 2026→2025：开头和一个 H2 含 "Premiere Pro 2026 to 2025"；标题未动。
  - 5 2026→2023：新增“选哪个版本”“越往回丢得越多”两节（约 240 词）。
  - 6 es/ja/pt 首页和 2026→2025：标题、开头、一个 H2 加当地说法。日文官方报错原文已核实（Adobe 日本官方公告 + 用户帖逐字一致）并替换了原来编的写法；西语只用了多人一致的片段 "se ha guardado en una versión más reciente"；葡语报错原文查不到，没写；日文“下位バージョン/下位互換”找不到真实用例，没用，改用 Adobe 日文公告里的“以前のバージョン”。
- 注意：6 处一起改，之后排名变化分不清是哪一处带来的。12-21 复盘按页面分别看，改动日期统一记为 12-06。
- 第 7 项（合并类）照旧留到 12-21；收费部分等数据和 Jiayi 开收款账号。批量/Production 使用次数 D1 已经在记（convert_ok 的 detail 前缀是 single/batch/production），不用加代码。
- 日期：2026-12-06 记录，同日上线

### 10. 按「不晚」老词实战补评估（2026-12-08，只评估未改代码）
- 依据：哥飞公众号 2026-12-07《做老词，什么时候都不晚》（龙门客栈 S01E05，嘉宾「不晚」）。这是群友的个人经验，不是哥飞原话；和哥飞知识库冲突的地方按哥飞，下面标【冲突】。
- 详细材料：看站表 `docs/research/competitors-2026-12.md`；外链资源库 `docs/promotion/backlink-library.md`。
- 冻结期照旧：12-21 复盘前不新增页面；12-06 已经一次改了 6 处，现有页面要等 12-21 看完数据，之后每次只改一处、隔 1～2 周。

**1. 竞品深拆（结论）**
- 美国 Google 首页前 3 名：
  - downgrader.elements.tv：只改版本号，2026 工程会坏；
  - joshcluderay.com：要上传，同样会坏；
  - vakago-tools.com：支持 2026、不上传，有 51 个版本组合页；网页免费，Premiere 内的面板插件卖 $9.95。
- 1 年内的新站：
  - olafmotion.com（2026-02 注册）：免费、限 25 MB、单文件，用工具给设计服务导流；
  - pr2xml.com（2026-02 注册）：要上传、要注册；13 个免费小工具引流；收费是一次性的，单项目 €25，终身 €75（默认推荐），没有订阅。
- 获客：都是 SEO 加内页；vakago 另有 Adobe Exchange，pr2xml 另有博客和联盟计划。没有发现靠社媒起来的。
- 我们多给的：2026 能真正打开、不上传、无 25 MB 上限、批量和 Production、27→2026、CS4 起的全部版本、查看器、XML 导出、三种语言。
- 能做得更好的：
  - 版本对照表（vakago 靠它被引用）；
  - 27 页里用上用户的叫法 "2027"、"27 to 26"；
  - 手机顶部导航折成两行；
  - prproj-to-xml 页的箭头标签应为 ".prproj → XML"。
- 没查完：Ahrefs 人机验证，olaf 和 pr2xml 的外链与页面流量待补；Wayback 12-08 停服，历史变化待补。

**2. 外链：跳出 AI 圈**
- 新资源库已建：高校帮助页 5 条、论坛 10 条、教程 5 组、开源/目录 6 条，都有落地页和状态。
- 最准的人群是“学校机房装旧版 Premiere 的学生”。依据：爱默生学院帮助页 2026 年刚更新，只推 XML 方法，原文提到“机房版本”；它和 UT Austin 维基页都在美国首页。
- 最值钱的内容资产是“为什么 2026 起改版本号会坏”的技术解释，因为网上大量旧教程已经失效。
- 【冲突】「不晚」买 PR 稿，哥飞知识库加 Google 链接规范说不买链接，按哥飞，不做。

**3. 找词：拆解法候选（只列候选，不建页）**
- 拆法：
  - 动作：open、downgrade、convert、save as、revert、roll back；
  - 输入：.prproj、Production、多个项目；
  - 输出：指定旧版本、XML、FCPXML、Resolve、版本信息；
  - 人群：学生、自由剪辑师和客户、团队；
  - 场景：机房旧版、客户版本旧、自动更新、新版本发布；
  - 约束：online、free、no upload、batch、without Premiere；
  - 同义：2027 = 27，2026 = 26，previous、earlier、lower version。
- 12-08 在美国 Google 核对搜索意图的结果：
  - "premiere pro 27 to 26"：同一工具、用户换了叫法（Reddit、cutsio 博客、Adobe 社区）。**并入 27→2026 页**的文案。
  - "check premiere pro project version"：工具意图，pr2xml 的版本检查器排第 2。**并入 /prproj-viewer/**，它本来就显示版本。
  - "save premiere project as older version"、"premiere project older version school computer"：和首页同一意图。**并入首页**和 XML 对比页的文案。
  - "open ableton 12 project in ableton 11"：我们已排第 6，维持现状。
  - "open after effects project in older version"：独立功能，有工具意图（GitHub AEP-Downgrader、downframe.net、olaf），但需要新引擎。**候选**：冻结期后、且主词在涨时才考虑。
  - "open audition session in older version"：没有工具意图，**不做**。
  - "premiere pro project to davinci resolve"：12-08 没取到搜索结果；pr2xml 收 €25 做这件事。**候选的付费功能**，不建页。
- 【冲突】「不晚」不用 intitle 和 KGR，我们照哥飞：候选词量级用 Ahrefs 加 Trends，KGR 照算。
- 上内页节奏：「不晚」说主词已收录、有排名、流量在涨时，每周加 1 个精品页。比我们第 8 项“每批最多 5 个”更保守，**采用每周最多 1 个**。

**4. 冷启动：选 2 种**
- 选了「精准社媒」和「小词带大词」。
- 没选的：
  - 「老站导流」：GeoUnpack 的用户是做地理信息的，和剪辑师不是同一群人；
  - 「免费小工具」：查看器、XML 导出、FCPXML 已经在做，只需要互相加链接。
  - 投广告、付费导航站、免费额度、分享送积分，目前都不适用。
- **精准社媒**，人群拆三组：
  - 学校机房用旧版的影视和传媒学生：去学校 IT 帮助页、学生会去的 r/premiere；
  - 要把工程交给旧版客户的自由剪辑师：r/premiere、r/editors、Creative COW、Adobe 社区；
  - Live 版本不一致的音乐制作人：r/ableton、forum.ableton.com。
- 执行步骤：
  1. 每周从资源库 B 组挑 2～3 个正在被搜索的帖子，用真实回答、写明 "I built this"。Reddit 照旧由 GPT 起草，Jiayi 改完再发；HN 照旧只给要点。
  2. 每周给 A 组 1 所学校写一封一对一邮件，说明 2026 起旧方法失效，附免费、不上传的工具。
  3. 链接带 utm。周一周报里看各来源的访问，连续两周 0 访问的渠道就停。
- **小词带大词**：首页做主词（open / convert Premiere project to older version），内页承接具体场景（2026→2025、27→2026、Production、报错文案）。每个内页开头和结尾都链回首页，首页链出到对应场景。现有链接已经基本成形，12-21 后每次只补一处。

**5. 商业化（还没收款，接第 9 项的收费方案）**
- 生意账：
  - 谁付钱：赶工期的自由剪辑师和工作室，Production 和批量是工作室的需求。学生多半不付；印度、巴基斯坦、印尼的点击多，付费能力低。
  - 多久用一次：一次事故用一次，低频。
  - 免费竞品能交付到哪：单个项目降到 2026 以下，vakago 和 olaf 都免费做到了，所以单个转换收不了钱。
  - 剩下值钱的：批量、Production、大工程（olaf 限 25 MB）、新版本第一时间支持；还有 prproj 转 Resolve 或 FCPXML（pr2xml 收 €25，DowngradeKit 收 $5），这个我们还没有。
  - 每次服务成本：约 0，都在浏览器里转。只有支付平台手续费，大约是售价的 5% 加 0.5 美元，开户前核实。
- 工作日规律：GSC 只有 3 个完整周（11-16 至 12-06 前后），工作日的展示是周均的 1.08 倍，周末是 0.79 倍，点击没有差别。信号弱，又叠加了整体在涨，12-19 拉数据时再看。现有信号支持“工作任务、低频”，所以**做一次性付费，不做月付订阅**。三家收费竞品（vakago、pr2xml、DowngradeKit）也都没有订阅。
- 初步方案：
  - 免费：单个项目降到任意版本、查看器、XML 导出、FCPXML 互转。Ableton 页因许可永久免费。
  - 付费：批量和 Production。分析和预览免费，先看到结果，在下载那一步付款，学 pr2xml 的触发点。
  - 价格先试一次性 $9（7 天内不限次），对照 DowngradeKit 的 $5/天、$15/30 天和 vakago 的 $9.95。是否加“终身”档等有订单后再定。
  - 印度等低价区要不要按购买力定价，等有订单后再看。
- 粗算（全是假设）：每月真人访问约 1.3k，1% 付费、每单 $9，约 $117/月，扣手续费约 $100。真实付费率要看 D1 里批量和 Production 的使用次数（convert_ok 的 batch、production 计数）。

**6. 埋点和 90 天节奏**
- 现有事件对照（D1 只存每天每页的总数，不存访客，所以漏斗只能算“事件数之比”，不是人数之比）：
  - landing_view → view（带来源，12-05 已加）；
  - 上传成功/失败 → analyze_ok/fail、view_ok/fail、tl_ok/fail、als_ok/fail；
  - 转换成功/失败 → convert_ok/fail、als_convert_ok/fail；
  - 下载结果：降版本是转完自动下载（等于 convert_ok）；其余有 tl_download、xml_extract_ok、view_csv、versions_csv；
  - **缺** pricing_view、checkout_started、payment_succeeded：要等开收费再加；付款以支付平台的服务端回调为准，不能以跳转成功页为准。
- 会话录屏（如 Microsoft Clarity）：**建议先不加**。
  - 理由一：网站承诺“文件不离开电脑、无 cookie”。录屏工具默认要设 cookie，About 页的隐私说明也得改。
  - 理由二：每天只有几十个真人访问，录屏样本太少。
  - 替代做法：看 analyze_fail、convert_fail 的错误细分，加上页面上的 "Tell us" 反馈。
  - 要不要加，由 Jiayi 定。
- 每周记录：并进已有的周一 08:47 周报。记这几项：
  - 核心查询的展示和点击（首页词、2026→2025、27→2026、prproj to xml、ableton 12 to 11）；
  - Cloudflare 真人访问；
  - 任务完成数（convert_ok、als_convert_ok、xml_extract_ok、tl_download）；
  - 引荐来源；
  - 本周改了什么（一次只改一处）。
- 已有排名的页面一次只改一处，比如只改 Title 或只改 H1，观察 1～2 周再改下一处。12-06 那次一起改了 6 处属于例外，12-21 复盘时按页面分开看。
- 3 个月分类：openolder.com 从 2026-11-13 开始被收录，**2027-02-13 归类**，三类标准如下：
  - 重点发展：GSC 点击按周仍在涨，且有批量或 Production 使用；
  - 低成本维护：曝光稳定但不涨；
  - 停止投入：曝光下降，且没有任务完成。
  - 现在的信号：每天点击从 11 月中的约 2 次涨到 12 月初的 10～20 次。

**改动清单（按优先级，全部等 Jiayi 确认；12-21 复盘后开始，一次一处）**
1. 27→2026 页：开头和一个 H2 写进 "Premiere Pro 2027"、"27 to 26"。
2. /prproj-viewer/：H2 和开头写进 "check which Premiere version saved a project"。
3. 2026→2023 页“选哪个版本”一节放一张版本对照表。
4. 手机小修：顶部导航不折行；prproj-to-xml 的箭头标签改成 ".prproj → XML"。这不是排名相关的改动，可以随时做。
5. 收费：等 Jiayi 开好支付平台账号，并且 D1 里看得到批量和 Production 有人用，再做。
- 状态（2026-12-08 晚）：Jiayi 说“能做的都开并行agent做”，改动清单第 1～4 项已一起上线。第 5 项收费等她开好支付平台账号。冻结期内又一次改了好几处，12-21 复盘时按页面分开看，改动日期记为 12-08。
  - 1 27→2026：开头写 "often called Premiere Pro 2027 … going from 27 to 26"，H2 改为 "Why Premiere Pro 2026 refuses a 27.x (2027) project"。
  - 2 /prproj-viewer/：副标题开头和 H2 改成 "Check which Premiere Pro version saved a project"；标题没动，改了会超过 65 字符。
  - 3 2026→2023：在“选哪个版本”一节加版本对照表，27 = 46 一直到 CS6 = 25。表格在构建时从 RELEASES 生成，以后加新版本会自动更新。
  - 4 手机端：顶部导航不再把一个链接拆成两行，窄屏时整行导航放到 logo 下面；prproj-to-xml 页的箭头标签改为 ".prproj → XML"。
  - 外联草稿：`docs/promotion/outreach-2026-12-08.md`，3 封高校和培训机构邮件、5 条论坛回答，由 Jiayi 改完自己发。注意 Adobe 1548595 帖里 11-22 已经有人发过 openolder；只有那个账号是 Jiayi 本人时才跟帖。
  - 看站表已补上 olaf 和 pr2xml 的外链数据。Wayback 在 12-08 仍然打不开，历史变化留到 01-12 回看时补。
- 收费（12-08 晚）：Jiayi 有 Creem 账号，问现在开不开。D1 数据：11-21 以来单个项目成功转换 1208 次，每天约 45～120 次，其中约 40% 是 27→2026（27→2026 页 269 次、首页转 2026 223 次）；批量 4 次，Production 0 次。只对批量和 Production 收费基本收不到钱。Jiayi 选“先测一周再定”。
  - 已加匿名计数 conv_nth：同一个浏览器当天第几次转换（1、2、3-5、6plus），以及是否在更早的日子也转过（ret/new），再加上模式。只存在用户自己浏览器的 localStorage 里（日期和两个数字），发出去的只有区间；About 页已写明。Ableton 页不计。
  - **12-15 看数据**：查 `SELECT detail, sum(n) FROM counts WHERE event='conv_nth' GROUP BY 1`。再决定是“每天免费 N 次、超出买通行证（Creem 一次性付款）”，还是“成功后可选付费”。Ableton 页无论怎样都免费。
- 外联（12-08 晚）：3 封邮件已在 Gmail 存为草稿（爱默生、UT Austin、DVC）；Adobe 社区 2 帖、Creative COW 2 帖已填好回复，停在发送前。Ableton 论坛 12-12 放弃（价值小、注册麻烦）。Adobe 1548595 帖里的 Fearless_Marvel1beb 已核实是 Jiayi 本人（同一个用户编号 4586276）。
- 第 2 周（12-09 定时任务）：
  - 高校邮件 3 封存进 Gmail 草稿（UW–Madison IMC、Carleton CAMS、ACC RTF），给 DVC 的感谢回信也存了草稿；
  - DVC 回信说已在支持页加了我们的链接，UT Austin 回信致谢；
  - awesome-video（sitkevij）的 PR 内容已备好，未提交；
  - 详见 `docs/promotion/outreach-2026-12-08.md` 的 D、E 两节。
- 日期：2026-12-08 记录

- 12-15 收费一周测试到期（D1 conv_nth，12-08～12-15）：当天第 1 次转换 467 次（新访客 414、回访 52、批量 1）；当天第 2 次 123 次（约 26% 的人当天转 2 次）；第 3～5 次合计 58 次；第 6 次以上 2 次。隔天回来再用的约 11%。同期 convert_ok 705 次、opened 7 次、video_play 10 次、tip_click 0 次（Ko-fi 12-14 才上线）。结论：每天免费 3 次，一周只拦到十几个人；免费 2 次也就每天四五个人。按几个百分点的付费率算，一周不到一单，反而伤口碑和排名。建议不设限额、不卖通行证，保留 Ko-fi 自愿打赏，12-28 月底复盘看 tip_click 和 Ko-fi 收入。12-16 Jiayi 同意：不设限额、不卖通行证。
- 12-28 月底复盘：12-14 起转换成功 1384 次，tip_click 1 次，批量 13 次，Production 0 次。继续免费、保留 Ko-fi；Ko-fi 后台 12-28 核对：收款 0 笔。外链结果和 1 月计划见 `docs/promotion/PLAN-2027-01.md`。

### 11. 12-12 评审后续：留给 Jiayi 的几项
- 来源：12-12 的《OpenOlder 评审》（Claude 文档）。Jiayi 当天说“能改的全部执行，不能做的列个 list”，代码能改的已提交到分支 `review-fixes-2026-12-12`（见“最近完成”12-12 一条；写这条时还没合到 `demo-v0.1`，线上没变），剩下这些要她本人决定或用她的账号：
  0. **上线这批改动**：12-12 21:17（北京时间）Jiayi 同意后已推到 `demo-v0.1` 和 `main`，线上核对结果见“最近完成”12-12 一条的验证说明。剩下：在本机补 smoke-browser 用例并跑三个冒烟脚本（见第 7 项）；在 YouTube 工作室确认那条 42 秒视频“允许嵌入”，再决定是否把 `VIDEO_EMBED` 改回 `true`。
  1. **自愿付费入口**：页面代码已留好位置（转换成功后的那一块，默认不显示）。在 Creem 建一个一次性付款链接（评审建议 3～5 美元），把链接填进 `scripts/build.mjs` 的 `TIP_URL`，构建后成功提示下方就会出现 “Leave a tip”，点击记 `tip_click`。Ableton 页不用模板，不会出现。是否做、金额多少，和 12-15 的 conv_nth 决定一起定。
  2. **推广类**（公开发帖、联系别人，要她的账号）：新的 2027 报错帖下回复、学校外联、跟进 AlternativeTo 和 VideoHelp 的审核。草稿在 `docs/promotion/`。
  3. **第二条演示视频**：2026→2025 还没有视频。录好后在 `src/pages.json` 的 `premiere-2026-to-2025` 里加一段 `video`（照 27→2026 那页的写法，换视频 id 和文字）。
  4. **About 页“based in Canada”**：评审提醒如果不准确就改。这是她本人的信息，没有动。
  5. **12-21 复盘**：薄页和重叠页的合并照原计划；这次没有动。
  6. **真实 Premiere 和真手机**：这次的改动没有碰转换逻辑（只改了打包时的文件名），但没有在真实 Premiere 里再开一次，也没看真手机宽度。
  7. **本地浏览器测试**：`scripts/smoke-browser.cjs` 需要加用例（批量同名、单独 .prodset、重选同一文件、反馈按钮、404 页），并在她电脑上跑一次 smoke-browser / smoke-tools / smoke-ableton。12-12 的云端会话没有浏览器程序，跑不了这三个脚本。
- 首屏使用数字：`scripts/build.mjs` 的 `CONVERSIONS_SHOWN = 1500`（D1 里 openolder.com 的 convert_ok 合计 12-12 是 1,632，向下取整）。数字明显涨了再改。
- 12-12 晚（云端会话，接交接说明）：
  - 第 0 项剩下的浏览器测试和第 7 项完成：smoke-browser 加了 7 个用例（批量同名得到 _2、单独 .prodset 提示且无反馈链接、同一文件连选两次、转换后“打开了/没打开”各计一次 opened、复制链接、视频区块只在英文首页和 27→2026 页、404 页标题），外加点播放后才出现 YouTube 播放器。npm test 47/47；smoke-browser、smoke-tools、smoke-ableton 都是 failures: 0。（云端会话有 Playwright 浏览器，可以跑。）
  - 视频页内播放：在 Jiayi 的真 Chrome 里，在线上 27→2026 页放同样的 youtube-nocookie 播放器，能正常播放（播到 0:03）。之前“Video unavailable”是核对用的云端浏览器的问题。直接打开嵌入地址会报 Error 153（没有来源网站信息），所以播放器显式加了 referrerPolicy = strict-origin-when-cross-origin。VIDEO_EMBED 改为 true 已上线；“Watch it on YouTube instead”链接保留作后备。上线后在真 Chrome 里点播放，能在页内播放。这次核对留下的测试计数（12-12）：27→2026 页 2 次浏览、1 次 video_play。
  - 手机宽度：390 像素下看了首页、27→2026、日语首页，首屏四个勾、使用数字、视频按钮都排得下，没有横向溢出（本地构建，和线上同一提交）。日语页“フォルダーを選択”最后一个字折行，不影响。
  - 没在线上点“打开了”：代码路径和“没打开”相同，本地测试已覆盖，避免再往统计里加测试数。
  - 仍待 Jiayi：第 6 项真实 Premiere 打开同名批量的结果；真手机看一眼（本次是模拟手机宽度）。
- 12-18 Jiayi：“都按你的建议来”。新页面（第 12 项）和薄页合并都等 12-21 复盘按数据定，复盘可以直接给出并执行“一次只动一处”的第一步；Ableton 13→12 等有真实 Live 13 文件再上。仍待她本人：真 Premiere 打开同名批量、真手机看一眼、关于页“based in Canada”是否准确。每日待回复巡检因早上电脑常不在线被系统暂停，12-18 改到每天 20:47（北京时间）并重新打开。
- 12-13 自愿付费：Jiayi 定价 4.9 美元，请 Claude 在 Creem 里建。已建新店铺 OpenOlder（和 Home Alone AI 分开，付款页显示 OpenOlder），商品 Support OpenOlder：一次性 $4.90、含税、关闭弃单邮件、付款后回到 https://openolder.com/。付款链接 https://www.creem.io/product/prod_2Rrz6nAkbLCOfOZvigBZ0C 。Creem 要求新店铺先填经营者信息并验证身份，批准后才能收款，所以 TIP_URL 暂时没填。等 Jiayi 完成验证、Creem 批准后，把这个链接填进 scripts/build.mjs 的 TIP_URL，跑测试再上线（Ableton 页不受影响）。
- 12-13 晚更正：Creem 禁售清单写明不收"没有实际产品的捐赠"，纯打赏商品违规（店铺可能被审查，同账号的 Home Alone AI 也可能受牵连）。已把 Support OpenOlder 归档（付款链接失效），OpenOlder 店铺不做身份验证。Jiayi 选改用打赏平台：推荐 Ko-fi（免费版纯打赏不收平台费；新页面默认是 5% 的 Standard 模式，要在 Settings → Payment 里切换）。等 Jiayi 注册好、给出 ko-fi.com/<名字> 链接后，填进 TIP_URL；按钮文字可改成 Buy me a coffee。
- 12-14 上线 Ko-fi：TIP_URL = https://ko-fi.com/jiayi0607（Jiayi 给的）。按钮文字改为 Buy me a coffee on Ko-fi（es/ja/pt 同步），新标签页打开；关于页隐私说明加一句（OpenOlder 不向 Ko-fi 发任何数据，只计点击 tip_click）。smoke-browser 加了两项：转换成功后出现 Ko-fi 链接、Ableton 页没有付款链接。npm test 47/47，三个 smoke 都是 failures: 0。12-28 看 tip_click 次数和 Ko-fi 后台收入。
- 12-14 Ko-fi 后台（Jiayi 登录后 Claude 改）：About 改为 "Developer & builder. I make OpenOlder (openolder.com), a free tool for opening newer Premiere Pro projects in older versions."；一次性打赏从 Standard（5%）改为 0% 模式；Stripe 已连接；ko-fi.com/jiayi0607 链接不变。后台提示 "Please confirm your location to continue accepting payments"，12-14 Jiayi 已确认，提示消失，Stripe 显示 Connected，可以收款。
- 日期：2026-12-12 记录

### 13. Cloudflare 记录里的 404 小修（12-19 已上线）
- 问题：站点根目录没有 favicon.ico（页面只声明了 favicon.svg）；/pricing 和 /converters 两个地址不存在。
- 证据：Cloudflare 的 AI Crawl Control，12-12 至 12-19：/favicon.ico 1 次、/pricing 1 次、/converters 1 次，都是 404。站内没有任何链接指向这两个地址，是爬虫自己猜的。
- 状态：12-19 改好，Jiayi 当天说「上线」，已合并到 `demo-v0.1` 和 `main`（b65d06e）。加了 `public/favicon.ico`（16、32、48 像素，由 favicon.svg 生成）；`_redirects` 里 /pricing 和 /converters（带不带末尾斜杠）都临时跳转（302）到首页。用 302 是因为以后如果真的做了定价页或工具列表页，删掉对应两行就行。页面本身没有改。
- 已查（12-19，正式站）：openolder.com/favicon.ico 显示图标；/pricing 和 /converters 都跳到首页。
- 下一步：没有。跳到哪一页 Jiayi 可以再改，现在是首页。下次看 Cloudflare 记录时确认这三个地址不再是 404。可以移到“最近完成”。
- 日期：2026-12-19 上线并确认

## 最近完成
- 2026-12-17 查错后的两处改进：① 12-14 首页 1 个人连续 5 次读取失败（1–10 MB 的 .prproj）、同时记了 6 次 `crash`。这么小的文件不该内存不够，更像是浏览器根本没能启动转换程序（例如老版本浏览器不支持），但旧提示一律说“项目太大”。现在转换程序启动时先报“就绪”，没就绪就崩的记 `crash:start`，提示“这个浏览器启动不了转换器，请更新或换一个浏览器”（四种语言），读取失败记 `nostart`，不附反馈链接；启动后才崩的照旧记 `crash:worker`。② `no_older` 12-11 至 12-17 共 12 次，按代码只有 CS4 以前的工程或 2020.1 的 Production 才会这样，和“目标版本或更旧”的旧结论对不上，现在记下版本号（`no_older:proj:<版本>` / `no_older:prod:<版本>`），下次查错再判断。另外 12-17 首页有 9 次拖进 Final Cut 文件（4 个 .fcpxml、5 个 zip），提示后面加了直接跳到 /fcpxml-to-xml/ 的链接。smoke-browser 加了“转换器启动失败”和链接用例；npm test 47/47，smoke-browser、smoke-ableton、smoke-tools 都 failures: 0。
- 2026-12-12 按《OpenOlder 评审》落实（Jiayi：“能改的全部执行”“都要改，按顺序做”）。**注意：这次改了标题和 H1，在 12-21 冻结期内，改动日期记为 12-12，复盘时把 27→2026 页、首页、prproj-to-xml 三页分开看。**
  - 找得到：27→2026 页标题改为 “Open Premiere Pro 2027 (27) Projects in Premiere Pro 2026”，H1、副标题、描述同时写上 “Premiere Pro 2027” 和 “27”；首页副标题和描述补上 2027，标题压到 55 个字符；prproj-to-xml 标题压到 57 个字符。新增 `public/_redirects`：/premiere-2027-to-2026/ 跳到 /premiere-27-to-2026/（301），统计里出现过 14 次的断链 /premiere-27-to-2026/d 也跳过去。站点地图给首页、Ableton、关于、更新日志补了真实的更新日期。
  - 成功之后：转换成功后出现“打开了吗”两个按钮（记 `opened`，detail 是 yes/no:模式:目标版本），选“没打开”会给预填好的反馈邮件链接；一句收藏或转给同事的话加“复制链接”（记 `share_copy`）；自愿付费入口留了位置，默认不显示（见待办 11）。
  - 首屏：勾选项改成 Files stay on your device / Free, no sign-up / Batch & whole Productions / Back to any version since CS4，下面加一行 “1,500+ conversions since November 2026 · Tested in real Premiere Pro (27 → 2026, 2026 → 2025)”。没有写“不限文件大小”，因为降到 2025 及更早的大项目可能超出浏览器内存。es/ja/pt 同步翻译。
  - 演示视频：首页和 27→2026 页（仅英文页）加了 42 秒演示（youtu.be/QFufWWuYIzQ）。先显示一个播放按钮，点了才从 youtube-nocookie.com 加载，不点不会向 YouTube 发请求；点击记 `video_play`。**12-12 上线后补记：页内播放器在核对用的云端浏览器里显示 “Video unavailable”，分不清是视频的嵌入设置还是云端浏览器的原因，所以当天改成点一下在新标签页打开 YouTube（`scripts/build.mjs` 的 `VIDEO_EMBED = false`，点击记 `video_play` 的 `link`）。Jiayi 在自己浏览器里确认页内能播放后，把它改成 `true` 即恢复页内播放。**About 的隐私说明已补上这几项。
  - Bug：批量转换和导出 XML 时，不同文件夹里的同名项目不再互相覆盖，第二个存成 名字_2（`src/lib/names.js`，按不区分大小写比较，5 条测试）；重新选同一个文件现在有反应（选完清空选择框）；只放一个 .prodset 会提示要放整个 Production 文件夹（记 `analyze_fail` 的 `prodset_only`）；“尚未测试”的提示不再写死 Premiere 27，跟着 `newest` 走；不存在的网址显示真正的 “Page not found” 页（`src/404.html`，noindex，把缺失的路径记在 /404/ 这一页的 view 里）；计数接口只接受真实存在的页面路径（`functions/api/e.js` 的 `OPENOLDER_PAGES`，新测试 `test/counter-pages.test.mjs` 保证它和实际页面一致，新增页面时要一起加）。
  - 竞品表：`docs/research/competitors-2026-12.md` 加了 12-12 补记（表已过时，下次回看时核实）。
  - 验证：npm test 47/47，npm run build 通过；用 Node 直接跑构建后的转换程序，核对了同名批量、单独 .prodset、Production、单文件四种情况。smoke-browser 这次没跑：云端会话没有浏览器程序。页面上的交互只用 Node 加载构建后的 app.js 对着一个手写的替身页面核对过（不是真浏览器，英文和日文各跑一遍，全部通过），计数接口用 Node 直接调用核对了 11 种路径。以上是上线前的检查。
  - 上线后核对（12-12，Jiayi 同意后上线，在云端浏览器里打开 openolder.com 做的）：27→2026 页的标题、H1、副标题、四个勾、使用数字一行都对，电脑宽度下排版正常；用仓库的测试文件转了一次 27→2026，成功后“打开了吗”区块出现，点“No”给出预填邮件链接，“Copy link”变成 “Link copied”；单独放 .prodset 出现新提示，之后再选一个项目照常识别；首页、prproj-to-xml 页、日语首页正常；/premiere-2027-to-2026/ 和 /premiere-27-to-2026/d 都跳到 27→2026 页；不存在的地址显示 Page not found，D1 里记成 `/404/` 加访客输入的地址；D1 里出现了 `opened`、`share_copy`、`video_play` 和 `prodset_only`，没有新的怪路径。
  - 上线后发现并处理的一个问题：演示视频的页内播放器点开后显示 “Video unavailable”，当天改成打开 YouTube 的链接（`VIDEO_EMBED = false`，提交 4e10177），线上已确认链接在。原因没查清（视频的嵌入设置，或核对用的云端浏览器本身），恢复方法见上面视频一条。
  - **还没做的**：三个冒烟脚本（云端没有浏览器程序）；“Yes, it opened” 按钮没点；同名项目批量转换没在线上试（云端浏览器一次只能传一个文件，且会改文件名），同一个文件连选两次也因此没法试；手机宽度；真实 Premiere 里打开转换结果；演示视频链接没有点开（没有去 YouTube）。
  - **这次核对留在线上统计里的测试计数（2026-12-12，分析时扣掉）**：`/premiere-27-to-2026/` 4 次 view（direct）、2 次 analyze_ok（single:27）、1 次 analyze_fail（prodset_only）、1 次 convert_ok（single:2026）、1 次 conv_nth、1 次 opened（`no:single:2026`，是测试，不是真用户说打不开）、1 次 share_copy、1 次 video_play；`/`、`/ja/`、`/prproj-to-xml/` 各 1 次 view（direct）；`/404/` 1 次 view。
- 2026-12-11 识别时间线文件：12-09、12-10 首页各有 1 次 `error:fcpxml:xml`（把 Final Cut 的 .fcpxml 拖进了 Premiere 转换器），12-10 在 27→2026 页有 1 次 `not-premiere:prproj:xml`（扩展名是 .prproj、内容是未压缩 XML，推测是 XML 导出改了名）。现在：内容是 `<fcpxml` 的说明这是 Final Cut 文件，指向本站 /fcpxml-to-xml/；内容是 `<xmeml`（FCP7/Premiere XML）的说明任何 Premiere 版本都能直接 File > Import。这两类不附反馈链接，统计记 `fcpxml` / `xmeml`。smoke-browser 加了这两个用例；npm test 通过，smoke-browser failures: 0。同日全站查错：6 个网站都能打开、最近部署全部成功；.prp 失败 12-08 修好后没再出现；另有 1 次 worker 崩溃（12-10，多半是项目太大）和 1 次 zip 内无项目（12-11，>50 MB），暂不处理。
- 2026-12-08 按内容识别项目：12-04 至 12-08 首页有 5 次 `error:prp:gzip:lt1mb`（扩展名是 .prp、内容是 gzip，查不到 .prp 是 Premiere 的扩展名，推测是扩展名被改短的项目）。现在不只看扩展名：解压开头几 KB 是 `<PremiereData` 就当项目处理（识别、转换、导出 XML 三处都改），输出一律用 .prproj；内容不是项目的照常拒绝。另外 12-07 有 2 次传了 After Effects 的 .aep，现在说明这是 AE 项目、AE 自己能另存为上一版本，不再附反馈链接，统计记 `aep`。浏览器实测：改名 .prp 的真实项目能转、非项目 .prp 和 .aep 正确拒绝；npm test 41/41，smoke-browser、smoke-ableton failures: 0。
- 2026-12-01 Ableton 12→11：Jiayi 在真 Live 11 里测过转换件，结果 OK（她的原话“真软件测试已经测完了，是 OK 的”）。去掉页面、About、llms.txt 的 beta 字样，CLAUDE.md 状态同步；原第 3 项（真软件验证）关闭。页面仍须免费、无广告（live_set 非商业许可）。
- 2026-12-01 时间线转换器开源：公开仓库 https://github.com/shenjiayi692-maker/fcpxml-premiere-xml （MIT，代码与 src/lib/timeline.js 相同，带测试和 README，README 及仓库 Website 链回 /fcpxml-to-xml/ 和 /xml-to-fcpxml/）。两个转换页页脚加了仓库链接。以后改 src/lib/timeline.js 时，同步更新这个仓库（复制文件、跑 npm test、推送）。npm 还没发布（要 Jiayi 的 npm 账号），等有人用再说。
- 2026-12-01 定时任务跟上新页面：6 小时异常报警加入 view_fail / tl_fail 和 /fcpxml-to-xml/ 健康检查，只看本站两个 site；每周推广包加找“FCPXML 导入 Premiere / Premiere 转 Final Cut / 看 prproj 版本”类帖子；12-19 复盘加三个新页的数据和关键词；每月 AI 引用检查清单（geounpack 仓库 geo-checklist.md）加 O11–O13。
- 2026-12-02 第二条视频发布（频道 Jiayi Builds Tools）：Shorts https://youtube.com/shorts/Dh_ag3iuMhM （12-01 发）；横屏 https://youtu.be/RaOVKaLzZ1A （12-02 发，标题 “Import a Final Cut Pro FCPXML into Premiere Pro (Free Tool)”，简介链两个转换页和 GitHub 仓库、注明 Greg Miller Media 授权画面）。注意：YouTube 简介不允许尖括号，菜单路径要写成文字，脚本已改。Shorts 的“相关视频”要先验证手机号才能设，和第 4 项一起等验证后再做。
- 2026-12-01 第二条视频已做好（横屏 45 秒 + 竖屏 Shorts，配音 Fish Audio，第②段用 Greg Miller Media 授权画面 3.7–15.8 秒并标注来源）。
- 2026-12-01 第二条视频脚本写好（docs/promotion/youtube-scripts.md Video 4：Final Cut 时间线导入 Premiere）。要 Jiayi 录两段 Premiere 画面，见脚本开头说明。
- 2026-12-01 /xml-to-fcpxml/ 和首页已推 IndexNow，并在 Search Console 请求编入索引（新页当时“Google 不知道此网址”，已进优先抓取队列）。12-21 一起看。
- 2026-12-01 按手册第 5 节补内链和单词单页：首页及所有英文模板页的工具框下方加 “More free tools” 一行（id=more-tools，列出 PRPROJ 查看器、FCPXML→Premiere XML、Premiere XML→FCPXML、Ableton）；所有页面顶部导航把 “Licenses” 换成 “More tools”（指向 /#more-tools，页脚仍有许可证链接；ja/es/pt 已翻译）。新页 /xml-to-fcpxml/（Premiere XML→FCPXML，同一个转换器，文案只对准这个方向），/fcpxml-to-xml/ 副标题改成只讲 FCPXML→Premiere，两页互链。smoke-tools 加了新页和首页入口检查。
- 2026-11-29 新上线两个手写工具页（不走 pages.json 模板，因为模板是降版本工具）：
  - /prproj-viewer/：拖入 .prproj 显示保存版本、序列（名称和画幅）、素材箱、片段数、链接的素材文件（可下载 CSV），Premiere 自带的彩条、黑场、字幕单独列出。只读，不上传。
  - /fcpxml-to-xml/：Final Cut .fcpxml ⇄ Premiere XML（FCP7 xmeml）自动识别方向。只转时间线结构：序列、帧率、尺寸、起始时间码、视音频轨、片段位置和出入点、空隙、连接片段、次级故事情节、复合片段（展开）、多机位（取当前机位）、立体声；转场、特效、字幕、标记、变速只统计不转。.fcpxmld 包会提示用户取出 Info.fcpxml。
  - 验证：npm test（新增 prproj-view 6 条、timeline 5 条）；用 OpenTimelineIO 带的真实 Final Cut 导出（含复合片段、次级故事情节、转场）和真实 Premiere 导出（含转场切点、立体声拆轨、嵌套序列）做往返对比，片段位置一致（OpenTimelineIO 自己读复合片段和 tcStart 有误差，已按 Apple 官方 DTD 核对以本工具为准）；新增 scripts/smoke-tools.cjs 浏览器测试。
  - 首页及各降版本页的“Other pages”加了两个新页链接；站点地图、llms.txt 已加；D1 统计新增 view_ok / view_fail / view_csv / tl_ok / tl_fail / tl_download。
- 2026-11-28 单项读取失败显示具体错误，D1 记录原因及输入特征。北京时间 14:52 在 /premiere-27-to-2026/ 验收通过：正常 Premiere 27 样本下载成功，解压核对工程版本为 45（2026）；损坏 gzip 显示无法解压。D1 当日 analyze_ok single:27 从 1 到 2，convert_ok single:2026 从 2 到 3，analyze_fail gzip:prproj:gzip:lt1mb 从 0 到 1。复盘时三项各扣除一次自测。
- 2026-11-28 大项目修复：11-25 至 11-27 /premiere-27-to-2026/ 上 5 次“不是工程文件”（gzip、10 MB 以上）和 3 次转换出错，原因是大项目解压后超过浏览器字符串上限（约 5.4 亿字符，项目压缩率约 14 倍）。现在识别版本只解压开头；只改版本号的转换（27→2026 等）边解压边压缩，6 亿字符的模拟项目 27 秒转完；转到 2025 及更早仍要整体处理，太大时给出说明而不是报错；转换引擎崩溃时页面不再卡住。统计里转换失败细分为 too_large / crash / damaged / error，新增 crash 事件。
- 2026-11-28 合并 main 到部署分支 demo-v0.1：推广文档和 11-25 至 11-28 的 TODO 记录进入部署分支，两边重新一致（原待办第 6 项）。
- 2026-11-27 About 页加了一行“Other tools by the same developer: Find Shutter Count …”，链接 https://findshuttercount.com/（正常 follow 链接，带 title）。只此一处，单向（findshuttercount 不回链），不是站群互链。测试：npm test 27/27，smoke-browser 与 smoke-ableton failures: 0；Ableton 页没动。
- 2026-11-27 第一条 YouTube 视频发布：横屏 https://youtu.be/QFufWWuYIzQ ，Shorts https://youtube.com/shorts/pMvr-etf9OE （频道 Jiayi Builds Tools）。
- 2026-11-27 推广文档从 geounpack 仓库搬到本仓库 `docs/promotion/`（directories、forum-answers、premiere27-drafts、social-posts、youtube-scripts）。geounpack 那边已删掉旧副本。
- 2026-11-26 第一条 YouTube 视频（Premiere 27 → 2026，42 秒）做好横屏和竖屏两版，配音、字幕、背景音乐齐全。
- 2026-11-25 用 IndexNow 把站点地图里全部 20 个网址推送给 Bing（经浏览器 GET 推送，抽查 premiere-27-to-2026 返回 200）。
- 2026-11-25 推广：VideoHelp 提交表单已在 Chrome 填好，等 Jiayi 点 Submit；SaaSHub 要求真人提交，交给 Jiayi（文案见 docs/promotion/directories.md 顶部状态说明）。AlternativeTo 11-15 已提交，在审核队列。
- 2026-11-24 决定（Jiayi）：暂不加 Google Analytics / Clarity（会用 Cookie，要改隐私页并征得欧盟用户同意）。访问量继续看 Cloudflare Web Analytics，工具使用看 D1。以后要加，连同隐私页和同意提示一起改。
- 2026-11-24 工具下方新增“项目打不开或转换不了？告诉我们”，失败时也附“Email us the file”链接，主题带 `[OpenOlder feedback]`，4 种语言（2d80c4d）。
- 2026-11-23 分析失败时记录扩展名、文件头和大小；“工程可能已损坏”页加 Auto-Save 恢复步骤（da7a28c）。

### 12. 加页候选（来自 12-14《给 OpenOlder 的加页建议》，待 Jiayi 定）
- 候选：LightBurn 2.2 多页转 1.7、Prism 新格式取数据、Camtasia 新转旧、Ableton Live 13 转 12、Premiere 转 Resolve 免费报告。
- 12-14 查 GSC（近 90 天）：含 resolve / davinci 的搜索词 0 次展示；含 ableton 的 8 次（ableton 12 to 11 converter 6 次）。
- Claude 建议：Ableton 13→12 最贴合（同一批访客，已有 Ableton 页），先准备、Live 13 正式版那周上线；解析要自己写，不用 live_set 的非商业代码；卡在缺一个真实的 Live 13 工程文件。Premiere→Resolve 报告访客对口，但站内 0 搜索、已有付费同款，排第二，一周封顶，12-21 之后再说。LightBurn 是激光切割用户、Prism 是实验室用户，和 OpenOlder 的视频剪辑访客不是一批人（手册：同一人群的功能放同站）；LightBurn 更适合转给 CadHop，Prism 暂不放任何站。Camtasia 不做。12-21 前页面冻结，不加页。
- 12-16 Jiayi 同意这个排序。她没有 Live 13，让 Claude 先把页面做好，等有文件再验证。已在分支 live13-prep 做好（没合进 main，不上线）：src/lib/als13.js（自己写的代码，没用 live_set）、/ableton-13-to-12/ 草稿页、app-als13.js / worker-als13.js、test/als13.test.mjs、smoke-ableton 加了 13→12 用例；npm test 50/50，三个 smoke 都是 failures: 0。现在只改版本号：Live 12 的版本号（LIVE12_HEADER）是占位值，没核对过；Live 13 新设备列表是空的。上线前要做：(1) 拿一个 Live 13 存的工程和一个最新 Live 12 存的工程，核对版本号、对比差异，补 Live 13 新设备的处理；(2) Jiayi 在真实 Live 12 里打开转换结果；(3) 按实测重写页面里“Live 12 不支持什么”和 FAQ；(4) 合并时加内链（Ableton 12→11 页、首页 More tools、llms.txt）。和 12→11 页一样保持免费、不放打赏链接。

### 14. GEO 自查（2026-12-26，只评估未改代码；等 Jiayi 确认）
依据：哥飞知识库 2026-12-24 大罗 GEO 分享（嘉宾经验，前提是基础 SEO 已做好；通过 geo-ai-citation-check 技能里的整理版执行，未直接打开 Jiayi 电脑上的 kb 原文）。写法类改动一律排到 01-04 复查之后（12-18/19 改的 4 处还在观察期），且一次只动一处。不为 GEO 新增页面。

| # | 检查项 | 结果 | 证据 | 建议动作 | 要 Jiayi 操作 |
|---|---|---|---|---|---|
| 1 | AI 爬虫能不能进 | 过（Cloudflare 后台开关未知） | 12-26 线上 robots.txt 只有 `User-agent: * / Allow: / / Sitemap`，没有点名屏蔽任何爬虫；代码（functions、_headers、_redirects）里没有按 UA 拦截的逻辑；有 /llms.txt。旁证：12-05 起 ChatGPT 带来 1587 次访问，说明 ChatGPT 进得来 | 无 | 要：登录 Cloudflare → openolder.com → Security（或 AI Crawl Control）看“Block AI bots / AI 训练”开关是否关闭（我打开时是未登录） |
| 2 | 正文在 HTML 里 | 过 | 站点是构建时生成的静态 HTML。23 页逐页不执行 JS 检查：H1、H1 下一句、正文、FAQ（原生 details 标签，文字在 HTML 里）都在；es/ja/pt 同样 | 小项：/ableton-12-to-11/ 没有 FAQPage 结构化数据（其他页都有），可补 | 否 |
| 3 | 第一句说清做什么、支持什么 | 多数过，5 页可改 | 过：首页、27→2026、Ableton（“Check what's inside a Live set, and convert a Live 12 set so Live 11 can open it. Free, and your set stays on your computer.”，全页约 790 词，不是 205）、prproj-to-xml、viewer、两个时间线页、两个报错页。不够直接：见下方改写建议 | 01-04 后逐页改副标题 | 确认即可 |
| 4 | 没数字的形容词 | 基本过 | 全站只找到 “a quick way”（Ableton 报告段）和 FAQ 标题 “most reliable”；没有 fast/best/secure 这类空话。已有的数字：CS4～27 版本范围、42 秒演示、Live 11.3 | 可补的真实数字见下方 | 确认即可 |
| 5 | 关键事实只在图片/折叠/异步里 | 过 | 正文 0 张图片；FAQ 用原生 details（文字在 HTML 里）；视频只是演示，事实在正文里重复；没有滑块和异步模块 | 无 | 否 |
| 6 | 结论旁边有出处 | 不过 | 工具页正文外链基本为 0（首页和 27→2026 只有 YouTube，Ableton 只有 live_set）。无出处的结论例子：“Premiere 27.0 released in November 2026”“Premiere Pro has no Save As Older Version”“Final Cut Pro X 只导入 .fcpxml”“Roar and Meld only exist in Live 12” | 每个关键结论补 1 个官方出处链接（Adobe / Apple / Ableton 帮助页），加之前逐个打开核实，不凭记忆写网址 | 确认即可 |
| 7 | 自夸榜单 / alternative 页 | 过 | 没有“最佳 / 十大 / alternative”页。唯一的对比是 /open-premiere-project-in-older-version/ 的三种方法表：没有总排名，写了自己的短板（“Works for other editing apps: No, Premiere only”），FAQ 里有“什么时候 XML 更合适” | 无 | 否 |
| 8 | 真实用户问题 + AI 来源 | 已取 | 见下方 | 第 6 步验证时用这 5 个问题 | 要（验证那一步） |

**第 3 项改写建议（H1 下面那一句；都是现有事实，不新增说法）**
- /open-premiere-project-in-older-version/：现 “Three ways, and when to use each.” → “Premiere Pro has no 'save as older version'. Convert the .prproj in your browser, export XML, or use a desktop tool: here is what each keeps.”
- /premiere-2026-to-2023/：现 “Pick any older Premiere Pro version, back to CS4.” → “Convert a Premiere Pro 2026 project so 2023, 2022 or any older version back to CS4 can open it. Free, in your browser, nothing uploaded.”
- /premiere-production-downgrade/：现 “Convert a whole Production folder in one go.” → “Convert a whole Premiere Pro Production (.prodset and every project inside) so an older Premiere Pro can open it. In your browser, nothing uploaded.”
- /premiere-2026-to-2025/、/premiere-2026-to-2024/：句尾补 “Free, in your browser, nothing uploaded.”
- /ableton-12-to-11/：第一句已过关。可选：副标题里把 “Live 11” 写成 “Live 11.3 or later”（正文已有这个事实）。

**第 4 项可补的真实数字（都有记录可查）**
- “在真 Premiere 里验证过”：2026→2025 于 2026-11-04 验证；27→2026 页已写 “Tested in real Premiere”；Ableton 于 2026-12-01 在真 Live 11 验证 → Ableton 页可加一句带日期的 “Tested in Live 11”。
- 文件大小：changelog 写了 “projects of several hundred MB work”，工具页没有 → 可搬到首页 FAQ。没有实测过的上限和耗时，不写具体数字。
- 版本范围 CS4～27：首页副标题只写了 2026 和 2027，可加 “back to CS4”。

**第 8 项**
- GSC 最近 28 天真实问句（展示 / 排名）：how to open premiere project in older version（9 / 1.0，4 点击）；how to open new premiere project in older version（16 / 4.3）；how to open premiere pro 2026 project in 2025（6 / 7.5）；how to convert prproj to xml（6 / 24.7）；how to save a premiere pro project in an older version（3 / 35.3）。共 27 条问句，几乎全是 “how to open/convert/save …”。
- AI 来源（D1，12-05 起）：ChatGPT 1587 次，落在首页 627、27→2026 526、2026→2025 222、2026→2023 54、fcpxml-to-xml 32、saved-in-newer 25、xml-to-fcpxml 19、Ableton 19、ja 首页 18、2026→2024 16、pt 首页 12；Gemini 5 次（首页 3、2026→2025 2）；Perplexity、Claude 为 0。
- 判断：ChatGPT 已经在大量引用本站，GEO 对本站是“保住并补出处”，不是从零开始。

**建议顺序（等 Jiayi 确认；都在 01-04 之后）**：① Jiayi 看 Cloudflare 开关；② 第 6 项补出处（先首页和 27→2026 这两个 ChatGPT 落地最多的页）；③ 第 3 项副标题逐页改；④ 第 4 项补数字；⑤ 改完隔一周，由 Jiayi 在无痕窗口用上面 5 个问题各问几次 ChatGPT / Perplexity / Claude / 谷歌，记出现次数。可选：只对 AI 来源访客问一句“你当时怎么问 AI 的”（要改站，另议）。
- **12-26 Jiayi 确认方案，让并行做。** 分支 `geo-prep`（未合并、未上线；01-04 复查后一次一处合并）已备好，npm test 48/48、三个 smoke failures: 0：
  - 第 3、4 项：5 页副标题改直接；首页副标题加 “back to CS4”，新增 FAQ “How large a project can it convert?”（内容来自 changelog）；Ableton 副标题写 “Live 11 (11.3 or later)”，补 FAQPage 结构化数据。
  - 第 6 项出处（两个 agent 查到、逐个取回过页面；清单在会话里的 proposals/sources-*.json，未入库）：pages.json 新增可选字段 `sources`（只在英文页渲染成页尾 “Sources” 小节）：27→2026（Adobe 发布说明 “November 2026 (version 27.0)”、Adobe 员工 FAQ）、首页和三种方法页（Adobe 员工 FAQ、Adobe 帮助“导出 Final Cut Pro XML”）、saved-in-newer、damaged（Adobe 帮助“崩溃后恢复项目”、社区帖）、prproj-to-xml。Ableton 页和两个时间线页在句子旁加了官方链接（Ableton Help / 发布说明、Apple 使用手册、Adobe Learn）。
  - 没用的弱出处：Productions 的 .prodset（只有挂在 editorsguild.com 的 Adobe PDF 写了）、DaVinci Resolve（只搜到非官方手册镜像）。Adobe “导出 XML” 帮助页只搜到 /sg/ 地区版网址，合并前再核实。
  - **查出处时发现并在分支上改掉的事实问题**：① Ableton 页两处和转换报告里的 “freeze and flatten”：Live 12.2 起这个命令改名 Bounce Track in Place，改成两种说法都写；② “MIDI take lanes” 写在“Live 11 没有的东西”下面，但 Live 11 本来就有 take lanes，是本工具不带过去，已改写；③ xml-to-fcpxml FAQ “Final Cut Pro 10.4.1 and later” 找不到出处，去掉版本号；④ 三种方法页 “XML is the only portable option” 去掉 only（Resolve 也能导入 AAF、EDL）；⑤ 27→2026 FAQ “From version 27.0 Adobe calls the app just Premiere” 改成 “Adobe now calls…”（26.5 的发布说明已经只叫 Premiere）。
  - 未改、待核实：damaged 页 “Users on Adobe Community report it after crashes, after moving or renaming the project folder”（agent 看的帖子里只见到 CC Libraries 和素材移动）；Productions “2020.1”（Adobe 博客只确认 2020-04-14，没写版本号）；Resolve 菜单写法 “File > Import > Timeline” 各版本不同。
  - 待 Jiayi：Cloudflare 的 AI 爬虫开关（Chrome 里未登录）；Ableton “Tested in Live 11” 一句要她当时用的 Live 11 小版本号；①② 两处事实错误是否不等 01-04 先上线。
- 12-26 Jiayi：Cloudflare “屏蔽 AI 爬虫”开关是关的（第 1 项全过）。同意先上线 Ableton 两处事实更正：已上线 = “freeze and flatten” 改为 Bounce Track in Place / 旧版 Freeze + Flatten（页面两处 + 转换报告一处，带 Ableton 官方两个链接），MIDI take lanes 改写为“Live 11 也有，本工具不保留多余的 take”。geo-prep 上其余改动仍等 01-04。

### 15. 同类站对比文档里的 OpenOlder 部分（2026-12-27 评估，未改代码；等 Jiayi 定）
来源：Jiayi 的 Claude 文档《九个站和同类好站对比：界面、使用流程、网站架构》（12-27）。文档自己注明：对手都查不到流量数字，只读了页面文字，没上传文件、没看手机版。先核对了文档对本站的描述（都属实）：头部 “More tools” 是页内锚点；页脚 3 个链接；底部 “Other pages” 平铺 13 个链接；没有面包屑；只有有翻译的页面才显示语言切换；Ableton 和时间线页没有打赏链接（Ableton 页是许可要求，必须保持）。
本站自己的数据（D1，11-27 起）：拖进来的项目版本 27 = 1660、2026 = 714、2025 = 126、2023 = 54、2024 = 42；转换目标 2026 = 1431、2025 = 639、2024 = 210、2023 = 146、2022 = 119、2021 = 57、2020 = 48。也就是 95% 的文件来自 27 和 2026。

| # | 文档建议 | 判断 | 理由 |
|---|---|---|---|
| 1 | 底部平铺列表换成版本矩阵 + 分组链接 | 分组链接：做；矩阵：不做 | 本站只有 5 个版本页，矩阵大部分格子没页面可链。分组（版本降级 / 报错和指南 / 其它工具）是纯内链整理，风险低 |
| 2 | 补 2025→2024、2025→2023、2024→2023 版本页 | 不做这三个 | 来源是 2025/2024 的文件只占约 5%；且第 8 项的结论是 2026→2024 页点击个位数、01-04 要判断是否并掉。若要加版本页，数据指向的是 27→2025 和 2026→2022，也要等 01-04 之后、一次一页 |
| 3 | 内页加面包屑 +“同一来源版本的其它降级” | 面包屑可做（含结构化数据）；同源模块并入第 1 项的分组 | 两层的小站，面包屑收益不大但无害 |
| 4 | “More tools” 做成真正的工具汇总页；页脚分四组 | 页脚分组：做；汇总页：待 Jiayi 定 | 汇总页是一个没有工具的链接页，和“每页都是能用的工具页”的做法不一致；可以改成首页上一个更完整的工具区块，不新增页面 |
| 5 | 版本页工具下方先放“兼容结论小框”，批量/CSV/反馈收进折叠 | 小框：做（放本页独有事实）；折叠：不做 | 批量、Production 是文档自己列的本站优势，折起来等于藏卖点；小框内容必须来自代码和已验证事实，不写“会丢什么”的猜测 |
| 6 | 每页都放语言切换；版本页和报错页翻成西日葡 | 现在不做 | 01-04 才判断多语言页去留（pt 版本页 0 点击）；没有翻译的页面放语言切换会指向不存在的页 |
| 7 | 页脚和转换完成界面加打赏和“报告问题” | 大部分已有 | 转换完成后已有 Ko-fi 和“打不开就报告”；页脚可加一个 Ko-fi 链接，但 Ableton 页必须排除（smoke 测试在守） |

建议顺序（都在 01-04 复查和 geo-prep 上线之后，一次一处）：① 第 1 项分组链接 + 第 4 项页脚分组（一起算一次内链改动）；② 第 5 项兼容结论小框（先做 27→2026 和 2026→2025 两页）；③ 面包屑；④ 01-04 之后再看要不要加 27→2025 页。


- **12-27 Jiayi：“全部按照你的建议来”。** 定了：不新增工具汇总页，用首页工具区块。已在分支 `nav-prep`（基于 `geo-prep`，未上线）分三个提交备好，每步 npm test 48/48、三个 smoke failures: 0，电脑和手机截图看过、无横向溢出、无断链：
  - 1/3：底部 “Other pages” 换成 “Premiere versions / Errors and guides” 两组；英文页页脚分四组（含 changelog、licenses；Ko-fi 只在 Premiere 模板页，Ableton 等手写页没有）；首页 “More free tools” 区块列 5 个工具，导航 “More tools” 指向它；licenses 页补上页脚。
  - 2/3：27→2026、2026→2025 工具下方加 “At a glance” 小框（工程版本号、工具改什么、可能丢什么、真机测试日期 11-22 / 11-04，都来自代码和已有记录）。
  - 3/3：英文内页面包屑（Home › 本页）+ BreadcrumbList。西日葡页不动。
  - 不做：版本矩阵、2025/2024 来源的三个版本页、把批量收进折叠、现在加翻译页。27→2025 页等 01-04 之后看数据再定。
  - 上线顺序：01-04 复查 → geo-prep 按第 14 项顺序 → nav-prep 1/3、2/3、3/3，一次一处。

### 16. A 线选词总控 12-27 转来的 Search Console 建议（12-27 核对，线上未改）
- **prproj to xml 一组：标题和首屏 12-18 已改，已见效，先别动。** /prproj-to-xml/ 按页：12-04～12-17（14 天）2 点击 / 105 展示 / 排名 33.3；12-19～12-26（8 天）17 点击 / 135 展示 / 排名 9.5。主词 “prproj to xml” 33.5 → 8.5（4 点击），“prproj to xml online” 25.3 → 6.0。总控看到的 “平均约 33、主词 14.6” 是 28 天平均，把改之前的也算进去了。D1：来自 Google 的访问 6 → 21，取出 XML 6 → 14 次（12-05～12-18 对 12-19 起）。时间短，01-04 再确认。站内链接：13 页已链到它，nav-prep 会再加首页区块和页脚。外链：下次有合适的论坛问题时优先带这一页。**geo-prep 里给这页加的 Sources 小节往后放，01-04 之前和之后头两周都不碰这页。**
- **downgrade 一组（148 展示、1 点击、排名 41）按页：** 首页 73 展示 / 37.9；Production 页 63 / 60.7；2026→2023 页 40 / 51.0；2026→2025 页 9 / 4.7；27→2026 页 3 / 3.0（1 点击）。首页标题本来就是 “Premiere Pro Project Downgrader”，问题是几个页面同时在排、站的外链还少，不是标题没对准。不改首页标题（首页是 ChatGPT 最大落地页）。做法：nav-prep 里 Premiere 各内页的面包屑和卡片用 “Premiere Pro downgrader” 链到首页（已在分支做好，测试通过）；上线后 4 周看首页这组词的排名，若仍是 Production 页在抢，再考虑改 Production 页标题里的 “Downgrade”。
- **对话式查询：** 192 个查询里约 20 个（yes、can you do the reverse、what about other way round、im on 27.0.1、it's not letting me、もっと簡単に……），每个 1～2 次展示、排名 1～5。Google 文档说明 AI 模式的追问按新查询计入 Search Console，所以推测很可能成立，但报告里不标来源，无法逐条证实。唯一重复出现的意思是“反方向行不行”（2 条，其中一条落在 2026→2025 页）：可在该页 FAQ 加一条 “旧版项目用新版直接打开，不需要工具”，和 geo-prep 一起排，不单独上线。GEO 自查 12-26 已做（第 14 项），不重复做。
- 01-04 / 01-05 顺带看：Search Console 里新的 “生成式 AI” 报告本站有没有数据（外部报道说展示太少的站可能看不到）。

### 17. 12-28 排查：上周（12-21～27）为什么比前一周降
- 数字：打开 1330 → 1201（-10%），成功转换 783 → 596（-24%），当天第一次转换 544 → 449（-17%）。
- 主因是圣诞淡季。Google Trends 全球 “premiere pro” 按周合计 464 → 372（-20%）；去年同期（12-15～21 对 12-22～28）515 → 401（-22%），到 1 月 5～11 日回到 451。
- 降在 ChatGPT：609 → 435（-29%），其余来源合计 721 → 766。比大盘多降的约 10 个百分点，可能是假期少用 ChatGPT，也可能是被别的工具分走，目前分不清。
- 不是谷歌排名：GSC 12-21～26 对 12-14～19，点击 125 → 111，展示 944 → 1.31k；少的点击几乎都是搜 “openolder” 的（33 → 21，另 “open older” 8 → 5）。27→2026 排名 5.7 → 5.2，2026→2025 3.4 → 2.9，首页 12 → 10.8。
- 不是工具坏了：analyze_fail 28 → 17，crash 6 → 0，convert_fail 1 → 2。
- 对标：zerobalanced 支持 2027，超过 300 KB 收费（$2.99/天或 $2/月），要上传；filedowngrade 转换后的文件 $2.99；PlayPause 免费，没提 2027；olaf 免费且支持 2027；DowngradeKit 2027→2026 免费，2026→2025 还没有。
- 决定：不改页面。用 01-04～10 和 01-11～17 两周对比 12-14～20（ChatGPT 609 次、转换 783 次）。Trends 回来了而 ChatGPT 仍低于约 480 次，就按被分流处理：无痕窗口问真实问题，看推荐了谁，再上 geo-prep 剩下的改动。01-12 的定时检查顺带看第一周。

### 18. DaVinci Resolve 工程降级（A 线 12-28 转来，只做原型）
- 状态：12-28 原型和测试页做好；Jiayi 当天决定直接放到正式网址上找人测（不用分支预览）。已上线 https://openolder.com/davinci-resolve-downgrade/ ：noindex、不在站点地图、站内没有链接、不计入统计、页面写明测试版。原有页面除许可证页外没有变化。**真机：12-30 Jiayi 确认，转换后的工程在真的 Resolve 20 和 19 里都打开了**（没拿到 .drp 和截图；标记、变速、定格、调色、字幕逐项对不对，以及工程里有没有均衡器，没有说明）。细节见 `docs/research/drp-prototype.md`。
- 通过标准（A 线定）：一个含标记、变速、调色、字幕的真实 21 工程，转成 20 和 19 后都能打开，丢了什么能在报告里列清。做不到就停。
- 等测试：Jiayi 请别人在网页里实测。装了 21 的人做测试工程、在网页里转成 20 和 19，再由装了 20 和 19 的人打开核对；原 .drp 和截图发回来给 Claude 查。闸门过了再去掉 noindex、排进上线顺序；没过就撤下测试页。
- 反馈框（12-28，Jiayi 要的）：页面上“遇到问题？告诉我们”，网页报错和转换报告旁边也有。内容存进 D1 的 `feedback` 表（functions/api/feedback.js；不含工程文件和文件名）。查看：`SELECT * FROM feedback WHERE site='openolder.com' AND status<>'done' ORDER BY id`；处理完把 status 改成 done。自动通知 12-29 接上（Jiayi 同意）：定时任务“网站异常报警（每 6 小时）”会报新反馈，报过的 status 改成 'notified'；处理完改成 'done'，所以查未处理的要用 status<>'done'。12-28 线上自测过一条（id 1，已标 done）。脚本网址带内容哈希，改了就立刻换新。以后要给别的页面用，把页面名加进 feedback.js 的 PAGES。
- **正式版 12-30 做好，在分支 `drp-release`，没上线**：去掉测试提示和 noindex、只留英文、加常见问题和结构化数据、进站点地图和 llms.txt、各 Premiere 页的工具链接里多一条、开始计数（drp_ok、drp_fail、drp_convert_ok、drp_convert_fail）。npm test 58/58，四个 smoke failures: 0，电脑和手机截图看过。**12-30 Jiayi 同意 2027-01-10 上线**（定时任务 10:43；前提是 01-04 复查、01-05 和 01-07 两次上线都没问题）；上线时把 build.mjs 里的 updated 改成当天、加 changelog、6 小时检查的事件表加上 drp_*。它会改动所有 Premiere 页的工具链接，所以算“一处”，单独上。
- **片段均衡器仍没处理**：5 个样例都没有均衡器，三个 MIT 仓库和网上也没有格式记录，不能猜。页面和转换报告写明了这个限制和避开的办法。要解决需要两个小工程：21 里开了 6 段均衡器的 .drp，和 19 里开了 4 段的 .drp。
- 收费：先不定。闸门过了、并看到有人用再定；Premiere 降级和 Ableton 页继续免费。
- 日期：2026-12-28


## 2026-12-29 · 评审修复（第一批生产修复）

分开文件与文件夹键盘入口。批量部分失败只记 convert_partial，显示包含数和失败文件名，同步四种语言与服务端允许列表。48 项单测和三个 Chrome smoke 通过，包括键盘打开目录、两好一坏的部分成功场景。历史 convert_ok 含部分失败，之后需将 convert_partial 单列。未在 Premiere 实机重开。XML 分流和其他观察项保持原排期。

### 19. 按两个 skill 过一遍：GEO 自查 + 定价与漏斗（2026-12-30，只评估，没改代码和页面；等 Jiayi 确认）
来源：Jiayi 12-30 转来的《九个站各过哪些 skill》。GEO 接第 14 项（12-26），定价接第 9～11 项；这里只写新查到的和变化。

**A. geo-ai-citation-check**

| 步骤 | 结果 | 证据 | 建议动作 | 要 Jiayi 操作 |
|---|---|---|---|---|
| 1 爬虫进得来 | 过 | 12-30 取 robots.txt：`User-agent: * / Allow: /`，没有点名屏蔽；Cloudflare 开关 12-26 Jiayi 确认是关的 | 无 | 否 |
| 2 正文在 HTML 里 | 过 | 本地构建抽 7 页去掉脚本后检查：H1、第一句、常见问题都在；线上抽查 /premiere-2026-to-2025/ 相同（WebFetch 是 12-29 的存档） | 无 | 否 |
| 3 问题来自真人 | 过 | 沿用第 14 项的 5 个 GSC 问句，另加搜索词 “premiere pro downgrader 2027 to 2026” | 无 | 否 |
| 4 写法：第一句 | 没全过 | /open-premiere-project-in-older-version/ 线上仍是 “Three ways, and when to use each.” | geo-prep 已做好，不重复提 | 否 |
| 4 写法：出处 | 不过 | 抽查的 Premiere 页正文外链只有自家 YouTube 视频或没有；Ableton 页有官方链接 | geo-prep 已做好大部分；**缺 2026→2025 页**，见下面建议 2 | 确认 |
| 5 自夸榜单 | 过 | 没有新增这类页 | 无 | 否 |
| 6 谷歌 AI | 过（有数据） | GSC 新报告 “Generative AI features”（Beta），12-01～12-28：198 点击 / 1.7k 展示。同期全站 463 点击，约占 43%（推测这份报告包含在总数里，页面没写明）。前几页：27→2026 71/532，2026→2025 58/511，首页 24/270，Ableton 15/132，xml-to-fcpxml 6/27，about 4/90 | 每月看一次 | 否 |
| 6 ChatGPT | 弱 | 12-30 未登录、同一晚问 7 次，**提到我们 1 次**。“2026 project in 2025” 问 2 次中 1 次，给了链接，排在导出 XML 后面，说我们是 “third-party tool, not an Adobe-supported converter”；其余 5 个问题各 1 次都没提。它自己推荐的是导出 XML 或手改版本号。引用的来源是 Adobe 帮助和 Adobe 社区，没点名对手 | 只能当第一次基线，次数不够下结论（要求每题 5～10 次、隔开时间） | 要：用平时的 ChatGPT 开临时对话各问几次更接近真实用户 |
| 6 Perplexity / Claude | 没测 | Perplexity 弹人机验证，没点；Claude 要登录。12-09～12-29 来自 Perplexity、Claude、Copilot 的打开合计 2 次 | 不值得花时间 | 否 |

ChatGPT 来的打开，按周：579（12-09～15）→ 588（12-16～22）→ 373（12-23～29）。谷歌同期 147 → 189 → 219。降的是 ChatGPT，圣诞和被分流仍分不清，按第 17 项的办法 1 月中旬再判断。

**B. pricing-and-funnel**

生意账：
- 谁付钱、多久用一次：剪辑师，低频的一次性任务。当天第 3 次以上的转换每周约 55～79 次。
- 免费竞品能交付什么：同样的转换结果（olaf、PlayPause 免费；DowngradeKit 27→2026 免费）。
- 剩下值钱的一步：批量和 Production。批量每周 2 → 5 → 8 次，Production 仍是 0。
- 每次成本：接近 0（在用户浏览器里算）。
- 粗算：每周约 390～520 次“当天第一次转换”，按 0.5% 付费、$2.99 一单，约 2～3 单、$6～8 一周。这是乐观估计，还没扣掉收费后 ChatGPT 改推免费对手的损失。广告按哥飞的每千次 $5，约 $20 多一个月，而且和“无 Cookie”说明冲突，Ableton 页不能放。
- **结论：继续免费加 Ko-fi，和 12-16、12-28 的决定一致，理由没变。** 真要收费，优先看 DaVinci Resolve 那页（真机闸门过了再说），低频任务用单次付费，不做订阅。

漏斗（12-09～12-29，三周合计，是事件次数，不是人数）：

| 段 | 次数 | 判断 |
|---|---|---|
| 打开页面 | 3672 | 含 Ableton、时间线等页 |
| 读取成功 / 失败 | 1938 / 64 | 失败约 3%，过 |
| 转换成功 / 失败 | 1972 / 6 | 过。6 次失败全是 too_large，其中 5 次在 12-24～12-29、都在首页 |
| 点“打开了 / 没打开” | 6 / 20 | 见下 |
| 点打赏 | 2（12-19、12-29） | 约千分之一 |
| 收款 | 0（12-30 看过 Ko-fi 后台） | 最大断点在这里，但换位置或文案也救不了这个量级 |

- **“没打开” 19 次（扣掉自测）、“打开了” 6 次，是最该弄清的一点。** 占转换数约 1%，而且没成功的人更愿意点，不能说成四分之三都失败。但现在点 “没打开” 只给一个邮件链接，我们不知道原因。目标版本：2026 有 5 次（其中 12-12 的 1 次是自测，所以真实的 “没打开” 是 19 次），2023 有 5 次，2020 有 3 次，2025、2024、2022 各 2 次，2019.1 有 1 次；没有集中在某一个版本。
- too_large：解压后超过约 480 MB、要转到 2025 或更早时，浏览器装不下。页面有说明，geo-prep 的首页常见问题也写了，不重复提。
- 没测：国家、设备、来源和转换的对应关系。D1 只存每天总数，这是隐私设计，不为此改。

**分档**

必须修：无。

建议做（都在 01-04 复查之后，一次一处）：
1. 点 “没打开” 后，直接弹出 Resolve 页用的那个反馈框（选原因、写几句、可留邮箱），代替邮件链接。反馈框和 6 小时提醒都是现成的，把 Premiere 页加进 feedback.js 的 PAGES 即可；隐私说明要补一句。要 Jiayi：确认。
2. geo-prep 给 2026→2025 页补官方出处。候选是 ChatGPT 自己引用的 Adobe 帮助页 helpx.adobe.com/premiere/desktop/troubleshooting/limitations-and-known-issues/cannot-open-25-6-projects-in-25-x.html；用之前要打开核对内容，这次没读。要 Jiayi：确认。
3. ChatGPT 复测：同样的 6 个问题，1 月中旬起隔几天问一轮，凑到每题 5 次以上，和这次的 1/7 比。要 Jiayi：可选，自己用平时的 ChatGPT 问。

可不做：现在收费或限次；挂广告；给 AI 来的访客弹问题；测 Perplexity；补 pricing_view 等付款埋点（没有付款页，补了没用）。

**12-30 晚 Jiayi：“全部同意，你能做的都做完”。已做好，都没上线：**
- 建议 1：分支 `feedback-prep`（基于 demo-v0.1）。点 “No” 就弹出反馈框，英、西、日、葡四种语言，选了原因就能发，文字和邮箱可以不填；多一个选项 “还没试过”。发出后仍给邮件链接，方便对方寄工程。弹窗由 app.js 点击时生成，所以英文页的 HTML 一个字没变，西日葡页只多了弹窗译文。npm test 60/60，四个 smoke failures: 0，电脑和手机截图看过。计划 **01-07 10:19** 上线（定时任务），上线后要实测一次。
- 建议 2：已加进 `geo-prep`，并合到 `nav-prep`。没用原来想的那页 Adobe 帮助（只讲 25.6.0，正文没读到），换成 Adobe 首席产品经理 Francis Crossman 在 Adobe 社区的说明（大版本更新会改工程结构，v26 格式的工程 v25 打不开）和已经在用的官方 FAQ。随 geo-prep 按原顺序上线。两个分支 npm test 48/48、三个 smoke（geo-prep 只跑了 browser）failures: 0。
- 建议 3：**01-13 20:23** 起复测 ChatGPT，每题凑到 5 次（定时任务）。
- 6 小时检查已改：认得 Premiere 页的反馈和 “还没试过”。

**月度复盘用的四个数（12-30）**
- 近 28 天（GSC，12-01～12-28）：点击 463，展示 4.57k（平均排名 12.2）
- 收入：$0
- 外链域名数：8（自己核对的，12-28）；GSC 外链报告 33 条，前五个网站是 videohelp、reddit、fcp.cafe、github、adobe
- 上线天数：约 40 天（统计从 11-21 开始有数据；域名 11-13 注册）
