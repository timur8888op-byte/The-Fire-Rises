import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, BarChart3, Building2, CalendarDays, ChevronDown,
  ChevronRight, CircleDollarSign, Clock3, Coins, Factory, Globe2, Handshake,
  Landmark, Plane, Radio, Save, Scale, Settings, Shield, Ship, Users, Wallet,
  Wheat, Zap, FlaskConical, X, Play, Pause, FastForward, Newspaper, Target,
  Crosshair, BriefcaseBusiness, ChartNoAxesCombined, Flag, Home, Menu
} from 'lucide-react';
import Map, { Marker, NavigationControl, ScaleControl, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

type Country = {
  id: string; name: string; flag: string; leader: string; ideology: string;
  capital: string; gdp: number; pop: number; stability: number; approval: number;
  budget: string; color: string;
};
const initial: Country[] = [
  {id:'USA',name:'США',flag:'🇺🇸',leader:'Джо Байден',ideology:'Президентская республика',capital:'Вашингтон',gdp:21.4,pop:331,stability:72,approval:51,budget:'4,6 трлн $',color:'#526f91'},
  {id:'CHN',name:'Китай',flag:'🇨🇳',leader:'Си Цзиньпин',ideology:'Однопартийная система',capital:'Пекин',gdp:14.7,pop:1412,stability:86,approval:81,budget:'3,4 трлн $',color:'#a94c45'},
  {id:'RUS',name:'Россия',flag:'🇷🇺',leader:'Владимир Путин',ideology:'Президентская республика',capital:'Москва',gdp:1.48,pop:146,stability:68,approval:64,budget:'20,2 трлн ₽',color:'#a94c45'},
  {id:'DEU',name:'Германия',flag:'🇩🇪',leader:'Ангела Меркель',ideology:'Парламентская республика',capital:'Берлин',gdp:3.89,pop:83,stability:79,approval:56,budget:'1,5 трлн €',color:'#b29b62'},
  {id:'FRA',name:'Франция',flag:'🇫🇷',leader:'Эмманюэль Макрон',ideology:'Полупрезидентская республика',capital:'Париж',gdp:2.64,pop:67,stability:73,approval:48,budget:'1,3 трлн €',color:'#6d8e9e'},
  {id:'GBR',name:'Великобритания',flag:'🇬🇧',leader:'Борис Джонсон',ideology:'Парламентская монархия',capital:'Лондон',gdp:2.7,pop:67,stability:76,approval:49,budget:'0,9 трлн £',color:'#526f91'},
  {id:'JPN',name:'Япония',flag:'🇯🇵',leader:'Ёсихидэ Суга',ideology:'Парламентская демократия',capital:'Токио',gdp:5.06,pop:126,stability:82,approval:58,budget:'102 трлн ¥',color:'#a95e58'},
  {id:'IND',name:'Индия',flag:'🇮🇳',leader:'Нарендра Моди',ideology:'Федеративная республика',capital:'Нью-Дели',gdp:2.87,pop:1380,stability:69,approval:62,budget:'30 трлн ₹',color:'#b18b4f'}
];
const coords: Record<string,[number,number]> = {
  USA:[-98,39],CHN:[105,35],RUS:[90,60],DEU:[10,51],FRA:[2,47],GBR:[-2,54],JPN:[139,37],IND:[78,22]
};
const tabs = [
  {id:'government',label:'Государство',icon:Landmark,desc:'Кабинет министров, политическая власть и государственные институты'},
  {id:'economy',label:'Экономика',icon:ChartNoAxesCombined,desc:'Бюджет, налоги, промышленность, торговля и энергетика'},
  {id:'military',label:'Вооружённые силы',icon:Shield,desc:'Сухопутные войска, авиация, флот и стратегические силы'},
  {id:'diplomacy',label:'Дипломатия',icon:Handshake,desc:'Международные отношения, союзы, санкции и переговоры'},
  {id:'society',label:'Общество',icon:Users,desc:'Население, регионы, общественные настроения и выборы'},
  {id:'intelligence',label:'Разведка',icon:Radio,desc:'Внешняя разведка, контрразведка и специальные операции'},
  {id:'industry',label:'Промышленность',icon:Factory,desc:'Гражданские предприятия, ВПК, инфраструктура и ресурсы'},
  {id:'research',label:'Технологии',icon:FlaskConical,desc:'Научные исследования и технологическое развитие'}
];
const events = [
  {type:'danger',tag:'МЕЖДУНАРОДНЫЙ КРИЗИС',title:'Обострение обстановки на Ближнем Востоке',time:'09:20',image:'event-war'},
  {type:'warning',tag:'ЭКОНОМИКА',title:'Нестабильность мировых энергетических рынков',time:'08:45',image:'event-oil'},
  {type:'info',tag:'ДИПЛОМАТИЯ',title:'Экстренные консультации Совета Безопасности ООН',time:'07:30',image:'event-un'}
];
export default function App() {
  const [date,setDate] = useState(new Date('2020-01-01T12:00:00'));
  const [speed,setSpeed] = useState(0);
  const [countries,setCountries] = useState(initial);
  const [selected,setSelected] = useState('RUS');
  const [activeTab,setActiveTab] = useState('');
  const [toast,setToast] = useState('');
  const [mapMode,setMapMode] = useState('Политическая');
  const [mapFocus,setMapFocus] = useState(true);
  const [showCountryList,setShowCountryList] = useState(false);
  const country = countries.find(c=>c.id===selected) ?? countries[2];
  const day = Math.floor((date.getTime()-new Date('2020-01-01').getTime())/86400000)+1;
  const dateText = date.toLocaleDateString('ru-RU',{day:'2-digit',month:'long',year:'numeric'});
  useEffect(()=>{if(!speed)return;const timer=window.setInterval(()=>setDate(d=>new Date(d.getTime()+86400000*speed)),1000);return()=>window.clearInterval(timer)},[speed]);
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(''),2200);return()=>window.clearTimeout(timer)},[toast]);
  const resources = useMemo(()=>[
    {label:'Политическая власть',value:'72',icon:Landmark,delta:'+2'},
    {label:'Бюджет',value:selected==='RUS'?'20,2 трлн ₽':'—',icon:Coins,delta:'баланс'},
    {label:'Стабильность',value:Math.round(country.stability)+'%',icon:Shield,delta:'+'},
    {label:'Людские ресурсы',value:'1,42 млн',icon:Users,delta:'резерв'},
    {label:'Промышленность',value:'184',icon:Factory,delta:'предприятия'},
    {label:'Энергетика',value:'избыток',icon:Zap,delta:'баланс'}
  ],[country.stability,selected]);
  function advance(){setDate(d=>new Date(d.getTime()+86400000));setCountries(cs=>cs.map(c=>({...c,stability:Math.max(0,Math.min(100,c.stability+(Math.random()-.49)*.12)),approval:Math.max(0,Math.min(100,c.approval+(Math.random()-.52)*.16))})));setToast('Наступил новый день');}
  function save(){localStorage.setItem('president-save',JSON.stringify({date:date.toISOString(),selected,countries}));setToast('Сохранение создано');}
  function load(){try{const data=JSON.parse(localStorage.getItem('president-save')||'null');if(!data)throw new Error();setDate(new Date(data.date));setSelected(data.selected);setCountries(data.countries);setToast('Сохранение загружено')}catch{setToast('Сохранение не найдено')}}
  const selectedTab = tabs.find(t=>t.id===activeTab);
  return <div className={"game-shell "+(mapFocus?"map-focus":"")}>
    <header className="grand-top">
      <div className="flag-crest"><div className="flag-large">{country.flag}</div><div className="crest">✥</div></div>
      <div className="country-title"><b>{country.name.toUpperCase()}</b><small>ГОСУДАРСТВО · {country.capital.toUpperCase()}</small></div>
      <div className="resource-strip">{resources.map(({label,value,icon:Icon,delta})=><div className="resource-cell" title={label} key={label}><Icon/><div><b>{value}</b><small>{label}</small></div><em>{delta}</em></div>)}</div>
      <div className="date-controls"><div className="date-line"><CalendarDays/><b>{dateText}</b><span>ДЕНЬ {day}</span></div><div className="time-buttons"><button onClick={()=>setSpeed(0)} className={speed===0?'chosen':''} title="Пауза"><Pause/></button><button onClick={()=>setSpeed(1)} className={speed===1?'chosen':''} title="Обычная скорость"><Play/></button><button onClick={()=>setSpeed(3)} className={speed===3?'chosen':''} title="Быстро"><FastForward/></button><button onClick={advance} title="Следующий день">+1 ДЕНЬ</button></div></div>
      <button className="settings-button" onClick={()=>setToast('Настройки интерфейса появятся в следующем обновлении')}><Settings/></button>
    </header>
    <nav className="icon-ribbon">
      {[Landmark,Coins,ChartNoAxesCombined,Factory,FlaskConical,Shield,Plane,Ship,Handshake,Globe2,Radio,Newspaper].map((Icon,i)=><button key={i} title={['Государство','Финансы','Экономика','Промышленность','Исследования','Армия','Авиация','Флот','Дипломатия','Мировая карта','Разведка','Новости'][i]} onClick={()=>setActiveTab(tabs[Math.min(i,tabs.length-1)].id)}><Icon/></button>)}
      <div className="ribbon-spacer"/><button onClick={save} title="Сохранить"><Save/></button><button onClick={load} title="Загрузить"><Clock3/></button>
    </nav>
    <main className="grand-layout">
      <aside className="leader-panel">
        <div className="panel-caption"><Crosshair/> ДОСЬЕ РУКОВОДИТЕЛЯ</div>
        <div className="leader-portrait"><div className="portrait-backdrop">{country.flag}</div><div className="portrait-overlay"><span>ГЛАВА ГОСУДАРСТВА</span><b>{country.leader}</b><small>{country.ideology}</small></div></div>
        <div className="leader-actions"><button onClick={()=>setActiveTab('government')}><Landmark/>ПРАВИТЕЛЬСТВО</button><button onClick={()=>setActiveTab('society')}><Users/>ОБЩЕСТВО</button><button onClick={()=>setActiveTab('diplomacy')}><Handshake/>ДИПЛОМАТИЯ</button></div>
        <div className="panel-caption subcaption">ГОСУДАРСТВЕННЫЕ ПОКАЗАТЕЛИ</div>
        {[
          {name:'Стабильность',value:country.stability,color:'green'},
          {name:'Поддержка правительства',value:country.approval,color:'gold'},
          {name:'Экономическое состояние',value:71,color:'blue'},
          {name:'Общественное спокойствие',value:63,color:'gold'},
          {name:'Международное влияние',value:58,color:'red'}
        ].map(item=><div className="meter-row" key={item.name}><div><span>{item.name}</span><b>{Math.round(item.value)}%</b></div><i><span className={item.color} style={{width:item.value+'%'}}/></i></div>)}
        <div className="leader-photo"><span>СТОЛИЦА ГОСУДАРСТВА</span><b>{country.capital.toUpperCase()}</b></div>
        <div className="save-row"><button onClick={save}><Save/>СОХРАНИТЬ</button><button onClick={load}><Clock3/>ЗАГРУЗИТЬ</button></div>
      </aside>
      <section className="world-area">
        <div className="map-toolbar"><div><Globe2/><b>МИРОВАЯ ОБСТАНОВКА</b><span className="live-dot"/> <small>СИМУЛЯЦИЯ АКТИВНА</small></div><div className="map-modes">{['Политическая','Экономика','Военная','Дипломатия'].map(mode=><button key={mode} className={mapMode===mode?'active':''} onClick={()=>{setMapMode(mode);setToast('Режим карты: '+mode)}}>{mode}</button>)}</div></div>
        <div className="world-map"><Map onClick={(event)=>{const feature=event.features?.[0];const code=String(feature?.properties?.ADM0_A3??"");if(countries.some(c=>c.id===code)){setSelected(code);setToast("Выбрано государство: "+(countries.find(c=>c.id===code)?.name??code));}}} interactiveLayerIds={["country-territories"]} initialViewState={{longitude:20,latitude:24,zoom:1.05}} mapStyle="https://tiles.openfreemap.org/styles/dark" attributionControl={false} renderWorldCopies={false} minZoom={0.8} maxZoom={7}>
          <NavigationControl position="bottom-right" showCompass={false}/><ScaleControl position="bottom-left"/>
          <Source id="geopolitical-countries" type="geojson" data="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson">
            <Layer id="country-territories" type="fill" paint={{"fill-color":["case",["==",["get","ADM0_A3"],selected],"#d7b36a",["match",["get","ADM0_A3"],"USA","#456f91","GBR","#456f91","FRA","#456f91","DEU","#456f91","RUS","#b18b4f","CHN","#a64f49","IND","#85704f","JPN","#85704f","#53636b"]],"fill-opacity":0.82}}/>
            <Layer id="country-borders" type="line" paint={{"line-color":"#d6d1bf","line-width":["interpolate",["linear"],["zoom"],0,0.75,2,1.25,4,1.8,6,2.2],"line-opacity":0.95}}/>
            <Layer id="country-names" type="symbol" layout={{"text-field":["get","ADMIN"],"text-font":["Open Sans Regular"],"text-size":["interpolate",["linear"],["zoom"],0,9,2,11,4,13,6,15],"text-max-width":9,"text-allow-overlap":false,"text-ignore-placement":false}} paint={{"text-color":"#f0e8d2","text-halo-color":"#17232b","text-halo-width":1.3,"text-halo-blur":0.4}}/>
          </Source>
          {countries.map(c=><Marker key={c.id} longitude={coords[c.id][0]} latitude={coords[c.id][1]} anchor="center"><button className={'map-counter '+(selected===c.id?'selected':'')} onClick={()=>setSelected(c.id)}><span>{c.flag}</span><b>{c.id}</b></button></Marker>)}
        </Map>
          <div className="map-key"><b>ГЕОПОЛИТИЧЕСКАЯ КАРТА</b><span><i className="key-blue"/> ЗАПАДНЫЙ БЛОК</span><span><i className="key-red"/> КИТАЙ</span><span><i className="key-gold"/> РОССИЯ</span><span>ГРАНИЦЫ ГОСУДАРСТВ</span></div>
          <div className="map-coordinates">ПОЛИТИЧЕСКАЯ КАРТА · 01.01.2020</div>
        </div>
        <div className="bottom-dock">{tabs.slice(0,5).map(({id,label,icon:Icon})=><button key={id} className={activeTab===id?'active':''} onClick={()=>setActiveTab(activeTab===id?'':id)}><Icon/><span>{label}</span></button>)}</div>
      </section>
      <aside className="right-panel">
        <div className="right-heading"><Newspaper/> <b>МИРОВЫЕ СОБЫТИЯ</b><span>03</span></div>
        <div className="world-news">{events.map(event=><button className="news-card" key={event.title} onClick={()=>setToast(event.title)}><div className={'news-image '+event.image}><span>{event.type==='danger'?'ЭКСТРЕННО':event.type==='warning'?'ОБЗОР':'ООН'}</span></div><div className="news-copy"><small className={event.type}>{event.tag}</small><b>{event.title}</b><time>{event.time}</time></div></button>)}</div>
        <div className="right-heading country-heading"><Globe2/><b>КЛЮЧЕВЫЕ ГОСУДАРСТВА</b><button onClick={()=>setShowCountryList(!showCountryList)}><ChevronDown/></button></div>
        <div className="country-relations">{countries.filter(c=>['USA','CHN','DEU','GBR'].includes(c.id)).map(c=><button key={c.id} className={selected===c.id?'selected':''} onClick={()=>setSelected(c.id)}><span className="relation-flag">{c.flag}</span><span className="relation-name">{c.name}<small>{c.capital}</small></span><i><span style={{width:c.stability+'%'}}/></i><ChevronRight/></button>)}</div>
        {showCountryList&&<div className="all-countries">{countries.map(c=><button key={c.id} onClick={()=>{setSelected(c.id);setShowCountryList(false)}}>{c.flag} {c.name}</button>)}</div>}
        <div className="right-heading decision-heading"><Target/><b>ГОСУДАРСТВЕННЫЕ РЕШЕНИЯ</b></div>
        <button className="decision" onClick={()=>setActiveTab('diplomacy')}><Handshake/><span><b>Инициировать переговоры</b><small>Дипломатическая инициатива</small></span><ChevronRight/></button>
        <button className="decision" onClick={()=>setActiveTab('economy')}><CircleDollarSign/><span><b>Пересмотреть бюджет</b><small>Экономическая политика</small></span><ChevronRight/></button>
      </aside>
    </main>
    {selectedTab&&<div className="modal-shade" onClick={()=>setActiveTab('')}><section className="section-window" onClick={e=>e.stopPropagation()}><header><div><small>ГОСУДАРСТВЕННОЕ УПРАВЛЕНИЕ</small><h2>{selectedTab.label.toUpperCase()}</h2></div><button onClick={()=>setActiveTab('')}><X/></button></header><p>{selectedTab.desc}</p><div className="window-grid"><article><selectedTab.icon/><b>{selectedTab.label}</b><span>Раздел управления государством</span></article><article><Activity/><b>Текущая ситуация</b><span>Показатели и оперативные данные страны</span></article><article><BriefcaseBusiness/><b>Доступные действия</b><span>Решения, задачи и государственные программы</span></article></div><div className="window-footer"><span>СЦЕНАРИЙ: НОВЫЙ МИРОВОЙ ПОРЯДОК</span><button onClick={()=>setActiveTab('')}>ЗАКРЫТЬ</button></div></section></div>}
    <button className="map-focus-toggle" onClick={()=>setMapFocus(!mapFocus)}>{mapFocus?"РАЗВЕРНУТЬ ИНТЕРФЕЙС":"СВЕРНУТЬ ИНТЕРФЕЙС"}</button>
    <footer className="grand-footer"><span>PRESIDENT: ГОСУДАРСТВО</span><span>СЦЕНАРИЙ · НОВЫЙ МИРОВОЙ ПОРЯДОК</span><span>ДЕНЬ {day} · ALPHA 0.2</span></footer>
    {toast&&<div className="game-toast">{toast}</div>}
  </div>;
}
