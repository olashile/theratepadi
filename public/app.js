const currencies = ['GBP', 'NGN', 'USD', 'EUR', 'CAD'];
const currencyFlags = { GBP: 'gb', NGN: 'ng', USD: 'us', EUR: 'eu', CAD: 'ca' };
const currencyNames = { GBP: 'British pound', NGN: 'Nigerian naira', USD: 'US dollar', EUR: 'Euro', CAD: 'Canadian dollar' };
const currencySymbols = { GBP: '£', NGN: '₦', USD: 'US$', EUR: '€', CAD: 'C$' };
const $ = selector => document.querySelector(selector);
const searchGive = $('#search-give');
const searchReceive = $('#search-receive');
const offerGive = $('#offer-give');
const offerReceive = $('#offer-receive');
const dialog = $('#offer-dialog');
const matchDialog = $('#match-dialog');
const currencyDialog = $('#currency-picker-dialog');
const currencySearch = $('#currency-search');
const currencyOptions = $('#currency-options');
const staticDemo = window.location.hostname === 'github.io' || window.location.hostname.endsWith('.github.io');
const exampleOffers = [
  { id: 'example-1', give: 'NGN', receive: 'CAD', amount: 2850000, rate: 1 / 1100, postedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
  { id: 'example-2', give: 'NGN', receive: 'CAD', amount: 4500000, rate: 1 / 1080, postedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: 'example-3', give: 'NGN', receive: 'CAD', amount: 1500000, rate: 1 / 1050, postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() }
];
let offers = [];
let activeCurrencySelect;
let activeCurrencyTrigger;

for (const select of [searchGive, searchReceive, offerGive, offerReceive]) {
  for (const code of currencies) select.add(new Option(code, code));
}
searchGive.value = 'CAD';
searchReceive.value = 'NGN';
offerGive.value = 'NGN';
offerReceive.value = 'CAD';

function updateCurrencyFlag(select) {
  const flagContainer = select.parentElement.querySelector('.currency-flag');
  const flag = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  flag.setAttribute('viewBox', '0 0 30 20');
  flag.setAttribute('role', 'presentation');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `./flags.svg#flag-${currencyFlags[select.value]}`);
  flag.append(use);
  flagContainer.replaceChildren(flag);
  const trigger = select.parentElement.querySelector('.currency-trigger');
  if (trigger) {
    trigger.querySelector('.currency-current-code').textContent = select.value;
    trigger.setAttribute('aria-label', `${select.getAttribute('aria-label') || 'Choose currency'}: ${currencyNames[select.value]}`);
  }
  currencyOptions.querySelectorAll('.currency-option').forEach(option => {
    const selected = option.dataset.currency === select.value;
    option.setAttribute('aria-selected', String(selected));
    option.querySelector('.currency-option-check').textContent = selected ? '✓' : '';
  });
}

for (const select of [searchGive, searchReceive, offerGive, offerReceive]) {
  const wrapper = select.parentElement;
  const flag = wrapper.querySelector('.currency-flag');
  const trigger = element('button', 'currency-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'currency-picker-dialog');
  trigger.append(flag, element('strong', 'currency-current-code', select.value), element('span', 'currency-chevron', '⌄'));
  wrapper.insertBefore(trigger, select);
  select.classList.add('currency-native-select');
  select.hidden = true;
  select.setAttribute('aria-hidden', 'true');
  select.tabIndex = -1;
  trigger.addEventListener('click', () => openCurrencyPicker(select, trigger));
  select.addEventListener('change', () => updateCurrencyFlag(select));
  updateCurrencyFlag(select);
}

function renderCurrencyOptions() {
  const query = currencySearch.value.trim().toLowerCase();
  const matches = currencies.filter(code => code.toLowerCase().includes(query) || currencyNames[code].toLowerCase().includes(query));
  currencyOptions.replaceChildren();
  $('#currency-empty').hidden = matches.length > 0;
  for (const code of matches) {
    const option = element('button', 'currency-option');
    option.type = 'button';
    option.dataset.currency = code;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(activeCurrencySelect?.value === code));
    const flag = element('span', 'currency-flag');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 30 20');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `./flags.svg#flag-${currencyFlags[code]}`);
    svg.append(use);
    flag.append(svg);
    const details = element('span', 'currency-option-details');
    details.append(element('strong', 'currency-option-code', code), element('span', 'currency-option-name', currencyNames[code]));
    option.append(flag, details, element('span', 'currency-option-check', activeCurrencySelect?.value === code ? '✓' : ''));
    option.addEventListener('click', () => {
      activeCurrencySelect.value = code;
      activeCurrencySelect.dispatchEvent(new Event('change', { bubbles: true }));
      currencyDialog.close();
    });
    currencyOptions.append(option);
  }
}

