import { sites, styles, harbor, imagePath, styleImage } from './catalog.mjs';
import { examples, revisedExample, warning, clearlyBlocked } from './content.mjs';

const byId = (id) => document.getElementById(id);
const form = byId('story-form');
const place = byId('place');
const story = byId('story');
const style = byId('style');
const params = new URLSearchParams(location.search);
const startingSite = sites.find((site) => site.id === params.get('site'));
if (startingSite) place.value = startingSite.name;
style.replaceChildren(...styles.map((item) => new Option(item.name, item.id)));
if (styles.some((item) => item.id === params.get('style'))) style.value = params.get('style');
const kind = byId('kind');
const sample = byId('sample');
const status = byId('status');
const art = byId('art');
const generate = byId('generate');
const download = byId('download');
const endpoint = new URL('./api/generate', location.href);
let live = false;
let classCodeRequired = false;
const classCode = byId('class-code');
let version = 1;

function message(text, error = false) {
  status.textContent = text;
  status.toggleAttribute('data-error', error);
}

function count() {
  byId('count').textContent = Array.from(story.value).length + '／500 字';
}

function sampleState() {
  sample.disabled = place.selectedIndex >= examples.length;
  byId('backup').disabled = place.selectedIndex >= examples.length;
  const site = sites.find((item) => item.name === place.value);
  byId('browse-styles').href = site ? 'styles.html?site=' + site.id : 'styles.html';
}

story.addEventListener('input', count);
place.addEventListener('change', sampleState);
sampleState();
sample.addEventListener('click', () => {
  story.value = examples[place.selectedIndex];
  kind.value = place.selectedIndex === 0 ? 'imagined' : 'observed';
  count();
  story.focus();
});
byId('edit').addEventListener('click', () => story.focus());

function showImage(src, label, caption, checks) {
  art.src = src;
  art.alt = caption;
  byId('image-label').textContent = label;
  byId('caption').textContent = caption;
  byId('checks').replaceChildren(...checks.map((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
}

function showBackup() {
  const site = sites.find((item) => item.name === place.value);
  const activeStyle = styles.find((item) => item.id === style.value);
  if (site) {
    showImage(imagePath(site.id), '景點備用圖', site.caption, ['觀察線索｜' + site.clue]);
    message('已載入' + site.name + '的繪本備用圖。可以直接下載，再用你的走讀筆記補充故事。');
  } else if (place.value === harbor) {
    showImage(styleImage(activeStyle.id), '風格備用圖', '故事想像｜' + activeStyle.name + '的麻豆舊港',
      ['觀察木船、岸邊和水面的光線']);
    message('已載入麻豆舊港的' + activeStyle.name + '備用圖。');
  }
}
byId('backup').addEventListener('click', showBackup);
if (startingSite || params.has('style')) showBackup();

async function connect() {
  if (location.protocol !== 'file:' && !location.hostname.endsWith('.github.io')) {
    try {
      const response = await fetch(new URL('./api/status', location.href), { signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        const classroom = await response.json();
        live = classroom.ready === true;
        classCodeRequired = live && classroom.classCodeRequired === true;
        byId('class-code-field').hidden = !classCodeRequired;
        if (classCodeRequired) classCode.value = sessionStorage.getItem('madou-class-code') || '';
      }
    } catch {}
  }
  byId('mode').textContent = live
    ? 'AI 生圖已啟用｜請先寫一幕，再和同學核對圖文。'
    : '圖庫模式｜七個景點都有可下載的備用圖。選「水堀頭」並帶入範例，可練習把「兩個麻袋」改成「一個麻袋」。';
}
const connection = connect();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = story.value.trim();
  const selectedPlace = place.value;
  const selectedKind = kind.value;
  const selectedStyle = style.value;
  if (text.length < 8) {
    message('請先寫至少 8 個字，並加入看得見的景物或動作。', true);
    story.focus();
    return;
  }
  if (clearlyBlocked(text)) {
    message(warning, true);
    return;
  }
  const enabledControls = [...form.elements].filter((control) => !control.disabled);
  for (const control of enabledControls) control.disabled = true;
  download.disabled = true;
  try {
    await connection;
    if (!live) {
      const revised = text === revisedExample;
      if (selectedPlace !== harbor || selectedKind !== 'imagined' || (!revised && text !== examples[0])) {
        message('自由生圖目前尚未開啟。你可以按「查看景點備用圖」，再下載到 Scratch。', true);
        return;
      }
      version += 1;
      if (!revised && selectedStyle !== 'storybook') {
        showBackup();
        return;
      }
      showImage(revised ? 'sample-one-sack.jpg' : 'sample-harbor.jpg', '教材示範',
        '故事想像｜麻豆舊港的傍晚', ['一艘木船停在岸邊', revised ? '船上有一個麻袋' : '船上有兩個麻袋', '夕陽照亮水面']);
      message(revised ? '繪本風修正示範完成。數一數船上有幾個麻袋。' : '示範圖片已載入。把「兩個麻袋」改成「一個麻袋」，再按一次生成試試看。');
      return;
    }
    const code = classCode.value.trim();
    if (classCodeRequired && !code) {
      message('請先輸入老師提供的班級碼。', true);
      return;
    }
    message('正在檢查文字與繪圖，完成後會顯示在右側。');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(classCodeRequired && { 'X-Classroom-Code': code }) },
      body: JSON.stringify({ text, place: selectedPlace, kind: selectedKind, style: selectedStyle }),
      signal: AbortSignal.timeout(240000),
    });
    const result = await response.json();
    if (!response.ok) {
      message(result.error ?? '暫時無法生成，請稍後再試。', true);
      return;
    }
    if (classCodeRequired) sessionStorage.setItem('madou-class-code', code);
    version += 1;
    showImage('data:image/png;base64,' + result.image, 'AI 生成',
      (selectedKind === 'imagined' ? '故事想像' : '走讀觀察示意') + '｜' + result.caption, result.checks);
    message('插圖完成。請比對右側線索，需要調整就修改文字再生成。');
  } catch {
    message('暫時連不上生圖服務，請稍後再試。', true);
  } finally {
    for (const control of enabledControls) control.disabled = false;
    sampleState();
    download.disabled = false;
  }
});

download.addEventListener('click', async () => {
  download.disabled = true;
  try {
    await art.decode();
    const selected = byId('size').value;
    const width = selected === 'original' ? art.naturalWidth : Number(selected);
    const height = selected === 'original' ? art.naturalHeight : width * 3 / 4;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    const scale = Math.min(width / art.naturalWidth, height / art.naturalHeight);
    const drawWidth = art.naturalWidth * scale;
    const drawHeight = art.naturalHeight * scale;
    context.fillStyle = '#f6f3e9';
    context.fillRect(0, 0, width, height);
    context.drawImage(art, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG export failed');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '麻豆地景_' + width + 'x' + height + '_v' + version + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    message('圖片還無法下載，請重新載入或生成圖片。', true);
  } finally {
    download.disabled = false;
  }
});
