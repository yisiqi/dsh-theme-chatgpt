# 设计说明

本文描述 `dsh-theme-chatgpt` 的视觉与交互设计规则——布局怎么排、尺寸怎么定、哪些样式是有意为之。实现细节见 [technical.md](./technical.md)，需求来源见 [requirements.md](./requirements.md)。

所有数值均以 CSS 像素（逻辑像素，1× 缩放）计，取自 `client.js` 的 `CSS` 常量与相关逻辑。

## 1. 整体结构

```
┌──────────────────────────────────────────────────────────────┐
│ 40px 拖拽条（仅 macOS，透明）                                  │
├──────┬──────────────────────┬────────────────────────────────┤
│ 56px │ 工作区/会话列表面板    │          主内容区               │
│ 一级 │ 默认列表 280px        │  ┌──────────────────────────┐  │
│ 导航 │ (可拖 264–420 整列)   │  │ 42px 透明带（页签在上面）   │  │
│      │                      │  ├──────────────────────────┤  │
│ 鲸鱼 │  新会话按钮 38px       │  │ 白色正文纸面（--bg-base）   │  │
│ Home │  工作区 / 会话        │  │                          │  │
│ 插件 │                      │  └──────────────────────────┘  │
│ ...  │                      │                                │
├──────┤                      │                                │
│ 底部  │                      │                                │
└──────┴──────────────────────┴────────────────────────────────┘
```

- 左侧整列宽度 = 56（导航）+ 列表宽。默认列表 280 → 整列 **336**。
- 一级导航永远存在；会话列表只在 Home 且未折叠时显示。
- 非 Home 页面：列表列收起，一级导航变为 `position: fixed` 的固定栏，主内容区 `margin-left: 56px`，顶部保留 42px 的透明带，白色纸面从 42px 开始并带左侧 12px 圆角。

### 宽度与阈值

| 值 | 含义 | 位置 |
| --- | --- | --- |
| `56px` | 一级导航宽度（`RAIL_WIDTH`） | `.dshds-rail { flex: 0 0 56px }` |
| `280px` | 会话列表默认宽度（`DEFAULT_LIST_WIDTH`） | 见 `client.js` 宽度偏好 effect |
| `336px` | 默认整列宽（`DEFAULT_COLUMN_WIDTH`） | 插件初始化时 `actions.setSidebar(336)` |
| `264–420px` | 整列可拖范围（`SIDEBAR_MIN` / `SIDEBAR_MAX`） | 超出值会被 clamp |
| `1024px` | 窄屏断点（`NARROW_BREAKPOINT`） | 低于此宽度不参与宽度换算 |
| `768px` | 宿主把侧栏变抽屉的断点 | `useMediaQuery('(min-width: 768px)')` |

## 2. 一级导航（Primary Rail）

宽度 56px，垂直排列，水平居中，`padding: 0 8px 8px`，透明背景，无右边框。

### 2.1 品牌标识

- 24px 的 `FishMark`（原版黑色鲸鱼路径，`currentColor`，随主题色）。
- 容器 `.dshds-brand`：32×32，`margin: 12px 0 10px`。
- 因为上面有 40px 拖拽条，品牌框的起点正好是 52px，与 Home 内联布局一致。

### 2.2 导航按钮

- 38×38，圆角 10px，无边框，图标 18–19px。
- 默认 `color: --dsw-alias-label-secondary`；hover 用 `--dsw-alias-interactive-bg-hover`（或 primary 8% 混合），文字用 primary。
- 选中态（`aria-current="page"`）：
  - 背景 `color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent)`
  - 左侧 3px 竖条：`left: -8px; top: 10px; bottom: 10px; border-radius: 0 3px 3px 0`，品牌色。
- 按钮间距 4px；禁用的滚动条隐藏（`scrollbar-width: none`），内容超长时滚动。
- focus-visible 用宿主焦点环令牌（2px + offset 2px）。

### 2.3 导航顺序

