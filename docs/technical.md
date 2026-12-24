# 关键技术

写给维护者：`dsh-theme-chatgpt` 怎么在**不修改宿主代码**的前提下接管左侧栏，以及为此用到的 DSH 扩展点、CSS 策略和偏好存储。阅读前先了解 [设计说明](./design.md) 的布局术语。

## 1. 包结构与加载入口

```
dsh-theme-chatgpt/
├── package.json        # 清单：dsh.client、exports、engines.dsh
├── index.js            # Host 半（空壳，让 Loader 枚举包并广告 dsh.client）
├── client.js           # Browser 半：全部 UI、样式、交互
├── cordis.patch.yml    # bundle 补丁：禁用宿主 ui-sidebar，插入本插件
├── icon.svg            # 插件图标（纯矢量）
├── locale/             # en.json / zh.json 元数据（列表标题与描述）
├── docs/               # 本文档
└── README.md           # 用户视角说明
```

- `package.json` 声明 `"type": "module"`、`private: true`，`exports` 暴露 `.`（index.js）、`./client`、`./icon`、`./locale/*.json` 与 `./package.json`。
- `dsh.client.platform = "web"`、`immediately = false`，并 `inject` 五个客户端服务：`dsh-client-locale`、`dsh-client-ui-layout`、`dsh-client-ui-renderer`、`dsh-client-ui-theme`、`dsh-client-ui-workspace`。
- `dsh.bundle.patch` 指向 `cordis.patch.yml`：

  ```yaml
  - id: ui-sidebar
    disabled: true
  - insert:
      - id: theme-chatgpt
        name: dsh-theme-chatgpt
        config: {}
  ```

  含义：**启用本 bundle 期间禁用宿主的 `ui-sidebar` 模块，并插入本插件**。宿主侧栏本来拥有唯一的 `sidebar` 槽位并声明其子槽位，一个注册无法再为同一子槽位做第二次声明，所以只能整体替换；停用 bundle 时这层补丁撤销，宿主的侧栏自动恢复。
- `client.js` 用 `window.__ModuleLoader__.load({ id: 'dsh-theme-chatgpt', factory(require) { ... } })` 注册浏览器端模块；所以浏览器半不写 ESM export，而是返回一个 cordis 插件对象：

  ```js
  return {
    inject: ['slots', 'locale', 'layout', 'uiWorkspace', 'shortcuts'],
    apply(ctx) { ... }
  }
  ```

- Host 半 `index.js` 只有 `export const name = 'dsh-theme-chatgpt'` 和空的 `apply()`——只为让 loader 枚举、显示包名。

## 2. 槽位接管

`apply(ctx)` 里的注册分三块，都在 `ctx.effect` / `ctx.slots.inject` 的生命周期里，插件卸载时自动清理：

| 槽位 | 注册方式 | 组件 | 作用 |
| --- | --- | --- | --- |
| `sidebar` | `ctx.slots.register(..., DualSidebar)`，声明 4 个子槽位 | `DualSidebar` | 替换整个左侧栏：一级导航 + 面板 |
| `shell.leading` | `ctx.slots.register(..., HeaderLeadingControls)` | `HeaderLeadingControls` | 宿主只在抽屉或 macOS 折叠态挂载此槽；桌面宽度下只负责 `data-dshds-fixed-rail` 属性，窄屏下渲染展开/新建按钮 |
| `sidebar.panel.icon` | `registerFactory`（factory 子槽位） | `PanelIconFactory` | 转发 `sidebar.panellist` 的面板图标渲染 |
| `sidebar.panel.trailing` | `registerFactory` | `PanelTrailingFactory` | 转发面板尾部徽标 / 提示 |

`sidebar` 槽位声明的子槽位：

```js
children: {
  'sidebar.workspaces':     { kind: 'single', scope: 'root', inject: SECTION_INJECT },
  'sidebar.settings':       { kind: 'single', scope: 'root' },
  'sidebar.footer.action':  { kind: 'list', scope: 'root' },
  'sidebar.session.action': { kind: 'hoc', scope: 'root' },
}
```

这样 `sidebar.workspaces`（工作区、会话列表、搜索、归档）、`sidebar.settings`（头像）、`sidebar.footer.action` 等**宿主与第三方插件已有的插槽内容**仍然能渲染进来，原能力不丢失。

