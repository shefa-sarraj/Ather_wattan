document.documentElement.classList.add('js');

// قائمة الموبايل
const menuButton = document.querySelector('.menu-button');
const nav = document.getElementById('site-nav');
menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'إغلاق' : 'القائمة';
});
// رابط لمكان بنفس الصفحة: سكّر القائمة
nav.addEventListener('click', event => {
    if (event.target.closest('[href^="#"]') && nav.classList.contains('open')) menuButton.click();
});

// شرّابة الهيدر: تتعلّق تحت الصفحة الحالية، وتلحق الرابط الذي يمر عليه الزائر، وتنسحب وقت النزول
const header = document.querySelector('.site-header');
const tassel = header.querySelector('.tassel');
const navLinks = [...nav.querySelectorAll('a, button')];
const hangUnder = item => {
    // على الجوال القائمة مخفية، فتتعلّق تحت زرها حتى لا تغطي العنوان
    const box = (menuButton.offsetWidth ? menuButton : item).getBoundingClientRect();
    const x = box.left + box.width / 2;
    header.style.setProperty('--at', `${x}px`);
    tassel.classList.toggle('again');
};
const hangHome = () => hangUnder(nav.querySelector('[aria-current]') ?? header.querySelector('.brand'));
hangHome();
addEventListener('resize', hangHome);
document.fonts.ready.then(hangHome);
navLinks.forEach(link => ['mouseenter', 'focus'].forEach(type => link.addEventListener(type, () => {
    header.classList.add('moving');
    hangUnder(link);
})));
nav.addEventListener('mouseleave', hangHome);
const retract = () => header.classList.toggle('away', scrollY > 50);
retract();
addEventListener('scroll', retract, { passive: true });

// توحيد أشكال الحروف حتى يجد البحث "اريحا" و"أريحا"
const normalize = text => text.trim()
    .replace(/[ً-ْ]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

document.querySelectorAll('[data-filter]').forEach(input => {
    const selector = input.dataset.filter;
    const items = [...document.querySelectorAll(`${selector} > li`)];
    const kind = document.querySelector(`[data-filter-kind="${selector}"]`);
    const empty = document.querySelector(`[data-empty="${selector}"]`);
    // البحث محفوظ في الرابط، فيبقى عند الرجوع أو مشاركة الصفحة
    const params = new URLSearchParams(location.search);
    input.value = params.get('q') ?? '';
    if (kind) kind.value = params.get('kind') ?? '';
    const remember = () => {
        const next = new URLSearchParams();
        if (input.value.trim()) next.set('q', input.value.trim());
        if (kind && kind.value) next.set('kind', kind.value);
        const query = next.toString();
        history.replaceState(null, '', location.pathname + (query ? `?${query}` : ''));
    };
    const apply = () => {
        const query = normalize(input.value);
        items.forEach(item => {
            item.hidden = !normalize(item.dataset.text).includes(query)
                || Boolean(kind && kind.value && kind.value !== item.dataset.kind);
        });
        empty.hidden = items.some(item => !item.hidden);
    };
    input.addEventListener('input', () => { apply(); remember(); });
    if (kind) kind.addEventListener('change', () => { apply(); remember(); });
    apply();
});

// تكبير الصور
const photos = document.querySelectorAll('[data-lightbox]');
if (photos.length) {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.innerHTML = '<img alt=""><div><span></span><button class="button small" type="button">إغلاق</button></div>';
    document.body.append(dialog);
    const picture = dialog.querySelector('img');
    dialog.addEventListener('click', event => {
        if (event.target === dialog || event.target.tagName === 'BUTTON') dialog.close();
    });
    photos.forEach(link => link.addEventListener('click', event => {
        event.preventDefault();
        picture.src = link.href;
        picture.alt = link.dataset.lightbox;
        dialog.querySelector('span').textContent = link.dataset.lightbox;
        dialog.showModal();
    }));
}

// معاينة الصورة قبل إرسالها
const fileInput = document.getElementById('fileInput');
if (fileInput) {
    const preview = document.querySelector('.preview');
    const note = document.getElementById('file-note');
    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        const tooBig = Boolean(file) && file.size > 5 * 1024 * 1024;
        fileInput.setCustomValidity(tooBig ? 'حجم الصورة أكبر من 5 ميغابايت' : '');
        note.textContent = tooBig ? 'حجم الصورة أكبر من 5 ميغابايت، اختر صورة أصغر.' : 'JPG أو PNG أو WebP، حتى 5 ميغابايت.';
        preview.hidden = !file || tooBig;
        if (!preview.hidden) preview.src = URL.createObjectURL(file);
    });
}

// التنبيه قبل ترك مشاركة غير مرسلة
const shareForm = document.getElementById('share-form');
if (shareForm) {
    let unsaved = false;
    shareForm.addEventListener('input', () => { unsaved = true; });
    shareForm.addEventListener('submit', () => { unsaved = false; });
    addEventListener('beforeunload', event => { if (unsaved) event.preventDefault(); });
}

// إظهار أن الإرسال بدأ
document.querySelectorAll('.form').forEach(form => form.addEventListener('submit', event => {
    if (event.submitter) event.submitter.setAttribute('aria-busy', 'true');
}));
addEventListener('pageshow', () => document.querySelectorAll('[aria-busy]').forEach(button => button.removeAttribute('aria-busy')));

// التواريخ بأسماء الشهور المحلية
const dates = new Intl.DateTimeFormat('ar-PS-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' });
document.querySelectorAll('time').forEach(time => { time.textContent = dates.format(new Date(time.dateTime)); });
