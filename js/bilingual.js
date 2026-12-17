(function() {
  'use strict';

  var STORAGE_KEY = 'blog_lang';
  var SCROLL_FALLBACK_KEY = 'blog_bilingual_scroll';

  var MENU_EN_MAP = {
    '首页': 'Home',
    '归档': 'Archives',
    '分类': 'Categories',
    '标签': 'Tags',
    '关于': 'About',
    '友链': 'Links',
    '文档': 'Docs',
    '模板&dotfiles': 'Templates & Dotfiles',
    '常用命令及函数': 'Common Commands',
    '算法总结': 'Algorithms',
    'Linux杂记': 'Linux Notes',
    '搜索': 'Search',
    '暗色模式': 'Dark',
    '亮色模式': 'Light',
    '关键词': 'Keyword',
    '目录': 'Table of Contents',
    '访问统计详情': 'Analytics',
    '更多': 'More...'
  };

  var CATEGORY_EN_MAP = {
    '原创': 'Original',
    '比赛': 'Competitions',
    '机器学习': 'Machine Learning',
    '机器学习实战': 'Hands-On ML',
    '神经网络框架': 'DL Frameworks',
    '强化学习': 'Reinforcement Learning',
    '数学分析': 'Mathematical Analysis',
    '泛函分析': 'Functional Analysis',
    '近世代数': 'Abstract Algebra',
    '数值分析': 'Numerical Analysis',
    '常微分方程': 'ODE',
    '偏微分方程': 'PDE',
    '数学建模': 'Math Modeling',
    '杂记': 'Notes',
    '其他': 'Others'
  };

  var TAG_EN_MAP = {
    '3D打印': '3D Printing',
    'Dirichlet卷积': 'Dirichlet Convolution',
    'Mobius反演': 'Möbius Inversion',
    '二分答案': 'Binary Search',
    '交互题': 'Interactive',
    '位运算': 'Bitwise Ops',
    '分治': 'Divide & Conquer',
    '动态规划': 'DP',
    '原根': 'Primitive Root',
    '双指针': 'Two Pointers',
    '图论': 'Graph Theory',
    '多项式': 'Polynomials',
    '字符串': 'Strings',
    '并查集': 'DSU',
    '插值多项式': 'Interpolation Polynomial',
    '插值法': 'Interpolation',
    '数列': 'Sequences',
    '数论': 'Number Theory',
    '数论分块': 'Floor Division Chunking',
    '暴力': 'Brute Force',
    '暴力题': 'Brute Force',
    '曲线积分': 'Line Integral',
    '曲面积分': 'Surface Integral',
    '最小割': 'Min-Cut',
    '构造': 'Constructive',
    '构造题': 'Constructive',
    '树': 'Trees',
    '模型测试': 'Model Benchmark',
    '模拟': 'Simulation',
    '模拟退火': 'Simulated Annealing',
    '模拟题': 'Simulation',
    '测度': 'Measure Theory',
    '状压dp': 'Bitmask DP',
    '神经网络': 'Neural Networks',
    '积分': 'Integrals',
    '线性回归': 'Linear Regression',
    '线段树': 'Segment Tree',
    '组合数学': 'Combinatorics',
    '网络流': 'Network Flow',
    '群': 'Groups',
    '群论': 'Group Theory',
    '莫比乌斯反演': 'Möbius Inversion',
    '计算几何': 'Computational Geometry',
    '贪心': 'Greedy',
    '贪心题': 'Greedy',
    '远程桌面': 'Remote Desktop',
    '递归': 'Recursion',
    '错题': 'Mistakes Log',
    '随机算法': 'Randomized Algorithms'
  };

  var PAGE_SUBTITLE_EN_MAP = {
    '归档': 'Archives',
    '文章归档': 'Archives',
    '分类': 'Categories',
    '文章分类': 'Categories',
    '标签': 'Tags',
    '文章标签': 'Tags',
    '关于': 'About',
    '友链': 'Links',
    '友情链接': 'Links'
  };

  var LICENSE_EN_MAP = {
    '作者': 'Author',
    '发布于': 'Posted on',
    '更新于': 'Updated on',
    '许可协议': 'Licensed under'
  };

  var GLOBE_SVG =
    '<svg class="bilingual-globe-icon" viewBox="0 0 24 24" width="14" height="14" ' +
    'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"></circle>' +
    '<path d="M2 12h20"></path>' +
    '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
    '</svg>';

  var docCache = Object.create(null);
  var mapCachePromise = null;
  var isSwitching = false;
  var activePostLang = 'zh';
  var pageMeta = null;
  var originalDocTitle = '';
  var aboutZhHtml = null;

  function loadBilingualMap(meta) {
    if (!meta) return Promise.resolve(null);
    if (meta.map) return Promise.resolve(meta.map);
    if (!meta.mapUrl) return Promise.resolve(null);
    if (!mapCachePromise) {
      mapCachePromise = fetch(meta.mapUrl, { credentials: 'same-origin' })
        .then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function(data) {
          meta.map = data || null;
          return meta.map;
        })
        .catch(function() {
          mapCachePromise = null;
          return null;
        });
    }
    return mapCachePromise;
  }

  function sleep(ms) {
    return new Promise(function(resolve) {
      setTimeout(resolve, ms);
    });
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function normalizePath(rawHref) {
    if (!rawHref) return '/';
    try {
      var u = new URL(rawHref, window.location.origin);
      if (u.origin !== window.location.origin) return rawHref;
      var p = u.pathname.replace(/index\.html$/i, '');
      if (!p.startsWith('/')) p = '/' + p;
      if (p.length > 1 && !p.endsWith('/')) p += '/';
      return p;
    } catch (e) {
      return rawHref;
    }
  }

  function detectBrowserDefaultLang() {
    try {
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      if (/bot|crawl|spider|slurp|mediapartners/i.test(ua)) {
        return 'zh';
      }
      var primary =
        (typeof navigator !== 'undefined' && navigator.languages && navigator.languages.length && navigator.languages[0]) ||
        (typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) ||
        '';
      if (!primary) return 'zh';
      return /^zh(?:[-_]|$)/i.test(String(primary).trim()) ? 'zh' : 'en';
    } catch (e) {
      return 'zh';
    }
  }

  function getSavedLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (e) {
      // Ignore storage errors in private browsing.
    }
    return detectBrowserDefaultLang();
  }

  function setSavedLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang === 'en' ? 'en' : 'zh');
    } catch (e) {
      // Ignore storage errors in private browsing.
    }
  }

  function spinToggleIcons() {
    var btns = [
      document.getElementById('lang-toggle-link'),
      document.getElementById('mobile-lang-bar-btn')
    ];
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!b) continue;
      b.classList.remove('bilingual-spinning');
      void b.offsetWidth;
      b.classList.add('bilingual-spinning');
      (function(el) {
        setTimeout(function() {
          el.classList.remove('bilingual-spinning');
        }, 420);
      })(b);
    }
  }

  function swapText(el, lang, map) {
    if (!el) return;
    if (el.dataset.biZh === undefined) {
      var initial = el.textContent.trim();
      var canonicalZh = initial;
      // On Hexo `lang: en` pages, Fluid statically renders built-in labels in English
      // (e.g. "Home", "Archives", "Search", "Author"). Reverse-map back to Chinese.
      if (!Object.prototype.hasOwnProperty.call(map, initial)) {
        for (var k in map) {
          if (Object.prototype.hasOwnProperty.call(map, k) && map[k] === initial) {
            canonicalZh = k;
            break;
          }
        }
      }
      el.dataset.biZh = canonicalZh;
    }
    var zh = el.dataset.biZh;
    if (lang === 'en' && Object.prototype.hasOwnProperty.call(map, zh)) {
      el.textContent = map[zh];
    } else if (lang === 'zh') {
      el.textContent = zh;
    }
  }

  function translateCategoryName(name) {
    var trimmed = (name || '').trim();
    return Object.prototype.hasOwnProperty.call(CATEGORY_EN_MAP, trimmed)
      ? CATEGORY_EN_MAP[trimmed]
      : trimmed;
  }

  function translateTagName(name) {
    var trimmed = (name || '').trim();
    return Object.prototype.hasOwnProperty.call(TAG_EN_MAP, trimmed)
      ? TAG_EN_MAP[trimmed]
      : trimmed;
  }

  function translatePageTitleString(zhStr, lang) {
    if (lang !== 'en') return zhStr;
    var s = (zhStr || '').trim();
    if (Object.prototype.hasOwnProperty.call(PAGE_SUBTITLE_EN_MAP, s)) {
      return PAGE_SUBTITLE_EN_MAP[s];
    }
    var catMatch = s.match(/^分类\s*-\s*(.+)$/);
    if (catMatch) {
      return 'Category - ' + translateCategoryName(catMatch[1]);
    }
    var tagMatch = s.match(/^标签\s*-\s*(.+)$/);
    if (tagMatch) {
      return 'Tag - ' + translateTagName(tagMatch[1]);
    }
    return s;
  }

  function translateStatContainer(containerId, zhPrefix, zhSuffix, enPrefix, enSuffix, lang) {
    var el = document.getElementById(containerId);
    if (!el) return;
    var valueSpan = el.querySelector('span[id]');
    if (!valueSpan) return;

    var prefixNode = null;
    var suffixNode = null;
    var sawValue = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n === valueSpan) {
        sawValue = true;
        continue;
      }
      if (n.nodeType !== 3) continue;
      if (!sawValue) {
        if (!prefixNode) prefixNode = n;
        else n.nodeValue = '';
      } else {
        if (!suffixNode) suffixNode = n;
        else n.nodeValue = '';
      }
    }
    if (!prefixNode) {
      prefixNode = document.createTextNode('');
      el.insertBefore(prefixNode, valueSpan);
    }
    if (!suffixNode) {
      suffixNode = document.createTextNode('');
      el.appendChild(suffixNode);
    }
    prefixNode.nodeValue = lang === 'en' ? enPrefix : zhPrefix;
    suffixNode.nodeValue = lang === 'en' ? enSuffix : zhSuffix;
  }

  function translateSiteBannerAndTitle(lang, isInitialLoad) {
    if (!pageMeta || pageMeta.pageType === 'post' || pageMeta.pageType === 'home') return;

    var subtitle = document.getElementById('subtitle');
    if (subtitle) {
      if (subtitle.dataset.biZh === undefined) {
        subtitle.dataset.biZh = (subtitle.getAttribute('data-typed-text') || subtitle.textContent || '').trim();
      }
      var targetText = translatePageTitleString(subtitle.dataset.biZh, lang);
      if (targetText !== subtitle.dataset.biZh || lang === 'zh') {
        subtitle.setAttribute('data-typed-text', targetText);
        if (!isInitialLoad || !subtitle.getAttribute('data-typed-text') || subtitle.textContent.trim()) {
          // On toggle (or when Typed.js is disabled), update visible text immediately
          if (!isInitialLoad) {
            var bannerText = subtitle.closest('.banner-text');
            if (bannerText) {
              var cursors = bannerText.querySelectorAll('.typed-cursor');
              for (var c = 0; c < cursors.length; c++) cursors[c].remove();
            }
            // Replace node to detach any in-flight Typed.js timer bound to the old element.
            var freshSub = subtitle.cloneNode(false);
            freshSub.textContent = targetText;
            freshSub.setAttribute('data-typed-text', targetText);
            if (subtitle.parentNode) {
              subtitle.parentNode.replaceChild(freshSub, subtitle);
            } else {
              subtitle.textContent = targetText;
            }
          }
        }
      }
    }

    if (!originalDocTitle) {
      originalDocTitle = document.title;
    }
    if (lang === 'en') {
      var parts = originalDocTitle.split(' - ');
      if (parts.length >= 2) {
        var head = parts.slice(0, -1).join(' - ');
        var siteName = parts[parts.length - 1];
        document.title = translatePageTitleString(head, 'en') + ' - ' + siteName;
      } else {
        document.title = translatePageTitleString(originalDocTitle, 'en');
      }
    } else {
      document.title = originalDocTitle;
    }
  }

  function translateMenusAndChrome(lang, isInitialLoad) {
    // Set document attributes FIRST so runtime_span and CSS read the new lang immediately
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.setAttribute('data-blog-lang', lang);

    // 1. Desktop navbar links & dropdown items
    var navSpans = document.querySelectorAll(
      '#navbarSupportedContent .nav-link > span, #navbarSupportedContent .dropdown-item > span'
    );
    for (var i = 0; i < navSpans.length; i++) {
      if (navSpans[i].id === 'lang-toggle-label') continue;
      swapText(navSpans[i], lang, MENU_EN_MAP);
    }

    // 2. Mobile grid menu labels & group headers
    var mobileSpans = document.querySelectorAll(
      '#mobile-grid-menu .mobile-grid-item > span, #mobile-grid-menu .mobile-grid-group-header > span'
    );
    for (var j = 0; j < mobileSpans.length; j++) {
      if (mobileSpans[j].id === 'mobile-lang-grid-label') continue;
      swapText(mobileSpans[j], lang, MENU_EN_MAP);
    }

    // 3. Search modal header & input label
    var searchTitle = document.querySelector('#modalSearch .modal-title');
    if (searchTitle) swapText(searchTitle, lang, MENU_EN_MAP);
    var searchLabel = document.querySelector('#modalSearch label[for="local-search-input"]');
    if (searchLabel) swapText(searchLabel, lang, MENU_EN_MAP);

    // 4. TOC header (on post pages)
    var tocHeader = document.querySelector('#toc .toc-header > span');
    if (tocHeader) {
      tocHeader.textContent = lang === 'en' ? 'Table of Contents' : '目录';
    }

    // 5. Post updated banner (#updated-time)
    var updatedEl = document.getElementById('updated-time');
    if (updatedEl) {
      if (updatedEl.dataset.biZh === undefined) {
        updatedEl.dataset.biZh = updatedEl.textContent.trim();
      }
      if (lang === 'en') {
        var zhUpdated = updatedEl.dataset.biZh;
        var m = zhUpdated.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(?:(上午|下午|中午|晚上|凌晨)(\d{1,2})点(\d{1,2})分|(\d{1,2}:\d{2}))?/);
        if (m) {
          var yyyy = m[1];
          var mm = m[2].padStart(2, '0');
          var dd = m[3].padStart(2, '0');
          var hhmm = '';
          if (m[7]) {
            hhmm = ' ' + m[7];
          } else if (m[5] && m[6]) {
            var h = parseInt(m[5], 10);
            if ((m[4] === '下午' || m[4] === '晚上') && h < 12) h += 12;
            hhmm = ' ' + String(h).padStart(2, '0') + ':' + m[6].padStart(2, '0');
          }
          updatedEl.textContent = 'Last updated: ' + yyyy + '-' + mm + '-' + dd + hhmm;
        } else {
          updatedEl.textContent = zhUpdated.replace(/^最新更新于[:：]\s*/, 'Last updated: ');
        }
      } else {
        updatedEl.textContent = updatedEl.dataset.biZh;
      }
    }

    // 6. Post banner meta (date / wordcount / min2read / views)
    var bannerMetas = document.querySelectorAll('#banner .post-meta');
    for (var k = 0; k < bannerMetas.length; k++) {
      var meta = bannerMetas[k];
      if (meta.querySelector('.icon-author')) continue;
      var timeEl = meta.querySelector('time');
      if (timeEl) {
        if (timeEl.dataset.biZh === undefined) {
          timeEl.dataset.biZh = timeEl.textContent.trim();
        }
        if (lang === 'en') {
          var dt = timeEl.getAttribute('datetime') || '';
          timeEl.textContent = dt ? dt.slice(0, 16) : timeEl.dataset.biZh;
        } else {
          timeEl.textContent = timeEl.dataset.biZh;
        }
        continue;
      }
      if (meta.dataset.biZhHtml === undefined) {
        meta.dataset.biZhHtml = meta.innerHTML;
      }
      if (lang === 'en') {
        meta.innerHTML = meta.dataset.biZhHtml
          .replace(/(\d+(?:\.\d+)?k?)\s*字/g, '$1 words')
          .replace(/(\d+)\s*分钟/g, '$1 min read')
          .replace(/(\s*)次/g, ' views');
      } else {
        meta.innerHTML = meta.dataset.biZhHtml;
      }
    }

    // 7. License box labels & localized dates on post pages
    var licenseLabels = document.querySelectorAll('.license-meta-item > div:first-child');
    for (var l = 0; l < licenseLabels.length; l++) {
      swapText(licenseLabels[l], lang, LICENSE_EN_MAP);
    }
    var licenseDates = document.querySelectorAll('.license-meta-date > div:last-child');
    for (var d = 0; d < licenseDates.length; d++) {
      var dEl = licenseDates[d];
      if (dEl.dataset.biZh === undefined) {
        dEl.dataset.biZh = dEl.textContent.trim();
      }
      if (lang === 'en') {
        var dm = dEl.dataset.biZh.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
        if (dm) {
          dEl.textContent = dm[1] + '-' + dm[2].padStart(2, '0') + '-' + dm[3].padStart(2, '0');
        }
      } else {
        dEl.textContent = dEl.dataset.biZh;
      }
    }

    // 8. Archives / Category / Tag post-total header (e.g. "共计 175 篇文章")
    var listTotals = document.querySelectorAll('.list-group > p.h4');
    for (var lt = 0; lt < listTotals.length; lt++) {
      var tEl = listTotals[lt];
      if (tEl.dataset.biZh === undefined) {
        tEl.dataset.biZh = tEl.textContent.trim();
      }
      if (lang === 'en') {
        var tm = tEl.dataset.biZh.match(/(\d+)/);
        if (tm) {
          var cnt = parseInt(tm[1], 10);
          tEl.textContent = cnt + (cnt === 1 ? ' post in total' : ' posts in total');
        }
      } else {
        tEl.textContent = tEl.dataset.biZh;
      }
    }

    // 9. Categories page tree headings (.category-item / .category-subitem)
    var catItems = document.querySelectorAll('.category-list .category-item, .category-list .category-subitem');
    for (var ci = 0; ci < catItems.length; ci++) {
      var catEl = catItems[ci];
      for (var cn = 0; cn < catEl.childNodes.length; cn++) {
        var node = catEl.childNodes[cn];
        if (node.nodeType === 3 && node.nodeValue.trim()) {
          if (node._biZh === undefined) {
            node._biZh = node.nodeValue;
          }
          if (lang === 'en') {
            var trimmed = node._biZh.trim();
            var translated = translateCategoryName(trimmed);
            node.nodeValue = node._biZh.replace(trimmed, translated);
          } else {
            node.nodeValue = node._biZh;
          }
          break;
        }
      }
    }

    // 9b. Home cards & post bottom category chains (.post-metas a.category-chain-item)
    var chainLinks = document.querySelectorAll('.post-metas a.category-chain-item');
    for (var cl = 0; cl < chainLinks.length; cl++) {
      var cLink = chainLinks[cl];
      if (cLink.dataset.biZh === undefined) {
        cLink.dataset.biZh = cLink.textContent.trim();
      }
      cLink.textContent = lang === 'en' ? translateCategoryName(cLink.dataset.biZh) : cLink.dataset.biZh;
    }

    // 9c. Home cards & post bottom tag links (.post-metas a[href^="/tags/"]) and /tags/ tag cloud
    var tagLinks = document.querySelectorAll('.post-metas a[href^="/tags/"], .tagcloud a');
    for (var tl = 0; tl < tagLinks.length; tl++) {
      var tLink = tagLinks[tl];
      if (tLink.dataset.biZh === undefined) {
        tLink.dataset.biZh = tLink.textContent.trim();
      }
      if (lang === 'en') {
        var rawTag = tLink.dataset.biZh;
        var hasHash = rawTag.charAt(0) === '#';
        var bareTag = hasHash ? rawTag.slice(1).trim() : rawTag;
        var enTag = translateTagName(bareTag);
        tLink.textContent = hasHash ? '#' + enTag : enTag;
      } else {
        tLink.textContent = tLink.dataset.biZh;
      }
    }

    // 10. Footer runtime uptime (trigger immediate re-render)
    if (typeof window.show_runtime === 'function') {
      try { window.show_runtime(); } catch (e) {}
    }

    // 11. Footer PV / UV statistics (preserve live Vercount/Busuanzi value spans!)
    translateStatContainer('busuanzi_container_site_pv', '总访问量 ', ' 次', 'Total Views: ', '', lang);
    translateStatContainer('busuanzi_container_site_uv', '总访客数 ', ' 人', 'Total Visitors: ', '', lang);
    translateStatContainer('leancloud-site-pv-container', '总访问量 ', ' 次', 'Total Views: ', '', lang);
    translateStatContainer('leancloud-site-uv-container', '总访客数 ', ' 人', 'Total Visitors: ', '', lang);
    translateStatContainer('umami-site-pv-container', '总访问量 ', ' 次', 'Total Views: ', '', lang);
    translateStatContainer('umami-site-uv-container', '总访客数 ', ' 人', 'Total Visitors: ', '', lang);

    // 12. Footer site-summary stats & analytics link
    var summarySpans = document.querySelectorAll('.footer-inner .site-summary span, .footer-inner .site-summary a');
    for (var s = 0; s < summarySpans.length; s++) {
      var sNode = summarySpans[s];
      if (sNode.classList.contains('mx-1')) continue;
      if (sNode.dataset.biZh === undefined) {
        sNode.dataset.biZh = sNode.textContent.trim();
      }
      var orig = sNode.dataset.biZh;
      if (lang === 'en') {
        if (orig === '访问统计详情') {
          sNode.textContent = 'Analytics';
        } else if (/^共\s*\d+\s*篇文章$/.test(orig)) {
          sNode.textContent = orig.replace(/^共\s*(\d+)\s*篇文章$/, '$1 posts');
        } else if (/^共\s*([\d.]+)\s*万字$/.test(orig)) {
          var wan = parseFloat(orig.match(/[\d.]+/)[0]);
          sNode.textContent = Math.round(wan * 10) + 'k words';
        } else if (/^共\s*([\d.]+k?)\s*字$/.test(orig)) {
          sNode.textContent = orig.replace(/^共\s*([\d.]+k?)\s*字$/, '$1 words');
        }
      } else {
        sNode.textContent = orig;
      }
    }

    // 13. Site page banner subtitle & tab title (Archives / Categories / Tags / About / Links)
    translateSiteBannerAndTitle(lang, isInitialLoad);
  }

  function applyAboutLanguage(lang) {
    var md = document.querySelector('.about-content .markdown-body');
    var tpl = document.getElementById('bilingual-about-en');
    if (!md || !tpl) return;

    if (aboutZhHtml === null) {
      aboutZhHtml = md.innerHTML;
    }
    if (lang === 'en') {
      md.innerHTML = tpl.innerHTML;
    } else {
      md.innerHTML = aboutZhHtml;
    }
  }

  function applyHomeAndListCards(lang, map) {
    if (!map) return;

    // 1. Home page cards (.index-card)
    var cards = document.querySelectorAll('.index-card');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var titleLink = card.querySelector('.index-header a');
      if (!titleLink) continue;

      if (!card.dataset.biZhUrl) {
        card.dataset.biZhUrl = normalizePath(titleLink.getAttribute('href'));
      }
      var zhUrl = card.dataset.biZhUrl;
      var entry = map[zhUrl];
      if (!entry) continue;

      var imgLink = card.querySelector('.index-img a');
      var imgEl = card.querySelector('.index-img img');
      var excerptLink = card.querySelector('a.index-excerpt');
      var excerptDiv = excerptLink ? excerptLink.querySelector('div') : null;

      if (titleLink.dataset.biZh === undefined) {
        titleLink.dataset.biZh = titleLink.textContent.trim();
      }
      if (excerptDiv && excerptDiv.dataset.biZh === undefined) {
        excerptDiv.dataset.biZh = excerptDiv.textContent.trim();
      }

      if (lang === 'en') {
        titleLink.textContent = entry.enTitle;
        titleLink.setAttribute('href', entry.enUrl);
        if (imgLink) imgLink.setAttribute('href', entry.enUrl);
        if (imgEl) imgEl.setAttribute('alt', entry.enTitle);
        if (excerptLink) excerptLink.setAttribute('href', entry.enUrl);
        if (excerptDiv && entry.enExcerpt) excerptDiv.textContent = entry.enExcerpt;
      } else {
        titleLink.textContent = titleLink.dataset.biZh;
        titleLink.setAttribute('href', zhUrl);
        if (imgLink) imgLink.setAttribute('href', zhUrl);
        if (imgEl) imgEl.setAttribute('alt', titleLink.dataset.biZh);
        if (excerptLink) excerptLink.setAttribute('href', zhUrl);
        if (excerptDiv) excerptDiv.textContent = excerptDiv.dataset.biZh;
      }
    }

    // 2. Archives / Category detail / Tag detail / Categories tree list items
    var listItems = document.querySelectorAll('a.list-group-item');
    for (var j = 0; j < listItems.length; j++) {
      var item = listItems[j];
      var titleEl = item.querySelector('.list-group-item-title, .category-post');
      if (!titleEl) continue;

      // Also translate "More..." link if Chinese
      if (titleEl.dataset.biZh === undefined) {
        titleEl.dataset.biZh = titleEl.textContent.trim();
      }
      if (titleEl.dataset.biZh === '更多') {
        titleEl.textContent = lang === 'en' ? 'More...' : '更多';
        continue;
      }

      if (!item.dataset.biZhUrl) {
        item.dataset.biZhUrl = normalizePath(item.getAttribute('href'));
      }
      var itemZhUrl = item.dataset.biZhUrl;
      var itemEntry = map[itemZhUrl];
      if (!itemEntry) continue;

      if (lang === 'en') {
        titleEl.textContent = itemEntry.enTitle;
        item.setAttribute('href', itemEntry.enUrl);
        if (item.hasAttribute('title')) item.setAttribute('title', itemEntry.enTitle);
      } else {
        titleEl.textContent = titleEl.dataset.biZh;
        item.setAttribute('href', itemZhUrl);
        if (item.hasAttribute('title')) item.setAttribute('title', titleEl.dataset.biZh);
      }
    }
  }

  function getNavAnimNodes() {
    var nodes = [];
    var navSpans = document.querySelectorAll(
      '#navbarSupportedContent .nav-link > span, #lang-toggle-label, #mobile-lang-bar-label'
    );
    for (var i = 0; i < navSpans.length; i++) {
      nodes.push(navSpans[i]);
    }
    var footerInner = document.querySelector('.footer-inner');
    if (footerInner) nodes.push(footerInner);
    return nodes;
  }

  function startNavFadeOut(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add('bilingual-nav-anim', 'bilingual-nav-out');
    }
  }

  function startNavFadeIn(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.remove('bilingual-nav-out');
      nodes[i].classList.add('bilingual-nav-anim', 'bilingual-nav-enter');
    }
    void document.body.offsetHeight;
    requestAnimationFrame(function() {
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].classList.remove('bilingual-nav-enter');
      }
    });
  }

  function cleanupNavAnim(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.remove('bilingual-nav-anim', 'bilingual-nav-out', 'bilingual-nav-enter');
    }
  }

  function animateSitePageSwitch(nextLang, meta) {
    if (isSwitching) return;
    isSwitching = true;
    spinToggleIcons();

    var mapPromise = loadBilingualMap(meta);

    var fadeMs = prefersReducedMotion() ? 0 : 140;
    var navNodes = getNavAnimNodes();
    if (fadeMs > 0) startNavFadeOut(navNodes);

    var collectTargets = function(map) {
      var targets = [];
      if (meta.pageType === 'about') {
        var aboutBody = document.querySelector('.about-content .markdown-body');
        var bannerText = document.querySelector('#banner .banner-text');
        if (aboutBody) targets.push(aboutBody);
        if (bannerText) targets.push(bannerText);
      } else if (meta.pageType === 'home') {
        if (map) {
          var cards = document.querySelectorAll('.index-card');
          for (var i = 0; i < cards.length; i++) {
            var tl = cards[i].querySelector('.index-header a');
            if (!tl) continue;
            var u = cards[i].dataset.biZhUrl || normalizePath(tl.getAttribute('href'));
            if (map[u]) targets.push(cards[i]);
          }
        }
      } else {
        var boardInner = document.querySelector('#board > .container');
        var bText = document.querySelector('#banner .banner-text');
        if (boardInner) targets.push(boardInner);
        if (bText) targets.push(bText);
      }
      return targets;
    };

    var preTargets = collectTargets(meta.map);
    for (var k = 0; k < preTargets.length; k++) {
      preTargets[k].classList.add('bilingual-card-anim', 'bilingual-card-out');
    }

    var keepScrollY = window.scrollY;
    Promise.all([mapPromise, sleep(fadeMs)]).then(function(results) {
      var map = results[0];
      var targets = preTargets.length ? preTargets : collectTargets(map);

      setSavedLang(nextLang);
      translateMenusAndChrome(nextLang, false);
      if (meta.pageType === 'about') {
        applyAboutLanguage(nextLang);
      }
      if (map) {
        applyHomeAndListCards(nextLang, map);
      }
      updateToggleLabels(nextLang);

      if (Math.abs(window.scrollY - keepScrollY) > 2) {
        try { window.scrollTo({ top: keepScrollY, left: 0, behavior: 'instant' }); }
        catch (e) { window.scrollTo(0, keepScrollY); }
      }

      for (var m = 0; m < targets.length; m++) {
        targets[m].classList.remove('bilingual-card-out');
        targets[m].classList.add('bilingual-card-anim', 'bilingual-card-enter');
      }
      if (fadeMs > 0) startNavFadeIn(navNodes);
      void document.body.offsetHeight;
      requestAnimationFrame(function() {
        for (var n = 0; n < targets.length; n++) {
          targets[n].classList.remove('bilingual-card-enter');
        }
      });

      setTimeout(function() {
        for (var c = 0; c < targets.length; c++) {
          targets[c].classList.remove('bilingual-card-anim');
        }
        cleanupNavAnim(navNodes);
        isSwitching = false;
      }, fadeMs + 100);
    });
  }

  /* ==================== Section-Anchored Scroll Preservation (Posts) ==================== */

  function getAbsTop(el) {
    return el.getBoundingClientRect().top + window.scrollY;
  }

  function getNavOffset() {
    var nav = document.getElementById('navbar');
    return (nav ? nav.offsetHeight : 56) + 20;
  }

  function captureScrollAnchor() {
    var scrollY = window.scrollY;
    var docH = document.documentElement.scrollHeight;
    var winH = window.innerHeight;
    var maxScroll = Math.max(1, docH - winH);
    var fromBottom = docH - (scrollY + winH);

    if (scrollY > 300 && fromBottom < 160) {
      return { mode: 'bottom', fromBottom: Math.max(0, fromBottom), scrollY: scrollY, ratio: scrollY / maxScroll };
    }

    var md = document.querySelector('.markdown-body');
    var headings = md ? md.querySelectorAll('h2, h3, h4') : [];
    var navOffset = getNavOffset();
    var anchorLine = scrollY + navOffset;

    if (!md || headings.length === 0 || anchorLine < getAbsTop(headings[0])) {
      return { mode: 'top', scrollY: scrollY, ratio: scrollY / maxScroll };
    }

    var idx = 0;
    for (var i = 0; i < headings.length; i++) {
      if (getAbsTop(headings[i]) <= anchorLine) {
        idx = i;
      } else {
        break;
      }
    }

    var startTop = getAbsTop(headings[idx]);
    var endTop = idx + 1 < headings.length
      ? getAbsTop(headings[idx + 1])
      : getAbsTop(md) + md.offsetHeight;
    var sectionH = Math.max(1, endTop - startTop);
    var progress = Math.max(0, Math.min(1, (anchorLine - startTop) / sectionH));

    return {
      mode: 'section',
      idx: idx,
      progress: progress,
      scrollY: scrollY,
      ratio: scrollY / maxScroll
    };
  }

  function restoreScrollAnchor(anchor) {
    if (!anchor) return;
    void document.body.offsetHeight;

    var docH = document.documentElement.scrollHeight;
    var winH = window.innerHeight;
    var maxScroll = Math.max(0, docH - winH);
    var targetY = anchor.scrollY || 0;

    if (anchor.mode === 'bottom') {
      targetY = maxScroll - (anchor.fromBottom || 0);
    } else if (anchor.mode === 'top') {
      targetY = anchor.scrollY;
    } else if (anchor.mode === 'section') {
      var md = document.querySelector('.markdown-body');
      var headings = md ? md.querySelectorAll('h2, h3, h4') : [];
      if (md && anchor.idx >= 0 && anchor.idx < headings.length) {
        var navOffset = getNavOffset();
        var startTop = getAbsTop(headings[anchor.idx]);
        var endTop = anchor.idx + 1 < headings.length
          ? getAbsTop(headings[anchor.idx + 1])
          : getAbsTop(md) + md.offsetHeight;
        targetY = startTop + anchor.progress * Math.max(1, endTop - startTop) - navOffset;
      } else {
        targetY = (anchor.ratio || 0) * maxScroll;
      }
    }

    targetY = Math.max(0, Math.min(maxScroll, Math.round(targetY)));
    try {
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, targetY);
    }
  }

  /* ==================== Seamless Prefetch + In-Place Post Swap ==================== */

  function fetchParsedDoc(url) {
    var key = normalizePath(url);
    if (!docCache[key]) {
      docCache[key] = fetch(url, { credentials: 'same-origin' })
        .then(function(res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function(html) {
          return new DOMParser().parseFromString(html, 'text/html');
        })
        .catch(function(err) {
          delete docCache[key];
          throw err;
        });
    }
    return docCache[key];
  }

  function prefetchPair(meta) {
    if (!meta || meta.pageType !== 'post' || !meta.pair) return;
    var twinUrl = activePostLang === 'en' ? meta.pair.zhUrl : meta.pair.enUrl;
    var run = function() {
      fetchParsedDoc(twinUrl).catch(function() {});
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 650);
    }
  }

  function eagerRevealImages(root) {
    var imgs = root.querySelectorAll('img[lazyload]');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].removeAttribute('srcset');
      imgs[i].removeAttribute('lazyload');
    }
  }

  function decorateCodeWidgets(root) {
    if (!window.CONFIG || !window.Fluid || !window.Fluid.utils) return;
    var enableLang = CONFIG.code_language && CONFIG.code_language.enable && CONFIG.code_language.default;
    var enableCopy = CONFIG.copy_btn && ('ClipboardJS' in window);
    if (!enableLang && !enableCopy) return;

    var pres = root.querySelectorAll('pre');
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      if (pre.querySelector('.code-widget') || pre.querySelector('code.mermaid') || pre.querySelector('span.line')) {
        continue;
      }
      var lang = '';
      if (enableLang) {
        lang = CONFIG.code_language.default;
        if (pre.children.length > 0 && pre.children[0].classList.length >= 2 && pre.children[0].classList.contains('hljs')) {
          lang = pre.children[0].classList[1];
        } else if (pre.getAttribute('data-language')) {
          lang = pre.getAttribute('data-language');
        }
        lang = String(lang).toUpperCase().replace('NONE', CONFIG.code_language.default);
      }
      var widget = document.createElement('div');
      var bgCls = Fluid.utils.getBackgroundLightness(pre) >= 0 ? 'code-widget-light' : 'code-widget-dark';
      widget.className = bgCls + ' code-widget' + (enableCopy ? ' copy-btn' : '');
      if (enableCopy) {
        widget.setAttribute('data-clipboard-snippet', '');
        widget.innerHTML = '<i class="iconfont icon-copy"></i>' + lang;
      } else {
        widget.textContent = lang;
      }
      pre.appendChild(widget);
    }
  }

  function reinitPostPlugins(articleEl, savedVideoTimes) {
    var mdBody = articleEl.querySelector('.markdown-body');
    if (!mdBody) return;

    var scripts = mdBody.querySelectorAll('script');
    for (var i = 0; i < scripts.length; i++) {
      var oldScript = scripts[i];
      if (oldScript.type && oldScript.type !== 'text/javascript' && oldScript.type !== 'application/javascript') {
        continue;
      }
      var newScript = document.createElement('script');
      if (oldScript.src) {
        newScript.src = oldScript.src;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode.replaceChild(newScript, oldScript);
    }

    if (window.dplayers && window.dplayers.length) {
      for (var d = 0; d < window.dplayers.length; d++) {
        var dp = window.dplayers[d];
        var vUrl = dp && dp.options && dp.options.video && dp.options.video.url;
        var savedT = (savedVideoTimes && vUrl && savedVideoTimes[vUrl] > 0.2) ? savedVideoTimes[vUrl] : 0;
        (function(player, t) {
          var onReady = function() {
            if (player.container) player.container.style.minHeight = '';
            if (t > 0) {
              try { player.seek(t); } catch (e) {}
            }
          };
          if (player.video && player.video.readyState >= 1) {
            onReady();
          } else if (player.video) {
            player.video.addEventListener('loadedmetadata', onReady, { once: true });
          }
        })(dp, savedT);
      }
    }

    if (typeof window.initAllSpoilers === 'function') {
      window.initAllSpoilers();
    }

    if (window.Fluid && window.Fluid.plugins) {
      try { window.Fluid.plugins.fancyBox(); } catch (e) {}
      try { window.Fluid.plugins.imageCaption(); } catch (e) {}
    }
    decorateCodeWidgets(mdBody);

    if (window.anchors && typeof window.anchors.add === 'function') {
      try {
        window.anchors.removeAll();
        window.anchors.add('.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4, .markdown-body h5, .markdown-body h6');
      } catch (e) {}
    }

    if (window.Fluid && window.Fluid.events && typeof window.Fluid.events.refresh === 'function') {
      try { window.Fluid.events.refresh(); } catch (e) {}
    }
  }

  function switchPostLanguage(targetLang, targetUrl, pushHistory) {
    if (isSwitching || !pageMeta || !pageMeta.pair) return;
    if (targetLang === activePostLang) return;

    isSwitching = true;
    spinToggleIcons();

    var anchor = captureScrollAnchor();
    var savedImgHeightsBySrc = Object.create(null);
    var savedImgHeightsByIdx = [];
    var curMdImgs = document.querySelectorAll('#board .post-content img');
    for (var si = 0; si < curMdImgs.length; si++) {
      var sImg = curMdImgs[si];
      var sH = sImg.offsetHeight || 0;
      savedImgHeightsByIdx.push(sH);
      var sSrc = sImg.getAttribute('src');
      if (sSrc && sH > 20) savedImgHeightsBySrc[sSrc] = sH;
    }
    var savedVideoTimes = Object.create(null);
    var savedPlayerHeights = [];
    if (Array.isArray(window.dplayers)) {
      for (var v = 0; v < window.dplayers.length; v++) {
        var p = window.dplayers[v];
        if (p && p.container) {
          savedPlayerHeights.push(p.container.offsetHeight || 0);
        }
        if (p && p.video && p.options && p.options.video && p.options.video.url) {
          savedVideoTimes[p.options.video.url] = p.video.currentTime || 0;
        }
      }
    }

    var animTargets = [
      document.querySelector('#board .post-content'),
      document.getElementById('toc'),
      document.querySelector('#banner .banner-text')
    ].filter(Boolean);
    var navNodes = getNavAnimNodes();

    var fadeOutMs = prefersReducedMotion() ? 0 : 150;
    for (var i = 0; i < animTargets.length; i++) {
      animTargets[i].classList.add('bilingual-anim-target', 'bilingual-anim-out');
    }
    if (fadeOutMs > 0) startNavFadeOut(navNodes);

    var docPromise = fetchParsedDoc(targetUrl);
    Promise.all([docPromise, sleep(fadeOutMs)]).then(function(results) {
      var newDoc = results[0];
      var newArticle = newDoc.querySelector('#board .post-content');
      var curBoard = document.getElementById('board');
      var curArticle = curBoard ? curBoard.querySelector('.post-content') : null;
      if (!newArticle || !curArticle) {
        throw new Error('Missing .post-content in target document');
      }

      if (Array.isArray(window.dplayers)) {
        for (var k = 0; k < window.dplayers.length; k++) {
          try { window.dplayers[k].destroy(); } catch (e) {}
        }
        window.dplayers = [];
      }

      var importedArticle = document.importNode(newArticle, true);
      eagerRevealImages(importedArticle);
      var newMdImgs = importedArticle.querySelectorAll('img');
      var sameImgCount = newMdImgs.length === savedImgHeightsByIdx.length;
      for (var ni = 0; ni < newMdImgs.length; ni++) {
        var nImg = newMdImgs[ni];
        var nSrc = nImg.getAttribute('src');
        var estH = (nSrc && savedImgHeightsBySrc[nSrc]) || (sameImgCount ? savedImgHeightsByIdx[ni] : 0);
        if (estH > 20) {
          nImg.style.minHeight = estH + 'px';
          (function(el) {
            var clearMinH = function() { el.style.minHeight = ''; };
            el.addEventListener('load', clearMinH, { once: true });
            el.addEventListener('error', clearMinH, { once: true });
            setTimeout(clearMinH, 1500);
          })(nImg);
        }
      }
      var newDplayers = importedArticle.querySelectorAll('.dplayer');
      for (var dpIdx = 0; dpIdx < newDplayers.length && dpIdx < savedPlayerHeights.length; dpIdx++) {
        if (savedPlayerHeights[dpIdx] > 100) {
          newDplayers[dpIdx].style.minHeight = savedPlayerHeights[dpIdx] + 'px';
        }
      }
      importedArticle.classList.add('bilingual-anim-target', 'bilingual-anim-enter');

      curBoard.replaceChild(importedArticle, curArticle);

      var curBannerText = document.querySelector('#banner .banner-text');
      var newBannerText = newDoc.querySelector('#banner .banner-text');
      if (curBannerText && newBannerText) {
        var newSub = newBannerText.querySelector('#subtitle');
        var newTitleText = newSub
          ? (newSub.getAttribute('data-typed-text') || newSub.textContent || '').trim()
          : (newDoc.querySelector('#seo-header') ? newDoc.querySelector('#seo-header').textContent.trim() : '');
        var curSub = curBannerText.querySelector('#subtitle');
        if (curSub && newTitleText) {
          // Clone-replace #subtitle so any still-running Fluid Typed.js timer on the old
          // element cannot overwrite the newly switched title milliseconds later.
          var freshPostSub = curSub.cloneNode(false);
          freshPostSub.textContent = newTitleText;
          freshPostSub.setAttribute('data-typed-text', newTitleText);
          curSub.parentNode.replaceChild(freshPostSub, curSub);
        }
        var cursors = curBannerText.querySelectorAll('.typed-cursor');
        for (var c = 0; c < cursors.length; c++) cursors[c].remove();

        var oldMetaDivs = curBannerText.querySelectorAll(':scope > .mt-3, :scope > .mt-1');
        for (var om = 0; om < oldMetaDivs.length; om++) oldMetaDivs[om].remove();
        var newMetaDivs = newBannerText.querySelectorAll(':scope > .mt-3, :scope > .mt-1');
        for (var nm = 0; nm < newMetaDivs.length; nm++) {
          curBannerText.appendChild(document.importNode(newMetaDivs[nm], true));
        }
      }

      if (newDoc.title) {
        document.title = newDoc.title;
      }

      activePostLang = targetLang;
      setSavedLang(targetLang);
      translateMenusAndChrome(targetLang, false);
      updateToggleLabels(targetLang);

      reinitPostPlugins(importedArticle, savedVideoTimes);

      if (pushHistory !== false && window.history && typeof window.history.pushState === 'function') {
        try {
          window.history.pushState({ biLang: targetLang, biUrl: targetUrl }, '', targetUrl);
        } catch (e) {}
      }

      restoreScrollAnchor(anchor);
      (function settleScrollOnImageLoad(container, savedAnchor) {
        if (!savedAnchor || savedAnchor.mode === 'top') return;
        var cancelled = false;
        var cancel = function() { cancelled = true; };
        window.addEventListener('wheel', cancel, { once: true, passive: true });
        window.addEventListener('touchstart', cancel, { once: true, passive: true });
        window.addEventListener('keydown', cancel, { once: true, passive: true });
        var pendingImgs = container.querySelectorAll('img');
        var rafPending = false;
        var rePin = function() {
          if (cancelled || rafPending) return;
          rafPending = true;
          requestAnimationFrame(function() {
            rafPending = false;
            if (!cancelled) restoreScrollAnchor(savedAnchor);
          });
        };
        for (var pi = 0; pi < pendingImgs.length; pi++) {
          if (!pendingImgs[pi].complete) {
            pendingImgs[pi].addEventListener('load', rePin, { once: true });
          }
        }
        setTimeout(function() {
          cancel();
          window.removeEventListener('wheel', cancel);
          window.removeEventListener('touchstart', cancel);
          window.removeEventListener('keydown', cancel);
        }, 900);
      })(importedArticle, anchor);
      var navEl = document.getElementById('navbar');
      if (navEl) {
        var scrolled = window.scrollY > 50;
        navEl.classList.toggle('top-nav-collapse', scrolled);
        if (window.scrollY > 0) navEl.classList.remove('navbar-dark');
        else navEl.classList.add('navbar-dark');
      }
      window.dispatchEvent(new Event('scroll'));

      var tocEl = document.getElementById('toc');
      var enterTargets = [importedArticle, tocEl, curBannerText].filter(Boolean);
      for (var eIdx = 0; eIdx < enterTargets.length; eIdx++) {
        enterTargets[eIdx].classList.remove('bilingual-anim-out');
        enterTargets[eIdx].classList.add('bilingual-anim-target', 'bilingual-anim-enter');
      }
      if (fadeOutMs > 0) startNavFadeIn(navNodes);
      void document.body.offsetHeight;
      requestAnimationFrame(function() {
        for (var rIdx = 0; rIdx < enterTargets.length; rIdx++) {
          enterTargets[rIdx].classList.remove('bilingual-anim-enter');
        }
      });

      prefetchPair(pageMeta);

      setTimeout(function() {
        for (var cIdx = 0; cIdx < enterTargets.length; cIdx++) {
          enterTargets[cIdx].classList.remove('bilingual-anim-target');
        }
        cleanupNavAnim(navNodes);
        isSwitching = false;
      }, prefersReducedMotion() ? 10 : 260);
    }).catch(function() {
      try {
        sessionStorage.setItem(SCROLL_FALLBACK_KEY, JSON.stringify({
          url: normalizePath(targetUrl),
          anchor: anchor,
          ts: Date.now()
        }));
      } catch (e) {}
      setSavedLang(targetLang);
      window.location.href = targetUrl;
    });
  }

  function maybeRestoreFallbackScroll() {
    try {
      var raw = sessionStorage.getItem(SCROLL_FALLBACK_KEY);
      if (!raw) return;
      sessionStorage.removeItem(SCROLL_FALLBACK_KEY);
      var data = JSON.parse(raw);
      if (!data || Date.now() - (data.ts || 0) > 15000) return;
      if (normalizePath(window.location.pathname) !== data.url) return;
      restoreScrollAnchor(data.anchor);
    } catch (e) {}
  }

  /* ==================== Toggle UI Mounting & Event Binding ==================== */

  function updateToggleLabels(activeLang) {
    var nextLabel = activeLang === 'en' ? '中文' : 'EN';
    var nextAria = activeLang === 'en' ? 'Switch to Chinese' : 'Switch to English';

    var desktopText = document.getElementById('lang-toggle-label');
    var desktopLink = document.getElementById('lang-toggle-link');
    if (desktopText) desktopText.textContent = nextLabel;
    if (desktopLink) {
      desktopLink.setAttribute('aria-label', nextAria);
      desktopLink.setAttribute('title', nextAria);
      if (pageMeta && pageMeta.pageType === 'post' && pageMeta.pair) {
        desktopLink.setAttribute('href', activeLang === 'en' ? pageMeta.pair.zhUrl : pageMeta.pair.enUrl);
      }
    }

    var mobileBarText = document.getElementById('mobile-lang-bar-label');
    var mobileBarBtn = document.getElementById('mobile-lang-bar-btn');
    if (mobileBarText) mobileBarText.textContent = nextLabel;
    if (mobileBarBtn) {
      mobileBarBtn.setAttribute('aria-label', nextAria);
      mobileBarBtn.setAttribute('title', nextAria);
    }

    var mobileGridText = document.getElementById('mobile-lang-grid-label');
    if (mobileGridText) mobileGridText.textContent = nextLabel;
  }

  function mountNavToggle(meta, onToggle) {
    if (document.getElementById('lang-toggle-btn')) return;

    var onHoverPrefetch = function() {
      prefetchPair(meta);
      if (meta.mapUrl && !meta.map) loadBilingualMap(meta);
    };

    var navList = document.querySelector('#navbarSupportedContent ul.navbar-nav');
    if (navList) {
      var li = document.createElement('li');
      li.className = 'nav-item';
      li.id = 'lang-toggle-btn';

      var a = document.createElement('a');
      a.id = 'lang-toggle-link';
      a.className = 'nav-link bilingual-nav-btn';
      a.setAttribute('role', 'button');
      if (meta.pageType === 'post' && meta.pair) {
        a.href = meta.pageLang === 'en' ? meta.pair.zhUrl : meta.pair.enUrl;
      } else {
        a.href = 'javascript:;';
      }
      a.innerHTML = GLOBE_SVG + '<span id="lang-toggle-label"></span>';
      a.addEventListener('mouseenter', onHoverPrefetch, { passive: true });
      a.addEventListener('focus', onHoverPrefetch, { passive: true });
      a.addEventListener('click', function(e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onToggle();
      });

      li.appendChild(a);
      navList.appendChild(li);
    }

    var toggler = document.getElementById('navbar-toggler-btn');
    if (toggler && toggler.parentNode && !document.getElementById('mobile-lang-bar-btn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'mobile-lang-bar-btn';
      btn.className = 'bilingual-mobile-nav-btn d-lg-none';
      btn.innerHTML = GLOBE_SVG + '<span id="mobile-lang-bar-label"></span>';
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        onToggle();
      });
      toggler.parentNode.insertBefore(btn, toggler);
    }

    var mobileRow = document.querySelector('#mobile-grid-menu .row');
    if (mobileRow && !document.getElementById('mobile-lang-grid-btn')) {
      var cell = document.createElement('div');
      cell.className = 'col-4 mobile-grid-cell';
      cell.id = 'mobile-lang-grid-btn';
      cell.innerHTML =
        '<a href="javascript:;" aria-label="Switch Language">' +
          '<div class="mobile-grid-item">' +
            '<i class="iconfont" style="display:inline-flex;align-items:center;justify-content:center;">' +
              GLOBE_SVG.replace('width="14" height="14"', 'width="22" height="22"') +
            '</i>' +
            '<span id="mobile-lang-grid-label"></span>' +
          '</div>' +
        '</a>';
      cell.querySelector('a').addEventListener('click', function(e) {
        e.preventDefault();
        var grid = document.getElementById('mobile-grid-menu');
        if (grid && grid.classList.contains('show')) {
          var tBtn = document.getElementById('navbar-toggler-btn');
          if (tBtn) tBtn.click();
        }
        onToggle();
      });
      mobileRow.appendChild(cell);
    }
  }

  var initialized = false;

  function initBilingual() {
    if (initialized) return;
    var cfgEl = document.getElementById('bilingual-config');
    if (!cfgEl) return;

    var meta;
    try {
      meta = JSON.parse(cfgEl.textContent || '{}');
    } catch (e) {
      return;
    }
    initialized = true;
    pageMeta = meta;

    if (meta.pageType === 'post') {
      activePostLang = meta.pageLang === 'en' ? 'en' : 'zh';
      if (activePostLang === 'en') {
        translateMenusAndChrome('en', true);
      }
      if (meta.showNavToggle && meta.pair) {
        mountNavToggle(meta, function() {
          var targetLang = activePostLang === 'en' ? 'zh' : 'en';
          var targetUrl = targetLang === 'en' ? meta.pair.enUrl : meta.pair.zhUrl;
          switchPostLanguage(targetLang, targetUrl, true);
        });
        updateToggleLabels(activePostLang);
        prefetchPair(meta);

        if (window.history && typeof window.history.replaceState === 'function') {
          try {
            window.history.replaceState(
              { biLang: activePostLang, biUrl: window.location.pathname },
              '',
              window.location.href
            );
          } catch (e) {}
        }
        window.addEventListener('popstate', function(ev) {
          var st = ev.state;
          if (st && (st.biLang === 'en' || st.biLang === 'zh') && st.biUrl) {
            switchPostLanguage(st.biLang, st.biUrl, false);
          }
        });
      }
      maybeRestoreFallbackScroll();
      return;
    }

    // Home / Archives / Categories / Tags / About / Links pages
    if (meta.showNavToggle) {
      var currentLang = getSavedLang();
      mountNavToggle(meta, function() {
        currentLang = currentLang === 'en' ? 'zh' : 'en';
        animateSitePageSwitch(currentLang, meta);
      });
      updateToggleLabels(currentLang);
      if (currentLang === 'en') {
        translateMenusAndChrome('en', true);
        if (meta.pageType === 'about') {
          applyAboutLanguage('en');
        }
        if (meta.mapUrl || meta.map) {
          loadBilingualMap(meta).then(function(map) {
            if (map && currentLang === 'en') {
              applyHomeAndListCards('en', map);
            }
          });
        }
      } else if (meta.mapUrl) {
        // Warm cache quietly in background so clicking EN is instant
        if (typeof window.requestIdleCallback === 'function') {
          window.requestIdleCallback(function() { loadBilingualMap(meta); }, { timeout: 2000 });
        } else {
          setTimeout(function() { loadBilingualMap(meta); }, 800);
        }
      }
    }
  }

  initBilingual();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBilingual);
  }
})();
