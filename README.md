# 字体管理

适配 TauriTavern 2.5.1。基于获授权的 Pie-FontManager 1.8.6 二改，沿用原字体库、分区、预设和主题绑定。二改版继续读取同一 TT 数据环境里的 Pie 设置和本地字体库。Ny 的全局与正文分层、附件 2.3 的分类样式和多语种字体思路用于对照设计。[Pie 原版](https://github.com/huixiangdanta/Pie-FontManager/tree/8dc643f12f779b7ea5dc49ff5e31e9cfe92e3e7a) · [Ny Font Manager](https://github.com/Naya1-1/Ny-font-manager)

## 安装

在 TT 2.5.1 打开「扩展 → 安装扩展」，粘贴以下 Git 地址并安装。已经安装的用户可在「管理扩展」中更新。

```text
https://github.com/kaelisvespera/TT-FontManager.git
```

切换前先停用旧字体管理器。也可以下载源码 ZIP，将解压的文件夹改名为 `TT-FontManager` 后放入 TT 数据目录的 `default-user/extensions/`，确保 `manifest.json` 位于扩展文件夹根目录。[TT 2.5.1 扩展文档](https://github.com/Darkatse/TauriTavern/blob/v2.5.1/docs/CurrentState/ThirdPartyExtensions.md#3-数据目录与优先级)

## 排版

- 「全界面」是默认设置。可以直接选字体和字号，字重、间距、状态栏和语言字体在「更多排版」里。
- 边生成回复边翻聊天时，可在「全界面 → 更多排版」开启「沿用主题首字和首行」，以减少样式计算。普通正文继续使用所选字体。主题若给首字、首行单独指定字体、字号或字重，这些设置会生效。此选项默认关闭。
- 「局部覆盖」可单独编辑聊天区域、消息正文、我的消息和角色消息。留空的项目跟随上级，「清除覆盖」只还原当前范围。
- 需要让同源前端卡跟随时，在对应范围的「更多排版」中开启「状态栏跟随此范围」。

## 覆盖范围

| 界面 | 行为 |
| --- | --- |
| 聊天、设置、顶栏、菜单、弹窗及输入框 | 应用全局字体，可为聊天页、正文、User 和 Char 分别指定字体。全局字号仍保留顶栏布局。 |
| 状态栏与前端卡 | 同源 iframe 随对应分区生效，支持嵌套、重新加载和动态插入。「状态栏跟随此范围」可按分区设置。 |
| TT 编辑器和扩展组件 | 开放的 Shadow DOM 支持动态创建。字体声明在所属文档安装，组件内部使用同一套分区配置。 |
| 图标、代码与强调样式 | 保留常见图标字体及原有语义字重。代码块采用原有等宽字体，可在「文字样式 → 代码」中单独指定字体。 |
| TT 内置 HTML 预览 | TT 2.5.1 对预览使用独立的 sandbox。需要卡片作者在 HTML 内指定字体，或 TT 渲染器提供字体接口，才能把这部分也纳入统一设置。 |

内嵌第三方跨源网页、封闭 Shadow DOM 的私有样式、图片或 Canvas 绘制的文字，以及系统原生菜单属于各自的渲染范围。通过「关闭字体管理」可恢复本扩展改动的页面字体和行内声明。[TT 2.5.1 内置预览源码](https://github.com/Darkatse/TauriTavern/blob/v2.5.1/src/scripts/html-code-preview.js#L421-L438)
