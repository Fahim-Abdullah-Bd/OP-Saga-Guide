/* =====================================================================
   BOUNTY DATA  -  one line per person:  ["Name", amount in Berries, "a" or "r", "image-file.jpg", {extras}]
     amount = the person's NEWEST bounty (what the poster shows once the visitor has caught up)
     "a" = active bounty      "r" = inactive (revoked / dead / captured / pardoned)
   Image (4th item) and {extras} (5th item) are optional. No image = big question mark on the poster.
   Images are looked up inside BOUNTY_IMG_DIR below.
   The page sorts by bounty itself, so new entries can go anywhere (the end is easiest).

   WHEN IS A BOUNTY REVEALED?  (Spoiler Safety / My Progress)
     Every bounty has a first-appearance point: the first time it shows up in each medium.
     They live in bounty-timeline.js (one line per character, same name as here), as
       [manga chapter, Toei episode, WIT episode, live action [season, episode]]      null = not in that medium (yet)
     That file also holds the active/inactive changes of each bounty and the photo changes (see its comments).
     A bounty without a point uses BOUNTY_FIRST below (chapter 1, episode 1 ...), and the browser console warns about it.
     A character appears once ANY of their bounties is revealed. The poster shows the newest bounty the visitor has reached,
     and every older one revealed so far sits on the back as 1st, 2nd, 3rd ... Bounties that are still in the future are shown
     nowhere. A past bounty that the series reveals late (Law's 80,000,000) stays hidden until its point, then slides in.

   EXTRAS (all optional, combine as needed):
     pts:   [point, point, ...]           -> optional: points written right on the row (oldest bounty first, current LAST).
                                             They win over the same character in bounty-points.js. Point = [ch,ep,wit,[s,e]] or {ch,ep,wit,la}.
     off:   {ch:..,ep:..,wit:..,la:[..]}  -> old way, only for "r" rows with no entry in bounty-timeline.js (BOUNTY_STATUS replaces it).
     past:  [amounts, high to low]        -> poster can be flipped; the back lists the past bounties
            an entry can be [amount,"only alive"] to add a small note
     min:   true                          -> "at least" is printed before the amount (the real bounty may be higher)
     cg:    {n:3,kind:"crown",rank:"Vice Admiral",def:500000000}
                                          -> Cross Guild "REWARD" poster with n crowns/stars (kind: "crown" or "star"),
                                             rank, and def = the default bounty for that rank (shown on the back)
     style: "brook"  +  title: "THE SK★BROOK"  -> the unique Brook poster design and its printed name
     styleFrom: 2                         -> the unique poster starts at this bounty (1 = the oldest). Without it, only the newest bounty gets it.
                                             Brook's row needs  "styleFrom":2  (his 2nd bounty and the newest one use the unique poster)
     note:  "text"                        -> extra line on the back of the poster
   min / cg / note / off belong to the NEWEST bounty, so they only show once the visitor has reached it.
   ===================================================================== */
window.BOUNTY_IMG_DIR = "OPSG Images/bounties/";   // folder that holds the poster photos
window.BOUNTY_FIRST = { ch: 1, ep: 1, wit: 1, la: [1, 1] };   // default first-appearance point (see above)

