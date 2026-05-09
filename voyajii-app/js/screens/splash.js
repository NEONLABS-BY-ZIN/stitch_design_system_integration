// splash.js — from design: splash_bienvenue_2
VoyajiiRouter.register('splash', () => `
<div class="bg-bg-deep-indigo text-on-surface h-full w-full overflow-hidden flex flex-col items-center justify-center relative">
  <!-- Main Splash Content -->
  <div class="flex flex-col items-center justify-center flex-grow z-10 space-y-2">
    <h1 class="font-h1 text-h1 text-bg-off-white tracking-tighter" style="font-weight: 900; font-size: 48px;">Voyajii</h1>
    <p class="font-body-md text-body-md text-bg-off-white opacity-80">Le transport étudiant simplifié</p>
  </div>
  <!-- Loading Indicator -->
  <div class="absolute bottom-16 flex justify-center w-full z-10">
    <div class="flex space-x-2">
      <div class="w-3 h-3 bg-secondary-container rounded-full opacity-100"></div>
      <div class="w-3 h-3 bg-secondary-container rounded-full opacity-50"></div>
      <div class="w-3 h-3 bg-secondary-container rounded-full opacity-25"></div>
    </div>
  </div>
  <!-- Background Subtle Graphic -->
  <div class="absolute inset-0 z-0 pointer-events-none opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-container via-bg-deep-indigo to-bg-deep-indigo"></div>
</div>
`);

window['onScreen_splash'] = () => {
  setTimeout(() => VoyajiiAuth.afterSplash(), 2000);
};
