const DISMISSED_KEY = 'marks.installHint.dismissed';

const isStandalone = () =>
  navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function readDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Shows a one-time "add to home screen" tip.
 * iOS: manual instructions. Android/Chrome: native install prompt button.
 */
export function setupInstallHint(doc = document) {
  const hint = doc.getElementById('installHint');
  const text = doc.getElementById('installText');
  const action = doc.getElementById('installAction');
  if (!hint || isStandalone() || readDismissed()) return;

  const dismiss = () => {
    hint.hidden = true;
    try {
      localStorage.setItem(DISMISSED_KEY, '1');
    } catch {
      /* ignore */
    }
  };
  doc.getElementById('installClose').addEventListener('click', dismiss);

  if (isIOS()) {
    text.textContent = 'Fancy an app? Tap ••• › Share › “Add to Home Screen”.';
    hint.hidden = false;
    return;
  }

  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    text.textContent = 'Pop Marks on your home screen?';
    action.hidden = false;
    hint.hidden = false;
    action.onclick = async () => {
      event.prompt();
      await event.userChoice;
      dismiss();
    };
  });
}
