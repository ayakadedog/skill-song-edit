# 丝之歌存档编辑器

在浏览器里查看《空洞骑士：丝之歌》的存档进度，勾选想改的项目并下载新的 `.dat`。解码、编辑和导出都在本机浏览器里完成。

## 1. 找到游戏存档

**Windows（Steam / GOG）** 按 `Win + E` 打开文件资源管理器，把下面这行粘贴到地址栏并回车。

```text
%USERPROFILE%\AppData\LocalLow\Team Cherry\Hollow Knight Silksong\
```

进入对应账号的文件夹。Steam 通常是一个数字文件夹，GOG 等非 Steam 桌面版本通常是 `default`。如果有多个账号目录，可在游戏里用目标槽位正常存一次档，退出后按「修改日期」找刚更新的文件。

| 游戏里的槽位 | 要选的文件 |
| --- | --- |
| 第 1 个 | `user1.dat` |
| 第 2 个 | `user2.dat` |
| 第 3 个 | `user3.dat` |
| 第 4 个 | `user4.dat` |

如果只看到 `user1`，在资源管理器点「查看 → 显示 → 文件扩展名」。`shared.dat` 是全局设置和状态，`.bak1` 和带版本号的 `.dat` 是备份，`Restore_Points1` 等目录装的是游戏恢复点。日常编辑时选表里对应槽位的主档。

| 其他平台 | 存档目录 |
| --- | --- |
| macOS | `~/Library/Application Support/unity.Team-Cherry.Silksong/` |
| Linux / Steam Deck（原生版） | `~/.config/unity3d/Team Cherry/Hollow Knight Silksong/` |
| Steam Deck（强制使用 Proton） | 在游戏所在 Steam 库找 `steamapps/compatdata/1030300/pfx/drive_c/users/steamuser/AppData/LocalLow/Team Cherry/Hollow Knight Silksong/` |

Xbox App / PC Game Pass 使用 `wgs` 容器。本编辑器的换档步骤适用于独立的 `user1.dat` 到 `user4.dat`，暂未验证 Xbox 容器和主机存档的导入或写回。 [Team Cherry 官方存档路径](https://hollowknightsilksong.com/help) · [存档格式与文件说明](https://hollowknight.wiki/w/Save_Data_(Silksong))

## 2. 导入、编辑和导出

1. 完全退出游戏。把槽位主档复制到另一个目录备份。也可以导入后点击「下载原档备份」，浏览器会保存一份 `user1.original.dat` 之类的副本。
2. 打开 [网页版编辑器](https://silksong-save-workbench.navybuddy6.chatgpt.site/) 或双击 [丝之歌存档编辑器.html](丝之歌存档编辑器.html) 使用离线版。选择或拖入对应的 `user1.dat` 到 `user4.dat`。
3. 从左侧切换分类。点单个条目的操作按钮，或用分类顶部的一键按钮。点「预览并下载」检查待写入项目。想在游戏里手动交付和领取相关奖励时，保留「保留游戏内领取」的勾选。
4. 点击下载，浏览器会生成 `user1.edited.dat` 之类的文件。支持编辑 `1.0.30000` 和 `1.1.33339`。能识别的其他版本以只读方式打开，页面会显示版本和模式。

### 完成度明细

导入后展开顶部「完成度明细」，查看本体 100% 和悲恸之海额外 7% 的计分项与缺项。每项计 1%，面具和丝轴只计完整升级。选择改动后，预计值按实际导出内容计算，保留领取的奖励暂不计入。编辑器保留原存档的完成度字段，最终以游戏重新计算为准。

### 悲恸之海（1.1.33339）

- 「悲恸之海」列出计入完成度的五件工具、远航者纹章和进化阶段。补齐后由游戏重新计算百分比。在「纹章」可选择要装备的阶段。
- 「水生虫」按物种区分已交付、背包待交和未收集。点击「放入背包」或「一键补齐水生虫」，每种缺少的水生虫补一只。已交付或背包里已有的种类会跳过。回庄园交付后在游戏内领取奖励，关键数量为 12、22、36 和 60 种。水生虫和新增图鉴条目支持用英文名及中文别名搜索，部分别名与游戏翻译有差异。
- 「地图」「猎人图鉴」「忆境纪念盒」中搜索「悲恸之海」可查看扩展内容。分类顶部的批量操作作用于整个分类。钓鱼委托的纪念盒、钓鱼忆痕留在游戏内领取。「航海与任务」可查看潜艇、战斗、鱼饵和存档已有的任务阶段。

钟道站和圣堡管道站分别显示进度，都可以逐站开通或一键补齐。「电梯」显示支持的永久解锁及部分剧情电梯的状态。剧情、通行条件、当前楼层和第三幕的道路变化按游戏规则保留。

## 3. 把编辑版放回游戏

1. 确认游戏已退出、原档已备份，并记住原槽位的目录与文件名。
2. 将下载的文件副本重命名为原槽位的文件名。例如一号档把 `user1.edited.dat` 改为 `user1.dat`，四号档把 `user4.edited.dat` 改为 `user4.dat`。确认最后只有一个 `.dat` 扩展名。
3. 将改名后的副本放回原账号目录，替换同名槽位文件，再启动游戏读取该槽位。
4. 如果游戏进度有误，退出游戏，将备份副本改回同一个槽位名并放回原目录。如果使用 Steam 云同步且启动后出现冲突，核对时间和槽位，选择要保留的本地副本。

## 源码

- `dist/codec.mjs` 处理 PC 存档封装与加密。
- `dist/catalog.mjs` 和 `dist/journal-zh.mjs` 提供目录与中文图鉴名称。
- `dist/model.mjs` 分析收集进度并应用编辑。
- `dist/index.html`、`dist/style.css` 与 `dist/app.mjs` 提供网页界面。

用 `node build-offline.mjs` 从网页源文件生成可双击打开的单文件版本。目录和字段参考见 [SOURCES.txt](dist/SOURCES.txt)。
