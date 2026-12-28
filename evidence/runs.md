# 实际运行记录

运行完成于 2026-12-28 11:24:33 UTC。Windows x64 10.0.26300，Node.js 24.22.1，playwright-core 1.62.1，Chromium 156.0.8078.4 无头模式。工作目录为工程根目录。测试脚本通过环境变量使用已安装的浏览器与测试库。两个进程均正常退出，退出码为 0。下方为对应的标准输出。截图选自同次浏览器运行。

## 物理、计时与预设按键

```console
node tests/accept.cjs
APEX POST | Node v24.22.1 | win32 x64 | simulation 120 Hz
PASS R01 starter route parity and closed geometry | 6769.090 world units, 80 gates, 4 sectors
PASS R02 acceleration, steering and steering release | 1 s to 149.109 units/s
PASS R02 controlled stop at matched speed | brake 55.382 vs coast 440.544
PASS R03 gravel slows car, grip returns gradually | road 256.96, gravel 87.49, grip 0.431 -> 0.778 -> 0.997
PASS R04 reverse finish crossing and wrong-way warning | next 1, laps 0, warning 76 ticks
PASS R04 skip via hairpin under real controls | required gate 66, returned to 65 at tick 3125
PASS R04 crossing start after omitted gate does not end lap | missing 1, 20, 40, 61, 79
PASS R05 throttle alone cannot loop through auto-resets | 150 s held, 0 laps, released and relaunched
PASS R05 manual recovery charges time and preserves progress | 66 ticks = 0.550 s; gate 29
PASS R06 two laps from fixed keys / promo | 0:33.442 / 0:27.200 / 1:00.642 | off 0 ticks, recoveries 0
PASS R06 two laps from fixed keys / wide | 0:34.633 / 0:27.783 / 1:02.417 | off 0 ticks, recoveries 0
PASS R06 two laps from fixed keys / mixed | 0:35.467 / 0:35.025 / 1:10.492 | off 346 ticks, recoveries 1
PASS R07 recorded first-lap pose and non-contact ghost | 3265 matching poses; identical scores with ghost off
PASS R08 fixed-step accumulator across render rates | 30=7277 60=7277 90=7277 120=7277 144=7277
PASS R08 finish freezes and restart clears | frozen 1:00.642, restart 0:00.000
RESULT 15 passed, 0 failed
```

## 界面操作与真实时间复跑

```console
node tests/browser.cjs --realtime
APEX POST UI | Node v24.22.1 | Chromium 156.0.8078.4 | win32 x64
PASS R09 menu | offline launch, guide, EN / ZH, sound on and off
PASS R04/R05/R08 controls | reverse warning, pause 904 ticks, resume, recover, restart
PASS R03/R05 off road | gravel message, stuck gas blocked, release re-arms throttle
PASS R06/R07/R08 keyboard race | 7490 ticks, 2 laps, 1:02.417, 5 result rows, best survives reload
PASS R07/R09 demo | faster demo left player record untouched
PASS R06 mixed pace | S3 total -2.983 s but sector +0.183 s; S4 +2.542 s; previous best kept
PASS R09 touch | 390x844 multi-touch, release, 844x390 brake, reset, focus pause
PASS R01 starter | offline route and genuine key-down/key-up
PASS R06/R07 real clock | wall 61907 ms, simulation 7277 ticks, 1:00.642
PASS R09 offline | no HTTP requests and no page errors
RESULT 10 passed, 0 failed
```

最后一条实时示范从点击开始算，墙钟包含发车倒计时、浏览器派发和读取结果的开销。复跑墙钟时间会有少量差异。游戏比赛时间按 7277 个逻辑步计算。游戏未发起 HTTP 请求。没有使用真人账号或真实手机输入。

## 同次截图

- [起跑菜单](home.png)
- [第二圈遇到首圈车影](demo-ghost.png)
- [同一时刻累计领先但本段落后](split-loss.png)
- [结果页定位鱼钩回头弯](lost-turn.png)
- [触控模拟](portrait.png)
- [起始工程](starter.png)
