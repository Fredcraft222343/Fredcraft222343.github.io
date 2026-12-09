(() => {
  const button = document.querySelector('[data-fullscreen]');
  if (!button) return;
  const label = button.querySelector('[data-fullscreen-label]');
  const status = document.querySelector('[data-fullscreen-status]');
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const leave = document.exitFullscreen || document.webkitExitFullscreen;
  const active = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  const message = (text) => {
    status.textContent = text;
    status.hidden = !text;
  };
  const sync = () => {
    const on = active();
    button.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Vollbild verlassen' : 'Vollbild';
    if (on) message('');
  };
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  button.addEventListener('click', async () => {
    if (!enter || !leave || (document.fullscreenEnabled === false && !document.webkitFullscreenEnabled)) {
      message('Dieser Browser unterstützt hier kein Webseiten-Vollbild. Öffne die Seite bei Bedarf im normalen Browser.');
      return;
    }
    message('');
    try {
      if (active()) await leave.call(document);
      else await enter.call(root);
      sync();
    } catch {
      message('Vollbild konnte nicht aktiviert werden. Probiere es im normalen Browser.');
    }
  });
  sync();
})();
