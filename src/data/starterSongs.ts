import type { AppSettings, LiveSetlist, Song } from '../types';

export const DEFAULT_LITURGICAL_SEASONS = [
  'Tutti i tempi',
  'Avvento',
  'Natale',
  'Quaresima',
  'Pasqua',
  'Pentecoste',
  'Tempo Ordinario',
  'Tempo Mariano',
];

export const DEFAULT_CELEBRATION_MOMENTS = [
  'Ingresso',
  'Atto penitenziale',
  'Gloria',
  'Salmo responsoriale',
  'Alleluia',
  'Offertorio',
  'Santo',
  'Pace',
  'Agnello di Dio',
  'Comunione',
  'Congedo',
  'Adorazione',
];

export const DEFAULT_SETTINGS: AppSettings = {
  appTitle: 'Ti lodo!',
  appSubtitle: 'Libretto dei canti',
  parishName: 'Parrocchia',
  welcomeMessage: 'Cerca un canto o segui in tempo reale quelli della celebrazione di oggi.',
  primaryColor: '#cf3c3c',
  splashEnabled: true,
  splashDurationMs: 1600,
  liturgicalSeasons: DEFAULT_LITURGICAL_SEASONS,
  celebrationMoments: DEFAULT_CELEBRATION_MOMENTS,
};

export const DEFAULT_LIVE_SETLIST: LiveSetlist = {
  celebrationTitle: 'Santa Messa',
  celebrationDate: 'Prossima celebrazione',
  isActive: true,
  items: [
    {
      id: 'live-sample-1',
      moment: 'Ingresso',
      title: 'Lodate Dio',
      songId: 'starter-lodate-dio',
      note: 'Strofe 1 e 2',
    },
    {
      id: 'live-sample-2',
      moment: 'Offertorio',
      title: 'Vieni, Santo Spirito',
      songId: 'starter-vieni-santo-spirito',
      note: '',
    },
    {
      id: 'live-sample-3',
      moment: 'Comunione',
      title: 'Tantum Ergo',
      songId: 'starter-tantum-ergo',
      note: '',
    },
    {
      id: 'live-sample-4',
      moment: 'Congedo',
      title: 'Salve Regina',
      songId: 'starter-salve-regina',
      note: '',
    },
  ],
  updatedByName: 'Redazione parrocchiale',
  updatedByUid: 'system',
};

