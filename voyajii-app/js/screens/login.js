// login.js — combines: connexion_tudiant_sombre_2, formulaire_d_inscription_1,
//                      connexion_chauffeur_sombre_1, inscription_chauffeur_sombre_2
VoyajiiRouter.register('login', (params) => {
  const role = (params && params.role) || 'student';
  const tab = (params && params.tab) || 'login';

  if (role === 'driver') {
    if (tab === 'register') {
      return renderDriverRegister();
    }
    return renderDriverLogin();
  }
  if (tab === 'register') {
    return renderStudentRegister();
  }
  return renderStudentLogin();
});

function renderUploadField({ label, inputId, hint, fileLabelId }) {
  return `
  <div class="flex flex-col gap-xs">
    <label class="font-label-bold text-label-bold text-white" for="${inputId}">${label} <span class="text-secondary-container">*</span></label>
    <label for="${inputId}" class="relative block cursor-pointer rounded-xl border border-dashed border-[#6C2BD9] bg-[#2A1660] px-md py-md text-center transition-colors hover:bg-[#341B74]">
      <input id="${inputId}" class="sr-only" type="file" accept="image/*" onchange="window.updateUploadFileLabel('${inputId}','${fileLabelId}','${hint}')"/>
      <span class="material-symbols-outlined text-[#9B8EC4]" style="font-size:34px; font-variation-settings: 'FILL' 0;">add_a_photo</span>
      <p id="${fileLabelId}" class="font-body-md text-body-md text-[#B8AED6] mt-xs">${hint}</p>
    </label>
  </div>`;
}

