/* =========================================================================
   Parcel Panic — курьер доставляет посылку через хаотичный город.
   Модели: KayKit City Builder Bits + Character Pack Adventurers (CC0).
   Город собирается из тайлов 2×2 (масштаб S), статичная геометрия
   объединяется в несколько мешей (быстро на телефонах).
   Машины ездят по полосам и слушаются светофоров. Сбили — посылка летит.
   Посылку переехала машина или она упала в люк — проигрыш.
   ========================================================================= */
(function () {
  'use strict';
  const T = window.THREE;
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = 'delivery_city_v1';

  // ---- Языки ----
  const TEXTS = {
    en: { level: 'Level', loading: 'Loading…', play: 'Play!', intro: 'Deliver the parcel across the crazy city! Watch out for cars and open manholes.',
      ctrl: 'PC: WASD — move · Space — jump · Q/E — camera · Mobile: joystick + button', menuBtn: '☰ Menu', dropped: 'Parcel dropped! Pick it up!', cont: 'Continue (watch ad)',
      next: 'Next delivery ▶', retry: 'Retry', paused: 'Paused', resume: 'Resume', restart: 'Restart level', rotate: 'Rotate your device',
      delivered: 'Delivered!', crushed: 'Parcel crushed!', crushedText: 'A car ran over your parcel…', fell: 'Parcel lost!', fellText: 'Your parcel fell into a manhole…',
      double: 'Double coins (watch ad)', winText: (c, t) => 'Coins: +' + c + ' · Time: ' + t + 's',
      ctrlPc: '⌨️ WASD — move · Space — jump · Q/E or mouse drag — camera · P — pause', ctrlTouch: '👈 Left side — move · Swipe right side — camera · Button — jump', pickup: '📦 Pick up the parcel! Follow the red arrow', tip: 'Bring the parcel to the green circle! Follow the yellow arrow ➜', nextIn: (n) => 'Next delivery ▶ ' + n, eagleWarn: '🦅 Eagle! Move away!', eagleStole: '🦅 The eagle stole your parcel!', dogBit: '🐕 The dog grabbed your parcel!', slip: '🍌 Oops! Banana peel!', splash: '💦 Splash!', dogChase: '🐕 Run! Jump on something!' },
    ru: { level: 'Уровень', loading: 'Загрузка…', play: 'Играть!', intro: 'Доставь посылку через безумный город! Берегись машин и открытых люков.',
      ctrl: 'ПК: WASD — бег · Пробел — прыжок · Q/E — камера · Телефон: джойстик + кнопка', menuBtn: '☰ Меню', dropped: 'Посылка упала! Подбери её!', cont: 'Продолжить за рекламу',
      next: 'Следующая доставка ▶', retry: 'Заново', paused: 'Пауза', resume: 'Продолжить', restart: 'Начать уровень заново', rotate: 'Поверни телефон',
      delivered: 'Доставлено!', crushed: 'Посылку раздавили!', crushedText: 'Машина переехала посылку…', fell: 'Посылка потеряна!', fellText: 'Посылка упала в люк…',
      double: 'Удвоить монеты (реклама)', winText: (c, t) => 'Монеты: +' + c + ' · Время: ' + t + ' с',
      ctrlPc: '⌨️ WASD — бег · Пробел — прыжок · Q/E или мышь — камера · P — пауза', ctrlTouch: '👈 Слева — бег · Свайп справа — камера · Кнопка — прыжок', pickup: '📦 Подними посылку! Беги по красной стрелке', tip: 'Отнеси посылку в зелёный круг! Беги по жёлтой стрелке ➜', nextIn: (n) => 'Следующая доставка ▶ ' + n, eagleWarn: '🦅 Орёл! Уходи с тени!', eagleStole: '🦅 Орёл украл посылку!', dogBit: '🐕 Собака выбила посылку!', slip: '🍌 Ой! Банановая кожура!', splash: '💦 Окатило водой!', dogChase: '🐕 Беги! Запрыгни повыше!' },
  };
  Object.assign(TEXTS.en, {
    shift: 'Shift', playBtn: '▶ PLAY', bestStars: (n) => '⭐ ' + n + ' stars earned', newOrder: '📦 New order!',
    tn: { normal: 'Parcel', pizza: 'Hot pizza', fragile: 'Fragile vase', heavy: 'Heavy crate' },
    th: { normal: 'Bring it to the green circle', pizza: 'Hurry before it gets cold!', fragile: 'Careful! 2 drops and it breaks', heavy: 'Heavy! You run slower' },
    late: '⏰ Late! No tip', cold: '🥶 The pizza got cold! No tip', broken: '💥 The vase broke!', failHeart: ' −1 ❤️',
    shiftDone: 'Shift complete!', shiftFail: 'Shift failed!', tips: 'Tips earned', nextShiftIn: (n) => 'Next shift ▶ ' + n, nextShift: 'Next shift ▶',
    retryShift: '↻ Retry shift', revive: '❤️ +1 life & continue (ad)', newHaz: 'NEW IN THIS SHIFT', gotIt: 'Got it! ▶',
    hz: { holes: ['🕳️', 'Open manholes', "Don't step in — the parcel will be lost!"], bananas: ['🍌', 'Banana peels', 'Step on one and you slip — the parcel flies away!'],
      dogs: ['🐕', 'Angry dogs', 'They chase couriers! Jump onto a dumpster to escape.'], jets: ['💦', 'Broken hydrants', 'Water jets knock you over. Time your run!'],
      eagle: ['🦅', 'The Eagle', 'A shadow under you? RUN! It steals parcels.'], pizza: ['🍕', 'Hot pizza', 'Deliver fast before it gets cold!'],
      fragile: ['🏺', 'Fragile vase', 'Drop it twice and it breaks!'], heavy: ['🏋️', 'Heavy crate', 'You run slower — choose a safe route!'],
      pickup: ['🏪', 'Pick-up points', 'First grab the order at the blue point, then deliver it!'], scooter: ['🛴', 'Scooters', 'Run into one to ride it — fast! But crash and you fly…'],
      puddles: ['💧', 'Puddles', 'Super slippery! Hard to stop or turn.'], stack: ['📦', 'Parcel stacks', 'Carry several at once. Sharp turns make the stack wobble and fall!'],
      tramps: ['🟦', 'Trampolines', 'Bounce onto the rooftops and take a shortcut!'], skaters: ['🛹', 'Skaters', "They don't look where they go. Dodge!"],
      crane: ['🏗️', 'Construction site', 'A swinging crane load. Time your run!'] },
    express: '🚀 EXPRESS', expressHint: 'Across the whole city! Big tip — grab a scooter!', stealHint: '⤴️ Jump on a scooter rider to steal it!', stolen: '😈 Scooter stolen!', angry: '😡 Hey! My scooter!',
    lvlUp: 'LEVEL UP!', ranks: ['Rookie', 'Runner', 'Pro Courier', 'Speed Demon', 'City Legend'], shop: '🛒 Shop', daily: '🎁 Daily', missions: '📋 Tasks',
    skins: 'Couriers', upgrades: 'Upgrades', select: 'Select', selected: '✔ Selected', max: 'MAX', close: 'Close', claim: 'Claim', claimed: '✔',
    skinNames: { courier: 'Courier', hooded: 'Ninja', knight: 'Knight', barbarian: 'Viking', mage: 'Wizard' },
    upNames: { speed: ['👟', 'Fast shoes', '+5% run speed'], grip: ['🧤', 'Grip gloves', '12% chance to keep the parcel when hit'], magnet: ['🧲', 'Coin magnet', 'Collect coins from farther away'], time: ['⏱️', 'Express badge', '+2 seconds for every order'] },
    dailyTitle: 'Daily reward', dayN: (n) => 'Day ' + n, dailyClaim: (n) => 'Claim +' + n + ' ◆', dailyX2: 'Claim ×2 (watch ad)', comeBack: 'Come back tomorrow for a bigger reward!',
    msTitle: 'Daily tasks', ms: { deliver: (n) => 'Deliver ' + n + ' orders', stars3: (n) => 'Get ★★★ ' + n + ' times', pizza: (n) => 'Deliver ' + n + ' pizzas', coins: (n) => 'Collect ' + n + ' street coins', scooter: (n) => 'Ride a scooter ' + n + ' times', tramp: (n) => 'Bounce on a trampoline ' + n + ' times', shift: (n) => 'Complete ' + n + ' shifts', noharm: () => 'Finish a shift without losing a heart' },
    taskDone: '📋 Task complete!', wheel: '🎡 Spin the bonus wheel (ad)', wheelWin: (m, n) => '×' + m + '! +' + n + ' ◆', grip: '🧤 Grip! Parcel saved',
    pickupGo: '🏪 Go to the blue point to pick up the order', picked: '📦 Picked up!', lostOne: '📦 −1 parcel fell off!', crash: '🛴 CRASH!',
    tutMovePc: '⌨️ Move with WASD or the arrow keys', tutMoveTouch: '👈 Drag on the left side of the screen to move',
    tutGo: '➜ Follow the yellow arrow to the green circle', tutNice: '👍 Great! Deliver 5 orders to finish your shift', tutJump: '⤴️ Space — jump · Q/E or drag the mouse — turn the camera',
    ordersLbl: 'Orders',
  });
  Object.assign(TEXTS.ru, {
    shift: 'Смена', playBtn: '▶ ИГРАТЬ', bestStars: (n) => '⭐ Собрано звёзд: ' + n, newOrder: '📦 Новый заказ!',
    tn: { normal: 'Посылка', pizza: 'Горячая пицца', fragile: 'Хрупкая ваза', heavy: 'Тяжёлый ящик' },
    th: { normal: 'Отнеси в зелёный круг', pizza: 'Быстрее, пока не остыла!', fragile: 'Осторожно! 2 падения — и она разобьётся', heavy: 'Тяжело! Бежишь медленнее' },
    late: '⏰ Опоздал! Без чаевых', cold: '🥶 Пицца остыла! Без чаевых', broken: '💥 Ваза разбилась!', failHeart: ' −1 ❤️',
    shiftDone: 'Смена закрыта!', shiftFail: 'Смена провалена!', tips: 'Чаевые', nextShiftIn: (n) => 'Следующая смена ▶ ' + n, nextShift: 'Следующая смена ▶',
    retryShift: '↻ Начать смену заново', revive: '❤️ +1 жизнь и продолжить (реклама)', newHaz: 'НОВОЕ В ЭТОЙ СМЕНЕ', gotIt: 'Понятно! ▶',
    hz: { holes: ['🕳️', 'Открытые люки', 'Не наступай — посылка пропадёт!'], bananas: ['🍌', 'Банановые кожуры', 'Наступишь — поскользнёшься, и посылка улетит!'],
      dogs: ['🐕', 'Злые собаки', 'Гоняются за курьерами! Запрыгни на мусорный бак.'], jets: ['💦', 'Сломанные гидранты', 'Струя сбивает с ног. Выбирай момент!'],
      eagle: ['🦅', 'Орёл', 'Под тобой тень? БЕГИ! Он ворует посылки.'], pizza: ['🍕', 'Горячая пицца', 'Доставь быстро, пока не остыла!'],
      fragile: ['🏺', 'Хрупкая ваза', 'Уронишь дважды — разобьётся!'], heavy: ['🏋️', 'Тяжёлый ящик', 'Бежишь медленнее — выбирай безопасный путь!'],
      pickup: ['🏪', 'Точки выдачи', 'Сначала забери заказ на синей точке, потом вези клиенту!'], scooter: ['🛴', 'Самокаты', 'Подбеги к нему — и катись! Быстро, но врежешься — полетишь…'],
      puddles: ['💧', 'Лужи', 'Очень скользко! Трудно остановиться и повернуть.'], stack: ['📦', 'Стопки посылок', 'Несёшь сразу несколько. На резких поворотах стопка качается и падает!'],
      tramps: ['🟦', 'Батуты', 'Прыгай на крыши и срезай путь!'], skaters: ['🛹', 'Скейтеры', 'Не смотрят, куда едут. Уворачивайся!'],
      crane: ['🏗️', 'Стройка', 'Груз крана качается. Выбирай момент!'] },
    express: '🚀 ЭКСПРЕСС', expressHint: 'Через весь город! Большие чаевые — бери самокат!', stealHint: '⤴️ Прыгни на ездока — угонишь самокат!', stolen: '😈 Самокат угнан!', angry: '😡 Эй! Мой самокат!',
    lvlUp: 'НОВЫЙ УРОВЕНЬ!', ranks: ['Новичок', 'Бегун', 'Профи', 'Демон скорости', 'Легенда города'], shop: '🛒 Магазин', daily: '🎁 Награда', missions: '📋 Задания',
    skins: 'Курьеры', upgrades: 'Улучшения', select: 'Выбрать', selected: '✔ Выбран', max: 'МАКС', close: 'Закрыть', claim: 'Забрать', claimed: '✔',
    skinNames: { courier: 'Курьер', hooded: 'Ниндзя', knight: 'Рыцарь', barbarian: 'Викинг', mage: 'Волшебник' },
    upNames: { speed: ['👟', 'Быстрые кроссовки', '+5% к скорости'], grip: ['🧤', 'Цепкие перчатки', '12% шанс не уронить посылку при ударе'], magnet: ['🧲', 'Магнит для монет', 'Собираешь монеты издалека'], time: ['⏱️', 'Значок «Экспресс»', '+2 секунды на каждый заказ'] },
    dailyTitle: 'Ежедневная награда', dayN: (n) => 'День ' + n, dailyClaim: (n) => 'Забрать +' + n + ' ◆', dailyX2: 'Забрать ×2 (реклама)', comeBack: 'Заходи завтра — награда будет больше!',
    msTitle: 'Задания на сегодня', ms: { deliver: (n) => 'Доставь ' + n + ' заказов', stars3: (n) => 'Получи ★★★ ' + n + ' раз', pizza: (n) => 'Доставь ' + n + ' пиццы', coins: (n) => 'Собери ' + n + ' монет на улицах', scooter: (n) => 'Прокатись на самокате ' + n + ' раза', tramp: (n) => 'Прыгни на батуте ' + n + ' раза', shift: (n) => 'Закрой ' + n + ' смены', noharm: () => 'Закрой смену без потери сердец' },
    taskDone: '📋 Задание выполнено!', wheel: '🎡 Крутить колесо бонуса (реклама)', wheelWin: (m, n) => '×' + m + '! +' + n + ' ◆', grip: '🧤 Удержал посылку!',
    pickupGo: '🏪 Беги к синей точке — забери заказ', picked: '📦 Заказ у тебя!', lostOne: '📦 −1 посылка упала!', crash: '🛴 АВАРИЯ!',
    tutMovePc: '⌨️ Беги — WASD или стрелки', tutMoveTouch: '👈 Веди пальцем по левой части экрана',
    tutGo: '➜ Беги по жёлтой стрелке к зелёному кругу', tutNice: '👍 Отлично! Доставь 5 заказов, чтобы закрыть смену', tutJump: '⤴️ Пробел — прыжок · Q/E или мышь — поворот камеры',
    ordersLbl: 'Заказы',
  });
  const RU_LANGS = ['ru', 'be', 'uk', 'kk', 'uz', 'ky', 'tg', 'hy', 'az', 'tt'];
  let L = TEXTS.en;
  function detectLang() {
    let code = '';
    try { code = (window.bridge && bridge.platform && bridge.platform.language) || ''; } catch (e) {}
    if (!code) code = navigator.language || 'en';
    L = RU_LANGS.indexOf(String(code).toLowerCase().slice(0, 2)) >= 0 ? TEXTS.ru : TEXTS.en;
    document.documentElement.lang = L === TEXTS.ru ? 'ru' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => { const v = L[el.getAttribute('data-i18n')]; if (typeof v === 'string') el.textContent = v; });
  }

  let save = { level: 1, coins: 0, stars: 0, xp: 0, clvl: 1, skin: 'courier', owned: ['courier'], up: { speed: 0, grip: 0, magnet: 0, time: 0 }, daily: { last: '', streak: 0, claimedDay: '' }, ms: { day: '', list: [] } };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) {}
  const dayStr = (d) => { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };


  // ---- Прогресс: уровень курьера, магазин, награды, задания ----
  const SKINS = [{ id: 'courier', ico: '📦', cost: 0 }, { id: 'hooded', ico: '🥷', cost: 400 }, { id: 'knight', ico: '🛡️', cost: 900 }, { id: 'barbarian', ico: '🪓', cost: 1500 }, { id: 'mage', ico: '🧙', cost: 2500 }];
  const UPG = { speed: { max: 5, cost: (l) => 150 + l * 170 }, grip: { max: 5, cost: (l) => 200 + l * 220 }, magnet: { max: 4, cost: (l) => 160 + l * 180 }, time: { max: 5, cost: (l) => 140 + l * 160 } };
  const DAILY = [50, 80, 120, 160, 220, 300, 600];
  const xpNeed = (l) => 80 + (l - 1) * 50;
  const rank = (l) => L.ranks[Math.min(L.ranks.length - 1, Math.floor((l - 1) / 5))];
  function addXP(n) {
    save.xp += n; let up = false;
    while (save.xp >= xpNeed(save.clvl)) { save.xp -= xpNeed(save.clvl); save.clvl++; up = true; save.coins += 40 * save.clvl; }
    if (up) later(0.9, () => { banner('⭐ ' + L.lvlUp, rank(save.clvl) + ' · ' + save.clvl + ' · +' + 40 * save.clvl + ' ◆'); if (window.GameAudio) GameAudio.sfx('win'); });
    persist(); renderXP();
  }
  function renderXP() {
    const pc = Math.min(100, save.xp / xpNeed(save.clvl) * 100);
    document.querySelectorAll('.xp-lvl').forEach((e) => { e.textContent = save.clvl; }); document.querySelectorAll('.xp-rank').forEach((e) => { e.textContent = rank(save.clvl); });
    document.querySelectorAll('.xp-fill').forEach((e) => { e.style.width = pc + '%'; }); document.querySelectorAll('.coin-total').forEach((e) => { e.textContent = save.coins; });
  }
  // задания
  const MS_POOL = [{ id: 'deliver', n: 8, r: 120 }, { id: 'stars3', n: 5, r: 150 }, { id: 'pizza', n: 3, r: 120, lv: 2 }, { id: 'coins', n: 25, r: 100 }, { id: 'scooter', n: 2, r: 150, lv: 3 }, { id: 'tramp', n: 2, r: 150, lv: 5 }, { id: 'shift', n: 2, r: 180 }, { id: 'noharm', n: 1, r: 200 }];
  function ensureMissions() {
    if (save.ms.day === dayStr() && save.ms.list.length) return;
    const pool = MS_POOL.filter((m) => !m.lv || m.lv <= save.level).sort(() => Math.random() - 0.5).slice(0, 3);
    save.ms = { day: dayStr(), list: pool.map((m) => ({ id: m.id, n: m.n, r: m.r, p: 0, done: false, got: false })) }; persist();
  }
  function track(id, k) {
    ensureMissions(); let changed = false;
    save.ms.list.forEach((m) => { if (m.id !== id || m.done) return; m.p = Math.min(m.n, m.p + (k || 1)); changed = true; if (m.p >= m.n) { m.done = true; later(0.4, () => showAlert(L.taskDone + ' ' + L.ms[m.id](m.n), 2.5)); } });
    if (changed) { persist(); renderMenuDots(); }
  }
  function renderMenuDots() {
    ensureMissions();
    $('dot-ms').classList.toggle('hidden', !save.ms.list.some((m) => m.done && !m.got));
    $('dot-daily').classList.toggle('hidden', save.daily.claimedDay === dayStr());
  }
  function openPanel(id) { ['shop', 'dailyp', 'msp'].forEach((x) => $(x).classList.toggle('hidden', x !== id)); if (window.GameAudio) GameAudio.sfx('click'); }
  function closePanels() { ['shop', 'dailyp', 'msp'].forEach((x) => $(x).classList.add('hidden')); renderXP(); renderMenuDots(); }
  function renderMissions() {
    ensureMissions();
    $('ms-list').innerHTML = save.ms.list.map((m, i) => '<div class="ms-row"><div class="ms-info"><b>' + L.ms[m.id](m.n) + '</b><div class="ms-bar"><div style="width:' + (m.p / m.n * 100) + '%"></div></div><small>' + m.p + '/' + m.n + ' · +' + m.r + ' ◆</small></div>' +
      '<button class="ms-btn" data-i="' + i + '" ' + (m.done && !m.got ? '' : 'disabled') + '>' + (m.got ? L.claimed : L.claim) + '</button></div>').join('');
    $('ms-list').querySelectorAll('button').forEach((b) => b.onclick = () => { const m = save.ms.list[+b.dataset.i]; if (!m.done || m.got) return; m.got = true; save.coins += m.r; persist(); if (window.GameAudio) GameAudio.sfx('coin'); renderMissions(); renderXP(); renderMenuDots(); });
  }
  function renderDaily() {
    const today = dayStr(), y = new Date(); y.setDate(y.getDate() - 1);
    const can = save.daily.claimedDay !== today;
    let streak = save.daily.streak; if (can) streak = save.daily.last === dayStr(y) ? (streak % 7) + 1 : 1;
    $('daily-days').innerHTML = DAILY.map((v, i) => '<div class="dd ' + (i + 1 < streak || (!can && i + 1 === streak) ? 'got' : i + 1 === streak ? 'now' : '') + '"><small>' + L.dayN(i + 1) + '</small><b>' + (i === 6 ? '💰' : '◆') + '</b><span>' + v + '</span></div>').join('');
    const v = DAILY[streak - 1];
    const b1 = $('daily-claim'), b2 = $('daily-x2'); b1.classList.toggle('hidden', !can); b2.classList.toggle('hidden', !can); $('daily-note').textContent = can ? '' : L.comeBack;
    b1.textContent = L.dailyClaim(v); b2.textContent = L.dailyX2;
    const give = (mult) => { save.daily = { last: today, streak, claimedDay: today }; save.coins += v * mult; persist(); if (window.GameAudio) GameAudio.sfx('win'); renderDaily(); renderXP(); renderMenuDots(); };
    b1.onclick = () => give(1); b2.onclick = () => window.YSDK.showRewarded(() => give(2));
  }
  function renderShop(tab) {
    tab = tab || renderShop.tab || 'skins'; renderShop.tab = tab;
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.t === tab));
    const box = $('shop-items');
    if (tab === 'skins') {
      box.innerHTML = SKINS.map((k) => { const own = save.owned.indexOf(k.id) >= 0, sel = save.skin === k.id;
        return '<div class="skin ' + (sel ? 'sel' : '') + '"><div class="sk-ico">' + k.ico + '</div><b>' + L.skinNames[k.id] + '</b><button data-k="' + k.id + '" ' + (!own && save.coins < k.cost || sel ? 'disabled' : '') + '>' + (sel ? L.selected : own ? L.select : '◆ ' + k.cost) + '</button></div>'; }).join('');
      box.querySelectorAll('button').forEach((b) => b.onclick = () => { const k = SKINS.find((q) => q.id === b.dataset.k); if (save.owned.indexOf(k.id) < 0) { if (save.coins < k.cost) return; save.coins -= k.cost; save.owned.push(k.id); if (window.GameAudio) GameAudio.sfx('coin'); } save.skin = k.id; persist(); applySkin(); renderShop(); renderXP(); });
    } else {
      box.innerHTML = Object.keys(UPG).map((k) => { const l = save.up[k] || 0, mx = l >= UPG[k].max, c = UPG[k].cost(l), t = L.upNames[k];
        return '<div class="upg"><div class="ic">' + t[0] + '</div><div class="info"><b>' + t[1] + '</b><div class="pips">' + '●'.repeat(l) + '<i>' + '●'.repeat(UPG[k].max - l) + '</i></div><small>' + t[2] + '</small></div><button data-k="' + k + '" ' + (mx || save.coins < c ? 'disabled' : '') + '>' + (mx ? L.max : '◆ ' + c) + '</button></div>'; }).join('');
      box.querySelectorAll('button').forEach((b) => b.onclick = () => { const k = b.dataset.k, c = UPG[k].cost(save.up[k] || 0); if (save.coins < c) return; save.coins -= c; save.up[k] = (save.up[k] || 0) + 1; persist(); if (window.GameAudio) GameAudio.sfx('coin'); renderShop(); renderXP(); });
    }
    $('shop-coins').textContent = save.coins;
  }
  const skinCache = {};
  function applySkin() {
    const id = save.skin || 'courier';
    const swap = (g) => { if (!player) return; const old = player.ch; scene.remove(old.root); player.ch = makeCourier(g.scene, g.animations); player.ch.root.position.copy(player.pos); player.ch.root.rotation.y = player.yaw; play(player.ch, 'Idle', 0); };
    if (id === 'courier') { swap({ scene: courierTmpl, animations: courierClips }); return; }
    if (skinCache[id]) { swap(skinCache[id]); return; }
    const done = (g) => { g.scene.traverse((m) => { if (m.isMesh && m.material.map) m.material.map.encoding = T.sRGBEncoding; }); skinCache[id] = g; if (save.skin === id) swap(g); };
    const loader = new T.GLTFLoader(), key = 'SKIN_' + id.toUpperCase() + '_B64';
    if (window.__skinScripts) { if (window[key]) { const bin = atob(window[key]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); loader.parse(u.buffer, '', done); } else { const sc = document.createElement('script'); sc.src = 'js/skin-' + id + '.js'; sc.onload = () => applySkin(); document.head.appendChild(sc); } }
    else loader.load('assets/skin-' + id + '.glb', done);
  }
  // колесо бонуса
  const WHEEL = [2, 3, 2, 5, 2, 3, 2, 4];
  function spinWheel(base, onDone) {
    const w = $('wheel'), strip = $('wheel-strip'); w.classList.remove('hidden');
    const idx = Math.floor(Math.random() * WHEEL.length), m = WHEEL[idx], items = []; for (let i = 0; i < 5; i++) WHEEL.forEach((v) => items.push(v));
    strip.innerHTML = items.map((v) => '<span class="wv' + (v >= 4 ? ' hot' : '') + '">×' + v + '</span>').join(''); strip.style.transition = 'none'; strip.style.transform = 'translateX(0)'; void strip.offsetWidth;
    const target = (4 * WHEEL.length + idx) * 70 - (w.clientWidth / 2 - 35);
    strip.style.transition = 'transform 2.6s cubic-bezier(.12,.7,.2,1)'; strip.style.transform = 'translateX(' + (-target) + 'px)';
    let ticks = 0; const iv = setInterval(() => { if (window.GameAudio) GameAudio.sfx('click'); if (++ticks > 12) clearInterval(iv); }, 160);
    setTimeout(() => { const extra = base * (m - 1); save.coins += extra; persist(); if (window.GameAudio) GameAudio.sfx('win'); onDone(m, base * m); renderXP(); }, 2750);
  }

  // ---- Смены ----
  const ORDERS = 5;
  const NEW_IN = { 2: ['pickup', 'holes', 'pizza'], 3: ['scooter', 'bananas', 'fragile'], 4: ['dogs', 'heavy', 'puddles'], 5: ['stack', 'tramps', 'jets'], 6: ['eagle', 'skaters'], 7: ['crane'] };
  const has = (lv, k) => ({ holes: 2, bananas: 3, dogs: 4, jets: 5, eagle: 6, pizza: 2, fragile: 3, heavy: 4, pickup: 2, scooter: 3, puddles: 4, stack: 5, tramps: 5, skaters: 6, crane: 7 }[k] <= lv);
  let riders = [], scooters = [], skaters = [], cranes = [], puddles = [], tramps = [], riding = null, stack = [], sway = 0, pickupObj = null;
  let order = null, orderIdx = 0, hearts = 3, results = [], laters = [], cityFronts = [], recipient = null, tut = -1, tutT = 0, shiftTips = 0;
  function later(t, fn) { laters.push({ t, fn }); }

  // ---- Масштаб и карта ----
  const S = 3.4, TILE = 2 * S, N = 23, WALK = 0.1 * S, LANE = 0.35 * S;
  let GROUND = 0.05 * S; // высота асфальта (уточняется по модели)
  const isRoad = (i) => i % 4 === 3;
  const NR = Math.floor(N / 4);
  const tileX = (i) => (i - (N - 1) / 2) * TILE, tileZ = (j) => (j - (N - 1) / 2) * TILE;
  const HALF = (N * TILE) / 2;
  const G = 32, JUMP_V = 11, SPEED = 6.4, COURIER_H = 1.3;
  const PH = { hw: 0.3, h: 1.25 }, BOX = { hw: 0.22, h: 0.44 };

  let renderer, scene, camera, sun; const clock = new T.Clock();
  const K = {}; let cityMat, fadeMat, courierTmpl = null, courierClips = [];
  let loaded = false, mode = 'menu', dogTmpl = null, dogClips = [];
  let dogs = [], bananas = [], jets = [], eagle = null;
  let solids = [], blocks = [], holes = [], cars = [], lights = { t: 0, phase: 0 }, coinsArr = [], fx = [], levelObjs = [];
  let targetFwd = [0, 1], target = null, startPos = null, levelTime = 0, runCoins = 0, lostReason = 'fell';
  let player = null, parcel = null, gps = null, ring = null, marker = null;
  const tmpV = new T.Vector3(), tmpV2 = new T.Vector3(), tmpBox = new T.Box3();

  function texCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  function rngFor(level) { let s = level * 7919 + 101; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ---- Three.js ----
  function initThree() {
    renderer = new T.WebGLRenderer({ canvas: $('game'), antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding;
    scene = new T.Scene();
    scene.background = texCanvas(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb4ff'); g.addColorStop(0.65, '#bfe6ff'); g.addColorStop(1, '#fff1d6'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    scene.fog = new T.Fog(0xd8eefc, 30, 95);
    camera = new T.PerspectiveCamera(50, 1, 0.3, 260);
    scene.add(new T.HemisphereLight(0xe8f4ff, 0x8a7a6a, 0.8));
    sun = new T.DirectionalLight(0xfff4e0, 0.9); sun.position.set(-10, 25, -6); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 80 }); sun.shadow.bias = -0.0008;
    scene.add(sun); scene.add(sun.target);
    // земля вокруг города
    const gm = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshLambertMaterial({ color: 0x8fcf6a }));
    gm.rotation.x = -Math.PI / 2; gm.position.y = -0.05; gm.receiveShadow = true; scene.add(gm);
    window.addEventListener('resize', onResize); onResize();
  }
  let portrait = false;
  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1.3 ? 72 : 58; camera.updateProjectionMatrix();
    const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    $('rotate').classList.add('hidden'); portrait = h > w;
  }

  // ---- Сборка статичной геометрии ----
  // Кладём модель в «пакет» (без добавления в сцену), потом объединяем пакет в один меш.
  function batch() { return { geos: [] }; }
  const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _sc = new T.Vector3();
  function addTo(b, name, x, y, z, ry, s) {
    const t = K[name]; if (!t) return;
    _m4.compose(tmpV.set(x, y, z), _q.setFromAxisAngle(tmpV2.set(0, 1, 0), ry || 0), _sc.setScalar(s || S));
    t.updateMatrixWorld(true);
    t.traverse((m) => {
      if (!m.isMesh) return;
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
      g.applyMatrix4(m.matrixWorld); g.applyMatrix4(_m4); b.geos.push(g);
    });
  }
  function flush(b, opts) {
    if (!b.geos.length) return null;
    const g = T.BufferGeometryUtils.mergeBufferGeometries(b.geos, false); b.geos.forEach((x) => x.dispose());
    const m = new T.Mesh(g, cityMat); m.castShadow = !!(opts && opts.cast); m.receiveShadow = true;
    scene.add(m); levelObjs.push(m); return m;
  }
  // AABB «тела» дома: вершины на высоте первого этажа (без тротуара и козырьков)
  const bodyBoxCache = {};
  function bodyBoxOf(name) {
    if (bodyBoxCache[name]) return bodyBoxCache[name];
    const bb = new T.Box3(); K[name].updateMatrixWorld(true);
    K[name].traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { tmpV.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (tmpV.y > 0.4 && tmpV.y < 0.6) bb.expandByPoint(tmpV); } });
    return (bodyBoxCache[name] = bb);
  }
  function solidBox(minX, minY, minZ, maxX, maxY, maxZ, kind) { const s = { box: new T.Box3(new T.Vector3(minX, minY, minZ), new T.Vector3(maxX, maxY, maxZ)), kind: kind || 'static', active: true }; solids.push(s); return s; }
  function rotBox(bb, x, z, ry, s, y0, h) { // повернуть AABB модели на ry (кратно 90°) и поставить в (x,z)
    const pts = [[bb.min.x, bb.min.z], [bb.max.x, bb.max.z]].map(([a, c]) => { const ca = Math.cos(ry), sa = Math.sin(ry); return [x + (a * ca + c * sa) * s, z + (-a * sa + c * ca) * s]; });
    return solidBox(Math.min(pts[0][0], pts[1][0]), y0, Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][0], pts[1][0]), y0 + h, Math.max(pts[0][1], pts[1][1]));
  }

  // ---- Город ----
  function clearLevel() {
    levelObjs.forEach((o) => { scene.remove(o); if (o.geometry) o.geometry.dispose(); }); levelObjs = [];
    solids = []; blocks = []; holes = []; coinsArr = []; cars.forEach((c) => scene.remove(c.obj)); cars = [];
    fx.forEach((f) => scene.remove(f.m)); fx = [];
    dogs.forEach((d) => scene.remove(d.obj)); dogs = []; bananas = []; jets = [];
    skaters.forEach((k) => scene.remove(k.ch.root)); skaters = []; riders.forEach((r) => scene.remove(r.ch.root)); riders = []; scooters = []; cranes = []; puddles = []; tramps = [];
    if (riding) { scene.remove(riding.g); riding = null; } stack.forEach((m) => scene.remove(m)); stack = []; pickupObj = null;
    if (eagle) { eagle.state = 'off'; eagle.g.visible = false; eagle.shadow.visible = false; eagle.timer = 14; }
  }
  const BUILD = ['building_A', 'building_B', 'building_C', 'building_D', 'building_E', 'building_F', 'building_G', 'building_H'];
  const DIRS = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

  function buildCity(level) {
    clearLevel();
    const R = rngFor(level);
    const roads = batch(), props = batch();
    const fronts = []; // места у дверей: {x,z,ry,dir}
    // дороги
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = tileX(i), z = tileZ(j), ri = isRoad(i), rj = isRoad(j);
      if (ri && rj) addTo(roads, 'road_junction', x, 0, z, 0);
      else if (ri) addTo(roads, (j % 4 === 2 || j % 4 === 0) ? 'road_straight_crossing' : 'road_straight', x, 0, z, 0); // вдоль z
      else if (rj) addTo(roads, (i % 4 === 2 || i % 4 === 0) ? 'road_straight_crossing' : 'road_straight', x, 0, z, Math.PI / 2); // вдоль x
    }
    // кварталы
    for (let bi = 0; bi < N; bi += 4) for (let bj = 0; bj < N; bj += 4) {
      for (let di = 0; di < 3; di++) for (let dj = 0; dj < 3; dj++) {
        const i = bi + di, j = bj + dj; if (i >= N || j >= N) continue;
        const x = tileX(i), z = tileZ(j);
        // в какую сторону дорога
        const opts = [];
        if (j + 1 < N && isRoad(j + 1)) opts.push('+z'); if (j - 1 >= 0 && isRoad(j - 1)) opts.push('-z');
        if (i + 1 < N && isRoad(i + 1)) opts.push('+x'); if (i - 1 >= 0 && isRoad(i - 1)) opts.push('-x');
        if (!opts.length) { // внутренний двор
          addTo(props, 'base', x, 0, z, 0);
          for (let k = 0; k < 5; k++) addTo(props, 'bush', x + (R() - 0.5) * 4.5, WALK, z + (R() - 0.5) * 4.5, R() * 6, S * (1.2 + R()));
          addTo(props, 'watertower', x, WALK, z, 0, S * 1.3);
          continue;
        }
        const d = opts[Math.floor(R() * opts.length)], ry = DIRS[d], name = BUILD[Math.floor(R() * BUILD.length)];
        const bo = K[name].clone(); bo.scale.setScalar(S); bo.position.set(x, 0, z); bo.rotation.y = ry; bo.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); scene.add(bo); levelObjs.push(bo);
        const body = bodyBoxOf(name), top = K[name] ? new T.Box3().setFromObject(K[name]).max.y * S : 6;
        const s = rotBox(body, x, z, ry, S, WALK, top); blocks.push({ mesh: bo, box: new T.Box3().setFromObject(bo), faded: false });
        // место у двери (перед фасадом, на тротуаре)
        const fwd = { '+z': [0, 1], '-z': [0, -1], '+x': [1, 0], '-x': [-1, 0] }[d];
        const faceDist = fwd[0] > 0 ? s.box.max.x - x : fwd[0] < 0 ? x - s.box.min.x : fwd[1] > 0 ? s.box.max.z - z : z - s.box.min.z;
        const fd = Math.min(faceDist + 0.75, TILE / 2 - 0.35); fronts.push({ x: x + fwd[0] * fd, z: z + fwd[1] * fd, ry, fwd, i, j, top: s.box.max.y });
        // мелочи на тротуаре
        const side = [-fwd[1], fwd[0]], edge = TILE / 2 - 0.55;
        if (R() < 0.35) { const sx = x + fwd[0] * edge + side[0] * 2.2, sz = z + fwd[1] * edge + side[1] * 2.2; addTo(props, 'streetlight', sx, WALK, sz, ry + Math.PI, S * 1.5); solidBox(sx - 0.15, WALK, sz - 0.15, sx + 0.15, 5, sz + 0.15); }
        else if (R() < 0.3) { const sx = x + fwd[0] * edge - side[0] * 2, sz = z + fwd[1] * edge - side[1] * 2; addTo(props, 'firehydrant', sx, WALK, sz, ry, S * 1.4); solidBox(sx - 0.2, WALK, sz - 0.2, sx + 0.2, WALK + 0.45, sz + 0.2); }
        if (R() < 0.25) { const sx = x + fwd[0] * (fd - 0.2) + side[0] * 2.4, sz = z + fwd[1] * (fd - 0.2) + side[1] * 2.4; addTo(props, 'dumpster', sx, WALK, sz, ry, S * 1.3);
          const hw = 0.28 * S * 1.3, hd = 0.18 * S * 1.3; const ax = fwd[0] ? hd : hw, az = fwd[0] ? hw : hd; solidBox(sx - ax, WALK, sz - az, sx + ax, WALK + 0.32 * S * 1.3, sz + az); }
        if (R() < 0.3) for (let k = 0; k < 3; k++) { const sx = x + fwd[0] * (fd - 0.3) - side[0] * (1.6 + k * 0.5), sz = z + fwd[1] * (fd - 0.3) - side[1] * (1.6 + k * 0.5); addTo(props, R() < 0.5 ? 'box_A' : 'box_B', sx, WALK, sz, R() * 3, S * 1.6); }
      }
      { const x0 = tileX(bi) - TILE / 2, z0 = tileZ(bj) - TILE / 2, x1 = tileX(Math.min(bi + 2, N - 1)) + TILE / 2, z1 = tileZ(Math.min(bj + 2, N - 1)) + TILE / 2; solidBox(x0, 0, z0, x1, WALK, z1, 'walk'); }
    }
    // светофоры на перекрёстках
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (isRoad(i) && isRoad(j)) {
      const x = tileX(i), z = tileZ(j), o = TILE / 2 + 0.4;
      [[o, o, Math.PI], [-o, -o, 0]].forEach(([dx, dz, r]) => { addTo(props, 'trafficlight_B', x + dx, WALK, z + dz, r, S * 1.6); solidBox(x + dx - 0.15, GROUND, z + dz - 0.15, x + dx + 0.15, 4, z + dz + 0.15); });
    }
    const ring2 = batch();
    for (let i = -2; i < N + 2; i++) for (let j = -2; j < N + 2; j++) {
      if (i >= 0 && i < N && j >= 0 && j < N) continue;
      const x = tileX(i), z = tileZ(j);
      if (isRoad(i) && j >= -2 && (j < 0 || j >= N) && i >= 0 && i < N) { addTo(roads, 'road_straight', x, 0, z, 0); continue; } // дороги уходят за край
      if (isRoad(j) && (i < 0 || i >= N) && j >= 0 && j < N) { addTo(roads, 'road_straight', x, 0, z, Math.PI / 2); continue; }
      const d = i < 0 ? '+x' : i >= N ? '-x' : j < 0 ? '+z' : '-z';
      addTo(ring2, BUILD[Math.floor(R() * BUILD.length)], x, 0, z, DIRS[d]);
    }
    flush(roads, { cast: false }); flush(props, { cast: true }); flush(ring2, { cast: false });
    // границы карты
    const W = HALF + 0.5; solidBox(-W - 1, 0, -W - 1, -W, 20, W + 1); solidBox(W, 0, -W - 1, W + 1, 20, W + 1); solidBox(-W - 1, 0, -W - 1, W + 1, 20, -W); solidBox(-W - 1, 0, W, W + 1, 20, W + 1);

    // ---- задание: старт и адрес ----
    const sorted = fronts.slice();
    const st = sorted[Math.floor(R() * sorted.length)];
    const want = Math.min(4 + level * 1.2, 15); // в тайлах
    let best = null, bd = 1e9;
    for (const f of fronts) { const d = Math.abs(Math.abs(f.i - st.i) + Math.abs(f.j - st.j) - want) + R() * 0.5; if (f !== st && d < bd) { bd = d; best = f; } }
    startPos = new T.Vector3(st.x, WALK, st.z);
    target = new T.Vector3(best.x, WALK, best.z); targetFwd = best.fwd;
    // фургон у старта
    const van = K.car_stationwagon.clone(); van.scale.setScalar(S); van.position.set(st.x + st.fwd[0] * (TILE / 2 + 0.2) - st.fwd[1] * 2.6 + st.fwd[0] * 1.8, GROUND + 0.06 * S, st.z + st.fwd[1] * (TILE / 2 + 0.2) + st.fwd[0] * 2.6 + st.fwd[1] * 1.8);
    van.rotation.y = st.ry + Math.PI / 2; van.traverse((m) => { if (m.isMesh) { m.castShadow = true; } }); scene.add(van); levelObjs.push(van);
    // кольцо и маркер у двери
    if (!ring) {
      ring = new T.Mesh(new T.RingGeometry(1.0, 1.35, 40), new T.MeshBasicMaterial({ color: 0x3dff7a, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; scene.add(ring);
      const mk = new T.Group(); const mm = new T.MeshLambertMaterial({ color: 0x3dff7a, emissive: 0x1a8a3a });
      const cone = new T.Mesh(new T.ConeGeometry(0.6, 1.1, 4), mm); cone.rotation.x = Math.PI; mk.add(cone);
      const bar = new T.Mesh(new T.BoxGeometry(0.42, 0.9, 0.42), mm); bar.position.y = 0.95; mk.add(bar); marker = mk; scene.add(mk);
      const ag = new T.Group(); const am = new T.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x8a6a00 });
      const head = new T.Mesh(new T.ConeGeometry(0.32, 0.6, 3), am); head.rotation.x = Math.PI / 2; head.position.z = 0.5; ag.add(head);
      const tail = new T.Mesh(new T.BoxGeometry(0.18, 0.08, 0.55), am); tail.position.z = 0.0; ag.add(tail); ag.scale.setScalar(1.5); gps = ag; scene.add(ag);
    }
    ring.position.set(target.x, WALK + 0.04, target.z); marker.position.set(target.x, WALK + 4.2, target.z);
    // люки
    cityFronts = fronts;
    const nh = has(level, 'holes') ? Math.min(3 + level * 2, 24) : 0;
    for (let k = 0; k < nh; k++) {
      const vertical = R() < 0.5, ri = 3 + 4 * Math.floor(R() * NR), along = Math.floor(R() * N); if (isRoad(along)) continue;
      const lane = (R() < 0.5 ? -1 : 1) * LANE;
      const x = vertical ? tileX(ri) + lane : tileX(along) + (R() - 0.5) * 3, z = vertical ? tileZ(along) + (R() - 0.5) * 3 : tileZ(ri) + lane;
      if (Math.hypot(x - startPos.x, z - startPos.z) < 6 || Math.hypot(x - target.x, z - target.z) < 4) continue;
      addHole(x, z);
    }
    // монеты вдоль пути (по прямой к цели, в обход домов не считаем — просто на дорогах рядом)
    for (let k = 0; k < 36; k++) {
      const vertical = R() < 0.5, ri = 3 + 4 * Math.floor(R() * NR), along = (R() - 0.5) * (N - 1) * TILE;
      const x = vertical ? tileX(ri) + (R() - 0.5) * 2 : along, z = vertical ? along : tileZ(ri) + (R() - 0.5) * 2;
      if (holes.some((h) => Math.hypot(h.x - x, h.z - z) < 1.5)) continue;
      const o = new T.Mesh(coinGeo || (coinGeo = new T.CylinderGeometry(0.42, 0.42, 0.12, 20).rotateX(Math.PI / 2)), coinMat || (coinMat = new T.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x7a5a00 })));
      o.castShadow = true; o.position.set(x, GROUND + 0.9, z); scene.add(o); levelObjs.push(o); coinsArr.push({ o, taken: false });
    }
    // машины
    spawnCars(level, R);
    spawnChaos(level, R, fronts);
    spawnExtras(level, R, fronts);
  }
  function addHole(x, z) {
    const tex = texCanvas(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 30); g.addColorStop(0, '#000'); g.addColorStop(0.75, '#141414'); g.addColorStop(0.86, '#555'); g.addColorStop(1, '#888'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); });
    const m = new T.Mesh(new T.CircleGeometry(0.95, 24), new T.MeshBasicMaterial({ map: tex, transparent: true }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, GROUND + 0.015, z); scene.add(m); levelObjs.push(m);
    const lid = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.08, 18), new T.MeshLambertMaterial({ color: 0x5a5f66 })); lid.position.set(x + 1.3, GROUND + 0.04, z + 0.4); lid.castShadow = true; scene.add(lid); levelObjs.push(lid);
    for (let k = 0; k < 2; k++) { const c = K.cone ? K.cone.clone() : null; if (!c) break; c.scale.setScalar(1.6); c.position.set(x + (k ? -1.2 : 1.1), GROUND, z + (k ? 1 : -1.1)); scene.add(c); levelObjs.push(c); }
    holes.push({ x, z, r: 0.75 });
  }
  let coinGeo = null, coinMat = null;
  const inHole = (x, z) => holes.some((h) => (x - h.x) * (x - h.x) + (z - h.z) * (z - h.z) < h.r * h.r);

  // ---- Машины ----
  const CAR_TYPES = ['car_sedan', 'car_hatchback', 'car_taxi', 'car_police', 'car_stationwagon'];
  function spawnCars(level, R) {
    const lines = []; for (let r = 3; r < N; r += 4) for (const ax of ['x', 'z']) for (const dir of [1, -1]) lines.push({ ax, r, dir });
    const per = level <= 1 ? 1 : Math.min(1 + Math.floor(level / 3), 3);
    const len = N * TILE + 10;
    for (const ln of lines) for (let k = 0; k < per; k++) {
      const type = CAR_TYPES[Math.floor(R() * CAR_TYPES.length)], obj = K[type].clone(); obj.scale.setScalar(S);
      obj.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(obj);
      const c = { obj, ax: ln.ax, dir: ln.dir, line: (ln.ax === 'x' ? tileZ(ln.r) : tileX(ln.r)) - ln.dir * LANE * (ln.ax === 'x' ? -1 : 1),
        s: -len / 2 + ((k + R() * 0.6) / per) * len, v: 0, vmax: 6.5 + R() * 2 + Math.min(level * 0.15, 3), half: 0.47 * S, hw: 0.21 * S };
      cars.push(c);
    }
  }
  function lightGreen(ax) { return lights.phase === (ax === 'z' ? 0 : 2); } // 0: z-зелёный, 1: все красные, 2: x-зелёный, 3: все красные
  function updateLights(dt) { lights.t += dt; const dur = [6, 1.4, 6, 1.4][lights.phase]; if (lights.t > dur) { lights.t = 0; lights.phase = (lights.phase + 1) % 4; } }
  function updateCars(dt) {
    const len = N * TILE + 10;
    for (const c of cars) {
      // ограничение: машина впереди в той же полосе
      let limit = Infinity;
      for (const o of cars) if (o !== c && o.ax === c.ax && o.dir === c.dir && Math.abs(o.line - c.line) < 0.5) { const d = (o.s - c.s) * c.dir; if (d > 0 && d < limit) limit = d; }
      let want = c.vmax;
      if (limit < 4.6) want = 0; else if (limit < 8) want = Math.min(want, (limit - 4.6) * 2);
      // светофор: стоп-линия перед ближайшим перекрёстком
      if (!lightGreen(c.ax)) {
        for (let r = 3; r < N; r += 4) {
          const cpos = c.ax === 'x' ? tileX(r) : tileZ(r), stop = cpos - c.dir * (TILE / 2 + 0.6);
          const front = c.s + c.dir * c.half, d = (stop - front) * c.dir;
          if (d > -0.3 && d < 6) { want = Math.min(want, Math.max(0, d) * 1.6); }
        }
      }
      c.v += Math.max(-14 * dt, Math.min(6 * dt, want - c.v));
      c.s += c.v * c.dir * dt;
      if (c.s * c.dir > len / 2) c.s = -c.dir * len / 2;
      const o = c.obj;
      if (c.ax === 'x') { o.position.set(c.s, GROUND + 0.06 * S, c.line); o.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { o.position.set(c.line, GROUND + 0.06 * S, c.s); o.rotation.y = c.dir > 0 ? 0 : Math.PI; }
    }
  }
  function carBox(c, out) {
    const hx = c.ax === 'x' ? c.half : c.hw, hz = c.ax === 'x' ? c.hw : c.half, p = c.obj.position;
    out.min.set(p.x - hx, GROUND, p.z - hz); out.max.set(p.x + hx, GROUND + 1.3, p.z + hz); return out;
  }


  // ---- Хаос: собаки, орёл, банановые кожуры, сломанные гидранты ----
  function showAlert(text, sec) { const a = $('parcel-alert'); a.textContent = text; a.classList.remove('hidden'); a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; alertT = sec || 2.2; }
  const far = (x, z, d) => Math.hypot(x - startPos.x, z - startPos.z) > d && Math.hypot(x - target.x, z - target.z) > d;
  function spawnChaos(level, R, fronts) {
    const pick = (n, minD) => { const out = []; for (let k = 0; k < 60 && out.length < n; k++) { const f = fronts[Math.floor(R() * fronts.length)]; if (far(f.x, f.z, minD) && out.indexOf(f) < 0) out.push(f); } return out; };
    // собаки — сидят у дверей
    pick(has(level, 'dogs') ? Math.min(2 + Math.floor((level - 3) / 2), 7) : 0, 12).forEach((f) => {
      const obj = T.SkeletonUtils.clone(dogTmpl); obj.scale.setScalar(1.5 / 690);
      obj.traverse((m) => { if (m.isMesh) { m.material = dogMat; m.castShadow = true; m.frustumCulled = false; } }); scene.add(obj);
      const mixer = new T.AnimationMixer(obj), act = {}; dogClips.forEach((c) => { act[/Walk/.test(c.name) ? 'walk' : 'idle'] = mixer.clipAction(c); }); act.idle.play();
      const body = makeBody(0.35, 0.6); body.pos.set(f.x - f.fwd[1] * 1.5, WALK, f.z + f.fwd[0] * 1.5);
      dogs.push({ obj, mixer, act, cur: 'idle', body, home: body.pos.clone(), side: [-f.fwd[1], f.fwd[0]], state: 'home', t: 0, cd: 0, yaw: Math.atan2(f.fwd[0], f.fwd[1]) });
    });
    // банановые кожуры — на тротуарах и дорогах
    const nb = has(level, 'bananas') ? Math.min(6 + level * 2, 32) : 0;
    for (let k = 0; k < nb * 3 && bananas.length < nb; k++) {
      const vertical = R() < 0.5, ri = 3 + 4 * Math.floor(R() * NR), along = (R() - 0.5) * (N - 2) * TILE;
      const off = (R() < 0.5 ? -1 : 1) * (R() < 0.5 ? LANE * 0.6 : 2.75);
      const x = vertical ? tileX(ri) + off : along, z = vertical ? along : tileZ(ri) + off;
      if (!far(x, z, 6) || inHole(x, z)) continue;
      const g = new T.Group(); g.add(new T.Mesh(bananaGeo, bananaMat)); const tip = new T.Mesh(new T.ConeGeometry(0.06, 0.18, 5), new T.MeshLambertMaterial({ color: 0x6a4a1a })); tip.position.set(0.3, 0.03, 0); tip.rotation.z = -Math.PI / 2; g.add(tip);
      for (let q = 0; q < 3; q++) { const fl = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 4), bananaMat); fl.position.set(-0.3, 0.03, (q - 1) * 0.12); fl.rotation.set(0, (q - 1) * 0.6, Math.PI / 2 + 0.3); g.add(fl); }
      g.position.set(x, GROUND + 0.05, z); g.rotation.y = R() * 6.28; g.scale.setScalar(1.3);
      g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(g); levelObjs.push(g); bananas.push({ g, on: true, vertical });
    }
    // сломанные гидранты — бьют струёй в сторону дороги
    pick(has(level, 'jets') ? Math.min(2 + Math.floor(level / 2), 10) : 0, 9).forEach((f, k) => {
      const x = f.x + f.fwd[0] * 1.9 - f.fwd[1] * 1.2, z = f.z + f.fwd[1] * 1.9 + f.fwd[0] * 1.2;
      const h = K.firehydrant.clone(); h.scale.setScalar(S * 1.5); h.position.set(x, WALK, z); h.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(h); levelObjs.push(h);
      solidBox(x - 0.22, WALK, z - 0.22, x + 0.22, WALK + 0.5, z + 0.22);
      const drops = []; const jg = new T.Group(); scene.add(jg); levelObjs.push(jg);
      for (let q = 0; q < 26; q++) { const d = new T.Mesh(dropGeo, dropMat); jg.add(d); drops.push(d); }
      jets.push({ x, z, dir: new T.Vector3(f.fwd[0], 0, f.fwd[1]), drops, jg, t: k * 1.7, on: false, len: 5.5 });
    });
  }
  let bananaGeo = null, bananaMat = null, dropGeo = null, dropMat = null, dogMat = null;
  function chaosAssets() {
    bananaGeo = new T.TorusGeometry(0.3, 0.075, 6, 14, Math.PI).rotateX(Math.PI / 2); bananaMat = new T.MeshLambertMaterial({ color: 0xffd93b, emissive: 0x3a2e00 });
    dropGeo = new T.SphereGeometry(0.16, 6, 5); dropMat = new T.MeshLambertMaterial({ color: 0x9fdcff, emissive: 0x2a6a9a, transparent: true, opacity: 0.85 });
    dogMat = new T.MeshLambertMaterial({ color: 0xb8814a, skinning: true });
    // орёл (лёгкая мультяшная модель)
    const g = new T.Group(), brown = new T.MeshLambertMaterial({ color: 0x6b4426 }), white = new T.MeshLambertMaterial({ color: 0xffffff }), yellow = new T.MeshLambertMaterial({ color: 0xffc23a });
    const body = new T.Mesh(new T.SphereGeometry(0.5, 12, 10), brown); body.scale.set(0.8, 0.7, 1.3); g.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.33, 12, 10), white); head.position.set(0, 0.25, 0.68); g.add(head);
    const beak = new T.Mesh(new T.ConeGeometry(0.12, 0.34, 8), yellow); beak.rotation.x = Math.PI / 2 + 0.4; beak.position.set(0, 0.17, 1.0); g.add(beak);
    [-1, 1].forEach((sd) => { const e = new T.Mesh(new T.SphereGeometry(0.06, 6, 5), new T.MeshBasicMaterial({ color: 0x111111 })); e.position.set(sd * 0.17, 0.33, 0.9); g.add(e); });
    const tail = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.5), white); tail.position.set(0, 0, -0.75); tail.rotation.x = -0.2; g.add(tail);
    const wings = [-1, 1].map((sd) => { const piv = new T.Group(); piv.position.set(sd * 0.32, 0.12, 0); const w = new T.Mesh(new T.BoxGeometry(1.5, 0.06, 0.62), brown); w.position.x = sd * 0.78; piv.add(w);
      const tipw = new T.Mesh(new T.BoxGeometry(0.5, 0.05, 0.45), new T.MeshLambertMaterial({ color: 0x3e2614 })); tipw.position.x = sd * 1.7; piv.add(tipw); g.add(piv); return piv; });
    [-1, 1].forEach((sd) => { const c = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.35, 5), yellow); c.position.set(sd * 0.15, -0.4, 0.1); g.add(c); });
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.scale.setScalar(1.35); g.visible = false; scene.add(g);
    const sh = new T.Mesh(new T.CircleGeometry(1.3, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.visible = false; scene.add(sh);
    eagle = { g, wings, shadow: sh, state: 'off', t: 0, timer: 14, lock: new T.Vector3(), from: new T.Vector3(), to: new T.Vector3(), drop: new T.Vector3() };
  }
  function setDogAnim(d, n) { if (d.cur === n) return; d.act[n].reset().play(); d.act[d.cur].crossFadeTo(d.act[n], 0.15, false); d.cur = n; }
  function updateDogs(dt) {
    for (const d of dogs) {
      const b = d.body, p = player.pos; const dx = p.x - b.pos.x, dz = p.z - b.pos.z, dist = Math.hypot(dx, dz);
      let vx = 0, vz = 0; if (d.cd > 0) d.cd -= dt;
      if (d.state === 'home') { if (mode === 'play' && carrying && dist < 9 && d.cd <= 0 && stun <= 0) { d.state = 'chase'; showAlert(L.dogChase, 1.6); bark(); } }
      else if (d.state === 'chase') {
        const high = p.y > WALK + 0.5 && player.grounded;
        if (!carrying || mode !== 'play') d.state = 'return';
        else if (high) { d.state = 'bark'; d.t = 2.4; bark(); }
        else { vx = dx / (dist || 1) * 7.3; vz = dz / (dist || 1) * 7.3; if (dist < 0.95 && stun <= 0) { hitPlayer(new T.Vector3(dx, 0, dz).normalize(), 4.5); showAlert(L.dogBit); bark(); d.state = 'return'; d.cd = 9; } }
        if (Math.hypot(b.pos.x - d.home.x, b.pos.z - d.home.z) > 26) d.state = 'return';
      } else if (d.state === 'bark') { d.t -= dt; d.yaw = Math.atan2(dx, dz); b.pos.y = WALK + Math.abs(Math.sin(d.t * 14)) * 0.12; if (d.t <= 0) { d.state = 'return'; d.cd = 5; } if ((d.t * 3 | 0) !== ((d.t + dt) * 3 | 0)) bark(); }
      else if (d.state === 'return') { const hx = d.home.x - b.pos.x, hz = d.home.z - b.pos.z, hd = Math.hypot(hx, hz); if (hd < 0.4) d.state = 'home'; else { vx = hx / hd * 3.6; vz = hz / hd * 3.6; } }
      b.vel.x = vx; b.vel.z = vz; b.vel.y -= G * dt; moveBody(b, dt); if (b.pos.y < GROUND - 3) b.pos.copy(d.home);
      if (vx || vz) d.yaw = Math.atan2(vx, vz);
      setDogAnim(d, vx || vz ? 'walk' : 'idle'); d.act.walk.timeScale = d.state === 'chase' ? 2.6 : 1.4;
      d.obj.position.copy(b.pos); d.obj.rotation.y = d.yaw - Math.PI / 2; d.mixer.update(dt);
    }
  }
  function bark() { if (!window.GameAudio || !GameAudio.ctx || !GameAudio.on) return; const t = GameAudio.ctx.currentTime; GameAudio.tone(420, t, 0.09, 'square', 0.35); GameAudio.tone(300, t + 0.08, 0.1, 'square', 0.3); }
  function slipCheck() {
    if (stun > 0 || !player.grounded) return;
    for (const bn of bananas) {
      if (!bn.on || Math.hypot(bn.g.position.x - player.pos.x, bn.g.position.z - player.pos.z) > 0.6) continue;
      bn.on = false; bn.g.visible = false;
      const hs = Math.hypot(player.vel.x, player.vel.z); const dir = hs > 0.5 ? new T.Vector3(player.vel.x / hs, 0, player.vel.z / hs) : new T.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
      stun = 1.1; camShake = 0.25; player.vel.set(dir.x * 10, 5, dir.z * 10); play(player.ch, 'Hit_A', 0.05);
      if (carrying) { if (stack.length) dropTopOfStack(); carrying = false; parcel.state = 'free'; parcel.pickCd = 0.6; parcel.vel.set(dir.x * 8, 7, dir.z * 8); parcel.spin.set(6, 3, 5); onDrop(); }
      showAlert(L.slip); if (window.GameAudio && GameAudio.ctx) GameAudio.slide && GameAudio.slide(900, 200, GameAudio.ctx.currentTime, 0.35, 'sine', 0.4);
      break;
    }
  }
  function updateJets(dt, tt) {
    for (const j of jets) {
      j.t += dt; const cyc = j.t % 5.2; const on = cyc > 3; j.on = on; j.jg.visible = on;
      if (on) j.drops.forEach((d, q) => { const f = ((tt * 1.6 + q / j.drops.length) % 1); const s = f * j.len; d.position.set(j.x + j.dir.x * s + Math.sin(q * 7.1) * 0.12, WALK + 0.45 + s * 0.35 - s * s * 0.07, j.z + j.dir.z * s + Math.cos(q * 5.3) * 0.12); d.scale.setScalar(0.7 + f * 0.9); });
      if (!on || mode !== 'play') continue;
      const test = (b) => { const rx = b.pos.x - j.x, rz = b.pos.z - j.z, along = rx * j.dir.x + rz * j.dir.z, lat = Math.abs(rx * j.dir.z - rz * j.dir.x); return along > 0.2 && along < j.len && lat < 0.9 && b.pos.y < WALK + 2; };
      if (stun <= 0 && test(player)) { const dd = j.dir.clone(); hitPlayer(dd, 7.5); showAlert(L.splash, 1.6); }
      if (parcel.state === 'free' && test(parcel)) { parcel.vel.x = j.dir.x * 7; parcel.vel.z = j.dir.z * 7; parcel.vel.y = Math.max(parcel.vel.y, 3); }
    }
  }
  function updateEagle(dt, tt) {
    const e = eagle; if (!e) return;
    e.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(tt * (e.state === 'dive' ? 6 : 13)) * 0.65; });
    if (e.state === 'off') { if (mode === 'play' && carrying && stun <= 0 && has(save.level, 'eagle')) { e.timer -= dt; if (e.timer <= 0) { sfxScreech(); e.state = 'shadow'; e.t = 2.2; e.shadow.visible = true; e.shadow.material.color.setHex(0x000000); showAlert(L.eagleWarn, 2.2); } } return; }
    const p = player.pos;
    if (e.state === 'shadow') { e.t -= dt; e.shadow.position.set(p.x, p.y + 0.05, p.z); const k = 1.6 - e.t * 0.25; e.shadow.scale.setScalar(k);
      if (e.t <= 0) { e.state = 'lock'; e.t = 0.8; e.lock.copy(e.shadow.position); e.g.visible = true; e.from.set(p.x - 14, p.y + 16, p.z - 10); e.g.position.copy(e.from); } }
    else if (e.state === 'lock') { e.t -= dt; e.shadow.material.color.setHex(Math.sin(tt * 30) > 0 ? 0xff2020 : 0x000000);
      const f = 1 - e.t / 0.8; e.g.position.lerpVectors(e.from, tmpV.set(e.lock.x, e.lock.y + 6, e.lock.z), f * 0.8); e.g.lookAt(e.lock.x, e.lock.y + 4, e.lock.z);
      if (e.t <= 0) { e.state = 'dive'; e.t = 0.35; e.to.copy(e.g.position); } }
    else if (e.state === 'dive') { e.t -= dt; const f = 1 - Math.max(0, e.t) / 0.35; e.g.position.lerpVectors(e.to, tmpV.set(e.lock.x, e.lock.y + 1.3, e.lock.z), f); e.g.rotation.x = 0.6;
      if (e.t <= 0) {
        e.shadow.visible = false;
        if (carrying && Math.hypot(p.x - e.lock.x, p.z - e.lock.z) < 1.5 && mode === 'play') {
          carrying = false; parcel.state = 'eagle'; showAlert(L.eagleStole, 2.6); camShake = 0.3; if (window.GameAudio) GameAudio.sfx('fail');
          // куда уронит: случайная точка на дороге в 18–32 м
          for (let k = 0; k < 30; k++) { const a = Math.random() * 6.28, r = 18 + Math.random() * 14; const vertical = Math.random() < 0.5, ri = 3 + 4 * Math.floor(Math.random() * NR);
            let x = e.lock.x + Math.cos(a) * r, z = e.lock.z + Math.sin(a) * r; const sw = (Math.random() < 0.5 ? -1 : 1) * (TILE / 2 + 1.0); if (vertical) x = tileX(ri) + sw; else z = tileZ(ri) + sw;
            if (Math.abs(x) < HALF - 3 && Math.abs(z) < HALF - 3 && !inHole(x, z) && Math.hypot(x - e.lock.x, z - e.lock.z) > 12 && !solids.some((q) => q.kind === 'static' && q.box.containsPoint(tmpV2.set(x, WALK + 0.5, z)))) { e.drop.set(x, 0, z); break; } }
          e.state = 'carry';
        } else { e.state = 'leave'; e.t = 1.6; }
      } }
    else if (e.state === 'carry') {
      const tgt = tmpV.set(e.drop.x, 8, e.drop.z), d = tgt.clone().sub(e.g.position), L2 = d.length();
      if (L2 < 0.6) { parcel.state = 'free'; parcel.pos.set(e.g.position.x, e.g.position.y - 1.0, e.g.position.z); parcel.vel.set(0, -2, 0); parcel.spin.set(3, 2, 4); parcel.pickCd = 0.3; e.state = 'leave'; e.t = 1.8; }
      else { d.multiplyScalar(Math.min(1, dt * 9.5 / L2)); e.g.position.add(d); e.g.position.y += (8 - e.g.position.y) * dt * 2; e.g.lookAt(tgt.x, e.g.position.y, tgt.z); e.g.rotation.x = 0; }
    }
    else if (e.state === 'leave') { e.t -= dt; e.g.position.y += dt * 9; e.g.position.x += dt * 6; if (e.t <= 0) { e.state = 'off'; e.g.visible = false; e.timer = 26 + Math.random() * 14; } }
  }


  // ---- Новые механики: самокаты, лужи, батуты, скейтеры, кран ----
  function scooterMesh() {
    const g = new T.Group(), red = new T.MeshLambertMaterial({ color: 0xff4f6a }), dark = new T.MeshLambertMaterial({ color: 0x2a2d3a }), grey = new T.MeshLambertMaterial({ color: 0xcfd6e6 });
    const deck = new T.Mesh(new T.BoxGeometry(0.34, 0.08, 1.15), red); deck.position.y = 0.18; g.add(deck);
    const stem = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.05, 8), grey); stem.position.set(0, 0.7, 0.52); stem.rotation.x = -0.18; g.add(stem);
    const bar = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.6, 8), dark); bar.rotation.z = Math.PI / 2; bar.position.set(0, 1.2, 0.6); g.add(bar);
    [0.5, -0.5].forEach((z) => { const w = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.08, 14), dark); w.rotation.z = Math.PI / 2; w.position.set(0, 0.12, z); g.add(w); });
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;
  }
  function spawnExtras(level, R, fronts) {
    const pick = (n, minD) => { const out = []; for (let k = 0; k < 80 && out.length < n; k++) { const f = fronts[Math.floor(R() * fronts.length)]; if (far(f.x, f.z, minD) && out.indexOf(f) < 0) out.push(f); } return out; };
    const roadSpot = (sidewalk) => { const vertical = R() < 0.5, ri = 3 + 4 * Math.floor(R() * NR), along = (R() - 0.5) * (N - 2) * TILE, off = (R() < 0.5 ? -1 : 1) * (sidewalk ? 2.75 : LANE * (0.3 + R() * 0.7)); return { x: vertical ? tileX(ri) + off : along, z: vertical ? along : tileZ(ri) + off, vertical, ri, off }; };
    if (has(level, 'puddles')) {
      const mat = new T.MeshLambertMaterial({ color: 0x5fb4ff, transparent: true, opacity: 0.6, emissive: 0x1a4f8a, depthWrite: false });
      for (let k = 0; k < 8 + level * 2; k++) { const sp = roadSpot(R() < 0.4); if (!far(sp.x, sp.z, 5) || inHole(sp.x, sp.z)) continue; const r = 1.1 + R() * 0.7;
        const m = new T.Mesh(new T.CircleGeometry(r, 22), mat); m.rotation.x = -Math.PI / 2; m.scale.set(1, 0.7 + R() * 0.5, 1); m.position.set(sp.x, GROUND + 0.02, sp.z); scene.add(m); levelObjs.push(m); puddles.push({ x: sp.x, z: sp.z, r }); }
    }
    if (has(level, 'scooter')) {
      pick(7, 4).forEach((f) => { const g = scooterMesh(); const x = f.x - f.fwd[1] * 1.3 + f.fwd[0] * 0.6, z = f.z + f.fwd[0] * 1.3 + f.fwd[1] * 0.6; g.position.set(x, WALK, z); g.rotation.y = Math.atan2(-f.fwd[1], f.fwd[0]); scene.add(g); levelObjs.push(g); scooters.push({ g, x, z, on: true }); });
    }
    if (has(level, 'scooter')) {
      for (let k = 0; k < Math.min(3 + Math.floor(level / 3), 7); k++) {
        const sp = roadSpot(true), ch = makeCourier(); ch.root.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setHex([0xffc0a0, 0xc0c0ff, 0xffffa0][k % 3]); } });
        const sc = scooterMesh(); ch.root.add(sc); sc.scale.setScalar(1 / ch.root.scale.x); play(ch, 'Idle', 0);
        riders.push({ ch, sc, vertical: sp.vertical, line: sp.vertical ? sp.x : sp.z, s: sp.vertical ? sp.z : sp.x, dir: R() < 0.5 ? 1 : -1, v: 6 + R() * 1.5, st: 'ride', t: 0, pos: new T.Vector3() });
      }
    }
    if (has(level, 'tramps')) {
      const padM = new T.MeshLambertMaterial({ color: 0x2f8cff, emissive: 0x0a2a66 }), rimM = new T.MeshLambertMaterial({ color: 0xffffff });
      pick(10, 6).forEach((f) => { const x = f.x - f.fwd[1] * 1.8, z = f.z + f.fwd[0] * 1.8; const g = new T.Group();
        const rim = new T.Mesh(new T.CylinderGeometry(0.75, 0.8, 0.25, 20), rimM); rim.position.y = 0.12; g.add(rim); const pad = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.06, 20), padM); pad.position.y = 0.26; g.add(pad);
        g.position.set(x, WALK, z); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); scene.add(g); levelObjs.push(g); tramps.push({ g, pad, x, z, top: f.top, fwd: f.fwd, t: 0 });
        // монеты на крыше — награда за короткий путь
        for (let q = 0; q < 3; q++) { const o = new T.Mesh(coinGeo, coinMat); o.position.set(f.x - f.fwd[0] * (2.2 + q * 0.9), f.top + 0.9, f.z - f.fwd[1] * (2.2 + q * 0.9)); scene.add(o); levelObjs.push(o); coinsArr.push({ o, taken: false }); }
      });
    }
    if (has(level, 'skaters')) {
      const boardM = new T.MeshLambertMaterial({ color: 0x46d39a }), wM = new T.MeshLambertMaterial({ color: 0x222222 });
      for (let k = 0; k < Math.min(4 + Math.floor((level - 6) / 2), 8); k++) {
        const sp = roadSpot(true), ch = makeCourier(); ch.root.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setHex([0xb0ffb0, 0xffb0e0, 0xb0e0ff][k % 3]); } });
        const board = new T.Group(); const bd = new T.Mesh(new T.BoxGeometry(0.3, 0.05, 0.9), boardM); bd.position.y = 0.09; board.add(bd); [0.32, -0.32].forEach((zz) => { const w = new T.Mesh(new T.BoxGeometry(0.28, 0.06, 0.08), wM); w.position.set(0, 0.04, zz); board.add(w); });
        ch.root.add(board); board.scale.setScalar(1 / ch.root.scale.x); play(ch, 'Idle', 0);
        skaters.push({ ch, vertical: sp.vertical, line: sp.vertical ? sp.x : sp.z, s: sp.vertical ? sp.z : sp.x, dir: R() < 0.5 ? 1 : -1, v: 4.2 + R() * 1.5 });
      }
    }
    if (has(level, 'crane')) {
      const yel = new T.MeshLambertMaterial({ color: 0xffc531 }), steel = new T.MeshLambertMaterial({ color: 0x5a5f6a }), crate = new T.MeshLambertMaterial({ color: 0xc98d4f });
      for (let k = 0; k < Math.min(2 + Math.floor((level - 7) / 2), 5); k++) {
        let sp = null; for (let q = 0; q < 20; q++) { const t = roadSpot(true); if (far(t.x, t.z, 10) && Math.abs(t.vertical ? t.z : t.x) < HALF - 8) { sp = t; break; } } if (!sp) continue; const y0 = WALK, H = 9.5;
        const along = sp.vertical ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0), side = sp.vertical ? new T.Vector3(Math.sign(sp.off), 0, 0) : new T.Vector3(0, 0, Math.sign(sp.off));
        const base = new T.Vector3(sp.x, y0, sp.z).addScaledVector(side, 1.6);
        const tower = new T.Mesh(new T.BoxGeometry(0.6, H, 0.6), yel); tower.position.set(base.x, y0 + H / 2, base.z); tower.castShadow = true; scene.add(tower); levelObjs.push(tower);
        solidBox(base.x - 0.35, y0, base.z - 0.35, base.x + 0.35, y0 + H, base.z + 0.35);
        const jib = new T.Mesh(new T.BoxGeometry(side.x ? 4 : 0.4, 0.4, side.z ? 4 : 0.4), yel); jib.position.set(base.x - side.x * 1.6, y0 + H, base.z - side.z * 1.6); scene.add(jib); levelObjs.push(jib);
        const piv = new T.Group(); piv.position.set(sp.x, y0 + H, sp.z); scene.add(piv); levelObjs.push(piv);
        const cable = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 7.6, 6), steel); cable.position.y = -3.8; piv.add(cable);
        const load = new T.Mesh(new T.BoxGeometry(1.3, 1.1, 1.3), crate); load.position.y = -8.1; load.castShadow = true; piv.add(load);
        for (const s2 of [-1, 1]) { const c = K.cone && K.cone.clone(); if (c) { c.scale.setScalar(1.6); c.position.copy(new T.Vector3(sp.x, y0, sp.z).addScaledVector(along, s2 * 3.2)); scene.add(c); levelObjs.push(c); } }
        cranes.push({ piv, load, along, w: 1.25 + R() * 0.4, ph: R() * 6 });
      }
    }
  }
  function updateExtras(dt, tt) {
    // скейтеры
    for (const k of skaters) {
      k.s += k.dir * k.v * dt; if (Math.abs(k.s) > HALF - 6) { k.s = Math.sign(k.s) * (HALF - 6); k.dir *= -1; }
      const r = k.ch.root; if (k.vertical) { r.position.set(k.line, GROUND, k.s); r.rotation.y = k.dir > 0 ? 0 : Math.PI; } else { r.position.set(k.s, GROUND, k.line); r.rotation.y = k.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      r.position.y += Math.abs(Math.sin(tt * 3 + k.line)) * 0.05; k.ch.mixer.update(dt);
      if (mode === 'play' && stun <= 0 && Math.hypot(r.position.x - player.pos.x, r.position.z - player.pos.z) < 0.75 && player.pos.y < WALK + 1) {
        const d = new T.Vector3(player.pos.x - r.position.x, 0, player.pos.z - r.position.z).normalize(); hitPlayer(d, 8);
      }
    }
    // ездоки на самокатах: можно угнать прыжком
    for (const r of riders) {
      const root = r.ch.root; r.ch.mixer.update(dt);
      if (r.st === 'ride') {
        r.s += r.dir * r.v * dt; if (Math.abs(r.s) > HALF - 6) { r.s = Math.sign(r.s) * (HALF - 6); r.dir *= -1; }
        if (r.vertical) { root.position.set(r.line, GROUND, r.s); root.rotation.y = r.dir > 0 ? 0 : Math.PI; } else { root.position.set(r.s, GROUND, r.line); root.rotation.y = r.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
        const d = Math.hypot(root.position.x - player.pos.x, root.position.z - player.pos.z);
        if (mode === 'play' && !riding && d < 5 && !save.stealTip) { save.stealTip = 1; persist(); showTip(L.stealHint, 4); }
        if (mode === 'play' && !riding && stun <= 0 && d < 1.4 && !player.grounded && player.pos.y > WALK + 0.3) {
          r.st = 'angry'; r.t = 7; root.remove(r.sc); riding = { g: r.sc }; player.ch.root.add(r.sc); r.sc.position.set(0, 0, 0); r.sc.rotation.set(0, 0, 0); r.sc.scale.setScalar(1 / player.ch.root.scale.x);
          r.ch.cur = null; play(r.ch, 'Hit_A', 0.05); banner(L.stolen); camShake = 0.3; track('scooter'); if (window.GameAudio) GameAudio.sfx('power'); sfxHonk(true);
          later(0.9, () => { if (r.st === 'angry') showAlert(L.angry, 2); });
        }
      } else if (r.st === 'angry') {
        r.t -= dt; const dx = player.pos.x - root.position.x, dz = player.pos.z - root.position.z, d = Math.hypot(dx, dz);
        if (r.t < 5.4) { root.position.x += dx / (d || 1) * 6.2 * dt; root.position.z += dz / (d || 1) * 6.2 * dt; root.rotation.y = Math.atan2(dx, dz); play(r.ch, 'Running_A', 0.1); }
        if (d < 0.9 && mode === 'play' && stun <= 0 && r.t < 5.4) { hitPlayer(new T.Vector3(dx, 0, dz).normalize(), 7); r.t = 0; }
        if (r.t <= 0) { r.st = 'gone'; r.t = 12; root.visible = false; }
      } else if (r.st === 'gone') { r.t -= dt; if (r.t <= 0) { r.st = 'ride'; root.visible = true; root.add(r.sc = scooterMesh()); r.sc.scale.setScalar(1 / root.scale.x); r.ch.cur = null; play(r.ch, 'Idle', 0); } }
    }
    // кран
    for (const c of cranes) {
      const a = Math.sin(tt * c.w + c.ph) * 0.95; c.piv.rotation.set(c.along.z * a, 0, -c.along.x * a);
      c.load.getWorldPosition(tmpV);
      if (mode === 'play' && stun <= 0 && Math.hypot(tmpV.x - player.pos.x, tmpV.z - player.pos.z) < 1.15 && Math.abs(tmpV.y - (player.pos.y + 0.7)) < 1.2) {
        const d = new T.Vector3(c.along.x * Math.sign(Math.cos(tt * c.w + c.ph)), 0, c.along.z * Math.sign(Math.cos(tt * c.w + c.ph))); hitPlayer(d, 11);
      }
    }
    // батуты
    for (const tr of tramps) {
      tr.t = Math.max(0, tr.t - dt); tr.pad.scale.y = 1 - tr.t * 3;
      if (mode === 'play' && player.vel.y <= 0 && Math.hypot(tr.x - player.pos.x, tr.z - player.pos.z) < 0.75 && player.pos.y < WALK + 0.45 && !riding) {
        player.vel.y = Math.sqrt(2 * G * (tr.top - player.pos.y + 1.6)); player.grounded = false; player.pos.y = WALK + 0.3; tr.t = 0.3;
        player.tramp = tr; track('tramp'); player.vel.x = 0; player.vel.z = 0; play(player.ch, 'Jump_Start', 0.05); player.jumpT = 0.3;
        if (window.GameAudio) GameAudio.sfx('power');
      }
    }
    // сесть на самокат
    if (!riding && mode === 'play' && stun <= 0) for (const sc of scooters) {
      if (!sc.on || Math.hypot(sc.x - player.pos.x, sc.z - player.pos.z) > 1.1 || player.pos.y > WALK + 0.5) continue;
      sc.on = false; scene.remove(sc.g); riding = sc; track('scooter'); player.ch.root.add(sc.g); sc.g.position.set(0, 0, 0); sc.g.rotation.set(0, 0, 0); sc.g.scale.setScalar(1 / player.ch.root.scale.x);
      showAlert('🛴 ' + L.hz.scooter[1] + '!', 1.5); if (window.GameAudio) GameAudio.sfx('power'); break;
    }
  }
  function crash(dir) {
    if (!riding) return; const sc = riding; riding = null; player.ch.root.remove(sc.g);
    sc.g.scale.setScalar(1); sc.g.position.copy(player.pos); scene.add(sc.g); levelObjs.push(sc.g);
    fx.push({ m: sc.g, v: new T.Vector3(dir.x * 5, 6, dir.z * 5), life: 1.4, spin: 9 });
    banner(L.crash); camShake = 0.6;
    stun = 0; hitPlayer(new T.Vector3(-dir.x, 0, -dir.z), 9);
  }
  function sfxHonk(happy) {
    if (!window.GameAudio || !GameAudio.ctx || !GameAudio.on) return; const t = GameAudio.ctx.currentTime;
    if (happy) { GameAudio.tone(660, t, 0.08, 'square', 0.25); GameAudio.tone(880, t + 0.08, 0.12, 'square', 0.25); return; }
    GameAudio.tone(392, t, 0.28, 'square', 0.22); GameAudio.tone(494, t, 0.28, 'square', 0.18);
  }
  function sfxScreech() { if (!window.GameAudio || !GameAudio.ctx || !GameAudio.on) return; const t = GameAudio.ctx.currentTime; GameAudio.slide(2200, 900, t, 0.5, 'sawtooth', 0.18); GameAudio.slide(1800, 700, t + 0.05, 0.45, 'square', 0.1); }
  function sfxThud() { if (!window.GameAudio || !GameAudio.ctx || !GameAudio.on) return; const t = GameAudio.ctx.currentTime; GameAudio.slide(180, 45, t, 0.25, 'sine', 0.6); GameAudio._noise && GameAudio.musicGain && GameAudio._noise(t, 0.15, 0.6, 'lowpass', 600); }
  let engT = 0, honkCd = 0;
  function updateSounds(dt) {
    if (!window.GameAudio || !GameAudio.ctx || !GameAudio.on || mode !== 'play') return;
    const t = GameAudio.ctx.currentTime;
    if (riding) { engT -= dt; if (engT <= 0) { const hs = Math.hypot(player.vel.x, player.vel.z); engT = 0.09; GameAudio.tone(70 + hs * 9, t, 0.1, 'sawtooth', 0.05); } }
    honkCd -= dt;
    if (honkCd <= 0 && player.pos.y < WALK + 0.2) for (const c of cars) {
      if (c.v < 4) continue; const p = c.obj.position, ahead = c.ax === 'x' ? (player.pos.x - p.x) * c.dir : (player.pos.z - p.z) * c.dir, lat = c.ax === 'x' ? Math.abs(player.pos.z - p.z) : Math.abs(player.pos.x - p.x);
      if (ahead > 1 && ahead < 7 && lat < 1.4) { sfxHonk(); honkCd = 2.5; break; }
    }
  }
  const inPuddle = (x, z) => puddles.some((q) => Math.hypot(q.x - x, q.z - z) < q.r);

  // ---- Физика тел ----
  function makeBody(hw, h) { return { pos: new T.Vector3(), vel: new T.Vector3(), hw, h, grounded: false, ground: null, landedV: 0 }; }
  function bodyBox(b, out) { out.min.set(b.pos.x - b.hw, b.pos.y + 0.02, b.pos.z - b.hw); out.max.set(b.pos.x + b.hw, b.pos.y + b.h, b.pos.z + b.hw); return out; }
  function moveBody(b, dt) {
    const bb = new T.Box3(); b.landedV = 0; const wasGround = b.grounded; b.grounded = false; b.ground = null;
    for (const ax of ['x', 'z', 'y']) {
      const d = b.vel[ax] * dt; if (!d && ax !== 'y') continue;
      const prevY = b.pos.y; b.pos[ax] += d; bodyBox(b, bb);
      for (const s of solids) {
        if (!s.active || !bb.intersectsBox(s.box)) continue;
        if (ax === 'y') { if (d <= 0) { b.landedV = -b.vel.y; b.pos.y = s.box.max.y; b.vel.y = 0; b.grounded = true; b.ground = s; } else { b.pos.y = s.box.min.y - b.h - 0.001; b.vel.y = 0; } }
        else {
          const top = s.box.max.y - b.pos.y;
          if (top > 0 && top < 0.35 && b.vel.y <= 0.1) { b.pos.y = s.box.max.y; continue; }
          if (b.pos.y < GROUND - 0.2) { /* внутри люка — стены не проверяем */ }
          if (d > 0) b.pos[ax] = s.box.min[ax] - b.hw - 0.001; else b.pos[ax] = s.box.max[ax] + b.hw + 0.001; b.vel[ax] = 0;
        }
        bodyBox(b, bb);
      }
      if (ax === 'y' && !b.grounded && d <= 0 && b.pos.y < GROUND && prevY >= GROUND - 0.02 && !inHole(b.pos.x, b.pos.z)) {
        b.landedV = -b.vel.y; b.pos.y = GROUND; b.vel.y = 0; b.grounded = true; b.ground = null;
      }
    }
    if (!b.grounded && wasGround && b.vel.y <= 0 && Math.abs(b.pos.y - GROUND) < 0.06 && !inHole(b.pos.x, b.pos.z)) { b.pos.y = GROUND; b.vel.y = 0; b.grounded = true; }
  }

  // ---- Персонаж ----
  function makeCourier(tmpl, clips) {
    tmpl = tmpl || courierTmpl; clips = clips || courierClips;
    const root = T.SkeletonUtils.clone(tmpl); root.scale.setScalar(COURIER_H / 2.19);
    const bones = {};
    root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; if (/Crossbow|Knife|Dagger/i.test(m.name)) m.visible = false; } if (m.isBone) bones[m.name] = m; });
    scene.add(root);
    const mixer = new T.AnimationMixer(root), act = {};
    clips.forEach((c) => { act[c.name] = mixer.clipAction(c); });
    ['Jump_Start', 'Jump_Land', 'Hit_A', 'PickUp'].forEach((n) => { if (act[n]) { act[n].setLoop(T.LoopOnce); act[n].clampWhenFinished = true; } });
    return { root, mixer, act, cur: null, bones };
  }
  function play(ch, name, fade) {
    if (ch.cur === name || !ch.act[name]) return;
    const next = ch.act[name]; next.reset(); next.play();
    if (ch.cur && ch.act[ch.cur]) ch.act[ch.cur].crossFadeTo(next, fade == null ? 0.12 : fade, false);
    ch.cur = name;
  }
  const CARRY = { f: 0.33, y: 0.5, ul: [-1.25, 0, 0.35], ll: [-0.35, 0, 0], ur: [-1.25, 0, -0.35], lr: [-0.35, 0, 0] };
  function carryPose(ch) { const b = ch.bones, set = (bone, r) => { if (bone) bone.rotation.set(r[0], r[1], r[2]); }; set(b.upperarml, CARRY.ul); set(b.lowerarml, CARRY.ll); set(b.upperarmr, CARRY.ur); set(b.lowerarmr, CARRY.lr); }

  const parcelTex = {};
  function parcelLook(type) {
    if (!parcelTex[type]) parcelTex[type] = texCanvas(128, 128, (x, w, h) => {
      if (type === 'pizza') { x.fillStyle = '#f4ead8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d6332e'; x.beginPath(); x.arc(64, 60, 34, 0, 7); x.fill(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(64, 60, 26, 0, 7); x.fill();
        x.fillStyle = '#c0392b'; [[54, 50], [74, 52], [62, 70], [78, 68], [50, 66]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); }); x.fillStyle = '#b03030'; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.fillText('PIZZA', 64, 118); }
      else if (type === 'fragile') { x.fillStyle = '#e8f4ff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a7bd5'; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#e5304d'; x.font = 'bold 20px Arial'; x.textAlign = 'center'; x.fillText('FRAGILE', 64, 40);
        x.fillStyle = '#3a7bd5'; x.beginPath(); x.moveTo(48, 54); x.lineTo(80, 54); x.lineTo(72, 80); x.lineTo(56, 80); x.fill(); x.fillRect(62, 80, 4, 20); x.fillRect(52, 100, 24, 5); }
      else if (type === 'heavy') { x.fillStyle = '#6b7280'; x.fillRect(0, 0, w, h); x.strokeStyle = '#374151'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.beginPath(); x.moveTo(10, 10); x.lineTo(118, 118); x.moveTo(118, 10); x.lineTo(10, 118); x.stroke();
        x.fillStyle = '#ffd23f'; x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('100kg', 64, 74); }
      else { x.fillStyle = '#c98d4f'; x.fillRect(0, 0, w, h); x.fillStyle = '#b77a3e'; for (let i = 0; i < 9; i++) x.fillRect(0, i * 15 + 3, w, 2); x.fillStyle = '#e8c58c'; x.fillRect(w / 2 - 11, 0, 22, h); x.strokeStyle = '#7a4a1e'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#d23b3b'; x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('▲▲', w / 2, h - 18); }
    });
    parcel.mesh.material.map = parcelTex[type]; parcel.mesh.material.needsUpdate = true;
    parcel.mesh.scale.set(type === 'heavy' ? 1.3 : 1, type === 'pizza' ? 0.35 : type === 'heavy' ? 1.3 : 1, type === 'heavy' ? 1.3 : 1);
  }
  function makeParcel() {
    const tex = texCanvas(128, 128, (x, w, h) => {
      x.fillStyle = '#c98d4f'; x.fillRect(0, 0, w, h); x.fillStyle = '#b77a3e'; for (let i = 0; i < 9; i++) x.fillRect(0, i * 15 + 3, w, 2);
      x.fillStyle = '#e8c58c'; x.fillRect(w / 2 - 11, 0, 22, h); x.strokeStyle = '#7a4a1e'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
      x.fillStyle = '#d23b3b'; x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('▲▲', w / 2, h - 18);
    });
    const m = new T.Mesh(new T.BoxGeometry(BOX.hw * 2, BOX.h, BOX.hw * 2), new T.MeshStandardMaterial({ map: tex, roughness: 0.8 })); m.castShadow = true; scene.add(m);
    return Object.assign(makeBody(BOX.hw, BOX.h), { mesh: m, state: 'carried', spin: new T.Vector3(), pickCd: 0 });
  }

  // ---- Игровой цикл ----
  const input = { x: 0, y: 0, jump: 0, keys: {} };
  let stun = 0, carrying = true, deadT = 0, alertT = 0, camShake = 0, safePos = null;

  function resetPlayerAt(p) { player.pos.copy(p); player.vel.set(0, 0, 0); stun = 0; if (parcel.state !== 'free' && parcel.state !== 'none' && !(order && order.phase === 'pickup')) { parcel.state = 'carried'; carrying = true; parcel.mesh.visible = true; } }
  function startLevel() { startShift(); }
  function startShift() {
    laters = []; results = []; orderIdx = 0; hearts = 3; shiftTips = 0; order = null;
    buildCity(save.level);
    eagle.enabled = has(save.level, 'eagle');
    parcel.state = 'carried'; carrying = true; parcel.mesh.visible = true;
    resetPlayerAt(startPos); player.ch.root.visible = true; player.yaw = 0;
    safePos = startPos.clone(); levelTime = 0; runCoins = 0; mode = 'play';
    $('lvl').textContent = save.level; $('coins').textContent = save.coins; $('parcel-alert').classList.add('hidden');
    ['start', 'end', 'pause'].forEach((id) => $(id).classList.add('hidden'));
    placeRecipient(null); renderHearts();
    newOrder(true);
    { // курьер стоит у двери: камеру ставим вдоль тротуара, лицом в сторону адреса
      let f0 = cityFronts[0], bd = 1e9; for (const f of cityFronts) { const d = Math.hypot(f.x - startPos.x, f.z - startPos.z); if (d < bd) { bd = d; f0 = f; } }
      const sx = -f0.fwd[1], sz = f0.fwd[0], sg = (target.x - startPos.x) * sx + (target.z - startPos.z) * sz >= 0 ? 1 : -1;
      camYaw = player.yaw = Math.atan2(sx * sg, sz * sg); camDist = 6.6;
      player.pos.x += f0.fwd[0] * 0.6; player.pos.z += f0.fwd[1] * 0.6;
    }
    camera.position.set(player.pos.x - Math.sin(camYaw) * 6.6, player.pos.y + 3.7, player.pos.z - Math.cos(camYaw) * 6.6);
    window.YSDK.event('level_started', save.level);
    tut = save.level === 1 ? 0 : -1; tutT = 0;
    if (tut === 0) { const pc = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches; showTip(pc ? L.tutMovePc : L.tutMoveTouch, 0); }
    else $('tip').classList.add('hidden');
    if (NEW_IN[save.level]) showIntro(NEW_IN[save.level]);
  }
  function showTip(text, sec) { const t = $('tip'); t.innerHTML = text; t.classList.remove('hidden'); clearTimeout(showTip._t); if (sec) showTip._t = setTimeout(() => t.classList.add('hidden'), sec * 1000); }
  function showIntro(keys) {
    mode = 'intro';
    $('intro-items').innerHTML = keys.map((k) => { const h = L.hz[k]; return '<div class="intro-item"><div class="ii-ico">' + h[0] + '</div><div><b>' + h[1] + '</b><br><span>' + h[2] + '</span></div></div>'; }).join('');
    $('intro').classList.remove('hidden');
  }
  function closeIntro() { if (mode !== 'intro') return; $('intro').classList.add('hidden'); mode = 'play'; if (window.GameAudio) GameAudio.sfx('click'); }
  function pickType(first) {
    const lv = save.level, pool = ['normal'];
    ['pizza', 'fragile', 'heavy'].forEach((k) => { if (has(lv, k)) pool.push(k); });
    if (first && NEW_IN[lv]) { const nt = NEW_IN[lv].find((k) => ['pizza', 'fragile', 'heavy'].indexOf(k) >= 0); if (nt) return nt; }
    if (pool.length > 1 && Math.random() < 0.7) return pool[1 + Math.floor(Math.random() * (pool.length - 1))];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function newOrder(first) {
    orderIdx++;
    const type = pickType(first);
    const express = save.level >= 3 && orderIdx === ORDERS && Math.random() < 0.7;
    const p = player.pos, want = express ? 70 + Math.random() * 25 : Math.min(14 + save.level * 4 + orderIdx * 3, 60) + (save.level === 1 && orderIdx === 1 ? -8 : 0);
    let best = null, bd = 1e9;
    for (const f of cityFronts) { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < 9) continue; const sc = Math.abs(d - want) + Math.random() * 6; if (sc < bd) { bd = sc; best = f; } }
    let pickF = null, path0 = 0;
    if (has(save.level, 'pickup')) {
      let bp = 1e9; for (const f of cityFronts) { if (f === best) continue; const d = Math.hypot(f.x - p.x, f.z - p.z), d2 = Math.hypot(f.x - best.x, f.z - best.z); if (d < 7 || d2 < 9) continue; const sc = Math.abs(d - 13) + Math.random() * 5; if (sc < bp) { bp = sc; pickF = f; } }
      if (pickF) path0 = Math.abs(pickF.x - p.x) + Math.abs(pickF.z - p.z);
    }
    target.set(best.x, WALK, best.z); targetFwd = best.fwd;
    const path = path0 + (pickF ? Math.abs(target.x - pickF.x) + Math.abs(target.z - pickF.z) : Math.abs(target.x - p.x) + Math.abs(target.z - p.z));
    let limit = path / 3.6 + 9 + (save.up.time || 0) * 2; if (type === 'pizza') limit *= 0.8; if (type === 'heavy') limit *= 1.35;
    const count = has(save.level, 'stack') && type !== 'heavy' ? Math.min(2 + Math.floor(Math.random() * (save.level >= 8 ? 3 : 2)), 4) : 1;
    if (express) limit *= 0.9;
    order = { express, type, limit: Math.round(limit + (count - 1) * 3), t: 0, drops: 0, late: false, count, lost: 0, phase: pickF ? 'pickup' : 'deliver', pickF };
    parcelLook(type); stack.forEach((m) => scene.remove(m)); stack = []; sway = 0;
    if (pickF) {
      parcel.state = 'none'; carrying = false; parcel.mesh.visible = false;
      ring.material.color.setHex(0x4fb0ff); marker.children.forEach((m) => m.material.color.setHex(0x4fb0ff));
      ring.position.set(pickF.x, WALK + 0.04, pickF.z); marker.position.set(pickF.x, WALK + 4.2, pickF.z);
      if (!pickupObj) { pickupObj = new T.Group(); for (let q = 0; q < 3; q++) { const b = new T.Mesh(new T.BoxGeometry(0.5, 0.45, 0.5), parcel.mesh.material.clone()); b.position.set((q - 1) * 0.55, 0.23, 0); b.rotation.y = q * 0.3; b.castShadow = true; pickupObj.add(b); } const tb = new T.Mesh(new T.BoxGeometry(0.5, 0.45, 0.5), parcel.mesh.material.clone()); tb.position.set(0.2, 0.68, 0.05); pickupObj.add(tb); scene.add(pickupObj); levelObjs.push(pickupObj); }
      pickupObj.visible = true; pickupObj.position.set(pickF.x - pickF.fwd[0] * 0.6, WALK, pickF.z - pickF.fwd[1] * 0.6); pickupObj.rotation.y = Math.atan2(pickF.fwd[0], pickF.fwd[1]);
      pickupObj.children.forEach((m) => { m.material.map = parcelTex[type]; m.material.needsUpdate = true; });
    } else { if (pickupObj) pickupObj.visible = false; giveParcels(); }
    placeRecipient(best); if (pickF) recipient.ch.root.visible = false;
    $('o-ico').textContent = L.hz[type] ? L.hz[type][0] : '📦'; $('o-name').textContent = L.tn[type]; $('ord').textContent = orderIdx + '/' + ORDERS;
    $('order').classList.remove('done', 'late');
    $('o-name').textContent = (express ? L.express + ' · ' : '') + L.tn[type] + (order.count > 1 ? ' ×' + order.count : '');
    if (express) later(first ? 0.2 : 2.4, () => banner(L.express, L.expressHint));
    if (!first) { banner(L.newOrder, (pickF ? L.pickupGo : L.tn[type] + ' — ' + L.th[type])); if (window.GameAudio) GameAudio.sfx('power'); }
    else if (pickF) showAlert(L.pickupGo, 3);
    else if (type !== 'normal') showAlert(L.th[type], 3);
  }
  function giveParcels() {
    parcel.state = 'carried'; carrying = true; parcel.mesh.visible = true; stack.forEach((m) => scene.remove(m)); stack = [];
    for (let q = 1; q < order.count; q++) { const m = parcel.mesh.clone(); m.material = parcel.mesh.material; scene.add(m); stack.push(m); }
    ring.material.color.setHex(0x3dff7a); marker.children.forEach((m) => m.material.color.setHex(0x3dff7a));
    ring.position.set(target.x, WALK + 0.04, target.z); marker.position.set(target.x, WALK + 4.2, target.z);
  }
  function pickUpOrder() {
    order.phase = 'deliver'; if (pickupObj) pickupObj.visible = false; giveParcels(); recipient.ch.root.visible = true;
    banner(L.picked, L.tn[order.type] + ' — ' + L.th[order.type]); if (window.GameAudio) GameAudio.sfx('perfect');
  }
  function dropTopOfStack(reasonFly) {
    if (!stack.length) return false;
    const m = stack.pop(); order.lost++; fx.push({ m, v: new T.Vector3((Math.random() - 0.5) * 6, 5, (Math.random() - 0.5) * 6), life: 1.2, spin: 8 });
    showAlert(L.lostOne, 1.6); $('o-name').textContent = L.tn[order.type] + (stack.length ? ' ×' + (stack.length + 1) : ''); return true;
  }
  function placeRecipient(f) {
    if (!recipient) {
      const ch = makeCourier(); ch.root.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); } }); recipient = { ch, holding: false };
    }
    const r = recipient; r.holding = false; r.ch.root.visible = !!f;
    if (!f) return;
    const tint = [0xffd0d0, 0xd0e4ff, 0xd8ffd0, 0xfff0c0, 0xf0d0ff][orderIdx % 5];
    r.ch.root.traverse((m) => { if (m.isMesh) m.material.color.setHex(tint); });
    r.ch.root.position.set(f.x - f.fwd[0] * 0.55, WALK, f.z - f.fwd[1] * 0.55); r.ch.root.rotation.y = Math.atan2(f.fwd[0], f.fwd[1]);
    r.ch.cur = null; play(r.ch, 'Idle', 0);
  }
  function renderHearts() { let h = ''; for (let i = 0; i < 3; i++) h += '<span class="' + (i < hearts ? '' : 'lost') + '">❤️</span>'; $('hearts').innerHTML = h; }
  function banner(text, sub) {
    const b = $('banner'); b.innerHTML = text + (sub ? '<small>' + sub + '</small>' : ''); b.classList.remove('hidden');
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(banner._t); banner._t = setTimeout(() => b.classList.add('hidden'), 2200);
  }
  function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  function onDrop() {
    if (!order || order.type !== 'fragile') return false;
    order.drops++; if (order.drops >= 2) { later(0.5, () => { if (parcel.state === 'free') { parcel.state = 'lost'; parcel.mesh.visible = false; splash(parcel.mesh.position, 0x9fd0ff); failOrder('broken'); } }); return true; }
    return false;
  }
  function hitPlayer(dir, power) {
    if (stun > 0 || mode !== 'play') return;
    if (riding) { const sc = riding; riding = null; player.ch.root.remove(sc.g); sc.g.scale.setScalar(1); sc.g.position.copy(player.pos); scene.add(sc.g); levelObjs.push(sc.g); fx.push({ m: sc.g, v: new T.Vector3(dir.x * 5, 6, dir.z * 5), life: 1.4, spin: 9 }); banner(L.crash); }
    const gripSave = carrying && Math.random() < (save.up.grip || 0) * 0.12;
    if (carrying && stack.length && !gripSave) { dropTopOfStack(); while (stack.length && Math.random() < 0.35) dropTopOfStack(); }
    stun = 1.0; camShake = 0.45; const pw = power || 9; flash();
    player.vel.set(dir.x * pw, 8, dir.z * pw);
    play(player.ch, 'Hit_A', 0.05);
    if (gripSave) showAlert(L.grip, 1.5);
    else if (carrying) {
      carrying = false; parcel.state = 'free'; parcel.pickCd = 0.7;
      parcel.vel.set(dir.x * pw * 0.7 + (Math.random() - 0.5) * 2, 9, dir.z * pw * 0.7 + (Math.random() - 0.5) * 2);
      parcel.spin.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 10 - 5);
      if (!onDrop()) showAlert(L.dropped);
    }
    if (window.GameAudio) GameAudio.sfx('fail');
  }

  function update(dt) {
    const t = clock.elapsedTime;
    updateLights(dt); updateCars(dt);
    for (const c of coinsArr) if (!c.taken) c.o.rotation.y += dt * 3;
    if (ring) { ring.material.opacity = 0.55 + Math.sin(t * 5) * 0.3; marker.position.y = WALK + 4.2 + Math.sin(t * 3) * 0.35; marker.rotation.y += dt * 2; }
    if (mode === 'play' || mode === 'win') updatePlayer(dt);
    if (parcel.state === 'free' || parcel.state === 'carried' || parcel.state === 'eagle') updateParcel(dt);
    if (mode === 'play' || mode === 'dead') { updateDogs(dt); updateEagle(dt, t); slipCheck(); } updateJets(dt, t); updateExtras(dt, t); updateSounds(dt);
    if (mode === 'play') { levelTime += dt; checkCars();
      if (order) { order.t += dt; if (!order.late && order.t > order.limit) { order.late = true; $('order').classList.add('late'); showAlert(order.type === 'pizza' ? L.cold : L.late, 2.5); if (window.GameAudio) GameAudio.sfx('fail'); } }
      if (tut === 0 && Math.hypot(player.pos.x - startPos.x, player.pos.z - startPos.z) > 3) { tut = 1; showTip(L.tutGo, 0); }
      else if (tut === 1 && (tutT += dt) > 7) { tut = 2; showTip(L.tutJump, 5); }
    }
    for (let i = laters.length - 1; i >= 0; i--) { const l = laters[i]; l.t -= dt; if (l.t <= 0) { laters.splice(i, 1); l.fn(); } }
    if (recipient && recipient.ch.root.visible) { recipient.ch.mixer.update(dt); if (recipient.holding) { carryPose(recipient.ch); const r = recipient.ch.root; parcel.mesh.position.set(r.position.x + Math.sin(r.rotation.y) * 0.33, WALK + CARRY.y, r.position.z + Math.cos(r.rotation.y) * 0.33); parcel.mesh.rotation.set(0, r.rotation.y, 0); } }
    if (order) { const left = Math.max(0, order.limit - order.t); $('o-fill').style.width = (order.late ? 0 : left / order.limit * 100) + '%'; $('o-time').textContent = order.late ? '0:00' : Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); }
    if (mode === 'dead') { deadT -= dt; if (deadT <= 0) { mode = 'play'; resetPlayerAt(safePos); player.ch.root.visible = true; } }
    updateFx(dt); updateCamera(dt); updateFade();
    if (alertT > 0) { alertT -= dt; if (alertT <= 0) $('parcel-alert').classList.add('hidden'); }
    // постоянная подсказка, пока посылка не в руках
    { const a = $('parcel-alert'), need = mode === 'play' && (parcel.state === 'free' || parcel.state === 'eagle') && alertT <= 0;
      if (need) { if (a.textContent !== L.pickup) a.textContent = L.pickup; a.classList.remove('hidden'); a.classList.add('pick'); }
      else if (a.classList.contains('pick')) { a.classList.remove('pick'); if (alertT <= 0) a.classList.add('hidden'); } }
    // HUD: расстояние до адреса
    const lostP = parcel.state === 'free' || parcel.state === 'eagle', toPick = order && order.phase === 'pickup'; const src = lostP ? parcel.pos : player.pos;
    { const tg = toPick ? order.pickF : target; $('dist').textContent = Math.round(Math.hypot(tg.x - src.x, tg.z - src.z) / 1.1) + ' m'; }
    if (gps) { gps.visible = mode === 'play'; const p = player.pos; const goal = lostP ? parcel.pos : toPick ? order.pickF : target, ga = Math.atan2(goal.x - p.x, goal.z - p.z); gps.position.set(p.x + Math.sin(ga) * 1.25, p.y + 0.18 + Math.sin(clock.elapsedTime * 6) * 0.05, p.z + Math.cos(ga) * 1.25); gps.rotation.y = ga; gps.children.forEach((m) => m.material.color.setHex(lostP ? 0xff5a5a : toPick ? 0x4fb0ff : 0xffd23f)); }
  }

  function updatePlayer(dt) {
    const p = player;
    let ix = input.x, iy = input.y;
    if (input.keys.left) ix -= 1; if (input.keys.right) ix += 1; if (input.keys.up) iy += 1; if (input.keys.down) iy -= 1;
    const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    if (mode === 'win') { ix = 0; iy = 0; }
    const ctrl = stun > 0 ? 0.12 : 1;
    const wet = p.grounded && inPuddle(p.pos.x, p.pos.z), a = 1 - Math.exp(-(wet ? 0.9 : riding ? 3.2 : p.grounded ? 14 : 6) * dt * ctrl);
    const heavy = carrying && order && order.type === 'heavy', spd = SPEED * (1 + (save.up.speed || 0) * 0.05) * (riding ? 1.85 : 1) * (heavy ? 0.7 : 1);
    const fx = Math.sin(camYaw), fz = Math.cos(camYaw), mx = fx * iy - fz * ix, mz = fz * iy + fx * ix;
    p.vel.x += (mx * spd - p.vel.x) * a; p.vel.z += (mz * spd - p.vel.z) * a;
    // камера плавно заходит за спину, когда бежим не «на камеру»
    if (stun <= 0 && Math.hypot(ix, iy) > 0.2 && mode === 'play') { let d = p.yaw - camYaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) < 2.3) camYaw += d * Math.min(1, dt * 1.7); }
    p.vel.y -= G * dt;
    p.coyote = p.grounded ? 0.12 : Math.max(0, (p.coyote || 0) - dt);
    if (input.jump > 0) input.jump -= dt;
    if (input.jump > 0 && p.coyote > 0 && stun <= 0 && mode === 'play' && !riding) { p.vel.y = JUMP_V * (carrying && order && order.type === 'heavy' ? 0.85 : 1); p.coyote = 0; input.jump = 0; play(p.ch, 'Jump_Start', 0.05); p.jumpT = 0.25; if (window.GameAudio) GameAudio.sfx('move'); }
    if (p.tramp) { const tr = p.tramp; if (p.pos.y > tr.top + 0.3 || p.vel.y < 0) { p.vel.x = -tr.fwd[0] * 4.2; p.vel.z = -tr.fwd[1] * 4.2; } else { p.vel.x = 0; p.vel.z = 0; } }
    const wasAir = !p.grounded, hs0 = Math.hypot(p.vel.x, p.vel.z), vx0 = p.vel.x, vz0 = p.vel.z;
    moveBody(p, dt);
    if (riding && hs0 > 7.5 && Math.hypot(p.vel.x, p.vel.z) < hs0 * 0.45 && mode === 'play') crash(new T.Vector3(vx0 / hs0, 0, vz0 / hs0));
    if (p.grounded && wasAir && p.landedV > 6) p.landT = 0.18;
    if (p.tramp && p.grounded && p.vel.y <= 0 && !wasAir === false) p.tramp = null;
    if (p.grounded && p.pos.y < WALK + 0.05 && !inHole(p.pos.x, p.pos.z)) { if (!safePos) safePos = new T.Vector3(); if (stun <= 0) safePos.copy(p.pos); }
    if (stun > 0) stun -= dt;
    const hs = Math.hypot(p.vel.x, p.vel.z);
    if (hs > 0.6 && stun <= 0) { const ty = Math.atan2(p.vel.x, p.vel.z); let d = ty - p.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.yaw += d * Math.min(1, dt * 14); }
    const ch = p.ch; ch.root.position.copy(p.pos); ch.root.rotation.y = p.yaw;
    if (mode === 'win') play(ch, 'Cheer', 0.2);
    else if (stun > 0) { /* Hit_A */ }
    else if (!p.grounded) { if ((p.jumpT -= dt) <= 0) play(ch, 'Jump_Idle', 0.15); }
    else if (p.landT > 0) { p.landT -= dt; play(ch, 'Jump_Land', 0.05); }
    else if (riding) play(ch, 'Idle', 0.15);
    else if (hs > 0.8) { play(ch, 'Running_A', 0.12); ch.act.Running_A.timeScale = Math.min(1.4, hs / 5); }
    else play(ch, 'Idle', 0.2);
    ch.mixer.update(dt);
    if (carrying) carryPose(ch);
    // пыль из-под ног / самоката, кувырок при ударе
    dustT -= dt; if (p.grounded && hs > 3.5 && dustT <= 0) { dustT = riding ? 0.05 : 0.11; puff(p.pos.x - Math.sin(p.yaw) * 0.3, p.pos.y + 0.1, p.pos.z - Math.cos(p.yaw) * 0.3, inPuddle(p.pos.x, p.pos.z) ? 0x9fd8ff : 0xd9d2c4, riding ? 1.3 : 0.9); }
    if (stun > 0.2 && !p.grounded) { p.flip = (p.flip || 0) + dt * 13; ch.root.rotation.x = p.flip; } else if (p.flip) { p.flip = 0; ch.root.rotation.x = 0; if (p.grounded && stun > 0) { puff(p.pos.x, p.pos.y + 0.1, p.pos.z, 0xd9d2c4, 2); sfxThud(); } }
    if (p.pos.y < GROUND - 3 && mode === 'play') die();
    const mr = 1.05 + (save.up.magnet || 0) * 0.9;
    for (const c of coinsArr) if (!c.taken && c.o.position.distanceToSquared(tmpV.set(p.pos.x, p.pos.y + 0.8, p.pos.z)) < mr * mr) {
      c.taken = true; c.o.visible = false; runCoins++; save.coins++; track('coins'); const cc = $('coins').parentElement; cc.classList.remove('bump'); void cc.offsetWidth; cc.classList.add('bump'); $('coins').textContent = save.coins; if (window.GameAudio) GameAudio.sfx('coin');
    }
    if (mode === 'play' && order && order.phase === 'pickup' && Math.hypot(p.pos.x - order.pickF.x, p.pos.z - order.pickF.z) < 1.5 && p.pos.y < WALK + 1) pickUpOrder();
    if (mode === 'play' && carrying && order && order.phase === 'deliver' && Math.hypot(p.pos.x - target.x, p.pos.z - target.z) < 1.4 && p.pos.y < WALK + 1) win();
  }

  function updateParcel(dt) {
    const b = parcel;
    if (b.state === 'carried') {
      const p = player, fx2 = Math.sin(p.yaw), fz = Math.cos(p.yaw);
      b.mesh.position.set(p.pos.x + fx2 * CARRY.f, p.pos.y + CARRY.y, p.pos.z + fz * CARRY.f); b.mesh.rotation.set(0, p.yaw, 0);
      b.pos.copy(b.mesh.position); b.pos.y -= BOX.h / 2;
      if (stack.length) {
        const hs = Math.hypot(p.vel.x, p.vel.z), yr = (p.yaw - (p.lastYaw == null ? p.yaw : p.lastYaw)); p.lastYaw = p.yaw;
        const w = Math.max(-1.5, Math.min(1.5, (Math.abs(yr) > 1 ? 0 : yr) / Math.max(dt, 0.001) * hs * 0.05)) + (riding ? Math.sin(clock.elapsedTime * 9) * 0.08 : 0);
        sway += (w - sway) * Math.min(1, dt * 3.5); sway *= Math.exp(-dt * 0.6);
        const hgt = BOX.h * b.mesh.scale.y, rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
        stack.forEach((m, q) => { const k = q + 1, off = sway * k * k * 0.06; m.position.set(b.mesh.position.x + rx * off, b.mesh.position.y + hgt * k, b.mesh.position.z + rz * off); m.rotation.set(0, p.yaw, -sway * k * 0.12); m.scale.copy(b.mesh.scale); });
        if (Math.abs(sway) > 1.0 && mode === 'play') { dropTopOfStack(); sway *= 0.4; if (window.GameAudio) GameAudio.sfx('fail'); }
      }
      return;
    }
    if (b.state === 'eagle') { b.mesh.position.set(eagle.g.position.x, eagle.g.position.y - 0.9, eagle.g.position.z); b.mesh.rotation.set(0, eagle.g.rotation.y, 0); b.pos.copy(b.mesh.position); b.pos.y -= BOX.h / 2; return; }
    b.vel.y -= G * dt;
    if (b.grounded) { const f = Math.exp(-6 * dt); b.vel.x *= f; b.vel.z *= f; b.spin.multiplyScalar(f); }
    moveBody(b, dt);
    if (b.grounded && b.landedV > 4) { b.vel.y = b.landedV * 0.3; b.grounded = false; }
    b.mesh.position.set(b.pos.x, b.pos.y + BOX.h / 2, b.pos.z);
    b.mesh.rotation.x += b.spin.x * dt; b.mesh.rotation.y += b.spin.y * dt; b.mesh.rotation.z += b.spin.z * dt;
    if (b.grounded && b.spin.lengthSq() < 0.5) { b.mesh.rotation.x *= 0.8; b.mesh.rotation.z *= 0.8; }
    if (b.pickCd > 0) b.pickCd -= dt;
    if (mode === 'play' && stun <= 0 && b.pickCd <= 0) {
      const dx = b.pos.x - player.pos.x, dz = b.pos.z - player.pos.z, dy = b.pos.y - player.pos.y;
      if (dx * dx + dz * dz < 0.8 && dy > -0.6 && dy < 1.2) { b.state = 'carried'; carrying = true; $('parcel-alert').classList.add('hidden'); $('parcel-alert').classList.remove('pick'); alertT = 0; if (window.GameAudio) GameAudio.sfx('perfect'); }
    }
    if (b.pos.y < GROUND - 2.5 && b.state === 'free') { b.state = 'lost'; b.mesh.visible = false; lose('fell'); }
  }

  function checkCars() {
    const pb = bodyBox(player, new T.Box3());
    for (const c of cars) {
      if (c.v < 0.5) continue;
      carBox(c, tmpBox);
      if (stun <= 0 && tmpBox.intersectsBox(pb)) {
        const fwd = c.ax === 'x' ? new T.Vector3(c.dir, 0, 0) : new T.Vector3(0, 0, c.dir);
        const side = c.ax === 'x' ? new T.Vector3(0, 0, Math.sign(player.pos.z - c.line) || 1) : new T.Vector3(Math.sign(player.pos.x - c.line) || 1, 0, 0);
        hitPlayer(fwd.multiplyScalar(0.8).add(side.multiplyScalar(0.6)).normalize(), 10);
      }
      if (parcel.state === 'free' && parcel.grounded && order) { const qb = bodyBox(parcel, new T.Box3()); if (tmpBox.intersectsBox(qb)) { parcel.state = 'crushed'; parcel.mesh.scale.set(1.4, 0.15, 1.4); parcel.mesh.position.y = GROUND + 0.04; parcel.mesh.rotation.set(0, parcel.mesh.rotation.y, 0); lose('crushed'); } }
    }
  }
  function lose(reason) { failOrder(reason); }
  function failOrder(reason) {
    if (!order) return;
    const o = order; order = null; hearts--; renderHearts(); camShake = 0.35; stack.forEach((m) => scene.remove(m)); stack = [];
    results.push({ type: o.type, stars: 0, tip: 0, fail: true });
    if (reason === 'fell') splash(parcel.pos, 0x333333); else if (reason === 'crushed') splash(parcel.mesh.position, 0xc98d4f);
    const txt = reason === 'crushed' ? L.crushed : reason === 'broken' ? L.broken : L.fell;
    showAlert(txt + L.failHeart, 2.4); if (window.GameAudio) GameAudio.sfx('fail');
    $('order').classList.add('late');
    if (hearts <= 0) { later(1.4, () => endShift(false)); return; }
    later(1.6, () => { parcel.mesh.scale.set(1, 1, 1); if (mode === 'play' || mode === 'dead') { if (orderIdx >= ORDERS) endShift(true); else newOrder(false); } });
  }
  function die() {
    mode = 'dead'; deadT = 1.0; player.ch.root.visible = false;
    if (carrying) { carrying = false; parcel.state = 'lost'; parcel.mesh.visible = false; failOrder('fell'); }
    if (window.GameAudio) GameAudio.sfx('fail');
  }
  function win() {
    const o = order; order = null; carrying = false; parcel.state = 'placed';
    const stars = Math.max(1, (o.late ? 1 : (o.drops === 0 && o.t < o.limit * 0.6 ? 3 : 2)) - o.lost);
    const tip = Math.round(([0, 4, 12, 25][stars] + save.level * 2 + ({ pizza: 6, fragile: 8, heavy: 7 }[o.type] || 0)) * (o.count - o.lost) / Math.max(1, o.count) * (o.count > 1 ? 1.6 : 1) * (o.express ? 2.5 : 1));
    stack.forEach((m) => scene.remove(m)); stack = [];
    results.push({ type: o.type, stars, tip }); shiftTips += tip; track('deliver'); if (stars === 3) track('stars3'); if (o.type === 'pizza') track('pizza'); addXP(10 + stars * 6); save.coins += tip; save.stars = (save.stars || 0) + stars; persist();
    $('coins').textContent = save.coins; $('order').classList.add('done');
    recipient.holding = true; recipient.ch.cur = null; play(recipient.ch, 'Cheer', 0.1);
    confetti(target, 60); if (window.GameAudio) GameAudio.sfx('win'); sfxHonk(true); for (let q = 0; q < 6; q++) puff(target.x + (Math.random() - 0.5), WALK + 1.6 + q * 0.2, target.z + (Math.random() - 0.5), 0xff6b8a, 0.7);
    banner('★'.repeat(stars) + '<span style="opacity:.3">' + '★'.repeat(3 - stars) + '</span>', '+' + tip + ' ◆');
    if (tut >= 0) { tut = 3; showTip(L.tutNice, 4); }
    later(1.8, () => { if (mode !== 'play') return; if (orderIdx >= ORDERS) endShift(true); else newOrder(false); });
  }
  function endShift(ok) {
    if (mode === 'over') return;
    mode = 'over'; laters = []; $('tip').classList.add('hidden'); $('parcel-alert').classList.add('hidden');
    window.YSDK.event(ok ? 'level_completed' : 'level_failed', save.level);
    if (ok) { track('shift'); if (hearts >= 3) track('noharm'); addXP(30); }
    const total = results.reduce((a, r) => a + r.stars, 0);
    $('end-emoji').textContent = ok ? '🏆' : '💔'; $('end-title').textContent = ok ? L.shiftDone : L.shiftFail;
    $('end-text').innerHTML = '<div class="sum">' + results.map((r) => '<div class="sum-row"><span>' + (L.hz[r.type] ? L.hz[r.type][0] : '📦') + ' ' + L.tn[r.type] + '</span><span class="st">' + (r.fail ? '❌' : '★'.repeat(r.stars) + '<i>' + '★'.repeat(3 - r.stars) + '</i>') + '</span><span>+' + r.tip + '</span></div>').join('') +
      '</div><div class="sum-total">' + L.tips + ': <b>' + shiftTips + ' ◆</b> · ⭐ ' + total + '/' + (ORDERS * 3) + '</div>';
    const bc = $('btn-continue'), nb = $('btn-next'), rb = $('btn-retry');
    clearInterval(win._iv);
    if (ok) {
      save.level++; persist();
      $('wheel').classList.add('hidden'); bc.classList.remove('hidden'); bc.disabled = shiftTips <= 0; bc.lastElementChild.textContent = L.wheel;
      bc.onclick = () => { clearInterval(win._iv); nb.textContent = L.nextShift; window.YSDK.showRewarded(() => { bc.disabled = true; spinWheel(shiftTips, (m, tot) => { $('coins').textContent = save.coins; $('end-text').querySelector('.sum-total b').textContent = tot + ' ◆'; banner(L.wheelWin(m, tot - shiftTips)); }); }); };
      let n = 6; nb.textContent = L.nextShiftIn(n); nb.classList.remove('hidden'); rb.classList.add('hidden');
      win._iv = setInterval(() => { if (--n <= 0) { clearInterval(win._iv); nextLevel(); } else nb.textContent = L.nextShiftIn(n); }, 1000);
    } else {
      bc.classList.remove('hidden'); bc.disabled = false; bc.lastElementChild.textContent = L.revive;
      bc.onclick = () => window.YSDK.showRewarded(() => { $('end').classList.add('hidden'); hearts = 1; renderHearts(); mode = 'play'; player.ch.root.visible = true; resetPlayerAt(safePos || startPos); if (orderIdx >= ORDERS) endShift(true); else newOrder(false); });
      nb.classList.add('hidden'); rb.classList.remove('hidden'); rb.textContent = L.retryShift;
    }
    if (!ok) $('wheel').classList.add('hidden');
    $('end').classList.remove('hidden'); renderXP();
  }
  function toMenu() { window.YSDK.event('level_paused', save.level); mode = 'menu'; laters = []; $('start').classList.remove('hidden'); $('menu-shift').textContent = L.shift + ' ' + save.level; renderXP(); renderMenuDots(); }
  function nextLevel() { $('end').classList.add('hidden'); window.YSDK.showFullscreen(startShift); }
  function showLost() {}

  // ---- Эффекты ----
  function splash(pos, color) {
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.14), new T.MeshBasicMaterial({ color: i % 2 ? color : 0xffffff })); m.position.copy(pos); m.position.y = Math.max(pos.y, GROUND) + 0.3; scene.add(m);
      const a = Math.random() * 6.28, sp = 2 + Math.random() * 3; fx.push({ m, v: new T.Vector3(Math.cos(a) * sp, 5 + Math.random() * 4, Math.sin(a) * sp), life: 0.9 }); }
  }
  function confetti(pos, n) {
    const cols = [0xff4f6a, 0xffd23f, 0x46d39a, 0x3fa7ff, 0xa77bff];
    for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.18, 0.11), new T.MeshBasicMaterial({ color: cols[i % 5], side: T.DoubleSide })); m.position.copy(pos); m.position.y += 1; scene.add(m);
      const a = Math.random() * 6.28, sp = 1 + Math.random() * 3.5; fx.push({ m, v: new T.Vector3(Math.cos(a) * sp, 5 + Math.random() * 5, Math.sin(a) * sp), life: 1.7, spin: Math.random() * 10 }); }
  }
  let dustT = 0; const puffGeo = new T.SphereGeometry(0.18, 7, 6);
  function puff(x, y, z, col, s) { const m = new T.Mesh(puffGeo, new T.MeshBasicMaterial({ color: col || 0xd9d2c4, transparent: true, opacity: 0.7, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s || 1); scene.add(m); fx.push({ m, v: new T.Vector3((Math.random() - 0.5) * 0.6, 0.6, (Math.random() - 0.5) * 0.6), life: 0.55, puff: true, s0: s || 1 }); }
  function updateFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt;
      if (f.puff) { f.m.position.addScaledVector(f.v, dt); const k = f.s0 * (1 + (0.55 - f.life) * 3); f.m.scale.setScalar(k); f.m.material.opacity = Math.max(0, f.life / 0.55 * 0.7); if (f.life <= 0) { scene.remove(f.m); f.m.material.dispose(); fx.splice(i, 1); } continue; } f.v.y -= (f.spin ? 9 : 18) * dt; f.m.position.addScaledVector(f.v, dt); if (f.spin) { f.m.rotation.x += f.spin * dt; f.m.rotation.y += f.spin * dt * 0.7; } if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); } }
  }

  // ---- Камера и прозрачность домов ----
  const camT = new T.Vector3(), lookT = new T.Vector3();
  let camYaw = 0, camDist = 6.5;
  const camRay = new T.Ray(), camBox = new T.Box3();
  function updateCamera(dt) {
    if (!player) return;
    if (window.__camLock) { camera.position.fromArray(window.__camLock[0]); camera.lookAt(tmpV.fromArray(window.__camLock[1])); return; }
    if (mode === 'menu') camYaw += dt * 0.25;
    camYaw += (input.keys.camL ? 1 : 0) * dt * 2.2 - (input.keys.camR ? 1 : 0) * dt * 2.2;
    const p = player.pos, fx = Math.sin(camYaw), fz = Math.cos(camYaw);
    const want = portrait ? 8.2 : 6.6, hgt = portrait ? 4.6 : 3.7;
    // не даём камере уйти внутрь домов
    const head = tmpV2.set(p.x, p.y + 1.5, p.z); camRay.origin.copy(head); camRay.direction.set(-fx, (hgt - 1.5) / want, -fz).normalize();
    let free = want * 1.18;
    for (const b of blocks) { if (Math.abs(b.box.min.x - p.x) > 18 || Math.abs(b.box.min.z - p.z) > 18) continue; camBox.copy(b.box).expandByScalar(0.35); const hit = camRay.intersectBox(camBox, tmpV); if (hit) { const d = hit.distanceTo(head); if (d < free) free = d; } }
    const dist = Math.max(1.6, Math.min(want, free / 1.18 - 0.2));
    camDist += (dist - camDist) * Math.min(1, dt * (dist < camDist ? 14 : 3));
    camT.set(p.x - fx * camDist, p.y + 1.5 + (hgt - 1.5) * camDist / want, p.z - fz * camDist);
    camera.position.lerp(camT, 1 - Math.exp(-9 * dt));
    { const base = window.innerWidth / window.innerHeight < 1.3 ? 72 : 58, wantF = base + (riding ? 10 : 0); if (Math.abs(camera.fov - wantF) > 0.05) { camera.fov += (wantF - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); } }
    lookT.set(p.x + fx * 2.6, p.y + 1.15, p.z + fz * 2.6); camera.lookAt(lookT);
    if (camShake > 0) { camShake -= dt; camera.position.x += (Math.random() - 0.5) * camShake * 0.5; camera.position.y += (Math.random() - 0.5) * camShake * 0.5; }
    sun.position.set(p.x - 10, 25, p.z - 6); sun.target.position.set(p.x, 0, p.z + 4);
  }
  const ray = new T.Ray();
  function updateFade() {
    if (!player || window.__ts === 0) return;
    const p = tmpV2.set(player.pos.x, player.pos.y + 0.8, player.pos.z);
    ray.origin.copy(camera.position); ray.direction.subVectors(p, camera.position); const dist = ray.direction.length(); ray.direction.normalize();
    for (const b of blocks) {
      let hit = false;
      if (Math.abs(b.box.min.x - p.x) < 16 && Math.abs(b.box.min.z - p.z) < 16) { tmpBox.copy(b.box); const ip = ray.intersectBox(tmpBox, tmpV); if (ip && ip.distanceTo(camera.position) < dist - 0.6) hit = true; }
      if (hit !== b.faded) { b.faded = hit; b.mesh.traverse((m) => { if (m.isMesh) m.material = hit ? fadeMat : cityMat; }); }
    }
  }

  // ---- Управление ----
  function setupInput() {
    const joy = $('joy'), knob = $('joy-knob'); let jid = null, jx = 0, jy = 0; const R = 55;
    const app = $('app');
    app.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target.closest('.screen') || (mode !== 'play' && mode !== 'menu')) return;
      if (e.pointerType === 'mouse' || e.clientX >= window.innerWidth * 0.55 || jid !== null) { rot = { id: e.pointerId, x: e.clientX, moved: 0, touch: e.pointerType !== 'mouse' }; return; }
      jid = e.pointerId; jx = e.clientX; jy = e.clientY; joy.style.left = jx + 'px'; joy.style.top = jy + 'px'; joy.classList.remove('hidden'); knob.style.transform = '';
    });
    let rot = null;
    app.addEventListener('pointermove', (e) => { if (!rot || e.pointerId !== rot.id) return; const dx = e.clientX - rot.x; rot.x = e.clientX; rot.moved += Math.abs(dx); camYaw -= dx * 0.008; });
    const endR = (e) => { if (!rot || e.pointerId !== rot.id) return; if (rot.touch && rot.moved < 12 && mode === 'play') input.jump = 0.15; rot = null; };
    app.addEventListener('pointerup', endR); app.addEventListener('pointercancel', endR);
    app.addEventListener('pointermove', (e) => { if (e.pointerId !== jid) return; let dx = e.clientX - jx, dy = e.clientY - jy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } knob.style.transform = `translate(${dx}px,${dy}px)`; input.x = dx / R; input.y = -dy / R; });
    const endJ = (e) => { if (e.pointerId !== jid) return; jid = null; input.x = 0; input.y = 0; joy.classList.add('hidden'); };
    app.addEventListener('pointerup', endJ); app.addEventListener('pointercancel', endJ);
    const jb = $('btn-jump');
    jb.addEventListener('pointerdown', (e) => { e.preventDefault(); input.jump = 0.15; jb.classList.add('on'); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => jb.addEventListener(ev, () => jb.classList.remove('on')));
    const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', KeyQ: 'camL', KeyE: 'camR' };
    window.addEventListener('keydown', (e) => { if (map[e.code]) { input.keys[map[e.code]] = true; e.preventDefault(); } if (e.code === 'Space') { if (!e.repeat) input.jump = 0.15; e.preventDefault(); } if (e.code === 'KeyP' && mode === 'play') pause(); });
    window.addEventListener('keyup', (e) => { if (map[e.code]) input.keys[map[e.code]] = false; });
  }
  function pause() { if (mode !== 'play') return; mode = 'pause'; $('pause').classList.remove('hidden'); window.YSDK.event('level_paused', save.level); }
  function resume() { $('pause').classList.add('hidden'); mode = 'play'; window.YSDK.event('level_resumed', save.level); }

  function loop() {
    requestAnimationFrame(loop);
    if (window.__freeze) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!loaded) return;
    const rot = !$('rotate').classList.contains('hidden');
    if (mode === 'menu') { updateLights(dt); updateCars(dt); if (player) { player.ch.mixer.update(dt); carryPose(player.ch); updateParcel(0); } updateCamera(dt); updateFade(); }
    else if (mode === 'intro') { updateCamera(dt); }
    else if (mode !== 'pause' && !rot) { const n = window.__ts || 1; for (let k = 0; k < n; k++) update(dt); }
    renderer.render(scene, camera);
  }

  function init() {
    detectLang(); initThree(); setupInput();
    const loader = new T.GLTFLoader(); let left = 3; const prog = {};
    const onProg = (k) => (e) => { if (!e.total) return; prog[k] = [e.loaded, e.total]; let a = 0, b2 = 0; Object.values(prog).forEach((v) => { a += v[0]; b2 += v[1]; }); const pc = Math.min(99, Math.round(a / Math.max(b2, 3.4e6) * 100)); $('btn-play').textContent = L.loading.replace('…', '') + ' ' + pc + '%'; $('load-fill').style.width = pc + '%'; };
    const done = () => {
      if (--left) return;
      cityMat = new T.MeshStandardMaterial({ map: K.__map, roughness: 0.65, metalness: 0 });
      fadeMat = new T.MeshStandardMaterial({ map: K.__map, roughness: 0.65, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false });
      // машины и мелочи используют тот же материал
      Object.keys(K).forEach((k) => { if (K[k] && K[k].traverse) K[k].traverse((m) => { if (m.isMesh) m.material = cityMat; }); });
      { let my = 0; K.road_straight.traverse((m) => { if (!m.isMesh) return; const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); if (Math.abs(x) < 0.3 && Math.abs(z) < 0.3) my = Math.max(my, y); } }); GROUND = my * S + 0.005; }
      chaosAssets();
      loaded = true;
      player = Object.assign(makeBody(PH.hw, PH.h), { ch: makeCourier(), yaw: 0 }); parcel = makeParcel();
      buildCity(save.level); resetPlayerAt(startPos); player.yaw = Math.atan2(target.x - startPos.x, target.z - startPos.z);
      player.ch.root.position.copy(player.pos); player.ch.root.rotation.y = player.yaw; play(player.ch, 'Idle');
      camera.position.set(player.pos.x, 12, player.pos.z - 10); $('lvl').textContent = save.level; $('coins').textContent = save.coins;
      applySkin(); ensureMissions(); renderXP(); renderMenuDots(); $('menu-row').classList.remove('hidden');
      try { window.YSDK.gameReady(); } catch (e) {}
      mode = 'menu'; const bp = $('btn-play'); bp.disabled = false; bp.textContent = L.playBtn; $('menu-shift').textContent = L.shift + ' ' + save.level; $('menu-stars').textContent = save.stars ? L.bestStars(save.stars) : ''; $('load-bar').classList.add('hidden');
    };
    const fail = (e) => { console.error(e); $('btn-play').textContent = 'Error'; };
    const b64 = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    const cityDone = (g) => { let r = g.scene; if (r.children.length === 1 && !r.children[0].isMesh) r = r.children[0]; r.children.forEach((c) => { K[c.name] = c; c.traverse((m) => { if (m.isMesh && m.material.map) { m.material.map.encoding = T.sRGBEncoding; K.__map = m.material.map; } }); }); done(); };
    const courierDone = (g) => { courierTmpl = g.scene; courierClips = g.animations; g.scene.traverse((m) => { if (m.isMesh && m.material.map) m.material.map.encoding = T.sRGBEncoding; }); done(); };
    if (window.CITY_GLB_B64) loader.parse(b64(window.CITY_GLB_B64), '', cityDone, fail); else loader.load('assets/city.glb', cityDone, onProg('c'), fail);
    const dogDone = (g) => { dogTmpl = g.scene; dogClips = g.animations; done(); };
    if (window.DOG_GLB_B64) loader.parse(b64(window.DOG_GLB_B64), '', dogDone, fail); else loader.load('assets/dog.glb', dogDone, onProg('d'), fail);
    if (window.COURIER_GLB_B64) loader.parse(b64(window.COURIER_GLB_B64), '', courierDone, fail); else loader.load('assets/courier.glb', courierDone, onProg('k'), fail);

    $('btn-play').addEventListener('click', () => { if (!loaded) return; if (window.GameAudio) GameAudio.sfx('click'); startShift(); });
    $('btn-intro').addEventListener('click', closeIntro);
    $('btn-shop').onclick = () => { renderShop(); openPanel('shop'); }; $('btn-daily').onclick = () => { renderDaily(); openPanel('dailyp'); }; $('btn-ms').onclick = () => { renderMissions(); openPanel('msp'); };
    document.querySelectorAll('.panel-close').forEach((b) => b.onclick = closePanels); document.querySelectorAll('.tab').forEach((t) => t.onclick = () => renderShop(t.dataset.t));
    $('btn-menu').onclick = () => { clearInterval(win._iv); $('end').classList.add('hidden'); toMenu(); };
    window.addEventListener('keydown', (e) => { if ((e.code === 'Enter' || e.code === 'Space') && mode === 'intro') closeIntro(); else if (e.code === 'Enter' && mode === 'menu' && loaded) startShift(); });
    $('btn-next').addEventListener('click', () => { clearInterval(win._iv); nextLevel(); });
    $('btn-retry').addEventListener('click', () => { $('end').classList.add('hidden'); window.YSDK.showFullscreen(startShift); });
    $('btn-pause').addEventListener('click', pause); $('btn-resume').addEventListener('click', resume);
    $('btn-restart').addEventListener('click', () => { $('pause').classList.add('hidden'); startShift(); });
    const sb = $('sound-btn'); if (sb && window.GameAudio) GameAudio.attachButton(sb);
    loop();

    window.__deliv = {
      ready: () => loaded, start: startShift, riders: () => riders.map((r) => [r.ch.root.position.x, r.ch.root.position.z, r.st]), toRider: () => { const r = riders.find((q) => q.st === 'ride'); if (r) { const p = r.ch.root.position; player.pos.set(p.x, GROUND + 1.2, p.z); player.vel.set(0, 1, 0); player.grounded = false; } }, save: () => save, addCoins: (n) => { save.coins += n; persist(); renderXP(); }, xp: (n) => addXP(n), extras: () => ({ scooters: scooters.length, skaters: skaters.length, cranes: cranes.length, puddles: puddles.length, tramps: tramps.length, riding: !!riding, stack: stack.length, phase: order && order.phase }),
      toPickup: () => { if (order && order.pickF) { player.pos.set(order.pickF.x + order.pickF.fwd[0] * 2.5, WALK + 0.2, order.pickF.z + order.pickF.fwd[1] * 2.5); return order.pickF.fwd; } },
      toScooter: () => { const sc = scooters.find((q) => q.on); if (sc) player.pos.set(sc.x, WALK + 0.2, sc.z); }, toTramp: () => { const t = tramps[0]; if (t) { player.pos.set(t.x + t.fwd[0] * 0.01, WALK + 0.6, t.z); player.vel.set(0, -1, 0); } return t && t.top; },
      toCrane: () => { const c = cranes[0]; if (c) { c.load.getWorldPosition(tmpV); player.pos.set(c.piv.position.x - c.along.x * 4, WALK, c.piv.position.z - c.along.z * 4); camYaw = Math.atan2(c.along.x, c.along.z); return true; } },
      toSkater: () => { const k = skaters[0]; if (k) { const r = k.ch.root.position; player.pos.set(r.x + (k.vertical ? 0 : k.dir * 5), WALK, r.z + (k.vertical ? k.dir * 5 : 0)); camYaw = k.vertical ? (k.dir > 0 ? Math.PI : 0) : (k.dir > 0 ? -Math.PI / 2 : Math.PI / 2); } }, order: () => order && { ...order, idx: orderIdx, hearts, results: results.length }, closeIntro, win: () => order && win(), fail: (r) => failOrder(r || 'crushed'), mode: () => mode,
      state: () => ({ mode, level: save.level, x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), z: +player.pos.z.toFixed(2), carrying, parcel: parcel.state, coins: save.coins, stun: +stun.toFixed(2),
        target: [+target.x.toFixed(1), +target.z.toFixed(1)], cars: cars.length, holes: holes.length, light: lights.phase }),
      teleport: (x, y, z) => { player.pos.set(x, y, z); player.vel.set(0, 0, 0); }, move: (x, y) => { input.x = x; input.y = y; }, jump: () => { input.jump = 0.15; },
      hit: () => hitPlayer(new T.Vector3(1, 0, 0.2)), holesAt: () => holes.map((h) => [h.x, h.z]), carsAt: () => cars.map((c) => [c.obj.position.x, c.obj.position.z, c.ax, c.dir, +c.v.toFixed(1)]),
      dogsAt: () => dogs.map((d) => [d.body.pos.x, d.body.pos.z, d.state]), bananasAt: () => bananas.filter((b) => b.on).map((b) => [b.g.position.x, b.g.position.z]), jetsAt: () => jets.map((j) => [j.x, j.z, j.dir.x, j.dir.z, j.on]), eagleNow: () => { eagle.timer = 0; }, eagleState: () => eagle.state, eagleDbg: () => [eagle.state, eagle.g.position.toArray().map((v) => +v.toFixed(1)), eagle.drop.toArray()],
      place: (kind) => {
        if (kind === 'dog') { const d = dogs[0]; player.pos.set(d.home.x + d.side[1] * 5.5, GROUND + 0.1, d.home.z - d.side[0] * 5.5); return [d.home.x, d.home.z]; }
        if (kind === 'banana') { const bn = bananas.find((b) => b.on && b.vertical) || bananas.find((b) => b.on); const v = bn.vertical, back = arguments[1] || 3; player.pos.set(bn.g.position.x - (v ? 0 : back), bn.g.position.y + 0.1, bn.g.position.z - (v ? back : 0)); player.yaw = v ? 0 : Math.PI / 2; return v ? [0, 1] : [-1, 0]; }
        if (kind === 'jet') { const j = jets[0]; j.t = 3.05; player.pos.set(j.x + j.dir.x * 2.5, WALK + 0.1, j.z + j.dir.z * 2.5); return [j.x, j.z]; }
      },
      poster: (c) => {
        window.__ts = 0; mode = 'play';
        player.pos.set(c.p[0], WALK, c.p[1]); player.yaw = c.p[2]; player.ch.root.position.copy(player.pos); player.ch.root.rotation.y = player.yaw;
        play(player.ch, c.anim || 'Running_A', 0); player.ch.mixer.update(c.at || 0.35); if (c.carry !== false) { parcel.state = 'carried'; carrying = true; carryPose(player.ch); updateParcel(0); parcel.mesh.visible = true; } else { carrying = false; parcel.state = 'free'; parcel.mesh.position.set(c.box[0], c.box[1], c.box[2]); parcel.mesh.rotation.set(0.5, 0.7, 0.3); }
        if (c.dog && dogs[0]) { const d = dogs[0]; d.body.pos.set(c.dog[0], WALK, c.dog[1]); d.obj.position.copy(d.body.pos); d.obj.rotation.y = c.dog[2] - Math.PI / 2; setDogAnim(d, 'walk'); d.mixer.update(0.4); }
        if (c.eagle) { eagle.g.visible = true; eagle.g.position.set(c.eagle[0], c.eagle[1], c.eagle[2]); eagle.g.lookAt(c.eagle[3], c.eagle[4], c.eagle[5]); eagle.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * 0.55; }); eagle.shadow.visible = !!c.shadow; if (c.shadow) { eagle.shadow.position.set(c.shadow[0], WALK + 0.06, c.shadow[1]); eagle.shadow.material.color.setHex(0xff2020); } }
        if (c.cars) c.cars.forEach((q, i) => { const k = cars[i]; k.ax = q[0]; k.line = q[1]; k.s = q[2]; k.dir = q[3]; k.v = 0; const o = k.obj; if (k.ax === 'x') { o.position.set(k.s, GROUND + 0.06 * S, k.line); o.rotation.y = k.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } else { o.position.set(k.line, GROUND + 0.06 * S, k.s); o.rotation.y = k.dir > 0 ? 0 : Math.PI; } });
        gps.visible = false; scene.remove(gps); ring.visible = !!c.ring; marker.visible = !!c.ring; window.__camLock = c.cam; updateCamera(0);
        blocks.forEach((b) => { b.faded = false; b.mesh.traverse((m) => { if (m.isMesh) m.material = cityMat; }); });
        if (c.slip) { const bn = bananas[0]; if (bn) { bn.g.position.set(c.slip[0], GROUND + 0.05, c.slip[1]); bn.g.visible = true; } }
      },
      step: (dt) => { update(dt); renderer.render(scene, camera); },
      toTarget: () => { player.pos.set(target.x + targetFwd[0] * 3, WALK + 0.2, target.z + targetFwd[1] * 3); return targetFwd; }, carry: CARRY, setLevel: (n) => { save.level = n; },
    };
  }
  window.addEventListener('load', async () => { try { await window.YSDK.init(); } catch (e) {} try { init(); } catch (e) { console.error('init fail', e); } });
})();
