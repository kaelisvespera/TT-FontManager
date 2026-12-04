# Pie 字体管理 · TT 全界面版

适配 TauriTavern 2.5.1。基于获授权的 Pie-FontManager 1.8.6 二改，沿用原字体库、分区、预设和主题绑定。二改版继续读取同一 TT 数据环境里的 Pie 设置和本地字体库。Ny 的全局与正文分层、附件 2.3 的分类样式和多语种字体思路用于对照设计。[Pie 原版](https://github.com/huixiangdanta/Pie-FontManager/tree/8dc643f12f779b7ea5dc49ff5e31e9cfe92e3e7a) · [Ny Font Manager](https://github.com/Naya1-1/Ny-font-manager)

## 安装

在 TT 2.5.1 打开「扩展 → 安装扩展」，粘贴以下 Git 地址并安装。

```text
https://github.com/kaelisvespera/TT-FontManager.git
```

安装后在「排版 → 全局」选择字体。切换前先停用旧字体管理器。也可以下载源码 ZIP，按以下步骤手动安装。


1. 在 TT 的「管理扩展」里停用原 Pie 和 Ny。若启用了附件里的 2.3 脚本，也在酒馆助手里停用该脚本，避免多套规则同时生效。
2. 解压 ZIP，把整个 `TT-FontManager` 文件夹放进 TT 数据目录的 `default-user/extensions/`。装完后路径应为 `<TT 数据目录>/default-user/extensions/TT-FontManager/manifest.json`。如使用全局扩展目录，则放进 `<TT 数据目录>/extensions/third-party/`。
3. 重新打开 TT，在「扩展」的设置列表或聊天框旁的魔法棒菜单里进入「Pie•字体管理（TT 全界面版）」。在「排版 → 全局」选择字体。旧 Pie 用户如希望前端卡同步，检查同页「状态栏字体同步」是否开启。

TT 2.5.1 的「安装扩展」输入框接收 HTTP(S) Git 仓库地址。此 ZIP 对应上面的本地目录安装方式。[TT 2.5.1 扩展文档](https://github.com/Darkatse/TauriTavern/blob/v2.5.1/docs/CurrentState/ThirdPartyExtensions.md#3-数据目录与优先级)

## 覆盖范围

| 界面 | 行为 |
| --- | --- |
| 聊天、设置、顶栏、菜单、弹窗及输入框 | 应用全局字体，可为聊天页、正文、User 和 Char 分别指定字体。全局字号仍保留顶栏布局。 |
| 状态栏与前端卡 | 同源 iframe 随对应分区生效，支持嵌套、重新加载和动态插入。「状态栏字体同步」可按分区设置。 |
| TT 编辑器和扩展组件 | 开放的 Shadow DOM 支持动态创建。字体声明在所属文档安装，组件内部使用同一套分区配置。 |
| 图标、代码与强调样式 | 保留常见图标字体及原有语义字重。代码块采用原有等宽字体，可在「颜色 → 文字样式 → 代码」中单独指定字体。 |
| TT 内置 HTML 预览 | TT 2.5.1 对预览使用独立的 sandbox。需要卡片作者在 HTML 内指定字体，或 TT 渲染器提供字体接口，才能把这部分也纳入统一设置。 |

内嵌第三方跨源网页、封闭 Shadow DOM 的私有样式、图片或 Canvas 绘制的文字，以及系统原生菜单属于各自的渲染范围。通过「关闭字体管理」可恢复本扩展改动的页面字体和行内声明。[TT 2.5.1 内置预览源码](https://github.com/Darkatse/TauriTavern/blob/v2.5.1/src/scripts/html-code-preview.js#L421-L438)