### 2.1 面板列表的动态读取

- 订阅 `ctx.slots.subscribe('sidebar.panellist', syncPanels)` + `ctx.locale.subscribe(syncPanels)`。
- `syncPanels()` 用 `ctx.slots.entriesOfSlot('sidebar.panellist')`（回退 `ctx.slots.entries(...)`）读取条目，取 `entry.options.id`、`label`（可函数）、`order`，排序后写入一个 `createObservable` 的 `navState`；传给 `useNav` 这个 hook 订阅。
- 原厂三个 id 固定在 `OFFICIAL_PANEL_IDS = new Set(['plugins','schedules','forge-review'])`，先渲染；其余按 `order` 排在分隔线之后。
- `sidebar.panel.icon` / `.trailing` 两个 factory 用 `renderFactorySlot` 把宿主/插件的图标与徽标原样渲染。

### 2.2 Home / 非 Home 切换

- `usePanelInfo(info => info.activePanelId)` 取当前面板 id（`null` = Home）。
- `useLayoutEffect`：桌面宽度下 `activePanelId !== null && !collapsed` → 调 `ctx.layout.toggleSidebar()` 收起侧栏（隐藏列表）。
- 「返回 Home 或从面板回到会话」的场景由宿主打开会话时的 `selectPanel(null)` 触发，`restoreWhenHome` 再恢复宽度（见 §3）。
- 导航按钮的 `selectPanel(id)`、返回 Home 的 `selectPanel(null)`、`toggleSidebar()`、`startSession()` 都来自 `ctx.layout` / `ctx.uiWorkspace`，插件不重写这些数据流。

### 2.3 macOS 上折叠后的固定导航

宿主在 macOS 的隐藏式标题栏窗口里，侧栏折叠时把整列宽度设为 0，并在此时挂载 `shell.leading`（抽屉状态同样挂载）。本插件的做法：

- **桌面宽度且 `collapsed` 时**，`DualSidebar` 在 `sidebar` 槽位里直接返回 `PrimaryRail placement="fixed"` → `.dshds-fixedRail { position: fixed; top: 40px; bottom: 0; left: 0; z-index: 18; height: auto; background: transparent }`。
- 这样之所以必要：固定导航要能拿到 `sidebar.footer.action` 与 `sidebar.settings` 两个子槽位，而 `shell.leading` 里拿到的是另一个槽位视图，读不到它们（早期版本放那里时，非 Home 页面丢失了底部设置/头像与 footer 动作）。现在 `shell.leading` 在桌面只做一件事：挂 `data-dshds-fixed-rail` 属性。
- `data-dshds-fixed-rail` 属性由 `HeaderLeadingControls` 用 `useLayoutEffect` 增删（只当 `useMediaQuery('(min-width: 768px)')` 为真时）。由于该组件只在宿主隐藏整列时挂载，这个属性就代表「当前显示的是固定导航」；CSS 用它给主区留出 56px。展开态没有该属性，左栏宽度由宿主 grid 提供。
- 非 Home 页面顶部另有 `.dshds-topDrag` 覆盖层（只在右侧面板轨道收起、非全屏时显示），补回窗口拖拽。

### 2.4 窄屏抽屉

- 宿主在 768px 以下把 `sidebar` 变成抽屉并传入 `drawer`。
- 插件用 `useDrawerModal(rootRef, drawer, collapsed, toggleSidebar)` 补上模态语义：entry/return 焦点、Tab 越界循环、Esc 分层关闭（若存在更上层的 `role=dialog[aria-modal=true]`、`[data-menu-popup]`、`[role=menu]` 则忽略）。
- `shell.leading` 在窄屏（`desktopWidth === false`）渲染一个展开按钮（`data-sidebar-opener`）和桌面环境下的新建会话按钮；桌面宽度则返回 `null`。
- 窄屏下不做宽度偏好换算（`viewportWidth < 1024` 直接跳过）。

## 3. 宽度偏好的接管

### 3.1 为什么需要接管

