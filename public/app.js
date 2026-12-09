const currencies = ['GBP', 'NGN', 'USD', 'EUR', 'CAD'];
const currencyFlags = { GBP: 'gb', NGN: 'ng', USD: 'us', EUR: 'eu', CAD: 'ca' };
const currencyNames = { GBP: 'British pound', NGN: 'Nigerian naira', USD: 'US dollar', EUR: 'Euro', CAD: 'Canadian dollar' };
const currencySymbols = { GBP: '£', NGN: '₦', USD: 'US$', EUR: '€', CAD: 'C$' };
const $ = selector => document.querySelector(selector);
const searchGive = $('#search-give');
const searchReceive = $('#search-receive');
const searchForm = $('#search-form');
const searchAmount = $('#search-amount');
const searchSummary = $('#search-summary');
const postThisRequest = $('#post-this-request');
const sortOffersSelect = $('#sort-offers');
const demoLabel = $('#demo-label');
const howSection = $('#how-it-works');
const offerGive = $('#offer-give');
const offerReceive = $('#offer-receive');
const dialog = $('#offer-dialog');
const matchDialog = $('#match-dialog');
const currencyDialog = $('#currency-picker-dialog');
const currencySearch = $('#currency-search');
const currencyOptions = $('#currency-options');
const mobileSearchLayout = window.matchMedia('(max-width: 650px)');
const staticDemo = window.location.hostname === 'github.io' || window.location.hostname.endsWith('.github.io');
const exampleOffers = [
  { id: 'example-1', displayName: 'Amara O.', give: 'NGN', receive: 'CAD', amount: 2850000, rate: 1 / 1100, postedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), example: true },
  { id: 'example-2', displayName: 'David K.', give: 'NGN', receive: 'CAD', amount: 4500000, rate: 1 / 1080, postedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), example: true },
  { id: 'example-3', displayName: 'Tola A.', give: 'NGN', receive: 'CAD', amount: 1500000, rate: 1 / 1050, postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), example: true },
  { id: 'example-4', displayName: 'Nneka M.', give: 'CAD', receive: 'NGN', amount: 4000, rate: 1050, postedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), example: true },
  { id: 'example-5', displayName: 'Olu A.', give: 'CAD', receive: 'NGN', amount: 3000, rate: 1000, postedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(), example: true }
];
let offers = [];
let activeCurrencySelect;
let activeCurrencyTrigger;
let submittedSearch;
let searchCollapsed = false;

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
  if (select === searchReceive) trigger.setAttribute('aria-describedby', 'search-currency-error');
  trigger.append(flag, element('strong', 'currency-current-code', select.value), element('span', 'currency-chevron'));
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

function readSearchValues() {
  return { amount: Number(searchAmount.value), give: searchGive.value, receive: searchReceive.value };
}

function setSearchError(target, error, message) {
  error.textContent = message;
  if (message) target.setAttribute('aria-invalid', 'true');
  else target.removeAttribute('aria-invalid');
}

function clearSearchErrors() {
  setSearchError(searchAmount, $('#search-amount-error'), '');
  setSearchError(searchReceive.parentElement.querySelector('.currency-trigger'), $('#search-currency-error'), '');
}

function validateSearch() {
  clearSearchErrors();
  const amount = Number(searchAmount.value);
  let valid = true;
  if (!searchAmount.validity.valid || !Number.isFinite(amount) || amount <= 0) {
    setSearchError(searchAmount, $('#search-amount-error'), searchAmount.value ? 'Enter an amount greater than zero.' : 'Enter an amount.');
    valid = false;
  }
  if (searchGive.value === searchReceive.value) {
    setSearchError(searchReceive.parentElement.querySelector('.currency-trigger'), $('#search-currency-error'), 'Choose a different currency from “I have.”');
    valid = false;
  }
  return valid;
}

function formatSearchAmount(amount, currency) {
  return formatCurrency(amount, currency);
}

function updateSearchPresentation() {
  const collapsed = Boolean(submittedSearch && searchCollapsed);
  searchForm.classList.toggle('is-collapsed', collapsed);
  searchSummary.hidden = !collapsed;
  if (collapsed) {
    $('#search-summary-give').textContent = formatSearchAmount(submittedSearch.amount, submittedSearch.give);
    $('#search-summary-receive').textContent = submittedSearch.receive;
    $('#search-summary-give-flag').setAttribute('href', `./flags.svg#flag-${currencyFlags[submittedSearch.give]}`);
    $('#search-summary-receive-flag').setAttribute('href', `./flags.svg#flag-${currencyFlags[submittedSearch.receive]}`);
  }
}
searchAmount.addEventListener('input', () => setSearchError(searchAmount, $('#search-amount-error'), ''));
searchGive.addEventListener('change', () => setSearchError(searchReceive.parentElement.querySelector('.currency-trigger'), $('#search-currency-error'), ''));
searchReceive.addEventListener('change', () => setSearchError(searchReceive.parentElement.querySelector('.currency-trigger'), $('#search-currency-error'), ''));
function updateHowSection() {
  howSection.open = !mobileSearchLayout.matches;
}
updateHowSection();
mobileSearchLayout.addEventListener('change', updateHowSection);

