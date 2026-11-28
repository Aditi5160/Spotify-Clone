export const ARTISTS = [
  {
    id: 'pritam',
    name: 'Pritam',
    role: 'Artist',
    verified: true,
    monthlyListeners: '42,810,490',
    image: 'assets/artists/pritam.jpg',
    palette: ['#181c28', '#52658f'],
    bio: 'Chart-topping Bollywood composer behind iconic soundtracks blending acoustic soul with modern orchestration.'
  },
  {
    id: 'ar-rahman',
    name: 'A.R. Rahman',
    role: 'Artist',
    verified: true,
    monthlyListeners: '38,145,210',
    image: 'assets/artists/ar-rahman.jpg',
    palette: ['#0a2e4d', '#1c7ed6'],
    bio: 'Academy and Grammy Award-winning composer pioneering electronic, classical, and world fusion music.'
  },
  {
    id: 'arijit-singh',
    name: 'Arijit Singh',
    role: 'Artist',
    verified: true,
    monthlyListeners: '47,932,110',
    image: 'assets/artists/arijit-singh.jpg',
    palette: ['#1a1712', '#c88c46'],
    bio: 'One of India’s most streamed vocalists, celebrated for heartfelt ballads and soaring live performances.'
  },
  {
    id: 'sachin-jigar',
    name: 'Sachin-Jigar',
    role: 'Artist',
    verified: true,
    monthlyListeners: '29,405,800',
    image: 'assets/artists/sachin-jigar.jpg',
    palette: ['#2e2a2c', '#9d8ca1'],
    bio: 'Dynamic composing duo crafting vibrant dance anthems, indie grooves, and timeless melodies.'
  },
  {
    id: 'vishal-shekhar',
    name: 'Vishal-Shekhar',
    role: 'Artist',
    verified: true,
    monthlyListeners: '31,290,450',
    image: 'assets/artists/vishal-shekhar.jpg',
    palette: ['#1c1c1e', '#767680'],
    bio: 'Powerhouse duo behind high-energy pop hooks, stadium rock riffs, and soulful acoustic hits.'
  },
  {
    id: 'shreya-ghoshal',
    name: 'Shreya Ghoshal',
    role: 'Artist',
    verified: true,
    monthlyListeners: '34,620,900',
    image: 'assets/artists/shreya-ghoshal.jpg',
    palette: ['#4a0e16', '#c23b4d'],
    bio: 'Renowned playback singer with a crystalline vocal range spanning classical, pop, and contemporary tracks.'
  },
  {
    id: 'satinder-sartaaj',
    name: 'Satinder Sartaaj',
    role: 'Artist',
    verified: true,
    monthlyListeners: '14,880,120',
    image: 'assets/artists/satinder-sartaaj.jpg',
    palette: ['#3d230d', '#c9883b'],
    bio: 'Poet, Sufi vocalist, and composer blending classical Punjabi lyricism with serene acoustic arrangements.'
  },
  {
    id: 'atif-aslam',
    name: 'Atif Aslam',
    role: 'Artist',
    verified: true,
    monthlyListeners: '27,510,330',
    image: 'assets/artists/atif-aslam.jpg',
    palette: ['#14212b', '#416788'],
    bio: 'Iconic rock and romantic vocalist known for unmistakable vocal belting and timeless chartbusters.'
  }
];

