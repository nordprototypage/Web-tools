// Export PDF commun aux outils : ajoute un bouton sous les résultats, puis passe par
// l'impression du navigateur (« Enregistrer au format PDF »). Mise en page : style-outils.css, @media print.
(function () {
  const results = document.querySelector('.results'), app = document.querySelector('.app');
  if (!results || !app) return;
  const titre = (document.querySelector('header h1') || document).textContent.trim();

  const meta = document.createElement('div');
  meta.className = 'pdf-seul';
  document.querySelector('header').after(meta);
  const recap = document.createElement('div');
  recap.className = 'card pdf-seul';
  (document.querySelector('.colonnes') || results).before(recap);
  const zone = document.createElement('div');
  zone.className = 'zone-pdf';
  zone.innerHTML = '<button type="button" class="btn-export">Exporter en PDF</button>';
  results.append(zone);

  const texte = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const visible = e => e.getClientRects().length > 0;

  // Relit les champs visibles pour que le PDF rappelle les hypothèses du calcul
  function saisies() {
    const lignes = [];
    document.querySelectorAll('.app .choice-group').forEach(g => {
      const b = g.querySelector('.choice-btn.active');
      if (b && visible(b)) lignes.push([texte(g.closest('.card').querySelector('.card-title')), [...b.childNodes].map(texte).filter(Boolean).join(' · ')]);
    });
    document.querySelectorAll('.app input[type=number], .app select, .app input[type=checkbox]').forEach(i => {
      if (results.contains(i) || i.closest('.manual-row, #mapping-card')) return;
      const bloc = i.closest('label') || i.closest('.field') || i.parentElement;
      if (!visible(bloc)) return;
      const lab = i.closest('label') || bloc.querySelector('label');
      if (i.type === 'checkbox') { if (i.checked) lignes.push([texte(lab) || texte(i.closest('.card').querySelector('.toggle-label')), 'Oui']); return; }
      if (i.tagName === 'SELECT') { if (i.value !== '') lignes.push([texte(lab), texte(i.selectedOptions[0])]); return; }
      if (i.value === '') return;
      const u = lab && lab.querySelector('.label-unit, .lu'), suffixe = texte(u) || texte(bloc.querySelector('.suffix-label'));
      const nom = u ? texte(lab).slice(0, -texte(u).length).trim() : texte(lab);
      lignes.push([nom, i.value.replace('.', ',') + (suffixe ? ' ' + suffixe : '')]);
    });
    return lignes;
  }

  zone.firstChild.addEventListener('click', () => {
    // Recalcule d'abord : le PDF ne doit jamais associer d'anciens résultats à de nouvelles saisies
    const calc = document.querySelector('.btn-calc');
    if (calc) calc.click();
    const stats = document.getElementById('stats-grid');
    if (!results.classList.contains('visible') || (stats && !stats.children.length) || results.querySelector('.alert.ae')) return; // saisie invalide : l'erreur est déjà affichée

    const d = new Date();
    meta.textContent = 'Document indicatif édité le ' + d.toLocaleDateString('fr-FR') + ' à ' +
      d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' · Nord Prototypage · nord-prototypage.fr';
    recap.innerHTML = '<div class="card-title">Données saisies</div><dl></dl>';
    saisies().forEach(([nom, val]) => {
      const l = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = nom; dd.textContent = val; l.append(dt, dd); recap.lastChild.append(l);
    });
    const t = document.title;
    document.title = titre + ' ' + d.toLocaleDateString('sv'); // nom de fichier proposé
    window.addEventListener('afterprint', () => { document.title = t; }, { once: true });
    window.print();
  });
})();