function updateOffersHeading() {
  $('#offers-heading').textContent = `${searchGive.value} ↔ ${searchReceive.value} offers`;
  $('#search-give-flag').setAttribute('href', `./flags.svg#${currencyFlags[searchGive.value]}`);
  $('#search-receive-flag').setAttribute('href', `./flags.svg#${currencyFlags[searchReceive.value]}`);
}
searchGive.addEventListener('change', updateOffersHeading);
searchReceive.addEventListener('change', updateOffersHeading);
updateOffersHeading();

if (staticDemo) {
  document.querySelectorAll('[data-open-offer]').forEach(button => {
    button.title = 'Open the offer preview.';
  });
  $('#offer-mode-notice').hidden = false;
  $('#offer-form [type="submit"]').disabled = true;
  postThisRequest.disabled = true;
  postThisRequest.title = 'Posting is unavailable in this static preview.';
}

function format(number, maximumFractionDigits = 2) {
  if (number !== 0 && Math.abs(number) < 0.01) maximumFractionDigits = 14;
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(number);
}

function formatCurrency(number, currency) {
  const maximumFractionDigits = number !== 0 && Math.abs(number) < 0.01 ? 14 : 2;
  const minimumFractionDigits = Number.isInteger(number) ? 0 : Math.min(2, maximumFractionDigits);
  const formatted = new Intl.NumberFormat('en', { minimumFractionDigits, maximumFractionDigits }).format(number);
  return `${currencySymbols[currency] || `${currency} `}${formatted}`;
}

function formatExchangeRate(number, currency) {
  const maximumFractionDigits = number !== 0 && Math.abs(number) < 0.000001 ? 14 : 6;
  const formatted = new Intl.NumberFormat('en', { maximumFractionDigits }).format(number);
  return `${currencySymbols[currency] || `${currency} `}${formatted}`;
}

