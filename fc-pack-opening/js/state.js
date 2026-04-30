// ============================================================
// js/state.js – Shared state giữa Pack Opening & Upgrade
// ============================================================
const State = {
  players: [],
  packs: [],
  // Inventory: cầu thủ đã mở được
  inventory: [],
  // Squad
  starters: [],   // 11 cầu thủ đá chính (id)
  reserves: [],   // dự bị (id)
  // Currency
  gold: 354448053,
  vp: 22258,
  // UI
  currentPack: null,
  currentPlayer: null,

  async load() {
    try {
      const r = await fetch('./data/gamedata.json');
      const d = await r.json();
      this.players = d.players;
      this.packs   = d.packs;
      // Load saved state
      const saved = localStorage.getItem('fc_state');
      if (saved) {
        const s = JSON.parse(saved);
        this.inventory = s.inventory || [];
        this.starters  = s.starters  || d.startingSquad.starters;
        this.reserves  = s.reserves  || d.startingSquad.reserves;
        this.gold      = s.gold      !== undefined ? s.gold : this.gold;
        this.vp        = s.vp        !== undefined ? s.vp   : this.vp;
      } else {
        this.starters = d.startingSquad.starters;
        this.reserves = d.startingSquad.reserves;
        // Seed inventory with starting squad
        this.starters.forEach(id => {
          if (!this.inventory.find(p => p.id === id)) {
            const p = this.players.find(pl => pl.id === id);
            if (p) this.inventory.push({ ...p, uid: Date.now() + id });
          }
        });
      }
    } catch(e) {
      console.warn('Load failed, using fallback');
      this.useFallback();
    }
  },

  save() {
    localStorage.setItem('fc_state', JSON.stringify({
      inventory: this.inventory,
      starters:  this.starters,
      reserves:  this.reserves,
      gold:      this.gold,
      vp:        this.vp
    }));
  },

  addToInventory(player) {
    const entry = { ...player, uid: Date.now() + Math.random() };
    this.inventory.unshift(entry);
    this.save();
    return entry;
  },

  getPlayerById(id) {
    return this.players.find(p => p.id === id);
  },

  getInventoryPlayer(uid) {
    return this.inventory.find(p => p.uid === uid);
  },

  upgradePlayer(uid, fodderUids, successRate) {
    const target = this.inventory.find(p => p.uid === uid);
    if (!target) return { success: false };
    const success = Math.random() * 100 < successRate;
    // Remove fodder
    fodderUids.forEach(fuid => {
      const idx = this.inventory.findIndex(p => p.uid === fuid);
      if (idx >= 0) this.inventory.splice(idx, 1);
    });
    if (success) {
      target.level  = (target.level  || 1) + 1;
      target.rating = (target.rating || 100) + 1;
      Object.keys(target.stats || {}).forEach(k => { target.stats[k] += 1; });
    }
    this.save();
    return { success, player: target };
  },

  useFallback() {
    this.players = FALLBACK;
    this.packs   = FALLBACK_PACKS;
    this.starters = [1,2,3,4,5,6,7,8,9,10,11].slice(0, this.players.length);
    this.starters.forEach(id => {
      const p = this.players.find(pl => pl.id === id);
      if (p) this.inventory.push({ ...p, uid: Date.now() + id });
    });
  }
};

// --- Flag helpers ---
const FLAGS = {
  br:{e:'🇧🇷',c1:'#009C3B',c2:'#FFDF00',c3:'#002776'},
  fr:{e:'🇫🇷',c1:'#002395',c2:'#FFFFFF',c3:'#ED2939'},
  ar:{e:'🇦🇷',c1:'#74ACDF',c2:'#FFFFFF',c3:'#74ACDF'},
  pt:{e:'🇵🇹',c1:'#006600',c2:'#FF0000',c3:'#FFFFFF'},
  no:{e:'🇳🇴',c1:'#EF2B2D',c2:'#FFFFFF',c3:'#002868'},
  dk:{e:'🇩🇰',c1:'#C60C30',c2:'#FFFFFF',c3:'#C60C30'},
  ci:{e:'🇨🇮',c1:'#F77F00',c2:'#FFFFFF',c3:'#009A44'},
  es:{e:'🇪🇸',c1:'#AA151B',c2:'#F1BF00',c3:'#AA151B'},
  de:{e:'🇩🇪',c1:'#000000',c2:'#DD0000',c3:'#FFCE00'},
};
function getFlag(code){ return (FLAGS[code]||FLAGS.br).e; }
function getFlagColors(code){ return FLAGS[code]||FLAGS.br; }