1. Home
2. 宿主原厂面板：`plugins`、`schedules`、`forge-review`（`OFFICIAL_PANEL_IDS`）
3. 分隔线：22×1px，`margin: 5px 0`，`--dsw-alias-border-l1`
4. 其他 `sidebar.panellist` 注册项（当前为插件市场）

原「更多」菜单中的「浏览更多插件」「创建你的插件」不再出现在一级导航。

### 2.4 底部区域

自上而下：

1. `sidebar.footer.action` 槽位（`.dshds-footSlot`）
2. 折叠 / 展开按钮（**仅 Home 显示**）
3. `sidebar.settings`（设置 / 用户头像，**永远在最下面**）

间距 4px，整体居中。非 Home 的固定导航仍渲染 footer 动作与设置，只是不显示折叠按钮。

### 2.5 悬浮提示

- 自绘 tooltip：`role="tooltip"`，`createPortal` 到 `document.body`。
- 位置：`top = clamp(rect 垂直中心, 22, innerHeight − 22)`，`left = rect.right + 10`，垂直居中。
- 样式：`padding: 3px 7px`、圆角 8px、字号 13 / 行高 20、`white-space: nowrap`、最大宽 `100vw − 24px`、z-index 1100。
- 交互：`pointerover` / `pointerout`（含 relatedTarget 判断）、`focusin` / `focusout`、点击或滚动时隐藏；`prefers-reduced-motion` 时关闭入场动画。
- 提示文字取自 locale（`Home`、各面板 `label`、`收起侧栏`/`展开侧栏`）。

### 2.6 macOS 拖拽

- 整个 `.dshds-rail` 带 `data-window-drag`（宿主全局规则把该属性转为 `-webkit-app-region: drag`，并自动排除可交互后代为 `no-drag`），所以图标可点、空隙可拖。
- 顶部另有 40px 的 `.dshds-dragStrip`（`-webkit-app-region: drag`），作为 Home 侧栏顶部的拖拽区。

## 3. 会话列表面板

- `.dshds-panel`：左侧上下圆角 `var(--dsw-radius-md, 12px)`（左上、左下），右侧直角。
- 背景：浅色主题 **`rgb(255 255 255 / 32%)`**（白色 32%）；暗色主题（`body[data-ds-dark-theme]`）为 **`rgb(0 0 0 / 32%)`**（纯黑 32%）——透明度保持 32% 不变。
- 内边距 `0 6px 6px`，`margin-top: 2px`（macOS）。
- 与右侧主内容之间**没有**边框、阴影或圆角；与一级导航之间也没有边线。
- 顶部是新建会话按钮行 `.dshds-panelHeader`（`padding-top: 10px`，底部间距 6px）。
- 下方 `.dshds-workspaceViewport`（`margin-top: 2px`）渲染宿主 `sidebar.workspaces` 槽位——工作区、搜索、排序、归档、会话行及其对话框全部保持原生能力。

### 新建会话按钮

完全按宿主原版实现：

- 高 **38px**，`padding: 8px 12px`，圆角 `var(--dsw-radius-md, 10px)`，0.5px 边框（`--dsw-alias-border-l3`）。
- 内容 `display: flex; justify-content: center; gap: 6px`；图标 14px + 文字 14px / 500 / 行高 22。
- 容器查询 `container-type: inline-size`，内容行 `width: 100cqw`，保证不同宽度下都居中。
- 悬停或 `focus-visible` 时出现右侧快捷键提示（`.dshds-newSessionShortcut`，从 `shortcuts` catalog 的 `session.new` 读取），同时标题文字尾部做渐变遮罩防止重叠。
- macOS 非全屏、非抽屉时，背景用宿主毛玻璃填充令牌 `--dsw-specific-sidebar-glass-fill`，hover 用 `--dsw-specific-sidebar-glass-hover`；过渡 150ms。
- 按钮文字/aria 来自 locale：`新会话` / `新建会话`。

