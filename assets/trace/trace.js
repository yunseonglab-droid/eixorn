(() => {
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