export const ALBUMS = [
  {
    id: 'fa-fa-fa',
    type: 'Single',
    title: 'FA FA FA (From "O.M: Operation Mole")',
    coverTitle: 'FA FA FA',
    badgeText: 'Original Motion Picture Soundtrack',
    artists: ['Sai Abhyankkar', 'Thamizh Aadhavan'],
    artistIds: ['ar-rahman'],
    year: 2026,
    releaseDate: 'May 14, 2026',
    image: 'assets/covers/fa-fa-fa.jpg',
    accentColor: '#6d2318',
    palette: ['#1a1a5e', '#c93a2b', '#f59e0b'],
    motif: 'concert',
    category: 'Music',
    copyright: '© 2026 Think Music India, under exclusive license',
    tracks: [
      {
        id: 't-fa-fa-fa',
        title: 'FA FA FA (From "O.M: Operation Mole")',
        artists: 'Sai Abhyankkar, Thamizh Aadhavan',
        duration: 30,
        audioUrl: 'assets/audio/t-fa-fa-fa.m4a',
        plays: '18,492,310',
        synth: { bpm: 122, root: 52, scale: 'minor', style: 'electro', groove: 'pulse' },
        lyrics: [
          'Spotlights blazing across the midnight crowd',
          'Heartbeat racing as the bass drops loud',
          'Step in the rhythm, watch the sparks ignite',
          'FA FA FA — we own the city tonight',
          'Neon shadows dancing on the avenue',
          'Every frequency is pulling us through'
        ]
      }
    ]
  },
  {
    id: 'dilruba-dilnasheen',
    type: 'Single',
    title: 'Dilruba Dilnasheen',
    coverTitle: 'DILRUBA',
    badgeText: 'Retro Synth Pop',
    artists: ['Rito Riba', 'Siddhant Kaushal'],
    artistIds: ['pritam'],
    year: 2026,
    releaseDate: 'April 22, 2026',
    image: 'assets/covers/dilruba-dilnasheen.jpg',
    accentColor: '#7a194b',
    palette: ['#db2777', '#1a3c28', '#facc15'],
    motif: 'retro',
    category: 'Bollywood',
    copyright: '© 2026 Saregama India Ltd.',
    tracks: [
      {
        id: 't-dilruba',
        title: 'Dilruba Dilnasheen',
        artists: 'Rito Riba, Siddhant Kaushal',
        duration: 30,
        audioUrl: 'assets/audio/t-dilruba.m4a',
        plays: '12,730,840',
        synth: { bpm: 104, root: 55, scale: 'dorian', style: 'retro', groove: 'disco' },
        lyrics: [
          'Velvet evenings under vintage golden light',
          'Spinning vinyl records till the morning bright',
          'Dilruba, Dilnasheen — echoes in the rain',
          'Every whispered promise starts the song again'
        ]
      }
    ]
  },
  {
    id: 'ji-ji-re-ji',
    type: 'Single',
    title: 'Ji Ji Re Ji - From "Eetha"',
    coverTitle: 'JI JI RE JI',
    badgeText: 'Eetha Soundtrack',
    artists: ['Ajay-Atul', 'Ajay Gogavale', 'Shreya Ghoshal', 'Amitabh Bhattacharya'],
    artistIds: ['shreya-ghoshal'],
    year: 2026,
    releaseDate: 'June 3, 2026',
    image: 'assets/covers/ji-ji-re-ji.jpg',
    accentColor: '#5c4116',
    palette: ['#3d230a', '#9c7124', '#0f5132'],
    motif: 'royal',
    category: 'Bollywood',
    copyright: '© 2026 Zee Music Company',
    tracks: [
      {
        id: 't-jiji',
        title: 'Ji Ji Re Ji - From "Eetha"',
        artists: 'Ajay-Atul, Ajay Gogavale, Shreya Ghoshal, Amitabh Bhattacharya',
        duration: 30,
        audioUrl: 'assets/audio/t-jiji.m4a',
        plays: '24,109,520',
        synth: { bpm: 96, root: 50, scale: 'phrygian', style: 'orchestral', groove: 'folk' },
        lyrics: [
          'Golden lanterns swaying in the courtyard breeze',
          'Rhythmic anklets chiming to the melodies',
          'Ji Ji Re Ji — let the celebration rise',
          'Written in the shimmer of the twilight skies'
        ]
      }
    ]
  },
  {
    id: 'guzarish',
    type: 'Single',
    title: 'Guzarish',
    coverTitle: 'Guzarish',
    badgeText: 'Satinder Sartaaj',
    artists: ['Satinder Sartaaj'],
    artistIds: ['satinder-sartaaj'],
    year: 2026,
    releaseDate: 'March 19, 2026',
    image: 'assets/covers/guzarish.jpg',
    accentColor: '#6f4217',
    palette: ['#78350f', '#d97706', '#fef3c7'],
    motif: 'royal',
    category: 'Chill',
    copyright: '© 2026 Speed Records',
    tracks: [
      {
        id: 't-guzarish',
        title: 'Guzarish',
        artists: 'Satinder Sartaaj',
        duration: 30,
        audioUrl: 'assets/audio/t-guzarish.m4a',
        plays: '9,845,112',
        synth: { bpm: 84, root: 57, scale: 'major', style: 'acoustic', groove: 'chill' },
        lyrics: [
          'A quiet prayer carried on the morning air',
          'Soft strings humming softly without rush or care',
          'Guzarish — gentle words that linger in the mind',
          'Peace inside the moments that we leave behind'
        ]
      }
    ]
  },
  {
    id: 'kya-baat-hai',
    type: 'Single',
    title: 'Kya Baat Hai',
    coverTitle: 'KYA BAAT HAI',
    badgeText: 'Bintu Pabra',
    artists: ['Bintu Pabra', 'Manisha Sharma', 'Pranjal Dahiya'],
    artistIds: ['sachin-jigar'],
    year: 2026,
    releaseDate: 'February 28, 2026',
    image: 'assets/covers/kya-baat-hai.jpg',
    accentColor: '#243447',
    palette: ['#0f172a', '#334155', '#94a3b8'],
    motif: 'noir',
    category: 'Indie',
    copyright: '© 2026 Desi Beats Collective',
    tracks: [
      {
        id: 't-kya-baat',
        title: 'Kya Baat Hai',
        artists: 'Bintu Pabra, Manisha Sharma, Pranjal Dahiya',
        duration: 30,
        audioUrl: 'assets/audio/t-kya-baat.m4a',
        plays: '15,320,640',
        synth: { bpm: 114, root: 48, scale: 'minor', style: 'bass', groove: 'bounce' },
        lyrics: [
          'Cruising down the boulevard in midnight blue',
          'Heavy bassline rolling with the whole crew',
          'Kya Baat Hai — turn the stereo up high',
          'City lights reflecting underneath the sky'
        ]
      }
    ]
  },
  {
    id: 'kalyani-remix',
    type: 'Single',
    title: 'KALYANI (with Shreya Ghoshal) [Remix]',
    coverTitle: 'Kalyani',
    badgeText: 'with Shreya Ghoshal',
    artists: ['ARJN', 'KDS', 'FIFTY4', 'Shreya Ghoshal'],
    artistIds: ['shreya-ghoshal'],
    year: 2026,
    releaseDate: 'July 1, 2026',
    image: 'assets/covers/kalyani-remix.jpg',
    accentColor: '#5c1010',
    palette: ['#4a0808', '#8f2518', '#eab308'],
    motif: 'frame',
    category: 'Music',
    copyright: '© 2026 MVR, under exclusive license to Universal Music India\n℗ 2026 MVR, under exclusive license to Universal Music India',
    tracks: [
      {
        id: 't-kalyani-remix',
        title: 'KALYANI (with Shreya Ghoshal) - Remix',
        artists: 'ARJN, KDS, FIFTY4, Shreya Ghoshal',
        duration: 30,
        audioUrl: 'assets/audio/t-kalyani-remix.m4a',
        plays: '31,940,880',
        synth: { bpm: 118, root: 53, scale: 'harmonicMinor', style: 'pad', groove: 'pulse' },
        lyrics: [
          'Gilded frames and shadows in the amber glow',
          'Butterflies of gold where silent rivers flow',
          'Kalyani — melodies that shimmer in the night',
          'Every chord awakens in a crimson light',
          'Echoes of the remix floating through the hall',
          'Hold onto the feeling till the curtains fall'
        ]
      },
      {
        id: 't-kalyani-orig',
        title: 'KALYANI',
        artists: 'ARJN, KDS, FIFTY4, RONN',
        duration: 30,
        audioUrl: 'assets/audio/t-kalyani-orig.m4a',
        plays: '21,115,430',
        synth: { bpm: 98, root: 53, scale: 'minor', style: 'acoustic', groove: 'chill' },
        lyrics: [
          'Soft acoustic shimmer under velvet skies',
          'Quiet melodies before the tempo flies',
          'Kalyani — pure and timeless in the dark',
          'Every single note ignites a gentle spark'
        ]
      }
    ]
  },
  {
    id: 'midnight-raaga',
    type: 'Album',
    title: 'Midnight Raaga Sessions',
    coverTitle: 'MIDNIGHT RAAGA',
    badgeText: 'Curated Album',
    artists: ['A.R. Rahman', 'Arijit Singh'],
    artistIds: ['ar-rahman', 'arijit-singh'],
    year: 2026,
    releaseDate: 'January 18, 2026',
    image: 'assets/covers/midnight-raaga.jpg',
    accentColor: '#133a54',
    palette: ['#091e3a', '#2f80ed', '#56ccf2'],
    motif: 'waves',
    category: 'Chill',
    copyright: '© 2026 Resonance Audio Labs',
    tracks: [
      {
        id: 't-raaga-1',
        title: 'Mangal Rang (From "Ramayana")',
        artists: 'A.R. Rahman, Arijit Singh, Shreya Ghoshal',
        duration: 30,
        audioUrl: 'assets/audio/t-raaga-1.m4a',
        plays: '19,204,110',
        synth: { bpm: 88, root: 51, scale: 'dorian', style: 'pad', groove: 'chill' },
        lyrics: [
          'Golden notes echoing across the twilight hall',
          'Warm orchestration rising above it all'
        ]
      },
      {
        id: 't-raaga-2',
        title: 'Veezha Veera (From "OM Chapter 1")',
        artists: 'Sai Abhyankkar, Tippu, Arun Srinivasan',
        duration: 30,
        audioUrl: 'assets/audio/t-raaga-2.m4a',
        plays: '11,834,900',
        synth: { bpm: 94, root: 56, scale: 'major', style: 'electro', groove: 'disco' },
        lyrics: [
          'Thunderous rhythm breaking through the night',
          'Rising energy in the stadium light'
        ]
      },
      {
        id: 't-raaga-3',
        title: 'Hawayein',
        artists: 'Pritam, Arijit Singh',
        duration: 30,
        audioUrl: 'assets/audio/t-raaga-3.m4a',
        plays: '16,520,330',
        synth: { bpm: 108, root: 50, scale: 'phrygian', style: 'orchestral', groove: 'folk' },
        lyrics: [
          'Soft evening breeze carrying a familiar tune',
          'Heartfelt vocals under the silver moon'
        ]
      }
    ]
  },
  {
    id: 'indie-afterhours',
    type: 'Album',
    title: 'Afterhours Indie Mix',
    coverTitle: 'AFTERHOURS',
    badgeText: 'Indie & Lo-Fi',
    artists: ['Sachin-Jigar', 'Vishal-Shekhar'],
    artistIds: ['sachin-jigar', 'vishal-shekhar'],
    year: 2026,
    releaseDate: 'May 2, 2026',
    image: 'assets/covers/indie-afterhours.jpg',
    accentColor: '#254a3b',
    palette: ['#0f2e24', '#10b981', '#a7f3d0'],
    motif: 'waves',
    category: 'Indie',
    copyright: '© 2026 Emerald Indie Records',
    tracks: [
      {
        id: 't-indie-1',
        title: 'Apna Bana Le (From "Bhediya")',
        artists: 'Sachin-Jigar, Arijit Singh, Amitabh Bhattacharya',
        duration: 30,
        audioUrl: 'assets/audio/t-indie-1.m4a',
        plays: '8,412,900',
        synth: { bpm: 90, root: 55, scale: 'major', style: 'acoustic', groove: 'chill' },
        lyrics: [
          'Gentle guitar strums in the evening haze',
          'Acoustic warmth lingering through the days'
        ]
      },
      {
        id: 't-indie-2',
        title: 'Dil Diyan Gallan',
        artists: 'Vishal-Shekhar, Atif Aslam',
        duration: 30,
        audioUrl: 'assets/audio/t-indie-2.m4a',
        plays: '14,190,400',
        synth: { bpm: 116, root: 52, scale: 'minor', style: 'retro', groove: 'bounce' },
        lyrics: [
          'Timeless melody glowing soft and bright',
          'Soulful chorus carrying through the night'
        ]
      }
    ]
  }
];