宿主对左侧只有一个宽度：整列宽。展开 Home 时它用内置 `SIDEBAR_DEFAULT`（280 总宽），扣掉 56px 一级导航后列表只剩 224px；而我们的默认列表要 280px（整列 336）。更麻烦的是：宿主在切到非 Home 时把整列写成 0，回 Home 时用默认值重新展开，会**丢掉用户拖过的宽度**。宿主没有独立维护「列表宽度」。

### 3.2 实现

在一个 `ctx.effect` 里（标签 `dsh-theme-chatgpt: sidebar width preference`）：

1. 常量：`RAIL_WIDTH = 56`、`DEFAULT_LIST_WIDTH = 280`、`DEFAULT_COLUMN_WIDTH = 336`、`NARROW_BREAKPOINT = 1024`、`SIDEBAR_MIN = 264`、`SIDEBAR_MAX = 420`。
2. 存储 key：新名 `dsh-theme-chatgpt.sidebar-width`；读不到时回退旧名 `dsh-dual-sidebar.sidebar-width`（改名前的用户宽度）。值为整列宽（含 56px），写入前 `clamp`；非法 / 越界值视为没有记忆。
3. 取宿主 store：`ctx.slots.entries('root')[0].store.create()`（最多每 50ms 重试 20 次，等 root 槽位就绪）。得到 `instance.getSnapshot()` 的 `layoutInfo.sidebar`、`layoutInfo.viewportWidth`、`panelInfo.activePanelId`，和 `instance.actions.setSidebar(px)`。
4. 初次：宽度 ≥ 1024 且 `sidebar > 0` 且与记忆不同 → `setSidebar(preferred)`；随后 `writeStored(preferred)` 记录当前偏好。
5. 订阅变化 `onStoreChange`：
   - 窄屏直接忽略；
   - `width > 0`：
     - 若刚从 0 恢复（`prevWidth === 0 && width !== preferred`）——宿主用的是它自己的默认值——立即 `setSidebar(preferred)` 扳回；
     - 否则宽度发生变化就是用户在拖动列边界：更新 `preferred = clamp(width)` 并写入 `localStorage`。
   - `width === 0` 且面板从非 null 变 null（通过面板外的途径回到 Home，如直接打开会话）：`Promise.resolve().then(restoreWhenHome)`，在下一拍若 `activePanelId === null`、宽度为 0 → `setSidebar(preferred)`。

### 3.3 效果

- 首次无记忆：默认 336px 整列（= 56 导航 + 280 列表）。
- 用户拖动：记住拖动后的整列宽；重载 / 重启后沿用。
- 非 Home 返回 Home：不用宿主默认的 280，回到记忆值。

## 4. CSS 策略

所有样式在 `client.js` 顶部的一个大 `CSS` 字符串里，`apply(ctx)` 时追加一个 `<style data-dsh-theme-chatgpt>` 到 `document.head`，卸载时移除。

### 4.1 选择器依赖

插件尽量只依赖**宿主公开的稳定选择器**：槽位属性 `[data-slot='sidebar']`、`[data-slot='main']`、`[data-slot='conversation.header']`；状态属性 `data-sidebar-collapsed`、`data-rightbar-collapsed`、`data-platform='darwin'`、`data-fullscreen`、`data-global-panel`、`data-dockkit-*`；主题令牌 `--dsw-*`、`--ds-*`。少数地方使用了宿主对话组件的类名（`.kiGsTW_titleCluster`、`.kiGsTW_tabs`、`.kiGsTW_composerSeat`、`.kiGsTW_header`）——这是需求直接点名的选择器（用户给了具体属性），宿主改类名时需要跟着改。

### 4.2 关键技巧

