// Local examples only. Project text goes to the clipboard only after an explicit click.
function setupChatGuide({ comic, context }) {
  const trigger = document.getElementById('chatHelp');
  const modal = document.createElement('dialog');
  modal.className = 'chat-guide';
  modal.id = 'chatGuide';
  modal.setAttribute('aria-labelledby', 'guideHeading');
  modal.innerHTML = `
 <div class="guide-head">
   <div><span class="guide-mode"></span><h2 id="guideHeading">Demander à ChatGPT</h2></div>
   <button class="square guide-close" aria-label="Fermer l’aide">×</button>
 </div>
 <div class="guide-choices" role="group" aria-label="Que veux-tu faire ?">
   <button data-action="edit" aria-pressed="true">Modifier ce film</button>
   <button data-action="new" aria-pressed="false">Créer un film</button>
 </div>
 <p class="guide-intro"></p>
 <label for="guidePrompt">1. Adapte cette demande</label>
 <textarea id="guidePrompt" rows="6" spellcheck="true"></textarea>
 <div class="guide-actions">
   <button class="primary guide-copy">Copier la demande</button>
 </div>
 <p class="guide-feedback" role="status"></p>
 <h3>2. Dans ChatGPT</h3><p class="guide-chat"></p>
 <h3>3. De retour dans Studio</h3><p class="guide-back"></p>`;
  document.body.append(modal);
  if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
    const note = document.createElement('p');
    note.textContent =
      'Aperçu local. Les commandes envoyées dans ChatGPT ciblent encore le Studio en ligne.';
    modal.querySelector('.guide-head').after(note);
  }
  const find = (selector) => modal.querySelector(selector);
  const prompt = find('textarea'),
    feedback = find('.guide-feedback');
  const buttons = [...modal.querySelectorAll('[data-action]')];
  let action,
    examples,
    drafts = {};
  find('.guide-mode').textContent = comic ? 'BD animée' : 'Montage classique';
  const seconds = (n) => n.toLocaleString('fr-FR') + ' s';
  const quote = (value) => '« ' + value + ' »';
  function comicEdit({ name, scene, index, selected, filmId }) {
    const b = selected || scene.bubbles[0];
    const change = b
      ? 'Raccourcis le texte ' +
        (scene.bubbles.indexOf(b) + 1) +
        ' ' +
        quote(b.text) +
        ' sans en changer le sens.'
      : 'Ajoute une bulle de dialogue courte et cohérente avec la scène.';
    return (
      'Avec TATWIN Studio, ouvre uniquement ma BD ' +
      quote(name) +
      ' (identifiant ' +
      filmId +
      '). Lis sa version à jour. Cible l’illustration ' +
      (index + 1) +
      ' (' +
      seconds(scene.duration) +
      '). ' +
      change +
      ' Conserve les autres textes, les images et les réglages. Si la scène a changé, demande-moi confirmation. Enregistre la modification et donne-moi le lien du film.'
    );
  }
  function classicEdit({ name, index, scene }) {
    const edit = scene.text
      ? 'Raccourcis le texte ' +
        quote(scene.text) +
        ' à dix mots maximum en gardant son sens.'
      : 'Ajoute deux secondes à sa durée actuelle de ' +
        seconds(scene.duration) +
        '.';
    return (
      'Avec le connecteur TATWIN Studio, lis le montage classique (project_id ' +
      projectId +
      '). Vérifie que le film est ' +
      quote(name) +
      ' et que la scène ' +
      (index + 1) +
      ' est ' +
      quote(scene.name) +
      '. Si un élément diffère, arrête-toi et préviens-moi. ' +
      edit +
      ' Applique uniquement ce changement à cette scène et résume le résultat.'
    );
  }
  const newComic =
    'Avec TATWIN Studio, prépare une nouvelle BD animée de 60 secondes en 12 illustrations pour des élus du CSE. Dans un entrepôt, une palette masque un piéton à la conductrice d’un chariot. Propose le scénario puis attends ma validation. Crée ensuite un film BD séparé. Utilise les images adaptées de la bibliothèque et génère les illustrations manquantes en 16:9 sans texte. Transfère-les si elles sont disponibles comme fichiers. Ajoute les bulles, les zooms et les transitions. Termine par une question aux élus. Donne-moi le lien du montage et signale toute illustration manquante.';
  const newClassic =
    'Avec le connecteur TATWIN Studio, consulte les ressources du montage classique. Propose un film de 60 secondes sur un presque-accident entre un piéton et un chariot. Précise les scènes, leur durée et les dialogues. Termine par une question aux élus du CSE. Attends ma confirmation avant de remplacer le projet classique actuel.';
  function show(key) {
    if (action) drafts[action] = prompt.value;
    action = key;
    const create = key === 'new';
    for (const btn of buttons)
      btn.setAttribute('aria-pressed', String(btn.dataset.action === key));
    prompt.value = drafts[key] ?? examples[key];
    prompt.scrollTop = 0;
    feedback.textContent = '';
    find('.guide-intro').textContent = comic
      ? create
        ? 'ChatGPT peut créer un film BD séparé. Adapte le sujet, la durée et le nombre d’illustrations avant de copier la demande.'
        : 'La demande vise la BD synchronisée et l’illustration sélectionnée. Si tu veux conserver l’original, clique d’abord sur « Créer une copie ».'
      : create
        ? 'Le montage classique utilise un seul projet synchronisé. Sauvegarde le film actuel avec « Projet JSON » avant de le remplacer.'
        : 'Le connecteur peut modifier le projet classique synchronisé. Vérifie le titre et la scène dans la demande avant de l’envoyer.';
    find('.guide-chat').textContent = comic
      ? 'Sélectionne TATWIN Studio dans les applications de ChatGPT. Colle la demande et envoie-la. Vérifie les actions proposées. Si une image générée ne passe pas, joins son fichier dans le chat et précise le numéro de l’illustration à remplacer.'
      : create
        ? 'Sélectionne TATWIN Studio dans les applications de ChatGPT, puis colle et envoie la demande. Si le scénario te convient, écris « Je valide. Remplace le montage classique par ce film. »'
        : 'Attends la mention « Enregistré » dans Studio. Sélectionne TATWIN Studio dans les applications de ChatGPT, puis colle et envoie la demande. Vérifie les changements proposés avant de les autoriser.';
    find('.guide-back').textContent = comic
      ? 'Ouvre le lien du film ou choisis-le dans « Mes films ». Ferme cette aide pour voir les changements. Vérifie le résultat en lecture, puis clique sur « Exporter en MP4 ».'
      : 'Laisse la synchronisation se terminer et lance la lecture. Si le connecteur est indisponible, demande le détail des réglages dans le chat et applique-les dans « Propriétés ».';
  }
  trigger.onclick = () => {
    const state = context();
    const edit = buttons[0];
    edit.disabled = !state.scene || (comic && !state.filmId);
    edit.title = edit.disabled
      ? 'Ajoute une illustration ou modifie le titre et attends la synchronisation.'
      : '';
    examples = {
      new: comic ? newComic : newClassic,
      edit: !edit.disabled
        ? comic
          ? comicEdit(state)
          : classicEdit(state)
        : '',
    };
    drafts = {};
    action = null;
    show(edit.disabled ? 'new' : 'edit');
    if (edit.disabled)
      feedback.textContent =
        'Pour modifier cette BD, ajoute une illustration, donne un titre au film et attends la mention « Enregistré ».';
    modal.showModal();
    modal.scrollTop = 0;
  };
  buttons.forEach((btn) => (btn.onclick = () => show(btn.dataset.action)));
  find('.guide-close').onclick = () => modal.close();
  prompt.oninput = () => (feedback.textContent = '');
  find('.guide-copy').onclick = async () => {
    if (!prompt.value.trim()) {
      feedback.textContent = 'Saisis ta demande avant de la copier.';
      prompt.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(prompt.value);
      feedback.textContent = 'Demande copiée. Colle-la dans ChatGPT.';
    } catch {
      prompt.focus();
      prompt.select();
      feedback.textContent =
        'Texte sélectionné. Copie-le avec ⌘ C sur Mac ou Ctrl C sur PC.';
    }
  };
}
window.setupChatGuide = setupChatGuide;