export const STARTER_SONGS: Song[] = [
  {
    id: 'starter-tu-scendi-dalle-stelle',
    title: 'Tu scendi dalle stelle',
    firstLetter: 'T',
    textAuthor: "Sant'Alfonso Maria de' Liguori",
    musicAuthor: "Sant'Alfonso Maria de' Liguori",
    liturgicalSeason: 'Natale',
    celebrationMoment: 'Ingresso',
    audioUrl: 'https://www.youtube.com/results?search_query=Tu+scendi+dalle+stelle',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Tu scendi dalle stelle, o Re del cielo,
e vieni in una grotta al freddo e al gelo.
O Bambino mio divino, io ti vedo qui a tremar;
o Dio beato! Ah quanto ti costò l'avermi amato!

A te, che sei del mondo il Creatore,
mancano panni e fuoco, o mio Signore.
Caro eletto Pargoletto, quanto questa povertà
più mi innamora, giacché ti fece amor povero ancora!`,
  },
  {
    id: 'starter-astro-del-ciel',
    title: 'Astro del ciel',
    firstLetter: 'A',
    textAuthor: 'Joseph Mohr (trad. Angelo Meli)',
    musicAuthor: 'Franz Xaver Gruber',
    liturgicalSeason: 'Natale',
    celebrationMoment: 'Comunione',
    audioUrl: 'https://www.youtube.com/results?search_query=Astro+del+ciel',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Astro del ciel, pargol divin,
mite Agnello Redentor!
Tu che i vati da lungi sognar,
tu che angeliche voci annunziar,
luce dona alle menti, pace infondi nei cuor!

Astro del ciel, pargol divin,
mite Agnello Redentor!
Tu di stirpe regale decor,
tu virgineo mistico fior,
luce dona alle menti, pace infondi nei cuor!`,
  },
  {
    id: 'starter-venite-fedeli',
    title: 'Venite fedeli (Adeste fideles)',
    firstLetter: 'V',
    textAuthor: 'John Francis Wade (trad. it.)',
    musicAuthor: 'John Francis Wade',
    liturgicalSeason: 'Natale',
    celebrationMoment: 'Ingresso',
    audioUrl: 'https://www.youtube.com/results?search_query=Venite+fedeli+Adeste+fideles',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Venite, fedeli, l'angelo ci invita,
venite, venite a Betlemme.
Nasce per noi Cristo Salvatore.

Rit. Venite, adoriamo,
venite, adoriamo,
venite, adoriamo il Signore Gesù!

La luce del mondo brilla in una grotta:
la fede ci guida a Betlemme.
Nasce per noi Cristo Salvatore.

Rit. Venite, adoriamo...`,
  },
  {
    id: 'starter-lodate-dio',
    title: 'Lodate Dio',
    firstLetter: 'L',
    textAuthor: 'Tradizione liturgica',
    musicAuthor: 'Melodia tradizionale',
    liturgicalSeason: 'Tempo Ordinario',
    celebrationMoment: 'Ingresso',
    audioUrl: 'https://www.youtube.com/results?search_query=Lodate+Dio+canto+liturgico',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Lodate Dio, schiere beate del cielo,
lodate Dio, genti di tutta la terra.
Cantate a Lui che l'universo ha creato,
somma sapienza e splendore!

Lodate Dio, Padre che dona la vita,
lodate Dio, Figlio che salva il suo popolo,
lodate Dio, Spirito santo d'amore,
ora e per sempre nei secoli. Amen.`,
  },
  {
    id: 'starter-vieni-santo-spirito',
    title: 'Vieni, Santo Spirito',
    firstLetter: 'V',
    textAuthor: 'Sequenza di Pentecoste (trad. liturgica)',
    musicAuthor: 'Canto gregoriano / Tradizionale',
    liturgicalSeason: 'Pentecoste',
    celebrationMoment: 'Offertorio',
    audioUrl: 'https://www.youtube.com/results?search_query=Vieni+Santo+Spirito+canto',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Vieni, Santo Spirito,
manda a noi dal cielo
un raggio della tua luce.

Vieni, padre dei poveri,
vieni, datore dei doni,
vieni, luce dei cuori.

Consolatore perfetto,
ospite dolce dell'anima,
dolcissimo sollievo.

Nella fatica, riposo,
nella calura, riparo,
nel pianto, conforto.

O luce beatissima,
invadi nell'intimo
il cuore dei tuoi fedeli.`,
  },
  {
    id: 'starter-tantum-ergo',
    title: 'Tantum Ergo',
    firstLetter: 'T',
    textAuthor: "San Tommaso d'Aquino",
    musicAuthor: 'Canto gregoriano',
    liturgicalSeason: 'Tutti i tempi',
    celebrationMoment: 'Adorazione',
    audioUrl: 'https://www.youtube.com/results?search_query=Tantum+Ergo+gregoriano',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Tantum ergo Sacramentum
veneremur cernui:
et antiquum documentum
novo cedat ritui:
praestet fides supplementum
sensuum defectui.

Genitori, Genitoque
laus et iubilatio,
salus, honor, virtus quoque
sit et benedictio:
procedenti ab utroque
compar sit laudatio. Amen.`,
  },
  {
    id: 'starter-salve-regina',
    title: 'Salve Regina',
    firstLetter: 'S',
    textAuthor: 'Ermanno di Reichenau (trad. it.)',
    musicAuthor: 'Canto gregoriano',
    liturgicalSeason: 'Tempo Mariano',
    celebrationMoment: 'Congedo',
    audioUrl: 'https://www.youtube.com/results?search_query=Salve+Regina+gregoriano',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Salve, Regina, Madre di misericordia,
vita, dolcezza e speranza nostra, salve.
A te ricorriamo, noi esuli figli di Eva;
a te sospiriamo, gementi e piangenti
in questa valle di lacrime.

Orsù dunque, avvocata nostra,
rivolgi a noi gli occhi tuoi misericordiosi.
E mostraci, dopo questo esilio, Gesù,
il frutto benedetto del tuo seno.
O clemente, o pia, o dolce Vergine Maria!`,
  },
  {
    id: 'starter-ave-maria-lourdes',
    title: 'Ave Maria di Lourdes',
    firstLetter: 'A',
    textAuthor: 'Tradizione popolare',
    musicAuthor: 'Melodia tradizionale francese',
    liturgicalSeason: 'Tempo Mariano',
    celebrationMoment: 'Congedo',
    audioUrl: 'https://www.youtube.com/results?search_query=Ave+Maria+di+Lourdes+canto',
    createdBy: 'system',
    isStarter: true,
    lyrics: `È l'ora che pia la squilla fedel
le note ci invia dell'Ave del ciel.

Rit. Ave, ave, ave Maria!
Ave, ave, ave Maria!

A te noi veniamo, o Madre d'amor,
il canto innalziamo che sgorga dal cuor.

Rit. Ave, ave, ave Maria!
Ave, ave, ave Maria!`,
  },
  {
    id: 'starter-o-sanctissima',
    title: 'O Sanctissima',
    firstLetter: 'O',
    textAuthor: 'Inno mariano tradizionale',
    musicAuthor: 'Melodia siciliana XVIII sec.',
    liturgicalSeason: 'Tempo Mariano',
    celebrationMoment: 'Comunione',
    audioUrl: 'https://www.youtube.com/results?search_query=O+Sanctissima+canto+mariano',
    createdBy: 'system',
    isStarter: true,
    lyrics: `O sanctissima, o piissima,
dulcis Virgo Maria!
Mater amata, intemerata,
ora, ora pro nobis.

Tu solatium et refugium,
Virgo Mater Maria!
Quidquid optamus, per te speramus,
ora, ora pro nobis.`,
  },
  {
    id: 'starter-rorate-caeli',
    title: 'Rorate caeli (Stillate, o cieli)',
    firstLetter: 'R',
    textAuthor: 'Liturgia di Avvento (Is 45,8)',
    musicAuthor: 'Canto gregoriano',
    liturgicalSeason: 'Avvento',
    celebrationMoment: 'Ingresso',
    audioUrl: 'https://www.youtube.com/results?search_query=Rorate+caeli+desuper',
    createdBy: 'system',
    isStarter: true,
    lyrics: `Rit. Rorate caeli desuper,
et nubes pluant iustum.

Non adirarti, o Signore,
e non ricordare in eterno l'iniquità.
Ecco la città del Santo è deserta:
Sion è diventata un deserto.

Rit. Rorate caeli desuper...

Consolati, popolo mio,
viene presto la tua salvezza:
perché ti consumi nella tristezza?
Io ti salverò, non temere!

Rit. Rorate caeli desuper...`,
  },
];