| 目的 | 做法 |
| --- | --- |
| 左侧栏整列透明 | `html[data-platform='darwin'] div:has(> [data-slot='sidebar']) { background: var(--dshds-glass-tint) !important }`，覆盖宿主给该列的实心背景 |
| 主区为固定导航留位 | `html[data-dshds-fixed-rail] div:has(> [data-slot='main']) { margin-left: 56px }`，并加与宿主同参数的 `margin-left` 过渡 |
| 全局页白纸 | `div[data-global-panel]:has(> [data-slot='main']) { margin-top: 42px; background: var(--dsw-alias-bg-base) !important; border-radius: 12px 0 0 12px; overflow: hidden }` |
| 对话页白纸 | 在 `div[data-phase]:has(> [data-slot='conversation.header'])` 上 `position: relative; isolation: isolate`，`::before` 绝对定位 `top: 42px` 起铺白底，`z-index: -1` |
| 透明带 | `header[data-window-drag]` 用 `linear-gradient(to bottom, var(--dshds-glass-tint) 0 42px, transparent 42px)`，而非改变结构 |
| 折叠态圆角 | `div[data-sidebar-collapsed] ...::before { border-radius: 12px 0 0 12px }`；`.kiGsTW_composerSeat { border-bottom-left-radius: 12px }` |
| 右侧面板 | `[data-rightbar-col] [data-dockkit-host='dock'] > [data-dockkit-pane]::before` 铺白纸（`position: absolute; top: 42px; z-index: -1`），首列加 0.5px 左侧细线 |
| 防止固定在顶部的小覆盖层吃掉页签点击 | `.dshds-topDrag` 默认 `display: none`，仅 `div[data-rightbar-collapsed]` 下 `display: block`，全屏再隐藏 |
| 页面标题上移 | 三个原厂页面的容器上把 `--dsh-frame-top-clearance` 覆盖成 8px |
| 减少透明/动效 | `@media (prefers-reduced-transparency: reduce)` 把玻璃换 90% 填充；`prefers-reduced-motion: reduce` 关过渡与动画 |
| 全屏 | `html[data-fullscreen]` 下玻璃换 `--dsw-specific-sidebar-fill`（不透明） |

### 4.3 透明令牌

```css
html[data-platform='darwin'] body {
  --dshds-glass-tint: color-mix(in srgb, color-mix(in srgb, var(--dsw-specific-sidebar-fill) 97%, rgb(122 155 240)) 8%, transparent);
}
html[data-platform='darwin'] body[data-ds-dark-theme] {
  --dshds-glass-tint: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 14%, transparent);
}
```

会话列表纸面的不透明度固定为 32%，底色随主题切换：浅色用 `rgb(255 255 255 / 32%)`，暗色由 `body[data-ds-dark-theme] .dshds-panel` 覆盖为 `rgb(0 0 0 / 32%)`（宿主的暗色主题标记在 `body` 上，由 `dsh-client-ui-theme` 的 `boot-theme.ts` 写入）。不再引用宿主的深/浅主题变量，以免透明度被宿主值带偏。

### 4.4 z-index 与层叠

- `.dshds-topDrag`：14（高于普通内容，低于宿主弹层）
- `.dshds-fixedRail`：18
- `.dshds-tooltip`：1100
- 白纸 `::before` / 透明带用 `isolation: isolate` + 负 z-index 保证在内容之下、背景之上。

## 5. 组件与数据流

- 入口组件：`DualSidebar`（`sidebar` 槽位）→ `PrimaryRail`（内联或固定）+ `section.dshds-panel`（Home、未折叠时）。
- `PrimaryRail`：品牌 → 导航按钮（官方 + 扩展）→ 底部槽位（footer / toggle / settings）→ tooltip portal（`createPortal` 到 body）。
- 导航高亮来自 `activePanelId`；Home 按钮 `onActivate` = `selectPanel(null)` + 若折叠则 `toggleSidebar()`。
- tooltip 状态用 `useState` + `railRef` 上的原生事件监听（`pointerover` / `pointerout` / `focusin` / `focusout` / `click` / 捕获阶段 `scroll`），不在每次渲染重建。
- `NewChatIcon` 用主题自带的 SVG sprite（`<use href="#dsw-icon-new-chat-outline-...">`）渲染宿主原版图标；`RailIcon` 是内联 SVG 集合（home / plugin / clock / review / market / panel-left / plus 等）。
- `useShortcuts` 读取 `session.new` 行显示快捷键（仅 hover / focus 可见）。
- 所有用户可见文案走 `ctx.locale`，命名空间 `dsh-theme-chatgpt`；`DICT` 自带 en / zh / ja，其余语言回退 en。

## 6. 窗口拖拽机制

