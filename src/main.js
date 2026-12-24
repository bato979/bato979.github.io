import '@fontsource-variable/alexandria/wght.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import './style.css';
import { startSorting } from './sorting.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');

// يبقى الزائر في نفس القسم عند تبديل اللغة، حتى لو وصل له بالتمرير
const lang = document.querySelector('.lang');
lang.addEventListener('click', () => {
  const seen = [...document.querySelectorAll('.band, .skill')].filter((el) => el.getBoundingClientRect().top < innerHeight / 2);
  lang.hash = seen.at(-1)?.id ?? '';
});

for (const button of document.querySelectorAll('.copy')) {
  const label = button.firstElementChild;
  const idle = label.textContent;
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      label.textContent = button.dataset.copied;
    } catch {
      getSelection().selectAllChildren(button.parentElement.querySelector('q'));
      label.textContent = button.dataset.failed;
    }
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = idle; }, 2000);
  });
}

startSorting(hero, calm);

// الضوء المتحرك إضافة: لو فشل، تبقى الخلفية الثابتة من CSS
const weak = navigator.connection?.saveData || (navigator.hardwareConcurrency ?? 4) <= 2;
if (!weak) {
  import('./rays.js')
    .then(({ mountRays }) => mountRays(hero.querySelector('.rays'), calm))
    .catch(() => {});
}