function renderStudentLogin() {
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col antialiased">
  <main class="flex-1 flex flex-col items-center justify-center p-container-padding relative">
    <!-- Decorative Background Elements -->
    <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-container rounded-full blur-[120px] opacity-20 pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary-container rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
    <div class="w-full max-w-[400px] z-10">
      <!-- Header / Logo Area -->
      <div class="text-center mb-xl flex flex-col items-center">
        <div class="flex items-center justify-center gap-xs mb-sm">
          <div class="w-2 h-2 rounded-full bg-primary-container"></div>
          <div class="w-2 h-2 rounded-full bg-primary-container"></div>
          <div class="w-2 h-2 rounded-full bg-secondary-container"></div>
        </div>
        <h1 class="font-h1 text-h1 text-on-surface tracking-tight">Voyajii</h1>
        <p class="font-body-md text-body-md text-text-muted mt-sm">Ton campus, ton trajet.</p>
      </div>
      <!-- Glassmorphism Container -->
      <div class="bg-bg-card/80 backdrop-blur-md rounded-xl border border-border-subtle p-lg shadow-[0_8px_32px_rgba(108,43,217,0.15)] relative overflow-hidden">
        <!-- Subtle top highlight for glass effect -->
        <div class="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary-container/30 to-transparent"></div>
        <!-- Tabs -->
        <div class="flex border-b border-border-subtle mb-lg">
          <button onclick="VoyajiiRouter.navigate('login',{role:'student',tab:'login'})" class="flex-1 pb-sm border-b-2 border-primary-container text-on-surface font-label-bold text-label-bold">Connexion</button>
          <button onclick="VoyajiiRouter.navigate('login',{role:'student',tab:'register'})" class="flex-1 pb-sm border-b-2 border-transparent text-text-muted font-label-bold text-label-bold hover:text-on-surface transition-colors">Inscription</button>
        </div>
        <p id="stu-login-err" class="hidden text-status-error font-caption mb-sm text-center"></p>
        <form class="space-y-md flex flex-col" onsubmit="event.preventDefault(); window.doStudentLogin();">
          <div class="space-y-xs">
            <label class="font-caption text-caption text-text-muted block ml-xs" for="stu-login-id">Email ou téléphone</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-text-muted">person</span>
              <input id="stu-login-id" class="w-full h-input-height bg-surface-container rounded-lg border border-border-subtle pl-xl pr-sm text-on-surface font-body-md text-body-md placeholder:text-outline-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors" placeholder="karim@etu.dz" type="text" autocomplete="username"/>
            </div>
          </div>
          <div class="space-y-xs">
            <label class="font-caption text-caption text-text-muted block ml-xs" for="stu-login-pw">Mot de passe</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-text-muted">lock</span>
              <input id="stu-login-pw" class="w-full h-input-height bg-surface-container rounded-lg border border-border-subtle pl-xl pr-sm text-on-surface font-body-md text-body-md placeholder:text-outline-variant focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors" placeholder="••••••••" type="password" autocomplete="current-password"/>
              <button type="button" onclick="(function(b){const i=b.parentElement.querySelector('input'); i.type=i.type==='password'?'text':'password'; b.querySelector('span').textContent=i.type==='password'?'visibility_off':'visibility';})(this)" class="absolute right-sm top-1/2 -translate-y-1/2 text-text-muted hover:text-on-surface transition-colors">
                <span class="material-symbols-outlined text-[20px]">visibility_off</span>
              </button>
            </div>
          </div>
          <button class="w-full h-button-height bg-primary-container text-on-primary-container font-label-bold text-label-bold rounded-xl mt-sm hover:bg-inverse-primary transition-colors active:scale-[0.98] flex items-center justify-center gap-sm" type="submit">
            <span>Se connecter</span>
            <span class="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
        </form>
      </div>
      <p class="text-center font-caption text-caption text-text-muted mt-lg">En continuant, tu acceptes nos <a class="text-on-surface underline" href="#">Conditions</a></p>
      <p class="text-center font-caption text-caption text-text-muted mt-sm">
        Vous êtes chauffeur ? <button onclick="VoyajiiRouter.navigate('login',{role:'driver'})" class="text-secondary-container underline">Espace Chauffeur</button>
      </p>
    </div>
  </main>
</div>`;
}

function renderStudentRegister() {
  return `
<div class="bg-bg-deep-indigo text-on-background min-h-full flex flex-col font-body-md antialiased">
  <!-- TopAppBar -->
  <header class="top-0 border-b border-border-subtle shadow-[0_4px_20px_rgba(108,43,217,0.05)] flex items-center justify-between h-16 px-4 w-full bg-bg-deep-indigo sticky z-50">
    <div class="flex items-center hover:opacity-80 transition-opacity cursor-pointer" onclick="VoyajiiRouter.navigate('login',{role:'student',tab:'login'})">
      <span class="material-symbols-outlined text-primary mr-2">arrow_back</span>
    </div>
    <div class="flex items-center gap-2">
      <span class="text-white font-h2 text-h2 tracking-wide lowercase">voyajii</span>
      <div class="flex gap-1">
        <div class="w-1.5 h-1.5 rounded-full bg-secondary-container"></div>
        <div class="w-1.5 h-1.5 rounded-full bg-secondary-container"></div>
        <div class="w-1.5 h-1.5 rounded-full bg-secondary-container"></div>
      </div>
    </div>
    <div class="w-6"></div>
  </header>
  <main class="flex-grow p-container-padding flex flex-col gap-lg max-w-md mx-auto w-full">
    <!-- Tab Navigation -->
    <div class="flex w-full bg-bg-card rounded-xl p-1 mb-md border border-border-subtle">
      <button onclick="VoyajiiRouter.navigate('login',{role:'student',tab:'login'})" class="flex-1 py-2 text-center font-label-bold text-text-muted hover:text-primary transition-colors">Connexion</button>
      <div class="flex-1 py-2 text-center font-label-bold bg-primary-container text-white rounded-lg shadow-sm">Inscription</div>
    </div>
    <div class="flex flex-col gap-xs mb-sm text-center">
      <h2 class="font-h2 text-h2 text-white">Créez votre compte</h2>
      <p class="font-body-md text-body-md text-text-muted">Rejoignez la communauté Voyajii pour vos trajets étudiants.</p>
    </div>
    <p id="reg-err" class="hidden text-status-error font-caption text-center"></p>
    <form class="flex flex-col gap-md" onsubmit="event.preventDefault(); window.doStudentRegister();">
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-fullName">Nom Complet</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">person</span>
          <input class="w-full h-input-height pl-10 pr-4 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors placeholder-text-muted/50" id="reg-fullName" placeholder="Ex: Amina Benali" type="text"/>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-email">Email</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">mail</span>
          <input class="w-full h-input-height pl-10 pr-4 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors placeholder-text-muted/50" id="reg-email" placeholder="Ex: amina@student.dz" type="email"/>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-phone">Numéro de Téléphone</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">call</span>
          <input class="w-full h-input-height pl-10 pr-4 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors placeholder-text-muted/50" id="reg-phone" placeholder="05XX XX XX XX" type="tel"/>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-password">Mot de Passe</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">lock</span>
          <input class="w-full h-input-height pl-10 pr-10 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors placeholder-text-muted/50" id="reg-password" placeholder="••••••••" type="password"/>
          <button onclick="const span=this.querySelector('span'); span.textContent = span.textContent === 'visibility_off' ? 'visibility' : 'visibility_off';" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary transition-colors" type="button">
            <span class="material-symbols-outlined">visibility_off</span>
          </button>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-university">Université</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">school</span>
          <input class="w-full h-input-height pl-10 pr-4 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" id="reg-university" placeholder="Ex. USTHB Bab Ezzouar" type="text"/>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        <label class="font-label-bold text-label-bold text-white" for="reg-wilaya">Wilaya d'origine</label>
        <div class="relative">
          <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">location_on</span>
          <select class="w-full h-input-height pl-10 pr-10 bg-bg-card rounded-lg border border-border-subtle text-white font-body-md text-body-md appearance-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" id="reg-wilaya">
            <option class="bg-bg-card" disabled value="">Chargement…</option>
          </select>
          <span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">expand_more</span>
        </div>
      </div>
      <div class="flex flex-col gap-xs">
        ${renderUploadField({
          label: "Carte Étudiante (Photo)",
          inputId: "reg-student-photo",
          hint: "Cliquez pour télécharger la photo de votre carte",
          fileLabelId: "reg-student-photo-label",
        })}
      </div>
      <button class="w-full h-button-height bg-primary-container text-white font-label-bold text-label-bold rounded-xl mt-md flex items-center justify-center hover:opacity-90 active:scale-[0.98] transition-all shadow-md" type="submit">
        Créer mon compte
      </button>
      <p class="text-center font-body-md text-body-md text-text-muted mt-sm pb-lg">
        Déjà un compte ? <button onclick="VoyajiiRouter.navigate('login',{role:'student',tab:'login'})" class="text-primary font-label-bold hover:underline">Se connecter</button>
      </p>
    </form>
  </main>
</div>`;
}

function renderDriverLogin() {
  return `
<div class="bg-bg-deep-indigo text-on-surface min-h-full flex flex-col items-center justify-center p-md">
  <div class="w-full max-w-md bg-bg-card rounded-xl shadow-[0_8px_32px_rgba(108,43,217,0.15)] p-xl border border-border-subtle relative overflow-hidden">
    <div class="absolute -top-24 -right-24 w-48 h-48 bg-primary-container rounded-full blur-[80px] opacity-20"></div>
    <div class="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary-container rounded-full blur-[80px] opacity-10"></div>
    <div class="relative z-10 flex flex-col items-center mb-xl">
      <div class="flex items-center gap-xs mb-sm">
        <span class="font-h2 text-h2 text-primary-container tracking-wider uppercase font-black">Voyajii</span>
        <span class="material-symbols-outlined text-primary-container" style="font-variation-settings: 'FILL' 1;">more_horiz</span>
      </div>
      <h1 class="font-h1 text-h1 text-on-surface text-center mb-xs">Espace Chauffeur</h1>
      <p class="font-body-md text-body-md text-text-muted text-center max-w-[80%]">Identifiants fournis par l'admin Voyajii</p>
    </div>
    <p id="drv-login-err" class="hidden text-center font-caption text-status-error mb-sm"></p>
    <form class="relative z-10 space-y-lg" onsubmit="event.preventDefault(); window.doDriverLogin();">
      <div class="space-y-sm">
        <label class="font-label-bold text-label-bold text-on-surface block" for="drv-id">Identifiant (email ou téléphone)</label>
        <div class="relative">
          <span class="absolute left-md top-1/2 -translate-y-1/2 material-symbols-outlined text-text-muted">person</span>
          <input class="w-full h-input-height bg-bg-deep-indigo border border-border-subtle rounded-lg pl-12 pr-md font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors placeholder:text-text-muted/50" id="drv-id" placeholder="driver@voyajii.dz" type="text" autocomplete="username"/>
        </div>
      </div>
      <div class="space-y-sm">
        <label class="font-label-bold text-label-bold text-on-surface block" for="drv-password">Mot de passe</label>
        <div class="relative">
          <span class="absolute left-md top-1/2 -translate-y-1/2 material-symbols-outlined text-text-muted">lock</span>
          <input class="w-full h-input-height bg-bg-deep-indigo border border-border-subtle rounded-lg pl-12 pr-md font-body-lg text-body-lg text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors placeholder:text-text-muted/50" id="drv-password" placeholder="••••••••" type="password" autocomplete="current-password"/>
          <button onclick="this.textContent = this.textContent === 'visibility_off' ? 'visibility' : 'visibility_off';" class="absolute right-md top-1/2 -translate-y-1/2 material-symbols-outlined text-text-muted hover:text-primary-container transition-colors" type="button">visibility_off</button>
        </div>
      </div>
      <div class="pt-sm">
        <button class="w-full h-button-height bg-primary-container rounded-lg font-label-bold text-label-bold text-white hover:bg-[#5b24b8] transition-colors flex items-center justify-center gap-sm active:scale-95 duration-200 shadow-[0_4px_14px_rgba(108,43,217,0.4)]" type="submit">
          Se connecter
          <span class="material-symbols-outlined text-[20px]">arrow_forward</span>
        </button>
      </div>
      <div class="text-center pt-md border-t border-border-subtle flex flex-col gap-sm">
        <a class="font-body-md text-body-md text-primary-container hover:text-white transition-colors" href="#">Problème de connexion ?</a>
        <button type="button" onclick="VoyajiiRouter.navigate('login',{role:'driver',tab:'register'})" class="font-body-md text-body-md text-secondary-container hover:text-white transition-colors">Créer un compte chauffeur</button>
        <button type="button" onclick="VoyajiiRouter.goBack()" class="font-caption text-caption text-text-muted hover:text-on-surface transition-colors">← Retour</button>
      </div>
    </form>
  </div>
</div>`;
}

function renderDriverRegister() {
  return `
<div class="bg-bg-deep-indigo text-on-background min-h-full flex flex-col font-body-md">
  <!-- TopAppBar -->
  <header class="border-b border-[#3D2480] flex items-center justify-between px-4 h-16 w-full bg-[#1F1147] sticky top-0 z-50">
    <button onclick="VoyajiiRouter.navigate('login',{role:'driver'})" class="hover:opacity-80 transition-opacity active:scale-95 text-[#6C2BD9]">
      <span class="material-symbols-outlined">arrow_back</span>
    </button>
    <h1 class="font-bold text-xl tracking-tight text-[#6C2BD9] mx-auto absolute left-1/2 -translate-x-1/2 font-['League_Spartan']">
      Voyajii<span class="text-secondary-container">...</span>
    </h1>
    <div class="w-6"></div>
  </header>
  <!-- Main Content -->
  <main class="flex-grow px-container-padding py-xl flex flex-col items-center justify-center relative">
    <!-- Background Accents -->
    <div class="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
      <div class="absolute -top-20 -left-20 w-64 h-64 bg-primary-container rounded-full mix-blend-screen filter blur-[100px] opacity-20"></div>
      <div class="absolute bottom-20 -right-20 w-80 h-80 bg-secondary-container rounded-full mix-blend-screen filter blur-[120px] opacity-10"></div>
    </div>
    <div class="w-full max-w-md z-10 flex flex-col gap-lg">
      <div class="text-center mb-md">
        <h2 class="font-h1 text-h1 text-on-background mb-sm">Inscription Chauffeur</h2>
        <p class="font-body-md text-body-md text-text-muted">Renseignez vos informations et documents du véhicule.</p>
      </div>
      <form class="bg-bg-card rounded-xl p-container-padding shadow-[0_8px_32px_rgba(108,43,217,0.1)] border border-border-subtle flex flex-col gap-md" onsubmit="event.preventDefault(); window.doDriverRegister();">
        <p id="drv-reg-err" class="hidden text-center font-caption text-status-error"></p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-md">
          <div class="flex flex-col gap-xs">
            <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-nom">Nom</label>
            <input id="drv-reg-nom" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface" placeholder="Nom" type="text"/>
          </div>
          <div class="flex flex-col gap-xs">
            <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-prenom">Prénom</label>
            <input id="drv-reg-prenom" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface" placeholder="Prénom" type="text"/>
          </div>
        </div>
        <div class="flex flex-col gap-xs">
          <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-phone">Numéro de téléphone</label>
          <input id="drv-reg-phone" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface" placeholder="+213 555 000 000" type="tel"/>
        </div>
        <div class="flex flex-col gap-xs">
          <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-email">Email</label>
          <input id="drv-reg-email" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface" placeholder="chauffeur@exemple.dz" type="email"/>
        </div>
        <div class="flex flex-col gap-xs">
          <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-matricule">Matricule du véhicule</label>
          <input id="drv-reg-matricule" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface uppercase" placeholder="12345 123 16" type="text"/>
        </div>
        <div class="flex flex-col gap-xs">
          <label class="font-body-md text-body-md text-on-surface-variant ml-sm" for="drv-reg-vehicle-type">Type de véhicule</label>
          <select id="drv-reg-vehicle-type" class="w-full h-input-height bg-surface-container-highest border border-border-subtle rounded-lg px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container">
            <option value="">Sélectionner</option>
            <option value="bus">Bus</option>
            <option value="taxi7">Taxi 7 places</option>
          </select>
        </div>
        <div class="flex flex-col gap-xs">
          ${renderUploadField({
            label: "Photo du véhicule",
            inputId: "drv-reg-vehicle-photo",
            hint: "Cliquez pour télécharger la photo du véhicule",
            fileLabelId: "drv-reg-vehicle-photo-label",
          })}
        </div>
        <div class="flex flex-col gap-xs">
          ${renderUploadField({
            label: "Photo de permis",
            inputId: "drv-reg-license-photo",
            hint: "Cliquez pour télécharger la photo du permis",
            fileLabelId: "drv-reg-license-photo-label",
          })}
        </div>
        <div class="flex flex-col gap-xs">
          ${renderUploadField({
            label: "Photo de carte grise",
            inputId: "drv-reg-card-photo",
            hint: "Cliquez pour télécharger la photo de la carte grise",
            fileLabelId: "drv-reg-card-photo-label",
          })}
        </div>
        <div class="flex items-start gap-sm bg-surface-container-high p-sm rounded-lg border border-outline-variant">
          <span class="material-symbols-outlined text-secondary-container mt-1">info</span>
          <p class="font-caption text-caption text-text-muted">Votre demande sera validée après vérification des documents.</p>
        </div>
        <button type="submit" class="w-full h-button-height bg-primary-container text-white font-label-bold text-label-bold rounded-xl flex items-center justify-center gap-sm active:scale-95 transition-all shadow-[0_4px_12px_rgba(108,43,217,0.3)] hover:opacity-90">
          Envoyer inscription
          <span class="material-symbols-outlined">send</span>
        </button>
        <button type="button" onclick="VoyajiiRouter.navigate('login',{role:'driver'})" class="w-full h-button-height bg-transparent border border-border-subtle text-white font-label-bold text-label-bold rounded-xl flex items-center justify-center gap-sm active:scale-95 transition-all hover:bg-bg-card">
          Retour connexion chauffeur
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
      </form>
    </div>
  </main>
</div>`;
}

window.doStudentLogin = async function () {
  const id = document.getElementById('stu-login-id')?.value?.trim();
  const pw = document.getElementById('stu-login-pw')?.value;
  const err = document.getElementById('stu-login-err');
  if (err) {
    err.textContent = '';
    err.classList.add('hidden');
  }
  if (!id || !pw) {
    if (err) {
      err.textContent = 'Renseignez identifiant et mot de passe.';
      err.classList.remove('hidden');
    }
    return;
  }
  try {
    const { user, token } = await VoyajiiAPI.login(id, pw, null);
    const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || id;
    VoyajiiState.set({ user: { ...user, name: displayName }, role: 'student', token });
    VoyajiiState.saveSession();
    VoyajiiRouter.navigate('student-home');
  } catch (e) {
    if (err) {
      err.textContent = e.message || 'Connexion impossible.';
      err.classList.remove('hidden');
    }
  }
};

window.updateUploadFileLabel = function (inputId, labelId, fallbackText) {
  const input = document.getElementById(inputId);
  const label = document.getElementById(labelId);
  if (!input || !label) return;
  const file = input.files?.[0];
  label.textContent = file ? `Fichier sélectionné : ${file.name}` : fallbackText;
};

window.doStudentRegister = async function () {
  const err = document.getElementById('reg-err');
  if (err) {
    err.textContent = '';
    err.classList.add('hidden');
  }
  const fullName = document.getElementById('reg-fullName')?.value?.trim();
  const email = document.getElementById('reg-email')?.value?.trim();
  const phone = document.getElementById('reg-phone')?.value?.trim();
  const password = document.getElementById('reg-password')?.value;
  const university = document.getElementById('reg-university')?.value?.trim();
  const wilaya = document.getElementById('reg-wilaya')?.value;
  const studentPhoto = document.getElementById('reg-student-photo')?.files?.[0];
  if (!fullName || !email || !phone || !password || !university || !wilaya || !studentPhoto) {
    if (err) {
      err.textContent = 'Complétez tous les champs, y compris la photo étudiant.';
      err.classList.remove('hidden');
    }
    return;
  }
  try {
    const { user, token } = await VoyajiiAPI.register({
      fullName,
      email,
      phone,
      password,
      university,
      wilaya,
      studentPhotoName: studentPhoto.name,
    });
    const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || fullName;
    VoyajiiState.set({ user: { ...user, name: displayName }, role: 'student', token });
    VoyajiiState.saveSession();
    showToast('Vérifiez vos SMS / email pour activer le compte (démo).', 'success');
    VoyajiiRouter.navigate('student-home');
  } catch (e) {
    if (err) {
      err.textContent = e.message || 'Inscription échouée.';
      err.classList.remove('hidden');
    }
  }
};

window.doDriverRegister = async function () {
  const err = document.getElementById('drv-reg-err');
  if (err) {
    err.textContent = '';
    err.classList.add('hidden');
  }
  const nom = document.getElementById('drv-reg-nom')?.value?.trim();
  const prenom = document.getElementById('drv-reg-prenom')?.value?.trim();
  const phone = document.getElementById('drv-reg-phone')?.value?.trim();
  const email = document.getElementById('drv-reg-email')?.value?.trim();
  const matricule = document.getElementById('drv-reg-matricule')?.value?.trim();
  const vehicleType = document.getElementById('drv-reg-vehicle-type')?.value;
  const vehiclePhoto = document.getElementById('drv-reg-vehicle-photo')?.files?.[0];
  const licensePhoto = document.getElementById('drv-reg-license-photo')?.files?.[0];
  const cardPhoto = document.getElementById('drv-reg-card-photo')?.files?.[0];

  if (!nom || !prenom || !phone || !email || !matricule || !vehicleType || !vehiclePhoto || !licensePhoto || !cardPhoto) {
    if (err) {
      err.textContent = 'Tous les champs et photos sont obligatoires.';
      err.classList.remove('hidden');
    }
    return;
  }

  const vehicleTypeLabel = vehicleType === 'taxi7' ? 'Taxi 7 places' : 'Bus';
  showToast(`Inscription ${vehicleTypeLabel} envoyée. Validation en attente.`, 'success');
  VoyajiiRouter.navigate('login', { role: 'driver', tab: 'login' });
};

window.doDriverLogin = async function () {
  const id = document.getElementById('drv-id')?.value?.trim();
  const pw = document.getElementById('drv-password')?.value;
  const err = document.getElementById('drv-login-err');
  if (err) {
    err.textContent = '';
    err.classList.add('hidden');
  }
  if (!id || !pw) {
    if (err) {
      err.textContent = 'Identifiants requis.';
      err.classList.remove('hidden');
    }
    return;
  }
  try {
    const { user, token } = await VoyajiiAPI.login(id, pw, 'driver');
    const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || id;
    VoyajiiState.set({ user: { ...user, name: displayName }, role: 'driver', token });
    VoyajiiState.saveSession();
    VoyajiiRouter.navigate('driver-home');
  } catch (e) {
    if (err) {
      err.textContent = e.message || 'Connexion impossible.';
      err.classList.remove('hidden');
    }
  }
};

window['onScreen_login'] = async function (params) {
  const role = params && params.role;
  const tab = params && params.tab;
  if (tab !== 'register' || role !== 'student') return;
  const wil = document.getElementById('reg-wilaya');
  if (!wil) return;
  try {
    const list = await VoyajiiAPI.getWilayas();
    wil.innerHTML =
      '<option class="bg-bg-card" disabled selected value="">Sélectionnez votre wilaya</option>' +
      list.map((w) => `<option class="bg-bg-card" value="${String(w).replace(/"/g, '&quot;')}">${w}</option>`).join('');
  } catch {
    wil.innerHTML = '<option class="bg-bg-card" disabled value="">Wilayas indisponibles</option>';
  }
};
