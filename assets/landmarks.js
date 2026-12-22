// صفحة المعالم: يرسم الدبابيس والخيوط، ويُظهر وصف المعلم عند المرور، ويبحث
const sheet = document.querySelector('.sheet');
const threads = sheet.querySelector('.threads');
const items = [...sheet.querySelectorAll('li')];
const pins = {};
const lines = {};

for (const point of sheet.querySelectorAll('[data-pt]')) {
    const pin = document.createElement('span');
    pin.className = 'pin';
    sheet.append(pin);
    pins[point.dataset.pt] = { point, pin };
}
for (const item of items) {
    lines[item.dataset.id] = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    threads.append(lines[item.dataset.id]);
}

// الخيط من دبوس المدينة إلى المجسّم. data-side: أين يُربط (r يمين، l يسار، b تحت الاسم، t أعلى المجسّم)
function draw() {
    const box = sheet.getBoundingClientRect();
    const at = {};
    for (const [id, { point, pin }] of Object.entries(pins)) {
        const r = point.getBoundingClientRect();
        at[id] = [r.x + r.width / 2 - box.x, r.y + r.height / 2 - box.y];
        pin.style.left = `${at[id][0]}px`;
        pin.style.top = `${at[id][1]}px`;
    }
    for (const item of items) {
        const { id, side, pin } = item.dataset;
        const [x, y] = at[pin];
        const image = item.querySelector('img');
        const place = item.querySelector('i');
        const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = item;
        const room = item.querySelector('.m').offsetHeight;
        const ratio = image ? image.naturalWidth / (image.naturalHeight || 1) : 0;
        const imageWidth = ratio ? Math.min(width, room * ratio) : width * .9;
        const imageHeight = ratio ? Math.min(room, width / ratio) : room;
        const middle = left + width / 2;
        const end = {
            r: [middle + imageWidth * .46, top + height * (image ? (id === 'omari-mosque' ? .3 : .42) : .6)],
            l: [middle - imageWidth * .47, top + room * .72],
            b: [middle, top + place.offsetTop + place.offsetHeight * .55],
            t: [middle, top + room - imageHeight + 8],
        }[side];
        let bend = [(x + end[0]) / 2, (y + end[1]) / 2 + 14];
        if (side === 't') bend = [x + (end[0] - x) * .6, y - box.height * .03];
        if (id === 'nativity-church') bend = [box.width * .47, box.height * .69]; // ينزل أولًا ثم يمر تحت صف القدس
        lines[id].setAttribute('d', `M${x} ${y}Q${bend} ${end}`);
    }
}
new ResizeObserver(draw).observe(sheet);
addEventListener('load', draw);
document.fonts.ready.then(draw);

function mark(item, on) {
    item.classList.toggle('on', on);
    lines[item.dataset.id].classList.toggle('on', on);
    pins[item.dataset.pin].pin.classList.toggle('on', on);
    item.querySelector('i').textContent = on ? item.dataset.summary : item.dataset.place;
}
for (const item of items) {
    item.addEventListener('mouseenter', () => mark(item, true));
    item.addEventListener('mouseleave', () => mark(item, false));
    item.addEventListener('focusin', () => mark(item, true));
    item.addEventListener('focusout', () => mark(item, false));
}

// البحث يخفّف المعالم غير المطابقة، وهو محفوظ في الرابط
const search = document.getElementById('landmark-search');
function find() {
    const query = normalize(search.value);
    let hits = 0;
    for (const item of items) {
        const match = normalize(item.dataset.text).includes(query);
        hits += match;
        item.classList.toggle('off', !match);
        lines[item.dataset.id].style.opacity = match ? '' : .15;
    }
    document.querySelector('.ttl .none').hidden = hits > 0;
}
search.value = new URLSearchParams(location.search).get('q') ?? '';
if (search.value) find();
search.addEventListener('input', () => {
    find();
    const query = search.value.trim();
    history.replaceState(null, '', location.pathname + (query ? `?${new URLSearchParams({ q: query })}` : ''));
});