/* ...keep "window.BOUNTY_DATA = [" and all your rows below this line exactly as they are... */
window.BOUNTY_DATA = [
  ["Gol D. Roger",5564800000,"r","Gold-Roger.jpeg"],
  ["Edward Newgate",5046000000,"r","Edward-Newgate.webp"],
  ["Kaidou",4611100000,"a","kaidou.png",{"past":[70000000]}],
  ["Charlotte Linlin",4388000000,"a","Big-Mom.jpg",{"past":[500000000,50000000]}],
  ["Shanks",4048900000,"a","Shanks.webp",{"past":[1040000000]}],
  ["Marshall D. Teach",3996000000,"a","Marshall-D-Teach.webp",{"past":[2247600000]}],
  ["Dracule Mihawk",3590000000,"a","dracule-mihawk.jpeg"],
  ["Buggy",3189000000,"a","Buggy.jpg",{"past":[15000000]}],
  ["Monkey D. Luffy",3000000000,"a","Luffy (2).webp",{"past":[1500000000,500000000,400000000,300000000,100000000,30000000]}],
  ["Trafalgar Law",3000000000,"a","Law.png",{"past":[500000000,440000000,200000000,80000000]}],
  ["Eustass Kid",3000000000,"a","Kid1.jpg",{"past":[470000000,315000000]}],
  ["Monkey D. Garp",3000000000,"a","garp.png",{"cg":{"n":3,"kind":"crown","rank":"Vice Admiral","def":500000000}}],
  ["Loki",2600000000,"a","Loki.jpeg"],
  ["Crocodile",1965000000,"a","crocodile.jpeg",{"past":[81000000]}],
  ["Dorry",1800000000,"a","dorry.jpg",{"past":[100000000]}],
  ["Brogy",1800000000,"a","brogy.jpg",{"past":[100000000]}],
  ["Boa Hancock",1659000000,"a","Boa-hancock.webp",{"past":[80000000]}],
  ["King",1390000000,"a","King.avif"],
  ["Marco",1374000000,"a","Marco.avif"],
  ["Queen",1320000000,"a","Queen.webp"],
  ["Roronoa Zoro",1111000000,"a","Zoro1.jpg",{"past":[320000000,120000000,60000000]}],
  ["Jinbe",1100000000,"a","jinbe.jpg",{"past":[438000000,250000000,76000000]}],
  ["Charlotte Katakuri",1057000000,"a","charlotte-katakuri.avif"],
  ["Sanji",1032000000,"a","Sanji1.jpg",{"past":[330000000,[177000000,"only alive"],77000000]}],
  ["Jack",1000000000,"a","jack.webp"],
  ["Charlotte Smoothie",932000000,"a","charlotte-smoothie.png"],
  ["Nico Robin",930000000,"a","egghead.jpg",{"past":[130000000,80000000,79000000]}],
  ["Charlotte Cracker",860000000,"a","charlotte-cracker.webp"],
  ["Charlotte Perospero",700000000,"a","charlotte-perospero.jpg"],
  ["Sabo",602000000,"a","Sabo.jpg",{"min":true}],
  ["Charlotte Snack",600000000,"a","Charlotte_Snack.webp"],
  ["Portgas D. Ace",550000000,"r","ace.avif",{"past":[100000000]}],
  ["Little Oars Jr.",550000000,"a","Little_Oars_Jr.webp"],
  ["Who's-Who",546000000,"a","who's-who.jpg"],
  ["Chinjao",542000000,"a","Chinjao.webp"],
  ["Izou",510000000,"r","izou.jpg"],
  ["Usopp",500000000,"a","Usopp1.jpg",{"past":[200000000,30000000]}],
  ["Koby",500000000,"a","koby.avif",{"cg":{"n":5,"kind":"star","rank":"Captain","def":100000000}}],
  ["Prince Grus",500000000,"a","Prince-Grus.webp",{"cg":{"n":5,"kind":"star","rank":"Rear Admiral","def":200000000}}],
  ["Kujaku",500000000,"a","Kujaku.webp",{"cg":{"n":5,"kind":"star","rank":"Rear Admiral","def":200000000}}],
  ["Sentomaru",500000000,"a","Sentomaru.webp",{"cg":{"n":5,"kind":"star","rank":"Captain of the Science Unit","def":100000000}}],
  ["Black Maria",480000000,"a","black-maria.jpg"],
  ["Edward Weevil",480000000,"r","weevil.webp"],
  ["Sasaki",472000000,"a","Sasaki.webp"],
  ["Belo Betty",457000000,"a","bello-betty.webp"],
  ["Tamago",429000000,"a","Tamago1.avif"],
  ["Ulti",400000000,"a","ulti.jpg"],
  ["Karasu",400000000,"a","Karasu.jpg"],
  ["Franky",394000000,"a","Franky1.webp",{"past":[94000000,44000000]}],
  ["Brook",383000000,"a","brook.png",{"past":[83000000,33000000],"style":"brook","styleFrom":2,"title":"THE SK★BROOK","note":"His wanted poster has a unique design in the series."}],
  ["Pedro",382000000,"r","pedro.webp"],
  ["Nami",366000000,"a","Nami1.jpeg",{"past":[66000000,16000000]}],
  ["Scratchmen Apoo",350000000,"a","Scratchmen-Apoo1.jpg",{"past":[198000000]}],
  ["Capone Bege",350000000,"a","Capone-Bege1.webp",{"past":[300000000,138000000]}],
  ["Donquixote Doflamingo",340000000,"r","doflamingo.webp"],
  ["Cavendish",330000000,"a","cavendish.png",{"past":[280000000]}],
  ["Pekoms",330000000,"a","pekoms.jpg"],
  ["Basil Hawkins",320000000,"a","Basil-Hawkins1.webp",{"past":[249000000]}],
  ["Gecko Moria",320000000,"a","Gecko_Moria.webp"],
  ["Jewelry Bonney",320000000,"a","Bonney.jpeg",{"past":[140000000]}],
  ["Lindbergh",316000000,"a","Lindbergh.webp"],
  ["Charlotte Daifuku",300000000,"a","charlotte-daifuku.webp"],
  ["Charlotte Oven",300000000,"a","charlotte-oven.jpg"],
  ["Caesar Clown",300000000,"a","ceaser-clown.webp"],
  ["Bartholomew Kuma",296000000,"a","kuma.avif"],
  ["Morley",293000000,"a","Morley.webp"],
  ["Page One",290000000,"a","page-1.jpg"],
  ["Fisher Tiger",230000000,"r","fisher-tiger.jpg"],
  ["X Drake",222000000,"a","X-Drake.png"],
  ["Sai",210000000,"a","sai.jpg"],
  ["Squard",210000000,"a","Squard.webp"],
  ["Caribou",210000000,"a","Caribou.webp"],
  ["Bartolomeo",200000000,"a","bartolomeo.jpg",{"past":[150000000]}],
  ["Killer",200000000,"a","Killer1.jpg",{"past":[162000000]}],
  ["Hibari",200000000,"a","hibari.jpg",{"cg":{"n":2,"kind":"star","rank":"Commander","def":1000000}}],
  ["Bellamy",195000000,"a","Bellamy1.webp",{"past":[55000000]}],
  ["Coribou",190000000,"a","Coribou.webp"],
  ["Orlumbus",148000000,"a","orlumbus.jpg"],
  ["Charlotte Mont-d'Or",120000000,"a","Charlotte_Mont_d'Or.webp"],
  ["Urouge",108000000,"a","Urouge1.jpg"],
  ["Bobbin",105500000,"a","Bobbin.webp"],
  ["Kinoko",100000000,"a","kinoko.webp",{"min":true}],
  ["Emporio Ivankov",100000000,"a","Emporio_Ivankov.webp",{"min":true}],
  ["Inazuma",100000000,"a","inazuma.jpg",{"min":true}],
  ["Helmeppo",100000000,"a","helmeppo.jpg",{"cg":{"n":1,"kind":"star","rank":"Lieutenant Commander","def":1000000}}],
  ["Trebol",99000000,"r","trebol.webp"],
  ["Diamante",99000000,"r","diamante.jpg"],
  ["Pica",99000000,"r","pica.jpg"],
  ["Vito",95000000,"a","Vito.webp"],
  ["Rockstar",94000000,"a","Rockstar.webp"],
  ["Albion",92000000,"a","Albion.webp"],
  ["Gotti",90000000,"a","gotti.jpg"],
  ["Lip Doughty",88000000,"a","Lip_Doughty.webp"],
  ["Chadros Higelyges",80060000,"r","Brownbeard.webp"],
  ["Nico Olvia",79000000,"r","nico-olvia.jpg"],
  ["Daz Bonez (Mr. 1)",75000000,"a","mr-1.webp"],
  ["Raccoon",75000000,"a"],
  ["Gyro",73000000,"a","gyro.png"],
  ["Doc Q",72000000,"a","doc-q.webp",{"min":true}],
  ["Gambia",67000000,"a","gambia.jpg"],
  ["Suleiman",67000000,"a","Suleiman.png"],
  ["Van Augur",64000000,"a","Van_Augur.webp",{"min":true}],
  ["Lao G",61000000,"r","lao-g.png"],
  ["Devil Dias",60000000,"r","Devil_Dias.webp"],
  ["Señor Pink",58000000,"r","Senor_Pink.webp"],
  ["Kelly Funk",57000000,"a","Kelly_Funk.webp"],
  ["Peachbeard",52000000,"a","Peachbeard.webp"],
  ["Laffitte",42200000,"a","Laffitte.webp",{"min":true}],
  ["Roshio",42000000,"a","roshio.jpg"],
  ["Boa Sandersonia",40000000,"a","Boa-sandersonia.webp"],
  ["Boa Marigold",40000000,"a","Boa-Marigold.avif"],
  ["Rock and Scotch",40000000,"a","Yeti_Cool_Brothers.webp"],
  ["Sarquiss",38000000,"a","Sarquiss.jpg"],
  ["Bobby Funk",36000000,"a","Bobby_Funk.webp"],
  ["Shoujou",36000000,"a","shoujou.jpg"],
  ["Mikazuki",36000000,"a","Mikazuki.webp"],
  ["Zala (Miss Doublefinger)",35000000,"a","miss-doublefinger.jpg"],
  ["Bentham (Mr. 2 Bon Clay)",32000000,"r","Bon-clay.webp"],
  ["Gladius",31000000,"r","Gladius.webp"],
  ["Marianne (Miss Goldenweek)",29000000,"a","miss-goldenweek.jpg"],
  ["Demato Black",26000000,"r","Demalo_Black.webp"],
  ["Mont Blanc Cricket",25000000,"a","Mont_Blanc_Cricket.webp"],
  ["Galdino (Mr. 3)",24000000,"a","Mr-3.webp"],
  ["Charlotte Lola",24000000,"a","Lola.jpg"],
  ["Foxy",24000000,"a","foxy.webp"],
  ["Masira",23000000,"a","Masira.jpg"],
  ["Jesus Burgess",20000000,"a","Jesus-burgess.webp",{"min":true}],
  ["Arlong",20000000,"r","Arlong.webp"],
  ["Don Krieg",17000000,"a","Don-Krieg.avif"],
  ["Lacuba",17000000,"a","Lacuba.webp"],
  ["Kuro",16000000,"a","kuro.png"],
  ["Dellinger",15000000,"r","Dellinger.webp"],
  ["Bluejam",14300000,"a","bluejam.webp"],
  ["Drophy (Miss Merry Christmas)",14000000,"a","miss-merry-christmas.jpg"],
  ["Gin",12000000,"a","Gin.webp"],
  ["Machvise",11000000,"r","machvise.webp"],
  ["Gem (Mr. 5)",10000000,"a","mr-5.webp"],
  ["Wellington",10000000,"a","Wellington.jpg"],
  ["Kuroobi",9000000,"r","Kuroobi.jpg"],
  ["Jango",9000000,"r","Jango.webp"],
  ["Hatchan",8000000,"a","hatchan.avif"],
  ["Higuma",8000000,"r","higuma.jpg"],
  ["Curly Dadan",7800000,"a","curly-dadan.webp"],
  ["Mikita (Miss Valentine)",7500000,"a","Miss-Valentine.webp"],
  ["Sham and Buchi",7000000,"a","Sam-and-Buchi.avif"],
  ["Chew",5500000,"r","chew.jpg"],
  ["Alvida",5000000,"a","alvida.webp"],
  ["Porchemy",3400000,"r","Porchemy.webp"],
  ["Babe (Mr. 4)",3200000,"a","Mr-4.jpg"],
  ["Bepo",1500,"a","Bepo.png",{"past":[500]}],
  ["Chopper",1000,"a","Chopper1.jpg",{"past":[100,50]}]
];