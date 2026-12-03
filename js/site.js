(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9Z"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
    light:'<path d="M9 18h6m-5 4h4M8.5 14a6 6 0 1 1 7 0c-1 1-1.5 2-1.5 4h-4c0-2-.5-3-1.5-4Z"/>',
    fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c-5-7 2-11 4-6 1 3-2 5-4 6Zm2 2c7-5 11 2 6 4-3 1-5-2-6-4Zm-2 2c5 7-2 11-4 6-1-3 2-5 4-6Zm-2-2C3 17-1 10 4 8c3-1 5 2 6 4Z"/>',
    shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    home:'<path d="m3 10 9-7 9 7v11h-6v-8H9v8H3V10Z"/>',
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.bolt}</svg>`;
  const company = {name:'모든전기(주)',representative:'최형민',business:'366-15-02450',phone:'0508-9597-1538',mobile:'010-8433-8164',email:'min980307@naver.com',address:'경기도 평택시 세교공원로 65'};
  const photo = (name, alt, extra='') => `<img src="images/company/${name}.${name === 'fan-room' ? 'svg' : 'jpg'}" alt="${esc(alt)}" ${extra}>`;
  const services = [
    {id:'wiring',icon:'bolt',name:'전기 배선 · 누전 점검',text:'자꾸 내려가는 차단기, 불편한 콘센트. 전기 배선 수리와 설치, 누전 문제를 상담합니다.',tags:'배선 수리 / 콘센트 / 누전 점검'},
    {id:'lighting',icon:'light',name:'조명 수리 · 설치',text:'꺼진 조명의 교체부터 공간에 맞는 새 조명까지. 전열·전등기구 교체와 신설을 도와드립니다.',tags:'조명 교체 / 전등기구 신설'},
    {id:'fan',icon:'fan',name:'환풍기 · 실링팬',text:'고장 난 환풍기 수리와 교체, 실링팬 설치. 설치할 공간과 제품을 함께 알려주세요.',tags:'환풍기 수리 / 실링팬 설치'},
    {id:'remodel',icon:'home',name:'리모델링 전기 시공',text:'집 전체 리모델링에 필요한 전기 배선과 조명 설치를 공간의 변화에 맞춰 상담합니다.',tags:'전체 배선 / 조명 계획 / 전기 설치'}
  ];
  const cases = [
    {id:'lighting-home',category:'조명',service:'lighting',image:'lighting-interior',title:'거실과 주방의 조명을 하나의 분위기로',scope:'주거 공간 · 조명 교체 구성',text:'거실과 주방 조명의 색온도와 배치를 함께 살펴보는 시공 구성 예시입니다.',steps:['기존 조명 위치와 사용 환경 확인','공간별 조명 교체 범위 상담','설치 후 점등과 스위치 동작 확인']},
    {id:'wiring-check',category:'전기 배선',service:'wiring',image:'electrical-panel',title:'사용 패턴에 맞춘 배선 점검과 정리',scope:'전기 설비 · 배선 점검 구성',text:'차단기와 배선의 상태를 확인하고 필요한 수리 범위를 정리하는 구성 예시입니다.',steps:['불편한 증상과 발생 시점 확인','현장 배선과 분전반 상태 점검','점검 결과에 따른 작업 범위 상담']},
    {id:'pendant-shop',category:'조명',service:'lighting',image:'pendant-light',title:'공간의 포인트가 되는 조명 설치',scope:'실내 공간 · 포인트 조명 구성',text:'사용 목적에 맞는 전등기구의 위치와 높이를 상담하는 조명 설치 예시입니다.',steps:['조명 제품과 설치 위치 확인','기존 전원 및 설치 조건 확인','고정 상태와 점등 상태 점검']},
    {id:'fan-home',category:'실링팬',service:'fan',image:'fan-room',title:'생활 공간에 맞는 실링팬 설치',scope:'주거 공간 · 실링팬 설치 구성',text:'천장 높이와 고정 조건, 제품 규격을 먼저 확인하는 실링팬 설치 구성 예시입니다.',steps:['제품 규격과 천장 구조 확인','설치 조건 및 전원 연결 상담','고정 상태와 작동 상태 확인']},
    {id:'leak-check',category:'전기 배선',service:'wiring',image:'electrical-panel',title:'반복되는 차단기 작동, 원인부터 확인',scope:'전기 설비 · 누전 점검 구성',text:'차단기가 내려가는 증상을 듣고 점검 항목을 정리하는 상담·점검 구성 예시입니다.',steps:['증상과 사용하는 전기기구 확인','현장 점검 후 원인 범위 확인','필요한 수리 및 후속 관리 상담']},
    {id:'remodel-home',category:'리모델링',service:'remodel',image:'lighting-interior',title:'새로운 공간을 위한 배선과 조명 계획',scope:'주거 공간 · 리모델링 전기 구성',text:'집 전체 리모델링 일정에 맞춰 배선과 조명 설치를 함께 계획하는 예시입니다.',steps:['평면 구성과 사용 목적 상담','배선·스위치·조명 위치 협의','공정에 맞춘 작업 일정 조율']}
  ];
  let activeFilter='전체';
  const quoteLink = service => `#/quote${service ? '?service='+encodeURIComponent(service) : ''}`;
  const button = (text, href, style='primary') => `<a class="button ${style}" href="${href}">${text}</a>`;
  function toast(text) { $('#toast').textContent=text; $('#toast').classList.add('show'); clearTimeout(toast.timer); toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3500); }
  function header(route) {
    $('#header').innerHTML=`<div class="container header-inner"><a class="brand" href="#/" aria-label="모든전기(주) 홈"><img src="images/modeun-logo.svg?v=logo-20261203" width="222" height="60" alt="모든전기(주)"></a><nav class="desktop-nav" aria-label="주 메뉴">${[['company','회사 소개'],['quote','견적 문의'],['projects','시공 사례']].map(([r,n])=>`<a href="#/${r}" ${r===route?'aria-current="page"':''}>${n}</a>`).join('')}</nav><a class="header-call" href="tel:050895971538" aria-label="전화 상담 0508-9597-1538">${icon('phone')}<span>전화 상담</span></a><button class="menu-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button></div><nav id="mobile-menu" class="mobile-menu" aria-label="모바일 메뉴" hidden><a href="#/company">회사 소개</a><a href="#/quote">견적 문의</a><a href="#/projects">시공 사례</a></nav>`;
  }
  function footer() {
    $('#footer').innerHTML=`<div class="container"><div class="footer-top"><a href="#/" class="footer-brand"><img src="images/modeun-logo-footer.svg?v=logo-20261203" alt="모든전기(주)" width="222" height="60"></a><p>고객님이 원하는 요청을<br>함께 해결하는 모든전기입니다.</p><nav aria-label="하단 메뉴"><a href="#/company">회사 소개</a><a href="#/quote">견적 문의</a><a href="#/projects">시공 사례</a></nav></div><div class="footer-bottom"><div><p>모든전기(주) <span>대표 ${company.representative}</span> <span>사업자등록번호 ${company.business}</span></p><p>${company.address} <span><a href="tel:050895971538">${company.phone}</a></span> <span><a href="mailto:${company.email}">${company.email}</a></span></p><small>© ${new Date().getFullYear()} MODEUN ELECTRIC. All rights reserved.</small></div><button type="button" class="text-button" data-privacy>개인정보 안내</button></div></div>`;
  }
  function servicesSection() {
    return `<section class="section services-section"><div class="container"><div class="section-head"><div><p class="eyebrow">OUR SERVICES</p><h2>전기가 필요한 모든 순간,<br>모든전기가 함께합니다.</h2></div><p class="section-description">작은 수리부터 새로운 설치까지.<br>지금 필요한 작업을 선택해 상담해 주세요.</p></div><ol class="service-list">${services.map((s,i)=>`<li><a class="service-row" href="${quoteLink(s.id)}"><span class="service-num">0${i+1}</span><div><h3>${s.name}</h3><p>${s.text}</p><small>${s.tags}</small></div><b>이 작업으로 문의 <span aria-hidden="true">→</span></b></a></li>`).join('')}</ol></div></section>`;
  }
  function caseCard(c) {return `<button type="button" class="project-card" data-case="${c.id}"><div class="project-image">${photo(c.image,c.title+' — 시공 구성 예시','loading="lazy"')}<span class="sample-tag">시공 예시</span><span class="image-plus" aria-hidden="true">+</span></div><div class="project-text"><span class="category-label">${c.category}</span><h3>${c.title}</h3><p>${c.scope}</p></div></button>`;}
  function cta() {return `<section class="contact-band"><div class="container"><div><p class="eyebrow">LET’S TALK</p><h2>어떤 전기 문제가 있으신가요?</h2><p>말로 설명하기 어려운 증상도 편하게 상담해 주세요.</p></div><div>${button('무료 방문 견적 문의','#/quote','white')}<a class="band-phone" href="tel:050895971538">${icon('phone')}${company.phone}</a></div></div></section>`;}
  function home() {
    return `<section class="home-hero"><div class="hero-copy"><span class="availability"><i class="live-dot"></i>24시간 상담 · 연중무휴</span><p class="eyebrow">MODEUN ELECTRIC · PYEONGTAEK</p><h1>일상의 전기,<br>모든 순간 <em>든든하게.</em></h1><p class="hero-description">전기 수리부터 조명, 배선, 실링팬 설치까지.<br>불편했던 전기 문제, 모든전기와 상의하세요.</p><div class="hero-actions">${button('무료 방문 견적 문의','#/quote')}${button('시공 사례 살펴보기','#/projects','outline')}</div><div class="hero-contact">${icon('phone')}<a href="tel:050895971538">${company.phone}</a><span>평택 세교동 기반 전기 시공·수리</span></div></div><div class="hero-visual"><div id="hero-figure" class="hero-figure"></div><div class="hero-note">작은 불편부터<br><strong>공간의 새로운 시작까지.</strong><span>REPAIR · LIGHTING · ELECTRICAL WORK</span></div></div></section><div class="promise-strip"><div class="container"><span>${icon('clock')}24시간 출장 상담</span><span>${icon('pin')}무료 방문 견적</span><span>${icon('bolt')}수리부터 설치까지</span></div></div><section class="intro-section"><div class="container intro-grid"><p class="eyebrow">ABOUT MODEUN</p><div><h2>고객님이 원하시는 요청을<br>이루어드릴 수 있는 모든전기입니다.</h2><p>전열·전등기구 교체와 신설, 누전 문제 해결, 조명과 배선 설치.<br>집과 일터에서 마주하는 전기 문제를 함께 살피고 필요한 작업을 상담합니다.</p><a class="text-link" href="#/company">모든전기 알아보기</a></div></div></section>${servicesSection()}<section class="section"><div class="container"><div class="section-head"><div><p class="eyebrow">PROJECTS</p><h2>공간에 맞는 시공,<br>이렇게 함께합니다.</h2></div><a class="text-link" href="#/projects">시공 사례 전체 보기</a></div><p class="sample-notice">아래는 상담을 돕기 위한 목업 사례입니다. 사진과 내용은 실제 시공 실적이 아닙니다.</p><div class="projects-grid">${cases.slice(0,3).map(caseCard).join('')}</div></div></section><section class="section process-section"><div class="container"><div class="section-head"><div><p class="eyebrow">HOW WE WORK</p><h2>문의부터 시공까지,<br>차근차근 함께.</h2></div><p class="section-description">작업 범위와 일정은 현장 상태를 확인하고<br>상담을 통해 결정합니다.</p></div><ol class="process-list">${[['01','문의·상담','증상과 필요한 작업, 시공 지역을 알려주세요.'],['02','방문·견적','일정을 협의한 뒤 현장을 살피고 무료로 견적을 안내합니다.'],['03','시공 진행','작업 내용과 비용을 확인한 후 일정을 조율합니다.'],['04','작동 확인','설치·수리 후 작동 상태와 사용 시 참고할 점을 확인합니다.']].map(([n,t,d])=>`<li><span>${n}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>${cta()}`;
  }
  function pageHead(key,english,title,description) {return `<section class="page-heading banner-${key}"><div class="container"><p class="eyebrow">${english}</p><h1>${title}</h1><p>${description}</p></div></section>`;}
  function about() {
    return `${pageHead('company','ABOUT US','고객의 일상에,<br>든든한 전기를 더합니다.','평택 세교동에서 전기 수리·설치·조명 시공을 상담하는 모든전기(주)입니다.')}<section class="section company-story"><div class="container story-grid"><div class="story-image">${photo('electrical-panel','전기 배선과 분전반 구성 참고 이미지')}<span class="photo-caption">전기 설비 참고 이미지</span></div><div><span class="availability"><i class="live-dot"></i>24시간 영업 · 연중무휴</span><h2>모든 전기 문제,<br>먼저 이야기를 듣겠습니다.</h2><p>“고객님이 원하시는 요청을 모두 이루어드릴 수 있는 모든전기입니다.”</p><p>전기 배선과 조명 수리, 전열·전등기구 교체 및 신설, 누전 문제 해결부터 환풍기와 실링팬 설치, 집 전체 리모델링 전기 시공까지 상담합니다.</p><p>증상과 현장 조건을 확인하고, 필요한 작업과 견적을 함께 안내하겠습니다.</p>${button('견적 문의하기','#/quote')}</div></div></section>${servicesSection()}<section class="section company-info"><div class="container"><div class="section-head"><div><p class="eyebrow">COMPANY INFORMATION</p><h2>모든전기를 소개합니다.</h2></div></div><div class="company-info-grid"><dl class="info-table"><div><dt>기업명</dt><dd>모든전기(주)</dd></div><div><dt>사업자등록 상호</dt><dd>모든전기</dd></div><div><dt>대표자</dt><dd>${company.representative}</dd></div><div><dt>사업자등록번호</dt><dd>${company.business}</dd></div><div><dt>소재지</dt><dd>${company.address}</dd></div><div><dt>상담 시간</dt><dd>24시간 · 연중무휴</dd></div></dl><div class="contact-info-card"><span class="round-icon">${icon('phone')}</span><h3>편하신 방법으로 연락 주세요.</h3><a class="large-phone" href="tel:050895971538">${company.phone}</a><div><span>담당자 연락처</span><a href="tel:01084338164">${company.mobile}</a></div><div><span>이메일</span><a href="mailto:${company.email}">${company.email}</a></div><p>출장 가능 지역과 방문 일정은 전화 또는 이메일로 확인해 주세요.</p></div></div></div></section>${cta()}`;
  }
  function projects() {
    return `${pageHead('projects','PROJECTS','공간을 바꾸는 전기,<br>시공 사례로 살펴보세요.','전기 배선부터 조명·실링팬까지, 필요한 작업의 구성을 확인해 보세요.')}<section class="section projects-page"><div class="container"><div class="notice-box">${icon('shield')}<div><strong>현재 등록된 사례는 모두 목업 데이터입니다.</strong><p>실제 시공 장소·사진·실적이 아닌 작업 구성 예시입니다. 실제 시공 자료가 준비되면 교체할 예정입니다.</p></div></div><div class="filter-row" role="group" aria-label="시공 사례 분류">${['전체','전기 배선','조명','실링팬','리모델링'].map(f=>`<button type="button" data-filter="${f}" aria-pressed="${f===activeFilter}">${f}</button>`).join('')}<span id="case-count">총 ${cases.length}개의 예시</span></div><div class="projects-grid" id="case-grid">${cases.map(caseCard).join('')}</div></div></section>${cta()}`;
  }
  function quote(service) {
    return `${pageHead('quote','CONTACT & QUOTATION','필요한 전기 작업,<br>편하게 말씀해 주세요.','무료 방문 견적 · 24시간 출장 상담 · 연중무휴')}<section class="section quote-section"><div class="container quote-grid"><aside class="quote-aside"><p class="eyebrow">TALK TO US</p><h2>전화가 가장 빠릅니다.</h2><p>증상과 시공 지역을 알려주시면<br>상담과 방문 일정을 안내하겠습니다.</p><a class="quote-phone" href="tel:050895971538">${icon('phone')}${company.phone}</a><div class="contact-lines"><p>담당자 연락처 <a href="tel:01084338164">${company.mobile}</a></p><p>이메일 <a href="mailto:${company.email}">${company.email}</a></p><p>소재지 <span>${company.address}</span></p></div><div class="quote-tips"><h3>문의 전, 이 내용을 준비해 주세요.</h3><ul><li>어떤 증상이 언제부터 생겼는지</li><li>설치할 제품과 필요한 작업</li><li>방문할 지역과 희망 일정</li></ul><p>제품 사진이나 현장 사진이 있다면 이메일에 직접 첨부해 주세요.</p></div></aside><div class="quote-form-wrap"><div class="form-heading"><h2>견적 문의 내용 작성</h2><p>작성 후 이메일로 문의하거나 내용을 복사해 전달할 수 있습니다.</p></div><form id="quote-form"><fieldset class="service-choices"><legend>어떤 작업이 필요하신가요? <span>필수</span></legend><div>${[...services,{id:'other',name:'기타 전기 상담'}].map((s,i)=>`<label><input type="radio" name="service" value="${s.id}" ${s.id===service||(!service&&i===0)?'checked':''} required><span>${s.name}</span></label>`).join('')}</div></fieldset><div class="form-grid"><label>성함 <span>필수</span><input name="name" autocomplete="name" placeholder="성함을 입력해 주세요" maxlength="60" required></label><label>연락처 <span>필수</span><input name="phone" type="tel" autocomplete="tel" placeholder="010-0000-0000" maxlength="24" required></label><label>시공 지역 <span>필수</span><input name="region" placeholder="예: 평택시 세교동" maxlength="100" required></label><label>희망 일정 <small>선택</small><input name="schedule" placeholder="예: 평일 오후, 일정 협의" maxlength="100"></label><label class="full">상세 문의 <span>필수</span><textarea name="message" rows="5" placeholder="증상, 설치할 제품, 필요한 작업 등을 알려주세요." maxlength="2000" required></textarea></label></div><div class="form-privacy"><p>입력 내용은 사이트 서버에 저장되지 않습니다. 이메일 버튼을 누르면 내용이 메일 앱에 전달되며, <strong>메일 앱에서 직접 보내야 문의가 발송됩니다.</strong></p><button class="text-button" type="button" data-privacy>문의 정보 이용 안내</button></div><div class="form-actions"><button class="button outline" type="button" data-copy-quote>${icon('copy')}문의 내용 복사</button><button class="button primary" type="submit">${icon('mail')}이메일로 문의</button></div><p id="form-status" class="form-status" role="status" aria-live="polite"></p><div id="copy-fallback" hidden><label>아래 내용을 선택해 직접 복사할 수 있습니다.<textarea id="quote-preview" rows="8" readonly></textarea></label></div></form></div></div></section><section class="section faq-section"><div class="container faq-grid"><div><p class="eyebrow">FAQ</p><h2>문의 전에<br>자주 묻는 질문.</h2></div><div>${[['방문 견적은 무료인가요?','무료 방문 견적이 가능합니다. 방문 가능 지역과 일정, 작업 범위는 상담 시 확인해 주세요.'],['야간이나 주말에도 문의할 수 있나요?','24시간·연중무휴로 상담합니다. 실제 출장 가능 시간과 일정은 전화로 협의해 주세요.'],['정확한 시공 비용을 미리 알 수 있나요?','현장 상태, 설치할 제품과 작업 범위에 따라 달라집니다. 증상을 알려주시면 상담 후 방문 견적을 안내합니다.'],['문의 내용을 작성하면 바로 접수되나요?','이 페이지에서는 문의를 자동 접수하지 않습니다. 작성한 내용을 복사해 전달하거나, 이메일 버튼으로 메일 앱을 열고 직접 발송해 주세요.']].map(([q,a])=>`<details><summary>${q}<span aria-hidden="true">+</span></summary><p>${a}</p></details>`).join('')}</div></div></section>`;
  }
  let heroFigure=null, revealer=null;
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  function animate() {
    revealer?.disconnect();
    if(!calm.matches&&'IntersectionObserver' in window){
      // Reveal only what starts below the fold, so the first screen never animates in.
      const items=[...document.querySelectorAll('#main .section-head, #main .service-list>li, #main .projects-grid>*, #main .process-list>li, #main .story-grid>*, #main .contact-band .container>*')];
      const below=items.filter(el=>el.getBoundingClientRect().top>innerHeight);
      // Hide again only once an item drops back below the viewport, so it replays on the next scroll down without flickering above.
      revealer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)e.target.classList.add('is-visible');else if(e.boundingClientRect.top>0)e.target.classList.remove('is-visible');}},{rootMargin:'0px 0px -8% 0px'});
      for(const el of below){el.classList.add('reveal');el.style.transitionDelay=`${[...el.parentNode.children].indexOf(el)%4*70}ms`;revealer.observe(el);}
    }
    const host=$('#hero-figure');
    if(host) import('./vendor/hairline.js').then(({plug})=>{
      if(!host.isConnected)return;
      const figure=plug(host,{play:true,intensity:.75,theme:'light',label:'콘센트를 향해 플러그가 올라가는 선 그림. 마우스를 움직이면 플러그가 따라 움직입니다.'});
      heroFigure=figure;
      // Autoplay stays under 5 seconds, then rests until the pointer arrives.
      setTimeout(()=>{if(heroFigure===figure)figure.update({play:false});},5000);
    }).catch(()=>{});
  }
  function render() {
    const hash=location.hash.slice(1)||'/'; const [path,query]=hash.split('?'); const route=path.replace(/^\//,'').replace(/\/$/,'');
    const current=['','company','quote','projects'].includes(route)?route:'';
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    activeFilter='전체'; header(current); footer();
    const titles={company:'회사 소개',quote:'견적 문의',projects:'시공 사례'};
    document.title=`${titles[current]||'평택 전기 수리·조명 시공'} | 모든전기(주)`;
    const requested=new URLSearchParams(query).get('service');const service=[...services.map(s=>s.id),'other'].includes(requested)?requested:null;
    heroFigure?.destroy();heroFigure=null;
    $('#main').innerHTML=current==='company'?about():current==='quote'?quote(service):current==='projects'?projects():home();
    window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});animate();
  }
  function showCase(id) {
    const c=cases.find(x=>x.id===id); if(!c)return;
    $('#case-dialog').innerHTML=`<button class="dialog-close" type="button" data-close-dialog aria-label="시공 사례 닫기">×</button>${photo(c.image,c.title+' — 참고 이미지')}<div class="case-detail"><span class="category-label">${c.category} · 목업 사례</span><h2 id="case-dialog-title">${c.title}</h2><p>${c.text}</p><h3>작업 구성 예시</h3><ul>${c.steps.map(s=>`<li>${icon('check')}${s}</li>`).join('')}</ul><p class="sample-notice">실제 시공 실적이 아닙니다. 현장 조건에 따라 작업 내용은 달라집니다.</p>${button('이 작업으로 견적 문의',quoteLink(c.service))}</div>`;
    $('#case-dialog').showModal();
  }
  function quoteText(form) {
    const d=new FormData(form); const service=services.find(s=>s.id===d.get('service'))?.name || '기타 전기 상담';
    return `[모든전기 견적 문의]\n\n작업: ${service}\n성함: ${d.get('name').trim()}\n연락처: ${d.get('phone').trim()}\n시공 지역: ${d.get('region').trim()}\n희망 일정: ${d.get('schedule').trim()||'일정 협의'}\n\n문의 내용\n${d.get('message').trim()}`;
  }
  function validQuote(form) {
    if(!form.reportValidity())return false;
    for(const name of ['name','region','message']) { const el=form.elements.namedItem(name); el.setCustomValidity(el.value.trim()?'':'내용을 입력해 주세요.'); if(!el.reportValidity())return false; }
    const phone=form.elements.namedItem('phone'); phone.setCustomValidity(/^[+0-9 ()\-.]{8,24}$/.test(phone.value.trim()) && phone.value.replace(/\D/g,'').length>=8 ? '' : '연락 가능한 전화번호를 입력해 주세요.');
    return phone.reportValidity();
  }
  document.addEventListener('input',e=>{ if(e.target.matches('#quote-form input,#quote-form textarea'))e.target.setCustomValidity(''); });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='quote-form')return;e.preventDefault();const form=e.target;if(!validQuote(form))return;
    const text=quoteText(form); const service=services.find(s=>s.id===new FormData(form).get('service'))?.name||'기타 전기 상담';
    const url=`mailto:${company.email}?subject=${encodeURIComponent('[견적 문의] '+service)}&body=${encodeURIComponent(text)}`;
    $('#quote-preview').value=text;$('#copy-fallback').hidden=false;
    $('#form-status').textContent='메일 앱에서 내용을 확인하고 직접 발송해 주세요. 앱이 열리지 않으면 문의 내용을 복사해 위 이메일 주소로 보내주세요.';
    location.href=url;
  });
  document.addEventListener('click',async e=>{
    const target=e.target.closest('button,a');if(!target)return;
    if(target.matches('.skip-link')) {e.preventDefault();$('#main').focus();$('#main').scrollIntoView({block:'start'});return;}
    if(target.matches('.menu-toggle')) {const expanded=target.getAttribute('aria-expanded')==='true';target.setAttribute('aria-expanded',String(!expanded));target.setAttribute('aria-label',expanded?'메뉴 열기':'메뉴 닫기');$('#mobile-menu').hidden=expanded;}
    if(target.hasAttribute('data-case'))showCase(target.dataset.case);
    if(target.hasAttribute('data-close-dialog'))target.closest('dialog').close();
    if(target.hasAttribute('data-privacy'))$('#privacy-dialog').showModal();
    if(target.hasAttribute('data-filter')) {activeFilter=target.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===activeFilter)));const filtered=cases.filter(c=>activeFilter==='전체'||c.category===activeFilter);$('#case-grid').innerHTML=filtered.map(caseCard).join('');$('#case-count').textContent=`총 ${filtered.length}개의 예시`;}
    if(target.hasAttribute('data-copy-quote')) {const form=$('#quote-form');if(!validQuote(form))return;const text=quoteText(form);try{await navigator.clipboard.writeText(text);$('#form-status').textContent='문의 내용을 복사했습니다. 이메일이나 사용하시는 메신저에 붙여넣어 전달해 주세요. 아직 발송되지는 않았습니다.';toast('문의 내용을 복사했습니다.');}catch{$('#quote-preview').value=text;$('#copy-fallback').hidden=false;$('#quote-preview').focus();$('#quote-preview').select();$('#form-status').textContent='자동 복사가 제한되어 있습니다. 아래 내용을 선택해 직접 복사해 주세요.';}}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#mobile-menu')&&!$('#mobile-menu').hidden){$('#mobile-menu').hidden=true;$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').setAttribute('aria-label','메뉴 열기');}});
  for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
  window.addEventListener('hashchange',render);render();
})();
