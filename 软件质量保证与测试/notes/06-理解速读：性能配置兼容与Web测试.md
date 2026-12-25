# 第 6 篇（理解速读）：性能、配置兼容与 Web 测试（含实验四）

> **阅读定位（轻量化理解版）**：本篇对应课程后三份专项课件——《软件测试-11-性能测试》、《软件测试-12-配置测试兼容测试》、《软件测试-13-WEB测试》以及《实验四 性能测试》。按当前学习策略，**本篇以理解核心概念、分清易混术语与看懂实验思路为主，不必逐条死记细碎清单**。
>
> **一页速读建议**：先花 3 分钟看下方全景图，再用直觉例子分清 **4 组高频易混概念**（响应时间 vs TTLB、负载 vs 压力、配置 vs 兼容、Web 黑/灰/白盒分工），最后结合实验四对照理解压测 5 种脚本增强即可。凡为辅助理解补充的类比与小算例，均显式标注“（通俗理解）”或“（补充示例）”。

<div style="text-align:center; margin: 14px 0;">
<svg viewBox="0 0 820 176" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:820px;height:auto;display:block;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans SC',sans-serif;">
  <rect x="1" y="1" width="818" height="174" rx="10" fill="#fbf6ef" stroke="#d8c3ad" stroke-width="1.5"/>
  <text x="410" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#2d2926">后三份课件（11～13 讲）理解全景：上线前的三道系统专项</text>
  <rect x="24" y="44" width="234" height="112" rx="8" fill="#f3e6d8" stroke="#9e6240" stroke-width="1.5"/>
  <rect x="24" y="44" width="234" height="28" rx="8" fill="#9e6240"/>
  <text x="141" y="63" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">一、性能测试（跑得快不快）</text>
  <text x="141" y="92" text-anchor="middle" font-size="11.5" fill="#2d2926">三段耗时 · 核心指标直觉</text>
  <text x="141" y="112" text-anchor="middle" font-size="11.5" fill="#2d2926">三类调优 · 负载 vs 压力</text>
  <text x="141" y="134" text-anchor="middle" font-size="11" fill="#6b5b4e">第 11 讲 + 实验四 WebTours</text>
  <line x1="258" y1="100" x2="286" y2="100" stroke="#9e6240" stroke-width="2"/>
  <polygon points="291,100 283,95 283,105" fill="#9e6240"/>
  <rect x="293" y="44" width="234" height="112" rx="8" fill="#f7ede2" stroke="#b87d5b" stroke-width="1.5"/>
  <rect x="293" y="44" width="234" height="28" rx="8" fill="#b87d5b"/>
  <text x="410" y="63" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">二、配置与兼容（换环境行不行）</text>
  <text x="410" y="92" text-anchor="middle" font-size="11.5" fill="#2d2926">配置：分离缺陷 + 唯一特性</text>
  <text x="410" y="112" text-anchor="middle" font-size="11.5" fill="#2d2926">兼容：前后版本 + 高低标准</text>
  <text x="410" y="134" text-anchor="middle" font-size="11" fill="#6b5b4e">第 12 讲</text>
  <line x1="527" y1="100" x2="555" y2="100" stroke="#9e6240" stroke-width="2"/>
  <polygon points="560,100 552,95 552,105" fill="#9e6240"/>
  <rect x="562" y="44" width="234" height="112" rx="8" fill="#f3e6d8" stroke="#9e6240" stroke-width="1.5"/>
  <rect x="562" y="44" width="234" height="28" rx="8" fill="#7a472b"/>
  <text x="679" y="63" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">三、Web 测试（浏览器上稳不稳）</text>
  <text x="679" y="92" text-anchor="middle" font-size="11.5" fill="#2d2926">排障难原因 · 文本代码分离</text>
  <text x="679" y="112" text-anchor="middle" font-size="11.5" fill="#2d2926">HTML 灰盒定位 · 6 维速览</text>
  <text x="679" y="134" text-anchor="middle" font-size="11" fill="#6b5b4e">第 13 讲</text>
