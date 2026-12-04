// Markup of the Vector page (static: data is added by graph.js through esc()/textContent)
import { tr } from './i18n.js';
const I = (d, s = 15) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICON = {
  left: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>'),
  right: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>'),
  reload: I('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
  palette: I('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
  zones: I('<circle cx="8.5" cy="9" r="5.5"/><circle cx="15.5" cy="15" r="5.5"/>'),
  flow: I('<path d="M3 8c3-3 6 3 9 0s6 3 9 0"/><path d="M3 16c3-3 6 3 9 0s6 3 9 0"/>'),
  minus: I('<path d="M5 12h14"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'),
  fit: I('<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>', 12),
  closeL: I('<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>', 15),
  closeR: I('<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>', 15),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 14),
  play: '<svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg>',
  pause: '<svg width="12" height="12" viewBox="0 0 12 12"><rect x="2.5" y="2" width="2.6" height="8" fill="currentColor"/><rect x="7" y="2" width="2.6" height="8" fill="currentColor"/></svg>',
};
export const html = () => `
<aside id="left"><div class="pad">
  <div class="toprow"><div class="search">${ICON.search}<input id="q" placeholder="${tr('Search…   /')}" autocomplete="off"><div id="results"></div></div><button class="pclose" id="closeLeft" title="${tr('Close the panel  [')}">${ICON.closeL}</button></div>
  <h2>${tr('View')}</h2>
  <div class="seg" id="mode"><div class="pill"></div><button data-m="global" class="on">${tr('Map')}</button><button data-m="local">${tr('Around')}</button><button data-m="health">${tr('Health')}</button></div>
  <div class="hint" id="modeHint"></div>
  <div id="depthBox" style="display:none;margin-top:8px"><div class="hint" style="margin:0 0 2px">${tr('Distance:')} <b id="dv">2</b> ${tr('hop(s)')}</div><input id="depth" type="range" min="1" max="3" value="2"></div>
  <h2>${tr('Projects')} <span class="x" id="allp">${tr('all')}</span></h2><div class="projlist" id="projs"></div>
  <h2>${tr('Items')}</h2><div id="kinds"></div>
  <h2>${tr('Links')}</h2><div id="ekinds"></div>
  <h2>${tr('Options')}</h2>
  <label class="ck"><input type="checkbox" id="crons" checked> ${tr('Sessions of agents and scheduled jobs')}</label>
</div></aside>
<main>
  <canvas id="cv"></canvas>
  <div class="float" id="top">
    <div class="tools glass"><button id="tgLeft" title="${tr('Left panel  [')}">${ICON.left}</button></div>
    <div id="badges" style="display:flex;gap:6px"></div>
    <div class="tools glass r">
      <button id="colBtn" title="${tr('Colour of the items')}">${ICON.palette}<span>${tr('By type')}</span></button>
      <button id="grpBtn" class="on" title="${tr('Project zones')}">${ICON.zones}<span>${tr('Zones')}</span></button>
      <button id="animBtn" class="on" title="${tr('Flow on the hovered links')}">${ICON.flow}<span>${tr('Flow')}</span></button>
      <div class="sep"></div>
      <button id="zo" title="${tr('Zoom out')}">${ICON.minus}</button><button id="zi" title="${tr('Zoom in')}">${ICON.plus}</button><button id="fitBtn" title="${tr('Show everything')}">${ICON.fit}</button>
      <div class="sep"></div>
      <button id="reload" title="${tr('Recompute the map')}">${ICON.reload}</button>
      <button id="tgRight" title="${tr('Right panel  ]')}">${ICON.right}</button>
    </div></div>
  <div id="tip"></div>
  <div class="float glass" id="timeline">
    <button id="play" title="${tr('Replay the activity')}">${ICON.play}</button>
    <div class="tlhead"><span>${tr('New sessions')}</span><b id="tlr"></b><span class="tlhint">${tr('click: up to that day · double-click: all')}</span><div class="period" id="period"><button data-d="21">${tr('21 d')}</button><button data-d="60">${tr('2 months')}</button><button data-d="0">${tr('All')}</button></div></div>
    <div id="bars"></div>
  </div>
</main>
<aside id="side"><div class="pad"><button class="pclose" id="closeRight" title="${tr('Close the panel  ]')}">${ICON.closeR}</button><div id="info"></div></div></aside>
`;
