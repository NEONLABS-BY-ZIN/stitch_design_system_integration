// profile-select.js — from design: s_lection_de_profil_sombre_1
VoyajiiRouter.register('profile-select', () => `
<div class="bg-bg-deep-indigo text-on-background font-body-md min-h-full flex flex-col items-center antialiased">
  <main class="w-full max-w-md px-container-padding py-xl flex flex-col min-h-full">
    <!-- Header Section -->
    <header class="flex flex-col items-center justify-center mt-xl mb-xl text-center">
      <!-- Brand Logo -->
      <div class="flex items-baseline justify-center mb-sm">
        <h1 class="font-h1 text-h1 text-on-background tracking-tight">Voyajii</h1>
        <div class="flex gap-1 ml-1">
          <span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
          <span class="w-1.5 h-1.5 rounded-full bg-status-success"></span>
        </div>
      </div>
      <!-- Page Title -->
      <h2 class="font-h2 text-h2 text-on-background mt-lg">Choisissez votre profil</h2>
      <p class="font-body-md text-body-md text-text-muted mt-sm">Comment souhaitez-vous utiliser l'application ?</p>
    </header>
    <!-- Role Selection Cards -->
    <div class="flex flex-col gap-md flex-1 justify-center">
      <!-- Student Card -->
      <button id="btn-student-card" onclick="VoyajiiRouter.navigate('login', {role:'student'})" class="w-full text-left bg-bg-card border border-border-subtle rounded-xl p-md flex items-center gap-md relative overflow-hidden group hover:border-primary-container transition-colors shadow-[0_4px_20px_rgba(108,43,217,0.05)]">
        <div class="absolute inset-0 bg-primary-container/0 group-hover:bg-primary-container/5 transition-colors"></div>
        <div class="w-12 h-12 rounded-lg bg-bg-deep-indigo border border-border-subtle flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-primary-container" style="font-size: 28px; font-variation-settings: 'FILL' 1;">school</span>
        </div>
        <div class="flex flex-col relative z-10">
          <h3 class="font-h3 text-h3 text-on-background">Étudiant</h3>
          <p class="font-body-md text-body-md text-text-muted mt-xs">Je voyage entre les universités</p>
        </div>
      </button>
      <!-- Driver Card -->
      <button id="btn-driver-card" onclick="VoyajiiRouter.navigate('login', {role:'driver'})" class="w-full text-left bg-bg-card border border-border-subtle rounded-xl p-md flex items-center gap-md relative overflow-hidden group hover:border-secondary-container transition-colors shadow-[0_4px_20px_rgba(255,106,0,0.05)]">
        <div class="absolute inset-0 bg-secondary-container/0 group-hover:bg-secondary-container/5 transition-colors"></div>
        <div class="w-12 h-12 rounded-lg bg-bg-deep-indigo border border-border-subtle flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined text-secondary-container" style="font-size: 28px; font-variation-settings: 'FILL' 1;">directions_bus</span>
        </div>
        <div class="flex flex-col relative z-10">
          <h3 class="font-h3 text-h3 text-on-background">Chauffeur</h3>
          <p class="font-body-md text-body-md text-text-muted mt-xs">Je propose mes services de transport</p>
        </div>
      </button>
    </div>
    <!-- Action Buttons -->
    <div class="flex flex-col gap-sm mt-xl pb-lg">
      <button id="btn-register-student" onclick="VoyajiiRouter.navigate('login', {role:'student', tab:'register'})" class="w-full h-button-height bg-primary-container text-white font-label-bold text-label-bold rounded-lg flex items-center justify-center hover:bg-inverse-primary transition-colors active:scale-[0.98]">
        S'inscrire en tant qu'Étudiant
      </button>
      <button id="btn-register-driver" onclick="VoyajiiRouter.navigate('login', {role:'driver', tab:'register'})" type="button" class="w-full h-button-height bg-secondary-container text-white font-label-bold text-label-bold rounded-lg flex items-center justify-center hover:bg-[#ff8c33] transition-colors active:scale-[0.98]">
        S'inscrire en tant que Chauffeur
      </button>
    </div>
  </main>
</div>
`);
