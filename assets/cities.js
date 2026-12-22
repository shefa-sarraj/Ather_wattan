// لوح المفاتيح: المرور على مفتاح يغلق البوابة ثم يفتحها على مدينته، والضغط عليه يدخلها
const seen = document.querySelector('.seen');
const keys = [...document.querySelectorAll('.board a')];
const items = [...document.querySelectorAll('.board li')];
let now = document.querySelector('.board .on').dataset.id;

let busy = false;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rest = ms => new Promise(done => setTimeout(done, still ? 0 : ms));

async function show(key) {
    if (now === key.dataset.id) return;
    now = key.dataset.id;
    keys.forEach(other => other.classList.toggle('on', other === key));
    if (busy) return; // البوابة تتحرك، وستفتح على آخر مدينة مختارة
    busy = true;
    await rest(110);
    let shown;
    do {
        shown = now;
        const { name, region } = keys.find(other => other.dataset.id === shown).dataset;
        const picture = new Image();
        picture.alt = '';
        const loaded = new Promise(done => { picture.onload = picture.onerror = done; });
        picture.src = `assets/home/city-${shown}.webp`;
        seen.classList.add('shut');
        await Promise.all([loaded, rest(400)]);
        if (shown !== now) continue;
        seen.querySelector('img').replaceWith(picture);
        seen.querySelector('strong').textContent = name;
        seen.querySelector('.name span').textContent = region;
        seen.classList.remove('shut');
        await rest(520);
    } while (shown !== now);
    busy = false;
}

keys.forEach(key => {
    key.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) show(key); });
    key.addEventListener('focus', () => { if (key.matches(':focus-visible')) show(key); });
});

// البحث يطفّي باقي المفاتيح ويعرض أول مدينة مطابقة، وهو محفوظ في الرابط
const search = document.getElementById('city-search');
const find = () => {
    const query = normalize(search.value);
    const hits = items.filter(item => {
        const match = normalize(item.dataset.text).includes(query);
        item.classList.toggle('off', !match);
        return match;
    });
    document.querySelector('.keys-none').hidden = hits.length > 0;
    if (query && hits.length) show(hits[0].querySelector('a'));
};
search.value = new URLSearchParams(location.search).get('q') ?? '';
if (search.value) find();
search.addEventListener('input', () => {
    find();
    const query = search.value.trim();
    history.replaceState(null, '', location.pathname + (query ? `?${new URLSearchParams({ q: query })}` : ''));
});