function updateDemoLabel() {
  demoLabel.hidden = !staticDemo && !offers.some(offer => offer.example);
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
  $('#rate-label').textContent = `(${offerGive.value} per 1 ${offerReceive.value})`;
  $('#offer-give-flag').setAttribute('href', `./flags.svg#${currencyFlags[offerGive.value]}`);
  $('#offer-receive-flag').setAttribute('href', `./flags.svg#${currencyFlags[offerReceive.value]}`);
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

function renderOffers(search = submittedSearch || readSearchValues()) {
  const { give, receive, amount } = search;
  const list = $('#offers');
  const status = $('#status');
  list.replaceChildren();
  postThisRequest.hidden = true;
  status.classList.remove('has-matches', 'no-matches');
  if (give === receive || !Number.isFinite(amount) || amount <= 0) {
    $('#results-count').textContent = '';
    status.textContent = 'Choose two different currencies and enter an amount greater than zero.';
    return;
  }

  const matches = offers.filter(offer => offer.give === receive && offer.receive === give && offer.amount * offer.rate >= amount);
  matches.sort((a, b) => {
    if (sortOffersSelect.value === 'newest') return Date.parse(b.postedAt || 0) - Date.parse(a.postedAt || 0);
    const payoutDifference = amount / b.rate - amount / a.rate;
    return sortOffersSelect.value === 'lowest-payout' ? -payoutDifference : payoutDifference;
  });
  $('#results-count').textContent = `${matches.length} ${matches.length === 1 ? 'offer' : 'offers'}`;
  status.textContent = matches.length
    ? submittedSearch ? 'Offers are listed below.' : ''
    : submittedSearch ? `No offers match ${formatSearchAmount(amount, give)} yet.` : '';
  status.classList.toggle('has-matches', matches.length > 0 && Boolean(submittedSearch));
  status.classList.toggle('no-matches', matches.length === 0 && Boolean(submittedSearch));
  postThisRequest.hidden = matches.length > 0 || !submittedSearch;

  for (const offer of matches) {
    const card = element('article', 'offer-card');
    const displayName = offer.displayName || 'Member';
    const member = element('div', 'offer-member');
    const memberHeading = element('div', 'offer-member-heading');
    const memberName = element('strong', 'offer-member-name', displayName);
    const posted = element('time', 'offer-posted', `Posted ${postedTime(offer.postedAt)}`);
    if (offer.postedAt) posted.dateTime = offer.postedAt;
    memberHeading.append(memberName, posted);
    member.append(memberHeading, element('span', 'offer-member-rate', `${displayName}'s rate`));

    const result = element('div', 'offer-detail result-detail');
    result.append(element('span', 'detail-label', 'YOU RECEIVE'), element('strong', '', formatCurrency(amount / offer.rate, receive)));
    const rate = element('div', 'offer-detail rate-detail');
    rate.append(element('span', 'detail-label', 'EXCHANGE RATE'), element('strong', '', `${formatCurrency(1, give)} = ${formatExchangeRate(1 / offer.rate, receive)}`));
    const available = element('div', 'offer-detail');
    available.append(element('span', 'detail-label', 'AVAILABLE AMOUNT'), element('strong', '', formatCurrency(offer.amount, offer.give)));
    const action = element('button', 'button button-outline', 'View offer');
    action.type = 'button';
    action.addEventListener('click', () => openOfferPreview(offer, amount, give, receive));
    card.append(member, result, rate, available, action);
    list.append(card);
  }
}

function openOfferPreview(offer, amount, give, receive) {
  $('#match-title').textContent = `${offer.displayName || 'Member'}'s offer`;
  $('#match-summary').textContent = `You receive about ${formatCurrency(amount / offer.rate, receive)} at this rate. ${formatCurrency(offer.amount, offer.give)} is available. Posted ${postedTime(offer.postedAt).toLowerCase()}.`;
  $('#match-followup').hidden = true;
  $('#match-continue').hidden = false;
  matchDialog.showModal();
}

async function loadOffers() {
  if (staticDemo) {
    offers = exampleOffers;
    updateDemoLabel();
    renderOffers();
    return;
  }

  try {
    const response = await fetch(staticDemo ? './example-offers.json' : '/api/offers');
    if (!response.ok) throw new Error('Unable to load offers');
    offers = await response.json();
    updateDemoLabel();
    renderOffers();
  } catch {
    $('#status').textContent = 'Could not load offers. Please refresh and try again.';
  }
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!validateSearch()) return;
  submittedSearch = readSearchValues();
  searchCollapsed = true;
  renderOffers(submittedSearch);
  updateSearchPresentation();
  requestAnimationFrame(() => {
    $('#matches').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#edit-search').focus({ preventScroll: true });
  });
});
$('#edit-search').addEventListener('click', () => {
  if (!submittedSearch) return;
  searchAmount.value = submittedSearch.amount;
  searchGive.value = submittedSearch.give;
  searchReceive.value = submittedSearch.receive;
  updateCurrencyFlag(searchGive);
  updateCurrencyFlag(searchReceive);
  updateSearchPrefix();
  searchCollapsed = false;
  updateSearchPresentation();
  requestAnimationFrame(() => {
    searchForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    searchAmount.focus({ preventScroll: true });
  });
});
postThisRequest.addEventListener('click', () => {
  if (staticDemo || !submittedSearch) return;
  offerGive.value = submittedSearch.give;
  offerReceive.value = submittedSearch.receive;
  $('#offer-form [name="amount"]').value = submittedSearch.amount;
  $('#offer-form [name="rate"]').value = '';
  updateCurrencyFlag(offerGive);
  updateCurrencyFlag(offerReceive);
  updateRateLabel();
  $('#form-error').textContent = '';
  dialog.showModal();
});
sortOffersSelect.addEventListener('change', () => renderOffers(submittedSearch || readSearchValues()));
$('#swap').addEventListener('click', () => {
  [searchGive.value, searchReceive.value] = [searchReceive.value, searchGive.value];
  updateCurrencyFlag(searchGive);
  updateCurrencyFlag(searchReceive);
  updateSearchPrefix();
  clearSearchErrors();
  if (!mobileSearchLayout.matches) renderOffers(readSearchValues());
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
  if (staticDemo) return;
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  data.amount = Number(data.amount);
  data.rate = 1 / Number(data.rate);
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
    searchAmount.value = Math.min(1, data.amount * data.rate);
    submittedSearch = readSearchValues();
    searchCollapsed = true;
    updateSearchPresentation();
    await loadOffers();
    requestAnimationFrame(() => {
      $('#matches').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('#edit-search').focus({ preventScroll: true });
    });
  } catch (error) {
    $('#form-error').textContent = error.message || 'Could not post your offer. Please try again.';
  } finally {
    button.disabled = false;
  }
});

Promise.all([loadOffers(), new Promise(resolve => setTimeout(resolve, 800))]).finally(() => {
  document.documentElement.classList.remove('app-loading');
  document.documentElement.removeAttribute('aria-busy');
});