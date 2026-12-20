import { sites, styles, imagePath, styleImage } from './catalog.mjs';

const gallery = document.getElementById('gallery');
const byStyle = gallery.dataset.kind === 'styles';
const current = new URLSearchParams(location.search);

for (const item of byStyle ? styles : sites) {
  const article = document.createElement('article');
  article.className = 'gallery-card';
  const image = document.createElement('img');
  image.src = byStyle ? styleImage(item.id) : imagePath(item.id);
  image.alt = byStyle ? item.name + '的麻豆舊港插圖' : item.caption;
  image.width = 960;
  image.height = 720;
  image.loading = 'lazy';
  const title = document.createElement('h3');
  title.textContent = item.name;
  const clue = document.createElement('p');
  clue.textContent = item.clue;
  const links = document.createElement('div');
  links.className = 'actions';
  const use = document.createElement('a');
  use.className = 'button';
  const params = new URLSearchParams(byStyle ? { style: item.id } : { site: item.id });
  const site = current.get('site');
  if (byStyle && sites.some((entry) => entry.id === site)) params.set('site', site);
  use.href = 'studio.html?' + params;
  use.textContent = byStyle ? '選用風格' : '用這個景點寫作';
  const download = document.createElement('a');
  download.className = 'button secondary';
  download.href = byStyle ? styleImage(item.id, 'scratch') : imagePath(item.id, 'scratch');
  download.download = item.name + '_Scratch_480x360.png';
  download.textContent = '下載 PNG';
  download.setAttribute('aria-label', '下載' + item.name + ' Scratch PNG');
  links.append(use, download);
  if (!byStyle) {
    const more = document.createElement('a');
    more.className = 'button secondary';
    more.href = 'reserve.html?site=' + item.id;
    more.textContent = '更多插圖';
    links.append(more);
  }
  const body = document.createElement('div');
  body.className = 'gallery-body';
  body.append(title, clue, links);
  article.append(image, body);
  gallery.append(article);
}
