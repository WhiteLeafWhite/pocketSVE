# 构建 PocketSVE Android APK

## 0.7.1 标准版与共存版

版本号 `0.7.1`，`versionCode` 为 `10`，标准版包名为 `io.pocketsve.app`。应用采用竖屏，最低 Android 6.0（API 23），目标 API 35。没有 NFC 的设备也可以手动选择主战者。

已发布的 0.7.0 标准版沿用 0.5.1 的调试签名。自行构建时，只有使用原签名密钥才能覆盖对应的旧版。使用 `-SideBySide` 可构建独立包名 `io.pocketsve.app.parallel` 的共存版，与标准版同时安装。

## 构建和导出

在 Windows 的项目根目录运行 PowerShell。首次构建需要 JDK 17+ 和 Android SDK 35。若已安装 JDK，可把目录通过 `-JavaHome` 传入，也可将 JDK 放在 `.tools/java/` 下的独立子目录中。首次安装 Android 工具需要联网。

```powershell
.\scripts\Install-AndroidBuildTools.ps1
.\scripts\Build-Android.ps1 -OutputPath .\dist\pocketSVE-v0.7.1-debug.apk
.\scripts\Build-Android.ps1 -SideBySide -OutputPath .\dist\pocketSVE-v0.7.1-parallel-debug.apk
node scripts/Export-NfcTable.mjs
```

安装包输出到 `dist/pocketSVE-v0.7.1-debug.apk`。省略 `-OutputPath` 时默认为 `dist/pocketSVE-debug.apk`。最后一条命令使用 Node.js 校验全部 85 项 NDEF 映射并导出 `dist/pocketSVE-v0.7.1-nfc-table.html`。

脚本默认使用 `.tools/android` 中的 SDK，也可通过 `-AndroidSdk` 指定包含 API 35 和构建工具的目录。它会打包资源、编译 Java 和 DEX、对齐 ZIP、签名并验证 APK，中间文件保留在 `build/android-*`。工具就绪后可离线构建。项目还提供 Android Studio 可导入的 Gradle 配置，本版使用 SDK 脚本构建。

首次构建会生成 `.tools/debug.keystore`。请在本地保留该文件，不要提交到仓库。这个密钥只用于调试安装。

## 回归测试

浏览器测试使用 Node.js、Microsoft Edge 和 `playwright-core`。若尚未安装测试依赖，可运行 `npm install --prefix .tools/rea --no-save playwright-core`。Java 测试使用项目下的 JDK 和 Android SDK。

| 命令 | 检查范围 |
| --- | --- |
| `node --test tests/core.test.cjs` | 生命、PP、回合、状态恢复和标签映射 |
| `node scripts/Test-Ginger.mjs` | 洋荷的搜索别名、模拟 NDEF 读卡、刷新后保留选择、连续回合 PP 闪光、计数与重置，并保存三种屏幕尺寸的截图 |
| `node scripts/Test-Elluvia.mjs` | 耶伦毕拉的 UR 立绘、取景、三段语音和表情切换 |
| `node scripts/Test-CustomLeader.mjs` | 洛菈米亚的背景定位、语音和 NDEF 映射，耶伦毕拉的语音与字幕切换 |
| `node scripts/Test-Ui.mjs` | 准备页、对战交互、PP 闪光时长和触发条件、模拟 NFC 事件 |
| `node scripts/Test-Media.mjs` | 本地音频播放、骰子动画和暂停清理 |
| `.\scripts\Test-NdefRouting.ps1` | Java 自制卡分流 |
| `.\scripts\Test-NfcProtocol.ps1` | 原卡协议的合成样例 |

## NFC 桥与验证范围

原生层只向本地打包网页提供 `PocketNfc.startScan()`、`stopScan()`、`getStatus()`、`openSettings()`，并发出 `pocket:nfc`、`pocket:nfc-status`、`pocket:nfc-error` 事件。应用没有网络权限或震动权限，网页不能导航至外部页面。

原卡读取依据原版静态恢复的 NFC-A 协议实现：读取 UID、派生密码鉴权、只读卡页、三层 AES 校验。卡牌密码目录位于 `app/src/main/assets/data/nfc-cards.json`。只有 `tag.originalCard.verified === true` 的结果可作为已验证原卡。另保留只读 NDEF 记录，供前端识别自定义标签。原生层没有写卡命令。

`Test-NfcProtocol.ps1` 编译实际生产 Java 解码方法，使用 Python 独立实现生成的合成测试向量，验证读取页拼接、PWD_AUTH 密码派生、三层 AES、卡牌编号和错误 UID 拒绝。测试中仅将 Android Base64 API 替换为 JDK 等价实现，测试目录不会被打入 APK。

0.3.0 已在 Android 15（API 35、x86_64）模拟器安装运行，实际 WebView 页面和语音播放正常；0.2.0 已验证无 NFC 设备提示。当前没有连接 NFC 安卓真机；模拟器及离线测试不代表实体卡与手机 NFC 天线验证，连接设备后仍需检查实体卡扫描和真机显示。
