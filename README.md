# dsh-theme-chatgpt

为 DeepSeek Harness 提供两层式左侧栏：

- 最左侧是固定的一级图标导航：顶部为透明底的原版黑色鲸鱼图标，下方依次是 Home 与宿主原厂全局面板（插件、自动化任务、代码评审）；分隔线以下是插件扩展的全局面板入口，目前为插件市场（来自 dshmarket 注册的 `sidebar.panellist` 条目）。原「更多」菜单中的「浏览更多插件」「创建你的插件」不再重复放进一级导航。
- 透明程度：本插件把所有 macOS 毛玻璃共用层从宿主 `--dsw-specific-sidebar-tint`（浅色约 39%、深色 50% 不透明）换成更薄的 `--dshds-glass-tint`（浅色 8%、深色 14% 不透明，仍保留原填充色 97% + 蓝色的混合），因此左侧一级导航、Home 标题行 42px 透明顶栏、非 Home 页面的顶部透明带以及右侧面板的 42px 顶栏都会透出更多桌面 vibrancy。工作区/会话列表面板（`.dshds-panel`）的底色为白色 32% 不透明度（`rgb(255 255 255 / 32%)`，不再随主题是浅色/深色变化）；一级导航与会话列表之间不画边线。全屏模式保持不透明底色，`prefers-reduced-transparency: reduce` 仍回退到 90% 不透明填充。新建会话按钮按宿主原版的 38px 高度、居中图标与标题、悬浮/聚焦快捷键显示和 macOS 毛玻璃底色实现。
- Home 展开时用内联的 `.dshds-rail`；侧栏折叠后（包括非 Home 页面）由 `sidebar` 槽位内的 `DualSidebar` 渲染固定 `.dshds-fixedRail`（`top` 与内联布局起点对齐：40px，紧接 40px 拖拽条，品牌图标自身 12px 上边距给出同样的 52px 起始）。之前固定 rail 由 `shell.leading` 的 HeaderLeadingControls 渲染，读不到 `sidebar.*` 子槽位，导致底部设置/头像与 footer 动作在非 Home 缺失；现在固定模式也拿到 `renderSlot`，非 Home 同样有 footer 动作和设置（头像）。`shell.leading` 现在只保留 `data-dshds-fixed-rail` 标记，不再渲染 rail。
- 非 Home 页面给主内容区留出 56px 的一级导航宽度（`margin-left: 56px`）。该 `margin-left` 与宿主 `grid-template-columns` 使用同一条 `--ds-transition-duration-slow`（0.3s）和 `--ds-ease-in-out` 曲线做过渡：从非 Home 回到 Home 时，主对话窗口的左缘从 56px（一级导航右侧）平滑跟到展开后的侧栏边界，而不是先掉到 x=0 再从屏幕最左侧划入；另有 `prefers-reduced-motion` 回退。
- 工作区/会话列表面板的左侧上下角使用圆角；macOS 下左侧栏与 Home 顶部标题行共用同一层固定毛玻璃底色。会话列表面板与右侧主体面板整体上抬 10px（透明区高 42px），左侧列表顶部 margin-top 为 2px，使左右顶部继续平齐；`.kiGsTW_header`（会话 header）的顶部内边距减为 5px。白色正文区域将「对话」「轨迹」「Git」「统计」等页签包含在内；正文与左侧会话列表之间没有圆角、边框或阴影，直接以背景色区分。
- 标题簇 `.kiGsTW_titleCluster` 微调为 `margin-left: -25px; padding-top: 10px;`；页签栏 `.kiGsTW_tabs` 微调为 `margin-top: 15px`。
- macOS 下右侧面板展开时同样采用「透明顶栏 + 白色正文」结构：多 Tab 页签（文件、图片、预览等）与面板右上角控制按钮保留在毛玻璃透明区，透明区高 42px，与对话主面板对齐；正文从 42px 开始，保留左侧细分隔线。全屏模式下透明区改用不透明的侧栏底色。
- macOS 下点击插件、自动化任务、代码评审、插件市场等非 Home 一级菜单时，一级导航保持透明毛玻璃；顶部透明空白区与 Home 一致为 42px，主内容白色面板从 42px 开始，左上、左下保留与 Home 会话列表一致的 12px 圆角，并延伸到窗口底部。白色面板内部，插件、自动化任务、代码评审页的原始标题上边距偏高（宿主按 48px 窗口控件避让叠加 28px 页面内边距），在这三个页面内将 `--dsh-frame-top-clearance` 从 48px 收紧为 8px，使标题及顶部内容距白色面板顶边累计上移 40px。
- 只有 Home 显示紧挨着的工作区与会话列表（搜索、排序、归档、新建会话等原能力保持不变）。点击其他一级菜单时，会话列表不会出现，左侧只保留图标导航，主内容区随之扩展。
- 回到 Home 会重新展开会话列表。底部控件自上而下是 footer 动作、折叠/展开按钮、设置（用户头像）——头像在最下面。折叠/展开按钮只在 Home 显示；非 Home 的固定 rail 保留 footer 动作和设置（头像），不显示这个按钮。
- 红框里的会话列表（56px 一级导航右侧的列表面板）默认宽度为 280px；宿主保存的是包含 56px 一级导航的整列宽度，因此默认整列宽为 336px（`actions.setSidebar(336)`）。宿主在切到非 Home 时会把这列折叠为 0，并在回到 Home 时用自身 `SIDEBAR_DEFAULT`（280 总宽 → 列表仅 224px）展开，会丢掉用户拖拽过的宽度。本插件接管这一偏好：通过 `ctx.slots.entries('root')[0].store.create()` 读写宿主 root 槽位的布局 store，把用户每次拖动后的整列宽度记到 `localStorage` 的 `dsh-theme-chatgpt.sidebar-width`；从非 Home 回来后（`sidebar` 由 0 变为正数）自动调用 `actions.setSidebar(记忆值)` 恢复，重新加载/重启同样沿用记忆值（首次无记忆值时仍用默认 336px）。窄屏（`viewportWidth < 1024`）不参与这次宽度换算。
- 窗口拖拽：macOS 下两处红框区域现在都能拖动窗口。一级导航的空白处由 `<aside class="dshds-rail">` 上的 `data-window-drag` 提供（宿主全局规则把该属性转成 `-webkit-app-region: drag`，并自动把按钮、链接、`[role=button]`、可聚焦元素等后代排除为 `no-drag`，所以图标点击与悬浮提示都不受影响）。非 Home 页面顶部 42px 透明带由 `.dshds-topDrag` 覆盖层提供：`position: fixed; top: 0; left: 0; right: 0; height: 42px; z-index: 14`，仅在「非 Home + 右侧面板轨道收起 + 非全屏」时显示——右侧面板打开时它自己占住右上角（页签栏本身就是拖拽行），全屏时没有红绿灯、该区域仍需可点击。
- Home 侧栏折叠后，会话白纸会直接贴着 56px rail（与全局面板的白纸一样），所以给 `div[data-sidebar-collapsed] div[data-phase]::before` 补了左上/左下 12px 圆角；底部 composerSeat 的白色渐变原先会盖住左下圆角，也一并加了 `border-bottom-left-radius`。

## 实现边界

本插件替换宿主的 `sidebar` 槽位实现，并在插件启用期间禁用原 `ui-sidebar` 模块；停用本插件会恢复原侧栏。非 Home 页面隐藏会话列表时复用了宿主原有的整体侧栏折叠状态，并在 macOS 上把折叠后的固定一级导航栏放在 `sidebar` 槽位内渲染（`shell.leading` 只发 `data-dshds-fixed-rail` 标记）。宿主没有独立维护「会话列表折叠」宽度，只有「展开宽度」这一个偏好并在重新回到 Home 时复用；插件在 `dsh-theme-chatgpt.sidebar-width` 里持久化用户拖动过的列宽并在回到 Home 时恢复（首次默认 336px 总宽 = 56px 导航 + 280px 列表）。

全局面板从 `sidebar.panellist` 动态读取：宿主原厂的插件、自动化任务、代码评审固定在上半区，其余注册项（当前为 dshmarket 的「插件市场」）在分隔线之后动态展示。插件市场需要它自己保存的侧栏入口偏好处于开启状态（`dshmarket` 设置里的「侧栏入口」；本次已开启并验证重启后仍显示）。当前版本不渲染原「更多」菜单中的第三方自定义菜单行，也不再重复提供浏览/创建插件动作。
