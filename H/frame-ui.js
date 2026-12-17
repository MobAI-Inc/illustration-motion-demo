(() => {
  // Call the same-origin viewer in the key event's user activation.
  let handleFullscreenKey;
  try {
    if (window.parent !== window) {
      handleFullscreenKey = window.parent.handleFullscreenKey;
    }
  } catch {
    return;
  }
  if (typeof handleFullscreenKey !== 'function') return;

  document.addEventListener('keydown', handleFullscreenKey, { capture: true });
  const canvas = document.getElementById('GameCanvas');
  canvas.addEventListener('pointerdown', () => canvas.focus({ preventScroll: true }));
})();
