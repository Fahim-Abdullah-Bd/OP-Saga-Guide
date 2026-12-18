/* =====================================================================
   SHIP DATA  -  one object per ship, in any order (the page sorts by itself).
   REQUIRED:  n        Japanese name (romanised)        en       English name (the card title)
              faction  "Pirate Ship" | "Marine Ship" | "World Government Ship" | "Revolutionary Army Ship" |
                       "Kingdom Naval Forces Ship" | "Sky Island Ship" | "Civilian Ship" | "Ancient Weapon" | "Others"
                       (the page only looks for the key word: pirate, marine, world, revolution, kingdom, sky, civil, ancient)
                       The faction decides the card's colours, glow and wax seal.
              ch       first manga chapter (number)     ep       first Toei episode (number, null = not in the anime yet)
              arc      arc of the first appearance (the Arc Selection menu is built from these, exactly as typed)
              crew     crew name        captain  captain name
              op       operation (Flagship, Primary Vessel, Transport Ship ...)
              status   Active, Inactive, Destroyed, Unknown ...   desc  description ("\n" = new paragraph)
   OPTIONAL:  type     one or two labels: ["Galleon","Drakkar"]  (or "Galleon, Drakkar"). Empty / "-" = no type.
              wit      first WIT episode  (number; null = not in the WIT anime; leave it out = shown as "—")
              la       first live-action appearance [season, episode]  (null = not in the show; leave it out = "—")
              chText / epText / witText / laText  text printed instead of the number (chText: e.g. "Chapter 8 (cover story)"; the real ch still orders the cards)
              img      ship image/video   crewImg   crew image/video   captainImg   captain image/video
                       (files inside imgDir below; .mp4/.webm play inside the card; no file = "?" symbol)
                       Each can also be a LIST that plays one after another with dots under the image:
                       img:["a.gif", "b.gif"]   or   img:["a.gif", {src:"b.png", sec:3}]   (sec = seconds a still image stays up)
              companions  [{en, n, type, op, head, img, desc, status, ch, ep, changes}]  COMPANION VESSELS: named smaller ships that work under this ship
                       (an attack boat, a ship of its fleet ...). A ship with at least one visible companion gets a flip button;
                       the back lists them: name (en, plus optional Japanese n), picture, and a scrollable box with
                       type (one or two labels, like the ship), op (operation), head (who manages / commands / operates it), description, status.
                       Give a companion ch AND ep to keep it hidden until the visitor reaches them (leave both out = shown with the ship).
                       A companion can have its own changes:[{ch, ep, set:{status:"Destroyed"}}]. img can be a list like the others.
              look     CUSTOM COLOURS for one ship (the seal and the Faction Filter still follow "faction"):
                       look:"bigmom"  (a preset from SHIP_CONFIG.looks below)   or   look:{c1:"#f06fb0", c2:"#5b1a3c", glow:"#ff7ac8", pat:"dots"}
                       c1 main colour, c2 second colour, tc ribbon text colour (automatic if left out), glow (defaults to c1),
                       pat "diagonal" | "stripes" | "dots" | "checks" | "none" | any CSS gradient. Anything left out keeps the faction's look.
              factionLabel  text printed on the Faction row, e.g. "Emperor Big Mom's Ships" (the real faction is still used for the seal + filter)
   changes  [{ch, ep, wit, la, set:{...}}]  SPOILER CHANGES, in the order they happen.
                       Once the visitor has reached that chapter / episode, the fields inside "set" replace the old ones.
                       Any field may go inside "set": n, en, type, faction, crew, captain, op, status, desc,
                       img, crewImg, captainImg.
   ===================================================================== */
  /* ---- CUSTOM FACTIONS (optional): a faction you add here gets its own seal, colours, filter entry and header number.
        Use it on a ship with  faction:"Sun Pirates"  (the key, short, label or anything matching "match").
  factions: {
    sunpirates: {
      short: "Sun Pirates",                 // name in the Faction Filter + the header numbers
      label: "Sun Pirates' Ship",           // text on the Faction row of the card
      match: "sun pirate",                  // optional: any faction text containing this also counts (regular expression, any case)
      wax: "#f39c12", waxDark: "#a35c00",   // the wax colour (light, dark)
      symbol: "#3d1f00",                    // colour of the pressed symbol: this is what {S} means in the seal below
      seal: '<circle cx="32" cy="32" r="9" fill="{S}"/><path d="M32 13v7M32 44v7M13 32h7M44 32h7M19 19l5 5M40 40l5 5M45 19l-5 5M24 40l-5 5" fill="none" stroke="{S}" stroke-width="3" stroke-linecap="round"/>',
      look: { c1: "#ff9f1c", c2: "#3d1f00", pat: "diagonal" }   // the card's standard colours for this faction
    }
  },
  /* ---- CUSTOM PATTERNS (optional): then use  look:{pat:"waves"}  on a ship or inside a faction's look.
  patterns: {
    waves: { css: "repeating-radial-gradient(circle at 0 100%, transparent 0 14px, rgba(255,255,255,.25) 14px 18px)", size: "40px 40px" }
  },*/
window.SHIP_CONFIG = {
  imgDir: "OPSG Images/ships/",   // ONE folder for every ship / crew / captain image or video
  showFaction: true,               // false = hide the "Faction" row on the cards (the colours, seal and filter still work)
factions: {
bigmom: {
    short:  "Big Mom Pirates",
    label:  "Totto Land Grand Fleet",
    match:  "big mom",
    wax: "#ff1493", waxDark: "#8b0046",
    symbol: "#ffe4e1",
    seal: '<path d="M32 14c-3 0-6 3-6 7 0-4-3-7-6-7s-5 3-5 6c0-3-3-5-6-2s0 6 3 7c-3 1-4 4-2 7s4 2 6 0c-1 3 1 6 4 6s5-3 5-6c0 3 3 6 6 6s5-3 4-6c3 2 5 3 6 0s1-6-2-7c3-1 4-4 2-7s-3-2-5 0c0-3-2-6-5-6z" fill="{S}"/><circle cx="32" cy="32" r="9" fill="#ff69b4"/><circle cx="29" cy="30" r="1.5" fill="{S}"/><circle cx="35" cy="30" r="1.5" fill="{S}"/><path d="M29 35q3 3 6 0" fill="none" stroke="{S}" stroke-width="1.5" stroke-linecap="round"/>',
    look: { c1: "#ff69b4", c2: "#ffe4e1", tc: "#000000", glow: "#ff1493", pat: "dots" }},
business: {
    short:  "Business Ships",
    label:  "Commercial Service Ship",
    match:  "baratie",
    wax: "#d35400", waxDark: "#78281f",
    symbol: "#fdfefe",
    seal: '<rect x="18" y="22" width="28" height="20" rx="3" fill="{S}"/><path d="M24 22v-4a4 4 0 018 0v4" fill="none" stroke="{S}" stroke-width="3"/><path d="M32 28v8M28 32h8" fill="none" stroke="#2F4F4F" stroke-width="2" stroke-linecap="round"/>',
    look: { c1: "#2F4F4F", c2: "#CC5500", tc: "#F5F5F5", glow: "#FF7F50", pat: "diagonal" }},
  baroqueworks: {
    short:  "Baroque Works",
    label:  "Baroque Works Ship",
    match:  "baroque",
    wax: "#6c3483", waxDark: "#311432",
    symbol: "#f1c40f",
    seal: '<path d="M22 28l-8-6s-2 6 2 12l6 4zM42 28l8-6s2 6-2 12l-6 4z" fill="{S}"/><circle cx="32" cy="27" r="9" fill="{S}"/><circle cx="29" cy="25" r="1.5" fill="none"/><circle cx="35" cy="25" r="1.5" fill="none"/><path d="M29 31h6v3h-6z" fill="none"/>',
    look: { c1: "#4B2456", c2: "#EAA83B", tc: "#FFFFFF", glow: "#9B59B6", pat: "checks" }},
  sunpirates: {
    short:  "Sun Pirates",            // shown in the Faction Filter and the header numbers
    label:  "Sun Pirates' Ship",      // shown on the card's Faction row
    match:  "sun pirate",             // optional: any faction text containing this also counts
    wax: "#f39c12", waxDark: "#a35c00",   // wax colour (light, dark)
    symbol: "#3d1f00",                // colour of the pressed symbol, written {S} in the seal
    seal: '<circle cx="32" cy="32" r="9" fill="{S}"/><path d="M32 13v7M32 44v7M13 32h7M44 32h7M19 19l5 5M40 40l5 5M45 19l-5 5M24 40l-5 5" fill="none" stroke="{S}" stroke-width="3" stroke-linecap="round"/>',
    look: { c1:"#ff9f1c", c2:"#3d1f00", pat:"diagonal" }},
  supernova: {
    short:  "Supernovas",
    label:  "Supernova Ship",
    match:  "supernova",
    wax: "#F1C40F", waxDark: "#B7950B",
    symbol: "#121212",
    seal: '<path d="M18 44L46 54M46 44L18 54" stroke="{S}" stroke-width="3.4" stroke-linecap="round"/><path d="M32 13c-8.5 0-14 5.2-14 12 0 4.2 2 6.9 5 8.6V41h18v-6.4c3-1.7 5-4.4 5-8.6 0-6.8-5.5-12-14-12z" fill="{S}"/><circle cx="26.5" cy="26" r="3.6" fill="#F1C40F"/><circle cx="37.5" cy="26" r="3.6" fill="#F1C40F"/><path d="M32 29.5l-2.2 4.5h4.4z" fill="#F1C40F"/><path d="M27.5 36.5v4M32 36.5v4M36.5 36.5v4" stroke="#F1C40F" stroke-width="1.4"/>',
    look: {c1: "#F1C40F",c2: "#1A1A1A",tc: "#FFFFFF",glow: "#F39C12",pat: "bubbles"}},
  underworld: {
    short:  "Underworld",
    label:  "Underworld Broker Vessel",
    match:  "underworld",
    wax: "#6C2483", waxDark: "#4A001F",
    symbol: "#FFFFFF",
    seal: '<path d="M20 22h24M24 22l2-10h12l2 10" stroke="{S}" stroke-width="3" stroke-linecap="round" fill="{S}"/><path d="M15 22q17-4 34 0" stroke="{S}" stroke-width="3" stroke-linecap="round"/><ellipse cx="25" cy="28" rx="4" ry="2.5" transform="rotate(-10 25 28)" fill="#111111" stroke="{S}" stroke-width="1.5"/><ellipse cx="39" cy="28" rx="4" ry="2.5" transform="rotate(10 39 28)" fill="#111111" stroke="{S}" stroke-width="1.5"/><path d="M22 34q10 7 20 0" fill="none" stroke="{S}" stroke-width="2.5" stroke-linecap="round"/><path d="M20 33l2 2M44 33l-2 2" stroke="{S}" stroke-width="2" stroke-linecap="round"/>',
    look: {c1: "#111116",c2: "#6C2483",tc: "#FFFFFF",glow: "#111116",pat: "syndicate_mesh"}},
  beastpirates: {
    short:  "Beasts Pirates",
    label:  "Beasts Pirates Naval Force",
    match:  "kaido",
    wax: "#053976", waxDark: "#641E16",
    symbol: "#F1C40F",
    seal: '<path d="M18 16c-6 2-10 8-10 14 0 5 4 6 7 4 3-2 1-6-2-5-2 1-3-3 0-6 3-3 8-4 13-1M46 16c6 2 10 8 10 14 0 5-4 6-7 4-3-2-1-6 2-5 2 1 3-3 0-6-3-3-8-4-13-1" fill="none" stroke="{S}" stroke-width="3" stroke-linecap="round"/><path d="M25 20h14l3 12-5 13H27l-5-13z" fill="{S}"/><circle cx="27" cy="27" r="2.5" fill="#C0392B"/><circle cx="37" cy="27" r="2.5" fill="#C0392B"/><path d="M29 37v4M32 37v4M35 37v4" stroke="#C0392B" stroke-width="1.8" stroke-linecap="round"/>',
    look: {c1: "#053976",c2: "#305CDE",tc: "#FFFFFF",glow: "#053976",pat: "beast_fur"}},
  blackbeard: {
    short:  "Blackbeard Pirates",
    label:  "Blackbeard Pirates' Ship",
    match:  "blackbeard",
    wax: "#25282B", waxDark: "#000000",
    symbol: "#E8E6E1",
    seal: '<path d="M14 14l36 36M50 14L14 50M32 10v44M10 32h44" stroke="{S}" stroke-width="3" stroke-linecap="round"/><circle cx="10" cy="32" r="2" fill="{S}"/><circle cx="54" cy="32" r="2" fill="{S}"/><circle cx="32" cy="10" r="2" fill="{S}"/><circle cx="32" cy="54" r="2" fill="{S}"/><circle cx="14" cy="14" r="2" fill="{S}"/><circle cx="50" cy="50" r="2" fill="{S}"/><circle cx="50" cy="14" r="2" fill="{S}"/><circle cx="14" cy="50" r="2" fill="{S}"/><circle cx="32" cy="30" r="7.5" fill="{S}"/><path d="M28 36.5v2.5M32 36.5v2.5M36 36.5v2.5" stroke="{S}" stroke-width="1.8" stroke-linecap="round"/><circle cx="29" cy="28.5" r="1.6" fill="#252525"/><circle cx="35" cy="28.5" r="1.6" fill="#252525"/>',
    look: {c1: "#252525",c2: "#C0292B",tc: "#E8E6E1",glow: "#000000",pat: "syndicate_mesh"}},
  crossguild: {
    short:  "Cross Guild",
    label:  "Cross Guild",
    match:  "cross guild",
    wax: "#E74C3C", waxDark: "#D1E231",
    symbol: "#FFFFFF",
    seal: '<circle cx="32" cy="32" r="14" fill="{S}"/><path d="M22 22q10-6 20 0" fill="none" stroke="#2980B9" stroke-width="2.5" stroke-linecap="round"/><circle cx="26" cy="27" r="2.5" fill="#2980B9"/><circle cx="38" cy="27" r="2.5" fill="#2980B9"/><circle cx="32" cy="32" r="4.5" fill="#C0392B"/><path d="M25 39q7 5 14 0" fill="none" stroke="#2980B9" stroke-width="2.5" stroke-linecap="round"/><path d="M18 20l5 4M46 20l-5 4" stroke="#C0392B" stroke-width="2" stroke-linecap="round"/>',
    look: {c1: "#E74C3C",c2: "#6C2483",tc: "#EEEA62",glow: "#E74C3C",pat: "vertical"}}},
patterns: {
  vertical: {css: "linear-gradient(90deg, #FFFFFF 50%, transparent 50%)",size: "40px 100%"},
  waves: { css:"repeating-radial-gradient(circle at 0 100%, transparent 0 14px, #FADADD 14px 18px)", size:"40px 40px" },
  lightning: {css: "linear-gradient(135deg, rgba(255,255,255,0.15) 25%, transparent 25%), linear-gradient(225deg, rgba(255,255,255,0.15) 25%, transparent 25%), linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%), linear-gradient(315deg, rgba(255,255,255,0.15) 25%, #2a251d 25%)", size: "30px 30px"},
  sunburst: {css: "repeating-conic-gradient(from 0deg, rgba(255,165,0,0.2) 0deg 15deg, transparent 15deg 30deg)",size: "60px 60px"},
  bubbles: {css: "radial-gradient(circle, rgba(26, 26, 26, 0.2) 25%, transparent 10%), radial-gradient(circle, rgba(26, 26, 26, 0.2) 25%, transparent 10%)",size: "40px 40px"},
  syndicate_mesh: {css: "radial-gradient(circle, rgba(142, 68, 173, 0.15) 25%, transparent 25%), linear-gradient(45deg, transparent 46%, rgba(0, 0, 0, 0.4) 47%, rgba(0, 0, 0, 0.4) 52%, transparent 53%)",size: "36px 36px"},
  beast_fur: {css: "repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 3px, transparent 3px, transparent 7px)",size: "24px 24px"},
  cracked_glass: {css: "linear-gradient(60deg, rgba(232, 230, 225, 0.25) 1px, transparent 1px), linear-gradient(-60deg, rgba(232, 230, 225, 0.25) 1px, transparent 1px), linear-gradient(0deg, rgba(232, 230, 225, 0.15) 1px, transparent 1px)",size: "45px 45px"}}};
