# PocketSVE

PocketSVE 是 Android 离线对战辅助工具，可以管理双方生命、PP 和回合，手动选择主战者或通过 NFC 读卡。支持 Android 6.0 及以上版本，无需登录。

## 0.7.1 回合闪光

使用洋荷或其他主战者点击「回合开始」，当前 PP、PP 上限和所有亮起的绿球都会同步闪光半秒。未满 10 PP 时，最上方的亮球还会出现一圈扩散光。手动调整 PP 或恢复存档不会触发闪光。

耶伦毕拉登场播放卡牌打出原声，回合开始使用 A 版、结束使用 B 版 AI 日语配音。也可在「菜单 → 对战设置 → 耶伦毕拉回合语音」切回原声。两种模式都有中文字幕。

主战者收藏共 85 项。新增巫师**言灵使·洋荷**，暂无角色语音。在「菜单 → 主战者收藏」搜索「洋荷」、`Ginger`、`BP18-SL12`、`BP18-T04`、`BP04-038` 或 `BP04-039` 即可找到。自制卡只写入一条标准 NDEF Text 记录，内容为 `pocketsve:leader/bp18-sl12`。

洋荷的立绘根据用户提供的卡图用 AI 重绘，左右各有 6 枚言灵。

上个发布版本为 0.7.0，提供[标准版安装包](https://github.com/WhiteLeafWhite/pocketSVE/releases/download/v0.7.0/pocketSVE-v0.7.0-debug.apk)和[离线 NFC 对照表](https://github.com/WhiteLeafWhite/pocketSVE/releases/download/v0.7.0/pocketSVE-v0.7.0-nfc-table.html)。该版本尚未加入回合闪光。

## 构建与测试

准备好 JDK 17+、Android SDK 35 和 Node.js 后，在项目根目录运行以下命令。浏览器测试还需要 Edge 和 `playwright-core`。

```powershell
.\scripts\Build-Android.ps1 -OutputPath .\dist\pocketSVE-v0.7.1-debug.apk
.\scripts\Build-Android.ps1 -SideBySide -OutputPath .\dist\pocketSVE-v0.7.1-parallel-debug.apk
node scripts/Export-NfcTable.mjs
node --test tests\core.test.cjs
node scripts/Test-Ginger.mjs
node scripts/Test-Ui.mjs
node scripts/Test-CustomLeader.mjs
```

标准版只能覆盖同签名的旧版。共存版使用独立包名和数据目录。离线写卡对照表为 `dist/pocketSVE-v0.7.1-nfc-table.html`。实体 NFC 读卡尚未验证。

[写卡步骤](docs/NFC_WRITING.md) · [版本历史与功能说明](docs/REPLICA.md) · [构建环境和测试](docs/BUILD_ANDROID.md) · [应用源码](app/src/main)

## Android 逆向环境

按 [REA 中文说明](https://github.com/morluto/rea/blob/main/docs/readme/README_zh.md)配置，工具安装在本项目的 `.tools` 目录。

### 可选工具版本

| 工具 | 版本 | 用途 |
| --- | --- | --- |
| REA | 6.7.0 | CLI 与 Codex MCP 分析接口 |
| Node.js / npm | 24.22.0 / 11.19.1 | REA 运行环境 |
| Temurin JDK | 21.0.12.1+1 | Java 编译器与 JADX 运行环境 |
| JADX headless MCP | 0.7.1 | APK 清单、类、方法和引用分析 |
| Apktool | 3.0.3 | Android 资源解码与重建 |
| Android Platform Tools | 37.0.1 | ADB 设备连接、日志和 APK 提取 |

下载地址、版本和官方校验值保存在 `scripts/tools.lock.json`。Node.js、JDK、JADX 和 Apktool 已核对 SHA-256；Platform Tools 已核对 Google SDK 仓库公布的 SHA-1。npm 安装时禁用了依赖生命周期脚本。

### 使用

将目标 APK 放到项目下的 `apks/` 目录。在项目根目录打开 PowerShell。

```powershell
# 激活当前 PowerShell 会话的工具路径和环境变量
. .\scripts\Enter-ReverseEnv.ps1

# 查看包信息、检索类、反编译方法
rea inspect-android-package '.\apks\target.apk'
rea search-android-classes '.\apks\target.apk' MainActivity
rea inspect-android-class '.\apks\target.apk' com.example.MainActivity
rea inspect-android-method '.\apks\target.apk' com.example.MainActivity onCreate

# 读取资源，或将资源与 smali 解包到新目录
rea decode-android-resources '.\apks\target.apk'
apktool d '.\apks\target.apk' -o '.\analysis\target-decoded'

# 设备需开启 USB 调试，并在设备上接受连接授权
adb devices -l
```

无需激活环境也可以使用项目入口：

```powershell
.\rea.ps1 inspect-android-package '.\apks\target.apk' --json
```

真实包名和类名应以目标 APK 的检查结果为准。以上工具提供代码与资源的静态分析；设备运行调试需要连接真机或已有模拟器。若后续需要反编译原生 `.so` 库，再为该目标配置 Ghidra 等原生分析引擎。

### 工具验证记录

2026-10-19 使用 REA 官方测试样例 Appium ApiDemos 6.0.18 完成以下检查：

- APK SHA-256 与 REA 固定值一致。
- 成功读取包名 `io.appium.android.apis`、权限、清单和 2,876 个类。
- 成功反编译 `ApiDemos.onCreate` 方法。
- 成功通过 Apktool 解码资源。
- ADB 与 Apktool 客户端探测通过。
- 独立 MCP stdio 握手、207 个工具的发现及 ADB / Apktool 工具调用通过。
- `rea doctor --client codex --provider jadx --skill --json` 返回 `healthy: true`。

本次验证未连接设备，未执行测试 APK。摘要在 `analysis/environment-check.json`，完整验证记录位于 `.tools/metadata/verify-*.json`。

### 维护

```powershell
# 按已固定版本重新安装工具；需要联网
.\scripts\Install-ReverseTools.ps1

# 检查所选 Android 环境和 Codex 注册；正常用户权限运行
.\rea.ps1 doctor --client codex --provider jadx --skill --json

# 检查 MCP 实际启动与工具调用
. .\scripts\Enter-ReverseEnv.ps1
node .\scripts\Verify-ReaMcp.mjs
```

升级时应先核对官方版本与校验值，再更新锁定文件和 Codex 注册。

参考：[REA Android 配置](https://github.com/morluto/rea/blob/main/docs/android-analysis.md)、[资源分析](https://github.com/morluto/rea/blob/main/docs/apktool-resource-analysis.md)、[ADB 用法](https://github.com/morluto/rea/blob/main/docs/adb-device-analysis.md)、[Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)。
