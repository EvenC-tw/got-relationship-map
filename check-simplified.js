const fs=require('fs'),OpenCC=require('opencc-js');
const html=fs.readFileSync(__dirname+'/got-relationship-map.html','utf8')+'\n'+(fs.existsSync(__dirname+'/src/terms.js')?fs.readFileSync(__dirname+'/src/terms.js','utf8'):'');
const termsBlock=html.includes('/*TERMS_START*/')?html.slice(html.indexOf('/*TERMS_START*/'),html.indexOf('/*TERMS_END*/')):'';
const s2t=OpenCC.Converter({from:'cn',to:'tw'});
const chars=[...new Set([...html].filter(c=>/\p{Script=Han}/u.test(c)))];
// valid Traditional chars that OpenCC maps one-to-many (Taiwan usage): 岩(凱岩城) 里(transliteration 韋賽里斯) 后(王后) 么(么子) 雇(雇主) 台(台灣) 征(征戰) 准(准許) 游(游擊)
const OK='岩里后么雇台征准游樑占污划凶辟'; // + 橋樑/占上風/污名/划船/凶險/復辟 皆台灣正字
const bad=chars.filter(c=>!OK.includes(c)&&s2t(c)!==c).map(c=>c+'→'+s2t(c));
// also a hand list of common simplified chars
const hand='们这个来时为说国会对经还发过动现问长东门马鸟龙华乐书车习见觉认让论设识语话边远运进连选过达迟将军风飞师马鱼齿龟丝纸红绿蓝紧总线练织结给绝统续维罗网兰尔刘坚尘监盘礼称积稳穷窃笔签简节范荣药虑围园图团圣圆场坏块坛执报学宝实宁宫宾对导岁岛峡币带帮广庆库应废开异弃强归当录彻径忆忧怀态总恶悬惊惯战户扑执扩扫扬担拥择挡挤据掳搅摄摆摇敌数断无旧显晓暂术机杀权条来杨极构枪柜栏标树样桥梦检楼欢欧毁气汉汤沟没沪泪泽洁浅测济浑涛润涨渐渔湾湿灭灯灵灾炉点炼烂热爱爷犹独狮猎献环现玛琐画畅疗疯痒瘫皱盏码础确碍祸离种积穷竞笔筑篮类粮紧纠红约级纪纲纳纵纷纸纹纺线练组细织终绍经结绕绘给络绝统继绩绪续维绵综缓编缘缩缴网罗罚罢职联聪肃肠肤肿胁胆胜胧脉脏脑脚脱舰艰艺节芦苏苹茧荐荡荣药莱莲获营萝萧蓝蔼虏虑虚虫虾蚀蚁蛮补衬袄袭装觅规视览觉触誉计订认讨让训议讯记讲讳许论设访证评识诉诊词译试诗诚话诞询该详语误诱说请诸诺读课谁调谅谈谊谋谎谓谢谣谦谨谱豆贝负贡财责贤败货质贩贪贫购贯贱贵贷贸费贺贼贾资赋赌赏赔赖赚赛赞赠赢赵赶趋跃践踪轨轩转轮软轰轻载较辅辆辈辉输辖辩边辽达迁过迈运还这进远违连迟适选递逊逻遗邓郑邮邻酱酿释针钉钓钟钢钥钩钱铁铃铜铭铺链销锁锋锐错锡锦键锻镇镜长门闪闭问闯闲间闷闹闻阀阁阅阐队阳阴阵阶际陆陈险随隐难雾霉静页顶项顺须顽顾顿预领颇频颗题颜额风飘飞饥饭饮饰饱饼馆驱驳驶驻驾骂骄验骑骗骚骤髅鬓鱼鲁鲜鸟鸡鸣鸭鸿鹅鹰麦黄齐齿龙龟弥冈逓劳';
const handBad=chars.filter(c=>hand.includes(c));
const termHan=[...new Set([...termsBlock].filter(c=>/\p{Script=Han}/u.test(c)))];
console.log(JSON.stringify({termsBlockHanChars:termHan.length,termsFlagged:termHan.filter(c=>!OK.includes(c)&&s2t(c)!==c),uniqueHanChars:chars.length,openccFlagged:bad,handListHits:handBad}));
process.exit(bad.length||handBad.length?1:0);
