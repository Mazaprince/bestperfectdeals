
// Type-to-search airport autocomplete (any city/airport worldwide).
(function(){
  var lang = window.AIRPORT_LANG || 'en';
  function norm(s){return (s||'').toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[\u064b-\u0652\u0640]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(^| )ال(?=[\u0621-\u064a])/g,'$1').trim();}
  // Country names (English) so typing a country (Egypt, Canada, Germany)
  // shows its airports, not only city/airport names.
  var COUNTRY_NAMES={"AB":["AB","AB"],"AE":["United Arab Emirates","الإمارات العربية المتحدة"],"AF":["Afghanistan","أفغانستان"],"AG":["Antigua & Barbuda","أنتيغوا وبربودا"],"AI":["Anguilla","أنغويلا"],"AL":["Albania","ألبانيا"],"AM":["Armenia","أرمينيا"],"AO":["Angola","أنغولا"],"AR":["Argentina","الأرجنتين"],"AS":["American Samoa","ساموا الأمريكية"],"AT":["Austria","النمسا"],"AU":["Australia","أستراليا"],"AW":["Aruba","أروبا"],"AX":["Åland Islands","جزر آلاند"],"AZ":["Azerbaijan","أذربيجان"],"BA":["Bosnia & Herzegovina","البوسنة والهرسك"],"BB":["Barbados","بربادوس"],"BD":["Bangladesh","بنغلاديش"],"BE":["Belgium","بلجيكا"],"BF":["Burkina Faso","بوركينا فاسو"],"BG":["Bulgaria","بلغاريا"],"BH":["Bahrain","البحرين"],"BI":["Burundi","بوروندي"],"BJ":["Benin","بنين"],"BM":["Bermuda","برمودا"],"BN":["Brunei","بروناي"],"BO":["Bolivia","بوليفيا"],"BQ":["Caribbean Netherlands","هولندا الكاريبية"],"BR":["Brazil","البرازيل"],"BS":["Bahamas","جزر البهاما"],"BT":["Bhutan","بوتان"],"BW":["Botswana","بوتسوانا"],"BY":["Belarus","بيلاروس"],"BZ":["Belize","بليز"],"CA":["Canada","كندا"],"CC":["Cocos (Keeling) Islands","جزر كوكوس (كيلينغ)"],"CD":["Congo - Kinshasa","الكونغو - كينشاسا"],"CF":["Central African Republic","جمهورية أفريقيا الوسطى"],"CG":["Congo - Brazzaville","الكونغو - برازافيل"],"CH":["Switzerland","سويسرا"],"CI":["Côte d’Ivoire","ساحل العاج"],"CK":["Cook Islands","جزر كوك"],"CL":["Chile","تشيلي"],"CM":["Cameroon","الكاميرون"],"CN":["China","الصين"],"CO":["Colombia","كولومبيا"],"CR":["Costa Rica","كوستاريكا"],"CU":["Cuba","كوبا"],"CV":["Cape Verde","الرأس الأخضر"],"CW":["Curaçao","كوراساو"],"CX":["Christmas Island","جزيرة كريسماس"],"CY":["Cyprus","قبرص"],"CZ":["Czechia","التشيك"],"DE":["Germany","ألمانيا"],"DJ":["Djibouti","جيبوتي"],"DK":["Denmark","الدانمرك"],"DM":["Dominica","دومينيكا"],"DO":["Dominican Republic","جمهورية الدومينيكان"],"DZ":["Algeria","الجزائر"],"EC":["Ecuador","الإكوادور"],"EE":["Estonia","إستونيا"],"EG":["Egypt","مصر"],"EH":["Western Sahara","الصحراء الغربية"],"ER":["Eritrea","إريتريا"],"ES":["Spain","إسبانيا"],"ET":["Ethiopia","إثيوبيا"],"FI":["Finland","فنلندا"],"FJ":["Fiji","فيجي"],"FK":["Falkland Islands","جزر فوكلاند"],"FM":["Micronesia","ميكرونيزيا"],"FO":["Faroe Islands","جزر فارو"],"FR":["France","فرنسا"],"GA":["Gabon","الغابون"],"GB":["United Kingdom","المملكة المتحدة"],"GD":["Grenada","غرينادا"],"GE":["Georgia","جورجيا"],"GF":["French Guiana","غويانا الفرنسية"],"GG":["Guernsey","غيرنزي"],"GH":["Ghana","غانا"],"GI":["Gibraltar","جبل طارق"],"GL":["Greenland","غرينلاند"],"GM":["Gambia","غامبيا"],"GN":["Guinea","غينيا"],"GP":["Guadeloupe","غوادلوب"],"GQ":["Equatorial Guinea","غينيا الاستوائية"],"GR":["Greece","اليونان"],"GT":["Guatemala","غواتيمالا"],"GU":["Guam","غوام"],"GW":["Guinea-Bissau","غينيا بيساو"],"GY":["Guyana","غيانا"],"HK":["Hong Kong SAR China","هونغ كونغ الصينية (منطقة إدارية خاصة)"],"HN":["Honduras","هندوراس"],"HR":["Croatia","كرواتيا"],"HT":["Haiti","هايتي"],"HU":["Hungary","هنغاريا"],"ID":["Indonesia","إندونيسيا"],"IE":["Ireland","أيرلندا"],"IL":["Israel","إسرائيل"],"IM":["Isle of Man","جزيرة مان"],"IN":["India","الهند"],"IQ":["Iraq","العراق"],"IR":["Iran","إيران"],"IS":["Iceland","آيسلندا"],"IT":["Italy","إيطاليا"],"JE":["Jersey","جيرسي"],"JM":["Jamaica","جامايكا"],"JO":["Jordan","الأردن"],"JP":["Japan","اليابان"],"KE":["Kenya","كينيا"],"KG":["Kyrgyzstan","قيرغيزستان"],"KH":["Cambodia","كمبوديا"],"KI":["Kiribati","كيريباتي"],"KM":["Comoros","جزر القمر"],"KN":["St. Kitts & Nevis","سانت كيتس ونيفيس"],"KP":["North Korea","كوريا الشمالية"],"KR":["South Korea","كوريا الجنوبية"],"KW":["Kuwait","الكويت"],"KX":["KX","KX"],"KY":["Cayman Islands","جزر كايمان"],"KZ":["Kazakhstan","كازاخستان"],"LA":["Laos","لاوس"],"LB":["Lebanon","لبنان"],"LC":["St. Lucia","سانت لوسيا"],"LK":["Sri Lanka","سريلانكا"],"LR":["Liberia","ليبيريا"],"LS":["Lesotho","ليسوتو"],"LT":["Lithuania","ليتوانيا"],"LU":["Luxembourg","لوكسمبورغ"],"LV":["Latvia","لاتفيا"],"LY":["Libya","ليبيا"],"MA":["Morocco","المغرب"],"MC":["Monaco","موناكو"],"MD":["Moldova","مولدوفا"],"ME":["Montenegro","الجبل الأسود"],"MF":["St. Martin","سان مارتن"],"MG":["Madagascar","مدغشقر"],"MH":["Marshall Islands","جزر مارشال"],"MK":["North Macedonia","مقدونيا الشمالية"],"ML":["Mali","مالي"],"MM":["Myanmar (Burma)","ميانمار (بورما)"],"MN":["Mongolia","منغوليا"],"MO":["Macao SAR China","منطقة ماكاو الإدارية الخاصة"],"MP":["Northern Mariana Islands","جزر ماريانا الشمالية"],"MQ":["Martinique","جزر المارتينيك"],"MR":["Mauritania","موريتانيا"],"MS":["Montserrat","مونتسرات"],"MT":["Malta","مالطا"],"MU":["Mauritius","موريشيوس"],"MV":["Maldives","جزر المالديف"],"MW":["Malawi","ملاوي"],"MX":["Mexico","المكسيك"],"MY":["Malaysia","ماليزيا"],"MZ":["Mozambique","موزمبيق"],"NA":["Namibia","ناميبيا"],"NC":["New Caledonia","كاليدونيا الجديدة"],"NE":["Niger","النيجر"],"NF":["Norfolk Island","جزيرة نورفولك"],"NG":["Nigeria","نيجيريا"],"NI":["Nicaragua","نيكاراغوا"],"NL":["Netherlands","هولندا"],"NO":["Norway","النرويج"],"NP":["Nepal","نيبال"],"NR":["Nauru","ناورو"],"NU":["Niue","نيوي"],"NY":["NY","NY"],"NZ":["New Zealand","نيوزيلندا"],"OM":["Oman","عُمان"],"PA":["Panama","بنما"],"PE":["Peru","بيرو"],"PF":["French Polynesia","بولينيزيا الفرنسية"],"PG":["Papua New Guinea","بابوا غينيا الجديدة"],"PH":["Philippines","الفلبين"],"PK":["Pakistan","باكستان"],"PL":["Poland","بولندا"],"PM":["St. Pierre & Miquelon","سان بيير ومكويلون"],"PR":["Puerto Rico","بورتوريكو"],"PT":["Portugal","البرتغال"],"PW":["Palau","بالاو"],"PY":["Paraguay","باراغواي"],"QA":["Qatar","قطر"],"RE":["Réunion","روينيون"],"RO":["Romania","رومانيا"],"RS":["Serbia","صربيا"],"RU":["Russia","روسيا"],"RW":["Rwanda","رواندا"],"SA":["Saudi Arabia","المملكة العربية السعودية"],"SB":["Solomon Islands","جزر سليمان"],"SC":["Seychelles","سيشل"],"SD":["Sudan","السودان"],"SE":["Sweden","السويد"],"SG":["Singapore","سنغافورة"],"SH":["St. Helena","سانت هيلينا"],"SI":["Slovenia","سلوفينيا"],"SJ":["Svalbard & Jan Mayen","سفالبارد وجان ماين"],"SK":["Slovakia","سلوفاكيا"],"SL":["Sierra Leone","سيراليون"],"SN":["Senegal","السنغال"],"SO":["Somalia","الصومال"],"SR":["Suriname","سورينام"],"SS":["South Sudan","جنوب السودان"],"ST":["São Tomé & Príncipe","ساو تومي وبرينسيبي"],"SV":["El Salvador","السلفادور"],"SX":["Sint Maarten","سانت مارتن"],"SY":["Syria","سوريا"],"SZ":["Eswatini","إسواتيني"],"TC":["Turks & Caicos Islands","جزر توركس وكايكوس"],"TD":["Chad","تشاد"],"TG":["Togo","توغو"],"TH":["Thailand","تايلاند"],"TJ":["Tajikistan","طاجيكستان"],"TL":["Timor-Leste","تيمور - ليشتي"],"TM":["Turkmenistan","تركمانستان"],"TN":["Tunisia","تونس"],"TO":["Tonga","تونغا"],"TR":["Türkiye","تركيا"],"TT":["Trinidad & Tobago","ترينيداد وتوباغو"],"TV":["Tuvalu","توفالو"],"TW":["Taiwan","تايوان"],"TZ":["Tanzania","تنزانيا"],"UA":["Ukraine","أوكرانيا"],"UG":["Uganda","أوغندا"],"US":["United States","الولايات المتحدة"],"UY":["Uruguay","أورغواي"],"UZ":["Uzbekistan","أوزبكستان"],"VC":["St. Vincent & Grenadines","سانت فنسنت وجزر غرينادين"],"VE":["Venezuela","فنزويلا"],"VG":["British Virgin Islands","جزر فيرجن البريطانية"],"VI":["U.S. Virgin Islands","جزر فيرجن الأمريكية"],"VN":["Vietnam","فيتنام"],"VU":["Vanuatu","فانواتو"],"WF":["Wallis & Futuna","جزر والس وفوتونا"],"WS":["Samoa","ساموا"],"XK":["Kosovo","كوسوفو"],"YE":["Yemen","اليمن"],"YT":["Mayotte","مايوت"],"ZA":["South Africa","جنوب أفريقيا"],"ZM":["Zambia","زامبيا"],"ZW":["Zimbabwe","زيمبابوي"]};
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
    if(COUNTRY_NAMES[cc])return COUNTRY_NAMES[cc].join(' ');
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
    'HND NRT ICN PEK PVG HKG SIN BKK KUL DEL BOM BLR HYD MAA '+
    'LUN NLA LVI MFU TNR NOS TMM MJN DIE ACC LOS ABV NBO DAR EBB KGL ADD JNB CPT DUR MPM LAD WDH GBE HRE MRU SEZ').split(' ');
  var RANK={}; MAJOR.forEach(function(c,i){RANK[c]=i;});
  var DATA=(window.AIRPORTS||[]).map(function(r){
    var country=countryName(r[3]);
    return {code:r[0],en:r[1],ar:r[2],cc:r[3],country:country,
      // English-only labels (Mohamed, 2026-12-08): Airport name (CODE) only, no Arabic
      label:r[1]+' ('+r[0]+')',
      rank:(r[0] in RANK)?RANK[r[0]]:9999,
      hay:norm(r[0]+' '+r[1]+' '+r[2]+' '+r[3]+' '+country+' '+(ALIAS[r[3]]||'')+' '+(r[4]||'')),
      countryNorm:norm(country+' '+(ALIAS[r[3]]||'')),countryExact:(COUNTRY_NAMES[r[3]]||[]).map(norm),
      name:norm(r[1]+' '+r[2]+' '+(r[4]||''))};});
  window.AIRPORT_BY_CODE={}; DATA.forEach(function(d){window.AIRPORT_BY_CODE[d.code]=d;});
  function search(q){
    q=norm(q); if(q.length<2) return [];
    var scored=[];
    for(var i=0;i<DATA.length;i++){var d=DATA[i],s=99;
      if(d.countryExact.indexOf(q)>=0)s=-1;
      else if((' '+d.countryNorm+' ').indexOf(' '+q+' ')>=0)s=0;
      else if(d.code.toLowerCase()===q)s=0;
      else if(d.name.indexOf(q)===0)s=2;
      else if(d.countryNorm.indexOf(q)===0||
              (' '+d.countryNorm).indexOf(' '+q)>=0)s=2;
      else if((' '+d.name).indexOf(' '+q)>=0)s=3;
      else if(d.hay.indexOf(q)>=0)s=4;
      if(s<99)scored.push([s,d]);}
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
