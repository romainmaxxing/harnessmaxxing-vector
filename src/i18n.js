// Texts: English by default, French when the app is in French. tr('text {0}', x) fills the {n} slots.
let LANG = 'en';
export function setLang(l) { LANG = String(l || 'en').slice(0, 2); }
export const locale = () => (LANG === 'en' ? 'en-US' : LANG);

const FR = {
  // panels and toolbar
  'Search…   /': 'Chercher…   /',
  'Close the panel  [': 'Fermer le panneau  [',
  'Close the panel  ]': 'Fermer le panneau  ]',
  'View': 'Vue', 'Map': 'Carte', 'Around': 'Autour de', 'Health': 'Santé',
  'Distance:': 'Distance :', 'hop(s)': 'saut(s)',
  'Projects': 'Projets', 'all': 'tous', 'Items': 'Éléments', 'Links': 'Liens', 'Options': 'Options',
  'Sessions of agents and scheduled jobs': 'Sessions des agents et crons',
  'Left panel  [': 'Panneau de gauche  [', 'Right panel  ]': 'Panneau de droite  ]',
  'Colour of the items': 'Couleur des éléments', 'By type': 'Par type', 'By project': 'Par projet',
  'Project zones': 'Zones des projets', 'Zones': 'Zones',
  'Flow on the hovered links': 'Flux sur les liens survolés', 'Flow': 'Flux',
  'Zoom out': 'Dézoomer', 'Zoom in': 'Zoomer', 'Show everything': 'Tout voir',
  'Recompute the map': 'Recalculer la carte', 'Recompute the map (data from {0})': 'Recalculer la carte (données de {0})',
  'Replay the activity': "Rejouer l'activité", 'New sessions': 'Nouvelles sessions',
  'click: up to that day · double-click: all': "clic : jusqu'à ce jour · double-clic : tout",
  '21 d': '21 j', '2 months': '2 mois', 'All': 'Tout',
  // types
  'Project': 'Projet', 'a working folder': 'un dossier de travail',
  'Topic': 'Topic', 'a subject, where sessions live': 'un sujet, où vivent les sessions',
  'Instructions': 'Instructions', 'CLAUDE.md: what Claude must know': 'CLAUDE.md : ce que Claude doit savoir',
  'Memory': 'Mémoire', 'memory.md: what was learned': 'memory.md : ce qui a été appris',
  'Plan': 'Plan', 'a project in progress, a roadmap': 'un chantier, une feuille de route',
  'Skill': 'Skill', 'a reusable recipe': 'une recette réutilisable',
  'Doc': 'Doc', 'README, notes, guides': 'README, notes, guides',
  'Session': 'Session', 'a conversation with Claude': 'une conversation avec Claude',
  'Document': 'Document',
  'Contains': 'Contient', 'File → file': 'Fichier → fichier', 'Mentions a topic': 'Cite un topic',
  'Session of the topic': 'Session du topic', 'Session wrote': 'Session a écrit', 'Session read': 'Session a lu',
  // health
  'Forgotten side memories': 'Mémoires annexes oubliées', 'Side memory never mentioned nor opened': 'Mémoire annexe jamais citée ni ouverte',
  'Memories to compact': 'Mémoires à compacter', 'Heavy memory ({0} KB): compact it': 'Mémoire lourde ({0} ko) : à compacter',
  'Dormant topics': 'Topics endormis', 'No session for 21 days': 'Aucune session depuis 21 jours',
  'Plans to close or archive': 'Plans à clore ou archiver', 'Plan untouched for {0} days': 'Plan pas touché depuis {0} jours',
  // time
  'last 21 days': '21 derniers jours', 'last 2 months': '2 derniers mois', 'since {0}': 'depuis le {0}',
  'week of ': 'semaine du ', '{0}: {1} new session(s)': '{0} : {1} session(s) nouvelle(s)', 'up to {0}': "jusqu'au {0}",
  'just now': "à l'instant", '{0} h ago': 'il y a {0} h', '{0} d ago': 'il y a {0} j',
  // modes
  'The whole map: each zone is a project. Hover to see the links, click for the details.': 'Toute la carte : chaque zone est un projet. Survole pour voir les liens, clique pour les détails.',
  'Only what touches the chosen item. Double-click another one to move.': "Seulement ce qui touche l'élément choisi. Double-clic sur un autre pour te déplacer.",
  'In red: what needs a clean-up (heavy or forgotten memories, topics without activity, old plans).': 'En rouge : ce qui mérite du ménage (mémoires lourdes ou oubliées, topics sans activité, vieux plans).',
  '<b>{0}</b> items · <b>{1}</b> links': '<b>{0}</b> éléments · <b>{1}</b> liens',
  '<b>{0}</b> to review': '<b>{0}</b> à revoir', 'around <b>{0}</b>': 'autour de <b>{0}</b>',
  'Nothing found': 'Rien trouvé',
  // side panel
  'Workspace health': 'Santé du workspace', 'To review: {0}': 'À revoir : {0}',
  'Your workspace as a map': 'Ton workspace en carte', 'What Claude knows, where, and who touched it': "Ce que Claude sait, où, et qui l'a touché",
  'projects': 'projets', 'topics': 'topics', 'memories and instructions': 'mémoires et instructions', 'sessions ({0})': 'sessions ({0})',
  'How to read the map': 'Comment lire la carte', 'Most linked': 'Les plus reliés', '{0} links': '{0} liens',
  'Shortcuts': 'Raccourcis',
  'Hover: highlighted links · click: details · double-click: “Around” view · <code>/</code>: search · <code>Esc</code>: back · Ctrl+click on a project: add another one':
    'Survol : liens en surbrillance · clic : détails · double-clic : vue « Autour de » · <code>/</code> : chercher · <code>Échap</code> : revenir · Ctrl+clic sur un projet : en ajouter un autre',
  'Last answer: ': 'Dernière réponse : ', 'KB': 'ko', 'modified {0}': 'modifié {0}', '<b>{0}</b> turns': '<b>{0}</b> tours',
  'agent / job': 'agent / cron', '<b>{0}</b> outgoing': '<b>{0}</b> sortants', '<b>{0}</b> incoming': '<b>{0}</b> entrants',
  'Files touched': 'Fichiers touchés', 'wrote': 'écrit', 'read': 'lu', 'Points to': 'Pointe vers', 'mentions': 'cite', 'link': 'lien',
  'Backlinks': 'Rétroliens', '{0} files': '{0} fichiers', 'Sessions': 'Sessions',
  'Open the file': 'Ouvrir le fichier', 'Open the session': 'Ouvrir la session', 'New session here': 'Nouvelle session ici',
  'Folder': 'Dossier', 'Look around': 'Voir autour',
  // loading
  'Reading the projects and topics…': 'Je lis les projets et les topics…', 'Linking memories, plans and skills…': 'Je relie les mémoires, plans et skills…',
  'Placing the recent sessions…': 'Je place les sessions récentes…', 'Drawing the map…': 'Je dessine la carte…',
  'Map of the workspace': 'Carte du workspace', 'Changing the period…': 'Je change de période…', 'Recomputing the map…': 'Je recalcule la carte…',
  'Could not read the workspace: ': 'Impossible de lire le workspace : ', 'Try again': 'Réessayer',
};

export function tr(s, ...v) {
  let o = LANG === 'fr' ? FR[s] ?? s : s;
  v.forEach((x, i) => { o = o.split('{' + i + '}').join(String(x)); });
  return o;
}
