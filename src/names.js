/*NAMES_START*/
// 英文原名解說（zh-TW）。每筆：{id, kind, en, from:[季,集], text, on:{house:[], term:[], char:[]}}
// kind：place 地名、group 組織／頭銜、words 家訓、nickname 綽號、surname 姓氏／稱號
// from 是最早可顯示的集數（不確定時取較晚的一集）；另外也會等到所屬的家族／名詞／人物出現才顯示。
// 文字只寫有把握的字面意義或命名由來；沒把握的（例如 Pyke）不收。
var NAME_NOTES=[
 // ---- 地名 ----
 {id:'winterfell',kind:'place',en:'Winterfell',from:[1,1],text:'Winter（冬）＋fell（英格蘭北方方言：荒涼的高地、山丘）',on:{house:['stark'],term:['winterfell']}},
 {id:'kings-landing',kind:'place',en:"King's Landing",from:[1,1],text:"King's（國王的）＋Landing（登陸處）：坦格利安家族的征服者當年在此上岸",on:{house:['court'],term:['kings-landing']}},
 {id:'casterly-rock',kind:'place',en:'Casterly Rock',from:[1,1],text:'Rock（巨岩）：城堡建在海邊巨岩之中；Casterly 是更早佔有此地的家族之名',on:{house:['lannister']}},
 {id:'eyrie',kind:'place',en:'the Eyrie',from:[1,1],text:'Eyrie（猛禽在高崖上築的巢）：鷹巢城建在高山之巔',on:{house:['arryn'],term:['the-vale']}},
 {id:'dragonstone',kind:'place',en:'Dragonstone',from:[1,1],text:'Dragon（龍）＋stone（石）',on:{house:['baratheon','targaryen'],term:['dragonstone']}},
 {id:'storms-end',kind:'place',en:"Storm's End",from:[1,1],text:"Storm（風暴）＋End（終結）：傳說此城擋得住風暴，中文譯作「風息堡」",on:{house:['baratheon']}},
 {id:'highgarden',kind:'place',en:'Highgarden',from:[1,1],text:'High（高）＋garden（花園）',on:{house:['tyrell']}},
 {id:'sunspear',kind:'place',en:'Sunspear',from:[1,1],text:'Sun（太陽）＋spear（矛）：正好呼應馬泰爾家徽「紅日貫矛」',on:{house:['martell']}},
 {id:'dreadfort',kind:'place',en:'the Dreadfort',from:[1,1],text:'Dread（恐懼）＋fort（堡壘）',on:{house:['bolton']}},
 {id:'riverrun',kind:'place',en:'Riverrun',from:[1,1],text:'River（河）＋run（奔流）：城堡建在兩條河的交會處',on:{house:['tully']}},
 {id:'castle-black',kind:'place',en:'Castle Black',from:[1,3],text:'Black（黑）＋Castle（城堡）：守夜人一身黑衣，被稱為「黑衣弟兄」',on:{house:['nw'],term:['castle-black']}},
 {id:'the-twins',kind:'place',en:'the Twins',from:[1,1],text:'Twins（雙胞胎）：河的兩岸各有一座相同的城堡，以橋相連',on:{house:['frey']}},
 // ---- 組織與頭銜 ----
 {id:'nights-watch',kind:'group',en:"Night's Watch",from:[1,1],text:"Night（夜）＋Watch（守望、守夜）",on:{house:['nw'],term:['nights-watch']}},
 {id:'white-walkers',kind:'group',en:'White Walkers',from:[1,1],text:'字面是「白色的行者」；中文「異鬼」是意譯',on:{house:['whitewalkers'],term:['white-walkers']}},
 {id:'kingsguard',kind:'group',en:'Kingsguard',from:[1,3],text:"King's（國王的）＋guard（護衛）",on:{house:['court'],term:['kingsguard']}},
 {id:'hand-of-the-king',kind:'group',en:'Hand of the King',from:[1,1],text:'字面是「國王的手」：替國王辦事的人，職位徽章就是一隻手',on:{term:['hand-of-the-king']}},
 {id:'unsullied',kind:'group',en:'Unsullied',from:[3,1],text:'Unsullied（未受玷汙的、潔淨無瑕的）',on:{term:['unsullied']}},
 {id:'lord-of-light',kind:'group',en:"R'hllor, the Lord of Light",from:[2,1],text:'紅神拉赫洛，信徒稱「光之王」；紅袍僧以火焰為其象徵',on:{house:['rhl'],term:['rhllor']}},
 {id:'faceless-men',kind:'group',en:'Faceless Men',from:[5,3],text:'Faceless（沒有臉的）＋Men（人）',on:{house:['faceless'],term:['faceless-men']}},
 {id:'house-words',kind:'group',en:'House words',from:[1,1],text:'words 在這裡指家族的「格言」，例如 Winter Is Coming（冬天就要來了）',on:{term:['house-words']}},
 // ---- 家訓（各家族出現時顯示） ----
 {id:'words-stark',kind:'words',en:'Winter Is Coming',from:[1,1],text:'凜冬將至（冬天就要來了）',on:{house:['stark']}},
 {id:'words-lannister',kind:'words',en:'Hear Me Roar!',from:[1,1],text:'聽我怒吼',on:{house:['lannister']}},
 {id:'words-baratheon',kind:'words',en:'Ours Is the Fury',from:[1,1],text:'怒火屬於我們',on:{house:['baratheon']}},
 {id:'words-targaryen',kind:'words',en:'Fire and Blood',from:[1,1],text:'火與血',on:{house:['targaryen']}},
 {id:'words-arryn',kind:'words',en:'As High as Honor',from:[1,1],text:'高如榮譽',on:{house:['arryn']}},
 {id:'words-tully',kind:'words',en:'Family, Duty, Honor',from:[1,1],text:'家族、責任、榮譽',on:{house:['tully']}},
 {id:'words-greyjoy',kind:'words',en:'We Do Not Sow',from:[1,1],text:'我們不播種（鐵民靠劫掠，不靠耕作）',on:{house:['greyjoy']}},
 {id:'words-martell',kind:'words',en:'Unbowed, Unbent, Unbroken',from:[1,1],text:'不低頭、不彎腰、不屈服',on:{house:['martell']}},
 {id:'words-tyrell',kind:'words',en:'Growing Strong',from:[1,1],text:'茁壯成長',on:{house:['tyrell']}},
 {id:'words-bolton',kind:'words',en:'Our Blades Are Sharp',from:[1,1],text:'我們的刀刃鋒利',on:{house:['bolton']}},
 // ---- 綽號與稱號（依第一次在劇中出現的集數） ----
 {id:'kingslayer',kind:'nickname',en:'Kingslayer',from:[1,3],text:'King（國王）＋slayer（殺死者）：他身為御林鐵衛卻殺了瘋王',on:{char:['jaime']}},
 {id:'the-imp',kind:'nickname',en:'the Imp',from:[1,5],text:'Imp（小惡魔、小妖精）：嘲諷他的身材',on:{char:['tyrion']}},
 {id:'the-hound',kind:'nickname',en:'the Hound',from:[1,1],text:'Hound（獵犬）：克里岡家徽是三隻黑犬',on:{char:['hound']}},
 {id:'the-mountain',kind:'nickname',en:'the Mountain',from:[1,4],text:'Mountain（山）：形容他高大得像一座山',on:{char:['mountain']}},
 {id:'littlefinger',kind:'nickname',en:'Littlefinger',from:[1,3],text:'Little（小）＋finger（手指）：出自他家鄉「五指半島」中最小的一指',on:{char:['littlefinger']}},
 {id:'the-spider',kind:'nickname',en:'the Spider',from:[3,1],text:'Spider（蜘蛛）：比喻他像蛛網般遍布各地的密探網',on:{char:['varys']}},
 {id:'khal',kind:'nickname',en:'Khal',from:[1,1],text:'多斯拉克語：部落的首領（卡奧）',on:{char:['drogo']}},
 {id:'khaleesi',kind:'nickname',en:'Khaleesi',from:[1,2],text:'多斯拉克語：卡奧（Khal）的妻子（卡麗熙）',on:{char:['dany']}},
 {id:'mother-of-dragons',kind:'nickname',en:'Mother of Dragons',from:[3,4],text:'龍之母',on:{char:['dany']}},
 {id:'snow',kind:'surname',en:'Snow',from:[1,1],text:'Snow（雪）：北境私生子的姓（雪諾）',on:{char:['jon']}},
 {id:'lord-snow',kind:'nickname',en:'Lord Snow',from:[1,3],text:'索恩爵士給他的嘲諷稱呼：用「大人（Lord）」挖苦他的私生子出身',on:{char:['jon']}},
 {id:'onion-knight',kind:'nickname',en:'the Onion Knight',from:[3,5],text:'Onion（洋蔥）＋Knight（騎士）：他曾冒險運洋蔥救了被圍困的風息堡，因而受封騎士',on:{char:['davos']}},
 {id:'blackfish',kind:'nickname',en:'Blackfish',from:[3,3],text:'Black（黑）＋fish（魚）：徒利家徽是鱒魚，「黑魚」是他自比家族異類的綽號',on:{char:['blackfish']}},
 {id:'mad-king',kind:'nickname',en:'the Mad King',from:[1,2],text:'Mad（瘋狂的）＋King（國王）',on:{char:['aerys']}},
 {id:'sand',kind:'surname',en:'Sand',from:[4,1],text:'Sand（沙）：多恩私生子的姓（沙德）',on:{char:['ellaria']}},
 {id:'grey-worm',kind:'nickname',en:'Grey Worm',from:[3,5],text:'Grey（灰）＋Worm（蟲）：無垢者被分配的卑賤名字，他選擇保留',on:{char:['greyworm']}},
 {id:'giantsbane',kind:'nickname',en:'Giantsbane',from:[3,1],text:'Giants（巨人）＋bane（剋星）：「巨人剋星」',on:{char:['tormund']}},
 {id:'of-tarth',kind:'surname',en:'of Tarth',from:[2,3],text:'來自塔斯島（Tarth）',on:{char:['brienne']}},
 {id:'of-myr',kind:'surname',en:'of Myr',from:[3,5],text:'來自自由貿易城邦密爾（Myr）',on:{char:['thoros']}},
 {id:'high-sparrow',kind:'nickname',en:'the High Sparrow',from:[5,3],text:'High（崇高的）＋Sparrow（麻雀）',on:{char:['sparrow']}},
 {id:'grand-maester',kind:'surname',en:'Grand Maester',from:[1,3],text:'Grand（大）＋Maester（學士）：學城派駐君臨的首席學士',on:{char:['pycelle']}}
];
/*NAMES_END*/