export const PODCASTS = [
  {
    id: 'pod-soundcraft',
    title: 'Inside the Studio: Soundcraft',
    publisher: 'Spotify Originals',
    description: 'Producers break down iconic stems, synth layers, and beat-making secrets.',
    image: 'assets/covers/pod-soundcraft.jpg',
    palette: ['#311042', '#9333ea', '#f472b6'],
    motif: 'waves',
    category: 'Podcasts',
    accentColor: '#4c1d95',
    tracks: [
      {
        id: 't-pod-1',
        title: 'Ep 1: Designing the Modern Hook',
        artists: 'Inside the Studio',
        duration: 310,
        plays: '412,000',
        synth: { bpm: 80, root: 48, scale: 'dorian', style: 'pad', groove: 'chill' },
        lyrics: ['Welcome to Inside the Studio — exploring how memorable hooks are sculpted.']
      }
    ]
  },
  {
    id: 'pod-late-night',
    title: 'Late Night Vinyl Stories',
    publisher: 'Acoustic Archive',
    description: 'Stories behind legendary midnight recordings and rare acoustic sessions.',
    image: 'assets/covers/pod-late-night.jpg',
    palette: ['#1e293b', '#0ea5e9', '#38bdf8'],
    motif: 'retro',
    category: 'Podcasts',
    accentColor: '#0369a1',
    tracks: [
      {
        id: 't-pod-2',
        title: 'Ep 14: Echoes of 1998',
        artists: 'Late Night Vinyl Stories',
        duration: 280,
        plays: '289,400',
        synth: { bpm: 76, root: 53, scale: 'major', style: 'acoustic', groove: 'chill' },
        lyrics: ['Pull up a chair and spin the wax on another midnight vinyl session.']
      }
    ]
  },
  {
    id: 'pod-tech-pulse',
    title: 'Future Frequencies',
    publisher: 'AudioLab Network',
    description: 'How spatial audio, AI synthesis, and live concert acoustics shape modern music.',
    image: 'assets/covers/pod-tech-pulse.jpg',
    palette: ['#064e3b', '#10b981', '#fde047'],
    motif: 'concert',
    category: 'Podcasts',
    accentColor: '#065f46',
    tracks: [
      {
        id: 't-pod-3',
        title: 'Ep 8: Spatial Soundscapes',
        artists: 'Future Frequencies',
        duration: 265,
        plays: '198,200',
        synth: { bpm: 100, root: 50, scale: 'minor', style: 'electro', groove: 'pulse' },
        lyrics: ['Step inside 3D sound design and immersive stage acoustics.']
      }
    ]
  }
];