function openCurrencyPicker(select, trigger) {
  activeCurrencySelect = select;
  activeCurrencyTrigger = trigger;
  const direction = select.id.endsWith('give') ? 'I have' : 'I want';
  $('#currency-picker-title').textContent = `Choose the currency ${direction}`;
  currencySearch.value = '';
  renderCurrencyOptions();
  currencyDialog.showModal();
  trigger.setAttribute('aria-expanded', 'true');
  currencySearch.focus();
}

currencySearch.addEventListener('input', renderCurrencyOptions);
$('#close-currency-picker').addEventListener('click', () => currencyDialog.close());
currencyDialog.addEventListener('close', () => {
  activeCurrencyTrigger?.setAttribute('aria-expanded', 'false');
  activeCurrencyTrigger?.focus();
  activeCurrencySelect = undefined;
  activeCurrencyTrigger = undefined;
});
currencyDialog.addEventListener('click', event => {
  if (event.target === currencyDialog) currencyDialog.close();
});
currencySearch.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    currencyOptions.querySelector('.currency-option')?.focus();
  }
});
currencyOptions.addEventListener('keydown', event => {
  const options = [...currencyOptions.querySelectorAll('.currency-option')];
  const index = options.indexOf(document.activeElement);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    options[(index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]?.focus();
  }
  if (event.key === 'Escape') currencyDialog.close();
});

function updateSearchPrefix() {
  $('.currency-prefix').textContent = currencySymbols[searchGive.value] || searchGive.value;
}
searchGive.addEventListener('change', updateSearchPrefix);
updateSearchPrefix();

if (staticDemo) {
  document.querySelectorAll('[data-open-offer]').forEach(button => {
    button.disabled = true;
    button.title = 'Posting is unavailable in this static preview.';
  });
}

function format(number, maximumFractionDigits = 2) {
  if (number !== 0 && Math.abs(number) < 0.01) maximumFractionDigits = 14;
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(number);
}

function postedTime(value) {
  if (!value) return 'Time unavailable';
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return 'Time unavailable';
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(timestamp).toLocaleDateString();
}

