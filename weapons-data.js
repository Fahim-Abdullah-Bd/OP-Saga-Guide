/* =====================================================================
   WEAPON DATA  -  one object per weapon, in any order (the page sorts by itself).
   REQUIRED:  n        name (romanized)                   jp       the Japanese script, e.g. "和道一文字" (searchable; shown under the name)
              type     the TYPE PATH, tiers joined with "--":   "Blades--Swords--Curved, Single-Edged Swords--Katana"
                       Any number of tiers (type, subtype, sub-subtype, ...). Every tier shows on the card and in the Type Filter.
                       A weapon with two types: a list of paths  type:["Blades--Swords--Longswords", "Projectile Weapons--Firearms"]
                       (the FIRST path decides the card design). No type = the "Others" design.
              ch       first manga chapter (number)       ep       first Toei episode (number, null = not in the anime yet)
              arc      arc of the first appearance (the Arc Selection menu is built from these, exactly as typed)
   OPTIONAL:  en       translated name                    artificer   who made it             user   current owner (shown as "Owner")
              category one or more categories: category:["Great Grade (Ōwazamono)", "Cursed Swords"]
                       The Category Filter groups them under the weapon's top-level type (here "Blades"). To put a category under
                       another group, write "Group--Name":  "Projectile Weapons--Famous Guns"
              past     past owner(s) (the page calls the weapon's "user" its "Owner")       info    extra information (leave out when there is none; "\n" = new paragraph)
              status   Active, Inactive, Stored, Partly Destroyed, Destroyed, Unknown ...
              wit      first WIT episode (null = not in the WIT anime; leave out = shown as "—")
              la       first live-action appearance [season, episode] (null = not in the show; leave out = "—")
              chText / epText / witText / laText   text printed instead of the number (the real ch still orders the cards)
              img      weapon image/video   userImg   user image/video   (files inside imgDir below; no file = "?" symbol)
                       Each can be a LIST that plays one after another with dots:  img:["a.gif","b.gif"]  or  ["a.gif",{src:"b.png",sec:3}]
              look     custom colours for ONE weapon: look:"gold" (a preset below) or look:{c1:"#f06fb0", c2:"#5b1a3c", glow:"#ff7ac8", pat:"dots"}
              changes  [{ch, ep, wit, la, set:{...}}]  SPOILER CHANGES, in the order they happen: once the visitor reaches that chapter /
                       episode, the fields inside "set" replace the old ones (any field: n, jp, en, type, category, artificer, user, past,
                       info, status, img, userImg, look).
                       A past user that is revealed later is hidden behind a red "SPOILER" tag until the visitor gets there.
   ===================================================================== */
