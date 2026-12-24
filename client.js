// dsh-theme-chatgpt — browser half.
//
// Replaces the shipped left sidebar with two columns inside the host's single
// sidebar track:
//   * a fixed primary rail: brand mark, Home, the built-in global panels, a
//     divider, then global panels contributed by third-party plugins (the
//     plugin market today), followed by footer actions and Settings;
//   * the existing `sidebar.workspaces` slot (workspaces, search, Session rows
//     and their dialogs) beside it.
//
// The host layout still owns the outer sidebar width and whole-sidebar
// collapse. This package intentionally does not add a second collapse state.

window.__ModuleLoader__.load({
  id: 'dsh-theme-chatgpt',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement
    const { useLayoutEffect, useRef, useState } = React

    const NS = 'dsh-theme-chatgpt'
    const FISH_LOGO_PATH = "M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018ZM11.1749 14.4736C9.15936 12.889 8.18184 12.3675 7.77832 12.39C7.40081 12.4125 7.46881 12.8445 7.55182 13.126C7.63882 13.404 7.75182 13.5955 7.91033 13.8396C8.01983 14.0011 8.09533 14.2411 7.80083 14.4216C7.15181 14.8231 6.02327 14.2866 5.97027 14.2601C4.65673 13.4865 3.5587 12.4655 2.78467 11.069C2.03715 9.72493 1.60314 8.28289 1.53164 6.74384C1.51264 6.37233 1.62214 6.24082 1.99215 6.17332C2.47916 6.08332 2.98118 6.06432 3.46769 6.13582C5.52476 6.43633 7.27581 7.35586 8.74385 8.8129C9.58188 9.64243 10.2159 10.634 10.8689 11.6025C11.5634 12.631 12.3105 13.611 13.262 14.4146C13.598 14.6961 13.866 14.9101 14.1225 15.0681C13.349 15.1546 12.058 15.1731 11.1749 14.4746L11.1749 14.4736ZM12.141 8.25988C12.141 8.09488 12.273 7.96338 12.439 7.96338C12.4765 7.96338 12.5105 7.97088 12.541 7.98188C12.5825 7.99688 12.6205 8.01938 12.6505 8.05338C12.7035 8.10588 12.7335 8.18088 12.7335 8.25988C12.7335 8.42489 12.6015 8.55639 12.4355 8.55639C12.2695 8.55639 12.141 8.42489 12.141 8.25988ZM15.1415 9.79893C14.949 9.87793 14.7565 9.94544 14.5715 9.95294C14.2845 9.96794 13.9715 9.85143 13.8015 9.70893C13.5375 9.48742 13.3485 9.36342 13.2695 8.97691C13.2355 8.8119 13.2545 8.55639 13.2845 8.40989C13.3525 8.09438 13.277 7.89187 13.0545 7.70787C12.8735 7.55786 12.643 7.51636 12.39 7.51636C12.2955 7.51636 12.209 7.47486 12.1445 7.44136C12.039 7.38886 11.9519 7.25735 12.035 7.09585C12.0615 7.04335 12.19 6.91584 12.22 6.89334C12.5635 6.69784 12.9595 6.76184 13.326 6.90834C13.6655 7.04735 13.9225 7.30236 14.292 7.66287C14.6695 8.09838 14.7375 8.21838 14.9525 8.54539C15.1225 8.8009 15.277 9.06341 15.3831 9.36392C15.4471 9.55142 15.3641 9.70493 15.1415 9.79893Z"

    const DICT = {
      en: {
        'nav.label': 'Primary navigation',
        'sessions.label': 'Workspaces and sessions',
        'home': 'Home',
        'brand': 'DeepSeek · Home',
        'session.new': 'New Session',
        'session.new.label': 'New session',
        'sidebar.collapse': 'Collapse sidebar',
        'sidebar.expand': 'Expand sidebar',
      },
      zh: {
        'nav.label': '主导航',
        'sessions.label': '工作区与会话',
        'home': 'Home',
        'brand': 'DeepSeek · 首页',
        'session.new': '新会话',
        'session.new.label': '新建会话',
        'sidebar.collapse': '收起侧栏',
        'sidebar.expand': '展开侧栏',
      },
      ja: {
        'nav.label': 'メインナビゲーション',
        'sessions.label': 'ワークスペースとセッション',
        'home': 'Home',
        'brand': 'DeepSeek · ホーム',
        'session.new': '新規セッション',
        'session.new.label': '新しいセッション',
        'sidebar.collapse': 'サイドバーを折りたたむ',
        'sidebar.expand': 'サイドバーを展開',
      },
    }
    DICT.es = DICT.en
    DICT.fr = DICT.en
    DICT.de = DICT.en
    DICT.ru = DICT.en
    DICT.pt = DICT.en

    const CSS = `
.dshds-root {
  --dsh-sidebar-inline-padding: 8px;
  --dsh-sidebar-row-padding: 12px;
  --dsh-sidebar-label-gap: 6px;
  --dsh-sidebar-paint-inset: 3px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
}
html[data-platform='darwin'] .dshds-root {
  background: transparent;
}
.dshds-dragStrip {
  flex: none;
  width: 100%;
  height: 40px;
  -webkit-app-region: drag;
}
/* Non-Home pages have no sidebar column, so the 42px transparent band above
   the white sheet belongs to the frame's centre column, which is not a drag
   row. This overlay restores window dragging there. It is mounted only while
   the right panel's track is closed: an open right panel owns the top-right
   corner (its tab strip is its own drag row, and a fixed overlay above it
   would swallow the tab clicks). */
html[data-platform='darwin'] .dshds-topDrag {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 42px;
  z-index: 14;
  display: none;
  -webkit-app-region: drag;
}
html[data-platform='darwin'] div[data-rightbar-collapsed] .dshds-topDrag {
  display: block;
}
/* Native fullscreen has no traffic lights and no window rounding; the band is
   plain content there and must stay clickable. */
html[data-platform='darwin'][data-fullscreen] .dshds-topDrag {
  display: none;
}
.dshds-body {
  display: flex;
  flex: 1;
  width: 100%;
  min-width: 0;
  min-height: 0;
}
.dshds-rail {
  position: relative;
  flex: 0 0 56px;
  width: 56px;
  min-width: 56px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 8px 8px;
  background: transparent;
  border-right: none;
}
.dshds-fixedRail {
  position: fixed;
  /* Start where the inline rail starts: right below the 40px drag strip.
     The brand's own 12px top margin then gives the same 52px brand box as Home. */
  top: 40px;
  bottom: 0;
  left: 0;
  height: auto;
  z-index: 18;
  background: transparent;
  border-right: none;
}
/* Outside macOS vibrancy the host paints the whole sidebar column with the
   opaque sidebar fill. Let the frame ground show behind the primary rail so
   it stays the most transparent layer; the session list paints its own tint. */
html:not([data-platform='darwin']) div:has(> [data-slot='sidebar']) {
  background: transparent;
}
/* Reserve the width of the fixed rail so pages with their own left column
   (such as the Review list) never slide underneath it. */
html[data-dshds-fixed-rail] div:has(> [data-slot='main']) {
  margin-left: 56px;
}
/* The host eases grid-template-columns over 0.3s whenever the sidebar
   presentation flips (Home <-> a global panel). Our 56px reservation for the
   fixed rail flips in the same commit, but without a matching ease the main
   sheet would jump by the rail width and, on the way back to Home, travel
   from x=0 (under the rail) to the expanded column. Ease margin-left on the
   same token and curve so the conversation's left edge always tracks the
   animated column: 280 <-> 56 instead of 280 <-> 0 <-> 280. */
div:has(> [data-slot='main']) {
  transition: margin-left var(--ds-transition-duration-slow, 0.3s) var(--ds-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1));
}
@media (prefers-reduced-motion: reduce) {
  div:has(> [data-slot='main']) {
    transition: none;
  }
}
.dshds-brand {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin: 12px 0 10px;
  padding: 0;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
}
.dshds-navButton:focus-visible,
.dshds-newSession:focus-visible,
.dshds-leadingButton:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: 2px;
}
.dshds-nav {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.dshds-navScroll {
  flex: 1;
  min-height: 0;
  width: calc(100% + 16px);
  margin: 0 -8px;
  padding: 0 8px 4px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
}
.dshds-navScroll::-webkit-scrollbar {
  display: none;
}
.dshds-navButton {
  position: relative;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dshds-navButton:hover {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent));
  color: var(--dsw-alias-label-primary);
}
.dshds-navButton[aria-current='page'] {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dshds-navButton[aria-current='page']::before {
  content: '';
  position: absolute;
  left: -8px;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--dsw-alias-brand-primary);
}
.dshds-divider {
  flex: none;
  width: 22px;
  height: 1px;
  margin: 5px 0;
  background: var(--dsw-alias-border-l1);
}
.dshds-railBottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
}
.dshds-footSlot {
  display: flex;
  justify-content: center;
  width: 100%;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
}
.dshds-footSlot > * {
  max-width: 100%;
}
.dshds-panelIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}
.dshds-panelTrailing {
  position: absolute;
  top: 2px;
  right: 1px;
  line-height: 1;
  pointer-events: none;
}
.dshds-panelTrailing:empty {
  display: none;
}
.dshds-tooltip {
  position: fixed;
  z-index: 1100;
  display: inline-flex;
  align-items: center;
  width: max-content;
  max-width: calc(100vw - 24px);
  box-sizing: border-box;
  padding: 3px 7px;
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-tooltip-bg, var(--dsw-alias-bg-overlay));
  color: var(--dsw-alias-tooltip-label, var(--dsw-alias-label-primary));
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  white-space: nowrap;
  transform: translateY(-50%);
  pointer-events: none;
  -webkit-app-region: no-drag;
  animation: dshds-tooltip-in 120ms var(--ds-ease-in-out, ease);
}
@keyframes dshds-tooltip-in {
  from { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .dshds-tooltip { animation: none; }
}
html[data-platform] .dshds-tooltip {
  color: var(--dsw-alias-tooltip-label, var(--dsw-alias-label-primary));
}
.dshds-panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: 0 6px 6px;
  overflow: hidden;
  border-radius: var(--dsw-radius-md, 12px) 0 0 var(--dsw-radius-md, 12px);
  color: var(--dsw-alias-label-primary);
  /* Session list sheet: white at 32% in light themes, black at 32% in dark. */
  background: rgb(255 255 255 / 32%);
}
body[data-ds-dark-theme] .dshds-panel {
  background: rgb(0 0 0 / 32%);
}
/* Extra breathing room below the window-chrome controls. The rail itself
   stays put; only the workspace/Session sheet shifts down. */
html[data-platform='darwin'] .dshds-panel {
  margin-top: 2px;
}
/* Glass tuning: the host's macOS sidebar tint is about 39% opaque in light
   and 50% in dark. A thinner tint of the same fill/blue mix lets the window
   vibrancy show the desktop more clearly. This token is used only by this
   plugin's glass rules below; fullscreen and Reduce Transparency find their
   opaque / 90% fallbacks further down. */
html[data-platform='darwin'] body {
  --dshds-glass-tint: color-mix(in srgb, color-mix(in srgb, var(--dsw-specific-sidebar-fill) 97%, rgb(122 155 240)) 8%, transparent);
}
html[data-platform='darwin'] body[data-ds-dark-theme] {
  --dshds-glass-tint: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 14%, transparent);
}

/* macOS: the sidebar column and the Home header share one fixed glass fill,
   so both sides of the seam resolve to exactly the same material instead of
   two differently-scaled gradients. */
html[data-platform='darwin'] div:has(> [data-slot='sidebar']) {
  background: var(--dshds-glass-tint, transparent) !important;
}
html[data-platform='darwin'][data-fullscreen] div:has(> [data-slot='sidebar']) {
  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) !important;
}
/* macOS non-Home global panels: keep the same glass rail and 42px top band
   as Home. The page itself sits in a white sheet from 42px down with the
   same rounded left corners as Home's session-list sheet, while the left
   56px rail seat and the top band stay transparent. */
html[data-platform='darwin'][data-dshds-fixed-rail] div:has(> div[data-global-panel]) {
  background: var(--dshds-glass-tint, transparent) !important;
  border-left: none;
}
html[data-platform='darwin'][data-dshds-fixed-rail] div[data-global-panel]:has(> [data-slot='main']) {
  margin-top: 42px;
  background: var(--dsw-alias-bg-base) !important;
  border-radius: var(--dsw-radius-md, 12px) 0 0 var(--dsw-radius-md, 12px);
  overflow: hidden;
}
/* The host's 48px frame clearance pads each entry page's header so it clears
   the window chrome when the sidebar is collapsed. In our layout the white
   sheet already starts 42px down, so that extra clearance stacks on top and
   pushes the page title far into the sheet. Trim it to 8px for the Plugins,
   Schedule and Code Review pages so their titles and leading content sit
   20px higher than the previous 28px override (40px total trim from 48px). */
html[data-platform='darwin'][data-dshds-fixed-rail] [data-global-panel] [data-plugin-panel],
html[data-platform='darwin'][data-dshds-fixed-rail] [data-global-panel] [data-testid='task-manager-page'],
html[data-platform='darwin'][data-dshds-fixed-rail] [data-global-panel] [data-forge-review-page] {
  --dsh-frame-top-clearance: 8px;
}
html[data-platform='darwin'][data-fullscreen][data-dshds-fixed-rail] div:has(> div[data-global-panel]) {
  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) !important;
}
@media (prefers-reduced-transparency: reduce) {
  html[data-platform='darwin'][data-dshds-fixed-rail] div:has(> div[data-global-panel]) {
    background: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 90%, transparent) !important;
  }
}
/* macOS Home conversation: only the title row is glass. The tabs row and
   transcript live in one straight-edged white sheet starting at 42px, raised
   10px from the previous 52px. The conversation header's top padding is
   reduced from 10px to 5px. */
html[data-platform='darwin'] div:has(> div > [data-slot='main']):has([data-conversation-content]) {
  background: transparent;
  border-left: none;
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) {
  position: relative;
  isolation: isolate;
  background: transparent;
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header'])::before {
  content: '';
  position: absolute;
  top: 42px;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: -1;
  background: var(--dsw-alias-bg-base);
  pointer-events: none;
}
/* When the sidebar is collapsed the conversation sheet meets the 56px rail
   directly (like a non-Home panel's white sheet), so round the two exposed
   left corners the same way. */
html[data-platform='darwin'] div[data-sidebar-collapsed] div[data-phase]:has(> [data-slot='conversation.header'])::before {
  border-radius: var(--dsw-radius-md, 12px) 0 0 var(--dsw-radius-md, 12px);
}
/* The composer seat paints a white gradient over the sheet's bottom strip; in
   this collapsed state it has to honour the same bottom-left rounding or it
   squares off the corner again. */
html[data-platform='darwin'] div[data-sidebar-collapsed] div[data-phase]:has(> [data-slot='conversation.header']) .kiGsTW_composerSeat {
  border-bottom-left-radius: var(--dsw-radius-md, 12px);
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag] {
  min-height: 76px;
  padding-top: 5px;
  border-bottom: none;
  background: linear-gradient(to bottom,
    var(--dshds-glass-tint, var(--dsw-specific-sidebar-fill)) 0,
    var(--dshds-glass-tint, var(--dsw-specific-sidebar-fill)) 42px,
    transparent 42px);
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag] div:has(> [data-conversation-tabs]) {
  margin-top: 15px;
}
/* Header title cluster micro-adjustment (matches the shipped
   ConversationRoot.module.css titleCluster inside the session header). */
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag] div:has(> nav),
html[data-platform='darwin'] .kiGsTW_titleCluster {
  margin-left: -25px;
  padding-top: 10px;
}
html[data-platform='darwin'] .kiGsTW_tabs {
  margin-top: 15px;
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag]:not(:has([data-conversation-tabs])) {
  padding-bottom: 16px;
}
html[data-platform='darwin'][data-fullscreen] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag] {
  background: linear-gradient(to bottom,
    var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) 0,
    var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) 42px,
    transparent 42px);
}
@media (prefers-reduced-transparency: reduce) {
  html[data-platform='darwin'] div:has(> [data-slot='sidebar']) {
    background: color-mix(in srgb, var(--dsw-specific-sidebar-fill) 90%, transparent) !important;
  }
  html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) header[data-window-drag] {
    background: linear-gradient(to bottom,
      color-mix(in srgb, var(--dsw-specific-sidebar-fill) 90%, transparent) 0,
      color-mix(in srgb, var(--dsw-specific-sidebar-fill) 90%, transparent) 42px,
      transparent 42px);
  }
}
html[data-platform='darwin'] div[data-phase]:has(> [data-slot='conversation.header']) [data-conversation-content] {
  background: transparent;
}
/* macOS right sidebar: mirror the conversation's glass sheet. The tab chips
   and the top-right panel controls stay in the transparent, tinted strip.
   The white body starts at the same 42px top edge as the conversation sheet;
   its hairline stays below the glass so the glass has no vertical seam. */
html[data-platform='darwin'] [data-rightbar-col]:has([data-sidebar-right-open]) {
  background: transparent !important;
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-host='dock'] > [data-dockkit-pane] {
  position: relative;
  isolation: isolate;
  border-left: none !important;
  background: linear-gradient(to bottom,
    var(--dshds-glass-tint, transparent) 0,
    var(--dshds-glass-tint, transparent) 42px,
    transparent 42px) !important;
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-host='dock'] > [data-dockkit-pane]::before {
  content: '';
  position: absolute;
  top: 42px;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: -1;
  background: var(--dsw-alias-bg-base);
  pointer-events: none;
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-host='dock'][data-dockkit-column='0'] > [data-dockkit-pane]::before {
  border-left: 0.5px solid var(--dsw-alias-border-l4);
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-host='dock'] > [data-dockkit-pane] > [data-dockkit-pane-body] {
  box-sizing: border-box;
  padding-top: 4px;
}
/* Fullscreen covers the frame, so no vibrancy sits behind its top strip:
   use the opaque sidebar fill there while keeping the same 42px boundary. */
html[data-platform='darwin'] [data-rightbar-col] [data-sidebar-right-panel='fullscreen'] [data-dockkit-host='dock'] > [data-dockkit-pane] {
  background: linear-gradient(to bottom,
    var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) 0,
    var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base)) 42px,
    transparent 42px) !important;
}
/* Empty pane host (no tab yet) follows the same glass-sheet construction. */
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-empty] {
  position: relative;
  isolation: isolate;
  background: linear-gradient(to bottom,
    var(--dshds-glass-tint, transparent) 0,
    var(--dshds-glass-tint, transparent) 42px,
    transparent 42px) !important;
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-empty]::before {
  content: '';
  position: absolute;
  top: 42px;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: -1;
  background: var(--dsw-alias-bg-base);
  border-left: 0.5px solid var(--dsw-alias-border-l4);
  pointer-events: none;
}
html[data-platform='darwin'] [data-rightbar-col] [data-dockkit-empty] [data-dockkit-pane-body] {
  box-sizing: border-box;
  padding-top: 4px;
}
.dshds-panelHeader {
  flex: none;
  display: flex;
  flex-direction: column;
  padding: 10px 0 0;
}
.dshds-newSessionRow {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 calc(var(--dsh-sidebar-paint-inset) + 1px) 6px;
}
.dshds-newSession {
  container-type: inline-size;
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  height: 38px;
  padding: 8px 12px;
  margin: 0;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l3, var(--dsw-alias-border-l2));
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-button-elevated-fill, var(--dsw-alias-bg-layer-1));
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  cursor: pointer;
  overflow: hidden;
}
@media (hover: hover) {
  .dshds-newSession:hover {
    background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent)));
  }
}
html[data-platform='darwin']:not([data-fullscreen]) .dshds-root:not([role='dialog']) .dshds-newSession {
  background: var(--dsw-specific-sidebar-glass-fill, var(--dsw-alias-button-elevated-fill, var(--dsw-alias-bg-layer-1)));
  transition: background-color var(--ds-transition-duration, 150ms) var(--ds-ease-in-out, ease);
}
@media (hover: hover) {
  html[data-platform='darwin']:not([data-fullscreen]) .dshds-root:not([role='dialog']) .dshds-newSession:hover {
    background: var(--dsw-specific-sidebar-glass-hover, var(--dsw-alias-button-floating-hover, var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent))));
  }
}
.dshds-newSessionLabelMask {
  flex: 1;
  min-width: 0;
}
.dshds-newSessionLabel {
  max-width: 200px;
  overflow: hidden;
  white-space: nowrap;
}
.dshds-newSessionContent {
  display: flex;
  width: 100cqw;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.dshds-newSessionContent > svg {
  flex: none;
}
.dshds-newSessionShortcut {
  opacity: 0;
  display: inline-flex;
  flex: none;
  pointer-events: none;
  font-weight: 400;
}
.dshds-newSession:focus-visible .dshds-newSessionShortcut {
  opacity: 1;
}
@media (hover: hover) {
  .dshds-newSession:hover .dshds-newSessionShortcut {
    opacity: 1;
  }
}
.dshds-newSession:focus-visible .dshds-newSessionLabelMask:has(+ .dshds-newSessionShortcut) {
  overflow: hidden;
  mask-image: linear-gradient(to right, black calc(100% - 16px), transparent);
}
@media (hover: hover) {
  .dshds-newSession:hover .dshds-newSessionLabelMask:has(+ .dshds-newSessionShortcut) {
    overflow: hidden;
    mask-image: linear-gradient(to right, black calc(100% - 16px), transparent);
  }
}
.dshds-shortcutKeys {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
}
.dshds-shortcutKey {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font: inherit;
}
.dshds-shortcutSeparator {
  font: inherit;
}
.dshds-workspaceViewport {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin-top: 2px;
  overflow: hidden;
  container-type: size;
}
.dshds-leading {
  display: flex;
  align-items: center;
  gap: 6px;
}
.dshds-leadingButton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dshds-leadingButton:hover {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent));
  color: var(--dsw-alias-label-primary);
}
@media (prefers-reduced-motion: reduce) {
  .dshds-navButton,
  .dshds-newSession {
    transition: none;
  }
}
`

    const NOOP_SCROLLER = Object.freeze({ bindScrollerRef: () => {} })
    const SECTION_HOOK_CONTEXT = Object.freeze({
      useSectionScroller: () => NOOP_SCROLLER,
    })
    const SECTION_INJECT = {
      hooks: {
        sectionScroller: (_standard, { useSectionScroller }) => useSectionScroller,
      },
    }

    function cx(...names) {
      return names.filter(Boolean).join(' ')
    }

    function createObservable(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        subscribe: (fn) => {
          listeners.add(fn)
          return () => { listeners.delete(fn) }
        },
        set: (next) => {
          if (next === value) return
          value = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function samePanels(a, b) {
      if (a === b) return true
      if (a.length !== b.length) return false
      for (let i = 0; i < a.length; i++) {
        if (a[i].id !== b[i].id || a[i].label !== b[i].label) return false
      }
      return true
    }

    function FishMark({ size = 20 }) {
      return h('svg', {
        viewBox: '0 0 23.16 17.04',
        width: size,
        height: (size * 17.04) / 23.16,
        'aria-hidden': 'true',
      }, h('path', { d: FISH_LOGO_PATH, fill: 'currentColor' }))
    }

    function RailIcon({ name, size = 18 }) {
      const common = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
      }
      if (name === 'home') {
        return h('svg', common,
          h('path', { d: 'M3.5 10.5 12 3.5l8.5 7' }),
          h('path', { d: 'M5.5 9.5v9.2c0 .7.6 1.3 1.3 1.3h3.7v-5.4h3v5.4h3.7c.7 0 1.3-.6 1.3-1.3V9.5' }),
        )
      }
      if (name === 'panel-left') {
        return h('svg', common,
          h('rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 2.5 }),
          h('path', { d: 'M9 4.5v15' }),
        )
      }
      if (name === 'browse-plugins') {
        return h('svg', common,
          h('rect', { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
          h('rect', { x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.5 }),
          h('rect', { x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.5 }),
          h('path', { d: 'M17 14v6M14 17h6' }),
        )
      }
      if (name === 'sparkle') {
        return h('svg', common,
          h('path', { d: 'M12 3.5l1.9 5.2 5.2 1.9-5.2 1.9L12 17.7l-1.9-5.2-5.2-1.9 5.2-1.9z' }),
          h('path', { d: 'M18.5 16.5v3M17 18h3' }),
        )
      }
      return h('svg', common, h('path', { d: 'M12 5v14M5 12h14' }))
    }

    /** The shipped new-chat product icon, read from the theme-owned SVG sprite. */
    function NewChatIcon({ size = 14, weight = 'medium' }) {
      const id = `dsw-icon-new-chat-outline-${weight}`
      return h('svg', {
        width: size,
        height: size,
        'data-icon': id,
        'aria-hidden': 'true',
      }, h('use', { href: `#${id}` }))
    }

    function ShortcutKeys({ keys }) {
      return h('span', { className: 'dshds-shortcutKeys' },
        keys.map((key, index) => h('kbd', {
          key: index,
          className: key === '+' ? 'dshds-shortcutSeparator' : 'dshds-shortcutKey',
        }, key)),
      )
    }

    function PanelIconFactory({ id, size, active, renderSlot }) {
      return renderSlot('sidebar.panellist', { size, active }, { only: id })
    }

    function PanelTrailingFactory({ id, wide, active, renderSlot }) {
      return renderSlot('sidebar.panellist.trailing', { wide, active }, { only: id })
    }

    /** Hide the browser's delayed native title while our styled bubble is showing. */
    function NavButton({
      className = 'dshds-navButton',
      label,
      selected,
      describedBy,
      modalAutofocus,
      onActivate,
      children,
      anchorRef,
    }) {
      return h('button', {
        ref: anchorRef,
        type: 'button',
        className,
        'aria-label': label,
        'aria-current': selected ? 'page' : undefined,
        'aria-describedby': describedBy,
        'data-dshds-tip': label,
        'data-modal-autofocus': modalAutofocus,
        onClick: () => onActivate(),
      }, children)
    }

    /** Official first-party global panels; everything else is a plugin extension entry. */
    const OFFICIAL_PANEL_IDS = new Set(['plugins', 'schedules', 'forge-review'])

    /**
     * The primary icon rail, shared by the inline sidebar column and the
     * window-chrome seat used when the macOS/auto-collapsed sidebar is hidden.
     * In fixed mode the seat cannot render the sidebar's child slots (only the
     * sidebar registration owns them), so it passes no slot renderers.
     */
    function PrimaryRail({
      placement,
      collapsed,
      drawer,
      activePanelId,
      panels,
      t,
      selectPanel,
      onHome,
      onToggleSidebar,
      renderSlot,
      renderFactorySlot,
    }) {
      const fixed = placement === 'fixed'
      const homeActive = activePanelId === null
      const officialPanels = panels.filter(panel => OFFICIAL_PANEL_IDS.has(panel.id))
      const extensionPanels = panels.filter(panel => !OFFICIAL_PANEL_IDS.has(panel.id))
      // Only Home shows the collapse/expand control. Non-Home panels keep the
      // footer action and settings/avatar seats (they render wherever the
      // sidebar slot is mounted), but not this toggle.
      const showSidebarToggle = homeActive
      const railRef = useRef(null)
      const [tip, setTip] = useState(null)
      useLayoutEffect(() => {
        const root = railRef.current
        if (root === null) return undefined
        const show = (target) => {
          const rect = target.getBoundingClientRect()
          setTip({
            target,
            label: target.getAttribute('data-dshds-tip'),
            top: Math.max(22, Math.min(window.innerHeight - 22, rect.top + rect.height / 2)),
            left: rect.right + 10,
          })
        }
        const hide = (target) => {
          setTip(current => current !== null && current.target === target ? null : current)
        }
        const onOver = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-dshds-tip]') : null
          if (target === null || !root.contains(target)) return
          show(target)
        }
        const onOut = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-dshds-tip]') : null
          if (target === null || !root.contains(target)) return
          if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return
          hide(target)
        }
        const onClick = () => { setTip(null) }
        const onScroll = () => { setTip(null) }
        const onFocusIn = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-dshds-tip]') : null
          if (target !== null && root.contains(target)) show(target)
        }
        const onFocusOut = (event) => {
          const target = event.target instanceof Element ? event.target.closest('[data-dshds-tip]') : null
          if (target !== null && root.contains(target)) hide(target)
        }
        root.addEventListener('pointerover', onOver)
        root.addEventListener('pointerout', onOut)
        root.addEventListener('click', onClick)
        root.addEventListener('scroll', onScroll, true)
        root.addEventListener('focusin', onFocusIn)
        root.addEventListener('focusout', onFocusOut)
        return () => {
          root.removeEventListener('pointerover', onOver)
          root.removeEventListener('pointerout', onOut)
          root.removeEventListener('click', onClick)
          root.removeEventListener('scroll', onScroll, true)
          root.removeEventListener('focusin', onFocusIn)
          root.removeEventListener('focusout', onFocusOut)
        }
      }, [])

      const tooltip = tip === null ? null : createPortal(
        h('span', {
          className: 'dshds-tooltip',
          role: 'tooltip',
          style: { top: `${tip.top}px`, left: `${tip.left}px` },
        }, tip.label),
        document.body,
      )

      return h('aside', {
        ref: railRef,
        className: cx('dshds-rail', fixed && 'dshds-fixedRail'),
        'aria-label': t('nav.label'),
        // The rail's empty space (below the last nav icon, above the footer)
        // is window chrome on macOS: the host's one global rule turns
        // [data-window-drag] into an app-region and excludes every interactive
        // descendant (buttons, links, [role=button], tabbable nodes), so the
        // nav icons keep their own hits while the gaps drag the window.
        'data-window-drag': '',
      },
      fixed ? h('div', {
        // Non-Home: the centre column owns the 42px band above the white sheet
        // and is not a drag row, so this fixed overlay restores dragging there.
        className: 'dshds-topDrag',
        'aria-hidden': 'true',
      }) : null,
      h('div', {
        className: 'dshds-brand',
        role: 'img',
        'aria-label': t('brand'),
      }, h(FishMark, { size: 24 })),
      h('nav', { className: 'dshds-nav', 'aria-label': t('nav.label') },
        h('div', { className: 'dshds-navScroll' },
          h(NavButton, {
            label: t('home'),
            selected: homeActive,
            onActivate: onHome,
          }, h(RailIcon, { name: 'home', size: 19 })),
          officialPanels.map(panel => {
            const active = activePanelId === panel.id
            const trailingId = `dshds-trailing-${panel.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`
            return h(NavButton, {
              key: panel.id,
              label: panel.label,
              describedBy: trailingId,
              selected: active,
              onActivate: () => selectPanel(panel.id),
            },
            h('span', { className: 'dshds-panelIcon', 'aria-hidden': 'true' },
              renderFactorySlot('sidebar.panel.icon', { id: panel.id, size: 18, active }),
            ),
            h('span', { className: 'dshds-panelTrailing', id: trailingId },
              renderFactorySlot('sidebar.panel.trailing', { id: panel.id, wide: false, active }),
            ))
          }),
          extensionPanels.length > 0
            ? h('div', { className: 'dshds-divider', 'aria-hidden': 'true' })
            : null,
          extensionPanels.map(panel => {
            const active = activePanelId === panel.id
            const trailingId = `dshds-trailing-${panel.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`
            return h(NavButton, {
              key: panel.id,
              label: panel.label,
              describedBy: trailingId,
              selected: active,
              onActivate: () => selectPanel(panel.id),
            },
            h('span', { className: 'dshds-panelIcon', 'aria-hidden': 'true' },
              renderFactorySlot('sidebar.panel.icon', { id: panel.id, size: 18, active }),
            ),
            h('span', { className: 'dshds-panelTrailing', id: trailingId },
              renderFactorySlot('sidebar.panel.trailing', { id: panel.id, wide: false, active }),
            ))
          }),
        ),
      ),
      h('div', { className: 'dshds-railBottom' },
        renderSlot ? h('div', { className: 'dshds-footSlot' },
          renderSlot('sidebar.footer.action', { wide: false }),
        ) : null,
        showSidebarToggle ? h(NavButton, {
          label: collapsed ? t('sidebar.expand') : t('sidebar.collapse'),
          modalAutofocus: drawer && !collapsed ? '' : undefined,
          onActivate: onToggleSidebar,
        }, h(RailIcon, { name: 'panel-left', size: 18 })) : null,
        renderSlot ? h('div', { className: 'dshds-footSlot' },
          renderSlot('sidebar.settings', { wide: false }),
        ) : null,
      ), tooltip)
    }

    function HeaderLeadingControls({
      startSession,
      toggleSidebar,
      selectPanel,
      useRemoteAccess,
      usePanelInfo,
      useMediaQuery,
      useNav,
      renderFactorySlot,
      t,
    }) {
      const canStart = typeof useRemoteAccess === 'function' ? useRemoteAccess('session/create') : true
      const activePanelId = usePanelInfo(info => info.activePanelId)
      const nav = useNav(state => state) || { panels: [] }
      const desktopWidth = typeof useMediaQuery === 'function' ? useMediaQuery('(min-width: 768px)') : true

      useLayoutEffect(() => {
        if (!desktopWidth) return undefined
        document.documentElement.setAttribute('data-dshds-fixed-rail', '')
        return () => { document.documentElement.removeAttribute('data-dshds-fixed-rail') }
      }, [desktopWidth])

      // The collapsed desktop rail is rendered by the sidebar slot inside
      // DualSidebar (where the sidebar.* child slots are available), not here.
      // Keep this component mounted only for its data-dshds-fixed-rail effect.
      if (desktopWidth) return null

      const desktop = document.documentElement.hasAttribute('data-platform')
      return h('div', { className: 'dshds-leading' },
        h('button', {
          type: 'button',
          className: 'dshds-leadingButton',
          'data-sidebar-opener': '',
          'aria-label': t('sidebar.expand'),
          title: t('sidebar.expand'),
          onClick: () => toggleSidebar(),
        }, h(RailIcon, { name: 'panel-left', size: 16 })),
        desktop && canStart ? h('button', {
          type: 'button',
          className: 'dshds-leadingButton',
          'aria-label': t('session.new.label'),
          title: t('session.new.label'),
          onClick: () => startSession(),
        }, h(RailIcon, { name: 'plus', size: 16 })) : null,
      )
    }

    const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]'
    const FOREGROUND = '[role="dialog"][aria-modal="true"], [data-menu-popup], [role="menu"]'

    /**
     * Narrow windows present the sidebar as a modal drawer. The host already
     * makes the rest of the frame inert; this layer supplies the matching
     * entry/return focus, Tab containment, and foreground-aware Escape close.
     */
    function useDrawerModal(rootRef, drawer, collapsed, onClose) {
      const closeRef = useRef(onClose)
      closeRef.current = onClose
      const previousFocus = useRef(null)

      useLayoutEffect(() => {
        const root = rootRef.current
        const open = drawer && !collapsed && root !== null
        if (!open) {
          const previous = previousFocus.current
          previousFocus.current = null
          if (previous instanceof HTMLElement && previous.isConnected
            && !previous.closest('[inert], [hidden]')) {
            previous.focus({ preventScroll: true })
          }
          return undefined
        }

        const document = root.ownerDocument
        const active = document.activeElement
        previousFocus.current = active instanceof HTMLElement ? active : null
        if (!root.contains(document.activeElement)) {
          const initial = root.querySelector('[data-modal-autofocus]')
            ?? root.querySelector(FOCUSABLE)
            ?? root
          if (initial instanceof HTMLElement) initial.focus({ preventScroll: true })
        }

        const onKeyDown = (event) => {
          if (event.defaultPrevented || event.isComposing || event.keyCode === 229
            || event.ctrlKey || event.altKey || event.metaKey) return
          const foreground = [...document.querySelectorAll(FOREGROUND)].at(-1)
          if (foreground !== undefined && foreground !== root) return

          if (event.key === 'Escape' && !event.shiftKey) {
            event.preventDefault()
            if (!event.repeat) closeRef.current()
            return
          }
          if (event.key !== 'Tab') return
          if (document.activeElement && document.activeElement.closest('[data-menu-popup], [role="menu"]')) return

          const items = [...root.querySelectorAll(FOCUSABLE)]
            .filter(item => !item.closest('[inert], [hidden]'))
          const first = items[0] ?? root
          const last = items[items.length - 1] ?? root
          const current = document.activeElement
          const atEdge = event.shiftKey ? current === first : current === last
          if (current === root || !root.contains(current) || atEdge) {
            event.preventDefault()
            ;(event.shiftKey ? last : first).focus()
          }
        }

        document.addEventListener('keydown', onKeyDown)
        return () => {
          document.removeEventListener('keydown', onKeyDown)
          const previous = previousFocus.current
          previousFocus.current = null
          if (previous instanceof HTMLElement && previous.isConnected
            && !previous.closest('[inert], [hidden]')) {
            previous.focus({ preventScroll: true })
          }
        }
      }, [rootRef, drawer, collapsed])
    }

    function DualSidebar({
      collapsed,
      drawer,
      usePanelInfo,
      useNav,
      useRemoteAccess,
      useMediaQuery,
      useShortcuts,
      renderSlot,
      renderFactorySlot,
      t,
      startSession,
      toggleSidebar,
      selectPanel,
    }) {
      const activePanelId = usePanelInfo(info => info.activePanelId)
      const nav = useNav(state => state) || { panels: [] }
      const panels = Array.isArray(nav.panels) ? nav.panels : []
      const canStart = typeof useRemoteAccess === 'function' ? useRemoteAccess('session/create') : true
      const darwin = document.documentElement.dataset.platform === 'darwin'
      const desktopWidth = typeof useMediaQuery === 'function' ? useMediaQuery('(min-width: 768px)') : true
      const newShortcut = typeof useShortcuts === 'function'
        ? useShortcuts(rows => rows.find(row => row.id === 'session.new'))
        : undefined
      const rootRef = useRef(null)
      useDrawerModal(rootRef, drawer, collapsed, toggleSidebar)

      // On desktop frames the host collapses the whole left column to the
      // rail; on macOS that column becomes zero-width and `shell.leading`
      // shows the same rail through PrimaryRail. Never leave a wide column
      // open while a non-Home panel is selected.
      useLayoutEffect(() => {
        if (desktopWidth && activePanelId !== null && !collapsed) toggleSidebar()
      }, [desktopWidth, activePanelId, collapsed, toggleSidebar])

      // macOS hiddenInset desktop: the host gives the column zero width. Render
      // the fixed rail from this slot (not shell.leading) so the sidebar
      // footer seats — settings/avatar and footer actions — stay available.
      // .dshds-fixedRail pins the rail to the viewport and escapes the
      // zero-width column's clip.
      if (darwin && !drawer && collapsed) {
        return h(PrimaryRail, {
          placement: 'fixed',
          collapsed: true,
          drawer: false,
          activePanelId,
          panels,
          t,
          selectPanel,
          onHome: () => {
            selectPanel(null)
            toggleSidebar()
          },
          onToggleSidebar: () => {
            if (activePanelId !== null) selectPanel(null)
            toggleSidebar()
          },
          renderSlot,
          renderFactorySlot,
        })
      }

      const rail = h(PrimaryRail, {
        placement: 'inline',
        collapsed,
        drawer,
        activePanelId,
        panels,
        t,
        selectPanel,
        onHome: () => {
          selectPanel(null)
          if (collapsed) toggleSidebar()
        },
        onToggleSidebar: () => toggleSidebar(),
        renderSlot,
        renderFactorySlot,
      })

      const newSessionButton = canStart ? h('button', {
        type: 'button',
        className: 'dshds-newSession',
        'aria-label': t('session.new.label'),
        'aria-keyshortcuts': newShortcut !== undefined ? newShortcut.aria : undefined,
        onClick: () => startSession(),
      },
      h('span', { className: 'dshds-newSessionLabelMask' },
        h('span', { className: 'dshds-newSessionContent' },
          h(NewChatIcon, { size: 14, weight: 'medium' }),
          h('span', { className: 'dshds-newSessionLabel' }, t('session.new')),
        ),
      ),
      newShortcut !== undefined && Array.isArray(newShortcut.keys) && newShortcut.keys.length > 0
        ? h('span', { className: 'dshds-newSessionShortcut', 'aria-hidden': 'true' },
          h(ShortcutKeys, { keys: newShortcut.keys }),
        )
        : null) : null

      const showSessionList = !collapsed && activePanelId === null
      const panel = !showSessionList ? null : h('section', {
        className: 'dshds-panel',
        'aria-label': t('sessions.label'),
      },
      newSessionButton === null ? null : h('div', { className: 'dshds-panelHeader' },
        h('div', { className: 'dshds-newSessionRow' },
          renderSlot('sidebar.session.action', { wide: true }, { children: newSessionButton }),
        ),
      ),
      h('div', { className: 'dshds-workspaceViewport', 'data-sidebar-scrollport': '' },
        renderSlot('sidebar.workspaces', {
          wide: true,
          expandSidebar: () => { if (collapsed) toggleSidebar() },
        }, { hookContext: SECTION_HOOK_CONTEXT }),
      ))

      return h('div', {
        ref: rootRef,
        className: cx('dshds-root', drawer && 'dshds-drawer'),
        role: drawer ? 'dialog' : undefined,
        'aria-modal': drawer ? true : undefined,
        'aria-label': drawer ? t('nav.label') : undefined,
        tabIndex: drawer ? -1 : undefined,
        'data-shortcut-modal': drawer && !collapsed ? 'sidebar' : undefined,
        'data-collapsed': collapsed ? '' : undefined,
        'data-sidebar-animating': undefined,
      },
      darwin ? h('div', { className: 'dshds-dragStrip', 'data-window-drag': '' }) : null,
      h('div', { className: 'dshds-body' }, rail, panel))
    }

    return {
      inject: ['slots', 'locale', 'layout', 'uiWorkspace', 'shortcuts'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICT), 'dsh-theme-chatgpt: dictionaries')
        const t = ctx.locale.bind(NS)

        // The session list (the sheet right of the 56px primary rail) opens at
        // 280px, so the host's sidebar column — rail + list — needs 336px.
        // The host only stores that column's width: collapsing it to hide the
        // list for a non-Home panel writes 0, and expanding again falls back
        // to its own SIDEBAR_DEFAULT (280 total → only 224px for the list).
        // Own the preference here instead: default the column to 336 once on
        // load, persist every width the user drags to, and re-apply that
        // width whenever the column expands again (Home ← a global panel).
        ctx.effect(() => {
          const RAIL_WIDTH = 56
          const DEFAULT_LIST_WIDTH = 280
          const DEFAULT_COLUMN_WIDTH = RAIL_WIDTH + DEFAULT_LIST_WIDTH
          // Below the host's auto-collapse breakpoint the column is a drawer
          // and the numeric preference is not what is on screen.
          const NARROW_BREAKPOINT = 1024
          const SIDEBAR_MIN = 264
          const SIDEBAR_MAX = 420
          const WIDTH_STORE_KEY = 'dsh-theme-chatgpt.sidebar-width'
          // The plugin was renamed from dsh-dual-sidebar; keep a width the
          // user dragged before the rename.
          const LEGACY_WIDTH_STORE_KEY = ['dsh', 'dual', 'sidebar'].join('-') + '.sidebar-width'
          const clamp = (px) => Math.max(SIDEBAR_MIN, Math.min(SIDEBAR_MAX, px))
          const readStored = () => {
            try {
              const raw = window.localStorage.getItem(WIDTH_STORE_KEY)
                ?? window.localStorage.getItem(LEGACY_WIDTH_STORE_KEY)
              const n = raw === null ? NaN : Number(raw)
              return Number.isFinite(n) && n >= SIDEBAR_MIN && n <= SIDEBAR_MAX ? n : null
            } catch { return null }
          }
          const writeStored = (px) => {
            try { window.localStorage.setItem(WIDTH_STORE_KEY, String(px)) } catch {}
          }
          let preferred = readStored() ?? DEFAULT_COLUMN_WIDTH
          let instance = null
          let unsubscribe = null
          let timer = null
          let tries = 0
          let disposed = false
          let lastWidth = null
          let lastPanel = null

          // A return to Home that did not come through our rail's Home button
          // (e.g. opening a session from a panel) leaves the column folded;
          // restore the remembered width once the current click handler is done.
          const restoreWhenHome = () => {
            if (disposed || instance === null) return
            try {
              const snap = instance.getSnapshot()
              if (snap.panelInfo.activePanelId !== null) return
              if (snap.layoutInfo.viewportWidth < NARROW_BREAKPOINT) return
              if (snap.layoutInfo.sidebar === 0) instance.actions.setSidebar(preferred)
            } catch {}
          }

          const onStoreChange = () => {
            const snap = instance.getSnapshot()
            const info = snap.layoutInfo
            const panel = snap.panelInfo.activePanelId
            const width = info.sidebar
            const prevWidth = lastWidth
            const prevPanel = lastPanel
            lastWidth = width
            lastPanel = panel
            if (info.viewportWidth < NARROW_BREAKPOINT) return
            if (width > 0) {
              // The host's toggleSidebar expansion lands on its own default
              // (280) rather than the remembered width — replace that value.
              if (prevWidth === 0 && width !== preferred) {
                instance.actions.setSidebar(preferred)
                return
              }
              // A positive width that changed on its own is the user dragging
              // the column border: remember it.
              if (width !== preferred) {
                preferred = clamp(width)
                writeStored(preferred)
              }
              return
            }
            if (prevPanel !== null && panel === null) {
              Promise.resolve().then(restoreWhenHome)
            }
          }

          const setup = () => {
            timer = null
            tries += 1
            try {
              const entry = ctx.slots.entries('root')[0]
              const store = entry === undefined ? undefined : entry.store
              if (store !== undefined && typeof store.create === 'function') instance = store.create()
            } catch {}
            if (instance === null) {
              if (tries < 20) timer = setTimeout(setup, 50)
              return
            }
            try {
              const snap = instance.getSnapshot()
              lastWidth = snap.layoutInfo.sidebar
              lastPanel = snap.panelInfo.activePanelId
              if (snap.layoutInfo.viewportWidth >= NARROW_BREAKPOINT && snap.layoutInfo.sidebar > 0
                && snap.layoutInfo.sidebar !== preferred) {
                instance.actions.setSidebar(preferred)
              }
              writeStored(preferred)
              lastWidth = instance.getSnapshot().layoutInfo.sidebar
              unsubscribe = instance.subscribe(onStoreChange)
            } catch {}
          }
          timer = setTimeout(setup, 0)
          return () => {
            disposed = true
            if (timer !== null) clearTimeout(timer)
            try { if (typeof unsubscribe === 'function') unsubscribe() } catch {}
          }
        }, 'dsh-theme-chatgpt: sidebar width preference')





        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-theme-chatgpt', '')
          style.textContent = CSS
          document.head.appendChild(style)
          return () => { style.remove() }
        }, 'dsh-theme-chatgpt: styles')

        const navState = createObservable({ panels: [] })

        const labelOf = (entry) => {
          const options = entry && entry.options ? entry.options : {}
          const raw = options.label
          try {
            if (typeof raw === 'function') {
              const value = raw()
              if (typeof value === 'string' && value.length > 0) return value
            } else if (typeof raw === 'string' && raw.length > 0) {
              return raw
            }
          } catch {}
          return typeof options.id === 'string' ? options.id : ''
        }

        const syncPanels = () => {
          let entries = []
          try {
            entries = typeof ctx.slots.entriesOfSlot === 'function'
              ? ctx.slots.entriesOfSlot('sidebar.panellist')
              : ctx.slots.entries('sidebar.panellist')
          } catch {}
          const panels = entries
            .map((entry, index) => ({
              id: entry && entry.options ? entry.options.id : undefined,
              order: entry && entry.options && typeof entry.options.order === 'number' ? entry.options.order : 0,
              label: labelOf(entry),
              index,
            }))
            .filter(panel => typeof panel.id === 'string' && panel.id.length > 0)
            .sort((a, b) => (a.order - b.order) || (a.index - b.index))
            .map(panel => ({ id: panel.id, label: panel.label }))
          const current = navState.getSnapshot()
          if (samePanels(current.panels, panels)) return
          navState.set({ ...current, panels })
        }

        ctx.effect(() => ctx.slots.subscribe('sidebar.panellist', syncPanels), 'dsh-theme-chatgpt: panel entries')
        ctx.effect(() => ctx.locale.subscribe(syncPanels), 'dsh-theme-chatgpt: panel labels')

        const startSession = (workspaceId) => { ctx.uiWorkspace.startSession(workspaceId) }
        const toggleSidebar = () => { ctx.layout.toggleSidebar() }
        const selectPanel = (id) => { ctx.layout.selectPanel(id) }
        const injectProps = () => ({
          startSession,
          toggleSidebar,
          selectPanel,
          hooks: { nav: navState, shortcuts: ctx.shortcuts.catalog },
        })

        ctx.slots.inject('shell.leading', () => ctx.slots.register({
          name: 'shell.leading',
          locale: NS,
          inject: () => ({
            startSession,
            toggleSidebar,
            selectPanel,
            hooks: { nav: navState },
          }),
        }, HeaderLeadingControls))

        ctx.slots.inject('sidebar', function* () {
          yield ctx.slots.registerFactory({
            name: 'sidebar.panel.icon',
            scope: 'root',
            inline: true,
            children: { 'sidebar.panellist': { kind: 'list', scope: 'root' } },
          }, PanelIconFactory)
          yield ctx.slots.registerFactory({
            name: 'sidebar.panel.trailing',
            scope: 'root',
            inline: true,
            children: { 'sidebar.panellist.trailing': { kind: 'list', scope: 'root', inline: true } },
          }, PanelTrailingFactory)
          yield ctx.slots.register({
            name: 'sidebar',
            locale: NS,
            inject: injectProps,
            children: {
              'sidebar.workspaces': { kind: 'single', scope: 'root', inject: SECTION_INJECT },
              'sidebar.settings': { kind: 'single', scope: 'root' },
              'sidebar.footer.action': { kind: 'list', scope: 'root' },
              'sidebar.session.action': { kind: 'hoc', scope: 'root' },
            },
          }, DualSidebar)
          syncPanels()
        })
      },
    }
  },
})
