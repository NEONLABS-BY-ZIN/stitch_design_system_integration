// rating.js — POST /ratings
VoyajiiRouter.register('rating', () => `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col font-body-md">
  <header class="sticky top-0 z-50 bg-bg-deep-indigo border-b border-border-subtle flex items-center justify-between px-container-padding h-16">
    <button type="button" onclick="VoyajiiRouter.goBack()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">arrow_back</span>
    </button>
    <h1 class="font-h3 text-h3 text-on-surface">Évaluer le trajet</h1>
    <button type="button" onclick="VoyajiiDrawer.open()" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
      <span class="material-symbols-outlined text-on-surface-variant">menu</span>
    </button>
  </header>
  <main class="flex-1 px-container-padding py-xl flex flex-col gap-xl items-center">
    <div id="rt-card" class="w-full bg-bg-card rounded-xl border border-border-subtle p-md shadow-[0_4px_20px_rgba(108,43,217,0.1)]">…</div>
    <div class="flex flex-col items-center gap-md w-full">
      <p class="font-h3 text-h3 text-on-surface text-center">Votre note</p>
      <div class="flex gap-2" id="rt-stars"></div>
    </div>
    <div class="w-full">
      <textarea id="rt-comment" maxlength="300" class="w-full h-32 bg-bg-card border border-border-subtle rounded-xl p-md font-body-md text-body-md text-white placeholder-text-muted focus:outline-none focus:border-primary-container resize-none" placeholder="Commentaire (optionnel, 300 car. max)"></textarea>
    </div>
    <button type="button" id="rt-send" disabled onclick="window.rtSubmit()" class="w-full bg-primary-container/40 text-white/60 font-label-bold h-button-height rounded-lg flex items-center justify-center">
      Envoyer mon avis
    </button>
    <button type="button" onclick="VoyajiiRouter.navigate('student-home')" class="font-body-md text-text-muted underline">Plus tard</button>
  </main>
</div>
`);

let rtTripId = null;
let rtDriverId = null;
let rtStars = 0;

function rtRenderStars() {
  const el = document.getElementById('rt-stars');
  if (!el) return;
  el.innerHTML = [1, 2, 3, 4, 5]
    .map(
      (n) => `
    <button type="button" onclick="window.rtSetStar(${n})" class="text-rating-yellow hover:scale-110 transition-transform">
      <span class="material-symbols-outlined text-5xl" style="font-variation-settings: 'FILL' ${n <= rtStars ? 1 : 0}; opacity: ${n <= rtStars ? 1 : 0.35}">star</span>
    </button>`
    )
    .join('');
  const btn = document.getElementById('rt-send');
  if (btn) {
    btn.disabled = rtStars < 1;
    btn.classList.toggle('bg-primary-container', rtStars >= 1);
    btn.classList.toggle('text-on-primary-container', rtStars >= 1);
    btn.classList.toggle('bg-primary-container/40', rtStars < 1);
  }
}

window.rtSetStar = function (n) {
  rtStars = n;
  rtRenderStars();
};

window.rtSubmit = async function () {
  if (rtStars < 1 || !rtTripId || !rtDriverId) return;
  try {
    await VoyajiiAPI.submitRating({
      tripId: rtTripId,
      driverId: rtDriverId,
      stars: rtStars,
      comment: document.getElementById('rt-comment')?.value?.trim() || '',
    });
    showToast('Merci pour votre avis !', 'success');
    VoyajiiRouter.navigate('student-home');
  } catch {
    showToast('Envoi impossible.', 'error');
  }
};

window['onScreen_rating'] = async function (params) {
  rtTripId = params && params.tripId;
  rtStars = 0;
  if (!rtTripId) {
    VoyajiiRouter.navigate('student-home');
    return;
  }
  try {
    const trip = await VoyajiiAPI.getTrip(rtTripId);
    rtDriverId = trip.driver?.id || 'D001';
    const card = document.getElementById('rt-card');
    if (card) {
      card.innerHTML = `
      <div class="flex items-center gap-md">
        <div class="w-16 h-16 rounded-full bg-primary-container/20 flex items-center justify-center"><span class="material-symbols-outlined text-primary-container text-[36px]">person</span></div>
        <div>
          <h2 class="font-h3 text-h3">${trip.driver?.name || 'Chauffeur'}</h2>
          <p class="font-body-md text-text-muted">${trip.departure} → ${trip.destination}</p>
        </div>
      </div>`;
    }
  } catch {
    showToast('Trajet introuvable.', 'error');
    VoyajiiRouter.navigate('student-home');
    return;
  }
  rtRenderStars();
};
