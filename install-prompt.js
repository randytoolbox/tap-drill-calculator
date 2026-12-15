// Copied from the RLB tool library install bar Dec 9 2026 so the tap and drill chart offers the same Install bar on phones. Bar sits 74px up to clear the bottom tab bar.
// "Install RLB Machinist Reference" bar for phones. Android/Chrome: one-tap Install button (uses the browser's own install prompt).
// iPhone/iPad: Apple gives no install prompt, so we show the two taps. Never shown on desktop, never shown once the
// app is installed (standalone), and an X hides it for 7 days. Nothing here touches the login, the data or the search.
(function () {
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /Android|Mobile/i.test(ua);
  if (!isMobile) return;
  if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone) return;
  var KEY = 'tapdrillInstallDismissedAt';
  try { if (Date.now() - (+localStorage.getItem(KEY) || 0) < 7 * 86400000) return; } catch (e) {}

  var deferred = null, bar = null;
  function remove() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; }
  function dismiss() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} remove(); }
  function show(messageHtml, buttonText, onButton) {
    if (bar) return;
    bar = document.createElement('div');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Install app');
    bar.style.cssText = 'position:fixed;left:10px;right:10px;bottom:74px;z-index:99998;display:flex;align-items:center;gap:10px;' +
      'background:#132840;border:1.5px solid #f0c060;border-radius:14px;padding:10px 12px;color:#eef6ff;' +
      'font:14px/1.3 Segoe UI,system-ui,Arial,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.45);';
    var icon = document.createElement('img');
    icon.src = 'icons/icon-192.png'; icon.alt = ''; icon.width = 40; icon.height = 40; icon.style.cssText = 'border-radius:9px;flex:none;';
    var msg = document.createElement('div'); msg.style.cssText = 'flex:1;min-width:0;'; msg.innerHTML = messageHtml;
    bar.appendChild(icon); bar.appendChild(msg);
    if (buttonText) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = buttonText;
      b.style.cssText = 'flex:none;border:0;border-radius:9px;padding:10px 16px;font:800 14px Segoe UI,Arial,sans-serif;color:#0d1f35;background:#f0c060;cursor:pointer;';
      b.addEventListener('click', onButton); bar.appendChild(b);
    }
    var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    x.style.cssText = 'flex:none;border:0;background:transparent;color:#9db8d4;font:26px/1 Arial,sans-serif;padding:0 4px;cursor:pointer;';
    x.addEventListener('click', dismiss); bar.appendChild(x);
    document.body.appendChild(bar);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    remove();   // replace the "how to" fallback bar below with the real one-tap button
    show('<b>Install RLB Machinist Reference</b><br><span style="color:#9db8d4">One tap, no app store.</span>', 'Install', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; remove(); }, function () { deferred = null; remove(); });
    });
  });
  window.addEventListener('appinstalled', remove);

  // Android fallback: a QR scan often opens the page in the camera's own mini viewer, which never offers "Install".
  // If the browser has not offered it after a few seconds, show the plain steps (and the real button replaces this if it arrives).
  if (!isIOS) {
    setTimeout(function () {
      if (deferred || bar) return;
      show('<b>Install RLB Machinist Reference</b><br><span style="color:#9db8d4">Tap the <b>&#8942;</b> menu, then <b>Install app</b> (or <b>Add to Home screen</b>). No menu option? Open this page in <b>Chrome</b>.</span>', null, null);
    }, 4000);
  }

  if (isIOS) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        show('<b>Install RLB Machinist Reference</b><br><span style="color:#9db8d4">Tap the <b>Share</b> button (square with an arrow), then <b>Add to Home Screen</b>.</span>', null, null);
      }, 1500);
    });
  }
})();
