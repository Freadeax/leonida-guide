/* GTADB-Spielwelt, X nach Osten, Y nach Norden. Keine GPS- oder Höhenwerte. */
"use strict";
globalThis.LeonidaXY = (() => {
  const limits = [-12000, -11000, 6000, 12000];
  const [west,south,east,north] = limits;
  const valid = ([x,y]) => Number.isFinite(x) && Number.isFinite(y) &&
    x >= west && x < east && y >= south && y < north;
  const rounded = p => p.map(n => Math.round(n) || 0);
  const cell = ([x,y]) => valid([x,y]) ?
    String.fromCharCode(65 + Math.floor((x-west)/1000)) + String(north/1000-Math.floor(y/1000)).padStart(2,"0") : "—";
  const label = p => cell(p) + "  ·  X " + p[0] + "  Y " + p[1];
  function parse(raw) {
    const s = raw.trim().replace(/−/g,"-");
    const grid = /^([a-r])0?([1-9]|1\d|2[0-3])$/i.exec(s);
    if (grid) return {p:[west+(grid[1].toUpperCase().charCodeAt(0)-65)*1000+500,north-Number(grid[2])*1000+500],z:4,grid:true};
    const m = /^(?:https:\/\/map\.gtadb\.org\/)?#VI,([+-]?\d+),([+-]?\d+)(?:,(\d+(?:\.\d+)?))?$/i.exec(s) ||
      /^(?:x\s*[:=]?\s*)?([+-]?\d+(?:\.\d+)?)(?:\s*[,;·/]\s*|\s+)(?:y\s*[:=]?\s*)?([+-]?\d+(?:\.\d+)?)$/i.exec(s);
    if (!m) return null;
    const p = rounded([Number(m[1]), Number(m[2])]);
    return valid(p) ? {p,z:Math.min(8,Number(m[3] ?? 5))} : {error:true};
  }
  const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
  const bearing = (a,b) => distance(a,b) ? Math.round(Math.atan2(b[0]-a[0], b[1]-a[1])*180/Math.PI+360)%360 : null;
  const scale = 1/32, offset = 512;
  const crs = L => L.extend({}, L.CRS.Simple, {transformation:new L.Transformation(scale,offset,-scale,offset)});
  const point = ({lng,lat}) => rounded([lng,lat]);
  return Object.freeze({limits:Object.freeze(limits),valid,rounded,cell,label,parse,distance,bearing,crs,point});
})();
