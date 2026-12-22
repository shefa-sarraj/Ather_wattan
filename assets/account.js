// بعد ما الدخول ينجح: المفتاح بيفوت بالقفل وبيلفّ، الباب بينفتح والضو بيطلع منه،
// وبنفوت من الباب لحد ما الضو يغطي الشاشة، وبعدها بننقل عالصفحة.
const acc = document.querySelector('.acc.enter');
if (acc) {
    const next = acc.dataset.next;
    const go = () => location.replace(next);
    setTimeout(go, 9000); // احتياط لو الأنيميشن تعطّل

    const gate = acc.querySelector('.gate'), door = gate.querySelector('.door'), key = gate.querySelector('.key');
    const veil = document.querySelector('.veil');
    const ease = 'cubic-bezier(.3,.7,.2,1)';
    const done = (a) => a.finished;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTimeout(() => done(veil.animate({ opacity: [0, 1] }, { duration: 400, fill: 'forwards' })).then(go), 1200);
    } else {
        scrollTo({ top: 0, behavior: 'instant' });
        setTimeout(async () => {
            // المفتاح: من مكانه المعلّق لحلقة الباب بالنص، وبعدين بيلفّ
            const k = key.getBoundingClientRect(), d = door.getBoundingClientRect();
            const dx = d.left + d.width / 2 - (k.left + k.width / 2), dy = d.top + d.height * .47 - (k.top + k.height * .2);
            await done(key.animate([{ transform: 'rotate(14deg)' }, { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(.8)` }], { duration: 900, easing: ease, fill: 'forwards' }));
            await done(key.animate([{ transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(.8)` }, { transform: `translate(${dx}px,${dy}px) rotate(90deg) scale(.8)`, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(90deg) scale(.8)`, opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'forwards' }));

            // الباب بينفتح، والضو بيطلع من جوّا
            const open = { duration: 1500, easing: ease, fill: 'forwards' };
            gate.querySelector('.leaf.r').animate({ transform: ['none', 'rotateY(-84deg)'], filter: ['none', 'brightness(.6)'] }, open);
            gate.querySelector('.leaf.l').animate({ transform: ['none', 'rotateY(84deg)'], filter: ['none', 'brightness(.6)'] }, open);
            door.querySelector('img').animate({ filter: ['brightness(.45)', 'brightness(1.08)'] }, open);
            door.querySelector('.light').animate({ opacity: [0, .9] }, open);
            gate.animate({ filter: ['drop-shadow(0 10px 12px rgb(50 28 14/.3))', 'drop-shadow(0 0 40px rgb(255 226 170/.9))'] }, open);
            await new Promise((r) => setTimeout(r, 900));

            // بنفوت من الباب: بنكبّر الفتحة لحد ما تغطي الشاشة
            const g = gate.getBoundingClientRect(), o = door.getBoundingClientRect();
            const cx = o.left + o.width / 2, cy = o.top + o.height / 2;
            const s = Math.max(innerWidth / o.width, innerHeight / o.height) * 1.6;
            gate.style.transformOrigin = `${cx - g.left}px ${cy - g.top}px`;
            document.documentElement.style.overflow = 'hidden';
            gate.animate({ transform: ['none', `translate(${innerWidth / 2 - cx}px,${innerHeight / 2 - cy}px) scale(${s})`] }, { duration: 1300, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'forwards' });
            await done(veil.animate({ opacity: [0, 0, 1] }, { duration: 1300, easing: 'ease-in', fill: 'forwards' }));
            go();
        }, 500);
    }
}
