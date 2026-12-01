'use strict';
(() => {
  let catalog, session = { token: '', member: null }, cart = [], heroIndex = 0, heroTimer, toastTimer;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const BASE_PATH = new URL('./', location.href).pathname;
  const link = (action = '', values = {}) => `${BASE_PATH}index.html${action ? '?' + new URLSearchParams({ action, ...values }) : ''}`;
  const category = id => catalog.categories.find(c => c.id === Number(id));
  const subcategory = id => catalog.subcategories.find(c => c.id === Number(id));
  const series = id => catalog.series.find(s => s.id === Number(id));
  const product = id => catalog.products.find(p => p.id === Number(id));
  const seriesUrl = s => link('products3-1', { fid: s.categoryId, sid: s.subcategoryId, cid: s.id });
  const productUrl = p => link('products4', { fid: p.categoryId, sid: p.subcategoryId, cid: p.seriesId, id: p.id });
  const photo = (src, alt = '', extra = '') => `<img src="${esc(src || 'images/placeholder.svg')}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;
  const date = value => new Date(value).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
  function toast(message, error = false) {
    clearTimeout(toastTimer); const el = $('#toast'); el.textContent = message; el.classList.toggle('error', error); el.hidden = false;
    toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }
  const CART_KEY = 'kss-reference:ParkDongRyeol2:cart:v1';
  let catalogRequest;
  function savedCart() {
    try {
      const items = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(items)) return [];
      return items.filter(i => i && Number.isInteger(i.productId) && ['quote','sample'].includes(i.kind) && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 999999 && product(i.productId)).slice(0,100);
    } catch { return []; }
  }
  function storeCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); }
    catch { throw new Error('목록을 저장하지 못했습니다. 브라우저의 사이트 저장 허용 여부를 확인해 주세요.'); }
  }
  async function api(path, data) {
    if (path === '/catalog') {
      catalogRequest ||= fetch('data/catalog.json').then(r => { if (!r.ok) throw new Error('제품 정보를 불러오지 못했습니다.'); return r.json(); });
      return catalogRequest;
    }
    if (path === '/session') return { token: '', member: null };
    if (path === '/cart' && data === undefined) return savedCart().map(i => ({...i, product: product(i.productId)}));
    if (path === '/cart' && data) {
      if (!['quote','sample'].includes(data.kind) || !product(data.productId) || !Number.isInteger(data.quantity) || data.quantity < 1 || data.quantity > 999999) throw new Error('제품과 수량을 확인해 주세요.');
      const items = savedCart();
      const item = items.find(i => i.productId === data.productId && i.kind === data.kind);
      if (item) item.quantity = data.quantity;
      else { if (items.length >= 100) throw new Error('한 목록에 최대 100개 품목을 담을 수 있습니다.'); items.push({productId:data.productId, kind:data.kind, quantity:data.quantity}); }
      storeCart(items); return {ok:true};
    }
    if (path === '/cart/remove') { storeCart(savedCart().filter(i => i.productId !== data.productId || i.kind !== data.kind)); return {ok:true}; }
    throw new Error('이 사이트는 둘러보기용입니다. 실제 로그인·서버 접수는 제공하지 않습니다.');
  }
  async function refreshSession() { session = await api('/session'); }
  async function refreshCart() { cart = await api('/cart'); $$('.cart-count').forEach(e => { e.textContent = cart.length ? String(cart.length) : ''; }); }
  const menus = [
    ['제품정보', 'products1', [['전체 제품', 'products1'], ...[]]],
    ['기술정보', 'technical-date', [['자료 다운로드', 'technical-date'], ['기술정보', 'technology']]],
    ['최신소식', 'news', [['제품 소식', 'news', { cid: 2 }], ['뉴스 센터', 'news', { cid: 1 }], ['영상', 'news', { cid: 4 }]]],
    ['신제품', 'news-products', [['신제품 소개', 'news-products'], ['새로운 시리즈', 'news-products', { tgid: 2 }]]],
    ['KSS 소개', 'brand', [['브랜드 이념', 'brand'], ['회사 소개', 'about'], ['회사 연혁', 'history'], ['글로벌 네트워크', 'global']]],
    ['문의하기', 'location', [['사업장', 'location'], ['문의 양식', 'contact'], ['오시는 길', 'traffic-control']]]
  ];
  function header() {
    const m = session.member;
    $('#header').innerHTML = `<a class="brand" href="${link()}" aria-label="KSS 홈">${photo(catalog.logo, 'KSS — Keep it Simple & Safe', 'fetchpriority="high"')}</a>
      <div class="header-right"><div class="utility"><button type="button" data-panel="language">${icon('globe')} Language / 한국어</button><a href="${link('registered')}">${icon('user')}${m ? esc(m.name) : '회원센터'}</a><a href="${link('inquiry-list')}">${icon('cart')}견적 / 샘플 <span class="cart-count"></span></a></div>
      <nav class="desktop-nav" aria-label="주 메뉴">${menus.map(([name, action, children], i) => `<div class="nav-entry"><a class="nav-link" href="${link(action)}">${name}<span class="chevron">⌄</span></a><div class="dropdown ${i === 0 ? 'category-dropdown' : ''}">${(i === 0 ? [['전체 제품', 'products1'], ...catalog.categories.map(c => [c.name, 'products2', { fid: c.id }])] : children).map(([n, a, q]) => `<a href="${link(a, q)}">${esc(n)}</a>`).join('')}</div></div>`).join('')}
      <form class="header-search search-form" role="search"><input name="searchkey" placeholder="키워드 입력" aria-label="제품 키워드"><button aria-label="검색">${icon('search')}</button></form></nav></div>
      <div class="mobile-actions"><button class="icon-button" type="button" data-panel="search" aria-label="검색 열기" aria-expanded="false">${icon('search')}</button><button class="icon-button" type="button" data-panel="member" aria-label="회원 메뉴 열기" aria-expanded="false">${icon('user')}</button><button class="icon-button" type="button" data-panel="menu" aria-label="전체 메뉴 열기" aria-expanded="false">${icon('menu')}</button></div>`;
    $$('.cart-count').forEach(e => { e.textContent = cart.length ? String(cart.length) : ''; });
  }
  function footer() {
    $('#footer').innerHTML = `<button type="button" class="top-button" data-top>${icon('up')} TOP</button><div class="footer-body"><div class="container"><div class="footer-columns"><div><a href="${link()}">${photo(catalog.footerLogo || catalog.logo, 'KSS', 'class="footer-logo"')}</a><div class="footer-download"><select id="catalog-download" aria-label="자료 다운로드"><option value="">카탈로그 선택</option><option value="downloads/product-catalog.csv">제품 목록 — CSV</option></select><button type="button" data-download aria-label="선택한 자료 다운로드">${icon('download')}</button></div><div class="socials"><a href="https://www.facebook.com/KSS.WiringAccessories/" target="_blank" rel="noopener noreferrer" aria-label="KSS Facebook">f</a><a href="https://www.youtube.com/channel/UCqva7pKRgegdB-hsmbq5aZg" target="_blank" rel="noopener noreferrer" aria-label="KSS YouTube">▶</a><a href="https://www.instagram.com/kss_taiwan/" target="_blank" rel="noopener noreferrer" aria-label="KSS Instagram">◎</a><a href="https://www.linkedin.com/company/kss-wiring-accessories/" target="_blank" rel="noopener noreferrer" aria-label="KSS LinkedIn">in</a><button type="button" data-panel="language">${icon('globe')} 한국어</button></div></div><div class="footer-links">${menus.map(([name, action, children]) => `<div><h3><a href="${link(action)}">${name}</a></h3>${children.map(([n, a, q]) => `<a href="${link(a, q)}">${n}</a>`).join('')}</div>`).join('')}</div></div><div class="copyright"><span>KSS Reference · 둘러보기용 · 실제 접수 없음</span><span><a href="${link('privacy-policy')}">개인정보 처리 안내</a> · <a href="${link('site-term')}">이용 안내</a></span></div></div></div>`;
  }
  function closePanel() { $('#header-panel').hidden = true; $('#header-panel').dataset.panel = ''; $$('[data-panel]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
  function togglePanel(type) {
    const panel = $('#header-panel'); const wasOpen = !panel.hidden && panel.dataset.panel === type; closePanel(); if (wasOpen) return;
    panel.hidden = false; panel.dataset.panel = type; $$(`[data-panel="${type}"]`).forEach(b => b.setAttribute('aria-expanded', 'true'));
    if (type === 'search') { panel.innerHTML = `<form class="panel-search search-form" role="search"><input name="searchkey" placeholder="품번 또는 제품명을 입력하세요" aria-label="제품 키워드"><button class="button">${icon('search')}검색</button></form>`; $('input', panel).focus(); }
    if (type === 'menu') panel.innerHTML = `<nav class="panel-links" aria-label="전체 메뉴">${menus.map(([name, action]) => `<a href="${link(action)}"><strong>${name}</strong></a>`).join('')}${catalog.categories.map(c => `<a href="${link('products2', { fid: c.id })}">${esc(c.name)}</a>`).join('')}</nav>`;
    if (type === 'member') panel.innerHTML = `<nav class="panel-links"><a href="${link('registered')}">${session.member ? esc(session.member.name) + ' 님' : '로그인 / 회원가입'}</a><a href="${link('profile')}">개인정보 수정</a><a href="${link('inquiry-record')}">견적 / 샘플 기록</a><a href="${link('contact-record')}">문의 기록</a>${session.member?.isAdmin ? `<a href="${link('admin')}">관리자</a>` : ''}${session.member ? '<button type="button" class="text-link" data-logout>로그아웃</button>' : ''}</nav>`;
    if (type === 'language') panel.innerHTML = `<div class="narrow container"><h2>Language</h2><p>현재 제공 언어: <strong>한국어</strong></p><button type="button" class="button" data-close-panel>한국어로 계속 보기</button></div>`;
  }
  function crumbs(items = []) { return `<div class="container"><nav class="breadcrumb" aria-label="현재 위치"><span><a href="${link()}">홈</a></span>${items.map(([name, href]) => `<span>${href ? `<a href="${href}">${esc(name)}</a>` : esc(name)}</span>`).join('')}</nav></div>`; }
  function shell(title, content, items = [[title]], intro = '', narrow = false) { document.title = `${title} | KSS`; return `${crumbs(items)}<section class="page"><div class="container ${narrow ? 'narrow' : ''}"><h1 class="page-title">${esc(title)}</h1>${intro ? `<p class="page-intro">${esc(intro)}</p>` : ''}${content}</div></section>`; }
  function familyCard(c) { return `<div class="family-cell"><a class="family-card" href="${link('products2', { fid: c.id })}"><h2>${esc(c.name)}</h2><div class="family-image">${photo(c.image, c.name)}</div></a></div>`; }
  function seriesCard(s) { return `<a class="series-card" href="${seriesUrl(s)}">${photo(s.image, s.name)}<h3>${esc(s.name)}</h3></a>`; }
  function empty(title, message = '', href = link('products1'), label = '제품 둘러보기') { return `<div class="empty-state"><h2>${esc(title)}</h2>${message ? `<p>${esc(message)}</p>` : ''}<a class="button" href="${href}">${esc(label)} ${icon('arrow')}</a></div>`; }
  function familyCrumbs(c, sub, s) { return [['제품정보', link('products1')], ...(c ? [[c.name, link('products2', { fid: c.id })]] : []), ...(sub ? [[sub.name, link('products3', { fid: c?.id || sub.categoryId, sid: sub.id })]] : []), ...(s ? [[s.name, seriesUrl(s)]] : [])]; }
  function renderHome() {
    document.title = 'KSS | 케이블 관리 전문가';
    const hero = catalog.homeImages.slice(0, 8); heroIndex = 0;
    const newest = catalog.series.filter(s => [790, 792, 765].includes(s.id));
    const featured = [...newest, ...catalog.series.filter(s => !newest.includes(s))].slice(0, 3);
    const application = catalog.homeImages.find(im => /Control Panel Assembly/i.test(im.alt)) || hero[0];
    $('#main').innerHTML = `<section class="hero" aria-label="KSS 메인 배너"><a href="${link('products1')}" id="hero-link"><picture><source id="hero-mobile" media="(max-width:480px)" srcset="${esc(hero[1]?.image || hero[0]?.image)}"><img id="hero-image" src="${esc(hero[0]?.image)}" alt="KSS 케이블 관리 제품" fetchpriority="high"></picture></a><button type="button" class="hero-arrow prev" data-hero-step="-1" aria-label="이전 배너">‹</button><button type="button" class="hero-arrow next" data-hero-step="1" aria-label="다음 배너">›</button><div class="hero-dots">${[0, 1, 2, 3].map(i => `<button type="button" data-hero-index="${i}" class="${i === 0 ? 'active' : ''}" aria-label="배너 ${i + 1}"></button>`).join('')}</div><div class="hero-caption"><strong>KSS</strong> Keep it Simple &amp; Safe.<br>케이블 관리의 새로운 기준.</div></section>
      <section class="section home-family"><div class="container"><h2 class="section-title">주요 제품</h2><div class="carousel"><div class="carousel-track">${catalog.categories.map(familyCard).join('')}</div></div><div class="center"><a class="pill" href="${link('products1')}">전체 제품 보기 ${icon('arrow')}</a></div></div></section>
      <section class="section"><div class="container"><h2 class="section-title">신제품 개발</h2>${photo(catalog.homeImages[27]?.image, 'KSS 신제품 개발', 'class="development-image"')}</div></section>
      <section class="section soft"><div class="container"><h2 class="section-title">신제품</h2><div class="new-grid">${featured.map(s => `<a class="new-card" href="${seriesUrl(s)}">${photo(s.image, s.name)}<div class="body"><h3>${esc(s.name)}</h3><p>${esc(category(s.categoryId)?.name)}</p></div><div class="stripe">제품정보 ${icon('arrow')}</div></a>`).join('')}</div></div></section>
      <section class="section"><div class="container application"><div><h2 class="section-title">산업 응용</h2><h3>Keep it Simple &amp; Safe</h3><p>다양한 제품과 규격으로 배선 정리와 케이블 보호를 지원합니다.</p><a class="pill" href="${link('products1')}">솔루션 살펴보기 ${icon('arrow')}</a></div>${photo(application?.image, '케이블 관리 솔루션')}</div></section>
      <section class="section soft"><div class="container"><h2 class="section-title">KSS 소개</h2><div class="value-grid">${[['01', '다양한 제품', '용도에 맞는 배선 자재'], ['02', '제품 규격', '비교하기 편리한 제품 정보'], ['03', '고객 서비스', '견적과 샘플을 한곳에서']].map(([n, t, d]) => `<div class="value-item"><div class="value-icon">${n}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></div></section>`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) heroTimer = setInterval(() => moveHero(1), 5000);
  }
  function moveHero(step, exact) { if (!$('#hero-image')) return; heroIndex = exact ?? (heroIndex + step + 4) % 4; const items = catalog.homeImages; $('#hero-image').src = items[heroIndex * 2]?.image || items[0]?.image; $('#hero-mobile').srcset = items[heroIndex * 2 + 1]?.image || items[0]?.image; $$('[data-hero-index]').forEach((b, i) => b.classList.toggle('active', i === heroIndex)); }
  function renderFamilies() { $('#main').innerHTML = shell('KSS 전체 제품', `<div class="family-grid">${catalog.categories.map(familyCard).join('')}</div>`, [['제품정보']], '제품 소개 텍스트 블록'); }
  function filters(c, subid = 0, keyword = '') { return `<div class="filter-box"><button class="filter-toggle" type="button" data-filter-toggle aria-expanded="false">검색 펼치기 +</button><form class="filter-form" id="category-filter" hidden><input type="hidden" name="fid" value="${c.id}"><label>제품 분류<select name="sid"><option value="">전체</option>${catalog.subcategories.filter(s => s.categoryId === c.id).map(s => `<option value="${s.id}" ${s.id === Number(subid) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label><label>키워드<input name="keyword" value="${esc(keyword)}" placeholder="시리즈 또는 품번"></label><button class="button">${icon('search')}검색</button></form></div>`; }
  function renderCategory(q) {
    const c = category(q.get('fid')); if (!c) { $('#main').innerHTML = shell('제품정보', empty('제품 분류를 찾을 수 없습니다.')); return; }
    const sid = Number(q.get('sid') || 0), keyword = (q.get('keyword') || '').trim().toLowerCase();
    let relevant = catalog.series.filter(s => s.categoryId === c.id && (!sid || s.subcategoryId === sid) && (!keyword || `${s.name} ${s.description}`.toLowerCase().includes(keyword)));
    const sub = subcategory(sid);
    let groups = catalog.subcategories.filter(s => s.categoryId === c.id && (!sid || s.id === sid));
    const ungrouped = [...new Set(relevant.map(s => s.subcategoryId))].filter(id => !groups.some(s => s.id === id));
    groups = [...groups, ...ungrouped.map(id => ({ id, name: '제품 시리즈', summary: '' }))];
    let content = `<h1 class="category-head">${esc(sub?.name || c.name)}</h1><p class="category-summary">${esc(sub?.summary || c.summary)}</p>${filters(c, sid, keyword)}`;
    if (sid) content += `<div class="series-grid">${relevant.map(seriesCard).join('')}</div>`;
    else content += groups.map(g => { const list = relevant.filter(s => s.subcategoryId === g.id); if (!list.length) return ''; return `<section class="sub-row"><div class="sub-info"><h2><a href="${link('products3', { fid: c.id, sid: g.id })}">${esc(g.name)}</a></h2><p>${esc(g.summary)}</p><a class="text-link" href="${link('products3', { fid: c.id, sid: g.id })}">제품 더보기 →</a></div><div class="series-track">${list.map(seriesCard).join('')}</div></section>`; }).join('');
    if (!relevant.length) content += empty('검색 조건에 맞는 제품이 없습니다.', '다른 검색어나 분류로 다시 찾아보세요.', link('products2', { fid: c.id }), '검색 초기화');
    document.title = `${sub?.name || c.name} | KSS`; $('#main').innerHTML = `${crumbs(familyCrumbs(c, sub))}<section class="page"><div class="container">${content}</div></section>`;
  }
  function gallery(s) { const images = [...new Set(s.gallery?.length ? s.gallery : [s.image])]; return `<div class="gallery"><button type="button" class="main-photo" data-zoom><img id="main-product-image" src="${esc(images[0] || 'images/placeholder.svg')}" alt="${esc(s.name)}"></button><div class="thumbs">${images.map((im, i) => `<button type="button" data-photo="${esc(im)}" class="${i ? '' : 'active'}" aria-label="제품 사진 ${i + 1}">${photo(im, s.name)}</button>`).join('')}</div></div>`; }
  function productTable(items) {
    if (!items.length) return empty('등록된 규격이 없습니다.', '필요한 규격은 문의 양식으로 요청해 주세요.', link('contact'), '제품 문의');
    const keys = [...new Set(items.flatMap(p => Object.keys(p.attributes)))];
    return `<div class="table-wrap"><table class="product-table"><thead><tr><th scope="col">모델</th>${keys.map(k => `<th scope="col">${esc(k)}</th>`).join('')}<th scope="col">샘플 요청</th><th scope="col">견적 요청</th></tr></thead><tbody>${items.map(p => `<tr data-spec-row="${esc(p.code.toLowerCase())}"><td class="code"><a href="${productUrl(p)}">${esc(p.code)}</a></td>${keys.map(k => `<td>${esc(p.attributes[k] || '—')}</td>`).join('')}<td><button type="button" class="button small outline" data-add="${p.id}" data-kind="sample">샘플 요청</button></td><td><button type="button" class="button small" data-add="${p.id}" data-kind="quote">견적에 추가</button></td></tr>`).join('')}</tbody></table></div>`;
  }
  function renderSeries(q) {
    const s = series(q.get('cid')); if (!s) { $('#main').innerHTML = shell('제품정보', empty('시리즈를 찾을 수 없습니다.')); return; }
    const c = category(s.categoryId), sub = subcategory(s.subcategoryId), items = catalog.products.filter(p => p.seriesId === s.id);
    const content = `<div class="gallery-layout">${gallery(s)}<div class="product-copy"><h1>${esc(s.name)}</h1><p>${esc(s.description)}</p><p>${esc(c?.name)} · ${esc(sub?.name || '제품 시리즈')}</p><p>제품의 규격을 비교하고 필요한 품목을 견적 또는 샘플 목록에 추가하세요.</p><div class="detail-links"><a href="#specifications">규격표 보기 ${icon('arrow')}</a><a href="downloads/product-catalog.csv" download>${icon('download')}제품 목록</a></div></div></div><div class="table-tools" id="specifications"><h2>제품 규격 <span class="muted">${items.length}개 모델</span></h2><input type="search" id="spec-search" placeholder="표에서 품번 찾기" aria-label="규격표 품번 검색"></div>${productTable(items)}<section class="section"><h2 class="category-head">관련 제품</h2><div class="series-track">${catalog.series.filter(other => other.categoryId === s.categoryId && other.id !== s.id).slice(0, 8).map(seriesCard).join('')}</div></section>`;
    document.title = `${s.name} | KSS`; $('#main').innerHTML = `${crumbs(familyCrumbs(c, sub, s))}<section class="page"><div class="container">${content}</div></section>`;
  }
  function renderProduct(q) {
    const p = product(q.get('id')); if (!p) { $('#main').innerHTML = shell('제품정보', empty('제품을 찾을 수 없습니다.')); return; }
    const s = series(p.seriesId), c = category(p.categoryId), sub = subcategory(p.subcategoryId);
    document.title = `${p.name} | KSS`;
    $('#main').innerHTML = `${crumbs([...familyCrumbs(c, sub, s), [p.code]])}<section class="page"><div class="container"><div class="gallery-layout">${gallery({ ...s, name: p.name, image: p.image, gallery: [p.image, ...(s?.gallery || [])] })}<div class="product-copy"><h1>${esc(p.name)}</h1><p><strong>모델 : ${esc(p.code)}</strong></p><p>${esc(p.description || `${c?.name || ''} 제품입니다. 아래 규격을 확인하고 용도에 맞는 제품을 선택하세요.`)}</p><div class="action-group"><button type="button" class="button green" data-add="${p.id}" data-kind="sample">샘플 요청</button><button type="button" class="button" data-add="${p.id}" data-kind="quote">${icon('cart')} 견적에 추가</button></div><div class="detail-links"><a href="downloads/product-catalog.csv" download>${icon('download')}제품 목록</a><a href="#specifications">규격 정보</a><button type="button" data-print>인쇄</button><button type="button" data-copy-link>링크 복사</button></div></div></div><nav class="spec-tabs"><a href="#specifications">제품 규격</a><a href="#related-products">관련 제품</a></nav><dl class="spec-list" id="specifications">${Object.entries({ '모델': p.code, ...p.attributes }).map(([k, v]) => `<div class="spec-pair"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><section class="section" id="related-products"><h2 class="category-head">관련 제품</h2><div class="series-track">${catalog.series.filter(other => other.categoryId === p.categoryId && other.id !== p.seriesId).slice(0, 8).map(seriesCard).join('')}</div></section></div></section>`;
  }
  function renderSearch(q) {
    const term = (q.get('searchkey') || '').trim(), needle = term.toLowerCase(), page = Math.max(1, Number(q.get('p') || 1));
    const products = term ? catalog.products.filter(p => `${p.code} ${p.name} ${category(p.categoryId)?.name || ''} ${Object.values(p.attributes).join(' ')}`.toLowerCase().includes(needle)) : [];
    const foundSeries = term ? catalog.series.filter(s => `${s.name} ${category(s.categoryId)?.name || ''}`.toLowerCase().includes(needle)) : [];
    const results = [...products.map(p => ({ title: p.name, description: p.code, image: p.image, href: productUrl(p) })), ...foundSeries.map(s => ({ title: s.name, description: category(s.categoryId)?.name, image: s.image, href: seriesUrl(s) }))];
    const pages = Math.ceil(results.length / 20); const current = Math.min(page, pages || 1);
    $('#main').innerHTML = shell('검색', `<div class="search-results"><form class="panel-search search-form"><input type="search" name="searchkey" value="${esc(term)}" placeholder="품번 또는 제품명" aria-label="검색어"><button class="button">${icon('search')}검색</button></form><p class="table-tools">키워드 <strong>${esc(term || '—')}</strong><span>${results.length}개 결과</span></p>${results.length ? results.slice((current - 1) * 20, current * 20).map(r => `<a class="search-result" href="${r.href}">${photo(r.image, r.title)}<div><h2>${esc(r.title)}</h2><p class="muted">${esc(r.description)}</p></div><span class="result-arrow">${icon('arrow')}</span></a>`).join('') : empty(term ? '검색 결과가 없습니다.' : '검색어를 입력해 주세요.', '품번, 제품명 또는 제품 분류로 검색할 수 있습니다.')}<nav class="pagination" aria-label="검색 결과 페이지">${Array.from({ length: Math.min(pages, 20) }, (_, i) => `<a href="${link('search', { searchkey: term, p: i + 1 })}" ${current === i + 1 ? 'class="active" aria-current="page"' : ''}>${i + 1}</a>`).join('')}</nav></div>`);
  }
  const field = (name, label, value = '', type = 'text', required = true, autocomplete = '') => `<label>${esc(label)}${required ? ' *' : ''}<input type="${type}" name="${name}" value="${esc(value)}" ${required ? 'required' : ''} maxlength="${type === 'email' ? 254 : type === 'password' ? 200 : 200}" ${type === 'password' ? 'minlength="8"' : ''} ${autocomplete ? `autocomplete="${autocomplete}"` : ''}></label>`;
  function memberNav(active) { return `<nav class="section-nav"><a class="${active === 'profile' ? 'active' : ''}" href="${link('profile')}">개인정보 수정</a><a class="${active === 'inquiry-record' ? 'active' : ''}" href="${link('inquiry-record')}">견적 / 샘플 기록</a><a class="${active === 'contact-record' ? 'active' : ''}" href="${link('contact-record')}">문의 기록</a>${session.member?.isAdmin ? `<a href="${link('admin')}">관리자</a>` : ''}${session.member ? '<button type="button" data-logout>로그아웃</button>' : ''}</nav>`; }
  function renderAccount(q, message = '') {
    if (session.member) { navigate(link('profile'), true); return; }
    $('#main').innerHTML = shell('회원센터', `${message ? `<p class="page-intro">${esc(message)}</p>` : ''}<div class="account-columns"><form id="login-form" class="form-card"><h2>로그인</h2><div class="form-grid">${field('email', '이메일', '', 'email', true, 'username')}${field('password', '비밀번호', '', 'password', true, 'current-password')}<label class="check-row"><input type="checkbox" name="remember">로그인 상태 유지</label></div><div class="form-actions"><button class="button">로그인</button></div><p class="muted center">테스트 계정은 프로젝트의 실행 안내서를 확인하세요.</p></form><form id="register-form" class="form-card"><h2>회원가입</h2><div class="form-grid">${field('email', '이메일', '', 'email', true, 'email')}${field('password', '비밀번호 (8자 이상)', '', 'password', true, 'new-password')}${field('company', '회사명', '', 'text', true, 'organization')}${field('name', '이름', '', 'text', true, 'name')}${field('phone', '전화', '', 'tel', false, 'tel')}<label class="check-row"><input type="checkbox" required>입력 정보 저장에 동의합니다. <a class="text-link" href="${link('privacy-policy')}">개인정보 처리 안내</a></label></div><div class="form-actions"><button class="button green">회원가입</button></div></form></div>`, [['회원센터']]);
  }
  function renderProfile(q) {
    if (!session.member) return renderAccount(q, '회원정보와 기록은 로그인 후 확인할 수 있습니다.');
    const m = session.member;
    $('#main').innerHTML = shell('회원센터', `${memberNav('profile')}<div class="profile-box"><form id="profile-form" class="form-card"><h2>개인정보 수정</h2><p class="muted">${esc(m.email)}</p><div class="form-grid">${field('name', '이름', m.name)}${field('company', '회사명', m.company)}${field('phone', '전화', m.phone, 'tel', false)}</div><div class="form-actions"><button class="button">변경 내용 저장</button></div></form></div>`);
  }
  function requestFields(m = {}) { return `${field('company', '회사명', m.company || '')}${field('name', '이름', m.name || '')}${field('email', '이메일', m.email || '', 'email')}${field('phone', '전화', m.phone || '', 'tel', false)}<label class="full">문의 내용<textarea name="message" maxlength="5000" rows="5" placeholder="필요한 수량, 용도와 요청 사항을 적어주세요."></textarea></label>`; }
  async function renderCart() {
    await refreshCart(); let content = '<p class="pages-notice">둘러보기용 목록입니다. 이 브라우저에만 저장되며 실제 견적·샘플 요청은 발송되지 않습니다.</p>';
    for (const [kind,title] of [['quote','견적 목록'],['sample','샘플 목록']]) {
      const list = cart.filter(i => i.kind === kind);
      content += `<section class="cart-section"><h2>${title} <span class="muted">${list.length}개 품목</span></h2>${list.length ? list.map(i => `<div class="cart-row">${photo(i.product.image,i.product.name)}<div><h3><a href="${productUrl(i.product)}">${esc(i.product.code)}</a></h3><span class="muted">${esc(i.product.name)}</span></div><label><span class="muted">수량</span><input type="number" value="${i.quantity}" min="1" max="999999" step="1" data-quantity="${i.productId}" data-kind="${kind}" aria-label="${esc(i.product.code)} 수량"></label><button type="button" class="button small danger remove-item" data-remove="${i.productId}" data-kind="${kind}">삭제</button></div>`).join('') : '<p class="muted">담긴 품목이 없습니다.</p>'}</section>`;
    }
    content += cart.length ? `<div class="form-actions"><a class="button outline" href="${link('products1')}">제품 더 담기</a><button type="button" class="button" data-export-cart>목록을 파일로 저장</button></div>` : empty('견적 / 샘플 목록이 비어 있습니다.','제품 규격표 또는 상세 화면에서 필요한 품목을 담아주세요.');
    $('#main').innerHTML = shell('견적 / 샘플',content);
  }
  function renderStaticNotice(title='회원 서비스') {
    $('#main').innerHTML = shell(title,empty('현재는 둘러보기용 사이트입니다.','회원가입·로그인·관리자·문의 서버 접수는 제공하지 않습니다. 제품 검색과 목록 담기·파일 저장을 이용할 수 있습니다.',link('products1'),'제품 둘러보기'));
  }
  function saveTextFile(filename,text,type='text/plain;charset=utf-8') {
    const blob = new Blob([text],{type}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  function exportCart() {
    const cell = value => { let s=String(value??''); if (/^[=+@-]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"'; };
    const rows=[['요청 구분','품번','제품명','수량'],...cart.map(i=>[i.kind==='sample'?'샘플':'견적',i.product.code,i.product.name,i.quantity])];
    saveTextFile('selected-products.csv','\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
  }
  function renderContact() {
    $('#main').innerHTML = shell('문의 내용 작성',`<p class="pages-notice">아래 내용은 기기에 텍스트 파일로 저장됩니다. 회사로 발송되거나 서버에 접수되지 않습니다.</p><form id="pages-contact-form" class="form-card"><h2>문의 초안</h2><div class="form-grid">${requestFields()}<p class="full muted">실제 고객 정보 대신 확인용 내용으로 체험해 주세요.</p></div><div class="form-actions"><button type="reset" class="button outline">초기화</button><button class="button">작성 내용을 파일로 저장</button></div></form>`,[['문의 안내']],'',true);
  }
  function inquiryCard(item, admin = false) {
    return `<article class="request-card"><div class="request-top"><h2>${esc(item.id)} · ${item.items.length ? '견적 / 샘플' : '일반 문의'}</h2><span class="badge ${item.status === '완료' ? 'complete' : ''}">${esc(item.status)}</span><span class="muted">${date(item.createdAt)}</span></div>${admin ? `<p><strong>${esc(item.company)}</strong> · ${esc(item.name)} · ${esc(item.email)} · ${esc(item.phone)}</p>` : ''}${item.items.length ? `<ul>${item.items.map(i => `<li>${i.kind === 'sample' ? '샘플' : '견적'} · ${esc(i.code)} · ${i.quantity.toLocaleString()}개</li>`).join('')}</ul>` : ''}${item.message ? `<div class="request-message">${esc(item.message)}</div>` : ''}${item.reply ? `<div class="request-reply"><strong>담당자 답변</strong><br>${esc(item.reply)}</div>` : ''}${admin ? `<form class="status-form" data-id="${esc(item.id)}"><select name="status" aria-label="처리 상태">${['접수', '처리중', '완료'].map(s => `<option ${item.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select><textarea name="reply" placeholder="회원에게 표시할 답변" maxlength="5000" aria-label="담당자 답변">${esc(item.reply)}</textarea><button class="button">저장</button></form>` : ''}</article>`;
  }
  async function renderRecords(action, q) { if (!session.member) return renderAccount(q, '기록을 보려면 로그인해 주세요.'); const all = await api('/inquiries'); const rows = all.filter(i => action === 'contact-record' ? !i.items.length : i.items.length); $('#main').innerHTML = shell('회원센터', `${memberNav(action)}${rows.length ? rows.map(i => inquiryCard(i)).join('') : empty('접수 기록이 없습니다.', '', link(action === 'contact-record' ? 'contact' : 'products1'), action === 'contact-record' ? '문의 작성' : '제품 둘러보기')}`); }
  async function renderAdmin(q) {
    if (!session.member) return renderAccount(q, '관리자 계정으로 로그인해 주세요.');
    if (!session.member.isAdmin) { $('#main').innerHTML = shell('관리자', empty('관리자 권한이 필요합니다.', '', link('profile'), '회원센터')); return; }
    const tab = q.get('tab') || 'inquiries';
    const toolbar = `<div class="admin-bar"><strong>콘텐츠 및 요청 관리</strong><span>${catalog.products.length}개 품번 · ${catalog.series.length}개 시리즈</span><a class="button small outline" href="downloads/product-catalog.csv" download>제품 CSV 내보내기</a></div><nav class="section-nav"><a class="${tab === 'inquiries' ? 'active' : ''}" href="${link('admin')}">접수 관리</a><a class="${tab === 'products' ? 'active' : ''}" href="${link('admin', { tab: 'products' })}">제품 편집</a><a href="${link('profile')}">회원센터</a></nav>`;
    let body;
    if (tab === 'products') {
      const term = (q.get('keyword') || '').toLowerCase(); const list = catalog.products.filter(p => `${p.code} ${p.name}`.toLowerCase().includes(term)).slice(0, 30);
      body = `<form id="admin-search" class="panel-search"><input name="keyword" value="${esc(q.get('keyword') || '')}" placeholder="편집할 품번 찾기" aria-label="편집할 품번"><button class="button">검색</button></form><p class="muted">검색 결과에서 최대 30개를 표시합니다.</p>${list.map(p => `<article class="request-card"><a class="text-link" href="${productUrl(p)}">제품 화면 보기 →</a><form class="admin-edit" data-product="${p.id}">${field('code', '품번', p.code)}${field('name', '제품명', p.name)}<button class="button">저장</button><textarea name="description" placeholder="제품 설명" maxlength="5000" aria-label="제품 설명">${esc(p.description)}</textarea></form></article>`).join('')}`;
    } else { const rows = await api('/admin/inquiries'); body = rows.length ? rows.map(i => inquiryCard(i, true)).join('') : empty('접수된 요청이 없습니다.', '문의 양식이나 견적 / 샘플 요청을 접수하면 이곳에 표시됩니다.', link('contact'), '문의 양식'); }
    $('#main').innerHTML = shell('관리자', toolbar + body);
  }
  function renderNews(action, q) {
    if (action === 'news-detail') { const n = catalog.news.find(n => n.id === Number(q.get('id'))); $('#main').innerHTML = shell(n?.title || '소식', `<article class="article narrow container">${n?.image ? photo(n.image, n.title, 'class="article-hero"') : ''}<p>${esc(n?.summary || '제품과 규격에 대한 자세한 정보는 제품정보에서 확인하세요.')}</p><a class="button" href="${link('news')}">목록으로</a></article>`); return; }
    if (action === 'news-products') { $('#main').innerHTML = shell('신제품', `<div class="series-grid">${catalog.series.filter(s => [790, 792, 765, 16].includes(s.id)).concat(catalog.series.slice(0, 8)).filter((s, i, a) => a.findIndex(x => x.id === s.id) === i).map(seriesCard).join('')}</div>`); return; }
    $('#main').innerHTML = shell('최신소식', `<nav class="section-nav"><a class="${!q.get('cid') ? 'active' : ''}" href="${link('news')}">전체</a><a class="${q.get('cid') === '2' ? 'active' : ''}" href="${link('news', { cid: 2 })}">제품 소식</a><a class="${q.get('cid') === '1' ? 'active' : ''}" href="${link('news', { cid: 1 })}">뉴스 센터</a></nav><div class="news-grid">${catalog.news.map(n => `<a class="news-card" href="${link('news-detail', { id: n.id })}">${photo(n.image, n.title)}<h2>${esc(n.title)}</h2><p>${esc(n.summary)}</p></a>`).join('')}</div>`);
  }
  function renderContent(action) {
    if (action === 'technical-date' || action === 'technology') { $('#main').innerHTML = shell(action === 'technical-date' ? '자료 다운로드' : '기술정보', `<div class="article"><p>제품별 규격은 시리즈 규격표와 개별 제품 상세에서 확인할 수 있습니다.</p><a class="download-row" href="downloads/product-catalog.csv" download><strong>제품 목록 · CSV</strong>${icon('download')}</a>${catalog.categories.map(c => `<a class="download-row" href="${link('products2', { fid: c.id })}"><span>${esc(c.name)} · 제품 규격</span>${icon('arrow')}</a>`).join('')}</div>`, [['기술정보']], '', true); return; }
    const info = {
      brand: ['브랜드 이념', 'Keep it Simple & Safe', '배선 정리와 케이블 보호를 위한 다양한 제품을 한곳에서 확인하세요.'],
      about: ['회사 소개', '케이블 관리 전문가 KSS', '케이블 타이, 덕트, 마커, 클램프와 다양한 배선 자재를 소개합니다.'],
      history: ['회사 연혁', '케이블 관리의 발전', '다양한 산업과 함께하는 제품 시리즈를 살펴보세요.'],
      global: ['글로벌 네트워크', '세계로 연결되는 솔루션', '제품 및 거래 관련 사항은 문의 양식을 통해 접수할 수 있습니다.'],
      location: ['사업장', '제품과 서비스를 연결합니다', '제품 상담과 견적, 샘플에 대한 문의를 남겨주세요.'],
      'traffic-control': ['오시는 길', '방문 및 상담 안내', '방문 관련 사항은 문의 양식으로 먼저 확인해 주세요.'],
      'privacy-policy': ['개인정보 처리 안내', '로컬 실행 데이터 안내', '이 사이트는 둘러보기용 정적 페이지입니다. 선택 품목은 이 브라우저에 저장되고, 문의 초안은 기기에 파일로 다운로드됩니다. 회원가입·서버 저장·이메일 발송을 제공하지 않습니다. GitHub Pages의 호스팅 접근 로그는 GitHub 정책에 따릅니다.'],
      'site-term': ['이용 안내', 'Reference Edition', '공개 화면의 디자인을 참고하여 새로 구현한 로컬 실행 프로젝트입니다. 제공되는 제품 데이터는 조사된 일부 규격이며 공식 거래나 주문 접수 서비스가 아닙니다.']
    }[action];
    if (!info) { $('#main').innerHTML = shell('페이지를 찾을 수 없습니다.', empty('요청한 페이지가 없습니다.')); return; }
    const [title, heading, text] = info;
    $('#main').innerHTML = shell(title, `<article class="article narrow container"><h2>${heading}</h2><p>${esc(text)}</p>${['privacy-policy', 'site-term'].includes(action) ? '' : `<div class="feature-block">${photo(catalog.categories[2]?.image, 'KSS 제품')}<div><h2>다양한 제품과 규격</h2><p>필요한 제품을 탐색하고 규격을 비교한 뒤 견적과 샘플을 요청하세요.</p><a class="pill" href="${link('products1')}">제품정보 ${icon('arrow')}</a></div></div><div class="action-group"><a class="button" href="${link('contact')}">문의 양식</a><a class="button outline" href="${link('products1')}">전체 제품</a></div>`}</article>`);
  }
  let renderId = 0;
  async function render() {
    clearInterval(heroTimer); closePanel(); const id = ++renderId; const q = new URLSearchParams(location.search); const action = q.get('action') || 'home';
    try {
      switch (action) {
        case 'home': renderHome(); break;
        case 'products1': renderFamilies(); break;
        case 'products2': case 'products3': renderCategory(q); break;
        case 'products3-1': renderSeries(q); break;
        case 'products4': renderProduct(q); break;
        case 'search': renderSearch(q); break;
        case 'registered': renderStaticNotice('회원센터'); break;
        case 'profile': renderStaticNotice('회원센터'); break;
        case 'inquiry-list': await renderCart(); break;
        case 'inquiry-record': case 'contact-record': renderStaticNotice('접수 기록 안내'); break;
        case 'admin': renderStaticNotice('운영 안내'); break;
        case 'news': case 'news-detail': case 'news-products': renderNews(action, q); break;
        default: renderContent(action);
      }
      if (id === renderId) $('#main').focus({ preventScroll: true });
    } catch (error) { if (id === renderId) $('#main').innerHTML = shell('처리 안내', empty(error.message, '잠시 후 새로고침해 주세요.', link('products1'))); }
  }
  function navigate(url, replace = false) { if (replace) history.replaceState({}, '', url); else history.pushState({}, '', url); window.scrollTo({ top: 0, behavior: 'instant' }); render(); }
  function formObject(form) { return Object.fromEntries(new FormData(form)); }
  async function busy(form, work) { const button = $('button[type="submit"],button:not([type])', form); if (button?.disabled) return; if (button) button.disabled = true; try { await work(); } catch (error) { toast(error.message, true); } finally { if (button) button.disabled = false; } }
  document.addEventListener('click', async event => {
    const target = event.target.closest('button,a'); if (!target) return;
    if (target.hasAttribute('data-panel')) { togglePanel(target.dataset.panel); return; }
    if (target.hasAttribute('data-close-panel')) { closePanel(); return; }
    if (target.hasAttribute('data-export-cart')) { exportCart(); return; }
    if (target.hasAttribute('data-top')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (target.hasAttribute('data-hero-step')) { clearInterval(heroTimer); moveHero(Number(target.dataset.heroStep)); return; }
    if (target.hasAttribute('data-hero-index')) { clearInterval(heroTimer); moveHero(0, Number(target.dataset.heroIndex)); return; }
    if (target.hasAttribute('data-filter-toggle')) { const el = $('#category-filter'); el.hidden = !el.hidden; target.textContent = el.hidden ? '검색 펼치기 +' : '검색 접기 −'; target.setAttribute('aria-expanded', String(!el.hidden)); return; }
    if (target.hasAttribute('data-photo')) { $('#main-product-image').src = target.dataset.photo; $$('.thumbs button').forEach(b => b.classList.toggle('active', b === target)); return; }
    if (target.hasAttribute('data-zoom')) { $('#zoom-image').src = $('#main-product-image').src; $('#image-dialog').showModal(); return; }
    if (target.hasAttribute('data-close-image')) { $('#image-dialog').close(); return; }
    if (target.hasAttribute('data-print')) { window.print(); return; }
    if (target.hasAttribute('data-copy-link')) { try { await navigator.clipboard.writeText(location.href); toast('제품 링크를 복사했습니다.'); } catch { toast('주소창의 링크를 복사해 주세요.'); } return; }
    if (target.hasAttribute('data-download')) { const value = $('#catalog-download').value; if (value) location.href = value; else toast('카탈로그를 선택해 주세요.'); return; }
    if (target.hasAttribute('data-logout')) { try { await api('/account/logout', {}); await refreshSession(); header(); navigate(link('registered')); toast('로그아웃했습니다.'); } catch (e) { toast(e.message, true); } return; }
    if (target.hasAttribute('data-add')) { if (cart.some(i => i.productId === Number(target.dataset.add) && i.kind === target.dataset.kind)) { toast('이미 추가된 제품입니다. 목록에서 수량을 변경할 수 있습니다.'); return; } target.disabled = true; try { await api('/cart', { productId: Number(target.dataset.add), kind: target.dataset.kind, quantity: 1 }); await refreshCart(); toast(`${target.dataset.kind === 'sample' ? '샘플' : '견적'} 목록에 추가했습니다.`); } catch (e) { toast(e.message, true); } finally { target.disabled = false; } return; }
    if (target.hasAttribute('data-remove')) { target.disabled = true; try { await api('/cart/remove', { productId: Number(target.dataset.remove), kind: target.dataset.kind, quantity: 1 }); await renderCart(); } catch (e) { target.disabled = false; toast(e.message, true); } return; }
    if (target.tagName === 'A' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) {
      const url = new URL(target.href, location.href);
      if (target.hasAttribute('download') || target.target === '_blank' || url.origin !== location.origin || url.pathname.startsWith(BASE_PATH + 'downloads/')) return;
      if (url.hash && url.pathname === location.pathname && url.search === location.search) return;
      if (url.pathname === BASE_PATH + 'index.html' || url.pathname === BASE_PATH) { event.preventDefault(); navigate(url.pathname + url.search + url.hash); }
    }
  });
  document.addEventListener('input', event => { if (event.target.id === 'spec-search') { const term = event.target.value.trim().toLowerCase(); $$('[data-spec-row]').forEach(tr => { tr.hidden = !tr.dataset.specRow.includes(term); }); } });
  document.addEventListener('change', async event => {
    const el = event.target; if (!el.hasAttribute('data-quantity')) return;
    const value = Number(el.value); if (!Number.isInteger(value) || value < 1 || value > 999999) { toast('수량은 1~999,999 사이의 정수로 입력해 주세요.', true); el.value = cart.find(i => i.productId === Number(el.dataset.quantity) && i.kind === el.dataset.kind)?.quantity || 1; return; }
    el.disabled = true; try { await api('/cart', { productId: Number(el.dataset.quantity), kind: el.dataset.kind, quantity: value }); await refreshCart(); toast('수량을 변경했습니다.'); } catch (e) { toast(e.message, true); } finally { el.disabled = false; }
  });
  document.addEventListener('submit', async event => {
    const form = event.target; event.preventDefault(); const data = formObject(form);
    if (form.id === 'pages-contact-form') { saveTextFile('contact-draft.txt', ['문의 초안 — 발송되지 않음',...Object.entries(data).map(([k,v])=>k+': '+v)].join('\n')); toast('문의 초안을 기기에 저장했습니다. 실제 발송은 하지 않았습니다.'); return; }
    if (form.classList.contains('search-form')) { navigate(link('search', { searchkey: String(data.searchkey || '').trim() })); return; }
    if (form.id === 'category-filter') { navigate(link(data.sid ? 'products3' : 'products2', { fid: data.fid, ...(data.sid ? { sid: data.sid } : {}), ...(data.keyword ? { keyword: data.keyword } : {}) })); return; }
    if (form.id === 'admin-search') { navigate(link('admin', { tab: 'products', keyword: data.keyword })); return; }
    await busy(form, async () => {
      if (form.id === 'login-form' || form.id === 'register-form') {
        await api(form.id === 'login-form' ? '/account/login' : '/account/register', { ...data, remember: data.remember === 'on' });
        await refreshSession(); header(); toast('로그인했습니다.'); const q = new URLSearchParams(location.search); navigate(link(q.get('hurtype') === 'inquiry-list' ? 'inquiry-list' : 'profile'));
      } else if (form.id === 'profile-form') { await api('/account/profile', data); await refreshSession(); header(); toast('회원정보를 저장했습니다.'); }
      else if (form.id === 'request-form') { const result = await api('/inquiries', data); await refreshCart(); navigate(link('inquiry-record')); toast(`요청이 접수되었습니다. ${result.id}`); }
      else if (form.id === 'contact-form') { data.message = `[${data.type}] [${data.industry}]\n${data.message}`; const result = await api('/contact', data); form.reset(); toast(`문의가 접수되었습니다. ${result.id}`); }
      else if (form.classList.contains('status-form')) { await api(`/admin/inquiries/${encodeURIComponent(form.dataset.id)}`, data); await renderAdmin(new URLSearchParams(location.search)); toast('처리 상태와 답변을 저장했습니다.'); }
      else if (form.classList.contains('admin-edit')) { await api(`/admin/products/${Number(form.dataset.product)}`, data); catalog = await api('/catalog'); toast('제품 정보를 저장했습니다.'); }
    });
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closePanel(); });
  window.addEventListener('popstate', render);
  window.addEventListener('pagehide', () => clearInterval(heroTimer));
  async function start() {
    try { [catalog] = await Promise.all([api('/catalog'), refreshSession()]); await refreshCart(); header(); footer(); await render(); }
    catch (error) { $('#main').innerHTML = `<section class="section"><div class="container"><h1>실행 정보를 불러올 수 없습니다.</h1><p>${esc(error.message)}</p><p>네트워크 연결을 확인하고 화면을 새로고침해 주세요.</p><button class="button" type="button" id="retry">다시 시도</button></div></section>`; $('#retry').addEventListener('click', () => location.reload()); }
  }
  start();
})();