SHIP_CONFIG.looks = {};
window.SHIP_DATA = [
  /* Post-Enies Lobby */
  {n:"Reddo Fōsu-gō", en:"Red Force", type:["Galleon","Drakkar"], faction:"Pirate Ship",
   ch:434, ep:316, la:[1,1], arc:"Post-Enies Lobby", crew:"Red Hair Pirates", captain:"Shanks", op:"Flagship", status:"Active",
   img:"Red-Force.webp", crewImg:"Red-Hair-Pirates.webp", captainImg:["Shanks.webp","Shanks-LA.webp"],
   desc:"Red dragon-like figurehead, four masts, and a few palm trees in between the mizzenmast and jiggermast."},
  /* Romance Dawn */
  {n:"Misu Rabu Dakku-gō", en:"Miss Love Duck", type:["Caravel"], faction:"Pirate Ship",
   ch:2, ep:1, la:[1,1], arc:"Romance Dawn", crew:"Alvida Pirates", captain:"Alvida", op:"Primary Vessel", status:"Active",
   img:"Miss-Love-Duck.webp", crewImg:"Alvida-Pirates.webp", captainImg:"Alvida.webp",
   desc:"A long duck head as the figurehead, three masts, red hearts on three of the four sails and the sides, and a pink-white body.",
   changes:[
    {ch:40, ep:47, la:[1,3], set:{status:"Unknown"}}]},
  /* Orange Town */
  {n:"Biggu Toppu-gō", en:"Big Top", type:["Bomb Ketch"], faction:"Pirate Ship",
   ch:8, ep:4, la:[1,2], laTest:"Never shown in the Live Action", arc:"Orange Town", crew:"Buggy Pirates", captain:"Buggy", op:"Flagship", status:"Active",
   img:"Big-Top.webp", crewImg:"Buggy-Pirates.webp", captainImg:"Buggy.webp",
   desc:"An elephant figurehead with its trunk being a cannon (and two more cannons on the prow), multiple circus tent designs on the deck, red and white stripes as the color of the crow's nests, and a dark red body. The crew's Jolly Roger is painted on the foremost sail. There seem to be three masts.",
   changes:[
    {ch:525,  ep:422,  set:{captain:"Alvida", captainImg:"alvida.webp"}},
    {ch:593,  ep:512,  set:{captain:"Buggy",  captainImg:"buggy.jpg"}},
    {ch:1082, ep:1116, set:{op:"Unknown", faction:"Cross Guild", crewImg:"Cross-Guild.webp"}}]},
  /* Syrup Village */
  {n:"Machina Hareruya-gō", en:"Machina Hallelujah", type:["Fluyt"], faction:"Pirate Ship",
   ch:22, ep:18, la:[1,3], laText:"Never shown in the Live Action", arc:"Syrup Village", crew:"Gaimon's crew", captain:"Gaimon", op:"Primary Vessel", status:"Unknown",
   img:"Machina-Hallelujah.webp", crewImg:"gaimon-crew.webp", captainImg:"Gaimon.webp",
   desc:"Dragon-like figurehead, small body with three masts, patches on the foresail and the top sail of the mainmast, and three cannons on the ship's right side."},
  {n:"Bezan Burakku-gō", en:"Bezan Black", type:["Brig"], faction:"Pirate Ship",
   ch:26, ep:10, la:[1,3], laText:"Never shown in the Live Action", arc:"Syrup Village", crew:"Black Cat Pirates", captain:"Captain Kuro", op:"Primary Vessel", status:"Active",
   img:"Bezan-Black.webp", crewImg:"Black-Cat-Pirates.webp", captainImg:"captain-kuro.jpg",
   desc:"A black cat as the figurehead with three cat claws as decorations on the bulwark on each side of the prow. The ship has a red and black design with a green base for the hull. There are semicircle bulwark terraces on the port and starboard sides.",
   changes:[
    {ch:40, ep:17, la:[1,3], set:{op:"Unknown", status:"Unknown",
     desc:"A black cat as the figurehead with three cat claws as decorations on the bulwark on each side of the prow. The ship has a red and black design with a green base for the hull. There are semicircle bulwark terraces on the port and starboard sides. After her front keel was destroyed, it is unknown what happened to the ship following the Syrup Village Arc."}}]},
  {n:"Gōingu Merī-gō", en:"Going Merry", type:["Caravel"], faction:"Pirate Ship",
   ch:41, ep:17, la:[1,3], arc:"Syrup Village", crew:"Straw Hat Pirates", captain:"Monkey D. Luffy", op:"Primary Vessel", status:"Active",
   img:["Going-Merry.webp","Going-Merry-LA.webp"], crewImg:["Straw-Hat-Pirates.webp","Straw-hat-going-merry.jpg"], captainImg:"Luffy.webp",
   desc:"Sheep figurehead and aesthetics, woody brown body with white details, bulwarks, and handrails, and a black bottom part of the hull. She features two masts with a single sail on the mainmast containing the Straw Hat Jolly Roger. The other mast contains a triangular mizzen sail with red and white stripes. There is a jib, too. The crow's nest on the mainmast is spacious. Both masts have a small Straw Hat flag on top of them.\nThere is one cannon above the prow of the ship with the gun deck and storage unit right behind it. This gun deck contains the anchoring capstan. Meanwhile, the main cannon is on the starboard side of the stern on the poop deck. Two other cannons are pointed at port and starboard. Another part of the gun deck is right between the women's quarter (berth deck) and the conference room (top) in the stern.\nNami's tangerine groves are on the roof of the conference room. The ship's bathroom is below the poop deck (accessible through a door by the deck stair) that features a watering machine with bicycle pedals. Pedaling it draws water and generates electricity for the ship. The men's quarter is on the bowside of the ship's berth deck. The ship features a long rudder.\nOda showcased the diagram of the ship with its various rooms in SBS Volume 11.",
   changes:[
    {ch:430, ep:312, set:{status:"Destroyed"}}]},
  /* Baratie */
  {n:"Baratie", en:"Baratie", type:["Unknown"], faction:"Commercial Service Ship", look:{c1:"#1ED4B4",c2:"#D86C5A",tc:"#FFFF11",glow:"#3E2319",pat:"stripes"},
   ch:43, ep:20, la:[1,5], arc:"Baratie", crew:"Baratie Staff, Workers, & Customers", captain:"Zeff", op:"Floating Restaurant", status:"Active",
   img:["Baratie.webp","baratie-fins.webp","Baratie-LA.webp"], crewImg:"Baratie-staff.jpg", captainImg:["Zeff.webp","Zeff-LA.webp"],
   desc:"The Baratie is a medium-sized restaurant ship with two floors and a roof cabin at the top. It features a red and green design and a fish-like figurehead. The bottom floor is the largest and is the main restaurant, and the 2nd floor is slightly smaller and is the kitchen. The roof cabin is small and features a flat-top gable roof with the chimney coming out from its top. This cabin works as the staff's resting and living quarters.\nThe vessel has three masts. The main and mizzenmast are built on the 2nd floor on either side of the building structure. The smaller third mast is actually in front of the mizzenmast, but to one side of the building (on the entrance side). The mainmast has two large square sails, the mizzenmast has one large square sail, and the smaller mast has a small square sail and a spanker.\nThe ship has giant fins at the bottom (along the keels) that can be extended to the sides above the water's surface. This feature gives the ship more stabilization during harsh weather. Moreover, it also acts as a platform when the staff needs to fight during any oncoming attack, so as to keep the fighting out of the restaurant itself.",
   companions:[
    {en:"Sabagashira I", n:"Sabagashira Ichi-gō", img:"Sabagashira-I-(aux).webp", status:"Active", op:"Attack Boat", head:"None", type:"Pedal Boat", ch:53, ep:25, la:[1,5], laText:"Never shown in the Live Action",
     desc:"It is an auxiliary unit of the Baratie and consists mostly of the figurehead of the latter. Hence, the size of the boat is very small. It contains a dorsal fin, a rudder that resembles a tailfin, and a triple-barreled cannon that can be extended from the fish figurehead's mouth.\nThe boat's cockpit has enough space for two passengers, who can drive the boat using built-in pedals on the cockpit floor."},
    {en:"Sister Anko", n:"Shisutā Ankō", img:"Sister-Anko-(aux).webp", status:"Active", op:"Dessert Ship", head:"Patty", type:"Submarine", ch:626,ep:546,
     desc:"Sister Anko is an auxiliary unit of the Baratie that operates as a dessert ship. Currently, Patty manages this ship. It features an anglerfish design with the mouth being the entrance with 'DESSERT' written on it. Since it is a submarine, the ship is designed for observing the underwater ocean while eating.\nAbove the door are two hatches that resemble the eyes of the anglerfish. There is a platform in front of the entrance that stays above the water surface when the ship is above water, to let people board the ship. Meanwhile, like an anglerfish, the ship has a long extended lamp hanging from above the two hatches. The roof is full of bumpy designs. There is a periscope at the very top of the submarine.\nThe ship moves using a giant pedal wheel at the bottom and a fin-like rudder at the back. Its body is circular and the main beam is in the center.\nThe dining area is at the center of the submarine and remains underwater at all times. This part has glass walls."},
    {en:"Nasugasira", n:"Nasugashira-gō", img:"Nasugasira-(aux).webp", status:"Active", op:"Teppanyaki Ship", head:"Carne", ch:627,ep:547,
     desc:"Nasugasira is an auxiliary unit of the Baratie that operates as a teppanyaki ship. It is modeled after the Baratie's old appearance. Its most iconic feature is the figurehead, which was designed after the face that appeared on Sanji's first wanted poster. Additionally, the roof of the cabin has the ship's name, 'NASUGASIRA', written on it."}],
   changes:[
    {ch:626, ep:545, set:{img:["Baratie-upgraded.webp","baratie-fins.webp","Baratie-LA.webp"],
      desc:"The Baratie is a medium-sized restaurant ship with five floors and a roof cabin at the top. It features a red and green design and a fish-like figurehead. The bottom floor is the largest and is the main restaurant, and the 2nd floor is slightly smaller and is the kitchen. Afterward, the floors are the same size from 3rd to 5th and act as berth decks for the restaurant staff. The roof cabin is small and features a flat-top gable roof with the chimney coming out from its top.\nThe vessel has three masts. The main and mizzenmast are built on the 2nd floor on either side of the building structure. The smaller third mast is actually in front of the mizzenmast, but to one side of the building (on the entrance side). The mainmast has two large square sails, the mizzenmast has one large square sail, and the smaller mast has a small square sail and a spanker.\nThe ship has giant fins at the bottom (along the keels) that can be extended to the sides above the water's surface. This feature gives the ship more stabilization during harsh weather. Moreover, it also acts as a platform when the staff needs to fight during any oncoming attack, so as to keep the fighting out of the restaurant itself."}}]},
  {n:"Doreddonōto Sāberu-gō", en:"Dreadnaught Sabre", type:["Galleon"], faction:"Pirate Ship",
   ch:46, ep:21, la:[1,5], arc:"Baratie", crew:"Krieg Pirates", captain:"Krieg", op:"Flagship", status:"Destroyed",
   img:["Dreadnaught-Sabre.webp","Dreadnaught-Sabre-LA.webp"], crewImg:"Krieg-Pirates.webp", captainImg:["Krieg.webp","Don-Krieg-LA.webp"],
   desc:"Very large body with a figurehead of a saber-toothed tiger. There were giant tiger claws on the port and starboard side. The ship had four masts and several decks below the upper deck."},
  {n:"Hitsugibune", en:"Coffin Boat", type:["Raft","Flatboat"], faction:"Pirate Ship",
   ch:49, ep:23, la:[1,5], arc:"Baratie", crew:"Dracule Mihawk", captain:"Dracule Mihawk", op:"Primary Vessel", status:"Active",
   img:["Hitsugibune.webp","Hitsugibune_Two.webp"], crewImg:"dracule-mihawk.gif", captainImg:"dracule-mihawk.jpeg",
   desc:"A small craft with a coffin-like look, black hull, and a single mast with a black sail. The mast with its yard resembles a crucifix and also Mihawk's sword, Yoru. The boat has two candles on each side with green flames. There is a single seat at the center in front of the mast for Mihawk. There is not much space on the boat."},
  {n:"Kyakusen Ōbitto Gō", en:"Orbit", type:["Cruise"], faction:"Civilian Ship",
   ch:56, ep:26, la:[1,5], arc:"Baratie", crew:"Unknown", captain:"Unknown", op:"Sightseeing Vessel", status:"Destroyed",
   img:"Orbit.webp", crewImg:"", captainImg:"",
   desc:"A large wine bottle with a cork attached as the figurehead, three masts with the fore and mainmast having two square sails each, and the mizzenmast having a lateen sail, and a yellow-pink hull and cabins. Orbit had a standard rudder and a unique flag design. There were four crow's nests in total on the fore and mainmasts."},
  {n:"Kukkingu Jōji-gō", en:"Cooking George", type:["Unknown"], faction:"Pirate Ship",
   ch:56, ep:26, la:[1,5], arc:"Baratie", crew:"Cook Pirates", captain:"Zeff", op:"Primary Vessel", status:"Destroyed",
   img:"Cooking-George.webp", crewImg:"Cook-Pirates.webp", captainImg:"Zeff-pirate.webp",
   desc:"The ship features a duck with a chef's hat and neckerchief as the figurehead. At the base of the figurehead are a knife and a fork pointed toward each side of the prow. There are at least two masts with two square sails on each and a chef's hat on top of each mast (above the crow's nest).\nThe ship has several yellow rings on the side across the gunwale. The side of the yards features some sickle- or horn-like parts."},
  {n:"Shimashima Shoppingu-gō", en:"Shimashima Shopping", type:["Sloop"], faction:"Civilian Ship",
   ch:68, ep:30, la:[1,5], laText:"Never shown in the Live Action", arc:"Baratie", crew:"Sanji", captain:"Sanji", op:"Transport Vessel", status:"Active",
   img:["Shimashima-Shopping.webp","Shimashima-Shopping-two.webp"], crewImg:"Sanji-zero.webp", captainImg:"Sanji.jpg",
   desc:"As a transport vessel, the vessel has no armament. Its hull is shaped like a frying pan (with the bowsprit resembling its handle) and has green stripes, a single mast that also operates as a chimney, and a deckhouse that resembles an upside-down saucepan and operates as a kitchen.\nThe mast comes out from the top of the deckhouse. It has a single square sail. The bottom two corners of the sail are connected to the boat's sides.",
   changes:[
    {ch:75, ep:33, la:[1,5], set:{status:"Destroyed",
     desc:"As a transport vessel, it had no armament. Its hull was shaped like a frying pan (with the bowsprit resembling its handle) and had green stripes, a single mast that also operated as a chimney, and a deckhouse that resembled an upside-down saucepan and operated as a kitchen.\nThe mast came out from the top of the deckhouse. It had a single square sail. The bottom two corners of the sail were connected to the boat's sides."}}]},
  {n:"Kaigun-sen", en:"Standard Marine Ships", type:["Cruise","Sloop"], faction:"Marine Ship",
   ch:43, ep:1, la:[1,1], arc:"Baratie", crew:"Marine Squads", captain:"Variable", op:"Standard Ship", status:"Active",
   img:["Standard-Marine-ship.webp","marine-ship-77th.webp"], crewImg:"One-Piece-Marines.webp", captainImg:"",
   desc:"Small- to medium-sized ships with three masts, a jib, and a triangular mizzen sail. Their bodies have the same turquoise and blue colors as most other Marine vessels. Two to four large cannons stick out from the bow by the bowsprits. Six additional cannons are there on the port and starboard of the gun deck; four to the bow side, two to the stern side with 'MARINE' written in between (and a Marine symbol in white beneath the text). There is a large two-layered circular cabin in the center of the ship. The mainmast comes out from the top of it. Her fore course and main course have the Marine's symbol on them. Meanwhile, the fore-topsail and main-topsail have 'MARINE' written on them. Both the fore and mainmast have two crow's nest-style lookouts. Each mast has a triangular Marine flag on the very top. Some standard Marine ships have the squad's branch number on the mizzen sail."},
  /* Arlong Park */
  {n:"Purinpurin no Kaigun-sen", en:"Pudding Pudding's Marine Ship", type:["Cruise"], faction:"Marine Ship",
   ch:75, ep:34, la:[1,7], laText:"Never shown in the Live Action", arc:"Arlong Park", crew:"Marine 77th Branch", captain:"Commodore Pudding Pudding", op:"Standard Ship", status:"Destroyed",
   img:"marine-ship-77th.webp", crewImg:"", captainImg:"Pudding-Pudding.webp",
   desc:"A standard Marine ship with Pudding being the captain. Aside from the square-rigged spritsail, the ship's other distinct feature was that she lacked the traditional front cannons. Instead, there were two additional cannons on the gun deck on port and starboard sides. It also had its branch number, 77, written on the mizzen sail."},
  {n:"Nezumi no Kaigun-sen", en:"Nezumi's Marine Ship", type:["Cruise"], faction:"Marine Ship",
   ch:76, ep:34, la:[1,7], arc:"Arlong Park", crew:"Marine 16th Branch", captain:"Captain Nezumi", op:"Standard Ship", status:"Active",
   img:"Nezumi's_Ship.webp", crewImg:"Marine-16th-Branch.webp", captainImg:"Nezumi.webp",
   desc:"A standard Marine ship with Nezumi being the captain. The ship's body is mostly blue with white details, keel, gunwale, and railing. It has a mouse-like aesthetic. The sails on the fore and mainmast are partially flown in a semicircular way so that the Marine's symbol on them resembles a mouse's nose. Both of these masts feature two crow's nests. The mizzenmast has a triangular sail."},
  {n:"Shāku Supābu-gō", en:"Shark Superb", type:["Cutter"], faction:"Pirate Ship",
   ch:77, ep:35, la:[1,7], arc:"Arlong Park", crew:"Arlong Pirates", captain:"Arlong", op:"Primary Vessel", status:"Active",
   img:"Shark-Superb.jpg", crewImg:"Arlong-Pirates.webp", captainImg:["Arlong.webp","Arlong-LA.webp"],
   desc:"A large red ship with a shark's teeth-like design painted right below the gunwale. Its figurehead is the skeleton of a sawshark's head, which includes its upper jaw, eye sockets, and the saw nose. The part near the figurehead has railings, and the rest of the ship's sides have wooden bulwarks.\nThe ship contains several lateen and square sails of various sizes. One of the sails connected to her mainmast has the crew's Jolly Roger drawn on it with the name of the captain, Arlong. There are at least two masts on the ship.",
   changes:[{ch:95,ep:44, la:[1,7], set:{status:"Unknown"}}]},
  {n:"Gāpu no Gunkan", en:"Garp's Battleship", type:["Galleon"], faction:"Marine Ship",
   ch:91, chText:"91 (Cover)", ep:68, la:[1,3], arc:"Arlong Park", crew:"Garp's Unit", captain:"Monkey D. Garp", op:"War Ship", status:"Active",
   img:"garp-battleship-one.webp", crewImg:"garp's-unit.avif", captainImg:"Garp.webp",
   desc:"A classic Marine battleship with a dog with a bone in its mouth and a collar with spikes as the figurehead. Four masts as usual with all the tops and crosstrees designed like doghouses. The yards on the masts are shaped like bones with dog paws on them.\nUnlike other Marine battleships, she contains a single gun deck with eight cannons in a series on the port and starboard side. Also, instead of the usual central cabin, she features a giant doghouse-shaped cabin in the center, and the mainmast comes from its top. Also, the ship doesn't have the usual triple-barreled guns, which may have to do with Garp's tendency to throw cannonballs himself. In fact, the ship features conveyor belts onboard that supply Garp with cannonballs during his assault. Garp throws them usually from the top of the figurehead (there is a staircase to climb it). The fore course of the ship has 'HQ-03' written on it.",
   changes:[{ch:1088,ep:1122, set:{captain:"Unknown", img:"garp-battleship-two.webp", captainImg:""}}]},
  /* Loguetown */
  {n:"Birōa Baiku", en:"Billower Bike", type:["Amphibian Vessel"], faction:"Marine Ship",
   ch:100, ep:53, la:[2,1], arc:"Loguetown", crew:"Smoker", captain:"Smoker", op:"Multi-Purpose", status:"Active",
   img:["Billower-Bike.webp","Billower-Bike-LA.jpg"], crewImg:"Billower-Bike-Smoker.webp", captainImg:["Smoker.avif","Smoker-two.jpg"],
   desc:"A combination of a traditional motorbike and an off-road buggy. The front has a headlight, carved handles, and a wheel. Meanwhile, the backside has two large wheels. In the Live Action, the front side has engine parts, and there are two large exhausts pointed at the back above the wheels. There is a single seat on the bike for Smoker.\nThe bike runs on smoke, which Smoker can provide due to his Smoke-Smoke Fruit (a Logia-type Devil Fruit). He does it by pedaling a pair of cross-shaped pedals at the front. Since this bike is amphibious, it can run on the water like it is solid ground."},
  /* Little Garden */
  {n:"Poppu Rokku Kyandi-gō", en:"Pop Rock Candy", type:["Sloop"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:118, chText:"Not Shown in the Manga", ep:71, epText:"Not Shown in the anime", la:[2,4], arc:"Little Garden", crew:"Baroque Works Members", captain:"Mr. 5 and Miss Valentine", op:"Vice-flagship", status:"Active",
   img:"Pop-Rock-Candy.webp", crewImg:"Baroque-Works.webp", captainImg:"Mr.-5-and-Miss-Valentine.jpg",
   desc:"A small red sailing boat with pink bulwarks and a single mast at the center. A small cabin is there in the back with large sunglasses that resemble Mr. 5's sunglasses.",
   changes:[{ch:215,ep:129, set:{status:"Unknown"}}]},
  {n:"Sumōkā no Kaigun-sen", en:"Smoker's Marine Ship", type:["Cruise"], faction:"Marine Ship",
   ch:126, ep:76, la:[2,1], arc:"Little Garden", crew:"Smoker's Unit", captain:"Captain Smoker", op:"Standard Ship", status:"Active",
   img:"Smoker-Ship-Old.webp", crewImg:"Smoker-unit.jpeg", captainImg:"Smoker.jpg",
   desc:"Smoker's ship has more blue than green, but features the same design pattern as standard Marine ships. It has two masts with a single large square sail on each. There is a cabin in between the two masts with a staircase in the poop deck leading to the cabin's roof. The foresail has Smoker's name written on it above the traditional 'MARINE' writing.\nThe ship's gun deck has two cannons on the port and starboard sides and two on the stern side. There is a large bowsprit and a standard rudder.",
   changes:[
    {ch:212,ep:127, set:{captain:"Commodore Smoker"}},
    {ch:658,ep:572, set:{captain:"Unknown", en:"Smoker's Old Marine Ship", captainImg:"",
     desc:"Smoker's old ship has more blue than green, but features the same design pattern as standard Marine ships. It has two masts with a single large square sail on each. There is a cabin in between the two masts with a staircase in the poop deck leading to the cabin's roof. The foresail has Smoker's name written on it above the traditional 'MARINE' writing.\nThe ship's gun deck has two cannons on the port and starboard sides and two on the stern side. There is a giant bowsprit and a large standard rudder."}}]},
  {n:"Gurēto Eirīku-gō", en:"Great Eirik", type:["Longboat"], faction:"Pirate Ship",
   ch:129, ep:78, la:[2,4], laText:"Doesn't appear in the Live Action", arc:"Little Garden", crew:"Giant Warrior Pirate", captain:"Dorry and Brogy", op:"Flagship", status:"Active",
   img:"Great-Eirik.webp", crewImg:"Giant-Warrior-Pirates.webp", captainImg:["dorry_and_brogy.avif","Dorry-and-Brogy-LA.webp"],
   desc:"As the crew is full of giants, the Great Eirik is extremely large, even dwarfing Marine battleships. The ship's figurehead is the skeleton of a horned beast from Elbaph. Several Viking shields are lined across the gunwale. The gun deck has six cannons on port and starboard sides. Below the gun deck is a rowing deck where six oars are coming out on each side.\nThe ship has a giant cabin on the stern side with another skull of a beast hanging near the roof on the front. There are two masts with the mainmast coming out from the top of the cabin. Among the three sails in total, the foresail has red stripes and features the crew's Jolly Roger on it. The mainmast contains two crow's nests.",
   changes:[
    {ch:1106,ep:1140, set:{img:"Great-Eirik-Two.webp"}},
  /* ep:null = the anime has not reached chapter 1163 yet. When it does, put the episode number here. */
    {ch:1134,ep:null, set:{img:"Great-Eirik-Svarr.webp", type:["Longboat","Svarr"], status:"Destroyed",
      desc:"As the crew was full of giants, the Great Eirik was extremely large, even dwarfing Marine battleships. The ship's figurehead was the skeleton of a horned beast from Elbaph. Several Viking shields were lined across the gunwale. The gun deck had six cannons on port and starboard sides. Below the gun deck was a rowing deck where six oars were coming out on each side.\nThe ship had a giant cabin on the stern side with another skull of a beast hanging near the roof on the front. There were two masts with the mainmast coming out from the top of the cabin. Among the three sails in total, the foresail had red stripes and featured the crew's Jolly Roger on it. The mainmast contained two crow's nests.\nOnce turned into a Svarr, the Great Eirik could use sea cloud to sail in the air."}}]},
  /* Drum Island */
  {n:"Burikingu-gō", en:"Bliking (Tin Tyrant)", type:["Unknown"], faction:"Pirate Ship",
   ch:131, ep:79, la:[2,7], arc:"Drum Island", crew:"Bliking Pirates", captain:"Wapol", op:"Flagship", status:"Unknown",
   img:["Bliking.webp","Blinking-Two.jpg"], crewImg:"Bliking_Pirates.webp", captainImg:"Wapol.webp",
   desc:"A strange-shaped ship with a hippo aesthetic and a figurehead of a hippopotamus wearing a crown, and several giant gears on the bowsprit. Both the prow and the side (port and starboard) of the ship have giant gear mechanisms. The ship is heavily fortified with steel plating (shaped like stars). There is a massive cabin in the center. Meanwhile, its crow's nests have a royalty theme. There are two masts on the ship.\nThe ship can go underwater."},
  /* Arabasta */
  {n:"Kaisoku Suwanda-gō", en:"Swanda Express", type:["Hybrid Sailer"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:129, ep:78, arc:"Arabasta", crew:"Baroque Works Members", captain:"Mr. 2 (Bentham)", op:"Vice-flagship", status:"Active",
   img:"Swanda-Express.webp", crewImg:"Baroque-Works.webp", captainImg:"Mr.-2.jpg",
   desc:"A small ship with a swan-like aesthetic. She has a swan figurehead with the prow resembling its long neck, swan tails in the stern gunwale, and a white body with pink sails flown on three masts. The fore and mainmasts had at least one square sail, and the mizzenmast had a lateen sail. There are hand-operated pedal wheels on the sides.\nThe foresail has '2' written on it. Meanwhile, there is also the writing 'Okama Way' on the main course and the ship's hull.",
   changes:[{ch:215,ep:129, set:{status:"Destroyed"}}]},
  {n:"Chiryaku Ten'nen Maru", en:"Chiryaku Ten'nen Maru", type:["Hybrid Sailer"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:158, ep:93, arc:"Arabasta", crew:"Baroque Works Members", captain:"Mr. 3 and Miss Goldenweek", op:"Vice-flagship", status:"Active",
   img:"Chiryaku-Ten'nen-Maru.webp", crewImg:"Baroque-Works.webp", captainImg:"Mr.-3-and-Miss-Goldenweek.jpg",
   desc:"A small sailboat with a deep blue body and white bulwark, a cabin-like deckhouse, and a single mast that comes out from the top of the deckhouse. The single sail on the mast has blue and white stripes. There is a crow's nest on top. A lateen sail in the back has 'BW' (Baroque Works) written on it.\nThe boat's figurehead is a 3 that resembles Mr. 3's hair. Additionally, his title (Mr. 3) is written on a circular section at the side of the boat. This section may very well be paddle wheels. There are four cannons in total on the port and starboard sides. The stern of the ship has a blue and white striped tail-like part.",
   changes:[{ch:215,ep:129, set:{status:"Unknown"}}]},
  {n:"Sutoraikā", en:"Striker", type:["Kayak","Skiff"], faction:"Pirate Ship",
   ch:159, ep:95, arc:"Arabasta", crew:"Portgas D. Ace", captain:"Portgas D. Ace", op:"Transport Vessel", status:"Active",
   img:["Striker.webp","Striker-Two.jpg"], crewImg:"Ace-two.jpg", captainImg:"Ace.webp",
   desc:"Striker is a yellow kayak with a single mast in the back. The single sail on it features Whitebeard Pirates' Jolly Roger.\nThe vessel has an engine in the back that runs on heat, which is provided by its user, Ace (since he has the Flame-Flame Fruit, a Logia-type Devil Fruit). It has two paddle wheels on the sides. The kayak can be submerged into the water for a while by pushing its front part at the right angle and it will move underwater and resurface after a while.",
   changes:[
    {ch:441,ep:325, set:{status:"Unknown"}},
    {ch:574,ep:483, set:{desc:"Striker is a yellow kayak with a single mast in the back. The single sail on it features Whitebeard Pirates' Jolly Roger.\nThe vessel has an engine in the back that runs on heat, which used to be provided by its user, Ace (since he had the Flame-Flame Fruit, a Logia-type Devil Fruit). It has two paddle wheels on the sides. The kayak can be submerged into the water for a while by pushing its front part at the right angle and it will move underwater and resurface after a while."}}]},
  {n:"Hina no Kaigun-sen", en:"Hina's Marine Ship", type:["Cruise"], faction:"Marine Ship",
   ch:171, ep:127, arc:"Arabasta", crew:"Black Cage Corps", captain:"Hina", op:"Standard Ship", status:"Active",
   img:"Hina's_Ship.webp", crewImg:"Black-Cage-Corps.jpg", captainImg:"Hina.webp",
   desc:"Smaller than the average standard Marine ships, Hina's ship has a pink coloring outside the gun deck, a light blue deckhouse, and a white gunwale. The top foresail has Hina's name written on it, and this sail covers the crow's nest behind it, making the latter less effective. There is a square-rigged spritsail, too."},
  {n:"Kaigun Kangokusen", en:"Marine Prison Ship", type:["Galleon"], faction:"Marine Ship",
   ch:182, chText:"182 (Cover)", ep:112, epText:"Not shown in the anime", arc:"Arabasta", crew:"Marine Squad and Prisoners", captain:"Variable", op:"Prison Ship", status:"Active",
   img:"Marine-Prison-Ship.webp", crewImg:"One-Piece-Marines.webp", captainImg:"",
   desc:"Marine prison ships are large vessels with eight cannons going from the side of the bow all the way to the stern side on both port and starboard sides of the ship's gun deck. They don't have the usual large cannons or triple-barreled guns on the bow deck like usual Marine ships. Below the gun deck are what seem like the prison deck containing many prison cells. These cells have poor conditions with not enough space for the inmates and water leakage.\nThese ships have multilayered cabins on the upper deck similar to Marine battleships. Both the cabin and the ship's sides (to the stern side) have massive lamps hung, seemingly as signal lights. Prison ships are mostly used to transport inmates and slaves."},
  {n:"Puruton", en:"Pluton", type:["Unknown"], faction:"Ancient Weapon",
   ch:192, ep:117, arc:"Arabasta", crew:"Unknown", captain:"Unknown", op:"War Ship", status:"Unknown",
   img:"", crewImg:"", captainImg:"",
   desc:"While the ship is shrouded in mystery, it is said to be the most monstrous ship built in the history of ship-building by Tom. It is a massive warship capable of immense destruction. Its blueprint shocked Franky and Iceberg."},
  {n:"Fūru-gō", en:"Full (Downpour)", type:["Unknown"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:212, ep:127, arc:"Arabasta", crew:"Baroque Works Members", captain:"Unknown", op:"Fleet Flagship", status:"Active",
   img:"Full.webp", crewImg:"Baroque-Works.webp", captainImg:"",
   desc:"A large purple ship with a yellow crocodile figurehead, yellow bulwark, and a smokestack on her bow. The smokestack's base is dark blue with the Jolly Roger of Baroque Works on the front side. The upper part of the smokestack is white.\nThere are at least two red masts on the ship with red yards. The crow's nests are purple. There is a lateen sail on the mizzenmast.\nThe ship's primary operation was to release the dance powder into the atmosphere, causing artificial rain in only certain areas, leaving most areas in drought.",
   changes:[{ch:215,ep:129, set:{status:"Unknown"}}]},
  {n:"Barokku Gyusutābu-gō", en:"Baroque Gustave", type:["Unknown"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:217, chText:"Not shown in the Manga.", ep:130, epText:"Not shown in the anime", arc:"Arabasta", crew:"Baroque Works Members", captain:"Crocodile", op:"Flagship", status:"Unknown",
   img:"", crewImg:"Baroque-Works.webp", captainImg:"crocodile.jpeg",
   desc:"Not shown in the manga or anime."},
  {n:"Kiru Sasūn-gō", en:"Kill Sassoon", type:["Unknown"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:217, chText:"Not shown in the Manga.", ep:130, epText:"Not shown in the anime", arc:"Arabasta", crew:"Baroque Works Members", captain:"Mr. 1 and Miss Doublefinger", op:"Vice-flagship", status:"Unknown",
   img:"", crewImg:"Baroque-Works.webp", captainImg:"Mr.-1-and-Miss-Doublefinger.jpg",
   desc:"Not shown in the manga or anime."},
  {n:"Hōrī Hōmuran-gō", en:"Holly Home Run", type:["Unknown"], faction:"Baroque Works Ship", factionLabel:"Baroque Works",
   ch:217, chText:"Not shown in the Manga.", ep:130, epText:"Not shown in the anime", arc:"Arabasta", crew:"Baroque Works Members", captain:"Mr. 4 & Miss Merry Christmas", op:"Vice-flagship", status:"Unknown",
   img:"", crewImg:"Baroque-Works.webp", captainImg:"Mr. 4 & Miss Merry Christmas.webp",
   desc:"Not shown in the manga or anime."},
 /* Jaya */
  {n:"Sento Burisu-gō", en:"St. Briss", type:["Galleon"], faction:"Kingdom Naval Forces Ship", factionLabel:"Briss Kingdom",
   ch:218, ep:143, arc:"Jaya", crew:"People from Briss Kingdom", captain:"Unknown", op:"Exploration Vessel", status:"Destroyed",
   img:"St.-Briss.webp", crewImg:"Briss-Kingdom.webp", captainImg:"",
   desc:"A large brown ship with a figurehead resembling a sea king. There was a giant rectangular cabin on the deck.\nThe ship featured three masts with the fore and mainmast having two sails each. The mizzen mast had a lateen sail. The fore course had the emblem of the Briss Kingdom. The fore top sail had the name St. Briss written near the bottom.\nThe ship had several decks below the upper deck, but where its armaments were located is unknown."},
  {n:"Bikutorī Hantā-gō", en:"Victory Hunter", type:["Unknown"], faction:"Pirate Ship", factionLabel:"Saruyama Alliance",
   ch:219, ep:144, arc:"Jaya", crew:"Masira Pirates", captain:"Masira", op:"Salvage Ship", status:"Active",
   img:"Victory-Hunter.webp", crewImg:"Masira-Pirates.webp", captainImg:"Masira.webp",
   desc:"A medium-sized ship with a wide hull and a monkey theme. The figurehead resembles a monkey playing cymbals. The ship's bulwark is red, and there are two giant yellow round structures near the bow side. Many palm trees are lined up by the edges of the deck, and there are other palm trees on the bow as well. A giant deckhouse is visible on the ship.\nTwo large banana-like pillars are on the bow on each side of the front to act as huge pulleys for the Barco Hunters to salvage ship parts. There are at least two large square sails and two crow's nests on the mast(s). The topmost sail has the Jolly Roger of the Masira Pirates."},
  {n:"Weibā", en:"Waver", type:["Waver"], faction:"Sky Island Ship",
   ch:220, ep:144, arc:"Jaya", crew:"Sky Island Folks", captain:"Variable", op:"Transport Vessel", status:"Active",
   img:"Waver.webp", crewImg:"", captainImg:"",
   desc:"Small boats with a set of handlebars at the front connected to the front wheel. They run on the power of Breath Dials, which are installed inside. The rider remains standing while riding."},
  {n:"Ūtan Sonā-gō", en:"Utan Sonar", type:["Unknown"], faction:"Pirate Ship", factionLabel:"Saruyama Alliance",
   ch:226, ep:147, arc:"Jaya", crew:"Shoujou Pirates", captain:"Shoujou", op:"Sonar Echolocation", status:"Active",
   img:"Utan-Sonar.webp", crewImg:"Shoujou-Pirates.webp", captainImg:"Shoujou.webp",
   desc:"A medium-sized ship with a wide hull and rope-like features across its gunwale. The ship has a monkey theme and features a figurehead resembling a monkey's head. Additionally, it has two monkey-paw-like paddles on the port and starboard sides.\nInstead of traditional masts, Utan Sonar features giant trees on the deck, with each having at least one sail. The fore sail has 'MORINOHITO' written on it below the Jolly Roger of the Shoujou Pirates. There are many openings all around the ship's hull with large ladders coming out, where the Utan Divers exit or enter the ship to observe sonar reverberations."},
  {n:"Takoyaki Eito", en:"Takoyaki 8", type:["Unknown"], faction:"Commercial Service Ship",
   ch:227, chText:"227 (Cover)", ep:390, arc:"Jaya", crew:"Takoyaki 8 Employees", captain:"Hatchan", op:"Takoyaki Stand", status:"Active",
   img:"Takoyaki-8.webp", crewImg:"Takoyaki-8-Employees.webp", captainImg:"Hatchan.webp",
   desc:"A small ship with a red keel, while the stern side and cabins are pink. The cabin is located on the stern side. The front of the cabin is a takoyaki stand. The top of the stand has 'Takoyaki' written with a picture of a takoyaki in the middle on five pieces of blue fabric or paper. Meanwhile, the sides of the cabin (port and starboard) resemble octopus tentacles extending in different directions. The second one appears to stretch all the way across the bulwark and gunwale to the prow.\nThere are two masts on the poop deck with a large red square sail on the mainmast that has 'Takoyaki' written on it (with an 8 in the middle). The mizzen mast has a red lateen sail. Both sails feature a crow's nest. The poop deck has white railings."},
  {n:"Kuri Maron Marin", en:"Kuri Marron Marine", type:["Unknown"], faction:"Pirate Ship",
   ch:228, ep:148, arc:"Jaya", crew:"Mont Blanc Cricket's crew", captain:"Mont Blanc Cricket", op:"Primary Vessel", status:"Unknwon",
   img:"Kuri-Marron-Marine.webp", crewImg:"", captainImg:"Mont-Blanc-Cricket-Pirate.webp",
   desc:"While the ship was never fully visible, it appears to be a large ship with at least three masts. The fore and main masts had two square sails each. The mizzen mast had a spanker. A crow's nest is visible on the mainmast and mizzen mast. There is a quarterdeck and a rudder on the stern side."},
  {n:"Nyū Wicchi Bero-gō", en:"New Witch's Tongue", type:["Unknown"], faction:"Pirate Ship",
   ch:229, ep:149, arc:"Jaya", crew:"Bellamy Pirates", captain:"Bellamy", op:"Primary Vessel", status:"Unknwon",
   img:"New-Witch's-Tongue.webp", crewImg:"Bellamy-Pirates.webp", captainImg:"Bellamy.webp",
   desc:"A figurehead of a spherical skull that resembles Donquixote Doflamingo's insignia, a pinkish hull with two gun decks (two cannons visible at the bow side on the upper gun deck). There are also two cannons inside a deckhouse on the bow.\nThe ship has at least three masts, with the fore course bearing Donquixote Doflamingo's insignia and the main topsail displaying the Jolly Roger of the Bellamy Pirates. The crew's flag is at the top of the mainmast."},
  {n:"Mobī Dikku-gō", en:"Moby Dick", type:["Man of War"], faction:"Pirate Ship", factionLabel:"Whitebeard Pirates", look:{c1:"#1A2B4C",c2:"#E6C280",tc:"#FFFFFF",glow:"#5B84B1",pat:"none"},
   ch:234, ep:151, arc:"Jaya", crew:"Whitebeard Pirates", captain:"Edward Newgate", op:"Flagship", status:"Active",
   img:"Moby-Dick-Zero.webp", crewImg:"Whitebeard-Pirates.webp", captainImg:"Edward-Newgate.webp",
   desc:"The Moby Dick is a massive battleship with whale-like aesthetics and a figurehead that resembles the head of a blue whale or baleen whale. One can climb onto the figurehead using a staircase. The ship has at least two gun decks. The top gun deck has six giant cannons on both the port and starboard sides (three toward the bow side and three toward the stern side). The bottom gun deck has 12 giant cannons lined up. Additionally, there is a cannon on the quarter port side.\nThe ship has four masts with at least two square sails on the foremast, mainmast, and mizzen mast. There is also a spanker on the jigger mast. Each of the front three masts has two crow's nests.\nThe ship displays a white and indigo design. It has large deckhouses and cabins on it. The Whitebeard Pirates have four other ships of the same design, but they are much smaller than the Moby Dick. Also, they have paddle wheels on their sides, which are absent on the Moby Dick, and the whale figurehead is black, unlike the white and blue color of the flagship.",
   changes:[
    {ch:434,ep:316, set:{img:"Moby-Dick-Actual.webp"}},
    {ch:565,ep:474, set:{status:"Destroyed",
      desc:"The Moby Dick was a massive battleship with whale-like aesthetics and a figurehead that resembled the head of a blue whale or baleen whale. One could climb onto the figurehead using a staircase. The ship had at least two gun decks. The top gun deck had six giant cannons on both the port and starboard sides (three toward the bow side and three toward the stern side). The bottom gun deck had 12 giant cannons lined up. Additionally, there was a cannon on the quarter port side.\nThe ship had four masts with at least two square sails on the foremast, mainmast, and mizzen mast. There was also a spanker on the jigger mast. Each of the front three masts had two crow's nests.\nThe ship displayed a white and indigo design. It had large deckhouses and cabins on it. The Whitebeard Pirates had four other ships of the same design, but they were much smaller than the Moby Dick. Also, they had paddle wheels on their sides, which were absent on the Moby Dick, and the whale figurehead was black, unlike the white and blue color of the flagship"}}]},
  /* Skypiea */
  {n:"Shūtā", en:"Shooter", type:["Shooter","Waver"], faction:"Sky Island Ship",
   ch:237, ep:153, arc:"Skypiea", crew:"Shandians and Divine Soldiers", captain:"Variable", op:"Combat Movement", status:"Active",
   img:"Shooters.webp", crewImg:["Shandians.webp","Divine-Squad.webp"], captainImg:"",
   desc:"Black curved rails with Breath Dials attached to either side where the wearer's feet rest. The rail is attached to the wearer's shoes and uses the power of the Dials to act as propelling ice skates."},
  {n:"Jetto Bōdo", en:"Jet Board", type:["Shooter","Waver"], faction:"Sky Island Ship",
   ch:240, ep:154, arc:"Skypiea", crew:"Shandians", captain:"Variable", op:"Transport Vessel", status:"Active",
   img:"Jet-Board.webp", crewImg:"Shandians.webp", captainImg:"",
   desc:"Similar to the shooters, the jet boards use the power of Breath Dials to act as a propelling surfboard. The Dials remain toward the back part of the board."},
  {n:"Daiaru Sen", en:"Dial Ship", type:["Dial Boat","Gondola"], faction:"Sky Island Ship",
   ch:244, ep:158, arc:"Skypiea", crew:"Sky Island Folks", captain:"Variable", op:"Transport Vessel", status:"Active",
   img:"Dial-Boat.webp", crewImg:"", captainImg:"",
   desc:"A small gondola that runs on the power of large Breath Dials. Since they are usually used for transportation, there is often a shade with a gable roof built from bamboo-like plants on the deck.\nSome of them are larger and act as a mobile hotel. There are also models with larger Breath Dials for higher speed."},
  {n:"Karasumaru", en:"Karasumaru (The Crow)", type:["Dial Boat"], faction:"Sky Island Ship",
   ch:244, ep:158, arc:"Skypiea", crew:"Variable", captain:"Conis", op:"Transport Vessel", status:"Unknown",
   img:"Karasumaru.webp", crewImg:"", captainImg:"Conis.jpg",
   desc:"A black-colored Dial boat with a small body that can hold only around three people. The figurehead resembles a crow with its mouth open. An ersatz mast is right at the center holding a parasol to shield from the sun. Below it is a wicker seat for the driver.\nOne oar is attached to each of the port and starboard sides. However, the boat's actual driving power comes from the two Breath Dial engines installed on either side of the rudder. There are foot pedals beneath the helm to activate the Dials, and the helm can be used to steer the boat."},
  {n:"Nami's Waver", en:"Nami's Waver", type:["Waver","Amphibian Vessel"], faction:"Sky Island Ship",
   ch:264, ep:173, arc:"Skypiea", crew:"Nami", captain:"Nami", op:"Transport Vessel", status:"Active",
   img:"Nami-Waver.webp", crewImg:"Nami-Waver-Two.webp", captainImg:"Nami-Skypiea.jpg",
   desc:"It was a classic Waver at first. In Skypiea, modern headlights, throttles, and a luggage bag were installed on it. Additionally, it received front wheels that allow it to run on land, turning it into an amphibious vessel.",
   /*changes:[{ch444,ep:337, set:{status:"upgraded"}}]*/},
  {n:"Makushimu", en:"Maxim", type:["Ark","Spaceship"], faction:"Sky Island Ship", look:{c1:"#D4AF37",c2:"#E6E2DD",tc:"#1A1A1A",glow:"#00FFFF", pat:"lightning"},
   ch:277, ep:181, arc:"Skypiea", crew:"Enel", captain:"Enel", op:"Space Travel", status:"Active",
   img:"Maxim.webp", crewImg:"Enel.avif", captainImg:"Enel-Two.webp",
   desc:"A massive ark with large oars coming out from the bottom, a steering wheel on the stern, several propelling fans on either side connected to two extended poles, and a massive deckhouse with a golden face. There is a throne right in front of the face. A raised tower with three sets of antennas is on the bow deck.\nThere are many golden circuitry lines visible on the bow side of the ship. Inside, the ship is full of gears and other advanced machinery. There are also 200 Jet Dials as a backup power supply should the main mechanisms fail or any complication occur.\nA golden chimney emerges from the top of the deckhouse. While the ship does not have any armaments, it does not need them, as Enel can use the chemical vats on it to produce storm clouds and use the power of his Rumble-Rumble Fruit to create lightning storms for offense. Meanwhile, there are giant entrances on the sides, with the main entrance featuring a large staircase.\nThe deckhouse has '神' written on it, which translates to 'God.'"},
  {n:"Nōsuhaimu-gō", en:"Northheim", type:["Unknown"], faction:"Civilian Ship",
   ch:286, ep:187, arc:"Skypiea", crew:"Noland's Crew", captain:"Mont Blanc Noland", op:"Exploration Vessel", status:"Unknown",
   img:"Northheim.webp", crewImg:"Briss-Kingdom.webp", captainImg:"Mont-Blanc-Noland.webp",
   desc:"A large ship with a brown body, green details, and a yellow bulwark. The crow's nests were yellow as well. The ship had a huge chestnut on the bowsprit instead of a traditional figurehead. There was a large cabin on the deck resembling a chestnut. There were many sails, and one of the fore sails had 'LVNEEL.K.D' written on it.\nWhile no armaments were visible, there were at least two decks below the upper deck with what appeared to be openings for cannon ports."},
  /* Long Ring Long Land */
  {n:"Sekushī Fokushī-gō", en:"Sexy Foxy", type:["Frigate"], faction:"Pirate Ship",
   ch:304, ep:207, arc:"Long Ring Long Land", crew:"Foxy Pirates", captain:"Foxy", op:"Flagship", status:"Active",
   img:["Sexy-Foxy.webp","Sexy-Foxy-Two.webp"], crewImg:"Foxy-Pirates.webp", captainImg:"Foxy.webp",
   desc:"A large ship that can house 500 crew members and measures 100 meters from stem to stern, featuring a fox's head as the figurehead and a fox's tail on the stern. It also has two large fox-claw-like anchors on either side of the prow, where the claws are retractable. The ship has yellow details, a yellow bulwark, and yellow railings. There are at least two gun decks. A series of five cannons line the poop deck. Meanwhile, there is at least one cannon on the bow deck. The bow side also has two gun barrels protruding from the gun deck below. A bottom gun deck has three cannons on both the port and starboard sides. There is also a large platform in the middle with four cannons: two pointed toward the bow side and two pointed toward the stern. This raised platform is accessible from the quarterdeck and the bow deck via a bridge-like structure from either side.\nThe ship has three masts. The foremast has two black sails, with the course displaying the ship's Jolly Roger and the fore top having '喧嘩自慢' written, which means 'Boastful Fighter.' The mainmast has two square white sails, and the mizzen mast has a lateen sail. Each mast has a crow's nest near the top with a flag of the crew at the peak.\nThe ship is full of traps, and even its lower decks have tons of chambers specially made to help Foxy lay traps. There is a kitchen, an infirmary, a dungeon, and a mecha chamber with mechas that Foxy uses against his foes.",
   companions:[
    {en:"Cutie Wagon", n:"Kyūti Wagon-gō", img:"Cutie-Wagon.webp", status:"Unknown", op:"Race Boat", head:"Porche and Capote", type:"Rowboat", ch:306, ep:209,
     desc:"A small boat with a pink body and a tapered front. There are oars attached to the back. The ship is pulled from the front by Monda, a Star Shark."}],
   changes:[
    {ch:313,ep:219, set:{crewImg:"Foxy-Pirates-Two.webp"}},
    {ch:1115,ep:1148, set:{status:"Unknown"}}]},
  {n:"Tarutaigā-gō", en:"Taru Tiger", type:["Barrel Boat"], faction:"Pirate Ship",
   ch:306, ep:209, arc:"Long Ring Long Land", crew:"Straw Hat Pirates", captain:"Nami, Ussop, and Robin", op:"Race Boat", status:"Unknown",
   img:"Taru-Tiger.webp", crewImg:"Straw-Hat-Pirates.webp", captainImg:"Taru-Tiger.webp",
   desc:"A small boat made from three barrels. There is a seating structure at the back. The front side features two oars for steering."},
  /* Water 7 */
  {n:"Paffingu Tomu", en:"Puffing Tom", type:"Sea Train", faction:"Civilian Ship",
   ch:322, ep:228, arc:"Water 7", crew:"Variable", captain:"Unknown", op:"Transport Vessel", status:"Active",
   img:"Puffing-Tom.webp", crewImg:"", captainImg:"",
   desc:"The Sea Train features a 4-4-0 steam engine system and a streamlined boiler. Its body, including the smokebox, is green with red and yellow details. The sides have 'Water 7' written on them. There is a reverse cowcatcher. Normally, the train carries many passenger cars. Additionally, a flatbed freight car was shown carrying timber."},
  {n:"Batoru Furankī", en:"Battle Franky", type:["Unknown"], faction:"Civilian Ship",
   ch:353, ep:248, arc:"Water 7", crew:"Franky", captain:"Franky", op:"War Ships", status:"Active",
   img:["Battle-Franky.avif","Battle-Franky-Fleet.webp","Bf-9.jpg","Bf-35.webp","Bf-37.jpg"], crewImg:"Franky2.webp", captainImg:"Franky.webp",
   desc:"A series of battleships and boats made by Franky to hunt Sea Kings. Most of the boats are small, yet they are extremely powerful. Nearly all of them come with heavy armaments, including cannons, artillery, turrets, armor, and many other weapons and mechanisms. The Battle Franky series has reached BF-38 (with a BF-37.1 existing). Franky's own cyborg body is part of the series (BF-35)."},
  {n:"Shihō-sen", en:"Judicial Ship", type:"Unknown", faction:"World Government Ship",
   ch:353, ep:248, arc:"Water 7", crew:"Court officials and Government staff", captain:"", op:"Judicial Ship", status:"Active",
   img:"Judicial-Ship.webp", crewImg:"World-Government.webp", captainImg:"",
   desc:"A large brown ship with three masts and one sail on each mast. The ship had a massive gate on the quarterdeck resembling the entrance to Enies Lobby. The mainmast was built right on top of it, and a World Government flag was at the top of the mainmast. There was no visible armament. The gunwale, bulwark, keel, and details were white. The front of the bow had bluish parts with golden designs. The ship had at least two decks below the upper deck, with at least one including massive courtrooms.\nThere were steering oars near the bottom of the hull.",
   changes:[{ch:355,ep:249, set:{status:"Destroyed"}}]},
  {n:"Ōro Jakuson-gō", en:"Oro Jackson", type:"Carrack", faction:"Pirate Ship", factionLabel:"Roger Pirates", look:{c1:"#5C1D24",c2:"#E6D7B8",tc:"#5C1D24",glow:"#FFD700", pat:"stripes"},
   ch:353, ep:248, arc:"Water 7", crew:"Roger Pirates", captain:"Gol D. Roger", op:"Primary Vessel", status:"Unknown",
   img:"Oro-Jackson.webp", crewImg:"Roger-Pirates.webp", captainImg:"Gol-D.-Roger.webp",
   desc:"A large crimson ship with yellow/golden details, a yellow bulwark, and orange walls for the decks. The ship is made from wood hewn from the Treasure Tree Adam, making it extremely sturdy.\nThere are three masts on the ship. The fore and main masts have two red square sails each. The fore course has 'Gold Roger' written on it. The fore top and main top sails bear the Jolly Roger of the Roger Pirates. The mizzen mast has a white square sail at the top and a spanker below it with red and white stripes. There are two jibs as well. Each mast has a crow's nest and a flag of the crew at the top.\nThe figurehead consists of two mermaids holding up the bowsprit, with a giant cannon positioned between them. There are five cannons on each of the port and starboard sides of the gun deck (three on the bow side and two on the stern side). Two giant windows can be seen on the sides of the quarterdeck, and there is a giant lamp on each side.\nThe most iconic part of the ship is a large egg on the upper deck at the center of the vessel. The egg is white with red polka dots. It is unknown whether it is artificial or an actual egg."},
  {n:"Rokettoman", en:"Rocketman", type:"Sea Train", faction:"Civilian Ship",
   ch:365, ep:255, arc:"Water 7", crew:"Straw Hat Pirates, Galley-La Company, and Franky Family", captain:"Zambei, Monkey D. Luffy, & Paulie", op:"Transport Vessel", status:"Active",
   img:"Rocketman.webp", crewImg:"Rocketman-Crew.jpg", captainImg:"Rocketman-Captain.webp",
   desc:"The Sea Train has a pointy shark-head-like smokebox and a 4-4-0 engine system. There is a driver's cab, a coal tender, and a passenger car, in that order from the smokebox. The size of the train is equal to that of Puffing Tom.\nIts brake mechanism is unlike traditional systems, increasing the risk of derailment, and the train only operates at high speed, leading people to deem it too dangerous for operation.",
   changes:[{ch:400,ep:284, set:{status:"Destroyed", desc:"The Sea Train had a pointy shark-head-like smokebox and a 4-4-0 engine system. There was a driver's cab, a coal tender, and a passenger car, in that order from the smokebox. The size of the train was equal to that of Puffing Tom.\nIts brake mechanism was unlike traditional systems, increasing the risk of derailment, and the train only operated at high speed, leading people to deem it too dangerous for operation."}}]},
  /* Enies Lobby */
  {n:"Kaigun Gunkan", en:"Marine Battleships", type:["Frigate","Galleon","Man of War"], faction:"Marine Ship",
   ch:421, ep:302, arc:"Enies Lobby", crew:"Marine Squads", captain:"Marine Vice Admirals and Admirals", op:"War Ship", status:"Active",
   img:"marine-battleships.avif", crewImg:"One-Piece-Marines.webp", captainImg:"vice-admirals.jpeg",
   desc:"A type of Marine ship that ranges from large to massive in size, with an average hull height of around 60 meters from the water surface. They can carry over 1,000 Marines, but the standard number is 800. The ships have four masts, where the fore and jigger masts have one sail each, and the main and mizzen masts have two sails each. There are two gun decks with six cannons on each side (three near the bow and three near the stern). A massive multi-layered circular cabin is in the center, and the mainmast emerges from its top. Additionally, a rectangular cabin is built on the quarterdeck, and the jigger mast emerges from its top.\nSome of these ships come with paddle wheels to steer in less windy areas or windless areas, like the Calm Belt. A unique armament of these battleships is the triple-barreled guns on each side of the ship and above the prow. They are extremely powerful artillery units."},
  {n:"Sauzando Sanī-gō", en:"Thousand Sunny", type:["Brigantine","Brig Sloop"], faction:"Pirate Ship", look:{c1:"#C0392B",c2:"#F39C12",tc:"#FFFFFF",glow:"#FFD700", pat:"sunburst"},
   ch:436, ep:321, arc:"Post Enies Lobby", crew:"Straw Hat Pirates", captain:"Monkey D. Luffy", op:"Primary Vessel", status:"Active",
   img:["Thousand-Sunny.webp","Thousand-Sunny2.webp","Thousand-Sunny3.webp","Thousand-Sunny4.webp","Thousand-Sunny5.webp"], crewImg:"Straw-Hat-Pirates.webp", captainImg:"Luffy.webp",
   desc:"The Thousand Sunny has a lion's head as its figurehead, crossbones below it, and two lion-claw-like anchors on each side of the prow. The ship is large with a red upper hull, white bulwark, white details, and white railings. Its body is extremely sturdy due to being made from wood hewn from the Treasure Tree Adam. It has two masts, with the foremast featuring a single large square sail containing the Jolly Roger of the Straw Hat Pirates. This mast has an observation cabin instead of a crow's nest. Another observation room is on the stern, with a bathhouse unit on its upper floor. The mainmast has a red spanker. Both masts feature the crew's flag at the top.\nThe stern side has a large two-story quarterdeck, including balconies at the front and sides. Nami's mikan trees are on the roof of this building. The ship has a lawn on its upper deck with a slide and a swing.\nMeanwhile, at the sternmost side, there is a giant air cannon, 'Coup de Burst', which can propel the ship into the sky, allowing it to perform a very long jump. Additionally, the ship's armament includes seven cannons on both the port and starboard sides. There is also an air cannon, 'Gaon Cannon', that emerges from the figurehead.\nThe Thousand Sunny also features a large rudder. On the side of the ship is an entrance on the hull with various numbered gates. Depending on the gate's number, a different auxiliary ship exits using the Soldier's Dock System.\nThe dining hall, kitchen, pantry, and infirmary are in the stern-side building along with a giant fish tank. The energy room is on a lower deck. Meanwhile, the girls' quarters are at the bow side under the bow deck, and the men's quarters are on a lower deck. On the lowest deck is Franky's armory and weapons development center, along with Usopp's main factory toward the stern side. The bow side of the lowest deck includes storage for lumber, Adam wood, ammo, and weapons. The rotating center point that allows various auxiliary vehicles to exit from the sides is located on this deck, named the 'Soldier's Dock System.' For now, there are three auxiliary units:\n- Shiro Mokuba I\n- Mini Merry II\n- Shark Submerge III. Channel 4 is empty. Two channels (0) are for paddles.\nMany functions of the ship run on cola energy, especially the Coup de Burst, Chicken Voyage maneuver, Gaon Cannon, and its Recoil Stabilizer. Oda provided various details on the anatomy of the Thousand Sunny in SBS Volume 46.",
   companions:[
    {en:"Shiro Mokuba I", n:"Shiro Mokuba Ichi-gō", img:"Shiro-Mokuba-I.webp", status:"Active", op:"Transport Vessel", head:"Nami", type:"Waver", ch:444, ep:339,
     desc:"Nami's Waver upgraded by Franky to feature a figurehead resembling a Yagara Bull, a white and red body, and Jet Dial propulsion instead of Breath Dials. Contained in Channel 1 of the Thousand Sunny's Soldier's Dock System."},
    {en:"Mini Merry II", n:"Mini Merī Ni-gō", img:"Mini-Merry-II.webp", status:"Active", op:"Shopping Boat", head:"Variable", type:"Steam Boat", ch:444, ep:339,
     desc:"A four-person small boat that resembles the Going Merry. It has paddle wheels at the back and a steam engine. Contained in Channel 2 of the Thousand Sunny's Soldier's Dock System."},
    {en:"Shark Submerge III", n:"Shāku Sabumāji San-gō", img:"Shark-Submerge-III.webp", status:"Active", op:"Deep Sea Exploration", head:"Variable", type:"Submarine", ch:444, ep:329,
     desc:"A three-person submarine that resembles a shark. It has a periscope at the top. The control panel is right inside the shark's mouth (with a glass screen in front of it) to view the ocean floor easily. It features an automated voice (voiced by Franky) that provides status updates for the submarine. It can dive up to 5,000 meters below the surface. Contained in Channel 3 of the Thousand Sunny's Soldier's Dock System."},
    {en:"Kurosai FR-U IV", n:"Kurosai Efuāru-Yū Yon-gō", img:"Kurosai-FR-U-IV.webp", status:"Active", op:"Transport and Combat", head:"Franky", type:"Motorcycle", ch:635, ep:556,
     desc:"A motorcycle made of Wapometal, featuring a very sturdy body. It has a beetle-like head, three wheels (with the two rear wheels being larger and marked with stars), and two exhausts at the back. The side of the vehicle has FR-U written on it. Contained in Channel 4 of the Thousand Sunny's Soldier's Dock System."},
    {en:"Brachio Tank V", n:"Burakio Tanku Go-Gō", img:"Brachio-Tank-V.webp", status:"Active", op:"War Vehicle", head:"Variable", type:"Tank", ch:635, ep:556,
     desc:"A sturdy tank made of Wapometal with an extendable cockpit that resembles the head of a Brachiosaurus when extended. The body is white and round, the cannon is yellow, and the tank treads are black and blue. The cannon can be adjusted higher or lower as needed.\nTo move on foot, a button extends two legs from the back, allowing it to run instead of using treads. In this state, the tank treads remain on its back and the cannon points upward. The vehicle is contained in Channel 5 of the Thousand Sunny's Soldier's Dock System."},
    {en:"General Franky", n:"Furankī Shōgun", img:"General-Franky.webp", status:"Active", op:"War Vehicle", head:"Franky", type:"Battle Mecha", ch:636, ep:557,
     desc:"The Kurosai FR-U IV and Brachio Tank V can transform and dock together to form the General Franky, also known as BF-38. The hands are formed primarily from the former and the rest of the body from the latter vehicle. It resembles Franky's cyborg body with the Jolly Roger of the Straw Hat Pirates on its stomach area (black-on-yellow). The rest of its body is white, red, and blue.\nThe entire machine is a battle mecha made of Wapometal that can withstand tremendous attacks. It features a giant sword on its back that it can draw and use in combat. Franky stays directly inside the mecha and pilots it from there."}],
   changes:[
    {ch:598,ep:517, set:{captainImg:"Luffy-Two.webp"}},
    {ch:635,ep:556, set:{desc:"The Thousand Sunny has a lion's head as its figurehead, crossbones below it, and two lion-claw-like anchors on each side of the prow. The ship is large with a red upper hull, white bulwark, white details, and white railings. Its body is extremely sturdy due to being made from wood hewn from the Treasure Tree Adam. It has two masts, with the foremast featuring a single large square sail containing the Jolly Roger of the Straw Hat Pirates. This mast has an observation cabin instead of a crow's nest. Another observation room is on the stern, with a bathhouse unit on its upper floor. The mainmast has a red spanker. Both masts feature the crew's flag at the top.\nThe stern side has a large two-story quarterdeck, including balconies at the front and sides. Nami's mikan trees are on the roof of this building. The ship has a lawn on its upper deck with a slide and a swing.\nMeanwhile, at the sternmost side, there is a giant air cannon, 'Coup de Burst', which can propel the ship into the sky, allowing it to perform a very long jump. Additionally, the ship's armament includes seven cannons on both the port and starboard sides. There is also an air cannon, 'Gaon Cannon', that emerges from the figurehead.\nThe Thousand Sunny also features a large rudder. On the side of the ship is an entrance on the hull with various numbered gates. Depending on the gate's number, a different auxiliary ship exits using the Soldier's Dock System.'" +
      "For now, there are six auxiliary units:\nChannel 1: Shiro Mokuba I\nChannel 2: Mini Merry II\nChannel 3: Shark Submerge III\nChannel 4: Kurosai FR-U IV\nChannel 5: Brachio Tank V\nChannel 6: Unknown.\nWhile Channel 0 previously held paddle wheels, they were replaced by Channels 5 and 6 post-timeskip. The paddle system was replaced by the Rabbit Screw turbine system.\nMany functions of the ship run on cola energy, especially the Coup de Burst, Chicken Voyage maneuver, Gaon Cannon, and its Recoil Stabilizer. Oda provided various details on the anatomy of the Thousand Sunny in SBS Volume 46."}}]},
  /* Thriller Bark */
 {n:"Surirā Bāku", en:"Thriller Bark", type:["Island Ship","Ghost Ship"], faction:"Pirate Ship",
   ch:443, ep:338, arc:"Thriller Bark", crew:"Thriller Bark Pirates", captain:"Gecko Moria", op:"Primary Vessel", status:"Active",
   img:["Thriller-Bark.webp","Thriller-Bark-Mansion-Arena.webp"], crewImg:"Thriller-Bark-Pirates.webp", captainImg:"Gecko-Moria.webp",
   desc:"A giant outer wall surrounds the island of the ship. It is unknown whether the wall is the hull of the ship or just a wall. Its front side has an entrance that resembles a large mouth that opens and closes to let other ships pass.\nThere are three masts. The main mast is on the island near the back, right behind Moria's mansion. The other two masts are on the wall towards the sides behind the main mast. These two masts have two sails with the courses having 'THRILLER BARK' written on them. They also have four massive crow's nests on them in total and a black triangular flag at the top. Meanwhile, the main course sail is black and has the Jolly Roger of the Thriller Bark Pirates on it.\nFour giant chains extend from the middle of the main mast to the walls. The two at the front are connected to some sort of mechanism that's also connected to the entrance. The main island also has another layer of fortress-like wall, which is very broken down now.\nThe island is full of trees and various scary areas on it, including a graveyard, dead forest, a garden, and the mansion. The main mast itself is a massive mansion where Gecko Moria mainly lives.",
   changes:[
    {ch:486,ep:378, set:{crew:"Unknown",crewImg:""}},
    {ch:925,ep:917, set:{status:"Unknown",captain:"Unknown",captainImg:""}}]},
  /* Amazon Lily */
  {n:"Pafyūmu Yuda-gō", en:"Perfume Yuda", type:"Junk", faction:"Pirate Ship",
   ch:516, ep:410, arc:"Amazon Lily", crew:"Kuja Pirates", captain:"Boa Hancock", op:"Primary Vessel", status:"Active",
   img:"Perfume-Yuda.webp", crewImg:"Kuja-Pirates.webp", captainImg:"Boa-Hancock.webp",
   desc:"The Perfume Yuda is a large black ship with red details. There are yellow dots on black across its gunwale. There are two Yuda harnessed to the front of its bow, both serving as a live figurehead and also pulling the ship in the calm water of the Calm Belt. There are also two red paddle wheels on the stern side of the ship on port and starboard.\nThe ship has a large manor-like deckhouse that resembles architecture from ancient China. Two masts are coming out from the top of this manor. The mainmast has two red sails with the course having the crew's Jolly Roger on it. It also has two studdingsails attached on either side. The mizzen course has one red sail with the kanji '九蛇' written on it, meaning 'Kuja' (translates to 'Nine Snakes'). Both masts have a yellow crow's nest near the top.\nThere are ten cannons lined up across a single gun deck on both port and starboard sides."},
  {n:"Sunappā Heddo-gō", en:"Snapper Head", type:"Unknown", faction:"Sun Pirates' Ship",
   ch:521, ep:415, arc:"Amazon Lily", crew:"Sun Pirates", captain:"Fisher Tiger", op:"Primary Vessel", status:"Destroyed",
   img:"Snapper-Head.webp", crewImg:"Sun-Pirates.webp", captainImg:"Fisher-Tiger.webp",
   desc:"One of the prettiest ships in the series, the Snapper Head had a fishy aesthetic with its figurehead resembling the head of a blue fish with golden cloud whips on its neck. The fish's bottom part went across the keel and ended with the rudder resembling its tail. The whole ship had a blue design with white guardrails and bulwarks. There was a dip in the gunwale to lay planks for boarding and disembarking. The cabins at the center and the aft also resembled fishes (the former is green, the latter is pink).\nThe ship had four masts. There was a white jib with a simplified version of the crew's Jolly Roger. The foremast had one dark blue sail with the crew's Jolly Roger. The mainmast had two dark blue sails with the top having the crew's Jolly Roger as well. The mizzenmast had one blue sail. The jigger mast had a spanker of light and dark green stripes. Each mast had one yellow crow's nest near the top and a flag of the crew at the top.\nThere were four cannons on the gun deck on both port and starboard sides."},
  /* Marineford */
  {n:"Rearu Supaidā-gō", en:"Real Spider", type:"Unknown", faction:"Pirate Ship", factionLabel:"Subbordinate Crew of Whitebeard Pirates", look:{c1:"#1A2B4C",c2:"#E6C280",tc:"#FFFFFF",glow:"#5B84B1",pat:"none"},
   ch:551, chText:"Never Shown in the Manga", ep:460, epText:"Never Shown in the Anime", arc:"Marineford", crew:"Maelstrom Spider Pirates", captain:"Squard", op:"Primary Vessel", status:"Active",
   img:"", crewImg:"Maelstrom-Spider-Pirates.webp", captainImg:"Squard.webp",
   desc:"Never shown in the manga or anime."},
  {n:"Ritoru Jeraisu-gō", en:"Little Gerais", type:"Unknown", faction:"Pirate Ship", factionLabel:"Subbordinate Crew of Whitebeard Pirates", look:{c1:"#1A2B4C",c2:"#E6C280",tc:"#FFFFFF",glow:"#5B84B1",pat:"none"},
   ch:551, ep:460, arc:"Marineford", crew:"Little Pirates", captain:"Little Oars Jr.", op:"Primary Vessel", status:"Unknown",
   img:"Little-Gerais.webp", crewImg:"Little-Pirates.webp", captainImg:"Little-Oars-Jr.webp",
   desc:"As her captain is an ancient giant, Little Gerais is a very large ship with a wide brown hull, white bulwarks, and a Jolly Roger resembling the crew's Jolly Roger (but the horns are pointed down rather than up).\nThere are at least two masts on the ship, with the foremost mast having three sails. Both the fore course and the fore topgallant are black with the crew's Jolly Roger on them. The fore topsail has green and white striped designs with two sun-in-circle symbols on them (the left one has an orange sun and circle with yellow sun rays; the right one has a yellow sun and circle with orange sun rays). The mainmast has red sails on it. At least the foremast has a crow's flat above the topgallant and a flag of the crew at the very top.\nThere are two cannons on the port and starboard bow each.",
   changes:[{ch:580,ep:489, set:{captain:"Unknown", captainImg:""}}]},
  {n:"Pīsu Obu Supadiru-gō", en:"Piece of Spadille", type:"Unknown", faction:"Pirate Ship",
   ch:552, ep:461, arc:"Marineford", crew:"Spade Pirates", captain:"Portgas D. Ace", op:"Primary Vessel", status:"Destroyed",
   img:"Piece-of-Spadille.webp", crewImg:"Spades-Pirates.jpg", captainImg:"Ace.webp",
   desc:"The figurehead is a flaming skull of a horse. The small ship has at least two masts. The course sails are both black. The fore course has the crew's Jolly Roger on it, a visible crow's nest, and a flag of the crew. The main top has 'SPADE' written on it.\nThere is a cabin on the stern side. Meanwhile, the ship has a red body with a pair of chains on the gunwale of the bow side. A cannon is there on the starboard side of the bow, too."},
  {n:"Pōrā Tangu-gō", en:"Polar Tang", type:"Submarine", faction:"Supernova Ship",
   ch:578, ep:487, arc:"Marineford", crew:"Heart Pirates", captain:"Trafalgar D. Water Law", op:"Primary Vessel", status:"Active",
   img:["Polar-Tang.webp","Polar-Tang's-Sails.webp"], crewImg:"Heart-Pirates.webp", captainImg:"Law.webp",
   desc:"Polar Tang is a submarine that can also function as a ship with sails. Its primary driving power comes from its engines. However, it also has two masts for when it is above the water and wants to keep the engine off, with the main mast having a large square black sail with the crew's Jolly Roger in red. The mast also has a flag of the crew at the top.\nThe submarine has a yellow body with a green bilge. There is a large fin-like structure at the stern that acts as a rudder. There are also two wings on both sides. Its body has the crew's Jolly Roger on its sides with 'DEATH' written on it. There are two lamps on either side on the stern side. A deckhouse is there on the roof (the mainmast comes from the top of it) and a poop deck (where the mizzenmast is built).\nAt the bottom of the submarine, there is a giant light for underwater observation and several torpedo cannons of various sizes for armament. One of the rooms inside is a medical surgery room.",
   changes:[{ch:1081,ep:1115, set:{status:"Destroyed", captainImg:"Law2.webp",
    desc:"Polar Tang was a submarine that could also function as a ship with sails. Its primary driving power came from its engines. However, it also had two masts for when it was above the water and wanted to keep the engine off, with the main mast having a large square black sail with the crew's Jolly Roger in red. The mast also had a flag of the crew at the top.\nThe submarine had a yellow body with a green bilge. There was a large fin-like structure at the stern that acted as a rudder. There were also two wings on both sides. Its body had the crew's Jolly Roger on its sides with 'DEATH' written on it. There were two lamps on either side on the stern side. A deckhouse was there on the roof (the mainmast came from the top of it) and a poop deck (where the mizzenmast was built).\nAt the bottom of the submarine, there was a giant light for underwater observation and several torpedo cannons of various sizes for armament. One of the rooms inside was a medical surgery room."}}]},
  /* Post War */
  {n:"Vikutoria Panku-gō", en:"Victoria Punk", type:"Ketch", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Kid Pirates", captain:"Eustass Kid", op:"Primary Vessel", status:"Active",
   img:"Victoria-Punk.webp", crewImg:"Kid-Pirates.webp", captainImg:"Eustass-Kid.webp",
   desc:"The ship features a punk rock style with colorful, dark Victorian era aesthetics. Its figurehead resembles the orange bony skull of a Sea King or a dinosaur, with the beast's spine going across the keel and the ribs coming out from the water on both sides, supporting the hull. There are bones coming out from inside the bulwark, too, with a skull right behind the figurehead. The ship is red and black in color, and there are two black masts. The mainmast has a stone-made lookout chamber on its top, while the mizzenmast has a traditional crow's nest. The former has two sails with the main course being black and having the crew's Jolly Roger on it. The main topsail is orange. The latter has one square orange sail. Both masts have the crew's flag on top.\nThere is a quarterdeck with a stone-made cabin on it. Three long cannons are coming out from both the port and starboard sides of the gun deck near the stern (six total).",
   changes:[{ch:1079,ep:1117, set:{status:"Destroyed", captainImg:"Eustass-Kid2.webp",
    desc:"The ship featured a punk rock style with dark Victorian era aesthetics. Its figurehead resembled the orange bony skull of a Sea King or a dinosaur, with the beast's spine going across the keel and the ribs coming out from the water on both sides. The ship was red and black in color, and there were two black masts. The mainmast had a stone-made lookout chamber on its top, while the mizzenmast had a traditional crow's nest. The former had two sails with the main course being black and having the crew's Jolly Roger on it. The main topsail was orange. The latter had one square orange sail. Both masts had the crew's flag on top.\nThere was a quarterdeck with a stone-made cabin on it. Three long cannons were coming out from both the port and starboard sides of the gun deck near the stern (six total)."}}]},
  {n:"Riberaru Haindo-gō", en:"Liberal Hind", type:"Galleon", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Drake Pirates", captain:"X-Drake", op:"Primary Vessel", status:"Active",
   img:"Liberal-Hind.webp", crewImg:"Drake-Pirates.webp", captainImg:"X-Drake.webp",
   desc:"Liberal Hind is a massive red, black, and brown ship. It is unknown whether it used to be a Marine battleship that got recolored and redesigned by X-Drake to be his primary vessel (albeit strongly implied). The ship strongly resembles a Marine battleship. It has the same pattern on its hull, albeit of brown, red, and black. It also has double-barreled guns on its bow, and triple-barreled guns on the port and starboard sides. There are two gun decks, each having five cannons on port and starboard (three on the bow part, two on the stern part), making it 20 cannons in total.\nThe ship has three masts with a total of four red square sails. The fore course has the crew's Jolly Roger on it. The bow and the lookouts resemble X-Drake's headwear. Each mast has a lookout (the mainmast has two) and a crew's flag at the top. The mainmast has two square sails and the mizzenmast has one.\nAgain, like a classic Marine battleship, there is a large circular multi-layered deckhouse at the center and a rectangular deckhouse on the stern side."},
  {n:"Juerī Marugerīta-gō", en:"Jewelry Margherita", type:"Ketch", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Bonney Pirates", captain:"Jewelry Bonney", op:"Primary Vessel", status:"Active",
   img:"Jewelry-Margherita.webp", crewImg:"Bonney-Pirates.webp", captainImg:"Jewelry-Bonney.webp",
   desc:"The ship used to be a fishing vessel used by the anglers of the Sorbet Kingdom. However, it was later remodeled and repurposed into a pizza- and dessert-themed pirate vessel that showcased the appetite of Jewelry Bonney. Aside from looking like various types of food, the bulwark also looks like cheese and the side of the hull has red polka dots. The figurehead resembles a skeleton with Bonney's hairstyle.\nThere are two masts on the ship, with the mainmast having two pink sails. The main course has the crew's Jolly Roger on it. The topsail has pink-and-white stripes with 'BONNEY' written on it in a magenta color. It has a crow's nest in the center. Both masts have one crew flag at the top and one crow's nest. The mainmast comes out from the top of a double-layered deckhouse. Meanwhile, the mizzenmast comes out from atop the quarterdeck and has one white sail.",
   changes:[{ch:595,ep:514, set:{status:"Unknown"}}]},
  {n:"Sutei Chūn-gō", en:"Stay Tune", type:"Unknown", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"On Air Pirates", captain:"Scratchmen Apoo", op:"Primary Vessel", status:"Active",
   img:"Stay-Tune.webp", crewImg:"On-Air-Pirates.webp", captainImg:"Scratchmen-Apoo.jpg",
   desc:"Stay Tune is a small, colorful ship with a large horn as her figurehead paired with two speaker boxes and two drums (with 'ON AIR' written on them) on the sides of the bow. The lookout cabins also resemble drums.\nThe ship has two masts. The mainmast has two pink square sails and the mizzenmast has one. The main course has the crew's Jolly Roger on it. Both masts have a flag of the crew at the top. There is a large radio tower-like cabin on the quarterdeck.",
   changes:[{ch:954,ep:955, set:{status:"Unknown", crew:"Beast Pirates", crewImg:"Beasts-Pirates.webp"}},
            {ch:1052,ep:1079, set:{crew:"Unknown", crewImg:""}}]},
  {n:"Gurajji Dorufu-gō", en:"Grudge Dolph", type:"Reed Boat", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Hawkins Pirates", captain:"Basil Hawkins", op:"Primary Vessel", status:"Active",
   img:"Grudge-Dolph.webp", crewImg:"Hawkins-Pirates.jpg", captainImg:"Basil-Hawkins.webp",
   desc:"A small ship with a hull that looks like it's made out of straw. A long cannon is coming out from the prow and two more are coming out from each side of the prow. The figurehead resembles the head of a straw doll with a nail inserted into it from the top. The sides of the bow deck also have three straw doll heads each.\nThere are two masts on the ship. Both have a single black square sail. The main course has the crew's Jolly Roger on it. The yard on the mainmast has the crew's flags (on either side of the mast) on them. There are also flags at the top of both masts above the lookouts. The lookout on the mainmast is a candle-like cabin while the lookout on the mizzenmast is a crow's nest.\nThe berth deck has five portholes on the port and starboard sides. Meanwhile, the cabin on the quarterdeck resembles a shack with a straw roof.",
   changes:[{ch:954,ep:955, set:{status:"Unknown", crew:"Beast Pirates", crewImg:"Beasts-Pirates.webp"}},
            {ch:1052,ep:1079, set:{captain:"Unknown",captainImg:"",crew:"Unknown",crewImg:""}}]},
  {n:"Hanjōmaru", en:"Hanjomaru", type:"Galiot", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Fallen Monk Pirates", captain:"Urouge", op:"Primary Vessel", status:"Active",
   img:"Hanjomaru.webp", crewImg:"Fallen-Monk-Pirates.webp", captainImg:"Urouge.webp",
   desc:"A yellow ship with red details, a red gunwale, and yellow railings. The figurehead is a giant white Hannya Oni mask with yellow teeth, white wings, a beaded necklace, and two large naginatas crossed behind it. The figurehead is also on a large red shield.\nThe ship has two masts. The mainmast has two white sails, where the course has the crew's Jolly Roger. It has two lookouts. The crosstrees area features a cabin with a mansard roof, resembling a shrine, and the top lookout is a crow's nest. There is a flag of the crew at the top. The mizzenmast has a single striped square sail with thin studdingsails on both ends.\nThe ship has four cannons at the bow end and two cannons near the stern on both port and starboard sides (12 total). There is a shrine on the aft. Meanwhile, its helm is on the raised forecastle."},
  {n:"Nosutora Kasutero-gō", en:"Nostra Castello", type:"Amphibian Ship", faction:"Supernova Ship",
   ch:581, ep:490, arc:"Post War", crew:"Fire Tank Pirates", captain:"Capone Bege", op:"Primary Vessel", status:"Active",
   img:["Nostra-Castello.webp","Nostra-Castello-Land.webp"], crewImg:"Fire-Tank-Pirates.webp", captainImg:"Capone-Bege.webp",
   desc:"The Nostra Castello is a large ship with a brown body and off-white details and bulwarks. The figurehead is a castle tower with two giant cannons on the prow. Six similar-sized cannons are also there on the port and starboard sides. There are two big tank tread belt-like wheels on port and starboard, acting like paddle wheels. They are retractable and can allow the ship to run on land. There are multiple fortress-like towers on the upper deck with armaments on them.\nThe ship has at least three masts. The foremast has two lookouts and the one behind has at least one. The lookouts resemble battlements. The fore course has the crew's Jolly Roger and the fore topsail has 'BEGE' written on it. The mizzenmast has two square sails, too. Meanwhile, the mast in front of the mizzenmast has a sail with black edges.",
   changes:[{ch:899,ep:874, set:{status:"Destroyed",desc:"The Nostra Castello was a large ship with a brown body and off-white details and bulwarks. The figurehead was a castle tower with two giant cannons on the prow. There were two big tank tread belt-like wheels on port and starboard, acting like paddle wheels. They were retractable and could allow the ship to run on land. There were multiple fortress-like towers on the upper deck with armaments on them.\nThe ship had at least three masts. The foremast had two lookouts and the one behind had at least one. The lookouts resembled battlements. The fore course had the crew's Jolly Roger and the fore topsail had 'BEGE' written on it. The mizzenmast had two square sails, too. Meanwhile, the mast in front of the mizzenmast had a sail with black edges."}}]},
  {n:"Charuru Maruteru", en:"Charles Martel", type:"Unknown", faction:"Pirate Ship",
   ch:581, ep:490, arc:"Post War", crew:"Brownbeard Pirates", captain:"Chadros Higelyges", op:"Primary Vessel", status:"Active",
   img:"", crewImg:"Brownbeard-Pirates.webp", captainImg:"Brownbeard.webp",
   desc:"Full appearance of the ship wasn't shown in the manga or anime.",
   changes:[{ch:664,ep:589, set:{status:"Unknown"}}]},
  {n:"Buraddo Batako-gō", en:"Blood Batako", type:"Unknown", faction:"Pirate Ship",
   ch:586, ep:501, arc:"Post War", crew:"Bluejam Pirates", captain:"Bluejam", op:"Primary vessel", status:"Destroyed",
   img:"Blood-Batako.webp", crewImg:"", captainImg:"Bluejam.webp",
   desc:"A medium-sized brown and black ship with yellow keel, details, and bulwark. The figurehead is a red skull resembling the head of Bluejam, including his teeth and hairstyle.\nThere are three masts with black sails, a cabin at the center, and two gun decks below the upper deck. Either deck has at least seven cannon ports on both port and starboard sides (28 total)."},
  {n:"Vinto Guranma-gō", en:"Wind Granma", type:"Unknown", faction:"Revolutionary Army Ship",
   ch:587, ep:502, arc:"Post War", crew:"Revolutionary Army", captain:"Monkey D. Dragon", op:"Flagship", status:"Active",
   img:["Wind-Granma.webp","Wind-Granma2.webp"], crewImg:"Revolutionary-Army.webp", captainImg:["Monkey-D.-Dragon.webp","Monkey-D.-Dragon-LA.webp"],
   desc:"A massive ship with black and red aesthetics. Its figurehead resembles a black dragon with horns on its head and scales on its body. Its body reaches across the hull all the way to the stern side. Its tail is raised a bit after reaching the stern.\nThe ship has four massive masts. Each of the front three masts has three sails. The jigger mast has one sail and a spanker. All the sails are black. Each sail has a crow's nest above the yard and each mast has a red triangular flag at the top. The bulwark of the ship is red. There is a deckhouse and the mizzenmast comes out from its top. A rudder lies at the stern.\nThe ship has lots of armaments. On both the port and starboard sides of the ship, there are three cannons on the upper gun deck, seven cannons on the gun deck below that, and six cannons on the lower gun deck."},
  ];