## 4. 透明材质（Glass）

核心自定义令牌 `--dshds-glass-tint`，只在 macOS 下定义：

| 主题 | 公式 | 等效不透明度 |
| --- | --- | --- |
| 浅色 | `color-mix(in srgb, color-mix(in srgb, var(--dsw-specific-sidebar-fill) 97%, rgb(122 155 240)) 8%, transparent)` | 8%（内层 97% 填充 + 3% 蓝的混合） |
| 深色 | `color-mix(in srgb, var(--dsw-specific-sidebar-fill) 14%, transparent)` | 14% |

对照：宿主自带的 `--dsw-specific-sidebar-tint` 约浅色 39%、深色 50%。插件通过降低不透明度，让桌面 vibrancy 更明显。

使用该令牌的位置：

- 左侧栏整列（`div:has(> [data-slot='sidebar'])`）
- Home 对话区的标题行背景（42px 以内，之后透明）
- 非 Home 全局页面的透明区域背景（42px 以内）
- 右侧面板的顶部 42px（`linear-gradient` 到 transparent）

回退规则：

- **全屏**（`html[data-fullscreen]`）：这些区域改用不透明的 `--dsw-specific-sidebar-fill`，因为全屏时既没有桌面 vibrancy，也没有窗口圆角。
- **`prefers-reduced-transparency: reduce`**：相关背景改为 `color-mix(in srgb, var(--dsw-specific-sidebar-fill) 90%, transparent)`，即 90% 填充。

## 5. 主内容区（对话页）

- 透明区固定 **42px**；白色正文纸面从 `top: 42px` 开始（`::before` 绝对定位的 `--dsw-alias-bg-base`）。
- 标题行 `header[data-window-drag]`：`min-height: 76px; padding-top: 5px`（原 10px），底边无边框。
- 页签行：`div:has(> [data-conversation-tabs]) { margin-top: 15px }`，`.kiGsTW_tabs { margin-top: 15px }`。
- 标题簇：`margin-left: -25px; padding-top: 10px`。
- 无「会话列表 ↔ 对话」之间的圆角或阴影，直接以背景色区分。
- 没有页签的会话页（无 `[data-conversation-tabs]`）：`padding-bottom: 16px`。
- **折叠态圆角**：`div[data-sidebar-collapsed]` 下，白纸的左上、左下补 12px 圆角；`.kiGsTW_composerSeat` 的白色渐变会覆盖左下角，所以补 `border-bottom-left-radius: 12px`。

## 6. 右侧面板

结构与对话页同构：

- 顶栏 42px 使用 `--dshds-glass-tint`（`linear-gradient` 到 42px）。
- 白色正文由 `[data-dockkit-pane]::before` 从 `top: 42px` 铺到底，`z-index: -1`。
- 左侧细分隔线只画在首列（`data-dockkit-column='0'`）：`0.5px solid var(--dsw-alias-border-l4)`；透明区没有竖向接缝。
- 面板体 `padding-top: 4px`。
- 全屏时透明区改为不透明侧栏底色。
- 空面板（`[data-dockkit-empty]`）同样处理：顶部透明带 + 白纸 + 细线。
- 右侧面板打开时，外侧容器 `[data-rightbar-col]:has([data-sidebar-right-open])` 设为透明。

## 7. 非 Home 全局页面

在 `html[data-dshds-fixed-rail]` 状态下（macOS 桌面宽度）：

- 导航固定显示；主区 `margin-left: 56px`。
- 全局页面容器 `[data-global-panel]`：顶部透明，从 42px 起是白纸（`margin-top: 42px; background: var(--dsw-alias-bg-base)`），左上左下 12px 圆角，`overflow: hidden`。
- 内部标题的 `--dsh-frame-top-clearance` 从宿主默认 48px 收紧到 **8px**，只作用于 `[data-plugin-panel]`、`[data-testid='task-manager-page']`、`[data-forge-review-page]` 三类页面，使标题与顶部内容累计上移 40px。
- 右侧面板有独立结构，不受此节影响。

