// Démonstration interactive de Sentinelle (étude de concept).
// Tout est simulé dans la page : aucune donnée réelle, aucun appel réseau.
// Les textes saisis par le visiteur sont toujours insérés en texte brut (textContent).
(() => {
  const racine = document.querySelector('[data-demo]');
  if (!racine) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Gabarit statique → élément (jamais de donnée saisie par le visiteur dans ces gabarits)
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const icone = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const heure = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ');
  const surVisibilite = (el, entre, sort) => new IntersectionObserver(([e]) => (e.isIntersecting ? entre() : sort()), { threshold: 0.2 }).observe(el);

  if (racine.dataset.demo === 'sentinelle') sentinelle(racine);

  // ================================================================== SENTINELLE
  function sentinelle(box) {
    const ICONES = {
      pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
      imprimante: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
      tel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
      wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><path d="M12 19.5h.01"/>',
      camera: '<rect x="2" y="7" width="14" height="10" rx="2"/><path d="m16 11 6-3v8l-6-3"/>',
      portable: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
      mini: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
      prise: '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M9 9v3M15 9v3M10 16h4"/>',
      console: '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4M16 11h.01M18 13h.01"/>',
    };
    const CONNUS = [['pc', "PC de l'accueil"], ['imprimante', 'Imprimante'], ['pc', 'PC de Julie'], ['tel', 'Téléphone de Marc'], ['wifi', 'Borne Wi-Fi'], ['camera', 'Caméra du hall'], ['portable', 'Portable de Sarah']];
    const INCONNUS = [['mini', 'Un mini-ordinateur', 'Mini-ordinateur', 'Raspberry Pi'], ['tel', 'Un téléphone', 'Téléphone', 'Samsung'], ['prise', 'Une prise connectée', 'Prise connectée', 'TP-Link'], ['portable', 'Un ordinateur portable', 'Portable', 'Lenovo'], ['console', 'Une console de jeu', 'Console', 'Nintendo']];
    const CX = 380, CY = 205, RX = 300, RY = 152;
    const ORDRE = [0, 2, 4, 6, 8, 10, 3, 1, 5, 7, 9, 11];
    const position = (slot) => { const a = -Math.PI / 2 + (slot * Math.PI) / 6; return [CX + RX * Math.cos(a), CY + RY * Math.sin(a)]; };

    box.append(h(`<div class="ds">
      <div class="ds-plan">
        <svg viewBox="0 0 760 410" role="img" aria-label="Plan du réseau du bureau : la box au centre, reliée à chaque appareil">
          <g class="ds-liens"></g>
          <g class="ds-centre" transform="translate(${CX} ${CY})"><rect x="-70" y="-30" width="140" height="60" rx="14"/><text y="-2" text-anchor="middle">Box internet</text><text class="ds-sous" y="16" text-anchor="middle">+ Sentinelle</text></g>
          <g class="ds-noeuds"></g>
        </svg>
      </div>
      <div class="ds-panneau">
        <div class="ds-etat"><b class="ds-compte">7</b><span>appareils connus</span><em class="ds-statut">Tout va bien</em></div>
        <button class="demo-btn demo-btn--plein" type="button" data-brancher>${icone('<path d="M12 5v14M5 12h14"/>')}Brancher un appareil inconnu</button>
        <div class="ds-alertes" aria-live="assertive"></div>
        <p class="ds-ecoute">${icone('<path d="M3 12h3l3-7 4 14 3-7h5"/>')}Sentinelle écoute le réseau sans rien y envoyer.</p>
        <ol class="ds-journal" aria-label="Journal"></ol>
      </div>
    </div>`));

    const svgNS = 'http://www.w3.org/2000/svg';
    const liens = box.querySelector('.ds-liens');
    const noeuds = box.querySelector('.ds-noeuds');
    const compte = box.querySelector('.ds-compte');
    const statut = box.querySelector('.ds-statut');
    const alertes = box.querySelector('.ds-alertes');
    const journal = box.querySelector('.ds-journal');
    const brancher = box.querySelector('[data-brancher]');
    let occupes = 0, connus = 0, suivant = 0;

    function ajouter(type, nom, classe) {
      const [x, y] = position(ORDRE[occupes++]);
      const lien = document.createElementNS(svgNS, 'line');
      Object.entries({ x1: CX, y1: CY, x2: x, y2: y }).forEach(([k, v]) => lien.setAttribute(k, v));
      lien.setAttribute('class', `ds-lien ${classe}`);
      liens.append(lien);
      const g = document.createElementNS(svgNS, 'g');
      g.setAttribute('class', `ds-noeud ${classe}`);
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = `<circle class="ds-onde" r="25"/><circle r="25"/><g transform="translate(-11 -11) scale(.92)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[type]}</g><text y="44" text-anchor="middle"></text>`;
      g.querySelector('text').textContent = nom;
      noeuds.append(g);
      return { lien, g };
    }
    function noter(texte) {
      const li = document.createElement('li');
      li.textContent = `${heure()} · ${texte}`;
      journal.prepend(li);
      while (journal.children.length > 4) journal.lastElementChild.remove();
    }
    function majCompte() {
      compte.textContent = connus;
      const enAttente = alertes.children.length > 0;
      statut.textContent = enAttente ? '1 appareil inconnu' : 'Tout va bien';
      statut.classList.toggle('alerte', enAttente);
      brancher.disabled = enAttente || occupes >= 12;
      if (occupes >= 12) brancher.lastChild.textContent = 'Réseau complet pour la démo';
    }

    CONNUS.forEach(([type, nom]) => { ajouter(type, nom, ''); connus++; });

    brancher.addEventListener('click', () => {
      const [type, phrase, court, fabricant] = INCONNUS[suivant++ % INCONNUS.length];
      const { lien, g } = ajouter(type, court, 'inconnu');
      const quand = heure();
      const carte = h(`<div class="ds-alerte">
        <strong>${icone('<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>')}Appareil inconnu</strong>
        <p></p>
        <small></small>
        <div><button class="demo-btn" type="button" data-ok>C'est à nous</button><button class="demo-btn demo-btn--danger" type="button" data-isoler>Isoler</button></div>
      </div>`);
      carte.querySelector('p').textContent = `${phrase} vient de se connecter à ${quand}.`;
      carte.querySelector('small').textContent = `Fabricant deviné grâce à son identifiant matériel : ${fabricant}.`;
      alertes.replaceChildren(carte);
      noter(`${court} détecté`);
      majCompte();
      carte.querySelector('[data-ok]').addEventListener('click', () => {
        g.setAttribute('class', 'ds-noeud accepte');
        lien.setAttribute('class', 'ds-lien accepte');
        connus++;
        noter(`${court} ajouté aux appareils connus`);
        alertes.replaceChildren();
        majCompte();
      });
      carte.querySelector('[data-isoler]').addEventListener('click', () => {
        g.setAttribute('class', 'ds-noeud isole');
        lien.setAttribute('class', 'ds-lien coupe');
        noter(`${court} isolé : il ne parle plus aux autres machines`);
        alertes.replaceChildren();
        majCompte();
      });
    });
    majCompte();
  }

})();
