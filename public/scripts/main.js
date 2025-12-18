document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector("header");
  if (!header) return;
  const onScroll = () => {
    if (window.scrollY > 10) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

(function () {
  try {
    function findMenuForButton(btn) {
      if (!btn) return null;
      var menuId = btn.getAttribute('aria-controls') || 'site-menu';
      var nav = btn.closest ? btn.closest('nav') : null;
      if (nav) {
        try {
          return nav.querySelector('#' + CSS.escape(menuId));
        } catch (_) {
          return nav.querySelector('#' + menuId);
        }
      }
      return document.getElementById(menuId);
    }

    function setOpen(btn, menu, open) {
      if (!btn || !menu) return;
      menu.classList.toggle('open', !!open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function wireBurger(btn) {
      if (!btn) return;

      // Prevent any accidental form-submit behavior.
      if (!btn.getAttribute('type')) btn.setAttribute('type', 'button');

      var nav = btn.closest ? btn.closest('nav') : document.querySelector('nav.paws-nav');
      var menu = findMenuForButton(btn);
      if (!nav || !menu) return;

      function closeOnOutside(e) {
        if (!nav.contains(e.target)) {
          setOpen(btn, menu, false);
          document.removeEventListener('pointerdown', closeOnOutside, true);
        }
      }

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();

        var open = !menu.classList.contains('open');
        setOpen(btn, menu, open);

        // Use pointerdown capture so mobile taps outside reliably close.
        document.removeEventListener('pointerdown', closeOnOutside, true);
        if (open) document.addEventListener('pointerdown', closeOnOutside, true);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setOpen(btn, menu, false);
      });
    }

    var buttons = document.querySelectorAll('button.paws-nav-toggle');
    if (!buttons || !buttons.length) return;
    buttons.forEach(wireBurger);
  } catch (e) { }
})();
