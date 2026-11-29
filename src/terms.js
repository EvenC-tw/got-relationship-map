/*TERMS_START*/
/* 名詞解釋（Glossary）資料檔 —— 內容之後由說書人提供，直接替換下面的 TERMS 陣列即可。
   格式：
   {
     id: 'kebab-case-unique-id',          // 唯一、英數與連字號
     name: '繁體中文名稱',                 // 台灣譯名
     en: 'English name',                   // 英文原名（小字顯示）
     introduced: [季, 集],                 // 第一次在影集中出現的集數；之前完全不顯示
     texts: [                              // 依集數遞增；只顯示 from <= 目前進度 的段落
       { from: [季, 集], text: '到這一集為止觀眾已知的說明' },
       { from: [季, 集], text: '後來揭露的補充（不確定就選較晚的集數）' }
     ]
   }
   規則：texts[0].from 必須等於 introduced；所有文字只能用繁體中文。
   以下三筆是「測試用範例」，正式內容放入時請整筆刪除。 */
var TERMS=[
 {id:'sample-placeholder-a',name:'（範例）測試名詞甲',en:'Sample Term A',introduced:[1,1],texts:[
  {from:[1,1],text:'這是測試用的範例說明，第1季第1集起顯示。'},
  {from:[2,1],text:'範例補充：第2季第1集起才會出現這一段。'}]},
 {id:'sample-placeholder-b',name:'（範例）測試名詞乙',en:'Sample Term B',introduced:[4,1],texts:[
  {from:[4,1],text:'這是測試用的範例說明，第4季第1集之前不會出現。'}]},
 {id:'sample-placeholder-c',name:'（範例）測試名詞丙',en:'Sample Term C',introduced:[8,6],texts:[
  {from:[8,6],text:'這是測試用的範例說明，只在第8季第6集顯示。'}]}
];
/*TERMS_END*/
