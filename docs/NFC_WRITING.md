# PocketSVE 自制 NFC 主战者卡

适用于 0.7.0 标准版。应用只读卡，写卡需要单独的 NFC 工具。每张卡只写一条 UTF-8 编码的 **NDEF Text** 记录。

## 选择写入文本

| 主战者 | 职业 | 完整文本 |
| --- | --- | --- |
| 言灵使·洋荷 | 巫师 | `pocketsve:leader/bp18-sl12` |
| 华丽淑女·耶伦毕拉 | 主教 | `pocketsve:leader/bp21-u06` |
| 洛菈米亚 | 皇家护卫 | `pocketsve:leader/svgdb-2808` |
| 亚里莎 | 精灵 | `pocketsve:leader/100001` |

洋荷的主战者编号为 `bp18-sl12`。收藏页也能用 `Ginger`、`BP18-T04`、`BP04-038` 和 `BP04-039` 搜索洋荷，这些别名仅用于搜索。写卡时请复制表中的完整文本，保留小写字母。

所有 85 项可在离线对照表 `dist/pocketSVE-v0.7.0-nfc-table.html` 中搜索、筛选并复制。使用源码时，在项目根目录运行 `node scripts/Export-NfcTable.mjs` 生成该文件。

## 写卡

准备一台带 NFC 的安卓手机和一张**空白、可写、未锁定的 NTAG213、NTAG215 或 NTAG216 标签**。NTAG213 即可。标签只保存主战者编号，图片和已有语音由应用提供。

1. 开启手机 NFC，安装并打开 **NFC Tools**。
2. 进入「写入 / Write」→「添加记录 / Add a record」→「文本 / Text」，编码保持 UTF-8。
3. 粘贴上表中选定的完整文本，不加引号或空格。以洋荷为例，只需写入下面一行。

   ```text
   pocketsve:leader/bp18-sl12
   ```

4. 确认记录，返回写入页点击「写入 / Write」，把空白卡贴在手机 NFC 感应区，保持贴合直到提示成功。
5. 切到 NFC Tools「读取 / Read」，再贴一次卡，确认文本内容与上面完全一致。保留可写状态即可，不需要设置密码、改变 UID 或点击永久锁定。

## 在 PocketSVE 中使用

1. 安装 `dist/pocketSVE-v0.7.0-debug.apk`，在准备页点击「读取卡牌」。
2. 保持应用在前台，将卡贴近手机。以上面的文本为例，读取后应出现洋荷的缩略图。
3. 点击「开始」进入对战，应显示巫师生命框和洋荷立绘。洋荷暂无角色语音。

也可在「菜单 → 主战者收藏」中手动选择角色。换手机时只需安装包含该角色的版本，无需绑定 UID。自制卡使用 PocketSVE 的文本格式，原官方应用不支持。当前仅有软件测试，实体 NFC 读卡仍待验证。

## 资料

- [NFC Tools 官方说明：支持写入文本及读取 NDEF 记录](https://www.wakdev.com/en/apps/nfc-tools-android.html)
- [NXP NTAG213/215/216 规格与用户容量](https://www.nxp.com/products/rfid-nfc/nfc-hf/ntag-for-tags-and-labels/ntag-213-215-216-nfc-forum-type-2-tag-compliant-ic-with-144-504-888-bytes-user-memory:NTAG213_215_216)
- [洛菈米亚素材来源 · SVGDB 2808](https://svgdb.me/leaders/2808)