// --- Card SVG renderer ---
function renderCardSVG(player, w=130, h=178) {
  const {rating,position,name,level,type,cardColor,cardAccent,cardColor2,season,flagCode,rarity} = player;
  const flag = getFlag(flagCode||'br');
  const rarityGlow = {legendary:'#9B59FF',epic:'#F59E0B',rare:'#3B82F6',uncommon:'#10B981'}[rarity]||'#3B82F6';
  const lvColor = level>=7?'#FF4400':level>=5?'#F59E0B':level>=3?'#3B82F6':'#666';
  // Simple geometric player body
  const px = w*0.5, pHeadY = h*0.35, pBodyY = h*0.52;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cg${rating}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${cardColor}"/>
      <stop offset="50%" stop-color="${cardColor2}"/>
      <stop offset="100%" stop-color="${cardColor}"/>
    </linearGradient>
    <linearGradient id="cga${rating}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${cardAccent}22"/>
      <stop offset="100%" stop-color="transparent"/>
    </linearGradient>
    <filter id="cglow${rating}"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="cp${rating}"><rect width="${w}" height="${h}" rx="10"/></clipPath>
  </defs>
  <!-- Card BG -->
  <rect width="${w}" height="${h}" rx="10" fill="url(#cg${rating})"/>
  <!-- Pattern -->
  <rect width="${w}" height="${h}" rx="10" fill="url(#cga${rating})"/>
  <rect width="${w}" height="${h}" rx="10" fill="none" stroke="${cardAccent}" stroke-width="1.5" stroke-opacity=".5"/>
  <!-- Hex pattern -->
  <g opacity=".08" clip-path="url(#cp${rating})">
    ${Array.from({length:12},(_,i)=>{
      const cx=((i%4)*40)+20, cy=Math.floor(i/4)*55+20;
      return `<polygon points="${cx},${cy-15} ${cx+13},${cy-7} ${cx+13},${cy+7} ${cx},${cy+15} ${cx-13},${cy+7} ${cx-13},${cy-7}" fill="none" stroke="${cardAccent}" stroke-width=".8"/>`;
    }).join('')}
  </g>
  <!-- Top: rating & position -->
  <text x="10" y="34" font-family="'Bebas Neue',cursive" font-size="30" fill="white" filter="url(#cglow${rating})">${rating}</text>
  <text x="10" y="48" font-family="Orbitron,monospace" font-size="9" font-weight="700" fill="${cardAccent}" letter-spacing="1">${position}</text>
  <!-- Season badge -->
  <rect x="${w-30}" y="6" width="24" height="24" rx="4" fill="rgba(0,0,0,.4)" stroke="${cardAccent}66" stroke-width=".8"/>
  <text x="${w-18}" y="22" font-family="Orbitron,monospace" font-size="9" fill="white" text-anchor="middle" font-weight="700">${season||'26'}</text>
  <!-- Player silhouette (geometric) -->
  <g clip-path="url(#cp${rating})">
    <!-- Head -->
    <circle cx="${px}" cy="${pHeadY}" r="${w*0.12}" fill="${cardAccent}CC"/>
    <!-- Body -->
    <path d="M${px-w*.18} ${pBodyY} L${px+w*.18} ${pBodyY} L${px+w*.14} ${h*.72} L${px-w*.14} ${h*.72} Z" fill="${cardAccent}BB"/>
    <!-- Jersey number -->
    <text x="${px}" y="${h*.65}" font-family="'Bebas Neue',cursive" font-size="${w*.18}" fill="rgba(0,0,0,.35)" text-anchor="middle">${(player.id||1)*7%30+1}</text>
    <!-- Arms -->
    <line x1="${px-w*.18}" y1="${pBodyY+h*.04}" x2="${px-w*.28}" y2="${h*.65}" stroke="${cardAccent}BB" stroke-width="${w*.07}" stroke-linecap="round"/>
    <line x1="${px+w*.18}" y1="${pBodyY+h*.04}" x2="${px+w*.28}" y2="${h*.65}" stroke="${cardAccent}BB" stroke-width="${w*.07}" stroke-linecap="round"/>
    <!-- Legs -->
    <line x1="${px-w*.06}" y1="${h*.72}" x2="${px-w*.1}" y2="${h*.92}" stroke="${cardAccent}99" stroke-width="${w*.08}" stroke-linecap="round"/>
    <line x1="${px+w*.06}" y1="${h*.72}" x2="${px+w*.1}" y2="${h*.92}" stroke="${cardAccent}99" stroke-width="${w*.08}" stroke-linecap="round"/>
    <!-- Shimmer -->
    <rect x="${-w*.2}" y="0" width="${w*.4}" height="${h}" fill="rgba(255,255,255,.06)" transform="skewX(-15)" rx="2"/>
  </g>
  <!-- Bottom bar -->
  <rect x="0" y="${h*.76}" width="${w}" height="${h*.24}" rx="0" fill="rgba(0,0,0,.55)"/>
  <rect x="0" y="${h*.76}" width="${w}" height="1" fill="${cardAccent}44"/>
  <!-- Name -->
  <text x="${w/2}" y="${h*.85}" font-family="'Bebas Neue',cursive" font-size="${w*.12}" fill="white" text-anchor="middle">${name.length>13?name.slice(0,12)+'…':name}</text>
  <!-- Type badge + flag -->
  <rect x="${w/2-20}" y="${h*.87}" width="40" height="12" rx="3" fill="${cardColor}CC" stroke="${cardAccent}55" stroke-width=".8"/>
  <text x="${w/2}" y="${h*.875+8}" font-family="Orbitron,monospace" font-size="7" fill="${cardAccent}" text-anchor="middle" font-weight="700">${type||'CC'}</text>
  <text x="${w/2-28}" y="${h*.885+8}" font-size="10" text-anchor="middle">${flag}</text>
  <!-- Level badge -->
  <rect x="${w-28}" y="${h*.87}" width="24" height="14" rx="3" fill="${lvColor}44" stroke="${lvColor}" stroke-width=".8"/>
  <text x="${w-16}" y="${h*.88+9}" font-family="Orbitron,monospace" font-size="8" fill="${lvColor}" text-anchor="middle" font-weight="700">Lv${level||1}</text>
  <!-- Rarity glow border -->
  <rect width="${w}" height="${h}" rx="10" fill="none" stroke="${rarityGlow}" stroke-width="1" stroke-opacity=".4"/>
</svg>`;
}

// Fallback data
const FALLBACK=[
  {id:1,name:"Roberto Carlos",rating:125,position:"LB",season:"26",type:"CC",nationality:"Brazil",flagCode:"br",club:"Real Madrid",clubAbbr:"RMA",clubColor:"#4A1580",clubColor2:"#FFFFFF",rarity:"legendary",price:600,stats:{pace:131,shooting:122,passing:121,dribbling:123,defending:122,physical:122},cardColor:"#4A1580",cardAccent:"#FFD700",cardColor2:"#2A0860",level:7,spec:0,training:5},
  {id:2,name:"Ronaldo R9",rating:128,position:"ST",season:"26",type:"CC",nationality:"Brazil",flagCode:"br",club:"Barcelona",clubAbbr:"FCB",clubColor:"#A50044",clubColor2:"#004D98",rarity:"legendary",price:1200,stats:{pace:135,shooting:133,passing:118,dribbling:132,defending:65,physical:128},cardColor:"#8B4500",cardAccent:"#FF6B00",cardColor2:"#4A2200",level:7,spec:0,training:5},
  {id:3,name:"Zidane",rating:126,position:"CAM",season:"26",type:"CC",nationality:"France",flagCode:"fr",club:"Real Madrid",clubAbbr:"RMA",clubColor:"#FFFFFF",clubColor2:"#FFD700",rarity:"legendary",price:900,stats:{pace:118,shooting:120,passing:133,dribbling:135,defending:110,physical:118},cardColor:"#003A8C",cardAccent:"#00E5FF",cardColor2:"#001A50",level:6,spec:0,training:5},
  {id:4,name:"Messi",rating:124,position:"RW",season:"26",type:"TOTY",nationality:"Argentina",flagCode:"ar",club:"Inter Miami",clubAbbr:"MIA",clubColor:"#F7B5CD",clubColor2:"#000000",rarity:"epic",price:500,stats:{pace:126,shooting:124,passing:129,dribbling:138,defending:72,physical:108},cardColor:"#6B0020",cardAccent:"#E8C200",cardColor2:"#3A0010",level:5,spec:0,training:5},
  {id:5,name:"C. Ronaldo",rating:123,position:"ST",season:"26",type:"TOTY",nationality:"Portugal",flagCode:"pt",club:"Al Nassr",clubAbbr:"NAS",clubColor:"#FFD700",clubColor2:"#003DA5",rarity:"epic",price:450,stats:{pace:133,shooting:132,passing:114,dribbling:128,defending:78,physical:130},cardColor:"#004A1A",cardAccent:"#FFB800",cardColor2:"#002A0C",level:5,spec:0,training:4},
  {id:6,name:"Neymar Jr",rating:119,position:"LW",season:"26",type:"MDL",nationality:"Brazil",flagCode:"br",club:"Al Hilal",clubAbbr:"HIL",clubColor:"#0047A0",clubColor2:"#FFFFFF",rarity:"rare",price:200,stats:{pace:122,shooting:116,passing:120,dribbling:132,defending:68,physical:102},cardColor:"#001A50",cardAccent:"#FFD700",cardColor2:"#000D30",level:3,spec:0,training:3},
  {id:7,name:"Mbappé",rating:121,position:"ST",season:"26",type:"MDL",nationality:"France",flagCode:"fr",club:"Real Madrid",clubAbbr:"RMA",clubColor:"#FFFFFF",clubColor2:"#FFD700",rarity:"rare",price:320,stats:{pace:142,shooting:118,passing:112,dribbling:128,defending:82,physical:116},cardColor:"#00008B",cardAccent:"#FF4400",cardColor2:"#000050",level:4,spec:0,training:4},
  {id:8,name:"Haaland",rating:118,position:"ST",season:"26",type:"UT",nationality:"Norway",flagCode:"no",club:"Man City",clubAbbr:"MCI",clubColor:"#6CABDD",clubColor2:"#1C2C5B",rarity:"rare",price:150,stats:{pace:118,shooting:128,passing:98,dribbling:110,defending:72,physical:138},cardColor:"#004060",cardAccent:"#6CABDD",cardColor2:"#002030",level:2,spec:0,training:3},
  {id:9,name:"C. Eriksen",rating:120,position:"CAM",season:"24",type:"EU",nationality:"Denmark",flagCode:"dk",club:"Man United",clubAbbr:"MUN",clubColor:"#DA291C",clubColor2:"#FBE122",rarity:"epic",price:1500,stats:{pace:78,shooting:83,passing:121,dribbling:115,defending:72,physical:78},cardColor:"#8B0000",cardAccent:"#FFD700",cardColor2:"#5A0000",level:7,spec:0,training:5},
  {id:10,name:"E. Haaland",rating:121,position:"ST",season:"WS",type:"WS",nationality:"Norway",flagCode:"no",club:"Man City",clubAbbr:"MCI",clubColor:"#6CABDD",clubColor2:"#1C2C5B",rarity:"epic",price:5630,stats:{pace:119,shooting:128,passing:78,dribbling:82,defending:48,physical:138},cardColor:"#005580",cardAccent:"#6CABDD",cardColor2:"#002A40",level:2,spec:0,training:2},
  {id:11,name:"D. Drogba",rating:120,position:"ST",season:"DC",type:"DC",nationality:"Ivory Coast",flagCode:"ci",club:"Chelsea",clubAbbr:"CHE",clubColor:"#034694",clubColor2:"#DBA111",rarity:"epic",price:4180,stats:{pace:82,shooting:125,passing:78,dribbling:85,defending:52,physical:138},cardColor:"#002B5C",cardAccent:"#DBA111",cardColor2:"#001830",level:3,spec:0,training:3},
];
const FALLBACK_PACKS=[
  {id:1,name:"Gói 26TOTY-N 117+",qty:1,price:35000,currency:"VP",rarity:"epic",tag:"Mới",playerPool:[4,5]},
  {id:2,name:"Gói 26TOTY-N 119+",qty:1,price:50000,currency:"VP",rarity:"epic",tag:"Hot",playerPool:[4,5]},
  {id:3,name:"Gói CU, MDL, DC 106+",qty:1,price:25000,currency:"VP",rarity:"rare",tag:"Mới",playerPool:[6,7]},
  {id:4,name:"Gói 25UCL chỉ định 1",qty:1,price:40000,currency:"VP",rarity:"legendary",tag:"Mới",playerPool:[1,2,3]},
  {id:5,name:"Gói CC 102+ (6~8)",qty:4,price:18000,currency:"VP",rarity:"uncommon",tag:"Mới",playerPool:[6,7,8]},
  {id:6,name:"Gói MDL, DC 102+",qty:3,price:22000,currency:"VP",rarity:"rare",tag:"Mới",playerPool:[6,7,8]},
  {id:7,name:"Gói MDL, CC 104+",qty:5,price:28000,currency:"VP",rarity:"rare",tag:"Mới",playerPool:[6,7]},
  {id:8,name:"Gói CC Huyền Thoại",qty:1,price:80000,currency:"VP",rarity:"legendary",tag:"Hot",playerPool:[1,2,3]},
];