</svg>
</div>

---

## 一、性能测试理解脉络（第 11 讲 + 实验四）

### 1.1 一句话分清功能 vs 性能，以及三段响应时间

- **功能（做什么）** 看软件能不能完成业务事件；**性能（做得快不快、省不省资源）** 看在有限的时间和空间资源下，系统能不能“又好（硬件成本低）又快（响应时间短）”地正常工作。
- 用户从点鼠标到看见页面，总等待时间拆为三段——拆分的目的是 **排障定位**，别一慢就盲目升级服务器：

<div style="text-align:center; margin: 14px 0;">
<svg viewBox="0 0 760 225" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:760px;height:auto;display:block;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans SC',sans-serif;">
  <rect x="1" y="1" width="758" height="223" rx="10" fill="#fbf6ef" stroke="#d8c3ad" stroke-width="1.5"/>
  <text x="380" y="28" text-anchor="middle" font-size="14" font-weight="700" fill="#2d2926">一次 Web 请求的三段耗时拆解与 TTLB 边界（示意图）</text>
  <rect x="28" y="54" width="165" height="66" rx="8" fill="#f3e6d8" stroke="#9e6240" stroke-width="1.5"/>
  <text x="110" y="81" text-anchor="middle" font-size="13" font-weight="700" fill="#2d2926">① 客户端响应时间</text>
  <text x="110" y="102" text-anchor="middle" font-size="11" fill="#6b5b4e">构造请求 + 页面渲染展现</text>
  <rect x="225" y="54" width="195" height="66" rx="8" fill="#f7ede2" stroke="#b87d5b" stroke-width="1.5"/>
  <text x="322" y="81" text-anchor="middle" font-size="13" font-weight="700" fill="#2d2926">② 网络响应时间</text>
  <text x="322" y="102" text-anchor="middle" font-size="11" fill="#6b5b4e">请求发出 + 响应传回的链路传输</text>
  <rect x="452" y="54" width="280" height="66" rx="8" fill="#9e6240" stroke="#7a472b" stroke-width="1.5"/>
  <text x="592" y="81" text-anchor="middle" font-size="13" font-weight="700" fill="#fbf6ef">③ 服务器端响应时间</text>
  <text x="592" y="102" text-anchor="middle" font-size="11" fill="#f3e6d8">不含网络传输，度量服务器自身处理能力</text>
  <line x1="193" y1="87" x2="220" y2="87" stroke="#9e6240" stroke-width="2"/>
  <polygon points="225,87 217,82 217,92" fill="#9e6240"/>
  <line x1="420" y1="87" x2="447" y2="87" stroke="#9e6240" stroke-width="2"/>
  <polygon points="452,87 444,82 444,92" fill="#9e6240"/>
  <line x1="225" y1="142" x2="732" y2="142" stroke="#9e6240" stroke-width="1.8" stroke-dasharray="5,3"/>
  <line x1="225" y1="136" x2="225" y2="148" stroke="#9e6240" stroke-width="1.8"/>
  <line x1="732" y1="136" x2="732" y2="148" stroke="#9e6240" stroke-width="1.8"/>
  <rect x="355" y="131" width="248" height="22" rx="4" fill="#fbf6ef"/>
  <text x="479" y="146" text-anchor="middle" font-size="11.5" font-weight="600" fill="#9e6240">请求响应时间 TTLB（发出请求 → 收到末字节）</text>
  <line x1="28" y1="184" x2="732" y2="184" stroke="#2d2926" stroke-width="2"/>
  <line x1="28" y1="178" x2="28" y2="190" stroke="#2d2926" stroke-width="2"/>
  <line x1="732" y1="178" x2="732" y2="190" stroke="#2d2926" stroke-width="2"/>
  <rect x="200" y="172" width="360" height="24" rx="4" fill="#fbf6ef"/>
  <text x="380" y="188" text-anchor="middle" font-size="12" font-weight="700" fill="#2d2926">客户感受的响应时间 = 客户端 + 网络 + 服务器端</text>
  <text x="380" y="211" text-anchor="middle" font-size="11" fill="#6b5b4e">核心区别：TTLB 不包含浏览器收到数据后的本地页面渲染时间</text>
