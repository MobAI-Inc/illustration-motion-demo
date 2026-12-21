// NIC-152: dynamic background + approved k2d portrait + 18914/gameui/story.css 786px UI overlay
(() => {
  const $ = (id) => document.getElementById(id);
  const overlay = $('demo-overlay');
  const screen = $('demo-screen');
  const btn = $('btn-gameui');
  const canvas = $('k2d-canvas');
  if (!overlay || !screen || !btn || !canvas) return;
  let enabled = true;
  let started = false;
  let portrait = null;

  const isBg = () => $('type-badge').classList.contains('bg');
  const auxShown = () => !$('original').classList.contains('hidden') || !$('aux-img').classList.contains('hidden');

  function fitScreen() {
    const ow = overlay.clientWidth, oh = overlay.clientHeight;
    if (ow > 0 && oh > 0) {
      const s = ow / 786;
      screen.style.height = Math.round(oh / s) + 'px';
      screen.style.transform = `scale(${s})`;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function sync() {
    const bg = isBg();
    btn.classList.toggle('hidden', !bg);
    btn.classList.toggle('active-toggle', bg && enabled);
    btn.setAttribute('aria-pressed', String(bg && enabled));
    const show = bg && enabled && !auxShown();
    overlay.classList.toggle('hidden', !show);
    document.body.classList.toggle('demo-overlay-on', show);
    if (show) {
      requestAnimationFrame(fitScreen);
      if (!started) start();
    }
  }

  async function start() {
    started = true;
    try {
      fitScreen();
      const j = async (p) => { const r = await fetch(p); if (!r.ok) throw new Error(r.status + ' ' + p); return r.json(); };
      const base = './demo-ui/';
      const who = 'lawrence_deville', outfit = 'palace_dinner_velvet';
      const [face, rig, stand] = await Promise.all([
        j(base + who + '.json'),
        j(base + who + '-' + outfit + '.json'),
        j(base + who + '-' + outfit + '-stand.json'),
      ]);
      let failure = null;
      portrait = await K.loadPortrait(canvas, { ...face, ...rig, pose: 'stand', bodies: { stand }, expression: 'neutral_calm' }, (e) => { failure = e; });
      window.__DEMO_K2D__ = { ok: !!portrait, error: failure ? String(failure.message || failure) : null, who, outfit };
      if (!portrait) console.warn('[demo-ui] k2d portrait not rendered', failure);
    } catch (e) {
      window.__DEMO_K2D__ = { ok: false, error: String(e && e.message || e) };
      console.warn('[demo-ui] k2d load failed', e);
    }
  }

  new ResizeObserver(() => fitScreen()).observe(overlay);
  window.addEventListener('resize', fitScreen);
  btn.addEventListener('click', () => { enabled = !enabled; sync(); });

  const mo = new MutationObserver(sync);
  mo.observe($('type-badge'), { attributes: true, attributeFilter: ['class'] });
  mo.observe($('original'), { attributes: true, attributeFilter: ['class'] });
  mo.observe($('aux-img'), { attributes: true, attributeFilter: ['class'] });
  sync();
})();
