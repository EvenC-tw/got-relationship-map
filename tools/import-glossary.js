// Convert the storyteller's glossary JSON into src/terms.js (content copied verbatim; no edits).
// usage: node tools/import-glossary.js [path/to/got-glossary.json]
const fs=require('fs'),path=require('path');
const src=process.argv[2]||path.join(__dirname,'../src/got-glossary.source.json');
const terms=JSON.parse(fs.readFileSync(src,'utf8'));
const CATS=['地理','勢力組織','生物','制度文化','宗教魔法','物品','事件'];
const body=terms.map(t=>' '+JSON.stringify({id:t.id,zh:t.zh,en:t.en,category:t.category,introduced:t.introduced,segments:t.segments})).join(',\n');
const out=`/*TERMS_START*/
/* 名詞解釋資料（由 tools/import-glossary.js 從 ${path.basename(src)} 產生，請勿手改；改內容請改來源 JSON 再重跑）
   格式：{id, zh, en, category, introduced:[季,集], segments:[{from:[季,集], text}]}
   - category 必須是：${CATS.join('、')}
   - introduced 之前完全不顯示；之後只顯示「最後一個 from 不晚於目前進度」的那一段（每段都是完整說明，不累加）
   - segments 依集數遞增，segments[0].from 必須等於 introduced */
var TERM_CATS=${JSON.stringify(CATS)};
var TERMS=[
${body}
];
/*TERMS_END*/
`;
fs.writeFileSync(path.join(__dirname,'../src/terms.js'),out);
console.log('wrote src/terms.js with',terms.length,'terms');
