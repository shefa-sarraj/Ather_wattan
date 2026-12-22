// حركات الصفحة الرئيسية
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const onSight = (element, margin, run) => new IntersectionObserver((entries, observer) => {
    if (entries[0].isIntersecting) { observer.disconnect(); run(); }
}, { rootMargin: margin }).observe(element);

// الوشاحات: بتنزل مرة لما يوصلها الزائر، وبتتمايل مع الماوس
const offer = document.querySelector('.offer');
onSight(offer, '0px 0px -25% 0px', () => offer.classList.add('in'));
offer.querySelectorAll('.cloth').forEach(cloth => {
    onSight(cloth, '0px 0px -12% 0px', () => cloth.classList.add('see'));
    if (!calm) cloth.addEventListener('mouseenter', () => cloth.animate(
        [{ transform: 'none' }, { transform: 'rotate(1.8deg)' }, { transform: 'rotate(-1.1deg)' }, { transform: 'none' }],
        { duration: 1100, easing: 'ease-in-out' }));
});

// الأبواب: بتفتح مع الماوس، وعلى الجوال لما يوصل الباب نص الشاشة
const touch = matchMedia('(hover: none), (max-width: 860px)');
const atMiddle = new IntersectionObserver(entries => entries.forEach(entry => {
    if (touch.matches) entry.target.classList.toggle('open', entry.isIntersecting);
}), { rootMargin: '-22% 0px -22% 0px', threshold: .5 });
document.querySelectorAll('.six a').forEach(door => {
    ['mouseenter', 'focus'].forEach(type => door.addEventListener(type, () => door.classList.add('open')));
    ['mouseleave', 'blur'].forEach(type => door.addEventListener(type, () => touch.matches || door.classList.remove('open')));
    atMiddle.observe(door);
});

// كتاب المدن: الورقة بتنقلب على الشاشة الكبيرة، وعلى الجوال المدينة بتتبدل بس
const book = document.querySelector('.book');
const [page, picture] = book.children;
const cities = JSON.parse(book.dataset.cities);
let at = Number(book.dataset.first), busy = false;
const photo = index => `assets/home/city-${cities[(index + cities.length) % cities.length][0]}.webp`;
const write = (leaf, index) => {
    const [id, name, region] = cities[index];
    leaf.querySelector('b').textContent = name;
    leaf.querySelector('p').textContent = region;
    leaf.querySelector('a').href = `about.php?id=${id}`;
};
const loadNeighbours = () => [1, -1].forEach(step => { new Image().src = photo(at + step); });
onSight(book, '0px', loadNeighbours);

async function turn(step) {
    if (busy) return;
    busy = true;
    const next = (at + step + cities.length) % cities.length;
    const ready = new Image();
    ready.src = photo(next);
    await ready.decode().catch(() => {});
    const flips = innerWidth > 860 && !calm;
    // الوجه القديم للورقة، والجديد على ظهرها
    const front = (step > 0 ? picture : page).cloneNode(true), back = (step > 0 ? page : picture).cloneNode(true);
    at = next;
    if (flips) {
        if (step > 0) write(back, at); else back.querySelector('img').src = photo(at);
        const sheet = document.createElement('div');
        sheet.className = `turn ${step > 0 ? 'next' : 'prev'}`;
        sheet.inert = true;
        sheet.append(front, back);
        book.append(sheet);
        if (step > 0) picture.querySelector('img').src = photo(at); else write(page, at);
        const timing = { duration: 900, easing: 'ease-in-out' };
        [front, back].forEach(side => side.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.72)', offset: .5 }, { filter: 'brightness(1)' }], timing));
        await sheet.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${step > 0 ? 180 : -180}deg)` }], { duration: 900, easing: 'cubic-bezier(.45, .05, .35, 1)', fill: 'forwards' }).finished.catch(() => {});
        write(page, at);
        picture.querySelector('img').src = photo(at);
        sheet.remove();
    } else {
        write(page, at);
        picture.querySelector('img').src = photo(at);
    }
    loadNeighbours();
    busy = false;
}
book.addEventListener('click', event => {
    const button = event.target.closest('[data-d]');
    if (button) turn(Number(button.dataset.d));
    else if (event.target.closest('.img')) turn(1);
});

// البرواز الفاضي: مايل، وبيتعدّل لما يوصله الزائر
const share = document.querySelector('#share');
if (!calm) {
    share.classList.add('wait');
    onSight(share, '0px 0px -45% 0px', () => share.classList.remove('wait'));
}