window.WEAPON_CONFIG = {
  imgDir: "OPSG Images/weapons/",   // ONE folder for every weapon / user image or video
 
  /* ---- TYPE DESIGNS. The standard ones (Blades, Poles, Clubs, Flails, Projectile Weapons, Chemical & Biological Weapons, Ancient Weapons, Armors,
          Truncheon, Others) are built in. Write an entry here to change one, or to add a new type / subtype / sub-subtype.
          The key is the type's name (or a path like "Blades--Swords"). A subtype entry only needs what it changes: it inherits
          everything else from the tier above it, so "Katana" with just a colour keeps the Blades seal.
  types: {
    "Katana": { look: { c1: "#e8e0d0" } },                    // a subtype with its own card colour
    "Whips": {                                                // a brand-new top-level type
      match: "whip",                                          // optional: any type name containing this also counts
      wax: "#8b4513", waxDark: "#4a2508",                     // the wax colour (light, dark)
      symbol: "#fff3d6",                                      // colour of the pressed symbol: this is what {S} means below
      seal: '<path d="M16 48C28 48 22 26 34 26C46 26 40 14 48 14" fill="none" stroke="{S}" stroke-width="3.4" stroke-linecap="round"/>',
      look: { c1: "#8b4513", c2: "#fff3d6", tc: "#141414", glow: "#ffb066", pat: "stripes" }
    }
  },
  ---- */
  types: {
  "Ammunition & Projectiles": {match: "explosive", wax: "#7a1c12", waxDark: "#3b0a06", symbol: "#ffdf73",
   seal: '<polygon points="32,10 38,23 52,18 45,31 56,38 42,42 46,55 32,46 18,55 22,42 8,38 19,31 12,18 26,23" fill="{S}" stroke="{S}" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="33" r="6" fill="#7a1c12"/>',
   look: { c1: "#3b1512", c2: "#ff9d3b", tc: "#fff4d2", glow: "#ffd166", pat: "sunburst" }},
  "Mechanical & Cybernetic Entities": {match: "cybernetic", wax: "#1e3a4c", waxDark: "#0d1b24", symbol: "#80ffea",
   seal: '<line x1="32" y1="9" x2="32" y2="17" stroke="{S}" stroke-width="3.2" stroke-linecap="round"/><circle cx="32" cy="8" r="3" fill="{S}"/><rect x="16" y="17" width="32" height="30" rx="6" fill="none" stroke="{S}" stroke-width="3.4"/><circle cx="25" cy="29" r="3.5" fill="{S}"/><circle cx="39" cy="29" r="3.5" fill="{S}"/><line x1="23" y1="39" x2="41" y2="39" stroke="{S}" stroke-width="3" stroke-linecap="round"/><line x1="27" y1="36" x2="27" y2="42" stroke="{S}" stroke-width="2.2"/><line x1="32" y1="36" x2="32" y2="42" stroke="{S}" stroke-width="2.2"/><line x1="37" y1="36" x2="37" y2="42" stroke="{S}" stroke-width="2.2"/>',
   look: { c1: "#1d2731", c2: "#80ffea", tc: "#5c1d24", glow: "#4deeea", pat: "waves" }},
  "Unknown": {match: "unknown", wax: "#4a4d52", waxDark: "#1c1e21", symbol: "#f5f7fa",
   seal: '<path d="M23 23C23 17.5 27.2 14 32.5 14C37.8 14 42 17.3 42 22.3C42 26.8 38.8 29.2 35.5 31.3C33.3 32.7 32 34.1 32 37.5" fill="none" stroke="{S}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="46.5" r="2.7" fill="{S}"/>',
   look: { c1: "#232629", c2: "#cfd4da", tc: "#1c1e21", glow: "#adb5bd", pat: "syndicate_mesh" }},
  "Axes": {match: "axe", wax: "#6e351a", waxDark: "#331608", symbol: "#ffd670",
   seal: '<rect x="29.5" y="10" width="5" height="44" rx="2" fill="{S}"/><path d="M30 19C23 18 16 15 12 11C10 21 10 33 12 43C16 39 23 36 30 35Z" fill="{S}" stroke="{S}" stroke-width="1.2" stroke-linejoin="round"/><path d="M34 19C41 18 48 15 52 11C54 21 54 33 52 43C48 39 41 36 34 35Z" fill="{S}" stroke="{S}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="32" cy="27" r="2.2" fill="#6e351a"/>',
   look: { c1: "#3b2319", c2: "#ffb347", tc: "#fff6e5", glow: "#ff9248", pat: "diagonal" }},
  "Exotic Bladed Weapons": {match: "exotic", wax: "#3d2254", waxDark: "#1a0c26", symbol: "#7ef9ff",
   seal: '<path d="M24 52C26 42 30 31 36 12C35 23 33 34 29 44C27 48 25 50 24 52Z" fill="{S}"/><path d="M31 55C34 43 39 29 46 11C44 24 41 36 37 46C35 50 33 53 31 55Z" fill="{S}"/><path d="M39 51C42 41 46 30 52 15C50 25 48 35 44 44C42 47 40 49 39 51Z" fill="{S}"/>',
   look: { c1: "#241936", c2: "#7ef9ff", tc: "#2d1e22", glow: "#ff7eb6", pat: "waves" }},
  "Daggers & Short Blades": {match: "dagger", wax: "#5c1d24", waxDark: "#290a0e", symbol: "#ffe699",
   seal: '<polygon points="32,9 37,35 32,42 27,35" fill="{S}" stroke="{S}" stroke-width="1.6" stroke-linejoin="round"/><line x1="32" y1="12" x2="32" y2="39" stroke="#5c1d24" stroke-width="1.6"/><rect x="22" y="41" width="20" height="4" rx="2" fill="{S}"/><rect x="29.5" y="45" width="5" height="8" rx="1.5" fill="{S}"/><circle cx="32" cy="55" r="2.6" fill="{S}"/>',
   look: { c1: "#2d1e22", c2: "#ff8c69", tc: "#fff8eb", glow: "#ff5e5b", pat: "bubbles" }},
},
 
  /* ---- reusable looks for single weapons: look:"gold" on every weapon that should use it
  looks: {
    gold: { c1: "#e6b422", c2: "#3d2802", glow: "#ffd24d", pat: "diagonal" }
  },
  ---- */
 
  /* ---- extra card patterns (any CSS gradient): then use  look:{pat:"waves"}  on a weapon, a look, or a type design
  patterns: {
    waves: { css: "repeating-radial-gradient(circle at 0 100%, transparent 0 14px, rgba(255,255,255,.25) 14px 18px)", size: "40px 40px" }
  },
  ---- */
  patterns: {
    waves: { css: "repeating-radial-gradient(circle at 0 100%, transparent 0 14px, rgba(255,255,255,.25) 14px 18px)", size: "40px 40px" },
    sunburst: {css: "repeating-conic-gradient(from 0deg, rgba(255,165,0,0.2) 0deg 15deg, transparent 15deg 30deg)",size: "60px 60px"},
    syndicate_mesh: {css: "radial-gradient(circle, rgba(142, 68, 173, 0.15) 25%, transparent 25%), linear-gradient(45deg, transparent 46%, rgba(0, 0, 0, 0.4) 47%, rgba(0, 0, 0, 0.4) 52%, transparent 53%)",size: "36px 36px"},
    bubbles: {css: "radial-gradient(circle, rgba(26, 26, 26, 0.2) 25%, transparent 10%), radial-gradient(circle, rgba(26, 26, 26, 0.2) 25%, transparent 10%)",size: "40px 40px"},
  },
 
  /* ---- CATEGORY FILTER GROUPS (optional). The standard group is built in: "Graded Blades (Meito)" shows Famous Blades, Grade,
          Skillful Grade, Great Grade and Supreme Grade first, in that order. Every other category is listed under "Others".
          Write categoryGroups to change that or to add groups (names are matched from the start, so "Grade (Wazamono)" matches "Grade").
          A category written "Group--Name" gets its own heading below these groups.
  categoryGroups: [
    { label: "Graded Blades (Meito)", items: ["Famous Blades", "Grade", "Skillful Grade", "Great Grade", "Supreme Grade"] }
  ],
  ---- */
 
  /* ---- order of the filter menus (optional)
  typeOrder: ["Blades", "Poles", "Clubs", "Flails", "Projectile Weapons", "Substances", "Ancient Weapons", "Armors", "Truncheon", "Others"],
  categoryOrder: ["Skillful Grade", "Great Grade", "Supreme Grade", "Cursed", "Black Blade", "Creator Weapons", "Famous Blades", "Others"]
  ---- */
};
 
/* The weapons below are arranged by first manga chapter. */

