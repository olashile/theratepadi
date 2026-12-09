const currencies = ['GBP', 'NGN', 'USD', 'EUR', 'CAD'];
const currencyFlags = { GBP: 'gb', NGN: 'ng', USD: 'us', EUR: 'eu', CAD: 'ca' };
const $ = selector => document.querySelector(selector);
const searchGive = $('#search-give');
const searchReceive = $('#search-receive');
const offerGive = $('#offer-give');
const offerReceive = $('#offer-receive');
const dialog = $('#offer-dialog');
const staticDemo = window.location.hostname === 'github.io' || window.location.hostname.endsWith('.github.io');
let offers = [];

for (const select of [searchGive, searchReceive, offerGive, offerReceive]) {
  for (const code of currencies) {
    select.add(new Option(code, code));
  }
}
searchGive.value = 'GBP';
searchReceive.value = 'NGN';
offerGive.value = 'NGN';
offerReceive.value = 'GBP';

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
    button.disabled = true;
    button.title = 'Posting is unavailable in this static preview.';
  });
}

function format(number, maximumFractionDigits = 2) {
  if (number !== 0 && Math.abs(number) < 0.01) maximumFractionDigits = 14;
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(number);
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
  const demoNotice = staticDemo ? 'Static preview: sample offers only; posting requires the app server.' : '';
  const noMatches = staticDemo
    ? 'No sample offers match this amount. Try another amount.'
    : 'No matches for this amount yet. Try another amount or post an offer.';
  $('#status').textContent = matches.length
    ? demoNotice
    : `${noMatches}${demoNotice ? ` ${demoNotice}` : ''}`;

  for (const offer of matches) {
    const card = element('article', 'offer-card');
    const person = element('div', 'person');
    person.append(element('div', 'person-avatar', offer.name.charAt(0).toUpperCase()));
    const personInfo = element('div');
    personInfo.append(element('strong', '', offer.name), element('span', 'person-sub', offer.example ? 'Example offer' : 'Community offer'));
    person.append(personInfo);

    const rate = element('div', 'offer-detail rate-detail');
    rate.append(element('span', 'detail-label', 'THEIR RATE'), element('strong', '', `1 ${give} = ${format(1 / offer.rate, 6)} ${receive}`));
    const available = element('div', 'offer-detail');
    available.append(element('span', 'detail-label', 'AVAILABLE TO YOU'), element('strong', '', `Up to ${format(offer.amount * offer.rate)} ${give}`));
    const result = element('div', 'offer-detail result-detail');
    result.append(element('span', 'detail-label', 'YOU RECEIVE'), element('strong', '', `${format(amount / offer.rate)} ${receive}`));

    let action;
    if (offer.example) {
      action = element('button', 'button button-outline', 'Example only');
      action.disabled = true;
    } else {
      action = element('a', 'button button-outline', 'Contact  ↗');
      action.href = `mailto:${encodeURIComponent(offer.email)}?subject=${encodeURIComponent('Currency exchange on TheRatePadi')}&body=${encodeURIComponent(`Hi ${offer.name}, I found your offer on TheRatePadi and would like to discuss exchanging ${format(amount)} ${give} for ${receive}.`)}`;
    }
    card.append(person, rate, available, result, action);
    list.append(card);
  }
}

async function loadOffers() {
  try {
    const response = await fetch(staticDemo ? './example-offers.json' : '/api/offers');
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
  updateOffersHeading();
  renderOffers();
});
document.querySelectorAll('[data-open-offer]').forEach(button => button.addEventListener('click', () => {
  $('#form-error').textContent = '';
  dialog.showModal();
}));
$('#close-dialog').addEventListener('click', () => dialog.close());
$('#offer-form').addEventListener('submit', async event => {
  event.preventDefault();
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
    offerReceive.value = 'GBP';
    updateRateLabel();
    dialog.close();
    searchGive.value = data.receive;
    searchReceive.value = data.give;
    updateOffersHeading();
    $('#search-amount').value = Math.min(1, data.amount * data.rate);
    await loadOffers();
    $('#matches').scrollIntoView({ behavior: 'smooth' });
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