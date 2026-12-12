/* EIXORN 1.0.1. No listeners on the document, header or intro. */
(() => {
  const english = document.documentElement.lang === 'en';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const text = (ko, en) => english ? en : ko;

  for (const study of document.querySelectorAll('.ex-home [data-study]')) {
    const stage = study.querySelector('.study-images');
    const photos = Array.from(stage.querySelectorAll('img'));
    const group = study.querySelector('.study-steps');
    const buttons = Array.from(group.querySelectorAll('button'));
    const dialog = study.querySelector('dialog');
    const compare = study.querySelector('[aria-haspopup="dialog"]');
    let current = 0;
    function select(index, focus = false) {
      const changed = index !== current;
      current = index;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-checked', String(i === index));
        button.tabIndex = i === index ? 0 : -1;
        photos[i].hidden = i !== index;
      });
      if (focus) buttons[index].focus({preventScroll:true});
      if (changed && !reduced.matches) {
        photos[index].animate([{opacity:.65},{opacity:1}], {duration:200, easing:'cubic-bezier(.2,0,0,1)'});
      }
    }
    const step = offset => (current + offset + buttons.length) % buttons.length;
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const next = {ArrowLeft:step(-1), ArrowUp:step(-1), ArrowRight:step(1),
          ArrowDown:step(1), Home:0, End:buttons.length - 1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
      });
    });
    const advance = stage.querySelector('button');
    let origin, dragged = false;
    advance.hidden = false;
    advance.addEventListener('click', event => {
      if (!dragged || event.detail === 0) select(step(1));
    });
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragged = false;
      origin = [event.clientX, event.clientY];
      if (event.isTrusted && advance.setPointerCapture)
        advance.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointercancel', () => { origin = null; });
    stage.addEventListener('pointerup', event => {
      if (!origin || !event.isPrimary) return;
      const dx = event.clientX - origin[0], dy = event.clientY - origin[1];
      origin = null;
      dragged = Math.hypot(dx, dy) > 10;
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) select(step(-Math.sign(dx)));
    });
    if (dialog.showModal) {
      compare.addEventListener('click', () => dialog.showModal());
      dialog.addEventListener('close', () => compare.focus({preventScroll:true}));
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      });
      compare.hidden = false;
    }
    select(0);
    group.hidden = false;
  }

  for (const gallery of document.querySelectorAll('.ex27 .ex-collection')) {
    const group = gallery.querySelector('[role="radiogroup"]');
    const choices = Array.from(group.querySelectorAll('[role="radio"]'));
    const frame = gallery.querySelector('figure');
    const image = frame.querySelector('img');
    const message = gallery.querySelector('.ex-feedback');
    let selected = 0, request = 0;
    function select(index, focus = false) {
      const current = ++request;
      const option = choices[index];
      choices.forEach((button, i) => {
        button.tabIndex = index === i ? 0 : -1;
        button.setAttribute('aria-checked', String(index === i));
      });
      if (focus) option.focus({preventScroll:true});
      message.setAttribute('role', 'status');
      message.textContent = '';
      frame.setAttribute('aria-busy', 'true');
      const pending = setTimeout(() => {
        if (current === request) message.textContent = text('이미지를 불러오는 중입니다.', 'Loading image…');
      }, 180);
      const next = new Image();
      next.onload = () => {
        clearTimeout(pending);
        if (current !== request) return;
        selected = index;
        frame.toggleAttribute('data-detail', index !== 0);
        image.alt = option.dataset.description;
        image.src = next.src;
        frame.removeAttribute('aria-busy');
        message.textContent = '';
        if (!reduced.matches) image.animate([{opacity:.65},{opacity:1}], {duration:200, easing:'cubic-bezier(.2,0,0,1)'});
      };
      next.onerror = () => {
        clearTimeout(pending);
        if (current !== request) return;
        frame.removeAttribute('aria-busy');
        choices.forEach((button,i) => {
          button.setAttribute('aria-checked', String(selected === i));
          button.tabIndex = selected === i ? 0 : -1;
        });
        message.setAttribute('role','alert');
        message.textContent = text('ⓘ 이미지를 불러오지 못했습니다. 다시 선택해 주세요.', 'ⓘ Image unavailable. Select it again to retry.');
      };
      next.src = option.dataset.file;
    }
    choices.forEach((button,i) => {
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        const n = choices.length;
        const dest = {ArrowRight:(i+1)%n,ArrowDown:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[event.key];
        if (dest === undefined) return;
        event.preventDefault();
        select(dest,true);
      });
    });
    let start;
    frame.addEventListener('pointerdown', event => {
      if (event.isPrimary) start = [event.clientX,event.clientY];
    });
    frame.addEventListener('pointercancel', () => { start = null; });
    frame.addEventListener('pointerup', event => {
      if (!start || !event.isPrimary) return;
      const dx = event.clientX-start[0], dy = event.clientY-start[1];
      start = null;
      if (Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5)
        select((selected + choices.length - Math.sign(dx)) % choices.length);
    });
    image.draggable = false;
    group.hidden = false;
  }

  const card = document.querySelector('.ex27.ex-contact');
  if (!card) return;
  const dialog = card.querySelector('dialog');
  const show = card.querySelector('#show');
  const copy = card.querySelector('#copy');
  const status = card.querySelector('.status');
  const error = card.querySelector('.ex-error');
  const link = document.querySelector('link[rel="canonical"]').href;
  const dismiss = () => {
    error.hidden = true;
    status.textContent = '';
    copy.focus();
  };
  let timer;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; },4000);
  }
  status.onmouseenter = () => clearTimeout(timer);
  status.onmouseleave = schedule;
  card.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !dialog.open && (!error.hidden || status.textContent)) dismiss();
  });
  if (dialog.showModal) {
    show.hidden = false;
    show.onclick = () => dialog.showModal();
    dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
    dialog.onclose = () => show.focus();
  }
  error.querySelector('button').onclick = dismiss;
  copy.hidden = false;
  copy.onclick = async () => {
    if (copy.getAttribute('aria-disabled') === 'true') return;
    clearTimeout(timer);
    error.hidden = true;
    status.textContent = '';
    copy.setAttribute('aria-disabled','true');
    copy.setAttribute('aria-busy','true');
    copy.textContent = '복사 중…';
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = '명함 링크를 복사했습니다.';
      schedule();
    } catch {
      error.hidden = false;
      error.querySelector('p').textContent = 'ⓘ 자동 복사가 제한됐습니다. 아래 주소를 직접 복사하세요.';
      const field = error.querySelector('input');
      field.value = link;
      field.select();
    } finally {
      copy.textContent = '명함 링크 복사';
      copy.removeAttribute('aria-disabled');
      copy.removeAttribute('aria-busy');
    }
  };
  const cover = card.querySelector('.exposure');
    const film = cover.querySelector('canvas');
    const ctx = film.getContext('2d', {alpha:false});
    // Retain the original glass facets, quantized to the approved dark surfaces.
    const style = getComputedStyle(card);
    const levels = ['canvas','background','surface','elevated','border'].map(name =>
      parseInt(style.getPropertyValue('--eixorn-'+name).trim().slice(1,3),16));
    // The two lit edges shift horizontally under narrow vertical glass facets.
    function expose() {
      const density = Math.min(devicePixelRatio || 1, 1.5, 1440 / cover.clientWidth);
      const width = film.width = Math.round(cover.clientWidth * density);
      const height = film.height = Math.round(cover.clientHeight * density);
      const pixels = ctx.createImageData(width,height);
      const data = pixels.data;
      const ribs = Math.max(36, Math.round(width / density / 13));
      for (let i = 0; i < width; i++) {
        const x = i / width;
        const phase = (x * ribs) % 1;
        const lens = Math.pow(phase, 3) - .24;
        const u = x + .06 * lens;
        const crest = .37 - .66 * u + .11 * Math.sin(6 * u + .7);
        const valley = 1.25 - .56 * u + .14 * Math.sin(5 * u - 1.4);
        const transmission = .97 - .6 * phase + .29 * phase ** 12;
        for (let j = 0; j < height; j++) {
          const y = j / height;
          const d = crest - y;
          const e = y - valley;
          const upper = Math.exp(d * (d > 0 ? -4.8 : 35));
          const lower = Math.exp(e * (e > 0 ? -5 : 40));
          const shade = (upper + lower) * transmission * (.52 + .48 * Math.min(1, Math.abs(y-.5)*6));
          const value = Math.min(4, shade * 5);
          const base = Math.floor(value);
          const tone = levels[base + (value - base > Math.random() ? 1 : 0)];
          const p = 4 * (j * width + i);
          data[p] = data[p+1] = data[p+2] = tone;
          data[p+3] = 255;
        }
      }
      ctx.putImageData(pixels,0,0);
    }
    if (ctx && window.ResizeObserver) new ResizeObserver(expose).observe(cover);
  const replay = () => {
    if (reduced.matches) return;
    film.getAnimations().forEach(a => a.cancel());
    film.animate([{transform:'scale(1.15) translateX(-4%)'},{transform:'none'}],
      {duration:200,easing:'cubic-bezier(.2,0,0,1)'});
    for (const layer of cover.querySelectorAll('svg')) {
      layer.getAnimations().forEach(a => a.cancel());
      layer.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
        {duration:200,easing:'cubic-bezier(.2,0,0,1)'});
    }
  };
  cover.onclick = replay;
  replay();
})();