window.WEAPON_DATA = [
  //Romance Dawn//
  {n:"Wado Ichimonji", jp:"和道一文字", en:"Straight Line through the Path of Harmony",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Great Grade (Ōwazamono)"], artificer:"Shimotsuki Kouzaburou",
   ch:5, ep:2, arc:"Romance Dawn", user:"Roronoa Zoro", status:"Active", img:"Wado-Ichimonji.webp", userImg:"Zoro.jpg",
   info:"The sword costs over ฿10,000,000.",
   changes:[{ch:974, ep:929, set:{past:"Shimotsuki Kouzaburou➡️Koushirou➡️Kuina"}}]},
  //Orange Town//
  {n:"Buggy Balls", jp:"特製バギー玉", en:"Special Buggy Balls",
   type:"Ammunition & Projectiles--Heavy Munitions--Cannonballs", category:[],
   ch:10, ep:5, arc:"Orange Town", user:"Buggy", status:"Active", img:"Buggy-Balls.webp", userImg:"Buggy.webp",
   info:"Despite being a cannonball, its explosiveness is much more higher. The cannonball has later been upgraded to a smaller version (Muggy Ball) with as much explosiveness for better portability."},
  {n:"Yamabiko and Kamakiri", jp:"山彦鎌斬", en:"Mountain Echo (Yamabiko), Sickle Slash (Kamakiri)", category:["Supreme Grade (Saijō Ōwazamono)", "Skillful Grade (Ryōwazamono)"],
   type:"Axes--One-Handed Axes--Battleaxes",
   ch:19, ep:965, arc:"Orange Town", user:"Scopper Gaban", status:"Active", img:"Gaban's-Axes.webp", userImg:"Gaban's-Axes.webp",
   info:"Yamabiko is a Supreme Grade axe, while Kamakiri is of Skillful Grade.",},
  //Syrup Village//
  {n:"Ginga Pachinko", jp:"銀河パチンコ", en:"Galaxy Slingshot",
   type:"Projectile Weapons--Thrown & Manual Launchers--Manual Launchers--Slingshots", category:[],
   ch:27, ep:9, arc:"Syrup Village", user:"Usopp", status:"Active", img:["Ginga-Pachinko.webp","Ginga-Pachinko-LA.jpg"], userImg:"Usopp.avif",
   info:"The slingshot is actually a children's toy, but with Usopp's skill, it becomes a deadly projectile weapon. Its appearance can decieve enemies, matching with Usopp's cunning tactics."},
  {n:"Cat Claws", jp:"猫の手", en:"Hands of the Cat",
   type:"Exotic Bladed Weapons--Gauntlet & Wrist-Mounted Blades--Iron Claws", ch:28, ep:12, arc:"Syrup Village", user:"Kuro", status:"Active", img:"Cat-claws.jpg", userImg:"Kuro.webp",
   info:"Due to the claws being extremely long, Kuro made a habit of adjusting his glasses with the base of his palm instead of his fingers to avoid cutting his face.",
   changes:[{ch:37, ep:15, set:{status:"Partly Destroyed"}}]},
  //Baratie//
  {n:"Nakiri-tō", jp:"菜切り刀", en:"Vegetable-Cutting Sword",
   type:"Swords--Curved, Single-Edged Swords--Dadao Swords", category:["Famous Blades (Unknown Ranks)"],
   ch:44, ep:19, arc:"Baratie", user:"Johnny & Yosaku", status:"Active", img:"Nakiri-Swords.webp", userImg:"Johnny-&-Yosaku.webp",
   changes:[{ch:85,ep:39, set:{info:"Was briefly borrowed by Zoro to fight against Hatchan in Arlong Park."}}]},
  {n:"Shokuatari Meatball", jp:"食あたり砲弾", en:"Indigestion Meatball",
   type:"Projectile Weapons--Heavy & Siege Weapons--Artillery & Ordnances--Rocket Launchers--Bazookas", category:[],
   ch:47, ep:22, arc:"Baratie", user:"Patty", status:"Active", img:"Shokuatari-Meatball.webp", userImg:"Patty.webp",
   info:"Patty uses this bazooka against significantly dangerous foes."},
  {n:"Yoru", jp:"夜", en:"Night",
   type:"Swords--Curved, Single-Edged Swords--Single-Edged Greatswords", category:["Supreme Grade (Saijō Ōwazamono)", "Black Blades"],
   ch:49, ep:23, arc:"Baratie", user:"Dracule Mihawk", status:"Active", img:"Yoru.webp", userImg:"dracula-mihawk1.gif",
   info:"Owned by the world's strongest swordsman, Yoru is the first Supreme Grade, Black Blade, and Greatsword shown in the series."},
  {n:"Kogatana", jp:"小刀", en:"Small Knife",
   type:"Daggers & Short Blades--Double-Edged Knives & Daggers--Baselards", category:[],
   ch:49, ep:24, arc:"Baratie", user:"Dracule Mihawk", status:"Active", img:["Kogatana.webp","Kogatana-LA.webp"], userImg:"dracula-mihawk1.gif",
   info:"Owned by the world's strongest swordsman, this dagger was used to prove that the skill of a swordsman may matter more than the grade of the weapon."},
  {n:"Patty's Unnamed Trident", jp:"", en:"",
   type:"Poles--Bladed Polearms--Thrusting Bladed Polearms--Tridents", category:[],
   ch:54, ep:25, arc:"Baratie", user:"Patty", status:"Active", img:"Patty's-Trident.png", userImg:"Patty.webp",
   info:"The trident resembles a giant fork."},
  {n:"Patty's High Quality Carving Knife", jp:"", en:"",
   type:"Daggers & Short Blades--Single-Edged Knives & Daggers--Carving Knives", category:[],
   ch:54, ep:25, arc:"Baratie", user:"Patty", status:"Active", img:"", userImg:"Patty.webp",
   info:"The characters for \"Fist of the North Star\" (北斗の拳, Hokuto no Ken) is etched on the blade of the knife."},
  {n:"Carne's Unnamed Glaive", jp:"", en:"",
   type:"Poles--Bladed Polearms--Curved-Bladed Polearms--Glaives", category:[],
   ch:54, ep:25, arc:"Baratie", user:"Carne", status:"Active", img:"Carne's-unknown-glaive.webp", userImg:"Carne.webp",
   info:"The glaive resembles an oversized chef's knife."},
  {n:"Daisenso", jp:"大戦槍", en:"Mighty Battle Spear",
   type:"Poles--Bladed Polearms--Thrusting Bladed Polearms--Bladed Spears", category:[],
   ch:64, ep:28, arc:"Baratie", user:"Krieg", status:"Destroyed", img:["Daisenso.webp"], userImg:"Krieg.webp",
   info:"The spear is formed by locking Krieg's shoulder plates together when the internal mechanism can be activated, potruding the blade and the shaft from inside the plates."},
  //Arlong Park//
  {n:"Kiribachi", jp:"キリバチ", en:"Cutting Plectrum",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Saw-Shaped Zanbatōs", category:[],
   ch:92, ep:42, arc:"Arlong Park", user:"Arlong", status:"Partly Destroyed", img:["Kiribachi.webp","Kiribachi-LA.webp"], userImg:["Arlong.webp","Arlong-LA.jpg"],
   info:"Arlong prefers to use it only when facing an enemy seriously."},
  //Loguetown//
  {n:"Yamaoroshi", jp:"山颪", en:"Wind Blowing down from the Mountain",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Skillful Grade (Ryōwazamono)"],
   ch:96, ep:48, arc:"Loguetown (Novel)", user:"Tashigi", past:"Billy", status:"Stored", img:"Yamaoroshi.jpg", userImg:"Tashigi.webp",
   info:"Tashigi claims it from Billy the Orca Killer after the latter is arrested by the Marines."},
  {n:"Sandai Kitetsu", jp:"三代鬼徹", en:"Third Generation Ogre/Oni Piercer",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Grade (Wazamono)", "Cursed Swords"], artificer:"Kozuki Sukiyaki",
   ch:97, ep:49, arc:"Loguetown", user:"Roronoa Zoro", past:"Ipponmatsu", status:"Active",img:"Sandai-Kitetsu.webp", userImg:"Zoro-sandai-kitetsu.webp",
   info:"The shopkeeper at Loguetown gave this sword to Zoro for free after the latter tested his luck against its curse and passed the test. Its original cost was over ฿1,000,000.",
   changes:[{ch:955, ep:956, set:{past:"Kouzuki Sukiyaki➡️Ipponmatsu"}}]},
  {n:"Yubashiri", jp:"雪走", en:"Snow Run",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Skillful Grade (Ryōwazamono)"],
   ch:97, ep:49, arc:"Loguetown", user:"Roronoa Zoro", past:"Ipponmatsu", status:"Active", img:"Yubashiri.webp", userImg:"Zoro-yubashiri.jpg",
   info:"The shopkeeper gave it to Zoro for free after the latter tested his luck against the curse of the Sandai Kitetsu and passed the test.",
   changes:[
    {ch:426, ep:309, set:{status:"Destroyed"}},
    {ch:489, ep:381, set:{info:"The shopkeeper gave it to Zoro for free after the latter tested his luck against the curse of the Sandai Kitetsu and passed the test.\nAfter being destroyed by Shu, Zoro lays its remains in rest in Thriller Bark."}}]},
  {n:"Shigure", jp:"時雨", en:"Timely Rain",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Grade (Wazamono)"],
   ch:97, ep:49, arc:"Loguetown", user:"Tashigi", status:"Active", img:"Shigure.jpg", userImg:"tashigi-shigure.webp",
   info:"The Viz Manga translates the sword's name as 'Autumn Rain.'"},
  {n:"Nanashaku Jitte", jp:"七尺十手", en:"Seven Shaku Ten Hand",
   type:"Truncheons--Parrying Truncheons--Jittes",
   ch:98, ep:48, arc:"Loguetown", user:"Smoker", status:"Active", img:"Nanashaku-Jitte.webp", userImg:"Smoker.webp",
   info:"With a tip made of seastone, the weapon helps Smoker in subduing Devil Fruit users."},
  //Whiskey Peak//
  {n:"Igarappa", jp:"イガラッパ",
   type:"Projectile Weapons--Long Guns & Shoulder-Fired Weapons--Shotguns--Multi-Barrel Scattergun",
   ch:106, ep:64, arc:"Whiskey Peak", user:"Igaram", status:"Active", img:"Igarappa.webp", userImg:"Igaram.webp",
   info:"A shotgun disguised as a tenor saxophone (the live action features a baritone saxophone)."},
  {n:"Peacock Slashers", jp:"孔雀スラッシャー", en:"Peacock Slashers",
   type:"Exotic Bladed Weapons--Flexible Blades--Bladed Chain Whips",
   ch:106, ep:64, arc:"Whiskey Peak", user:"Nefertari Vivi", status:"Active", img:"Peacock-Slasher.webp", userImg:"Vivi.webp",
   info:"Peacock Slasher and Peacock String Slasher are two different attacks from this weapon. The former utilizes only one slasher jewel per wire, while the latter uses a string full of jewels.",
   changes:[{ch:1085, ep:1119, set:{user:"Nefertari D. Vivi"}}]},
  //Little Garden//
  {n:"Terry Sword", jp:"テリーソード",
   type:"Swords--Straight, Double-Edged Swords--Hand-and-a-Half--Longswords",
   ch:116, ep:71, arc:"Little Garden", user:"Dorry", status:"Active", img:"Terry-Sword.webp", userImg:"Dorry.webp",
   info:"Being a sword for the giant Dorry, it is massive in size and unfit for humans to use.",
   changes:[{ch:129, ep:77, set:{status:"Destroyed"}}]},
  {n:"Bruiser Axe", jp:"ブルーザーアックス",
   type:"Axes--One-Handed Axes--Battleaxes",
   ch:116, ep:71, arc:"Little Garden", user:"Broggy", status:"Active", img:"Bruiser-Axe.webp", userImg:"Brogy.webp",
   info:"Being an axe for the giant Broggy, it is massive in size and unfit for humans to use.",
   changes:[{ch:129, ep:77, set:{status:"Destroyed"}}]},
  {n:"Flintlock .44 Caliber 6 Shot Revolver", jp:"フリントロック式44口径6連発リボルバー",
   type:"Projectile Weapons--Handguns--Single-Shot & Flintlock Pistols--Flintlock Pistols",
   ch:124, ep:75, arc:"Little Garden", user:"Mr. 5 (Gem)", status:"Active", img:"Flintlock-.44-Caliber-6-Shot-Revolver.webp", userImg:["Gem.webp","Gem-LA.webp"],
   info:"The firearm is from the South Blue. Mr. 5 can supposedly use infinite ammo thanks to his Devil Fruit, the Bomb-Bomb Fruit, which he uses to fill its chamber with explosive breath."},
  {n:"Kashu", jp:"花洲", en:"Flower Province",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Skillful Grade (Ryōwazamono)"],
   ch:128, ep:79, arc:"Little Garden", user:"Tashigi", past:"Mr. 11", status:"Stored", img:"Kashu.webp", userImg:"Tashigi.webp",
   info:"Tashigi claims it from Mr. 11 after the latter's defeat against the former."},
  //Drum Island//
  {n:"Royal Drum Crown 7-Shot Bliking Cannon", jp:"ロイヤルドラムクラウン７連散弾ブリキング大砲", en:"Royal Drum Crown Seven Continuous Shot Bliking Cannon",
   type:"Projectile Weapons--Heavy & Siege Weapons--Artillery & Cannons--Multi-Barreled Cannons (Volley Guns)", category:[],
   ch:150, ep:89, arc:"Drum Island", user:"Wapol", status:"Unknown", img:["Royal-Drum-Crown-7-Shot-Bliking-Cannon.webp","Royal-Drum-Crown-7-Shot-Bliking-Cannon2.webp"], userImg:"Wapol.webp",
   info:"The multi-barreled cannon can shoot seven shots."},
  //Arabasta//
  {n:"Lassoo", jp:"ラッスー", en:"",
   type:"Projectile Weapons--Long Guns & Shoulder-Fired Weapons--Infantry Launchers--Rocket Launchers--Bazookas", category:["Devil Fruit Users"],
   ch:160, ep:103, arc:"Arabasta", user:"Mr. 4 (Babe)", status:"Active", img:["lassoo-dog.gif"], userImg:"Mr-4.jpg",
   info:"Lassoo is a gun that was fed a zoan Devil Fruit (Inu Inu no Mi, Model: Dachshund), granting it sentience."},
  {n:"Clima-Tact", jp:"天候棒", en:"Weather Staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Sectional Staves", category:[],
   ch:165, ep:117, arc:"Arabasta", user:"Nami", status:"Active", img:["Clima-Tact.webp","Clima-Tact2.webp"], userImg:"Nami.jpg", artificer:"Usopp",
   info:"The Clima-Tact can be split into three sections, which can be used to create different weather effects.",
   changes:[{ch:368, ep:258, set:{status:"Upgraded"}}]},
  {n:"Yellow Gun", jp:"黄色い銃",
   type:"Projectile Weapons--Handguns--Single-Shot & Flintlock Pistols--Flintlock Pistols",
   ch:205, ep:124, arc:"Arabasta", user:"Mr. 7 (2nd)", status:"Unknown", img:"Yellow-Gun.webp", userImg:["Mr.-7.webp"],
   info:"The gun is shaped like a 7, colored yellow, and has a quadrilateral design."},
  {n:"Gero Gero Gun", jp:"ゲロゲロ銃 \"ガン\"", en:"Ribbit-Ribbit Gun",
   type:"Projectile Weapons--Handguns--Single-Shot & Flintlock Pistols--Flintlock Pistols",
   ch:205, ep:124, arc:"Arabasta", user:"Miss Father's Day", status:"Unknown", img:"Gero-Gero-Gun.webp", userImg:["Miss-Father's-Day.webp"],
   info:"The gun is shaped like a frog, colored green and purple, and has a round design."},
  //Jaya//
  {n:"Senriku", jp:"千陸", en:"Thousand Lands",
   type:"Projectile Weapons--Long Guns & Shoulder-Fired Weapons--Semi-Automatic & Automatic Rifles--Semi-Automatic Sniper Rifles",
   ch:222, ep:146, arc:"Jaya", user:"Van Augur", status:"Active", img:["Senriku1.webp","Senriku2.webp","Senriku3.webp"], userImg:["Senriku3.webp"],
   info:"Despite having the appearance of a single-shot/muzzleloading musket, Senriku behaves like an automatic sniper rifle. Van Augur usually shoots multiple shots in rapid succession without shown to be reloading."},
  {n:"Shodai Kitetsu", jp:"初代鬼徹", en:"First Generation Ogre/Oni Piercer",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Nodachi", category:["Supreme Grade (Saijō Ōwazamono)", "Cursed Swords"], artificer:"Kitetsu",
   ch:233, ep:151, arc:"Jaya", user:"Ethanbaron V. Nusjuro", past:"Kitetsu", status:"Active", img:["Shodai-Kitetsu.webp","Shodai-Kitetsu2.webp"], userImg:"Nasjuro.jpg",
   changes:[{ch:1110, ep:1144, set: {info:"The size of the sword seems to change depending on Nasjuro's forms."}}]},
  //Skypiea//
  {n:"Burn Bazooka", jp:"燃焼砲", en:"Burning Cannon",
   type:"Projectile Weapons--Long Guns & Shoulder-Fired Weapons--Infantry Launchers--Rocket Launchers--Bazookas", category:["Dial Enhanced Weapons"],
   ch:237, ep:153, arc:"Skypiea", user:"Wyper, Conis", status:"Active", img:["Burn-Bazooka.webp","Burn-Bazooka2.webp"], userImg:["Wyper.webp","Conis.jpg"],
   info:"The one Conis wields is a flame bazooka, which is a variation of the burn bazooka. Aside from regular cannonballs, these dial-powered weapons can also use breath dials or other dials to shoot projectiles of various effects."},
  {n:"Heat Javelin", jp:"熱の槍", en:"Thermal Lance",
   type:"Poles--Non-Bladed Polearms--Thrusting Polearms--Lances", category:["Dial Enhanced Weapons"],
   ch:241, ep:155, arc:"Skypiea", user:"Shura", status:"Active", img:["Heat-Javelin.webp"], userImg:"Shura.webp",
   info:"The heat dial inside the lance allows its tip to become red hot, allowsing Shura to both pierce and burn enemies."},
  {n:"Milky Arrow", jp:"雲の矢", en:"Arrow of Cloud",
   type:"Ammunition & Projectiles--Small Arms & Manual Ammunition--Arrows", category:["Dial Enhanced Weapons"],
   ch:242, ep:156, arc:"Skypiea", user:"White Berets", status:"Active", img:["Milky-Arrow.webp"], userImg:"White-Berets.webp",
   info:"The arrow heads are conical dials, which shoots out a spiral steam of cloud in their path when fired. This cloud works both to obstruct enemies and to surf on using Jet Skis."},
  {n:"Flash Gun", jp:"閃光銃 \"フラッシュガン\"", category:["Dial Enhanced Weapons"],
   type:"Projectile Weapons--Handguns--Single-Shot & Flintlock Pistols--Flintlock Pistols",
   ch:249, ep:163, arc:"Skypiea", user:"Braham", status:"Active", img:["Braham-Wielding-Flash-Guns.webp"], userImg:["Braham-Wielding-Flash-Guns.webp"],
   info:"This dual-barralled flintlock has a flash dial installed inside. When fired, the dial can blind targets temporarily by creating a bright flash of light."},
  {n:"Eisen Whip", jp:"鉄の鞭", en:"Iron Whip",
   type:"Exotic Bladed Weapons--Flexible Blades--Urumis", category:["Dial Enhanced Weapons"],
   ch:252, ep:165, arc:"Skypiea", user:"Ohm", status:"Unknown", img:["Eisen-Whip.jpg","Eisen-Whip2.jpg"], userImg:"Ohm.webp",
   info:"The blade of the sword is made of the island cloud pumped out from the Eisen Dial installed at the base of the weapon."},
  {n:"Nonosama Bo", jp:"のの様棒", en:"God staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Bō Staves", category:[],
   ch:254, ep:167, arc:"Skypiea", user:"Enel", status:"Active", img:["Nonosama-Bo.webp"], userImg:"Enel.webp",
   info:"The weapon is actually a simple golden staff. However, due to Enel's Devil Fruit power, the Goro Goro no Mi, he can melt the staff and mold it into various shapes, like a trident, when necessary. Because of this, the weapon can technically be replaceable at any moment, as long as there is sufficient gold around."},
  {n:"Ten-Fold Axe", jp:"10連斬撃", en:"Ten-Fold Slashing",
   type:"Axes--Axe Dials", category:["Dial Enhanced Weapons"],
   ch:261, ep:171, arc:"Skypiea", user:"Yama", status:"Unknown", img:["Ten-Fold-Axe.webp"], userImg:"Yama.webp",
   info:"While called an axe, the Ten-Fold Axe is a black piece of fabric with ten axe dials lined up across it. When triggered, these axe dials create x-shaped air slashes sharp enough to cut iron."},
  {n:"Burn Blade", jp:"燃焼剣", en:"Burning Sword",
   type:"Exotic Bladed Weapons--Elemental Blades", category:["Dial Enhanced Weapons"],
   ch:264, ep:172, arc:"Skypiea", user:"Aisa, Kamakiri", status:"Active", img:["Burn-Blade.webp"], userImg:["Aisa.webp","Kamakiri.webp"],
   info:"The weapon is simply a breath dial at the end of a wooden stick. When the flammagle gas inside the breath dial is ignited, a high-pressure flame sword comes out of the breath dial."},
  //Water 7//
  {n:"Perfect Clima-Tact", jp:"完全版 \"天候棒\"", en:"Completed Weather Staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Sectional Staves", category:["Dial Enhanced Weapons"],
   ch:368, ep:258, arc:"Water 7", user:"Nami", status:"Active", img:["Perfect-Clima-Tact.webp","Perfect-Clima-Tact2.webp"], userImg:"Nami-Water-7.jpg", artificer:"Usopp",
   info:"The Perfect Clima-Tact has several dials built into it allowing Nami to use various weather and element based attacks.",
   changes:[{ch:598, ep:517, set:{status:"Upgraded"}}]},
  //Enies Lobby//
  {n:"Kabuto", jp:"カブト", en:"Helmet",
   type:"Projectile Weapons--Thrown & Manual Launchers--Manual Launchers--Slingshots", category:[],
   ch:390, ep:274, arc:"Enies Lobby", user:"Usopp", status:"Active", img:["Kabuto.webp"], userImg:"Usopp.avif",
   info:"The appearnce of Kabuto resembles both a Kabuto crest (Maedate) and a rhinoceros beetle (kabuto-mushi), tying to Usopp's fondness for insects and beetles."},
  //Post Enies Lobby//
  {n:"Murakumogiri", jp:"むら雲切", en:"Gathering-Clouds Cutter",
   type:"Poles--Bladed Polearms--Curved-Bladed Polearms--Naginatas", category:["Supreme Grade (Saijō Ōwazamono)"],
   ch:434, ep:316, arc:"Post Enies Lobby", user:"Edward Newgate", status:"Active", img:["Murakumogiri.webp"], userImg:"Edward-Newgate.webp",
   info:"Whitebeard used Murakumogiri for nearly five decades.",
   changes:[{ch:576, ep:485, set:{user:"None", status:"Inactive", info:"Whitebeard used Murakumogiri for nearly five decades until his death."}},
    {ch:590, ep:505, set:{info:"Whitebeard used Murakumogiri for nearly five decades until his death. It currently lies planted in Whitebeard's burial site as a grave marker."}}]},
  //Sabaody Archipelago//
  {n:"Punishers", jp:"パニッシャー",
   type:"Exotic Bladed Weapons--Gauntlet & Wrist-Mounted Blades--Rotating Sickle Gauntlets", ch:498, ep:392, arc:"Sabaody Archipelago", user:"Killer", status:"Active", img:"Punishers.webp", userImg:"Punishers.webp",
   info:"The blades on the gauntlets can rotate at high speeds, allowing Killer to use them like hand scythes. He has a holster for the weapon around his hip."},
  //Impel Down//
  {n:"Muggy Balls", jp:"特製マギー玉", en:"Special Muggy Ball", artificer:"Buggy",
   type:"Ammunition & Projectiles--Explosive--Handheld Explosives (Grenades)--Fragmentation Grenades", category:["Dial Enhanced Weapons"],
   ch:532, ep:433, arc:"Impel Down", user:"Buggy", status:"Active", img:"Muggy-Ball.webp", userImg:"Buggy.webp",
   info:"Despite a Muggy Ball being the size of a marble, it has the same destructiveness as a Buggy Ball."},
  {n:"Kessui", jp:"血吸", en:"Blood Sucker",
   type:"Poles--Bladed Polearms--Curved-Bladed Polearms--Naginatas", category:[],
   ch:541, ep:443, arc:"Impel Down", user:"Hannyabal", status:"Active", img:"Kessui.webp", userImg:"Hannyabal.webp",
   info:"Kessui is a double-ended naginata where each edge is a katana. Hannyabal can utilize flaming attacks by spinning the weapon quickly. He reserves this weapon for serious cases."},
  //Post War//
  {n:"Pop Green", jp:"ポップグリーン", en:"Pop Green",
   type:"Chemical & Biological Weapons--Biological Agents--Botanies", category:[],
   ch:596, ep:515, arc:"Post War", user:"Heracles, Usopp, Nami", status:"Active", img:["Pop-Green.webp"], userImg:["Usopp.avif","Nami.avif","Heracles.webp"],
   info:"These marbel-sized ammunitions are the seeds of different plants from the Boin Archipelago. When fired, the seeds grow into plants with various effects."},
  //Return to Sabaody//
  {n:"Sorcery Clima-Tact-Standard Model", jp:"魔法の天候棒 \"ソーサリー・クリマ・タクト\"", en:"Magical Weather Staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Bō Staves", category:["Dial Enhanced Weapons"],
   ch:598, ep:517, arc:"Return to Sabaody", user:"Nami", status:"Active", img:["Sorcery-Clima-Tact.webp","Sorcery-Clima-Tact2.webp"], userImg:"Nami.avif", artificer:"Nami",
   info:"The abilites of the Sorcery Clima-Tact is many times greater than the Perfect Clima-Tact. Moreover, Nami can use it for various other purposes, such as creating a road, sea clouds above the blue water, and taking a shower.",
   changes:[{ch:822, ep:776, set:{status:"Upgraded"}}]},
  {n:"Kuro Kabuto", jp:"カブト \"黒\"", en:"Black Helmet",
   type:"Projectile Weapons--Thrown & Manual Launchers--Manual Launchers--Slingshots", category:[],
   ch:598, ep:517, arc:"Return to Sabaody", user:"Usopp", status:"Active", img:["Kuro-Kabuto.webp","Grow-Up-Kuro-Kabuto-Bakun-So.webp"], userImg:"Usopp.avif",
   info:"The slingshot has two forms. In its regular form, it is more portable than Kabuto, and can use all kinds of ammunitions that Usopp invented during the timeskip. Meanwhile, its 'Grow Up Kuro Kabuto' (成長 黒カブト, Gurōappu Kuro Kabuto) form can be activated when it comes in contact with water. This is due to a a type of plant called, Bakun So, living inside the slingshot. This plant replaces the sling and can consume any rubble around it, grow larger, and use the rubble as ammunition.\nFinally, it also has a Super Grow Up (大成長, Sūpā Gurōappu) form which is a larger version of the Grow Up form, turning the weapon into 'Great Kuro Kabuto' (グレート黒カブト, Gurēto Kuro Kabuto)."},
  //Fish-Man Island//
  {n:"Surume Ika no Yari", jp:"スルメイカの槍", en:"Dried Squid Spears",
   type:"Poles--Bladed Polearms--Thrusting Bladed Polearms--Bladed Spears", category:[],
   ch:611, ep:530, arc:"Fish-Man Island", user:"Ikaros Much", status:"Unknown", img:["Surume-Ika-no-Yari.jpg"], userImg:"Ikaros-Much.webp",
   info:"It's a set of eight spears. Instead of usual blades, their heads have dried squids that can extract water and dehydrate anyone they pierce (a process that turns them into regular squids)."},
  {n:"Brachio Tank V", jp:"ブラキオタンク5号", en:"Brachio-Tank 5",
   type:"Mechanical & Cybernetic Entities--Mechas--Armored Vehicles--Mechanized Cavalry", category:[],
   ch:635, ep:556, arc:"Fish-Man Island", user:"Franky", status:"Active", img:["Brachio-Tank-V.webp"], userImg:"Franky.webp",
   info:"A heavily durable armored vehicle. It has a transformation where the tank gets mechanical legs and can run instead of treading. In this form, the cannon points upwards."},
  {n:"Kirisame", jp:"キリサメ", en:"Drizzle, Cutting Shark",
   type:"Exotic Bladed Weapons--Gauntlet & Wrist-Mounted Blades--Dorsal Fin Mounted Blades", category:["Famous Blades (Unknown Ranks)"],
   ch:637, ep:558, arc:"Fish-Man Island", user:"Hody Jones", status:"Active", img:["Kirisame.webp"], userImg:"Hody-Jones.webp",
   info:"Hody Jones mounts the blade on his dorsal fin and uses it like that.",
   changes:[{ch:641, ep:562, set:{status:"Partly Destroyed"}}]},
  {n:"Napoleon", jp:"ナポレオン", en:"Napoleon the Bicorne",
   type:"Swords--Curved, Single-Edged Swords--Light/One-Handed Blades--Cutlasses", category:["Homies"],
   ch:651, ep:571, arc:"Fish-Man Island", user:"Charlotte Linlin", status:"Active", img:["Napoleon-Hat.webp"], userImg:"Charlotte-Linlin.webp",
   info:"Napoleon is at least 38 years old. As a homie, the sword is sentient and can turn into a double-edged two-handed greatsword. When not in use, the weapon turns into Big Mom's bicorne hat (a type of hat Napoleon Bonaparte from real life used to wear). Being a homie that gained a bit of Big Mom's own soul, he is an insanely strong weapon.",
   changes:[{ch:1040, ep:1067, set:{status:"Unknown", img:["Napoleon-Hat.webp","Napoleon-Cutlass.webp","Napoleon-Greatsword.webp"]}}]},
  //Punk Hazard//
  {n:"KYP", jp:"KYP \"ケーワイピー\"",
   type:"Chemical & Biological Weapons--Chemical Agents--Gases--Nerve Gases",
   ch:669, ep:595, arc:"Punk Hazard", user:"Yeti Cool Brothers", status:"Unknown", img:["KYP.webp"], userImg:["Yeti_Cool_Brothers.webp"],
   info:"The nerve gas affects anyone caught akin to alcohol intoxication. As such, those with high liquor tolerance can resist its effects to avoid getting paralyzed instantly."},
  //Zou//
  {n:"Sorcery Clima-Tact-Grow Up Model", jp:"魔法の天候棒 \"ソーサリー・クリマ・タクト\"", en:"Magical Weather Staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Telescoping Staves", category:["Dial Enhanced Weapons"],
   ch:822, ep:776, arc:"Zou", user:"Nami", status:"Active", img:["Sorcery-Clima-Tact-Grow-Up.webp","Sorcery-Clima-Tact-Grow-Up2.jpg"], userImg:"Nami-Zou.jpg", artificer:"Usopp",
   info:"The grow up version of the Sorcery Clima-Tact is lighter, contains all the features of the previous model, and can be extended to various lengths as needed, making it more portable. Even the speed of extension is so fast, that itself can be used as an attack.",
   changes:[{ch:1015, ep:1037, set:{status:"Upgraded"}}]},
  {n:"Hassaikai", jp:"八斎戒", en:"Eight Purifications",
   type:"Bludgeon Weapons--Clubs--Simple Clubs--Kanabō", category:[],
   ch:824, ep:779, arc:"Zou", user:"Kaidou", status:"Active", img:["Hassaikai.webp"], userImg:"Kaidou.webp",
   info:"Kaidou has been using this kanabo for at least four decades. One of his iconic attacks he uses with this weapon is the 'Raimei Hakke (雷鳴八卦),' meaning 'Thunderclap Eight Trigrams.'",
   changes:[{ch:1049, ep:1076, set:{status:"Unknown"}}]},
  //Whole Cake Island//
  {n:"Walker", jp:"ウォーカー",
   type:"Projectile Weapons--Handguns--Revolvers--Single-Action Revolvers",
   ch:851, ep:817, arc:"Whole Cake Island", user:"Charlotte Family", status:"Active", img:["Walker.webp"], userImg:["Charlotte-Family.webp"],
   info:"The full name of the gun is .36 Caliber Percussion \"Walker\" (パーカッションロック式36口径「ウォーカー」). Their bullets are capable of penetrating the armored exoskeletons of the Vinsmoke siblings."},
  {n:"Candy Jacket", jp:"キャンディジャケット",
   type:"Ammunition & Projectiles--Small Arms & Manual Ammunition--Bullets",
   ch:851, ep:817, arc:"Whole Cake Island", user:"Charlotte Family", status:"Active", img:["Candy-Jacket.webp"], userImg:["Charlotte-Family.webp"],
   info:"These projectiles were created especially to penetrate the armored exoskeletons of the Vinsmoke siblings."},
  {n:"KX Launcher", jp:"KXランチャー", en:"",
   type:"Projectile Weapons--Long Guns & Shoulder-Fired Weapons--Infantry Launchers--Rocket Launchers--RPGs", category:[], artificer:"Caesar Clown",
   ch:859, ep:828, arc:"Whole Cake Island", user:"Caesar Clown, Capone Bege", status:"Active", img:["KX-Launcher.webp"], userImg:["Caesar-Clown.webp","Capone-Bege.webp"],
   info:"The RPG was designed especially to assassinate Big Mom using the poisionous bullets it can launch that can deliver 5 grams of organophosphate toxin in a target's body upon injection."},
  {n:"Mogura", jp:"土竜 \"モグラ\"", en:"Earth/Mole Dragon",
   type:"Poles--Bladed Polearms--Thrusting Bladed Polearms--Tridents", category:[],
   ch:862, ep:832, arc:"Whole Cake Island", user:"Charlotte Katakuri", status:"Active", img:["Mogura.webp"], userImg:"Mogura.webp",
   info:"Katakuri uses his Mochi Mochi no Mi devil fruit ability to store the Mogura in his body."},
  //Reverie//
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1181, ep:null, set:{n:"Nemesis", jp:"天罰剣 \"ネメシス\"", en:"Divine Judgment Sword",
    type:"Swords--Straight, Double-Edged Swords--Two-Handed / Greatswords--Zweihänders", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Nemesis.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:""}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1183, ep:null, set:{n:"Gram", jp:"憤怒剣 \"グラム\"", en:"Wrath Sword",
    type:"Swords--Curved, Single-Edged Swords--Light/One-Handed Blades--Sabres", user:"Shepherd Family (Shepherd Sommers), Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Gram.webp", userImg:["Shepherd-Sommers.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Founding Weapons belonging to the Shepherd Family. Sommers stated that the saber can convert the user's wrath into strength."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1187, ep:null, set:{n:"Stigma", jp:"怨魔剣 \"スティグマ\"", en:"Vengeful Demon Sword",
    type:"Swords--Straight, Double-Edged Swords--Hand-and-a-Half--Longswords", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Stigma.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Founding Weapons. Imu can launch the sword as a barrage of Omen (Maki) from his hand, where Stigma becomes extremly long and huge. Imu can also use his sentient dark fireballs as a designated target for the sword to be shot at."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1188, ep:null, set:{n:"Bohu", jp:"虚無剣 \"ボーフー\"", en:"Emptiness Sword",
    type:"Swords--Curved, Single-Edged Swords--Light/One-Handed Blades--Cutlasses", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Bohu.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Foundinng Weapons. Imu stated that the cutlass can devour life energy. Thus, it can wither trees and weaken and immobilize any living being after piercing them."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1189, ep:null, set:{n:"Tohu", jp:"混沌剣 \"トーフー\"", en:"Chaos Sword",
    type:"Swords--Curved, Single-Edged Swords--Light/One-Handed Blades--Cutlasses", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Founding Weapons. It was mentioned by Imu, but is yet to be appear in the story."}},
    {ch:1192,ep:null, set:{img:"Tohu.webp",
      info:"One of the 19 Founding Weapons. Its appearance is very similar to Bohu and Imu summons both in tandem during his move, 'Tohu wa-Bohu' (空虚の盾\"トーフー・ワー・ボーフー\", \"Shield of Emptiness\"). It is a defensive move that summons an immensely tough Omen (Maki) shield capable of blocking a barrage of punches from Luffy in Gear 5, hurting Luffy's fists in the process."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1189, ep:null, set:{n:"Fragarach", jp:"海神剣 \"フラガラッハ\"", en:"Sea God Sword",
    type:"Swords--Straight, Double-Edged Swords--Hand-and-a-Half--Longswords", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Fragarach.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Foundinng Weapons. When Imu pointed the sword at a tree, the latter withered away instantly, which somewhat resembles the ability of Bohu."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1189, ep:null, set:{n:"Axe of Xingtian", jp:"刑天の斧", en:"Axe of Punishing Heaven",
    type:"Axes--One-Handed Axes--Battleaxes", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Axe-of-Xingtian.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Foundinng Weapons. It seems to be capable of producing flame when used."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1189, ep:null, set:{n:"Longinus", jp:"聖命槍 \"ロンギヌス\"", en:"Holy Life Spear",
    type:"Poles--Bladed Polearms--Thrusting Bladed Polearms--Bladed Spears", user:"Rimoshifu Family (Rimoshifu Killingham), Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Longinus.webp", userImg:["Rimoshifu-Killingham.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Founding Weapons belonging to the Rimoshifu Family. A user can shoot blast of lightning from the head of the weapon resembling a laser. Being summoned through Omen (Maki), the weapon can be brought back (like immortality) when damaged or destroyed."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1189, ep:null, set:{n:"Muramasa", jp:"村正", en:"Village Correctness",
    type:"", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Foundinng Weapons. It was mentioned by Sommers in Elbaph, but is yet to be appear in the story."}}]},
  {n:"Unnamed Founding Weapon", ch:907, ep:886, arc:"Reverie", user:"Members of the First 20", status:"Inactive", img:["Founding-Weapons.jpg"], userImg:"First-Twenty.webp", category:["Legendary Weapons--Founding Weapons"],
   type:"Unknown", info:"One of the 19 Foundinng Weapons. Not much is known about it yet.",
   changes:[{ch:1190, ep:null, set:{n:"Honebami Toshiro", jp:"骨喰藤四郎", en:"Toshiro's Bone-Eater",
    type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", user:"Unknown World Noble family, Nerona Imu", past:"Members of the First 20",
    status:"Active", img:"Honebami-Toshiro.webp", userImg:["World-Noble.webp", "Nerona-Imu.webp"],
    info:"One of the 19 Foundinng Weapons. Imu can summon the sword with two Omen (Maki) snakes. They bite enemies jointly with the swords slashes. According to Imu, Scopper Gaban surviving the sword's wrath with only the cost of one arm is an impressive."}}]},
  //Wano Country Act 1//
  {n:"Nidai Kitetsu", jp:"二代鬼徹", en:"Second Generation Ogre/Oni Piercer",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana", category:["Great Grade (Ōwazamono)", "Cursed Swords"], artificer:"Kotetsu",
   ch:912, ep:897, arc:"Wano Country Act 1", user:"Kouzuki Sukiyaki", past:"Kotetsu", status:"Stored", img:"Nidai-Kitetsu.webp", userImg:"Sukiyaki.webp",
   info:"Temporarily borrowed by Luffy in Wano."},
  {n:"Karakuri Sword", jp:"絡繰刀 \"カラクリとう\"", en:"Entanglement Sword",
   type:"Swords--Curved, Single-Edged Swords--Japanese Single-Edged Blades--Katana",
   ch:916, ep:904, arc:"Wano Country Act 1", user:"Holed'em", status:"Active", img:"Karakuri-Sword.webp", userImg:"Karakuri-Sword.webp",
   info:"As a mechanized sword, Karakuri may have some sort of feature, which is unknown.",
   changes:[{ch:917, ep:905, set:{status:"Unknown"}}]},
  //Wano Country Act 3//
  {n:"Karakuri Rasento", jp:"絡繰螺旋刀", en:"Trick Mechanism Screw Sword",
   type:"Swords--Curved, Single-Edged Swords--Light/One-Handed Blades--Daos", category:[],
   ch:982, ep:989, arc:"Wano Country Act 3", user:"Sasaki", status:"Active", img:["Karakuri-Rasento.webp"], userImg:"Sasaki.webp",
   info:"As a mechanized sword, it has a few sharp flaps on it diagonally. When activated, they rotate around the sword like a drill.",
   changes:[{ch:1019, ep:1041, set:{status:"Unknown"}}]},
  {n:"Takeru", jp:"建 \"タケル\"", en:"Leader of a fearless tribe; to build",
   type:"Bludgeon Weapons--Clubs--Simple Clubs--Kanabō", category:[],
   ch:983, ep:990, arc:"Wano Country Act 3", user:"Yamato", status:"Active", img:["Takeru.webp"], userImg:"Takeru.webp",
   info:"Yamato can deliver the iconic attack, 'Raimei Hakke (雷鳴八卦),' meaning 'Thunderclap Eight Trigrams.', like Kaidou with Takeru. However, the former needs to use both hands while the latter can perform it with one hand."},
  {n:"Sorcery Clima-Tact-Zeus Model", jp:"魔法の天候棒 \"ソーサリー・クリマ・タクト\"", en:"Magical Weather Staff",
   type:"Poles--Non-Bladed Polearms--Staves & Modular Polearms--Telescoping Staves", category:["Dial Enhanced Weapons","Homies"],
   ch:1015, ep:1037, arc:"Wano Country Act 3", user:"Nami", status:"Active", img:["Zeus-Clima-Tact.webp","Zeus-Clima-Tact2.webp","Zeus-Clima-Tact3.webp"], userImg:"Nami-Onigashima.jpg", artificer:"Usopp",
   info:"The Sorcery Clima-Tact gets possessed by the soul of Zeus, turning it into a homie. As a result, Zeus can shapeshift its appearance, turning it into a mace (or any other shape) as needed. Zeus can also come out of the weapon and attack directly. His eyes and mouth can be visible on the weapon when he talks. Due to the extreme offensive capabilities of Zeus, the weapon is leagues above its previous models."},
];
