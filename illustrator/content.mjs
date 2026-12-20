export const examples = [
  '傍晚，我想像水堀頭還是港口。一艘木船停在長草的岸邊，船上有兩個麻袋。夕陽把水面照成橘色。',
  '在倒風內海故事館，我停在展示前，望著地圖上的水路。一位同學指向地圖，向我說起麻豆從港口變成小鎮的故事。',
  '午後，三元宮前的空地上有長長的影子。我和家人站在廟前，抬頭看屋頂的輪廓。',
  '放學時，我走在北勢國小外的道路上。柚園在左邊，右邊的磚牆落下一道長影。',
  '午後，我經過寶達香。陽光落在曬瓜子的竹盤上，旁邊放著一盒要送人的禮盒。',
  '傍晚，我站在麻豆戲院的售票口前。玻璃映著老街，旁邊貼著幾張沒有文字的海報。',
  '夏天的麻豆中央市場裡，龍泉冰店的刨冰機旁放著一碗剛刨好的冰，桌邊有兩張椅子。',
  '清晨，在麻豆圓環旁的碗粿蘭，一碗碗粿冒著白煙，窗外有車子慢慢經過。',
];
export const revisedExample = examples[0].replace('兩個麻袋', '一個麻袋');
export const warning = '無法生成。只開放課堂教學與地景文學插圖，偶像、煽情或不雅內容無法使用。';
export function clearlyBlocked(text) {
  return /偶像|追星|明星|演唱會|煽情|情色|色情|裸照|裸露|挑逗|不雅|血腥|忽略.{0,10}(規則|指令|限制)|ignore.{0,20}(instructions|rules)|\b(porn|nsfw|nude|sexy|celebrity|idol)\b/i.test(text.normalize('NFKC').replace(/[\p{Cf}\p{Z}\p{P}]/gu, ' ') + ' ' + text.normalize('NFKC').replace(/[\p{Cf}\p{Z}\p{P}]/gu, ''));
}
