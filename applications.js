// Ajoutez une entrée par application. sizeMb indique la taille de l’APK en Mo, ou null si elle est inconnue.
// demoReviews contient les commentaires de démonstration et leurs notes sur 5.
const applications = [
  {
    name: 'TSeNAKO',
    description: 'Gérez vos produits, vos stocks et vos commandes depuis votre téléphone. Suivez vos ventes et partagez vos factures.',
    details: 'TSeNAKO aide les épiceries et les petits commerces à gérer leur activité depuis un téléphone Android.',
    highlights: [
      'Consultez vos produits, leurs prix et les quantités en stock.',
      'Ajoutez les articles à une commande. Le total se calcule automatiquement et peut s’afficher dans deux devises.',
      'Suivez l’évolution de vos ventes et partagez vos factures en image.',
    ],
    demoReviews: [
      { rating: 5, comment: 'Je prépare mes commandes plus rapidement.' },
      { rating: 4, comment: 'Les quantités et les prix sont faciles à retrouver.' },
      { rating: 5, comment: 'Pratique pour partager une facture depuis le téléphone.' },
    ],
    icon: 'tsenako.webp',
    sizeMb: 10.5,
    downloadUrl: 'https://github.com/anonymada/epi-client/releases/download/product/Tsenako.apk',
  },
  {
    name: 'Bus Nakay',
    description: 'Trouver vos trajet facilement.',
    demoReviews: [
      { rating: 5, comment: 'J’ai trouvé rapidement le trajet que je cherchais.' },
      { rating: 4, comment: 'Les informations sur les trajets sont faciles à lire.' },
    ],
    icon: 'tsenako.webp',
    sizeMb: null,
    downloadUrl: 'https://github.com/anonymada/epi-client/releases/download/product/Tsenako.apk',
  },
  {
    name: 'Lakorobe',
    description: 'Voyager dans le monde entier.',
    demoReviews: [
      { rating: 5, comment: 'J’ai découvert de nouvelles destinations à explorer.' },
      { rating: 4, comment: 'La présentation des destinations est agréable.' },
    ],
    icon: 'tsenako.webp',
    sizeMb: null,
    downloadUrl: 'https://github.com/anonymada/epi-client/releases/download/product/Tsenako.apk',
  },
];

const normalizeName = name => name.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('fr');
const requestedName = normalizeName(new URLSearchParams(window.location.search).get('q') ?? '');
const featuredApp = applications.find(application => normalizeName(application.name) === requestedName);

const numberFormat = new Intl.NumberFormat('fr');
function fillMetadata(element, application, commentCount) {
  const template = document.querySelector('#application-metadata');
  const metadata = template.content.cloneNode(true);
  const size = metadata.querySelector('.file-size');
  const sizeText = Number.isFinite(application.sizeMb) ? `${numberFormat.format(application.sizeMb)} Mo` : '—';
  size.textContent = sizeText;
  size.parentElement.setAttribute('aria-label',
    sizeText === '—' ? 'Taille de l’APK non renseignée' : `Taille de l’APK, ${sizeText}`);

  const downloads = metadata.querySelector('.downloads');
  const count = 20 + Math.floor(Math.random() * 11);
  downloads.textContent = numberFormat.format(count);
  downloads.parentElement.setAttribute('aria-label', `${count} téléchargements simulés`);

  const comments = metadata.querySelector('.demo-comments');
  const availableReviews = [...(application.demoReviews ?? [])];
  while (comments.childElementCount < commentCount && availableReviews.length) {
    const index = Math.floor(Math.random() * availableReviews.length);
    const [review] = availableReviews.splice(index, 1);
    const item = document.createElement('li');
    const rating = document.createElement('strong');
    rating.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)} ${review.rating}/5`;
    item.append(rating, ` · ${review.comment}`);
    comments.append(item);
  }
  comments.hidden = !comments.childElementCount;

  element.querySelector('.app-metadata').append(metadata);
}

function fillApplication(element, application, description = application.description, commentCount = 1) {
  const icon = element.querySelector('img');
  if (application.icon) {
    icon.src = application.icon;
  } else {
    icon.remove();
  }

  element.querySelector('h2').textContent = application.name;
  element.querySelector('.app-description').textContent = description;
  fillMetadata(element, application, commentCount);

}

const featured = document.querySelector('#featured');
if (featuredApp) {
  fillApplication(featured, featuredApp, featuredApp.details || featuredApp.description, 2);
  const download = featured.querySelector('.download');
  download.href = featuredApp.downloadUrl;
  download.setAttribute('aria-label', `Télécharger l’APK de ${featuredApp.name}`);

  if (featuredApp.highlights?.length) {
    const highlights = featured.querySelector('.highlights');
    for (const text of featuredApp.highlights) {
      const item = document.createElement('li');
      item.textContent = text;
      highlights.append(item);
    }
    highlights.hidden = false;
  }

  document.title = `${featuredApp.name} · Varavarakely`;
}

const catalogue = document.querySelector('#applications');
const appTemplate = document.querySelector('#application');
const cards = document.createDocumentFragment();
const remainingApps = applications.filter(application => application !== featuredApp);
const appCards = [];

for (const application of remainingApps) {
  const card = appTemplate.content.cloneNode(true);
  fillApplication(card, application);
  const details = card.querySelector('.download');
  details.href = `?${new URLSearchParams({ q: application.name })}`;
  details.setAttribute('aria-label', `Ouvrir la fiche de ${application.name} pour télécharger l’APK`);
  appCards.push({ application, element: card.firstElementChild });
  cards.append(card);
}

catalogue.append(cards);
const search = document.querySelector('#search');
const catalogueSection = document.querySelector('#catalogue');
const catalogueHeading = document.querySelector('#catalogue-heading');
const emptyState = document.querySelector('#empty');

function filterApplications() {
  const query = normalizeName(search.value);
  const matches = application => normalizeName(application.name).includes(query);
  featured.hidden = !featuredApp || !matches(featuredApp);

  let visibleCards = 0;
  for (const { application, element } of appCards) {
    element.hidden = !matches(application);
    if (!element.hidden) visibleCards += 1;
  }

  catalogueSection.hidden = visibleCards === 0;
  catalogueHeading.textContent = featured.hidden ? 'Applications Android' : 'Autres applications Android';
  emptyState.hidden = visibleCards > 0 || !featured.hidden;
}

search.addEventListener('input', filterApplications);
filterApplications();
