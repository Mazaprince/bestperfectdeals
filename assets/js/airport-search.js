
// Type-to-search airport autocomplete (any city/airport worldwide).
(function(){
  var lang = window.AIRPORT_LANG || 'en';
  function norm(s){return (s||'').toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[\u064b-\u0652\u0640]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(^| )ال(?=[\u0621-\u064a])/g,'$1').trim();}
  // Country names (English) so typing a country (Egypt, Canada, Germany)
  // shows its airports, not only city/airport names.
  var regionNames=null;
  try{regionNames=new Intl.DisplayNames(['en'],{type:'region'});}catch(e){}
  var ALIAS={US:'USA America United States of America',GB:'UK Britain England Scotland Wales United Kingdom',
    AE:'UAE Emirates',KR:'South Korea',KP:'North Korea',NL:'Holland',CZ:'Czech Republic Czechia',
    RU:'Russia',VN:'Vietnam',IR:'Iran',SY:'Syria',LA:'Laos',BO:'Bolivia',VE:'Venezuela',
    TZ:'Tanzania',MD:'Moldova',BN:'Brunei',PS:'Palestine',TR:'Turkey Turkiye',CI:'Ivory Coast',
    CV:'Cape Verde',SZ:'Swaziland Eswatini',MK:'Macedonia North Macedonia',BA:'Bosnia',
    DO:'Dominican Republic',TT:'Trinidad',AG:'Antigua',KN:'Saint Kitts',LC:'Saint Lucia',
    VC:'Saint Vincent',ST:'Sao Tome',FM:'Micronesia',MH:'Marshall Islands',SB:'Solomon Islands'};
  function countryName(cc){
    if(regionNames){try{var n=regionNames.of(cc);if(n&&n!==cc)return n;}catch(e){}}
    return cc;}
  // Major airports first when a whole country matches.
  var MAJOR=('CAI HBE HRG SSH LXR ASW RMF GZA SPX ALY '+
    'YYZ YVR YUL YYC YEG YOW YWG YHZ '+
    'CDG ORY NCE LYS MRS TLS BOD NTE '+
    'FRA MUC BER HAM DUS CGN STR '+
    'LHR LGW STN MAN EDI BHX GLA '+
    'JFK LAX ORD ATL DFW DEN SFO MIA MCO SEA LAS BOS EWR IAH PHX '+
    'DXB AUH SHJ DOH RUH JED DMM KWI MCT BAH '+
    'SYD MEL BNE PER ADL AKL WLG CHC '+
    'MAD BCN LIS OPO FCO MXP VCE AMS BRU ZRH GVA VIE PRG WAW BUD ATH IST '+
    'HND NRT ICN PEK PVG HKG SIN BKK KUL DEL BOM BLR HYD MAA').split(' ');
  var RANK={}; MAJOR.forEach(function(c,i){RANK[c]=i;});
  var DATA=(window.AIRPORTS||[]).map(function(r){
    var country=countryName(r[3]);
    return {code:r[0],en:r[1],ar:r[2],cc:r[3],country:country,
      // English-only labels (Mohamed, 2026-12-08): Airport name (CODE) only, no Arabic
      label:r[1]+' ('+r[0]+')',
      rank:(r[0] in RANK)?RANK[r[0]]:9999,
      hay:norm(r[0]+' '+r[1]+' '+r[2]+' '+r[3]+' '+country+' '+(ALIAS[r[3]]||'')+' '+(r[4]||'')),
      countryNorm:norm(country+' '+(ALIAS[r[3]]||'')),
      name:norm(r[1]+' '+r[2]+' '+(r[4]||''))};});
  window.AIRPORT_BY_CODE={}; DATA.forEach(function(d){window.AIRPORT_BY_CODE[d.code]=d;});
  function search(q){
    q=norm(q); if(q.length<2) return [];
    var scored=[];
    for(var i=0;i<DATA.length;i++){var d=DATA[i],s=-1;
      if((' '+d.countryNorm+' ').indexOf(' '+q+' ')>=0)s=0;
      else if(d.code.toLowerCase()===q)s=0;
      else if(d.name.indexOf(q)===0)s=2;
      else if(d.countryNorm.indexOf(q)===0||
              (' '+d.countryNorm).indexOf(' '+q)>=0)s=2;
      else if((' '+d.name).indexOf(' '+q)>=0)s=3;
      else if(d.hay.indexOf(q)>=0)s=4;
      if(s>=0)scored.push([s,d]);}
    if(!scored.length){var sq=q.replace(/ /g,'');
      for(var j=0;j<DATA.length;j++){if(DATA[j].hay.replace(/ /g,'').indexOf(sq)>=0)scored.push([4,DATA[j]]);}}
    scored.sort(function(a,b){return a[0]-b[0]||a[1].rank-b[1].rank||a[1].label.length-b[1].label.length;});
    return scored.slice(0,8).map(function(x){return x[1];});
  }
  window.airportSearch=search;
  window.setupAirportInput=function(input,hidden,list){
    if(!input||!hidden||!list)return;
    var items=[],active=-1,saved=input.value;
    function close(){list.style.display='none';list.innerHTML='';items=[];active=-1;}
    function pick(d){hidden.value=d.code;input.value=d.label;saved=d.label;close();}
    input._pickAirport=pick;
    function render(){
      var q=input.value.replace(/\([A-Z]{3}\)[^)]*$/,'').trim();
      // Short/empty query: show popular airports instead of searching the
      // pre-filled label (which matched only itself — one lonely choice).
      items=q.length<2?['MCO','CAI','JFK','LHR','DXB','CDG','FRA','YYZ']
        .map(function(c){return window.AIRPORT_BY_CODE[c];}).filter(Boolean):search(q);
      active=items.length?0:-1;
      if(!items.length){close();return;}
      list.innerHTML='';
      items.forEach(function(d,i){
        var div=document.createElement('div');
        div.textContent=d.label; div.setAttribute('role','option');
        div.style.cssText='padding:10px 12px;cursor:pointer;border-bottom:1px solid rgba(128,128,128,.25);'+(i===active?'background:rgba(20,80,140,.18);font-weight:700':'');
        div.addEventListener('mousedown',function(e){e.preventDefault();pick(d);});
        list.appendChild(div);});
      list.style.display='block';
    }
    input.addEventListener('input',function(){hidden.value='';render();});
    // On focus, clear the pre-filled label so typing starts fresh (any
    // airport worldwide); restore it on blur if nothing new was chosen.
    input.addEventListener('focus',function(){saved=input.value;input.value='';render();});
    input.addEventListener('blur',function(){setTimeout(function(){
      if(!input.value&&hidden.value)input.value=saved;close();},150);});
    input.addEventListener('keydown',function(e){
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
        if(!items.length){render();return;}
        active=(active+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;renderKeep();}
      else if(e.key==='Enter'&&items.length&&active>=0){e.preventDefault();pick(items[active]);}
      else if(e.key==='Escape'){close();}
    });
    function renderKeep(){Array.prototype.forEach.call(list.children,function(el,i){
      el.style.background=i===active?'rgba(20,80,140,.18)':'';
      el.style.fontWeight=i===active?'700':'';});}
  };
  // Resolve typed text to a code on submit if user didn't click a suggestion.
  window.resolveAirport=function(input,hidden){
    if(hidden.value)return hidden.value;
    var m=input.value.match(/\(([A-Za-z]{3})\)/);
    if(m&&window.AIRPORT_BY_CODE[m[1].toUpperCase()]){hidden.value=m[1].toUpperCase();return hidden.value;}
    var r=search(input.value);
    if(r.length){hidden.value=r[0].code;input.value=r[0].label;return r[0].code;}
    return '';
  };
})();
