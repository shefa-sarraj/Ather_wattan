// كتاب المدينة: كل قسم أعمدة بقياس الصفحة، والتقليب يزيحها صفحتين (أو صفحة على الجوال)
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const win = $('.win'), sections = all('.sec'), marks = all('.marks a'), back = $('.turns .back'), next = $('.turns .next'), flip = $('.flip');
let section = Math.max(0, sections.findIndex(s => !s.hidden)), page = 0, busy = false;

const wait = ms => new Promise(done => setTimeout(done, ms));
const measure = () => {
    const el = sections[section], width = el.clientWidth, gap = getComputedStyle(el).columnGap;
    const step = width + (gap.endsWith('%') ? width * parseFloat(gap) / 100 : parseFloat(gap) || 0);
    return { step, count: Math.max(1, Math.ceil((el.scrollWidth - width) / step - .02) + 1) };
};
const show = () => {
    sections.forEach((el, i) => el.hidden = i !== section);
    sections[section].style.transform = 'none';
    const { step, count } = measure();
    page = Math.min(page, count - 1);
    sections[section].style.transform = `translateX(${page * step}px)`;
    marks.forEach((a, i) => i === section ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    back.disabled = section === 0 && page === 0;
    next.disabled = section === sections.length - 1 && page === count - 1;
    $('.turns span').textContent = `${page + 1} من ${count}`;
};
const open = async (to, at) => {
    if (busy) return;
    busy = true;
    const forward = to > section || (to === section && at > page);
    win.classList.add('off');
    await wait(170);
    if (to !== section) history.replaceState(null, '', marks[to].href);
    section = to;
    page = at;
    flip.className = `sheet flip ${forward ? 'next' : 'back'}`;
    show();
    await wait(matchMedia('(min-width:861px) and (prefers-reduced-motion:no-preference)').matches ? 700 : 60);
    flip.className = 'sheet flip';
    win.classList.remove('off');
    busy = false;
};
const turn = by => {
    if (page + by < 0) return section > 0 && open(section - 1, 999);
    if (page + by >= measure().count) return section < sections.length - 1 && open(section + 1, 0);
    open(section, page + by);
};

marks.forEach((a, i) => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (i !== section) open(i, 0);
}));
back.addEventListener('click', () => turn(-1));
next.addEventListener('click', () => turn(1));

let startX = 0, startY = 0;
win.addEventListener('touchstart', e => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
win.addEventListener('touchend', e => {
    const x = e.changedTouches[0].clientX - startX, y = e.changedTouches[0].clientY - startY;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) turn(x > 0 ? 1 : -1);
});
// رابط في صفحة لم تظهر بعد: نقلب إليها عند الوصول إليه بلوحة المفاتيح
win.addEventListener('focusin', event => {
    win.scrollLeft = 0;
    const box = win.getBoundingClientRect(), link = event.target.getBoundingClientRect(), { step } = measure();
    const away = Math.round((box.right - link.right) / step - .25);
    if (away) { page = Math.max(0, page + away); show(); }
});
addEventListener('resize', show);
addEventListener('load', show);
document.fonts.ready.then(show);
show();
