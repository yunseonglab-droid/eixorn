(() => {
  // Use the TRACE start screen's light field at a fixed phase.
  const field = document.querySelector('[data-light-field]');
  if (field) {
    const ctx = field.getContext('2d');
    if (!ctx) return;
    const {width, height} = field;
    const {sin, cos, PI} = Math;
    const light = ctx.createLinearGradient(0, 0, width, 0);
    // Use numeric channels so WebKit's CSS color serialization cannot invalidate the gradient.
    const ink = getComputedStyle(field).getPropertyValue('--eixorn-text').match(/#([0-9a-f]{6})/i)?.[1] ?? 'f4f4f4';
    const rgb = ink.match(/../g).map(channel => parseInt(channel, 16)).join(',');
    for (const [x, alpha] of [[0, .016], [.2, .5], [.69, .93], [1, .27]]) {
      light.addColorStop(x, 'rgba(' + rgb + ',' + alpha + ')');
    }
    ctx.strokeStyle = light;
    ctx.lineWidth = 1.15;
    const a = PI * .54;
    for (let i = 0; i <= 68; i++) {
      const z = 2 * i / 68 - 1;
      ctx.globalAlpha = .27 + .64 * (i / 68) ** 2;
      ctx.beginPath();
      for (let j = 0; j <= 640; j++) {
        const x = j / 640;
        const p = x * 6.5 - a + .35 * sin(2*a + 3*x);
        const fold = .145*sin(p + z*1.38) + .037*cos(2*p + 2.3*z + a) + .072*z*cos(4*x+a);
        const y = .5 + sin(x*1.85)**1.4 * fold + .009*x*sin(a*2 + 9*x);
        ctx.lineTo(x * width, y * height);
      }
      ctx.stroke();
    }
  }

  const preview = document.querySelector('.trace-preview');
  if (preview) {
    const steps = preview.querySelectorAll('button');
    for (const button of steps) {
      button.addEventListener('click', () => {
        for (const step of steps) {
          step.setAttribute('aria-pressed', String(step === button));
          document.getElementById(step.getAttribute('aria-controls')).hidden = step !== button;
        }
      });
    }
    preview.querySelector('figcaption').hidden = false;
  }

  const copy = document.querySelector('[data-copy]');
  if (copy && navigator.clipboard) {
    const label = copy.textContent;
    let reset;
    copy.hidden = false;
    copy.setAttribute('aria-live', 'polite');
    copy.addEventListener('click', async () => {
      const code = document.getElementById('checksum');
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = copy.dataset.ok;
      } catch {
        window.getSelection().selectAllChildren(code);
        copy.textContent = copy.dataset.fail;
      }
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = label; }, 2400);
    });
  }
})();

(() => {
  const menu = document.querySelector('.trace-menu');
  if (!menu) return;
  menu.hidden = false;
  const close = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      close();
      menu.focus();
    }
  });
  for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => {
      if (!event.target.closest('.trace-menu, #site-navigation')) close();
    });
  }
  matchMedia('(max-width: 700px)').addEventListener('change', close);

  const link = document.querySelector('.trace-copy-link');
  if (!navigator.clipboard) return;
  link.hidden = false;
  const label = link.querySelector('span');
  const initial = label.textContent;
  const url = document.querySelector('link[rel="canonical"]').href;
  let reset;
  link.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = link.dataset.ok;
    } catch {
      const address = document.createElement('a');
      address.href = url;
      address.textContent = link.dataset.fail;
      address.className = link.className;
      link.replaceWith(address);
      return;
    }
    clearTimeout(reset);
    reset = setTimeout(() => { label.textContent = initial; }, 2600);
  });
})();