## 8. 过渡与动效

- 主内容区左侧留白：`margin-left` 过渡 `var(--ds-transition-duration-slow, 0.3s)`、`var(--ds-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1))`，与宿主 `grid-template-columns` 的动画同参数，这样从非 Home 回 Home 时主区从 56px 平滑长到展开列宽，而不是先到 0 再滑入。
- 导航按钮 hover 过渡 120ms；新建按钮背景过渡 150ms；提示入场 120ms。
- `prefers-reduced-motion: reduce` 时关闭上述过渡、提示动画。

## 9. 窗口拖拽

| 区域 | 元素 | 生效条件 |
| --- | --- | --- |
| 一级导航空白区 | `.dshds-rail[data-window-drag]` | macOS 主窗口，永远可用 |
| Home 侧栏顶部 | `.dshds-dragStrip`（40px） | macOS |
| 非 Home 顶部透明带 | `.dshds-topDrag`（`fixed; top:0; left:0; right:0; height:42px; z-index:14`） | macOS + **右侧面板轨道收起**（`div[data-rightbar-collapsed]`） + 非全屏 |

原因：右侧面板打开时，它的页签栏本身就是拖拽行，固定覆盖层会挡住页签点击；全屏时没有红绿灯，顶部区域应可点击。

`data-window-drag` 是宿主全局规则识别的属性：自动把按钮、链接、`[role=button]`、可聚焦元素等后代排除为 `no-drag`。

## 10. 窄屏抽屉

- 宿主在 768px 以下把侧栏渲染为抽屉；插件复用该状态（`drawer`）。
- 抽屉展开时：`role="dialog"`、`aria-modal`、`aria-label`，`tabIndex: -1`，并给出 `data-shortcut-modal`。
- `useDrawerModal` 负责：
  - 打开时把焦点移到 `[data-modal-autofocus]`、首个可聚焦元素或容器；
  - Tab / Shift+Tab 在抽屉内循环，不逃逸；
  - Esc 仅在抽屉是「当前最前层」时关闭（不越过已打开的菜单/对话框）；
  - 关闭或卸载时把焦点还给之前的元素。
- 宿主只在抽屉或 macOS 折叠态挂载 `shell.leading`。该槽在窄屏下渲染两个小按钮（展开侧栏、新建会话）；桌面宽度下不渲染，只保留 `data-dshds-fixed-rail` 标记。

## 11. 图标

`icon.svg`：

- `svg width="128" height="128" viewBox="0 0 100 100"`，`role="img"` + 中文 `aria-label` + `<title>`。
- 背景：`<rect width="100" height="100" rx="21.875" fill="#ffffff">` —— 128px 下圆角约 28px，与 DSH 其他插件图标（如 dsh-desktop-notify 64px 下 `rx=14`）一致。
- 图案：用户提供的 Codex 云朵轮廓 + DeepSeek 鲸鱼路径，三色线性渐变 `#b1a7ff → #7a9dff → #3941ff`。
- 缩放：`<g transform="translate(15 15) scale(.7)">`：原始 0–100 的图形映射到 10.5–80.5（相对 100 格），128px 下实测字形边界 19–108，上下左右留白各 **19px**，中心正好 63.5（128 的中心）。
- 纯矢量：仅 `svg / defs / linearGradient / stop / g / rect / path / title`，没有 `<image>` 或 `data:image` 位图。宿主按扩展名 `.svg` 读成 `image/svg+xml` 的 data URL。

## 12. 文案（locale）

插件注册自己的 locale 命名空间 `dsh-theme-chatgpt`，内置 en / zh / ja 等语言（其他语言回退英文）。中文包括：`主导航`、`工作区与会话`、`Home`、`新会话`、`收起侧栏`、`展开侧栏`。插件市场等面板名称来自宿主 / 对应插件本身。
