# 弯心邮车 · Apex Post

一场两圈的海岛计时赛。首圈留下车影，第二圈追赶自己。冲线后可以查出哪一个弯多花了时间。

**B2 · 07313 · 浏览器原生 Canvas 2D · 赛车竞速 · 中等难度**

![弯心邮车首页与海岬岛赛道](evidence/home.png)

## 三个入口

| 用途 | 操作 |
|---|---|
| 试玩参考成品 | 将整个项目解压到同一文件夹，在本地浏览器打开 [reference/index.html](reference/index.html)。点击「开始竞速」，或点「观看示范」自动跑两圈，约 62 秒。 |
| 从零解题 | 阅读 [原始开发题](docs/brief.md)。只把题目和 [starter](starter/) 交给解题者。打开 [starter/index.html](starter/index.html) 检查输入和地图，从 [starter.js](starter/starter.js) 中的待实现处开始。 |
| 独立验收 | 运行下方测试，按 [Agent 试玩与 100 分评分表](docs/playtest.md) 做正常双圈、逆行和抄近路三条实操。按 [逐项对照](docs/validation.md) 查看分项证据。 |

浏览仓库中的 HTML 文件会看到源码。下载项目并解压后再打开。两套网页均可通过本地文件直接启动，无需 Web 服务、构建、联网、浏览器扩展或账号。不要只取单个 HTML 文件。赛道、脚本和样式均在同级目录。

## 怎么跑出第二圈

- 按方向键或 WASD 驾驶。↑ 加速，↓ 制动，停稳后继续按可倒车。← 和 → 相对车头转向。短按修线，入急弯前松油门或制动，出弯再踩油门。
- 正式赛在发车信号后首次驾驶输入时开始计时。沿箭头穿过三个黄色计时点，再过格子线。第二圈追赶蓝色车影。每圈都要按顺序通过所有检查门。
- R 回到上一检查点，计时不停。如仍在踩油门，先松开，再加速。P 或 Esc 暂停或继续，N 重开，G 切换车影，M 切换马达声。静止且无操作一分钟或切走窗口会暂停已开始的正式赛。
- 触屏支持一手转向、一手踩踏板。可在「驾驶指南」或暂停菜单开关线路、转向辅助与车影。点 EN 切换为英文。
- 负数表示第二圈更快，正数表示变慢。主时钟从新一圈重新计时，总成绩为两圈相加。个人最佳只记录在本机浏览器，示范不参赛。若浏览器禁用本地存储，当前会话仍可完成比赛。

![第二圈与首圈车影](evidence/demo-ghost.png)

## 复现与测试

实测环境为 Windows x64 10.0.26300、Chromium 156.0.8078.4、Node.js 24.22.1、playwright-core 1.62.1。游戏本身只需支持 Canvas 2D、Path2D、roundRect、Pointer Events 和现代 JavaScript 的浏览器。Node 和 Playwright 只用于下列测试。

### 核心验收

在工程根目录运行，无第三方依赖。

```sh
node tests/accept.cjs
```

该脚本加载与成品相同的物理代码。验证车辆响应、制动距离、抓地、逆行、缺门、复位、完整两圈、车影和不同绘制时间序列等 15 项。断言失败会返回非零状态。

### 浏览器验收

可选用本机已经安装的 Playwright 与 Chromium。若已有能从本目录直接加载的 `playwright` 包和它的 Chromium，可以直接执行第三行。使用独立安装的 `playwright-core` 和浏览器时，先将以下两个变量设置到实际路径。以下为 PowerShell 示例。

```powershell
$env:PW_CORE = 'X:\tools\node_modules\playwright-core'
$env:CHROME_BIN = 'X:\tools\chromium\chrome.exe'
node tests/browser.cjs --realtime
```

如需为验收另行准备干净的工具环境，可在临时测试目录安装环境依赖。此步会下载测试工具，仅在尚未具备工具时需要。游戏运行不需要这些操作。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
```

将工程放在该临时目录的子目录，进入工程根目录，运行 `node tests/browser.cjs --realtime`。使用 Playwright 默认浏览器时无需设置两个路径变量。随包记录使用已有的独立安装，未重新安装依赖。

- 不带 `--realtime` 时走 9 项检查，用受控绘制时钟加速键盘与触控操作。带此参数时再追加 1 次原生时钟示范。正常运行期间不要手动切走该实例的焦点。
- 如需自行留图，可把 `POST_SCREENSHOTS` 环境变量设为新建的空目录。未指定时测试不会输出截图文件。保存时请使用独立目录，避免覆盖随包证据。
- [原始输出与截图](evidence/runs.md) · [测试映射和读数说明](docs/validation.md) · [设计、改版和试跑反馈](docs/development.md) · [来源与授权](RIGHTS.md)

## 工程索引

| 目录 | 内容 |
|---|---|
| [starter](starter/) | 可启动的题目骨架、相同的基础路网与输入接口 |
| [reference](reference/) | 成品入口、界面样式、路网、固定步物理、场景、车影、按键回放和比赛流程 |
| [tests](tests/) | Node 断言、浏览器验收程序与两条额外操作序列 |
| [docs](docs/) | 开发题、评分表、验收对照、迭代记录 |
| [evidence](evidence/) | 实测命令和输出、六张原游戏截图 |

项目由 NorthCapeLab 为本题新作。权利和训练、评测、改写许可范围见 [RIGHTS.md](RIGHTS.md)。