</svg>
</div>

### 1.2 核心指标直觉速览（看懂含义即可）

| 指标 | 一句话理解 | 常见易混点 |
| :--- | :--- | :--- |
| **TTLB**（Time to Last Byte，收到最后字节时间） | 发出请求到收到服务器最后一个字节的时间（网络 + 服务端） | **不含浏览器本地渲染时间**，不同于端到端客户感受耗时 |
| **HPS**（Hits per Second，每秒点击率） | 每秒向 Web 服务器发出的 **HTTP**（Hypertext Transfer Protocol，超文本传输协议）请求数 | **不是鼠标点击次数**：点 1 次打开网页往往触发 **HTML**（HyperText Markup Language，超文本标记语言）/**CSS**（Cascading Style Sheets，层叠样式表）/**JS**（JavaScript，脚本语言）/图片等多条请求 |
| **三层人数口径** | **系统用户数（总注册）≥ 在线用户数（同时在线）≥ 并发用户数（同时发请求）** | 并发用户数消耗套接字（Socket）、句柄等 **OS**（Operating System，操作系统）资源，与吞吐量概念不同 |
| **吞吐量 / TPS**（Transactions per Second，每秒事务数） | 系统的“饭量”（单位时间处理的 **SQL** [Structured Query Language，结构化查询语言]、数据流量或完整业务事务数） | 同时受负载与业务行为影响（如下载大文件 vs 看纯文字） |
| **资源使用率** | **CPU**（Central Processing Unit，中央处理器）、内存、磁盘/网络 **I/O**（Input/Output，输入/输出）占用比例 | 须与响应时间、吞吐量联看，不能孤立评价 |
| **P95/P99 与 APDEX** *（实验四补充）* | 95%/99% 请求的耗时上限（刻画长尾慢请求）；**APDEX**（Application Performance Index，应用性能满意度指数）为 0～1 满意度得分 | 分位数比平均值更能防止少数毛刺拉偏或掩盖长尾延迟 |

### 1.3 性能根因、三类调优思路与两项测试特点

1. **三类根因与五类需求**：
   - 根因：**资源耗尽**（如 CPU 100%）、**资源泄漏**（申请不释放，如内存泄漏）、**资源瓶颈**（如线程数、数据库连接数、**GDI** [Graphics Device Interface，图形设备接口资源] 短板）。
   - 用户五类性能需求（课件“马儿”比喻）：计算性能（跑得快）、资源利用与回收（少吃草）、启动时间（加速度）、伸缩性（能快能慢，并发上升时不骤降）、稳定性（路遥知马力，长跑不挂）。
2. **三类基本调优思路 + 三层架构顺序**：
   - **消除时空浪费**：优化算法，修复堆内存泄漏（如 C 语言 `malloc` 后直接 `return` 忘 `free`，或 `string1 = string2` 指针覆盖导致块 A 泄漏且二次释放出错）；
   - **以空间换时间（最常见）**：引入内存 **Cache（缓存）** 或 **数据库索引**（课件例：动态 **PHP** [Hypertext Preprocessor，超文本预处理器] 首页加缓存挡住高频查库）；
   - **以时间换空间（较少见）**：内存极紧的嵌入式场景，如用加减法三步交换两数省掉临时变量 `temp`；
   - **复杂系统调优由深到浅三层**：架构与技术平台（先天，如高密集计算选 C++ 而非 **J2EE** [Java 2 Platform, Enterprise Edition，Java 企业版平台]） → 广义中间件（OS/DB/Web 服务器参数） → 硬件与网络。
3. **性能测试的两大自身特点**：
   - **不是功能测试**：不求功能全覆盖，只测 **基本且常用** 的功能 + **对响应时间苛刻** 的功能；
   - **属于系统级测试**：“两头在外”（需求来自用户、目的服务用户），前提是系统已较稳定；遵循 **Pareto 80/20 原则**，且用“交通系统”类比记住 **瓶颈可能不止一处**。

### 1.4 负载测试 vs 压力测试（一图分清 8 类性能测试）

（通俗理解）把系统想象成一座新桥，约定“正常通行时车速 ≥ 60 km/h”：
- **负载测试（用户视角）**：一辆接一辆上卡车，看开到多少辆刚好触及约定红线——目的是在约定阈值内找 **性能拐点**；
- **压力测试（系统视角）**：明知已超标仍继续加车，测出扛到多少辆逼近崩溃临界（允许变慢但不能直接垮塌），随后撤车看能不能 **自愈恢复**。

<div style="text-align:center; margin: 14px 0;">
<svg viewBox="0 0 760 190" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:760px;height:auto;display:block;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans SC',sans-serif;">
  <rect x="1" y="1" width="758" height="188" rx="10" fill="#fbf6ef" stroke="#d8c3ad" stroke-width="1.5"/>
  <text x="380" y="24" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2d2926">负载测试（探拐点）与压力测试（破极限、看减压恢复）概念关系图</text>
  <line x1="62" y1="154" x2="725" y2="154" stroke="#2d2926" stroke-width="1.5"/>
  <line x1="62" y1="40" x2="62" y2="154" stroke="#2d2926" stroke-width="1.5"/>
  <text x="32" y="100" text-anchor="middle" font-size="11" fill="#6b5b4e" transform="rotate(-90 32 100)">响应时间 / 资源负载</text>
  <text x="712" y="172" text-anchor="end" font-size="11" fill="#6b5b4e">并发压力 / 时间 →</text>
  <rect x="64" y="42" width="130" height="110" fill="#f3e6d8" opacity="0.55"/>
  <rect x="194" y="42" width="190" height="110" fill="#eed7c2" opacity="0.5"/>
  <rect x="384" y="42" width="190" height="110" fill="#e5c1a3" opacity="0.45"/>
  <rect x="574" y="42" width="146" height="110" fill="#f3e6d8" opacity="0.45"/>
  <line x1="62" y1="96" x2="720" y2="96" stroke="#9e6240" stroke-width="1.2" stroke-dasharray="5,4"/>
  <text x="716" y="91" text-anchor="end" font-size="10.5" fill="#9e6240">约定指标阈值（如 响应时间 ≤ 1s / CPU ≤ 75%）</text>
  <path d="M 70 140 L 194 134 C 280 130, 345 118, 384 96 C 435 68, 495 52, 560 48 L 574 48 C 600 92, 625 128, 705 136" fill="none" stroke="#9e6240" stroke-width="2.6"/>
  <circle cx="384" cy="96" r="4.5" fill="#2d2926"/>
  <text x="384" y="84" text-anchor="middle" font-size="11" font-weight="700" fill="#2d2926">性能拐点</text>
  <circle cx="560" cy="48" r="4.5" fill="#7a472b"/>
  <text x="530" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7a472b">系统极限/临界</text>
  <text x="129" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2d2926">一般 / 基准测试</text>
  <text x="129" y="73" text-anchor="middle" font-size="10" fill="#6b5b4e">常态无压 / 建基线</text>
  <text x="289" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2d2926">负载测试（用户视角）</text>
  <text x="289" y="73" text-anchor="middle" font-size="10" fill="#6b5b4e">逐步加压找阈值拐点</text>
  <text x="479" y="122" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2d2926">压力测试（系统视角）</text>
  <text x="479" y="137" text-anchor="middle" font-size="10" fill="#6b5b4e">超饱和加压看极限与容错</text>
  <text x="647" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2d2926">减压 / 可恢复测试</text>
  <text x="647" y="73" text-anchor="middle" font-size="10" fill="#6b5b4e">撤压后能否自愈复常</text>
</svg>
</div>

**其余 6 类方法一句话速记**：
- **一般性能测试**：常态无压测达标；
- **基准测试（Benchmark）**：变更前后各测一次，建立对比基线；
- **并发测试**：大量用户同时访问同一模块/记录，查死锁与同步协调（几乎每次性能测试都涉及）；
- **稳定性测试**：较长周期（一天、一周等）持续运行，抓内存泄漏与连接未释放；
- **可恢复测试**：过载/故障后看能否快速切回正常（如主备接管）；
- **可靠性测试**：给定较高压力区间（如 CPU 70%～90%）持续运行规定时长（如 8 小时）；
- *压力测试常关联的细分概念*：破坏性压测、疲劳强度（**渗入测试 Soak Test** 暴露内存泄漏/**GC** [Garbage Collection，垃圾回收] 问题；**峰谷测试 Peak-Rest Test** 高低循环定位根因）、大数据量测试（注意区分 **大数据量** [记录条数多] vs **大容量** [单字段体积大]）。

### 1.5 实验四（WebTours 性能测试）实操脉络回顾

> **实验任务概要**：针对 Web 系统（HP Web Tours），按 LoadRunner 三组件思路完成——**VuGen**（Virtual User Generator，虚拟用户脚本生成器：录制注释并应用至少 3 种脚本增强且必含事务） → **Controller**（设计并发场景与资源监控） → **Analysis**（分析概要报告、虚拟用户图与响应时间图）。实验四报告在本地 `127.0.0.1:1080/WebTours/` 用 JMeter 完成了功能等价实践（30 **VU** [Virtual User，虚拟用户]，30s 加压 + 30s 稳态）。

**核心要懂：为什么不能录完脚本就直接跑？（5 种脚本增强）**

| 增强手段 | 不加会出什么问题 *（补充理解）* | 实验四做法 | LoadRunner 对应 |
| :--- | :--- | :--- | :--- |
| **事务（Transaction）** | 无法单独统计某一步耗时，且混入思考时间 | 划分 `T01_OpenHome`～`T05_Logout` 共 5 个事务（排除思考时间） | `lr_start/end_transaction` |
| **参数化（Parameterization）** | 30 人全用同一账号和航线，触发互踢或缓存失真 | 从 `users.csv`（**CSV**，Comma-Separated Values，逗号分隔值文件）循环读取 10 组账号/航线 | Parameter List |
| **关联（Correlation）** | 回放时写死的动态会话令牌过期导致登录失败 | 动态提取 `userSession` 与 `outboundFlight` 传给后续请求 | `web_reg_save_param` |
| **检查点 / 断言** | 页面报错但返回 HTTP 200，工具误判为“全部成功” | 5 个事务均加业务文本断言校验 | `web_reg_find` |
| **集合点（Rendezvous）** | 各用户节奏错开，测不出瞬时写库锁竞争 | `T04_BookFlight` 前设 `groupSize=10` 触发 SQLite 写锁排队 | `lr_rendezvous` |

- **实验结果与客观复盘**：60s 完成 4,590 次 HTTP 请求，0% 错误、P95 = 15 ms、CPU 均值 7.45%，仅集合点订票出现轻微 SQLite 互斥写锁排队；但因持续时间短（未触及拐点/饱和）且在本地回环 `127.0.0.1` 压测（网络耗时近 0、压测端与服务端共享 CPU），仅验证了 30 并发下运行正常，不能代表真实网络下的系统极限。

---

## 二、配置测试与兼容性测试理解脉络（第 12 讲）

### 2.1 一眼分清：配置测试 vs 兼容性测试

- **配置测试** 看“**换一套软硬件/驱动组合，软件还能不能正常跑**”（如不同主机品牌、显卡、打印机、内存、OS/DB 与驱动）；
- **兼容性测试** 看“**跨版本、跨软件或跨平台之间，能不能正常交互与共享数据**”（如新版打开旧版文件、复制粘贴或组件嵌入）。

### 2.2 配置测试的 3 个核心思路（不用死背细节，记住怎么省力）

面对 **PC**（Personal Computer，个人计算机）6 类硬件维度（主机、配件、外设、接口、可选项/内存、驱动）的上亿种组合，课件核心教 3 招：
1. **先分离配置缺陷**：在一台 **配置完全不同** 的机器上复现同一操作，如果故障消失，基本锁定是特定配置/驱动问题（若属硬件或驱动缺陷需反馈硬件厂商）；
2. **用等价划分压缩矩阵**：按流行度、年限、设备类型抽样缩减配置表，驱动通常重点取三类（OS 自带、硬件自带、官网最新）；
3. **只测“唯一特性”**：不必在每套机器上重跑全量功能，只测与硬件交互的特有功能（识别方法：**先黑盒观察，再结合开发白盒确认内部交互**）。

### 2.3 兼容性测试的 3 个抓手

1. **前后版本兼容**：**向后兼容** = 能用软件的 **以前版本**；**向前兼容** = 能用软件的 **未来版本**。多版本筛选 4 原则：流行程度、发布时间、类型、生产厂商。
2. **高 / 低两级兼容性标准（实际测试的第一步）**：
   - **高级标准**：平台级通用规则（例：Windows 认证徽标——三键以上鼠标、支持非 `C:`/`D:` 盘安装、支持超 **DOS** [Disk Operating System，磁盘操作系统] 8.3 长文件名、不读写旧系统文件 `win.ini` 等）；
   - **低级标准**：协议、语言语法、文件格式等公开细节规范（例：`.bmp`/`.jpg`/`.gif` 图像格式读写）。课件指出低级标准相当于说明书扩充，**从某种意义上比高级标准更重要**，两者都要测。
3. **数据共享兼容**：文件级共享、剪贴板，以及 **DDE**（Dynamic Data Exchange，动态数据交换）、**COM**（Component Object Model，组件对象模型）、**OLE**（Object Linking and Embedding，对象链接与嵌入）等跨软件联动机制。

---

## 三、Web 测试理解脉络（第 13 讲）

### 3.1 为什么 Web 软件更难排障？ + 一条核心总原则

- **Web 应用错误 5 大特征**（理解“为什么在用户手机上出错，开发电脑上复现不了”）：
  ① 客户端（浏览器/**PDA** [Personal Digital Assistant，掌上电脑]/手机）看到的只是 **征兆** 而非根因；② 跨异构环境难复现；③ 很多问题根源在于 **Web 应用配置**；④ 客户/服务器/网络三层架构难定位；⑤ 静态配置环境与动态瞬时负载交织。
- **9 大质量维度**：内容、功能、结构、可用性、导航性、性能、兼容性、互操作性、安全性。
- **国际化与核心总原则**：关注编码与数据格式（数字、货币、日期、地址），总原则是 **让文本与代码分离**（把界面文案抽离到资源文件，方便多语言切换和维护，补充说明）。

### 3.2 关键理解点：Web 中的黑盒 / 灰盒 / 白盒分工（为什么 HTML 归灰盒？）

<div style="text-align:center; margin: 14px 0;">
<svg viewBox="0 0 780 218" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:780px;height:auto;display:block;margin:0 auto;font-family:-apple-system,BlinkMacSystemFont,'Noto Sans SC',sans-serif;">
  <rect x="1" y="1" width="778" height="216" rx="10" fill="#fbf6ef" stroke="#d8c3ad" stroke-width="1.5"/>
  <text x="390" y="25" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2d2926">Web 测试中黑盒、灰盒与白盒的三层分工示意</text>
  <rect x="26" y="42" width="222" height="154" rx="8" fill="#f3e6d8" stroke="#9e6240" stroke-width="1.5"/>
  <rect x="26" y="42" width="222" height="28" rx="8" fill="#2d2926"/>
  <text x="137" y="61" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">黑盒测试（起步看全局）</text>
  <text x="137" y="90" text-anchor="middle" font-size="11.5" font-weight="600" fill="#2d2926">对象：网站整体结构与跳转</text>
  <text x="137" y="114" text-anchor="middle" font-size="11" fill="#6b5b4e">建立状态表 / 状态图：</text>
  <text x="137" y="134" text-anchor="middle" font-size="11" fill="#6b5b4e">• 每个网页 = 一个状态节点</text>
  <text x="137" y="154" text-anchor="middle" font-size="11" fill="#6b5b4e">• 每条超链接 = 状态间连线</text>
  <text x="137" y="180" text-anchor="middle" font-size="10.5" fill="#9e6240">不看源码，先摸清页面可达性</text>
  <line x1="248" y1="119" x2="274" y2="119" stroke="#9e6240" stroke-width="2"/>
  <polygon points="279,119 271,114 271,124" fill="#9e6240"/>
  <rect x="281" y="42" width="218" height="154" rx="8" fill="#f7ede2" stroke="#9e6240" stroke-width="1.8"/>
  <rect x="281" y="42" width="218" height="28" rx="8" fill="#9e6240"/>
  <text x="390" y="61" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">灰盒测试（HTML 与网页）</text>
  <text x="390" y="90" text-anchor="middle" font-size="11.5" font-weight="600" fill="#2d2926">对象：HTML 页面标记结构</text>
  <text x="390" y="114" text-anchor="middle" font-size="11" fill="#6b5b4e">外部按黑盒执行功能操作，</text>
  <text x="390" y="134" text-anchor="middle" font-size="11" fill="#6b5b4e">适度查看 HTML 标记作补充。</text>
  <text x="390" y="158" text-anchor="middle" font-size="11" font-weight="600" fill="#7a472b">原因：HTML 是标记语言</text>
  <text x="390" y="178" text-anchor="middle" font-size="10.5" fill="#7a472b">而非编程语言，易读易核验</text>
  <line x1="499" y1="119" x2="525" y2="119" stroke="#9e6240" stroke-width="2"/>
  <polygon points="530,119 522,114 522,124" fill="#9e6240"/>
  <rect x="532" y="42" width="222" height="154" rx="8" fill="#ffffff" stroke="#b87d5b" stroke-width="1.5"/>
  <rect x="532" y="42" width="222" height="28" rx="8" fill="#b87d5b"/>
  <text x="643" y="61" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fbf6ef">白盒测试（动态脚本与服务端）</text>
  <text x="643" y="88" text-anchor="middle" font-size="11" font-weight="600" fill="#2d2926">DHTML/JS/Java/CGI/ASP/XML 等</text>
  <text x="643" y="110" text-anchor="middle" font-size="10.8" fill="#6b5b4e">① 动态内容（前端脚本+服务端）</text>
  <text x="643" y="128" text-anchor="middle" font-size="10.8" fill="#6b5b4e">② 数据库驱动网页</text>
  <text x="643" y="146" text-anchor="middle" font-size="10.8" fill="#6b5b4e">③ 编程创建的动态网页</text>
  <text x="643" y="164" text-anchor="middle" font-size="10.8" fill="#6b5b4e">④ 服务器性能与加载</text>
  <text x="643" y="182" text-anchor="middle" font-size="10.8" fill="#6b5b4e">⑤ 服务器端安全性</text>
</svg>
</div>

*注：图中白盒技术缩写依次为 **DHTML**（Dynamic HTML，动态超文本标记语言）、**CGI**（Common Gateway Interface，通用网关接口）、**ASP**（Active Server Pages，动态服务器页面）、**XML**（Extensible Markup Language，可扩展标记语言）。*

### 3.3 Web 测试 6 大维度一表速览（理解方向，无需死背细项）

| 维度 | 关注什么（核心关键词） |
| :--- | :--- |
| **1. 用户界面** | 导航直观一致、图形清晰不过度堆砌且适应缩放、文字准确无过期信息与图片替代文字（`ALT text`，Alternative Text） |
| **2. 功能测试** | 链接跳转准确且无 **孤立页面**（无链接指向、只能手输 **URL** [Uniform Resource Locator，统一资源定位符] 访问）；表单域边界与可选性；动态内容；数据库 **数据一致性故障** 与 **输出故障** |
| **3. 性能与加载** | 模拟大流量并发点击与页面资源下载，验证服务器负载与带宽表现 |
| **4. 配置与兼容** | 硬件/浏览器版本/选项/插件/分辨率与色深/字号/网速 7 因素；平台、浏览器、分辨率、组合 4 维兼容 |
| **5. 安全性** | 身份认证（防绕过登录直访受限页）、会话超时、防信息外泄、**SSL**（Secure Sockets Layer，安全套接层协议）加密完整性、服务端脚本安全 |
| **6. 易用性** | 规避 Jakob Nielsen《十大网页设计错误》（盲用新技术、乱动动画、过长滚动页、非标准链接色、过期信息、下载过慢、缺导航、孤页、复杂 URL、使用框架 Frames） |

---

## 四、轻松自检（3 题，确认理解即可）

### 自检 1（性能核心区分）
一句话说清下面三组概念的区别：① 客户感受响应时间 vs TTLB；② 负载测试 vs 压力测试；③ HPS vs 鼠标点击次数。

<details><summary>展开核对理解</summary>

1. **客户感受响应时间 = 客户端 + 网络 + 服务器端**；**TTLB = 网络 + 服务器端**（不含浏览器本地渲染时间）。
2. **负载测试**站在用户视角，逐步加压找约定阈值内的 **性能拐点**；**压力测试**站在系统视角，超饱和继续加压测 **极限临界值** 并看 **减压后的恢复能力**。
3. **HPS** 是每秒发往 Web 服务器的 **HTTP 请求数**，不是鼠标点击次数（点 1 次打开 1 个网页常触发 HTML/CSS/JS/图片等多条 HTTP 请求）。

</details>

### 自检 2（配置与兼容核心区分）
判断以下两项分别属于配置测试还是兼容性测试：① 在不同品牌显卡与驱动的电脑上排查绘图软件花屏；② 验证新版软件能否打开旧版 `.doc` 文件并遵守 `.jpg` 图像格式规范。

<details><summary>展开核对理解</summary>

- ① **配置测试**（不同软硬件/驱动环境组合；先在不同配置机器复现以分离配置缺陷，再仅测与硬件交互的唯一特性）。
- ② **兼容性测试**（打开旧版文件属 **向后兼容**，遵守 `.jpg` 公开格式规范属 **低级标准** 兼容性）。

</details>

### 自检 3（Web 灰盒定位与安全检查）
为什么课件把 HTML 与网页归入 **灰盒测试**？在 Web 链接测试和安全性测试中，各举一个典型排查动作。

<details><summary>展开核对理解</summary>

- **原因**：绝大多数网页由 **HTML（标记语言而非编程语言）** 编写，测试员可以在外部黑盒操作的同时顺手查看 HTML 标记结构辅助定位，因此适合灰盒测试。
- **典型动作**：链接测试排查死链和 **孤立页面**；安全性测试检查退出登录后能否直接输入受限页 URL 绕过登录访问（或检查会话超时与 SSL 加密）。

</details>