- `data-window-drag`：宿主的一条全局 CSS 规则把它变成 `-webkit-app-region: drag`，并把按钮、链接、`[role=button]`、可聚焦元素等后代自动恢复为 `no-drag`。因此整个 `<aside class="dshds-rail">` 设该属性即可（空隙可拖、图标可点）。
- `.dshds-dragStrip`：40px 高，只负责 Home 侧栏顶部。
- `.dshds-topDrag`：非 Home 页面顶部 42px 透明带是主内容列的一部分（不是拖拽行）；用一个 `fixed`、`pointer-events` 默认的覆盖层只在「右侧面板收起 + 非全屏」显示。右侧面板展开时它自己占右上角，页签行就是拖拽行；全屏时无红绿灯、该区域需要可点击。

## 7. 宿主要求与兼容

- `package.json`：

  ```json
  "engines": { "dsh": ">=0.3.0-rc.1" }
  ```

  宿主的 `evaluatePluginCompatibility`（`dsh-app-boot/src/plugin-compatibility.ts`）读取 `engines.dsh` 时用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`，所以 `~`/`^` 前缀不是必须；这里用 `>=` 表达「0.3.0-rc.1 及后续版本」，0.3.0-rc.0 及更早会被兼容性检查判为不满足。当前安装的 0.3.0-rc.3 满足。
- 插件只经公开 API 工作：`ctx.slots.register / registerFactory / subscribe / entries / entriesOfSlot`、`ctx.layout.toggleSidebar / selectPanel`、`ctx.uiWorkspace.startSession`、`ctx.shortcuts.catalog`、`ctx.locale.register / bind / subscribe`、root 槽位的 layout store。没有向宿主文件写入或打补丁。
- 唯一的 YAML 改动是 `cordis.patch.yml` 禁用 `ui-sidebar`（bundle 范围内的声明式替换，停用即撤销）。
- 宿主升级若改了槽位名称、DOM 结构、状态属性或主题令牌，对应的 CSS 选择器和 store 读数需要跟着回归。

## 8. 构建、加载与验证

没有构建步骤：`client.js` 是可直接加载的浏览器模块；改完用插件管理页重新启用（或重启应用）热加载。本地验证要点：

1. `node --check client.js`（语法）。
2. `plugin_manager set_plugin { target: "include:theme-chatgpt", enabled: true }` 热更新。
3. 检查 Home / 非 Home / 折叠 / 窄屏抽屉；`icon.svg` 交给 `sips -s format png` 渲染后测四边留白（见 [requirements.md](./requirements.md) §2.4）。
4. 检查全屏、`prefers-reduced-transparency`、`prefers-reduced-motion` 的回退。
5. 改宽度逻辑时，验证默认 336、拖拽后重载仍生效、从面板回 Home 宽度不被重置、窄屏不触发换算。

## 9. 维护注意事项（容易踩的坑）

- **不要再让 `shell.leading` 渲染固定导航**：那样读不到 `sidebar.*` 子槽位，非 Home 页面会丢底部按钮；它只发 `data-dshds-fixed-rail` 标记。
- **回 Home 的动画不能只靠宿主**：宿主切换时 `grid-template-columns` 有 0.3s 过渡，但我们的 56px 占位若没有同参数过渡，窗口会从 x=0 滑入——`div:has(> [data-slot='main'])` 的 `margin-left` 过渡必须和宿主同曲线。
- **`.dshds-topDrag` 的显示条件不能放宽**：右侧面板打开时它会盖住页签、吃掉点击。
- **折叠态左下角**：`.kiGsTW_composerSeat` 的白色渐变会盖住 `::before` 的圆角，必须单独补 `border-bottom-left-radius`。
- **改 `client.js` 时别动 `FISH_LOGO_PATH`**：那是逐字抄自原版的鲸鱼路径，是视觉资产不是可优化代码。
- **`localStorage` key 是兼容契约**：`dsh-theme-chatgpt.sidebar-width` 不要改名；旧名读取逻辑仍在（迁移用）。
- **CSS 使用 `!important` 的地方**都是覆盖宿主选择器优先级所必需，不要随意删。
- **不要在插件里再写 `sidebar` 的子槽位声明之外的同名槽位**：宿主 `ui-sidebar` 已被禁用，本插件的 `sidebar` 槽位是唯一声明者。