export const BROWSE_CATEGORIES = [
  { id: 'cat-music', title: 'Music', color: '#dc148c', filter: 'Music', artAlbumId: 'fa-fa-fa' },
  { id: 'cat-podcasts', title: 'Podcasts', color: '#006450', filter: 'Podcasts', artAlbumId: 'kalyani-remix' },
  { id: 'cat-bollywood', title: 'Bollywood', color: '#e8115b', filter: 'Bollywood', artAlbumId: 'dilruba-dilnasheen' },
  { id: 'cat-indie', title: 'Indie', color: '#e13300', filter: 'Indie', artAlbumId: 'indie-afterhours' },
  { id: 'cat-chill', title: 'Chill', color: '#477d95', filter: 'Chill', artAlbumId: 'guzarish' },
  { id: 'cat-charts', title: 'Top Charts', color: '#8d67ab', filter: 'All', artAlbumId: 'ji-ji-re-ji' },
  { id: 'cat-party', title: 'Party & Dance', color: '#503750', filter: 'Music', artAlbumId: 'kya-baat-hai' },
  { id: 'cat-focus', title: 'Focus & Study', color: '#1e3264', filter: 'Chill', artAlbumId: 'midnight-raaga' }
];

export function getAllTracks() {
  const list = [];
  for (const album of ALBUMS) {
    for (const track of album.tracks) {
      list.push({
        ...track,
        albumId: album.id,
        albumTitle: album.title,
        albumSpec: album,
        artistIds: album.artistIds,
        accentColor: album.accentColor,
        category: album.category
      });
    }
  }
  return list;
}

export function getTrackById(trackId) {
  return getAllTracks().find((t) => t.id === trackId) || null;
}

export function getAlbumById(albumId) {
  return ALBUMS.find((a) => a.id === albumId) || null;
}

export function getArtistById(artistId) {
  return ARTISTS.find((a) => a.id === artistId) || null;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export function formatTotalDuration(tracks) {
  const total = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins} min ${secs} sec`;
}
