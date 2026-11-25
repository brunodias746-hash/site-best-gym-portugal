/* BEST GYM — Campaign Popup V2
   Standalone popup appended directly to document.body.
   It is intentionally outside the reactive DC component tree.
*/
(function () {
  'use strict';

  var campaign = window.BGSiteConfig.campaign;
  if (!campaign.active) return; // A forced ?popup=1 must also respect the pause.
  var KEY = 'bestgym_campaign_' + campaign.id + '_session';

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  }

  ready(function () {
    /* Safety recovery from the previous popup implementation. */
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';

    if (document.getElementById('bestgym-campaign-popup-v2')) return;

    var params = new URLSearchParams(window.location.search);
    var forceOpen = params.get('popup') === '1';

    var alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(KEY) === '1';
    } catch (e) {}

    if (alreadySeen && !forceOpen) return;

    var overlay = document.createElement('div');
    overlay.id = 'bestgym-campaign-popup-v2';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'bestgym-campaign-title');
    var returnFocus = document.activeElement;
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:3500;display:flex;align-items:center;justify-content:center;' +
      'min-height:100dvh;box-sizing:border-box;padding:clamp(14px,3vw,28px);' +
      'background:rgba(5,6,8,.74);backdrop-filter:blur(10px);' +
      'opacity:0;visibility:hidden;transition:opacity .28s ease,visibility .28s ease;';

    var card = document.createElement('div');
    card.setAttribute('tabindex', '-1');
    card.style.cssText =
      'position:relative;width:min(' + (campaign.artwork ? '1040px' : '620px') + ',100%);max-height:calc(100dvh - clamp(28px,6vw,56px));overflow:auto;' +
      'background:var(--paper,#fff);color:var(--ink,#111);border-radius:24px;' +
      'font-family:var(--font-text,sans-serif);' +
      'border:1px solid rgba(225,21,7,.22);box-shadow:0 40px 120px rgba(0,0,0,.42);' +
      'transform:translateY(24px) scale(.965);opacity:0;' +
      'transition:transform .42s cubic-bezier(.16,1,.3,1),opacity .34s ease;';

    var english = !!(window.BGPageLocale && window.BGPageLocale.english);
    card.innerHTML =
      '<button type="button" data-campaign-close aria-label="' + (english ? 'Close campaign' : 'Fechar campanha') + '" ' +
      'style="position:absolute;z-index:4;top:16px;right:16px;width:44px;height:44px;border-radius:50%;' +
      'border:1px solid var(--line,#ddd);background:var(--surface-1,#fff);color:var(--ink,#111);' +
      'font-size:24px;line-height:1;cursor:pointer;">×</button>' +

      '<div data-popup-grid style="display:grid;grid-template-columns:' + (campaign.artwork ? '.94fr 1.06fr' : '1fr') + ';align-items:stretch;">' +

        '<div data-popup-artwork data-campaign-media hidden style="background:linear-gradient(155deg,#0d0e10,#21181a);display:flex;align-items:center;' +
        'justify-content:center;padding:clamp(18px,3vw,30px);">' +
          '<picture style="display:flex;justify-content:center;min-width:0;"><source media="(max-width: 640px)" data-campaign-mobile-artwork><img data-campaign-artwork alt="Campanha BEST GYM — Novembro é o mês de começar." ' +
          'style="display:block;width:auto;max-width:100%;max-height:calc(100dvh - 118px);height:auto;object-fit:contain;border-radius:14px;' +
          'box-shadow:0 24px 65px rgba(0,0,0,.38);background:#fff;"></picture>' +
        '</div>' +

        '<div data-popup-copy style="padding:clamp(30px,4vw,46px);display:flex;flex-direction:column;' +
        'justify-content:center;gap:18px;">' +
          '<span data-campaign-field="label" style="font-size:11px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;' +
          'color:var(--best-red,#E11507);">Campanha de novembro</span>' +
          '<h2 id="bestgym-campaign-title" style="margin:0;padding-right:36px;font-family:var(--font-display,sans-serif);font-weight:400;' +
          'font-size:clamp(44px,5.3vw,72px);line-height:.9;text-transform:uppercase;color:var(--ink,#111);">' +
          '<span data-campaign-field="line1">Novembro é o mês</span><br><span data-campaign-field="line2" style="color:var(--best-red,#E11507);">de começar.</span></h2>' +
          '<p data-campaign-field="summary" style="margin:0;font-size:16.5px;line-height:1.7;color:var(--text-muted,#666);">' +
          'Começa agora. Treina 24H.</p>' +

          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">' +
            '<div style="padding:12px 8px;border:1px solid var(--line,#ddd);border-radius:12px;">' +
              '<strong data-campaign-field="price" style="display:block;font-family:var(--font-display,sans-serif);font-size:clamp(25px,4vw,34px);' +
              'font-weight:400;line-height:.9;color:var(--best-red,#E11507);">14,90€</strong>' +
              '<span style="display:block;margin-top:8px;font-size:10px;font-weight:800;letter-spacing:.1em;' +
              'text-transform:uppercase;color:var(--text-muted,#666);" data-campaign-field="priceLabel">Por mês</span>' +
            '</div>' +
            '<div style="padding:12px 8px;border:1px solid var(--line,#ddd);border-radius:12px;">' +
              '<strong data-campaign-field="duration" style="display:block;font-family:var(--font-display,sans-serif);font-size:clamp(25px,4vw,34px);' +
              'font-weight:400;line-height:.9;">4 meses</strong>' +
              '<span style="display:block;margin-top:8px;font-size:10px;font-weight:800;letter-spacing:.1em;' +
              'text-transform:uppercase;color:var(--text-muted,#666);" data-campaign-field="durationLabel">Duração</span>' +
            '</div>' +
            '<div style="padding:12px 8px;border:1px solid var(--line,#ddd);border-radius:12px;">' +
              '<strong data-campaign-field="registration" style="display:block;font-family:var(--font-display,sans-serif);font-size:25px;' +
              'font-weight:400;line-height:.95;">Grátis</strong>' +
              '<span style="display:block;margin-top:8px;font-size:10px;font-weight:800;letter-spacing:.1em;' +
              'text-transform:uppercase;color:var(--text-muted,#666);" data-campaign-field="registrationLabel">Inscrição</span>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;flex-wrap:wrap;gap:12px;padding-top:4px;">' +
            '<a data-campaign-cta="primary" data-campaign-field="primaryLabel" href="/inscricao" style="display:inline-flex;align-items:center;justify-content:center;' +
            'min-height:52px;padding:0 24px;border-radius:9px;background:var(--best-red,#E11507);color:#fff;' +
            'font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;text-decoration:none;">' +
            'Garante já o teu lugar</a>' +
            '<a data-campaign-cta="secondary" data-campaign-field="secondaryLabel" href="/campanha" style="display:inline-flex;align-items:center;justify-content:center;' +
            'min-height:52px;padding:0 24px;border-radius:9px;border:1.5px solid var(--line-strong,#222);' +
            'color:var(--ink,#111);font-size:13px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;' +
            'text-decoration:none;">Ver campanha</a>' +
          '</div>' +
          '<p data-campaign-field="terms" style="margin:0;font-size:12px;line-height:1.5;color:var(--text-muted,#666);">Consulta todas as condições na receção do BEST GYM.</p>' +
        '</div>' +
      '</div>';

    overlay.appendChild(card);
    document.body.appendChild(overlay);
    if (window.BGCampaign) window.BGCampaign.apply(overlay);

    var responsive = document.createElement('style');
    responsive.textContent =
      '@media(max-width:820px){' +
        '#bestgym-campaign-popup-v2 [data-popup-grid]{grid-template-columns:1fr!important;}' +
        '#bestgym-campaign-popup-v2 [data-popup-copy]{padding:18px!important;gap:12px!important;}' +
        '#bestgym-campaign-popup-v2 [data-popup-artwork]{padding:10px!important;}' +
        '#bestgym-campaign-popup-v2 [data-popup-artwork] img{max-height:min(30dvh,240px)!important;}' +
      '}' +
      '@media(max-width:520px){' +
        '#bestgym-campaign-popup-v2{' +
          'height:100dvh!important;min-height:100dvh!important;align-items:center!important;justify-content:center!important;' +
          'padding:max(16px,env(safe-area-inset-top)) 10px max(34px,calc(env(safe-area-inset-bottom) + 18px))!important;' +
        '}' +
        '#bestgym-campaign-popup-v2>div{' +
          'width:100%!important;max-height:100%!important;overscroll-behavior:contain;' +
        '}' +
        '#bestgym-campaign-popup-v2 [data-popup-copy] h2{font-size:clamp(34px,10vw,42px)!important;}' +
        '#bestgym-campaign-popup-v2 [data-popup-copy]>div:nth-of-type(1){grid-template-columns:repeat(3,1fr)!important;}' +
      '}';
    document.head.appendChild(responsive);

    function show() {
      if (!overlay.isConnected) return;
      overlay.style.visibility = 'visible';
      overlay.style.opacity = '1';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0) scale(1)';
      window.setTimeout(function () {
        var focusTarget = card.querySelector('[data-campaign-close]');
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }, 80);
      /* IMPORTANT: no body/html overflow lock. */
    }

    function close() {
      overlay.style.opacity = '0';
      overlay.style.visibility = 'hidden';
      card.style.opacity = '0';
      card.style.transform = 'translateY(14px) scale(.98)';
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      document.removeEventListener('keydown', onKey);
      if (returnFocus && returnFocus.focus) returnFocus.focus({ preventScroll: true });
      window.setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (responsive.parentNode) responsive.parentNode.removeChild(responsive);
      }, 340);
    }

    var closeButton = card.querySelector('[data-campaign-close]');
    if (closeButton) closeButton.addEventListener('click', close);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });

    function onKey(event) {
      if (event.key === 'Escape') {
        close();
      }
      if (event.key === 'Tab') {
        var focusable = card.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);

    /* Let the DC hero/preloader settle before displaying the independent popup. */
    window.setTimeout(show, 1800);
  });
})();
