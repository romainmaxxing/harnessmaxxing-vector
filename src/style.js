// Styles of the Graphe page, scoped under .gv. Colours come from the app's theme variables (light and dark).
export const CSS = `
.gv{--bg:var(--background);--panel:var(--background);--card:var(--muted);--line:var(--border);--mute:var(--muted-foreground);--txt:var(--foreground);--acc:var(--primary);--hov:var(--accent);--pop:var(--popover);--bad:var(--destructive,#ef4444);--r:10px;
  --lw:244px;--rw:336px;
  position:relative;display:grid;grid-template-columns:var(--lw) minmax(0,1fr) var(--rw);height:640px;overflow:hidden;
  color:var(--txt);font-size:13px;line-height:1.45;-webkit-font-smoothing:antialiased;
  transition:grid-template-columns .26s cubic-bezier(.2,.8,.2,1)}
.gv.no-left{--lw:0px}.gv.no-right{--rw:0px}
.gv *{box-sizing:border-box}
.gv button{font:inherit;color:inherit}
.gv aside{background:var(--panel);overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent;min-width:0}
.gv #left{border-right:1px solid var(--line)}.gv #side{border-left:1px solid var(--line)}
.gv .pad{padding:14px 14px 18px;width:var(--w);transition:opacity .2s}
.gv #left .pad{--w:244px}.gv #side .pad{--w:336px;padding:16px 16px 20px}
.gv.no-left #left .pad,.gv.no-right #side .pad{opacity:0;pointer-events:none}
.gv.no-left #left{border-right-color:transparent}.gv.no-right #side{border-left-color:transparent}
.gv h2{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);margin:18px 0 7px;font-weight:600;display:flex;align-items:center;gap:6px}
.gv h2 .x{margin-left:auto;text-transform:none;letter-spacing:0;font-weight:500;cursor:pointer;color:var(--mute)}.gv h2 .x:hover{color:var(--txt)}
.gv .search{position:relative}
.gv .search input{width:100%;background:var(--card);border:1px solid var(--line);color:var(--txt);border-radius:9px;padding:7px 10px 7px 30px;font:inherit;outline:none;transition:border-color .2s,box-shadow .2s}
.gv .search input:focus{border-color:color-mix(in oklch,var(--acc) 60%,transparent);box-shadow:0 0 0 3px color-mix(in oklch,var(--acc) 18%,transparent)}
.gv .search>svg{position:absolute;left:10px;top:9px;color:var(--mute)}
.gv #results{position:absolute;left:0;right:0;top:calc(100% + 4px);background:var(--pop);border:1px solid var(--line);border-radius:10px;padding:4px;z-index:5;display:none;box-shadow:0 12px 30px rgb(0 0 0/.25)}
.gv #results a{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:7px;cursor:pointer;font-size:12px;white-space:nowrap;overflow:hidden}
.gv #results a.on,.gv #results a:hover{background:var(--hov)}
.gv #results small{color:var(--mute);margin-left:auto;overflow:hidden;text-overflow:ellipsis}
.gv .seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px;position:relative}
.gv .seg button{background:none;border:0;color:var(--mute);padding:5px 4px;border-radius:7px;cursor:pointer;font-size:12px;position:relative;z-index:1;transition:color .2s}
.gv .seg button.on{color:var(--txt);font-weight:550}
.gv .seg .pill{position:absolute;top:3px;bottom:3px;border-radius:7px;background:var(--bg);transition:left .28s cubic-bezier(.3,1.3,.5,1),width .28s;box-shadow:0 1px 2px rgb(0 0 0/.12),inset 0 0 0 1px var(--line)}
.gv .hint{font-size:11px;color:var(--mute);margin-top:7px;line-height:1.4}
.gv .row{display:flex;align-items:center;gap:9px;padding:4px 7px;border-radius:8px;cursor:pointer;user-select:none;transition:background .15s,opacity .2s;font-size:12.5px}
.gv .row:hover{background:var(--hov)}.gv .row.off{opacity:.35}
.gv .row .n{margin-left:auto;color:var(--mute);font-variant-numeric:tabular-nums;font-size:11.5px}
.gv .row svg{flex:none}
.gv .sw{width:9px;height:9px;border-radius:3px;flex:none;display:inline-block}
.gv .projlist{max-height:230px;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.gv .line{width:18px;height:0;border-top:2px solid;flex:none}
.gv input[type=range]{width:100%;accent-color:var(--acc)}
.gv .ck{display:flex;gap:8px;align-items:center;font-size:12px;margin:6px 0;cursor:pointer}
.gv .ck input{accent-color:var(--acc)}
.gv main{position:relative;overflow:hidden;min-width:0;background:radial-gradient(ellipse at 50% 40%,color-mix(in oklch,var(--foreground) 3%,var(--background)) 0%,var(--background) 75%)}
.gv canvas{display:block;width:100%;height:100%;cursor:default;touch-action:none}
.gv .float{position:absolute;display:flex;gap:6px;align-items:center}
.gv #top{left:12px;top:10px;right:12px;pointer-events:none}
.gv #top>*{pointer-events:auto}
.gv .glass{background:color-mix(in oklch,var(--popover) 82%,transparent);border:1px solid var(--line);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 1px 3px rgb(0 0 0/.08)}
.gv .badge{border-radius:999px;padding:4px 11px;font-size:11.5px;color:var(--mute);display:flex;gap:6px;align-items:center;white-space:nowrap}
.gv .badge b{color:var(--txt);font-variant-numeric:tabular-nums}.gv .badge.red{border-color:color-mix(in oklch,var(--bad) 45%,transparent)}.gv .badge.red b{color:var(--bad)}
.gv .badge .close{cursor:pointer;opacity:.6;display:grid}.gv .badge .close:hover{opacity:1}
.gv .tools{border-radius:11px;padding:3px;display:flex;gap:2px}
.gv .tools.r{margin-left:auto}
.gv .tools button{background:none;border:0;border-radius:8px;height:28px;min-width:28px;padding:0 7px;cursor:pointer;color:var(--mute);font-size:12px;display:flex;align-items:center;justify-content:center;gap:5px;transition:background .15s,color .15s}
.gv .tools button:hover{background:var(--hov);color:var(--txt)}.gv .tools button.on{color:var(--txt);background:var(--hov)}
.gv .tools .sep{width:1px;background:var(--line);margin:4px 2px}
.gv .tools button.spin svg{animation:gvspin .8s linear infinite}@keyframes gvspin{to{transform:rotate(360deg)}}
.gv #tip{position:absolute;pointer-events:none;background:var(--pop);border:1px solid var(--line);border-radius:11px;padding:9px 11px;font-size:12px;max-width:300px;box-shadow:0 12px 32px rgb(0 0 0/.22);opacity:0;transform:translateY(4px) scale(.98);transition:opacity .14s,transform .14s;z-index:4}
.gv #tip.show{opacity:1;transform:none}
.gv #tip .t{display:flex;gap:8px;align-items:center;font-weight:600}
.gv #tip .k{color:var(--mute);font-size:11px;margin-top:2px}
.gv #tip .e{color:var(--mute);font-size:11.5px;margin-top:6px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}
.gv #tip .f{color:var(--bad);font-size:11.5px;margin-top:6px}
.gv #timeline{left:12px;right:12px;bottom:10px;border-radius:13px;padding:8px 12px 7px;display:grid;grid-template-columns:auto 1fr;gap:4px 12px}
.gv #play{grid-row:span 2;width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--card);cursor:pointer;display:grid;place-items:center;align-self:center;transition:background .2s,transform .15s;color:var(--txt)}
.gv #play:hover{background:var(--hov);transform:scale(1.06)}
.gv .tlhead{display:flex;font-size:11px;color:var(--mute);gap:8px}.gv .tlhead b{color:var(--txt);font-weight:600}
.gv #bars{display:flex;align-items:flex-end;gap:3px;height:32px;cursor:pointer;position:relative;margin-bottom:10px}
.gv #bars div{flex:1;border-radius:3px 3px 1px 1px;background:color-mix(in oklch,#10b981 22%,transparent);transition:background .25s,height .4s;min-height:2px;position:relative}
.gv #bars div.in{background:linear-gradient(#34d399,#059669)}
.gv #bars div:hover{outline:1px solid #34d39999}
.gv #bars div span{position:absolute;bottom:-13px;left:50%;transform:translateX(-50%);font-size:9px;color:var(--mute);white-space:nowrap}
.gv .stats{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gv .stat{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:9px 11px}
.gv .stat b{font-size:19px;letter-spacing:-.02em;display:block;font-variant-numeric:tabular-nums}.gv .stat span{font-size:11px;color:var(--mute)}
.gv .legend{display:grid;gap:7px}
.gv .legend div{display:flex;gap:10px;align-items:center;font-size:12px}.gv .legend small{color:var(--mute);display:block;font-size:11px}
.gv .head{display:flex;gap:12px;align-items:flex-start}
.gv .head .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;border:1px solid var(--line)}
.gv .head h1{font-size:15px;margin:0;line-height:1.25;word-break:break-word;letter-spacing:-.01em;font-weight:650}
.gv .crumb{font-size:11.5px;color:var(--mute);margin-top:3px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.gv .crumb a{color:var(--mute);cursor:pointer;text-decoration:none}.gv .crumb a:hover{color:var(--txt)}
.gv .kbadge{display:inline-block;font-size:10.5px;padding:2px 7px;border-radius:999px;margin-top:7px;border:1px solid}
.gv .excerpt{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:10px 12px;font-size:12px;white-space:pre-line;max-height:170px;overflow:auto;margin-top:12px;line-height:1.5;scrollbar-width:thin}
.gv .excerpt.q{font-style:italic}
.gv .chips{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap}
.gv .chips span{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:3px 8px;font-size:11.5px;color:var(--mute)}.gv .chips b{color:var(--txt)}
.gv .list{display:flex;flex-direction:column;gap:1px}
.gv .list a{color:var(--txt);text-decoration:none;padding:4px 7px;border-radius:8px;display:flex;gap:9px;align-items:center;font-size:12px;cursor:pointer;min-width:0;transition:background .12s}
.gv .list a:hover{background:var(--hov)}
.gv .list .l{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.gv .list .l small{color:var(--mute);margin-left:5px}
.gv .list em{color:var(--mute);font-style:normal;margin-left:auto;font-size:10.5px;flex:none;padding-left:6px}
.gv .btns{display:flex;gap:6px;flex-wrap:wrap;margin-top:16px}
.gv .flag{background:color-mix(in oklch,var(--bad) 10%,transparent);border:1px solid color-mix(in oklch,var(--bad) 35%,transparent);border-radius:var(--r);padding:8px 10px;color:var(--bad);font-size:12px;margin-top:12px}
.gv .fade{animation:gvfade .28s ease}@keyframes gvfade{from{opacity:0;transform:translateX(6px)}to{opacity:1;transform:none}}
.gv code{font-size:11px;background:var(--card);padding:1px 4px;border-radius:4px}
.gv.gv-wait{grid-template-columns:1fr!important;grid-template-rows:none!important}.gv-wait{display:grid;place-items:center;align-content:center;gap:10px;color:var(--muted-foreground);font-size:13px}
.gv-wait .gv-ld{width:150px;height:100px}.gv-ld line{stroke:var(--primary);stroke-opacity:.5;stroke-width:1.3;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:gvdraw 3s ease-in-out infinite}.gv-ld circle{fill:var(--muted-foreground);opacity:0;transform-box:fill-box;transform-origin:center;animation:gvpop 3s ease-out infinite}.gv-ld circle.p{fill:var(--primary)}.gv-ld circle.hub{fill:var(--primary);opacity:1;animation:gvhub 3s ease-in-out infinite}@keyframes gvdraw{0%{stroke-dashoffset:1;opacity:0}12%{opacity:1}45%,78%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}@keyframes gvpop{0%{opacity:0;transform:scale(.3)}22%,78%{opacity:.85;transform:none}100%{opacity:0;transform:scale(.7)}}@keyframes gvhub{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}.gv-wait .step{min-height:18px;transition:opacity .25s}.gv-wait .step.out{opacity:0}.gv-wait .sub{font-size:11.5px;opacity:.7;margin-top:-4px}.gv .gv-busy{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 20px 12px;border-radius:14px;font-size:12.5px;color:var(--muted-foreground);pointer-events:none;animation:gvfadein .2s ease}.gv .gv-busy .gv-ld{width:96px;height:64px}.gv.gv-loading canvas{opacity:.45;filter:saturate(.6);transition:opacity .25s,filter .25s}@keyframes gvfadein{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.gv-ld line,.gv-ld circle{animation:none!important;opacity:.85;stroke-dashoffset:0}.gv .gv-busy{animation:none}}
@media (max-width:1180px){.gv{--lw:220px;--rw:290px}.gv #left .pad{--w:220px}.gv #side .pad{--w:290px}}
@media (max-width:760px){
.gv{grid-template-columns:minmax(0,1fr)}
.gv main{grid-column:1;grid-row:1}
.gv aside{position:absolute;top:0;bottom:0;z-index:20;transition:transform .26s cubic-bezier(.2,.8,.2,1),box-shadow .26s;box-shadow:0 10px 40px rgb(0 0 0/.3)}
.gv #left{left:0;width:min(86%,300px)}.gv #side{right:0;width:min(92%,380px)}
.gv.no-left #left{transform:translateX(-102%);box-shadow:none}.gv.no-right #side{transform:translateX(102%);box-shadow:none}
.gv #left .pad,.gv #side .pad{--w:100%}
.gv #top{left:8px;right:8px;top:8px;flex-wrap:wrap}
.gv #badges{order:3;width:100%;overflow-x:auto;scrollbar-width:none}
.gv .tools button{height:34px;min-width:34px}.gv .tools button span{display:none}
.gv #timeline{left:8px;right:8px;bottom:8px;padding:6px 9px 5px;gap:3px 8px}
.gv .tlhead>span:first-child{display:none}
.gv #bars{height:24px;gap:2px}.gv #bars div span{display:none}
.gv #tip{display:none}
.gv .row,.gv .list a,.gv .ck{min-height:34px}
.gv .pclose{width:36px;height:36px}
}
@media (prefers-reduced-motion:reduce){.gv,.gv *{animation:none!important;transition:none!important}}
`;
export const EXTRA = `
.gv .toprow{display:flex;gap:6px;align-items:center}.gv .toprow .search{flex:1;min-width:0}
.gv .pclose{flex:none;width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--mute);display:grid;place-items:center;cursor:pointer;transition:color .15s,background .15s}
.gv .pclose:hover{color:var(--txt);background:var(--hov)}
.gv #side .pad{position:relative}.gv #side .pclose{position:absolute;top:12px;right:12px;width:28px;height:28px;z-index:2}
.gv #side .head{padding-right:34px}
.gv .tlhead{align-items:center}.gv .tlhint{margin-left:auto}
.gv .period{display:flex;gap:2px;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:2px}
.gv .period button{background:none;border:0;border-radius:6px;padding:1px 8px;font-size:11px;color:var(--mute);cursor:pointer}
.gv .period button:hover{color:var(--txt)}.gv .period button.on{background:var(--bg);color:var(--txt);box-shadow:inset 0 0 0 1px var(--line)}
@media (max-width:1300px){.gv .tlhint{display:none}.gv .period{margin-left:auto}}
`;