function updateRateLabel() {
  $('#rate-label').textContent = `(${offerReceive.value} per 1 ${offerGive.value})`;
}
offerGive.addEventListener('change', updateRateLabel);
offerReceive.addEventListener('change', updateRateLabel);
updateRateLabel();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderOffers() {
  const give = searchGive.value;
  const receive = searchReceive.value;
  const amount = Number($('#search-amount').value);
  const list = $('#offers');
  list.replaceChildren();
  $('#results-title').textContent = `${give} → ${receive} matches`;
  if (give === receive || !Number.isFinite(amount) || amount <= 0) {
    $('#results-count').textContent = '';
    $('#status').textContent = 'Choose two different currencies and enter an amount greater than zero.';
    return;
  }

  const matches = offers.filter(offer => offer.give === receive && offer.receive === give && offer.amount * offer.rate >= amount)
    .sort((a, b) => a.rate - b.rate);
  $('#results-count').textContent = `${matches.length} ${matches.length === 1 ? 'offer' : 'offers'}`;
  $('#status').textContent = matches.length
    ? ''
    : 'No offers match this amount yet. Try another amount or post an offer.';

  for (const offer of matches) {
    const card = element('article', 'offer-card');
    const person = element('div', 'person');
    person.append(element('div', 'person-avatar', '?'));
    const personInfo = element('div');
    personInfo.append(element('strong', '', 'Member profile'), element('span', 'person-sub', 'Available after login'));
    person.append(personInfo);

    const rate = element('div', 'offer-detail rate-detail');
    rate.append(element('span', 'detail-label', 'RATE'), element('strong', '', `1 ${give} = ${format(1 / offer.rate, 2)} ${receive}`));
    const available = element('div', 'offer-detail');
    available.append(element('span', 'detail-label', 'AVAILABLE'), element('strong', '', `${format(offer.amount)} ${offer.give}`));
    const result = element('div', 'offer-detail result-detail');
    result.append(element('span', 'detail-label', 'YOU RECEIVE'), element('strong', '', `${format(amount / offer.rate)} ${receive}`));
    const time = element('div', 'offer-detail time-detail');
    time.append(element('span', 'detail-label', 'POSTED'), element('strong', '', postedTime(offer.postedAt)));
    const action = element('button', 'button button-outline', 'View match');
    action.type = 'button';
    action.addEventListener('click', () => openMatch(offer, amount, give, receive));
    card.append(person, rate, available, result, time, action);
    list.append(card);
  }
}

function openMatch(offer, amount, give, receive) {
  $('#match-title').textContent = `${format(amount)} ${give} for ${receive}`;
  $('#match-summary').textContent = `At this sample rate, you would receive about ${format(amount / offer.rate)} ${receive}. The offer has ${format(offer.amount)} ${offer.give} available and was posted ${postedTime(offer.postedAt).toLowerCase()}.`;
  $('#match-followup').hidden = true;
  $('#match-continue').hidden = false;
  matchDialog.showModal();
}

async function loadOffers() {
  if (staticDemo) {
    offers = exampleOffers;
    renderOffers();
    return;
  }

  try {
    const response = await fetch('/api/offers');
    if (!response.ok) throw new Error('Unable to load offers');
    offers = await response.json();
    renderOffers();
  } catch {
    $('#status').textContent = 'Could not load offers. Please refresh and try again.';
  }
}

$('#search-form').addEventListener('submit', event => {
  event.preventDefault();
  renderOffers();
  $('#matches').scrollIntoView({ behavior: 'smooth' });
});
$('#swap').addEventListener('click', () => {
  [searchGive.value, searchReceive.value] = [searchReceive.value, searchGive.value];
  updateCurrencyFlag(searchGive);
  updateCurrencyFlag(searchReceive);
  updateSearchPrefix();
  renderOffers();
});
document.querySelectorAll('[data-open-offer]').forEach(button => button.addEventListener('click', () => {
  $('#form-error').textContent = '';
  dialog.showModal();
}));
$('#close-dialog').addEventListener('click', () => dialog.close());
$('#close-match').addEventListener('click', () => matchDialog.close());
$('#match-continue').addEventListener('click', () => {
  $('#match-followup').hidden = false;
  $('#match-continue').hidden = true;
});
$('#offer-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  data.amount = Number(data.amount);
  data.rate = Number(data.rate);
  if (data.give === data.receive) {
    $('#form-error').textContent = 'Please choose two different currencies.';
    return;
  }
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  $('#form-error').textContent = '';
  try {
    const response = await fetch('/api/offers', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    form.reset();
    offerGive.value = 'NGN';
    offerReceive.value = 'CAD';
    updateCurrencyFlag(offerGive);
    updateCurrencyFlag(offerReceive);
    updateRateLabel();
    dialog.close();
    searchGive.value = data.receive;
    searchReceive.value = data.give;
    updateCurrencyFlag(searchGive);
    updateCurrencyFlag(searchReceive);
    updateSearchPrefix();
    $('#search-amount').value = Math.min(1, data.amount * data.rate);
    await loadOffers();
    $('#matches').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    $('#form-error').textContent = error.message || 'Could not post your offer. Please try again.';
  } finally {
    button.disabled = false;
  }
});

loadOffers();