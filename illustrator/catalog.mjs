export const sites = [
  { id: 'museum', name: '倒風內海故事館', clue: '斜斜的館舍、紅磚牆與白色鋪面', caption: '午後的館舍與水堀頭的港口記憶' },
  { id: 'temple', name: '三元宮（尪祖祠）', clue: '廟埕、屋頂與正殿後方的公廨', caption: '走進廟埕，從不同空間閱讀地方信仰' },
  { id: 'school', name: '北勢國小外道路', clue: '柚園、排水溝與放學路上的影子', caption: '柚園旁的排水溝和午後小路' },
  { id: 'seeds', name: '寶達香', clue: '瓜子、日曬竹盤與年節禮盒', caption: '竹盤裡曬著瓜子的老街手藝' },
  { id: 'cinema', name: '麻豆戲院', clue: '售票口、海報與玻璃倒影', caption: '售票窗映著傍晚的麻豆老街' },
  { id: 'ice', name: '龍泉冰店', clue: '剉冰機、冰碗與市場裡的聲音', caption: '中央市場裡的老剉冰機和一碗冰' },
  { id: 'rice', name: '碗粿蘭', clue: '熱氣、碗粿與圓環的車流', caption: '清晨的一碗熱碗粿和窗外的圓環' },
];
export const styles = [
  { id: 'storybook', name: '繪本風', clue: '溫暖筆觸與紙張紋理', prompt: '柔和顏料、紙張紋理及溫暖輪廓的兒童繪本風' },
  { id: 'classic', name: '古典風', clue: '沉靜色調與細膩的光影', prompt: '古典油畫風，沉靜的大地色與細膩光影' },
  { id: 'anime', name: '動漫風', clue: '俐落線條與清楚的色彩', prompt: '原創動漫風，俐落線條與清楚的色彩，避免模仿特定動畫或角色' },
  { id: 'romantic', name: '浪漫風', clue: '粉紫暮色與柔和的光', prompt: '柔和的粉紫暮色與光暈，著重風景氣氛，適合兒童' },
  { id: 'fresh', name: '清新風', clue: '淡彩、淺藍與草木綠', prompt: '淡彩水彩風，淺藍、草木綠與通透光線' },
];
export const harbor = '水堀頭／想像中的麻豆舊港';
export const other = '其他課堂走讀地點';
export const imagePath = (id, size = 'preview') => 'gallery/' + id + (size === 'scratch' ? '-480.png' : '.jpg');
export const styleImage = (id, size) => id === 'storybook' && size !== 'scratch' ? 'sample-harbor.jpg' : imagePath(id, size);
