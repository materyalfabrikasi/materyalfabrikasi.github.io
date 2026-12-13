'use strict';

function createReader(byId) {
  const titles = [
    'Kapak', 'Türkiye’de Bir Gün', 'Okulun Kapısında', 'Öğretmenle Tanışma',
    'Teneffüs Zamanı', 'Mendil Kapmaca', 'Öğretmenler Günü', 'Kitabın sonu'
  ];
  const files = ['kapak', '1', '2', '3', '4', '5', '6'];
  const questionAfter = 4;
  const lastPage = titles.length - 1;
  const screen = byId('book-screen');
  const mount = byId('reader-book');
  const previous = byId('reader-prev');
  const next = byId('reader-next');
  const choosePage = byId('reader-page');
  const listen = byId('reader-audio');
  const zoom = byId('reader-zoom');
  const narration = byId('reader-narration');
  const question = byId('reading-check');
  const magnifiedPage = byId('reader-enlarge');
  const zoomPart = byId('reader-zoom-part');
  const zoomSheet = byId('reader-zoom-sheet');
  const status = byId('reader-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let book;
  let page = 0;
  let narrationPage;
  let questionAnswered = false;
  let active = false;

  function makeLeaf(file, side) {
    const leaf = document.createElement('div');
    leaf.className = 'reader-leaf ' + side;
    if (side === 'cover') leaf.dataset.density = 'hard';
    const picture = document.createElement('div');
    picture.className = 'reader-picture';
    picture.style.backgroundImage = 'url("kitap/' + file + '.png")';
    leaf.append(picture);
    mount.append(leaf);
    return leaf;
  }

  function makeBackCover() {
    const leaf = document.createElement('div');
    leaf.className = 'reader-leaf cover reader-back-cover';
    leaf.dataset.density = 'hard';
    const logo = document.createElement('img');
    logo.src = 'kitap/1.svg';
    logo.alt = 'Kurum logosu';
    const message = document.createElement('strong');
    message.textContent = 'Tebrikler, kitabı bitirdin!';
    const layout = document.createElement('div');
    layout.className = 'reader-back-layout';
    layout.append(logo, message);
    leaf.append(layout);
    mount.append(leaf);
    return leaf;
  }

  function refreshAudioButton() {
    listen.disabled = page === lastPage;
    listen.querySelector('span').textContent = narration.paused ? 'Dinle' : 'Durdur';
  }

  function playNarration() {
    if (!active || question.open || page === lastPage) return;
    narration.play().catch(() => {
      refreshAudioButton();
    });
  }

  function syncAudio(autoplay) {
    if (narrationPage === page) return;
    narration.pause();
    narrationPage = page;
    if (files[page]) {
      narration.src = 'kitap/' + files[page] + '.wav';
      if (autoplay) playNarration();
    } else {
      narration.removeAttribute('src');
      narration.load();
    }
    refreshAudioButton();
  }

  function sync(raw) {
    const previousPage = page;
    page = Math.ceil(raw / 2);
    choosePage.value = String(page);
    previous.disabled = page === 0;
    next.disabled = page === lastPage;
    zoom.disabled = page === lastPage;
    status.textContent = page > 0 && page < lastPage
      ? page + ' / 6 · ' + titles[page]
      : titles[page];

    if (!active || question.open) return;
    if (!questionAnswered && page > questionAfter) {
      narration.pause();
      question.showModal();
      byId('check-title').focus({ preventScroll: true });
      return;
    }

    syncAudio(true);
    if (page === lastPage && previousPage !== lastPage) celebrateBookEnd();
  }

  function rawPage(index) {
    return index === 0 ? 0 : index * 2 - 1;
  }

  function turn(index) {
    book.turnToPage(rawPage(index));
  }

  function flip(direction) {
    const index = page + direction;
    if (index < 0 || index > lastPage) return;
    if (reducedMotion.matches) turn(index);
    else if (direction < 0) book.flipPrev('bottom');
    else book.flipNext('bottom');
  }

  function buildBook() {
    const leaves = [makeLeaf('kapak', 'cover')];
    for (const file of files.slice(1)) {
      leaves.push(makeLeaf(file, 'left'), makeLeaf(file, 'right'));
    }
    leaves.push(makeBackCover());
    book = new St.PageFlip(mount, {
      width: 384,
      height: 512,
      size: 'stretch',
      minWidth: 32,
      maxWidth: 900,
      minHeight: 42,
      maxHeight: 1200,
      showCover: true,
      usePortrait: false,
      autoSize: false,
      maxShadowOpacity: .45,
      flippingTime: reducedMotion.matches ? 1 : 620,
      mobileScrollSupport: false
    });
    book.on('flip', event => sync(event.data));
    book.on('init', event => sync(event.data.page));
    book.loadFromHTML(leaves);
    sync(0);
  }

  function open() {
    active = true;
    if (!book) buildBook();
    else book.update();
  }

  function close() {
    active = false;
    narration.pause();
    clearBookConfetti();
  }

  function returnToQuestionPage() {
    question.close();
    turn(questionAfter);
    next.focus({ preventScroll: true });
  }

  titles.forEach((title, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = index === 0 || index === lastPage ? title : index + '. sayfa';
    choosePage.append(option);
  });
  previous.addEventListener('click', () => flip(-1));
  next.addEventListener('click', () => flip(1));
  choosePage.addEventListener('change', () => turn(Number(choosePage.value)));
  listen.addEventListener('click', () => {
    if (narration.paused) playNarration();
    else narration.pause();
  });
  ['play', 'pause', 'ended', 'error'].forEach(name => narration.addEventListener(name, refreshAudioButton));
  byId('check-back').addEventListener('click', returnToQuestionPage);
  question.addEventListener('cancel', event => {
    event.preventDefault();
    returnToQuestionPage();
  });
  byId('check-continue').addEventListener('click', () => {
    questionAnswered = true;
    question.close();
    if (page !== questionAfter + 1) turn(questionAfter + 1);
    else syncAudio(true);
    next.focus({ preventScroll: true });
  });
  zoom.addEventListener('click', () => {
    const image = byId('reader-full-page');
    image.src = 'kitap/' + files[page] + '.png';
    image.alt = titles[page];
    byId('reader-enlarge-title').textContent = titles[page];
    byId('reader-zoom-options').hidden = page === 0;
    zoomPart.value = 'full';
    zoomSheet.dataset.part = 'full';
    magnifiedPage.showModal();
  });
  zoomPart.addEventListener('change', () => { zoomSheet.dataset.part = zoomPart.value; });
  byId('reader-zoom-close').addEventListener('click', () => magnifiedPage.close());
  screen.addEventListener('keydown', event => {
    if (question.open || magnifiedPage.open || event.target === choosePage) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      flip(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  return { open, close };
}
