import { sites, styles, harbor, imagePath, styleImage } from './catalog.mjs';
import { placeId, reserveStyle, selectReserve } from './reserve.mjs';
import { examples, warning, clearlyBlocked } from './content.mjs';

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
  if (params.get('live') === '1' && location.protocol !== 'file:' && !location.hostname.endsWith('.github.io')) {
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
  if (live) generate.textContent = '生成插圖';
  byId('mode').textContent = live
    ? 'AI 生圖已啟用｜請先寫一幕，再和同學核對圖文。'
    : '圖庫配圖｜免 API 金鑰。依景點、風格和文字挑選既有插圖，同一臺裝置會優先避開用過的圖片。';
}
const connection = connect();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = story.value.trim();
  const selectedPlace = place.value;
  const selectedKind = kind.value;
  const selectedStyle = style.value;
  if (generate.disabled) return;
  if (text.length < (live ? 8 : 3)) {
    message(live ? '請先寫至少 8 個字，並加入看得見的景物或動作。' : '請先寫至少 3 個字，例如「柚園小路」。', true);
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
      const site = placeId(selectedPlace);
      if (!site) {
        message('請選擇七個走讀景點或水堀頭，圖庫才能依地點配圖。', true);
        return;
      }
      const result = await selectReserve({ site, style: selectedStyle, text });
      if (!result) {
        message('找不到可配對的景物。請加上景點裡的具體景物，例如「午後的柚園和排水溝」。', true);
        return;
      }
      const { entry, restarted, matches } = result;
      version += 1;
      const checks = ['圖片風格｜' + reserveStyle(entry)];
      if (matches.length) checks.push('配圖線索｜' + matches.join('、'));
      checks.push('對照原文，看看景物、數量和位置是否符合。');
      showImage(entry.src, '圖庫配圖', selectedPlace + '｜' + entry.caption, checks);
      message(restarted ? '這個景點的備用圖已輪過一遍，本次從頭輪換。'
        : '已從圖庫挑選一張。可以修改描述再配圖，或下載這張圖片。');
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
    message(live ? '暫時連不上生圖服務，請稍後再試。' : '圖庫暫時無法載入，請重新整理後再試。', true);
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
