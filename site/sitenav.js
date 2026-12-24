/* Site-wide nav: the ONE list of where the site goes. Edit LINKS here and every page follows.
   Two ways a page shows it (plain script, load it with <script src="/sitenav.js"></script> right after the element):
   - <nav class="ssmn" data-sitenav="doors">  : the home's big doors (the name line stays in the page's HTML).
   - <header class="sitenav" data-here="WERK"></header> + /sitenav.css : the slim bar on every other page.
     data-here = the word of the page you're on (shown as current, not a link). */
(function () {
  var LINKS = [
    { word: 'WERK', href: 'werk/', where: 'stuff i made' },
    { word: 'LAB', href: 'https://lab.smacadams.com', where: "stuff i'm making" },
    { word: 'Writing Robot', href: 'https://robotsketchbook.smacadams.com', where: 'robotsketchbook' },
    { word: 'Web Experiments', href: 'https://webexperiments.smacadams.com', where: 'webexperiments' },
    { word: 'ABOUT', href: 'about/', where: 'bio + contact' }
  ];

  // links on this site are written from the site's root, wherever it is served from (workers.dev, or /site/ in Live Preview)
  var ROOT = new URL('.', document.currentScript.src).href;
  function to(href) { return new URL(href, ROOT).href; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  document.querySelectorAll('[data-sitenav="doors"]:not([data-built])').forEach(function (nav) {
    nav.setAttribute('data-built', '');
    LINKS.forEach(function (l) {
      var a = el('a', 'ssmn-door');
      a.href = to(l.href);
      a.appendChild(el('span', 'ssmn-word', l.word));
      a.appendChild(el('span', 'ssmn-where', l.where + ' \u2192'));
      nav.appendChild(a);
    });
  });

  document.querySelectorAll('header.sitenav:not([data-built])').forEach(function (bar) {
    bar.setAttribute('data-built', '');
    var here = (bar.getAttribute('data-here') || '').toLowerCase();
    var name = el('a', 'sitenav-name', 'STEVEMACADAMS');
    name.href = ROOT;
    bar.appendChild(name);
    var nav = el('nav', 'sitenav-links');
    nav.setAttribute('aria-label', 'Site');
    LINKS.forEach(function (l) {
      if (l.word.toLowerCase() === here) {
        var cur = el('span', 'sitenav-link is-here', l.word);
        cur.setAttribute('aria-current', 'page');
        nav.appendChild(cur);
      } else {
        var a = el('a', 'sitenav-link', l.word);
        a.href = to(l.href);
        nav.appendChild(a);
      }
    });
    bar.appendChild(nav);
  });
})();
