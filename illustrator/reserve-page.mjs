import { sites } from './catalog.mjs';
import { getReserve, reserveName, reserveStyle } from './reserve.mjs';

const select = document.getElementById('filter');
const grid = document.getElementById('reserve-grid');
const status = document.getElementById('reserve-status');
const items = [...sites, { id: 'harbor', name: '水堀頭（舊港想像）' }];
select.replaceChildren(...items.map((site) => new Option(site.name, site.id)));
const requested = new URLSearchParams(location.search).get('site');
if (items.some((item) => item.id === requested)) select.value = requested;

function makeCard(entry) {
  const card = document.createElement('article');
  card.className = 'gallery-card';
  const photo = new Image(480, 360);
  photo.src = entry.src;
  photo.alt = reserveName(entry) + '，' + entry.caption;
  photo.loading = 'lazy';
  const body = document.createElement('div');
  body.className = 'gallery-body';
  const title = document.createElement('h3');
  title.textContent = entry.id.slice(-2) + '｜' + entry.caption;
  const style = document.createElement('p');
  style.textContent = reserveStyle(entry);
  const actions = document.createElement('div');
  actions.className = 'actions';
  const download = document.createElement('a');
  download.href = entry.src;
  download.download = reserveName(entry) + '_' + entry.id + '_480x360.png';
  download.className = 'button';
  download.textContent = '下載 PNG';
  actions.append(download);
  body.append(title, style, actions);
  card.append(photo, body);
  return card;
}

try {
  const all = await getReserve();
  const seats = all.slice().sort((a, b) =>
    Number(a.id.slice(-2)) - Number(b.id.slice(-2)) ||
    items.findIndex((item) => item.id === a.site) - items.findIndex((item) => item.id === b.site));
  document.getElementById('seat-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const seat = document.getElementById('seat').valueAsNumber;
    const entry = seats[seat - 1];
    if (!entry) return;
    document.getElementById('seat-status').textContent = seat + ' 號｜' + reserveName(entry);
    document.getElementById('seat-result').replaceChildren(makeCard(entry));
  });
  const render = () => {
    const images = all.filter((entry) => entry.site === select.value);
    status.textContent = '這個景點有 ' + images.length + ' 張備用圖';
    grid.replaceChildren(...images.map(makeCard));
  };
  select.addEventListener('change', render);
  render();
} catch {
  status.textContent = '圖庫目前無法載入，請重新整理網頁。';
}
