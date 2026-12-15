/* Offline ranking only. No network, DOM, storage or cloud callbacks. */
(function(exports) {
  'use strict';
  const norm = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9\u0400-\u9fff]+/g,' ').trim();
  const tags = {
    'sci fi': ['sci fi','science fiction','sci-fi','ciencia ficcion','futuristic'],
    thriller:['thriller','suspenso','psychological'], drama:['drama','prestige'],
    comedy:['comedy','comedia','satire'], action:['action','accion','marvel','superhero','adventure'],
    mystery:['mystery','misterio','crime'], fantasy:['fantasy','fantasia'],
    history:['history','historical','historia','period']
  };
  function genres(value) {
    const s = ' '+norm(value)+' ';
    return Object.keys(tags).filter(t => tags[t].some(k => s.includes(' '+norm(k)+' ')));
  }
  function rank(catalog, records, prefs, provider) {
    const weights = Object.create(null), platforms = Object.create(null);
    const seen = new Set(), exact = new Map();
    const key = o => o.appId+'|'+norm(o.title);
    for(const c of catalog) exact.set(key(c), c);
    function add(desc, points) {
      for(const t of genres(desc)) weights[t]=(weights[t]||0)+points;
    }
    for(const s of prefs.likes || []) {
      add(s, 3);
      for(const c of catalog) if(norm(c.title)===norm(s)) add(c.stats, 4);
    }
    for(const s of prefs.dislikes || []) add(s, -6);
    const recent=[];
    records.forEach((r,i) => {
      if(!r || !r.appId || !norm(r.title) || seen.has(key(r))) return;
      seen.add(key(r));
      const hit=exact.get(key(r)), w=(r.played ? 6 : 2)/(1+i/5);
      add([r.genre,hit?.stats].join(' '),w);
      platforms[r.appId]=(platforms[r.appId]||0)+w;
      if(provider===r.appId) recent.push({...r,match:hit || null});
    });
    const picks=catalog.filter(c=>(!provider || c.appId===provider) && !seen.has(key(c)) &&
      !(prefs.dislikes||[]).some(d=>norm(c.title)===norm(d) || norm(c.platform)===norm(d)));
    const score=c=>genres(c.stats).reduce((a,t)=>a+(weights[t]||0),0)
      + Math.min(4,platforms[c.appId]||0)
      + (prefs.likes||[]).reduce((a,v)=>a+(norm(v)===norm(c.title)?7:norm(v)===norm(c.platform)?2:0),0);
    picks.sort((a,b)=>score(b)-score(a));
    if(provider) return {recent,picks};
    const counts={}, first=[],rest=[];
    for(const c of picks) {
      counts[c.appId]=(counts[c.appId]||0)+1;
      (counts[c.appId]<=2?first:rest).push(c);
    }
    return {recent,picks:first.concat(rest)};
  }
  Object.assign(exports,{rank,norm,genres});
})(typeof module==='object' ? module.exports : window.LocalPicks={});
