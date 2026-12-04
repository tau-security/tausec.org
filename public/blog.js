// Blog: one row of the dump under the header, where a word changes now and then.
// Without this file the rule is a plain hairline; with reduced motion the row is drawn once and left alone.
const rule = document.querySelector('.hexrule'), word = () => (Math.random() * 65536 | 0).toString(16).padStart(4, '0');
for (let i = 0; i < 24; i++) rule.append(Object.assign(document.createElement('span'), { textContent: word() })); // more than fit: the rest wrap out of sight
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  if (document.hidden) return;
  const s = rule.children[Math.random() * 24 | 0];
  s.textContent = word();
  s.animate([{ color: '#e8e9e6' }, {}], 1800); // lit, then back to the dim of the row
}, 900);
