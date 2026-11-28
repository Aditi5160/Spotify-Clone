import {
  ARTISTS,
  ALBUMS,
  PODCASTS,
  BROWSE_CATEGORIES,
  getAllTracks,
  getTrackById,
  getAlbumById,
  getArtistById,
  formatDuration,
  formatTotalDuration
} from './data.js';
import { getCoverArt, getArtistAvatar } from './artwork.js';
import { AudioEngine } from './audioEngine.js';

const STORAGE_KEY = 'spotify_clone_state_v1';

const PLAY_SVG = `<svg viewBox="0 0 16 16" class="play-tri" fill="currentColor" aria-hidden="true"><path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z"/></svg>`;
const PAUSE_SVG = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6z"/></svg>`;
const PLUS_CIRCLE_SVG = `<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8z"/><path d="M11.75 8a.75.75 0 0 1-.75.75H8.75V11a.75.75 0 0 1-1.5 0V8.75H5a.75.75 0 0 1 0-1.5h2.25V5a.75.75 0 0 1 1.5 0v2.25H11a.75.75 0 0 1 .75.75z"/></svg>`;
const CHECK_CIRCLE_SVG = `<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm11.748-1.97a.75.75 0 0 0-1.06-1.06l-4.47 4.47-1.405-1.406a.75.75 0 1 0-1.061 1.06l2.466 2.467 5.53-5.53z"/></svg>`;
const VERIFIED_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M10.814.5a1.658 1.658 0 0 1 2.372 0l2.512 2.572 3.595-.043a1.658 1.658 0 0 1 1.678 1.678l-.043 3.595 2.572 2.512c.667.65.667 1.722 0 2.372l-2.572 2.512.043 3.595a1.658 1.658 0 0 1-1.678 1.678l-3.595-.043-2.512 2.572a1.658 1.658 0 0 1-2.372 0l-2.512-2.572-3.595.043a1.658 1.658 0 0 1-1.678-1.678l.043-3.595L.5 13.186a1.658 1.658 0 0 1 0-2.372l2.572-2.512-.043-3.595a1.658 1.658 0 0 1 1.678-1.678l3.595.043L10.814.5zm6.584 9.12a1 1 0 0 0-1.414-1.413l-6.011 6.01-1.894-1.893a1 1 0 0 0-1.414 1.414l3.308 3.308 7.425-7.425z"/></svg>`;

const audio = new AudioEngine();

const defaultState = {
  user: null,
  likedTrackIds: ['t-kalyani-remix'],
  savedAlbumIds: [],
  followedArtistIds: [],
  playlists: [],
  recentTrackIds: [],
  shuffle: false,
  repeat: 'off', // 'off' | 'all' | 'one'
  volume: 0.75,
  language: 'English'
};

let persisted = loadState();

const appState = {
  route: { name: 'home', param: null },
  history: [],
  historyIndex: -1,
  homeChip: 'All',
  expandedSection: null,
  libFilter: 'all',
  searchQuery: '',
  compactList: false,
  rightPanelTab: null, // null | 'now-playing' | 'lyrics' | 'queue'
  queue: getAllTracks().map((t) => t.id),
  queueIndex: 0,
  currentTrackId: null,
  isPlaying: false,
  playerBarActive: false,
  authMode: 'signup',
  authStep: 1
};

const dom = {
  workspaceGrid: document.getElementById('workspaceGrid'),
  ambientBackdrop: document.getElementById('ambientBackdrop'),
  mainScroll: document.getElementById('mainScroll'),
  viewRoot: document.getElementById('viewRoot'),
  sidebarBody: document.getElementById('sidebarBody'),
  libraryFilters: document.getElementById('libraryFilters'),
  searchInput: document.getElementById('searchInput'),
  searchClearBtn: document.getElementById('searchClearBtn'),
  browseBtn: document.getElementById('browseBtn'),
  homeNavBtn: document.getElementById('homeNavBtn'),
  brandHomeBtn: document.getElementById('brandHomeBtn'),
  navBackBtn: document.getElementById('navBackBtn'),
  navForwardBtn: document.getElementById('navForwardBtn'),
  authActions: document.getElementById('authActions'),
  userActions: document.getElementById('userActions'),
  userAvatarLetter: document.getElementById('userAvatarLetter'),
  userDisplayName: document.getElementById('userDisplayName'),
  userDisplayEmail: document.getElementById('userDisplayEmail'),
  userDropdown: document.getElementById('userDropdown'),
  previewBanner: document.getElementById('previewBanner'),
  playerBar: document.getElementById('playerBar'),
  playerCoverImg: document.getElementById('playerCoverImg'),
  playerTrackTitle: document.getElementById('playerTrackTitle'),
  playerTrackArtist: document.getElementById('playerTrackArtist'),
  playerLikeBtn: document.getElementById('playerLikeBtn'),
  mainPlayPauseBtn: document.getElementById('mainPlayPauseBtn'),
  shuffleBtn: document.getElementById('shuffleBtn'),
  repeatBtn: document.getElementById('repeatBtn'),
  repeatOneBadge: document.getElementById('repeatOneBadge'),
  currentTimeLabel: document.getElementById('currentTimeLabel'),
  durationTimeLabel: document.getElementById('durationTimeLabel'),
  progressBar: document.getElementById('progressBar'),
  progressFill: document.getElementById('progressFill'),
  progressThumb: document.getElementById('progressThumb'),
  volumeBar: document.getElementById('volumeBar'),
  volumeFill: document.getElementById('volumeFill'),
  volumeThumb: document.getElementById('volumeThumb'),
  muteBtn: document.getElementById('muteBtn'),
  volumeIconHigh: document.getElementById('volumeIconHigh'),
  volumeIconMuted: document.getElementById('volumeIconMuted'),
  rightPanel: document.getElementById('rightPanel'),
  rightPanelHeading: document.getElementById('rightPanelHeading'),
  rightPanelBody: document.getElementById('rightPanelBody'),
  authModalBackdrop: document.getElementById('authModalBackdrop'),
  authModalTitle: document.getElementById('authModalTitle'),
  authForm: document.getElementById('authForm'),
  authEmailInput: document.getElementById('authEmailInput'),
  authNameField: document.getElementById('authNameField'),
  authNameInput: document.getElementById('authNameInput'),
  authPasswordField: document.getElementById('authPasswordField'),
  authPasswordInput: document.getElementById('authPasswordInput'),
  authErrorMsg: document.getElementById('authErrorMsg'),
  authSubmitBtn: document.getElementById('authSubmitBtn'),
  authSwitchPrompt: document.getElementById('authSwitchPrompt'),
  authSwitchModeBtn: document.getElementById('authSwitchModeBtn'),
  genericModalBackdrop: document.getElementById('genericModalBackdrop'),
  genericModalContent: document.getElementById('genericModalContent'),
  contextMenu: document.getElementById('contextMenu'),
  toastContainer: document.getElementById('toastContainer')
};

let visualizerRaf = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    return { ...structuredClone(defaultState), ...JSON.parse(raw) };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // ignore storage quota errors
  }
}

function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  dom.toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 250);
  }, 2400);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function navigate(name, param = null, pushHistory = true) {
  if (pushHistory) {
    appState.history = appState.history.slice(0, appState.historyIndex + 1);
    appState.history.push({ name, param });
    appState.historyIndex = appState.history.length - 1;
  }
  appState.route = { name, param };
  dom.navBackBtn.disabled = appState.historyIndex <= 0;
  dom.navForwardBtn.disabled = appState.historyIndex >= appState.history.length - 1;
  dom.homeNavBtn.classList.toggle('active', name === 'home');
  dom.browseBtn.classList.toggle('active', name === 'browse');
  dom.mainScroll.scrollTo({ top: 0, behavior: 'smooth' });
  renderCurrentView();
  renderSidebar();
}

function setAmbientColor(hex) {
  document.documentElement.style.setProperty('--ambient-color', hex || '#3a1a28');
}

function getTrackArtwork(track) {
  if (track.albumSpec) return getCoverArt(track.albumSpec);
  const album = getAlbumById(track.albumId);
  if (album) return getCoverArt(album);
  const pod = PODCASTS.find((p) => p.tracks.some((t) => t.id === track.id));
  if (pod) return getCoverArt(pod);
  return getCoverArt({ id: track.id, title: track.title, palette: ['#1db954', '#191414', '#121212'] });
}

function resolveAnyTrack(trackId) {
  const fromAlbums = getTrackById(trackId);
  if (fromAlbums) return fromAlbums;
  for (const pod of PODCASTS) {
    const found = pod.tracks.find((t) => t.id === trackId);
    if (found) {
      return {
        ...found,
        albumId: pod.id,
        albumTitle: pod.title,
        albumSpec: pod,
        artistIds: [],
        accentColor: pod.accentColor,
        category: 'Podcasts'
      };
    }
  }
  return null;
}

/* ========================================================
   PLAYBACK ENGINE INTEGRATION
   ======================================================== */
function playTrackById(trackId, queueList = null) {
  const track = resolveAnyTrack(trackId);
  if (!track) return;

  if (queueList && queueList.length) {
    appState.queue = [...queueList];
  }
  const idx = appState.queue.indexOf(trackId);
  if (idx !== -1) {
    appState.queueIndex = idx;
  } else {
    appState.queue.unshift(trackId);
    appState.queueIndex = 0;
  }

  if (appState.currentTrackId === trackId) {
    audio.togglePlay();
    return;
  }

  appState.currentTrackId = trackId;
  appState.playerBarActive = true;
  if (!persisted.recentTrackIds.includes(trackId)) {
    persisted.recentTrackIds = [trackId, ...persisted.recentTrackIds].slice(0, 12);
    saveState();
  }

  audio.loadTrack(track, true);
  setAmbientColor(track.accentColor);
  updateBottomDock();
  syncPlayUI();
  if (appState.rightPanelTab) renderRightPanel();
}

function playCollection(trackIds, startIndex = 0) {
  if (!trackIds || !trackIds.length) {
    showToast('No tracks available to play yet');
    return;
  }
  const targetId = trackIds[startIndex] || trackIds[0];
  if (appState.currentTrackId === targetId) {
    audio.togglePlay();
    return;
  }
  playTrackById(targetId, trackIds);
}

function playNext(autoEnded = false) {
  if (!appState.queue.length) return;
  if (autoEnded && persisted.repeat === 'one' && appState.currentTrackId) {
    audio.seek(0);
    audio.play();
    return;
  }

  let nextIdx;
  if (persisted.shuffle && appState.queue.length > 1) {
    do {
      nextIdx = Math.floor(Math.random() * appState.queue.length);
    } while (nextIdx === appState.queueIndex);
  } else {
    nextIdx = appState.queueIndex + 1;
    if (nextIdx >= appState.queue.length) {
      if (autoEnded && persisted.repeat === 'off') {
        appState.isPlaying = false;
        syncPlayUI();
        return;
      }
      nextIdx = 0;
    }
  }
  appState.queueIndex = nextIdx;
  const nextId = appState.queue[nextIdx];
  const track = resolveAnyTrack(nextId);
  if (!track) return;
  appState.currentTrackId = nextId;
  audio.loadTrack(track, true);
  setAmbientColor(track.accentColor);
  updateBottomDock();
  syncPlayUI();
  if (appState.rightPanelTab) renderRightPanel();
}

function playPrev() {
  if (!appState.queue.length) return;
  if (audio.currentTime > 3) {
    audio.seek(0);
    return;
  }
  let prevIdx = appState.queueIndex - 1;
  if (prevIdx < 0) prevIdx = appState.queue.length - 1;
  appState.queueIndex = prevIdx;
  const prevId = appState.queue[prevIdx];
  const track = resolveAnyTrack(prevId);
  if (!track) return;
  appState.currentTrackId = prevId;
  audio.loadTrack(track, true);
  setAmbientColor(track.accentColor);
  updateBottomDock();
  syncPlayUI();
  if (appState.rightPanelTab) renderRightPanel();
}

audio.onStateChange = (playing) => {
  appState.isPlaying = playing;
  syncPlayUI();
};

audio.onTimeUpdate = (cur, dur) => {
  const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
  dom.currentTimeLabel.textContent = formatDuration(cur);
  dom.durationTimeLabel.textContent = formatDuration(dur);
  dom.progressFill.style.width = `${pct}%`;
  dom.progressThumb.style.left = `${pct}%`;
  dom.progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));

  if (appState.rightPanelTab === 'lyrics') {
    updateLyricsHighlight(cur, dur);
  }
};

audio.onEnded = () => {
  playNext(true);
};

function updateBottomDock() {
  const showPlayer = appState.playerBarActive || Boolean(persisted.user);
  dom.previewBanner.classList.toggle('hidden', showPlayer);
  dom.playerBar.classList.toggle('hidden', !showPlayer);

  const track = appState.currentTrackId ? resolveAnyTrack(appState.currentTrackId) : null;
  if (track) {
    dom.playerCoverImg.src = getTrackArtwork(track);
    dom.playerCoverImg.alt = track.title;
    dom.playerTrackTitle.textContent = track.title;
    dom.playerTrackArtist.textContent = track.artists;
    dom.durationTimeLabel.textContent = formatDuration(track.duration);
    updatePlayerLikeButton();
  } else {
    const fallback = ALBUMS[0].tracks[0];
    dom.playerCoverImg.src = getCoverArt(ALBUMS[0]);
    dom.playerTrackTitle.textContent = fallback.title;
    dom.playerTrackArtist.textContent = fallback.artists;
    dom.durationTimeLabel.textContent = formatDuration(fallback.duration);
  }
}

function updatePlayerLikeButton() {
  const isLiked = appState.currentTrackId && persisted.likedTrackIds.includes(appState.currentTrackId);
  dom.playerLikeBtn.classList.toggle('liked', Boolean(isLiked));
  dom.playerLikeBtn.querySelector('.icon-plus').classList.toggle('hidden', Boolean(isLiked));
  dom.playerLikeBtn.querySelector('.icon-check').classList.toggle('hidden', !isLiked);
}

function syncPlayUI() {
  const playIcon = dom.mainPlayPauseBtn.querySelector('.icon-play');
  const pauseIcon = dom.mainPlayPauseBtn.querySelector('.icon-pause');
  playIcon.classList.toggle('hidden', appState.isPlaying);
  pauseIcon.classList.toggle('hidden', !appState.isPlaying);
  dom.mainPlayPauseBtn.title = appState.isPlaying ? 'Pause' : 'Play';

  dom.shuffleBtn.classList.toggle('active', persisted.shuffle);
  dom.repeatBtn.classList.toggle('active', persisted.repeat !== 'off');
  dom.repeatOneBadge.classList.toggle('hidden', persisted.repeat !== 'one');

  // Update active states in current view without destroying scroll
  document.querySelectorAll('[data-card-track-ids]').forEach((card) => {
    const ids = card.dataset.cardTrackIds.split(',').filter(Boolean);
    const active = appState.currentTrackId && ids.includes(appState.currentTrackId);
    const playingThis = active && appState.isPlaying;
    card.classList.toggle('is-playing', playingThis);
    const btn = card.querySelector('.card-play-btn');
    if (btn) btn.innerHTML = playingThis ? PAUSE_SVG : PLAY_SVG;
    const titleEl = card.querySelector('.card-title');
    if (titleEl) titleEl.classList.toggle('playing', active);
  });

  // Update detail hero play button
  const heroBtn = document.getElementById('heroPlayBtn');
  if (heroBtn) {
    const heroIds = (heroBtn.dataset.trackIds || '').split(',').filter(Boolean);
    const heroPlaying = appState.isPlaying && appState.currentTrackId && heroIds.includes(appState.currentTrackId);
    heroBtn.innerHTML = heroPlaying ? PAUSE_SVG : PLAY_SVG;
  }

  // Update tracklist rows
  document.querySelectorAll('.track-row').forEach((row) => {
    const tid = row.dataset.trackId;
    const isThis = tid === appState.currentTrackId;
    row.classList.toggle('active', isThis);
    const idxCell = row.querySelector('.track-index-cell');
    if (idxCell) {
      const idxNum = row.dataset.indexNum;
      const eq = idxCell.querySelector('.eq-bars');
      const numLabel = idxCell.querySelector('.track-num-label');
      const rowBtn = idxCell.querySelector('.track-row-play-btn');
      if (isThis) {
        if (numLabel) numLabel.classList.add('hidden');
        if (eq) {
          eq.classList.remove('hidden');
          eq.classList.toggle('paused', !appState.isPlaying);
        }
        if (rowBtn) rowBtn.innerHTML = appState.isPlaying ? PAUSE_SVG : PLAY_SVG;
      } else {
        if (numLabel) {
          numLabel.classList.remove('hidden');
          numLabel.textContent = idxNum;
        }
        if (eq) eq.classList.add('hidden');
        if (rowBtn) rowBtn.innerHTML = PLAY_SVG;
      }
    }
  });
}

/* ========================================================
   AUTH & LIBRARY MANAGEMENT
   ======================================================== */
function syncAuthUI() {
  const loggedIn = Boolean(persisted.user);
  dom.authActions.classList.toggle('hidden', loggedIn);
  dom.userActions.classList.toggle('hidden', !loggedIn);
  if (loggedIn) {
    const name = persisted.user.name || 'Listener';
    dom.userAvatarLetter.textContent = name[0].toUpperCase();
    dom.userDisplayName.textContent = name;
    dom.userDisplayEmail.textContent = persisted.user.email || 'user@spotify.local';
  }
  updateBottomDock();
  renderSidebar();
}

function openAuthModal(mode = 'signup') {
  appState.authMode = mode;
  appState.authStep = 1;
  dom.authErrorMsg.classList.add('hidden');
  dom.authEmailInput.value = '';
  dom.authNameInput.value = '';
  dom.authPasswordInput.value = '';
  updateAuthModalFields();
  dom.authModalBackdrop.classList.remove('hidden');
  setTimeout(() => dom.authEmailInput.focus(), 50);
}

function updateAuthModalFields() {
  const isSignup = appState.authMode === 'signup';
  dom.authModalTitle.textContent = isSignup ? 'Sign up to start listening' : 'Log in to Spotify';
  document.getElementById('providerPhoneLabel').textContent = isSignup
    ? 'Sign up with phone number'
    : 'Continue with phone number';
  document.getElementById('providerGoogleLabel').textContent = isSignup
    ? 'Sign up with Google'
    : 'Continue with Google';
  document.getElementById('providerAppleLabel').textContent = isSignup
    ? 'Sign up with Apple'
    : 'Continue with Apple';
  dom.authSwitchPrompt.textContent = isSignup ? 'Already have an account?' : "Don't have an account?";
  dom.authSwitchModeBtn.textContent = isSignup ? 'Log in' : 'Sign up for Spotify';

  if (appState.authStep === 1 && isSignup) {
    dom.authNameField.classList.add('hidden');
    dom.authPasswordField.classList.add('hidden');
    dom.authSubmitBtn.textContent = 'Next';
  } else {
    dom.authNameField.classList.toggle('hidden', !isSignup);
    dom.authPasswordField.classList.remove('hidden');
    dom.authSubmitBtn.textContent = isSignup ? 'Create account' : 'Log in';
  }
}

function completeAuth(name, email) {
  persisted.user = { name, email };
  if (persisted.playlists.length === 0) {
    persisted.playlists.push({
      id: 'pl-' + Date.now(),
      name: 'My Playlist #1',
      trackIds: ['t-fa-fa-fa', 't-kalyani-remix']
    });
  }
  saveState();
  dom.authModalBackdrop.classList.add('hidden');
  appState.playerBarActive = true;
  syncAuthUI();
  showToast(`Welcome, ${name}!`);
}

function createPlaylist(customName = null, initialTrackId = null) {
  const num = persisted.playlists.length + 1;
  const pl = {
    id: 'pl-' + Date.now(),
    name: customName || `My Playlist #${num}`,
    trackIds: initialTrackId ? [initialTrackId] : []
  };
  persisted.playlists.unshift(pl);
  saveState();
  renderSidebar();
  navigate('playlist', pl.id);
  showToast(`Created "${pl.name}"`);
}

function toggleLikeTrack(trackId) {
  const idx = persisted.likedTrackIds.indexOf(trackId);
  if (idx === -1) {
    persisted.likedTrackIds.unshift(trackId);
    showToast('Added to Liked Songs');
  } else {
    persisted.likedTrackIds.splice(idx, 1);
    showToast('Removed from Liked Songs');
  }
  saveState();
  updatePlayerLikeButton();
  renderSidebar();
  if (appState.route.name === 'liked' || appState.route.name === 'album' || appState.route.name === 'artist' || appState.route.name === 'playlist') {
    renderCurrentView();
  }
}

function toggleSaveAlbum(albumId) {
  const idx = persisted.savedAlbumIds.indexOf(albumId);
  if (idx === -1) {
    persisted.savedAlbumIds.unshift(albumId);
    showToast('Saved to Your Library');
  } else {
    persisted.savedAlbumIds.splice(idx, 1);
    showToast('Removed from Your Library');
  }
  saveState();
  renderSidebar();
  renderCurrentView();
}

function toggleFollowArtist(artistId) {
  const idx = persisted.followedArtistIds.indexOf(artistId);
  if (idx === -1) {
    persisted.followedArtistIds.unshift(artistId);
    showToast('Following artist');
  } else {
    persisted.followedArtistIds.splice(idx, 1);
    showToast('Unfollowed artist');
  }
  saveState();
  renderSidebar();
  renderCurrentView();
}

function addTrackToPlaylist(playlistId, trackId) {
  const pl = persisted.playlists.find((p) => p.id === playlistId);
  if (!pl) return;
  if (!pl.trackIds.includes(trackId)) {
    pl.trackIds.push(trackId);
    saveState();
    showToast(`Added to "${pl.name}"`);
    if (appState.route.name === 'playlist' && appState.route.param === playlistId) {
      renderCurrentView();
    }
    renderSidebar();
  } else {
    showToast(`Already in "${pl.name}"`);
  }
}

/* ========================================================
   RENDERING: SIDEBAR
   ======================================================== */
function renderSidebar() {
  const hasSavedItems =
    Boolean(persisted.user) ||
    persisted.playlists.length > 0 ||
    persisted.savedAlbumIds.length > 0 ||
    persisted.followedArtistIds.length > 0 ||
    persisted.likedTrackIds.length > 1;

  dom.libraryFilters.classList.toggle('hidden', !hasSavedItems);

  if (!hasSavedItems) {
    dom.sidebarBody.innerHTML = `
      <div class="sidebar-promo-card">
        <h3>Create your first playlist</h3>
        <p>It's easy, we'll help you</p>
        <button class="white-pill-btn" id="promoCreatePlaylistBtn">Create playlist</button>
      </div>
      <div class="sidebar-promo-card">
        <h3>Let's find some podcasts to follow</h3>
        <p>We'll keep you updated on new episodes</p>
        <button class="white-pill-btn" id="promoBrowsePodcastsBtn">Browse podcasts</button>
      </div>
    `;
    document.getElementById('promoCreatePlaylistBtn')?.addEventListener('click', () => createPlaylist());
    document.getElementById('promoBrowsePodcastsBtn')?.addEventListener('click', () => {
      appState.homeChip = 'Podcasts';
      navigate('home');
    });
    return;
  }

  const f = appState.libFilter;
  const rows = [];

  if (f === 'all' || f === 'playlists') {
    rows.push(`
      <div class="lib-item-row ${appState.route.name === 'liked' ? 'active' : ''}" data-nav="liked">
        <div class="lib-thumb liked-gradient">
          <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor"><path d="M15.724 4.22A4.313 4.313 0 0 0 12.192.814a4.269 4.269 0 0 0-3.622 1.13.837.837 0 0 1-1.14 0 4.272 4.272 0 0 0-6.21 5.855l5.916 7.05a1.128 1.128 0 0 0 1.727 0l5.916-7.05a4.228 4.228 0 0 0 .945-3.577z"/></svg>
        </div>
        <div class="lib-meta">
          <div class="lib-title">Liked Songs</div>
          <div class="lib-subtitle">Playlist • ${persisted.likedTrackIds.length} songs</div>
        </div>
      </div>
    `);

    for (const pl of persisted.playlists) {
      const firstTrack = pl.trackIds[0] ? resolveAnyTrack(pl.trackIds[0]) : null;
      const thumb = firstTrack
        ? `<img src="${getTrackArtwork(firstTrack)}" alt="" />`
        : `<svg viewBox="0 0 24 24" width="22" height="22" fill="#b3b3b3"><path d="M6 3h15v15.167a3.5 3.5 0 1 1-3.5-3.5H19V5H8v13.167a3.5 3.5 0 1 1-3.5-3.5H6V3z"/></svg>`;
      rows.push(`
        <div class="lib-item-row ${appState.route.name === 'playlist' && appState.route.param === pl.id ? 'active' : ''}" data-nav="playlist" data-param="${pl.id}">
          <div class="lib-thumb">${thumb}</div>
          <div class="lib-meta">
            <div class="lib-title">${escapeHtml(pl.name)}</div>
            <div class="lib-subtitle">Playlist • ${pl.trackIds.length} songs</div>
          </div>
        </div>
      `);
    }
  }

  if (f === 'all' || f === 'albums') {
    for (const albId of persisted.savedAlbumIds) {
      const alb = getAlbumById(albId);
      if (!alb) continue;
      rows.push(`
        <div class="lib-item-row ${appState.route.name === 'album' && appState.route.param === alb.id ? 'active' : ''}" data-nav="album" data-param="${alb.id}">
          <div class="lib-thumb"><img src="${getCoverArt(alb)}" alt="" /></div>
          <div class="lib-meta">
            <div class="lib-title">${escapeHtml(alb.title)}</div>
            <div class="lib-subtitle">${alb.type} • ${escapeHtml(alb.artists.join(', '))}</div>
          </div>
        </div>
      `);
    }
  }

  if (f === 'all' || f === 'artists') {
    for (const artId of persisted.followedArtistIds) {
      const art = getArtistById(artId);
      if (!art) continue;
      rows.push(`
        <div class="lib-item-row ${appState.route.name === 'artist' && appState.route.param === art.id ? 'active' : ''}" data-nav="artist" data-param="${art.id}">
          <div class="lib-thumb circle"><img src="${getArtistAvatar(art)}" alt="" /></div>
          <div class="lib-meta">
            <div class="lib-title">${escapeHtml(art.name)}</div>
            <div class="lib-subtitle">Artist</div>
          </div>
        </div>
      `);
    }
  }

  dom.sidebarBody.innerHTML = rows.join('');
}

/* ========================================================
   CARD BUILDERS (WITH SIGNATURE HOVER PLAY BUTTON)
   ======================================================== */
function buildAlbumCardHtml(album, isTrendingTrack = false) {
  const firstTrack = album.tracks[0];
  const trackIds = album.tracks.map((t) => t.id);
  const active = appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const playingThis = active && appState.isPlaying;
  const title = isTrendingTrack ? firstTrack.title : album.title;
  const subtitle = isTrendingTrack
    ? firstTrack.artists
    : `${album.year} • ${album.artists.join(', ')}`;

  return `
    <article
      class="media-card ${playingThis ? 'is-playing' : ''}"
      data-open-album="${album.id}"
      data-accent="${album.accentColor}"
      data-card-track-ids="${trackIds.join(',')}"
      tabindex="0"
    >
      <div class="card-cover-wrap">
        <img class="card-cover-img" src="${getCoverArt(album)}" alt="${escapeHtml(title)}" loading="lazy" />
        <button
          class="card-play-btn"
          data-play-ids="${trackIds.join(',')}"
          aria-label="Play ${escapeHtml(title)}"
          title="Play ${escapeHtml(title)}"
        >${playingThis ? PAUSE_SVG : PLAY_SVG}</button>
      </div>
      <div class="card-info">
        <div class="card-title ${active ? 'playing' : ''}">${escapeHtml(title)}</div>
        <div class="card-subtitle">${escapeHtml(subtitle)}</div>
      </div>
    </article>
  `;
}

function buildArtistCardHtml(artist) {
  const artistTracks = getAllTracks().filter(
    (t) =>
      t.artistIds.includes(artist.id) ||
      t.artists.toLowerCase().includes(artist.name.toLowerCase())
  );
  const trackIds = (artistTracks.length ? artistTracks : getAllTracks().slice(0, 3)).map((t) => t.id);
  const active = appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const playingThis = active && appState.isPlaying;

  return `
    <article
      class="media-card ${playingThis ? 'is-playing' : ''}"
      data-open-artist="${artist.id}"
      data-accent="${artist.palette[1]}"
      data-card-track-ids="${trackIds.join(',')}"
      tabindex="0"
    >
      <div class="card-cover-wrap circle">
        <img class="card-cover-img" src="${getArtistAvatar(artist)}" alt="${escapeHtml(artist.name)}" loading="lazy" />
        <button
          class="card-play-btn"
          data-play-ids="${trackIds.join(',')}"
          aria-label="Play ${escapeHtml(artist.name)}"
          title="Play ${escapeHtml(artist.name)}"
        >${playingThis ? PAUSE_SVG : PLAY_SVG}</button>
      </div>
      <div class="card-info">
        <div class="card-title ${active ? 'playing' : ''}">${escapeHtml(artist.name)}</div>
        <div class="card-subtitle">${artist.role}</div>
      </div>
    </article>
  `;
}

function buildPodcastCardHtml(pod) {
  const trackIds = pod.tracks.map((t) => t.id);
  const active = appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const playingThis = active && appState.isPlaying;

  return `
    <article
      class="media-card ${playingThis ? 'is-playing' : ''}"
      data-play-card-only="${trackIds.join(',')}"
      data-accent="${pod.accentColor}"
      data-card-track-ids="${trackIds.join(',')}"
      tabindex="0"
    >
      <div class="card-cover-wrap">
        <img class="card-cover-img" src="${getCoverArt(pod)}" alt="${escapeHtml(pod.title)}" loading="lazy" />
        <button
          class="card-play-btn"
          data-play-ids="${trackIds.join(',')}"
          aria-label="Play ${escapeHtml(pod.title)}"
          title="Play ${escapeHtml(pod.title)}"
        >${playingThis ? PAUSE_SVG : PLAY_SVG}</button>
      </div>
      <div class="card-info">
        <div class="card-title ${active ? 'playing' : ''}">${escapeHtml(pod.title)}</div>
        <div class="card-subtitle">${escapeHtml(pod.publisher)}</div>
      </div>
    </article>
  `;
}

function buildCarouselSection(id, title, cardsHtml, showAllKey = null) {
  const isExpanded = showAllKey && appState.expandedSection === showAllKey;
  return `
    <section class="content-section" id="sec-${id}">
      <div class="section-header">
        <h2 class="section-title ${showAllKey ? 'clickable' : ''}" ${showAllKey ? `data-toggle-section="${showAllKey}"` : ''}>${escapeHtml(title)}</h2>
        ${
          showAllKey
            ? `<button class="show-all-btn" data-toggle-section="${showAllKey}">${isExpanded ? 'Show less' : 'Show all'}</button>`
            : ''
        }
      </div>
      ${
        isExpanded
          ? `<div class="cards-grid">${cardsHtml}</div>`
          : `
            <div class="carousel-shell" data-carousel="${id}">
              <button class="carousel-arrow prev" aria-label="Scroll left" data-dir="-1">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M11.03.47a.75.75 0 0 1 0 1.06L4.56 8l6.47 6.47a.75.75 0 1 1-1.06 1.06L2.44 8 9.97.47a.75.75 0 0 1 1.06 0z"/></svg>
              </button>
              <div class="cards-row">${cardsHtml}</div>
              <button class="carousel-arrow next visible" aria-label="Scroll right" data-dir="1">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M4.97.47a.75.75 0 0 0 0 1.06L11.44 8l-6.47 6.47a.75.75 0 1 0 1.06 1.06L13.56 8 6.03.47a.75.75 0 0 0-1.06 0z"/></svg>
              </button>
            </div>
          `
      }
    </section>
  `;
}

/* ========================================================
   VIEWS
   ======================================================== */
function renderCurrentView() {
  const { name, param } = appState.route;
  if (name === 'home') renderHomeView();
  else if (name === 'album') renderAlbumView(param);
  else if (name === 'artist') renderArtistView(param);
  else if (name === 'playlist') renderPlaylistView(param);
  else if (name === 'liked') renderLikedView();
  else if (name === 'search') renderSearchView();
  else if (name === 'browse') renderBrowseView();
  else renderHomeView();

  initCarousels();
}

function renderHomeView() {
  const chips = ['All', 'Music', 'Podcasts', 'Bollywood', 'Indie', 'Chill'];
  const activeChip = appState.homeChip;

  const filteredAlbums =
    activeChip === 'All' || activeChip === 'Music'
      ? ALBUMS
      : activeChip === 'Podcasts'
        ? []
        : ALBUMS.filter((a) => a.category === activeChip);

  const trendingAlbums = filteredAlbums.length ? filteredAlbums : ALBUMS;

  let html = `
    <div class="home-top-chips">
      ${chips
        .map(
          (c) => `<button class="pill-tab ${c === activeChip ? 'active' : ''}" data-home-chip="${c}">${c}</button>`
        )
        .join('')}
    </div>
  `;

  if (persisted.recentTrackIds.length > 0 && activeChip === 'All') {
    const quickItems = persisted.recentTrackIds
      .slice(0, 6)
      .map((tid) => resolveAnyTrack(tid))
      .filter(Boolean);
    if (quickItems.length > 0) {
      html += `
        <div class="quick-grid">
          ${quickItems
            .map((t) => {
              const playingThis = appState.currentTrackId === t.id && appState.isPlaying;
              return `
                <div class="quick-tile ${playingThis ? 'is-playing' : ''}" data-open-album="${t.albumId}" data-accent="${t.accentColor}" data-card-track-ids="${t.id}">
                  <img src="${getTrackArtwork(t)}" alt="" />
                  <span class="quick-tile-title">${escapeHtml(t.title)}</span>
                  <button class="card-play-btn" data-play-ids="${t.id}" aria-label="Play ${escapeHtml(t.title)}">${playingThis ? PAUSE_SVG : PLAY_SVG}</button>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  if (activeChip !== 'Podcasts') {
    html += buildCarouselSection(
      'trending',
      activeChip === 'All' || activeChip === 'Music' ? 'Trending songs' : `${activeChip} hits`,
      trendingAlbums.map((a) => buildAlbumCardHtml(a, true)).join(''),
      'trending'
    );

    html += buildCarouselSection(
      'artists',
      'Popular artists',
      ARTISTS.map((art) => buildArtistCardHtml(art)).join(''),
      'artists'
    );

    html += buildCarouselSection(
      'albums',
      'Popular albums and singles',
      [...ALBUMS].reverse().map((a) => buildAlbumCardHtml(a, false)).join(''),
      'albums'
    );
  }

  if (activeChip === 'All' || activeChip === 'Podcasts') {
    html += buildCarouselSection(
      'podcasts',
      'Podcasts & Shows',
      PODCASTS.map((p) => buildPodcastCardHtml(p)).join(''),
      'podcasts'
    );
  }

  dom.viewRoot.innerHTML = html;
}

function renderTrackRowHtml(track, index, queueIds) {
  const isThis = appState.currentTrackId === track.id;
  const isLiked = persisted.likedTrackIds.includes(track.id);
  const compact = appState.compactList;

  return `
    <div
      class="track-row ${compact ? 'compact' : ''} ${isThis ? 'active' : ''}"
      data-track-id="${track.id}"
      data-queue-ids="${queueIds.join(',')}"
      data-index-num="${index + 1}"
    >
      <div class="track-index-cell">
        <span class="track-num-label ${isThis ? 'hidden' : ''}">${index + 1}</span>
        <span class="eq-bars ${isThis ? '' : 'hidden'} ${isThis && !appState.isPlaying ? 'paused' : ''}">
          <span></span><span></span><span></span>
        </span>
        <button class="track-row-play-btn" aria-label="Play ${escapeHtml(track.title)}">
          ${isThis && appState.isPlaying ? PAUSE_SVG : PLAY_SVG}
        </button>
      </div>

      <div class="track-title-cell">
        ${!compact ? `<img class="track-mini-art" src="${getTrackArtwork(track)}" alt="" />` : ''}
        <div class="track-name-stack">
          <span class="track-name">${escapeHtml(track.title)}</span>
          <span class="track-artists">${escapeHtml(track.artists)}</span>
        </div>
      </div>

      ${!compact ? `<div class="track-plays-cell">${escapeHtml(track.plays || '1,240,500')}</div>` : ''}

      <div class="track-end-cell">
        <button class="track-row-action ${isLiked ? 'saved' : ''}" data-like-track="${track.id}" title="${isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}">
          ${isLiked ? CHECK_CIRCLE_SVG : PLUS_CIRCLE_SVG}
        </button>
        <span>${formatDuration(track.duration)}</span>
        <button class="track-row-action" data-track-menu="${track.id}" title="More options">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm6.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/></svg>
        </button>
      </div>
    </div>
  `;
}

function renderAlbumView(albumId) {
  const album = getAlbumById(albumId);
  if (!album) {
    renderHomeView();
    return;
  }
  setAmbientColor(album.accentColor);
  const trackIds = album.tracks.map((t) => t.id);
  const isPlayingThis = appState.isPlaying && appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const isSaved = persisted.savedAlbumIds.includes(album.id);

  const artistLinks = album.artists
    .map((name, idx) => {
      const matched = ARTISTS.find((a) => a.name.toLowerCase() === name.toLowerCase());
      return matched
        ? `<strong class="artist-link" data-open-artist="${matched.id}">${escapeHtml(name)}</strong>`
        : `<strong>${escapeHtml(name)}</strong>`;
    })
    .join(' • ');

  dom.viewRoot.innerHTML = `
    <div class="detail-hero" style="--hero-color: ${album.accentColor}">
      <div class="detail-cover">
        <img src="${getCoverArt(album)}" alt="${escapeHtml(album.title)}" />
      </div>
      <div class="detail-meta">
        <span class="detail-type">${escapeHtml(album.type)}</span>
        <h1 class="detail-title">${escapeHtml(album.title)}</h1>
        <div class="detail-subline">
          ${artistLinks}
          <span>• ${album.year} • ${album.tracks.length} ${album.tracks.length === 1 ? 'song' : 'songs'}, ${formatTotalDuration(album.tracks)}</span>
        </div>
      </div>
    </div>

    <div class="detail-body">
      <div class="detail-actions">
        <div class="detail-actions-left">
          <button class="hero-play-btn" id="heroPlayBtn" data-track-ids="${trackIds.join(',')}" aria-label="Play">
            ${isPlayingThis ? PAUSE_SVG : PLAY_SVG}
          </button>
          <button class="action-icon-btn ${persisted.shuffle ? 'active' : ''}" id="detailShuffleBtn" title="Shuffle">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M16.65 2.293a1 1 0 0 1 1.414 0l3.643 3.643a1 1 0 0 1 0 1.414l-3.643 3.643a1 1 0 1 1-1.414-1.414L18.586 7.64H16.5c-1.48 0-2.893.62-3.9 1.714l-6.173 6.72A7.25 7.25 0 0 1 1.08 18.4H0v-2h1.08a5.25 5.25 0 0 0 3.873-1.703l6.173-6.72A7.25 7.25 0 0 1 16.5 5.64h2.086l-1.936-1.933a1 1 0 0 1 0-1.414zM0 5.64h1.08a7.25 7.25 0 0 1 5.347 2.345l1.258 1.37-1.355 1.475-1.377-1.498A5.25 5.25 0 0 0 1.08 7.64H0v-2zm11.275 8.133 1.355-1.475 1.244 1.354A5.25 5.25 0 0 0 17.746 15.4h.84l-1.936-1.936a1 1 0 0 1 1.414-1.414l3.643 3.643a1 1 0 0 1 0 1.414l-3.643 3.643a1 1 0 0 1-1.414-1.414l1.936-1.936h-.84a7.25 7.25 0 0 1-5.347-2.345l-1.124-1.282z"/></svg>
          </button>
          <button class="action-icon-btn ${isSaved ? 'active' : ''}" id="saveAlbumBtn" title="${isSaved ? 'Remove from Your Library' : 'Save to Your Library'}">
            ${isSaved ? CHECK_CIRCLE_SVG.replace('width="18" height="18"', 'width="28" height="28"') : PLUS_CIRCLE_SVG.replace('width="18" height="18"', 'width="28" height="28"')}
          </button>
          <button class="action-icon-btn" data-track-menu="${trackIds[0]}" title="More options">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M4.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm15 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-7.5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>
          </button>
        </div>

        <button class="list-toggle-btn" id="toggleCompactListBtn">
          <span>${appState.compactList ? 'Compact' : 'List'}</span>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M15 14.5H5V13h10v1.5zm0-5.75H5v-1.5h10v1.5zM15 3H5V1.5h10V3zM3 3H1V1.5h2V3zm0 11.5H1V13h2v1.5zm0-5.75H1v-1.5h2v1.5z"/></svg>
        </button>
      </div>

      <div class="track-table-head ${appState.compactList ? 'compact' : ''}">
        <span>#</span>
        <span>Title</span>
        ${!appState.compactList ? '<span>Plays</span>' : ''}
        <span class="col-right">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8z"/><path d="M8 3.25a.75.75 0 0 1 .75.75v3.25H11a.75.75 0 0 1 0 1.5H7.25V4A.75.75 0 0 1 8 3.25z"/></svg>
        </span>
      </div>

      <div>
        ${album.tracks
          .map((t, i) =>
            renderTrackRowHtml(
              { ...t, albumId: album.id, albumSpec: album, accentColor: album.accentColor },
              i,
              trackIds
            )
          )
          .join('')}
      </div>

      <div class="album-copyright">
        <div>${escapeHtml(album.releaseDate)}</div>
        <div>${escapeHtml(album.copyright).replaceAll('\n', '<br />')}</div>
      </div>
    </div>
  `;

  document.getElementById('saveAlbumBtn')?.addEventListener('click', () => toggleSaveAlbum(album.id));
  document.getElementById('detailShuffleBtn')?.addEventListener('click', () => {
    persisted.shuffle = !persisted.shuffle;
    saveState();
    syncPlayUI();
    renderCurrentView();
  });
  document.getElementById('toggleCompactListBtn')?.addEventListener('click', () => {
    appState.compactList = !appState.compactList;
    renderCurrentView();
  });
}

function renderArtistView(artistId) {
  const artist = getArtistById(artistId);
  if (!artist) {
    renderHomeView();
    return;
  }
  setAmbientColor(artist.palette[1]);

  let artistTracks = getAllTracks().filter(
    (t) =>
      t.artistIds.includes(artist.id) ||
      t.artists.toLowerCase().includes(artist.name.toLowerCase())
  );
  if (!artistTracks.length) {
    artistTracks = getAllTracks().slice(0, 4);
  }
  const trackIds = artistTracks.map((t) => t.id);
  const isPlayingThis = appState.isPlaying && appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const isFollowing = persisted.followedArtistIds.includes(artist.id);
  const relatedAlbums = ALBUMS.filter(
    (a) =>
      a.artistIds.includes(artist.id) ||
      a.artists.some((n) => n.toLowerCase() === artist.name.toLowerCase())
  );

  dom.viewRoot.innerHTML = `
    <div class="detail-hero" style="--hero-color: ${artist.palette[1]}">
      <div class="detail-cover circle">
        <img src="${getArtistAvatar(artist)}" alt="${escapeHtml(artist.name)}" />
      </div>
      <div class="detail-meta">
        <span class="detail-type">
          ${artist.verified ? `<span class="verified-badge">${VERIFIED_SVG}</span> Verified Artist` : 'Artist'}
        </span>
        <h1 class="detail-title">${escapeHtml(artist.name)}</h1>
        <div class="detail-subline">${escapeHtml(artist.monthlyListeners)} monthly listeners</div>
      </div>
    </div>

    <div class="detail-body">
      <div class="detail-actions">
        <div class="detail-actions-left">
          <button class="hero-play-btn" id="heroPlayBtn" data-track-ids="${trackIds.join(',')}" aria-label="Play">
            ${isPlayingThis ? PAUSE_SVG : PLAY_SVG}
          </button>
          <button class="follow-pill-btn ${isFollowing ? 'following' : ''}" id="followArtistBtn">
            ${isFollowing ? 'Following' : 'Follow'}
          </button>
        </div>
      </div>

      <h2 class="section-title" style="margin-bottom: 14px;">Popular</h2>
      <div style="margin-bottom: 28px;">
        ${artistTracks.map((t, i) => renderTrackRowHtml(t, i, trackIds)).join('')}
      </div>

      ${
        relatedAlbums.length
          ? `
        <h2 class="section-title" style="margin-bottom: 14px;">Discography</h2>
        <div class="cards-grid" style="margin-bottom: 28px;">
          ${relatedAlbums.map((a) => buildAlbumCardHtml(a, false)).join('')}
        </div>`
          : ''
      }

      <div class="np-card" style="max-width: 620px;">
        <h4>About ${escapeHtml(artist.name)}</h4>
        <p style="margin:0; color: var(--text-subdued); line-height: 1.55;">${escapeHtml(artist.bio)}</p>
      </div>
    </div>
  `;

  document.getElementById('followArtistBtn')?.addEventListener('click', () => toggleFollowArtist(artist.id));
}

function renderPlaylistView(playlistId) {
  const pl = persisted.playlists.find((p) => p.id === playlistId);
  if (!pl) {
    renderHomeView();
    return;
  }
  setAmbientColor('#2d2159');
  const tracks = pl.trackIds.map((id) => resolveAnyTrack(id)).filter(Boolean);
  const trackIds = tracks.map((t) => t.id);
  const isPlayingThis = appState.isPlaying && appState.currentTrackId && trackIds.includes(appState.currentTrackId);
  const coverHtml = tracks[0]
    ? `<img src="${getTrackArtwork(tracks[0])}" alt="" />`
    : `<svg viewBox="0 0 24 24" width="64" height="64" fill="#b3b3b3"><path d="M6 3h15v15.167a3.5 3.5 0 1 1-3.5-3.5H19V5H8v13.167a3.5 3.5 0 1 1-3.5-3.5H6V3z"/></svg>`;

  const allCatalog = getAllTracks();
  const suggestions = allCatalog.filter((t) => !pl.trackIds.includes(t.id)).slice(0, 5);

  dom.viewRoot.innerHTML = `
    <div class="detail-hero" style="--hero-color: #36256e">
      <div class="detail-cover">${coverHtml}</div>
      <div class="detail-meta">
        <span class="detail-type">Playlist</span>
        <h1 class="detail-title" id="playlistTitleHeading" title="Click to rename" style="cursor:pointer;">${escapeHtml(pl.name)}</h1>
        <div class="detail-subline">
          <strong>${escapeHtml(persisted.user?.name || 'You')}</strong>
          <span>• ${tracks.length} songs${tracks.length ? `, ${formatTotalDuration(tracks)}` : ''}</span>
        </div>
      </div>
    </div>

    <div class="detail-body">
      <div class="detail-actions">
        <div class="detail-actions-left">
          <button class="hero-play-btn" id="heroPlayBtn" data-track-ids="${trackIds.join(',')}" aria-label="Play">
            ${isPlayingThis ? PAUSE_SVG : PLAY_SVG}
          </button>
          <button class="follow-pill-btn" id="renamePlaylistBtn">Rename</button>
          <button class="follow-pill-btn" id="deletePlaylistBtn" style="border-color: rgba(248,113,113,0.5); color: #f87171;">Delete</button>
        </div>
      </div>

      ${
        tracks.length
          ? `
        <div class="track-table-head">
          <span>#</span><span>Title</span><span>Plays</span><span class="col-right">Time</span>
        </div>
        <div style="margin-bottom: 32px;">
          ${tracks.map((t, i) => renderTrackRowHtml(t, i, trackIds)).join('')}
        </div>`
          : `<p style="color: var(--text-subdued); margin-bottom: 24px;">This playlist is empty. Add songs below to start listening!</p>`
      }

      ${
        suggestions.length
          ? `
        <h3 style="margin: 0 0 12px;">Let's find something for your playlist</h3>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${suggestions
            .map(
              (t) => `
            <div class="lib-item-row" style="justify-content:space-between; background: rgba(255,255,255,0.03);">
              <div style="display:flex; align-items:center; gap:12px; min-width:0;">
                <img src="${getTrackArtwork(t)}" alt="" style="width:40px; height:40px; border-radius:4px; object-fit:cover;" />
                <div style="min-width:0;">
                  <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(t.title)}</div>
                  <div style="font-size:12.5px; color:var(--text-subdued);">${escapeHtml(t.artists)}</div>
                </div>
              </div>
              <button class="follow-pill-btn" data-add-to-pl="${pl.id}" data-add-track="${t.id}">Add</button>
            </div>
          `
            )
            .join('')}
        </div>`
          : ''
      }
    </div>
  `;

  const doRename = () => {
    const next = prompt('Rename playlist:', pl.name);
    if (next && next.trim()) {
      pl.name = next.trim();
      saveState();
      renderSidebar();
      renderCurrentView();
    }
  };
  document.getElementById('renamePlaylistBtn')?.addEventListener('click', doRename);
  document.getElementById('playlistTitleHeading')?.addEventListener('click', doRename);
  document.getElementById('deletePlaylistBtn')?.addEventListener('click', () => {
    persisted.playlists = persisted.playlists.filter((p) => p.id !== pl.id);
    saveState();
    showToast(`Deleted "${pl.name}"`);
    navigate('home');
  });
  dom.viewRoot.querySelectorAll('[data-add-to-pl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addTrackToPlaylist(btn.dataset.addToPl, btn.dataset.addTrack);
    });
  });
}

function renderLikedView() {
  setAmbientColor('#450af5');
  const tracks = persisted.likedTrackIds.map((id) => resolveAnyTrack(id)).filter(Boolean);
  const trackIds = tracks.map((t) => t.id);
  const isPlayingThis = appState.isPlaying && appState.currentTrackId && trackIds.includes(appState.currentTrackId);

  dom.viewRoot.innerHTML = `
    <div class="detail-hero" style="--hero-color: #4f26b8">
      <div class="detail-cover" style="background: linear-gradient(135deg, #450af5, #c4efd9);">
        <svg viewBox="0 0 16 16" width="76" height="76" fill="#fff"><path d="M15.724 4.22A4.313 4.313 0 0 0 12.192.814a4.269 4.269 0 0 0-3.622 1.13.837.837 0 0 1-1.14 0 4.272 4.272 0 0 0-6.21 5.855l5.916 7.05a1.128 1.128 0 0 0 1.727 0l5.916-7.05a4.228 4.228 0 0 0 .945-3.577z"/></svg>
      </div>
      <div class="detail-meta">
        <span class="detail-type">Playlist</span>
        <h1 class="detail-title">Liked Songs</h1>
        <div class="detail-subline">
          <strong>${escapeHtml(persisted.user?.name || 'You')}</strong>
          <span>• ${tracks.length} songs${tracks.length ? `, ${formatTotalDuration(tracks)}` : ''}</span>
        </div>
      </div>
    </div>

    <div class="detail-body">
      <div class="detail-actions">
        <div class="detail-actions-left">
          <button class="hero-play-btn" id="heroPlayBtn" data-track-ids="${trackIds.join(',')}" aria-label="Play">
            ${isPlayingThis ? PAUSE_SVG : PLAY_SVG}
          </button>
        </div>
      </div>

      ${
        tracks.length
          ? `
        <div class="track-table-head">
          <span>#</span><span>Title</span><span>Plays</span><span class="col-right">Time</span>
        </div>
        <div>${tracks.map((t, i) => renderTrackRowHtml(t, i, trackIds)).join('')}</div>`
          : `<p style="color:var(--text-subdued);">Tap the + icon next to any song to save it here.</p>`
      }
    </div>
  `;
}

function renderSearchView() {
  const q = appState.searchQuery.trim().toLowerCase();
  if (!q) {
    renderBrowseView();
    return;
  }
  const allTracks = getAllTracks();
  const matchedTracks = allTracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artists.toLowerCase().includes(q) ||
      t.albumTitle.toLowerCase().includes(q)
  );
  const matchedArtists = ARTISTS.filter((a) => a.name.toLowerCase().includes(q));
  const matchedAlbums = ALBUMS.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.artists.some((n) => n.toLowerCase().includes(q))
  );

  if (!matchedTracks.length && !matchedArtists.length && !matchedAlbums.length) {
    dom.viewRoot.innerHTML = `
      <div class="content-section" style="padding-top: 64px; text-align:center;">
        <h2 style="margin:0 0 8px;">No results found for "${escapeHtml(appState.searchQuery)}"</h2>
        <p style="color:var(--text-subdued);">Please check your spelling or try searching for Shreya Ghoshal, Pritam, Kalyani, or Guzarish.</p>
      </div>
    `;
    return;
  }

  const topTrack = matchedTracks[0];
  const topArtist = !topTrack && matchedArtists[0] ? matchedArtists[0] : null;
  let topHtml = '';
  if (topTrack) {
    const playingThis = appState.currentTrackId === topTrack.id && appState.isPlaying;
    topHtml = `
      <div class="top-result-card" data-open-album="${topTrack.albumId}" data-card-track-ids="${topTrack.id}" data-accent="${topTrack.accentColor}">
        <img src="${getTrackArtwork(topTrack)}" alt="" />
        <h3 class="top-result-title">${escapeHtml(topTrack.title)}</h3>
        <div class="top-result-badge">
          <span class="badge-pill">Song</span>
          <span>${escapeHtml(topTrack.artists)}</span>
        </div>
        <button class="card-play-btn" data-play-ids="${topTrack.id}" aria-label="Play ${escapeHtml(topTrack.title)}">
          ${playingThis ? PAUSE_SVG : PLAY_SVG}
        </button>
      </div>
    `;
  } else if (topArtist) {
    topHtml = `
      <div class="top-result-card" data-open-artist="${topArtist.id}" data-accent="${topArtist.palette[1]}">
        <img class="circle" src="${getArtistAvatar(topArtist)}" alt="" />
        <h3 class="top-result-title">${escapeHtml(topArtist.name)}</h3>
        <div class="top-result-badge"><span class="badge-pill">Artist</span></div>
      </div>
    `;
  }

  const queueIds = matchedTracks.map((t) => t.id);

  dom.viewRoot.innerHTML = `
    <div class="content-section" style="padding-top: 22px;">
      <div class="search-top-grid">
        <div>
          <h2 class="section-title" style="margin-bottom: 14px;">Top result</h2>
          ${topHtml}
        </div>
        <div>
          <h2 class="section-title" style="margin-bottom: 14px;">Songs</h2>
          <div>
            ${
              matchedTracks.length
                ? matchedTracks.slice(0, 4).map((t, i) => renderTrackRowHtml(t, i, queueIds)).join('')
                : `<p style="color:var(--text-subdued);">No matching songs.</p>`
            }
          </div>
        </div>
      </div>

      ${
        matchedArtists.length
          ? `
        <h2 class="section-title" style="margin-bottom: 14px;">Artists</h2>
        <div class="cards-grid" style="margin-bottom: 28px;">
          ${matchedArtists.map((a) => buildArtistCardHtml(a)).join('')}
        </div>`
          : ''
      }

      ${
        matchedAlbums.length
          ? `
        <h2 class="section-title" style="margin-bottom: 14px;">Albums &amp; Singles</h2>
        <div class="cards-grid">
          ${matchedAlbums.map((a) => buildAlbumCardHtml(a, false)).join('')}
        </div>`
          : ''
      }
    </div>
  `;
}

function renderBrowseView() {
  setAmbientColor('#242424');
  dom.viewRoot.innerHTML = `
    <div class="content-section" style="padding-top: 24px;">
      <h2 class="section-title" style="margin-bottom: 18px;">Browse all</h2>
      <div class="browse-grid">
        ${BROWSE_CATEGORIES.map((cat) => {
          const alb = getAlbumById(cat.artAlbumId) || ALBUMS[0];
          return `
            <div class="genre-card" style="background: ${cat.color};" data-browse-filter="${cat.filter}">
              <h3>${escapeHtml(cat.title)}</h3>
              <img class="genre-card-art" src="${getCoverArt(alb)}" alt="" />
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  dom.viewRoot.querySelectorAll('[data-browse-filter]').forEach((card) => {
    card.addEventListener('click', () => {
      appState.homeChip = card.dataset.browseFilter;
      navigate('home');
    });
  });
}

/* ========================================================
   RIGHT PANEL (NOW PLAYING + VISUALIZER / LYRICS / QUEUE)
   ======================================================== */
function toggleRightPanel(tab) {
  if (appState.rightPanelTab === tab) {
    appState.rightPanelTab = null;
  } else {
    appState.rightPanelTab = tab;
  }
  const open = Boolean(appState.rightPanelTab);
  dom.rightPanel.classList.toggle('hidden', !open);
  dom.workspaceGrid.classList.toggle('has-right-panel', open);

  document.getElementById('nowPlayingPanelBtn').classList.toggle('active', appState.rightPanelTab === 'now-playing');
  document.getElementById('lyricsPanelBtn').classList.toggle('active', appState.rightPanelTab === 'lyrics');
  document.getElementById('queuePanelBtn').classList.toggle('active', appState.rightPanelTab === 'queue');

  if (open) {
    renderRightPanel();
  } else if (visualizerRaf) {
    cancelAnimationFrame(visualizerRaf);
    visualizerRaf = null;
  }
}

function renderRightPanel() {
  if (visualizerRaf) {
    cancelAnimationFrame(visualizerRaf);
    visualizerRaf = null;
  }
  const track = resolveAnyTrack(appState.currentTrackId || ALBUMS[0].tracks[0].id);
  const tab = appState.rightPanelTab;

  if (tab === 'now-playing') {
    dom.rightPanelHeading.textContent = track.albumTitle;
    const nextTrackId = appState.queue[(appState.queueIndex + 1) % appState.queue.length];
    const nextTrack = resolveAnyTrack(nextTrackId);
    const artist = ARTISTS.find((a) => track.artistIds?.includes(a.id)) || ARTISTS[0];

    dom.rightPanelBody.innerHTML = `
      <img class="np-cover" src="${getTrackArtwork(track)}" alt="" />
      <div>
        <h3 class="np-meta-title">${escapeHtml(track.title)}</h3>
        <div class="np-meta-artist">${escapeHtml(track.artists)}</div>
      </div>
      <canvas class="visualizer-canvas" id="npVisualizerCanvas" width="274" height="76"></canvas>
      <div class="np-card">
        <h4>About the artist</h4>
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="${getArtistAvatar(artist)}" alt="" style="width:44px; height:44px; border-radius:50%; object-fit:cover;" />
          <div>
            <strong style="display:block;">${escapeHtml(artist.name)}</strong>
            <span style="font-size:12px; color:var(--text-subdued);">${escapeHtml(artist.monthlyListeners)} listeners</span>
          </div>
        </div>
        <p style="margin:0; font-size:12.5px; color:var(--text-subdued);">${escapeHtml(artist.bio)}</p>
      </div>
      ${
        nextTrack
          ? `
        <div class="np-card">
          <h4>Next in queue</h4>
          <div class="lib-item-row" style="padding:4px 0;" data-play-ids="${nextTrack.id}">
            <div class="lib-thumb"><img src="${getTrackArtwork(nextTrack)}" alt="" /></div>
            <div class="lib-meta">
              <div class="lib-title">${escapeHtml(nextTrack.title)}</div>
              <div class="lib-subtitle">${escapeHtml(nextTrack.artists)}</div>
            </div>
          </div>
        </div>`
          : ''
      }
    `;
    startVisualizerLoop();
  } else if (tab === 'lyrics') {
    dom.rightPanelHeading.textContent = 'Lyrics';
    const lines = track.lyrics || ['Instrumental vibes — enjoy the soundscape'];
    dom.rightPanelBody.innerHTML = `
      <div style="font-size:13px; color:var(--text-subdued);">${escapeHtml(track.title)} — ${escapeHtml(track.artists)}</div>
      <div class="lyrics-box" id="lyricsBox">
        ${lines.map((line, idx) => `<div class="lyrics-line" data-lyric-idx="${idx}">${escapeHtml(line)}</div>`).join('')}
      </div>
    `;
    updateLyricsHighlight(audio.currentTime, audio.duration);
  } else if (tab === 'queue') {
    dom.rightPanelHeading.textContent = 'Queue';
    const upcoming = appState.queue.slice(appState.queueIndex + 1, appState.queueIndex + 15);
    dom.rightPanelBody.innerHTML = `
      <div style="font-size:13px; font-weight:700; color:var(--text-subdued);">Now playing</div>
      <div class="lib-item-row active">
        <div class="lib-thumb"><img src="${getTrackArtwork(track)}" alt="" /></div>
        <div class="lib-meta">
          <div class="lib-title playing">${escapeHtml(track.title)}</div>
          <div class="lib-subtitle">${escapeHtml(track.artists)}</div>
        </div>
      </div>
      <div style="font-size:13px; font-weight:700; color:var(--text-subdued); margin-top:6px;">Next up</div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        ${upcoming
          .map((tid) => {
            const t = resolveAnyTrack(tid);
            if (!t) return '';
            return `
              <div class="lib-item-row" data-play-ids="${t.id}">
                <div class="lib-thumb"><img src="${getTrackArtwork(t)}" alt="" /></div>
                <div class="lib-meta">
                  <div class="lib-title">${escapeHtml(t.title)}</div>
                  <div class="lib-subtitle">${escapeHtml(t.artists)}</div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }
}

function updateLyricsHighlight(cur, dur) {
  const lines = document.querySelectorAll('#lyricsBox .lyrics-line');
  if (!lines.length || !dur) return;
  const activeIdx = Math.min(lines.length - 1, Math.floor((cur / dur) * lines.length));
  lines.forEach((el, idx) => el.classList.toggle('active', idx === activeIdx));
}

function startVisualizerLoop() {
  const canvas = document.getElementById('npVisualizerCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const bins = new Uint8Array(32);

  const draw = () => {
    if (appState.rightPanelTab !== 'now-playing') return;
    audio.getFrequencyData(bins);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barCount = 24;
    const gap = 4;
    const barW = (canvas.width - gap * (barCount - 1)) / barCount;

    for (let i = 0; i < barCount; i++) {
      const val = bins[i] || (appState.isPlaying ? 30 + Math.sin(performance.now() * 0.008 + i) * 20 : 12);
      const h = Math.max(4, (val / 255) * (canvas.height - 10));
      const x = i * (barW + gap);
      const y = canvas.height - h;

      const grad = ctx.createLinearGradient(0, y, 0, canvas.height);
      grad.addColorStop(0, '#3be477');
      grad.addColorStop(1, '#1db954');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 3);
      ctx.fill();
    }
    visualizerRaf = requestAnimationFrame(draw);
  };
  visualizerRaf = requestAnimationFrame(draw);
}

/* ========================================================
   CAROUSELS & INTERACTIVE SLIDERS
   ======================================================== */
function initCarousels() {
  document.querySelectorAll('.carousel-shell').forEach((shell) => {
    const row = shell.querySelector('.cards-row');
    const prevBtn = shell.querySelector('.carousel-arrow.prev');
    const nextBtn = shell.querySelector('.carousel-arrow.next');
    if (!row || !prevBtn || !nextBtn) return;

    const updateArrows = () => {
      prevBtn.classList.toggle('visible', row.scrollLeft > 12);
      nextBtn.classList.toggle('visible', row.scrollLeft + row.clientWidth < row.scrollWidth - 12);
    };

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.scrollBy({ left: -row.clientWidth * 0.78, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      row.scrollBy({ left: row.clientWidth * 0.78, behavior: 'smooth' });
    });
    row.addEventListener('scroll', updateArrows, { passive: true });
    requestAnimationFrame(updateArrows);
  });
}

function attachRangeSlider(trackEl, onChange) {
  let dragging = false;
  const computeRatio = (clientX) => {
    const rect = trackEl.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  trackEl.addEventListener('mousedown', (e) => {
    dragging = true;
    trackEl.classList.add('dragging');
    onChange(computeRatio(e.clientX));
  });
  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    onChange(computeRatio(e.clientX));
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    trackEl.classList.remove('dragging');
  });
}

/* ========================================================
   MODALS & CONTEXT MENU
   ======================================================== */
function openInfoModal(kind) {
  const copy = {
    premium: {
      title: 'Spotify Premium',
      body: 'Ad-free music listening, offline playback, and high-fidelity audio synthesis right in your browser.'
    },
    support: {
      title: 'Spotify Support',
      body: 'Shortcuts: Press Space to Play/Pause, Ctrl+K to Search, and click + on any song to save it to your Liked Songs.'
    },
    download: {
      title: 'Download Spotify',
      body: 'Enjoy seamless listening on Windows, macOS, iOS, and Android. You are currently running the interactive Web Player.'
    },
    install: {
      title: 'Install Spotify Web App',
      body: 'You can pin or install this page as a desktop app directly from your browser address bar for instant access.'
    }
  }[kind];

  if (!copy) return;
  dom.genericModalContent.innerHTML = `
    <h2>${escapeHtml(copy.title)}</h2>
    <p>${escapeHtml(copy.body)}</p>
    <button class="white-pill-btn" id="closeInfoConfirmBtn">Got it</button>
  `;
  dom.genericModalBackdrop.classList.remove('hidden');
  document.getElementById('closeInfoConfirmBtn')?.addEventListener('click', () => {
    dom.genericModalBackdrop.classList.add('hidden');
  });
}

function openTrackContextMenu(trackId, x, y) {
  const track = resolveAnyTrack(trackId);
  if (!track) return;
  const isLiked = persisted.likedTrackIds.includes(trackId);
  const playlistItems = persisted.playlists
    .map(
      (pl) => `<button class="context-item" data-ctx-add-pl="${pl.id}">Add to "${escapeHtml(pl.name)}"</button>`
    )
    .join('');

  dom.contextMenu.innerHTML = `
    <button class="context-item" data-ctx-action="queue">Add to queue</button>
    <button class="context-item" data-ctx-action="like">${isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}</button>
    <button class="context-item" data-ctx-action="new-pl">Add to new playlist</button>
    ${playlistItems}
    <button class="context-item" data-ctx-action="album">Go to ${track.albumSpec?.type || 'Album'}</button>
  `;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  dom.contextMenu.classList.remove('hidden');
  const rect = dom.contextMenu.getBoundingClientRect();
  dom.contextMenu.style.left = `${Math.min(x, vw - rect.width - 12)}px`;
  dom.contextMenu.style.top = `${Math.min(y, vh - rect.height - 12)}px`;

  dom.contextMenu.querySelectorAll('[data-ctx-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.ctxAction;
      if (act === 'queue') {
        appState.queue.splice(appState.queueIndex + 1, 0, trackId);
        showToast('Added to queue');
        if (appState.rightPanelTab === 'queue') renderRightPanel();
      } else if (act === 'like') {
        toggleLikeTrack(trackId);
      } else if (act === 'new-pl') {
        createPlaylist(null, trackId);
      } else if (act === 'album' && track.albumId) {
        navigate('album', track.albumId);
      }
      dom.contextMenu.classList.add('hidden');
    });
  });

  dom.contextMenu.querySelectorAll('[data-ctx-add-pl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addTrackToPlaylist(btn.dataset.ctxAddPl, trackId);
      dom.contextMenu.classList.add('hidden');
    });
  });
}

/* ========================================================
   EVENT DELEGATION & INITIALIZATION
   ======================================================== */
function bindEvents() {
  // Delegated clicks inside main view
  dom.viewRoot.addEventListener('click', (e) => {
    const playBtn = e.target.closest('.card-play-btn');
    if (playBtn) {
      e.stopPropagation();
      const ids = (playBtn.dataset.playIds || '').split(',').filter(Boolean);
      playCollection(ids, 0);
      return;
    }

    const heroBtn = e.target.closest('#heroPlayBtn');
    if (heroBtn) {
      const ids = (heroBtn.dataset.trackIds || '').split(',').filter(Boolean);
      playCollection(ids, 0);
      return;
    }

    const likeBtn = e.target.closest('[data-like-track]');
    if (likeBtn) {
      e.stopPropagation();
      toggleLikeTrack(likeBtn.dataset.likeTrack);
      return;
    }

    const menuBtn = e.target.closest('[data-track-menu]');
    if (menuBtn) {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      openTrackContextMenu(menuBtn.dataset.trackMenu, rect.left, rect.bottom + 6);
      return;
    }

    const trackRow = e.target.closest('.track-row');
    if (trackRow) {
      const tid = trackRow.dataset.trackId;
      const qids = (trackRow.dataset.queueIds || '').split(',').filter(Boolean);
      playTrackById(tid, qids);
      return;
    }

    const toggleSec = e.target.closest('[data-toggle-section]');
    if (toggleSec) {
      const key = toggleSec.dataset.toggleSection;
      appState.expandedSection = appState.expandedSection === key ? null : key;
      renderHomeView();
      initCarousels();
      return;
    }

    const chip = e.target.closest('[data-home-chip]');
    if (chip) {
      appState.homeChip = chip.dataset.homeChip;
      appState.expandedSection = null;
      renderHomeView();
      initCarousels();
      return;
    }

    const openArtist = e.target.closest('[data-open-artist]');
    if (openArtist) {
      navigate('artist', openArtist.dataset.openArtist);
      return;
    }

    const openAlbum = e.target.closest('[data-open-album]');
    if (openAlbum) {
      navigate('album', openAlbum.dataset.openAlbum);
      return;
    }

    const playOnly = e.target.closest('[data-play-card-only]');
    if (playOnly) {
      const ids = (playOnly.dataset.playCardOnly || '').split(',').filter(Boolean);
      playCollection(ids, 0);
    }
  });

  // Dynamic ambient backdrop hover effect
  dom.viewRoot.addEventListener('mouseover', (e) => {
    const accentCard = e.target.closest('[data-accent]');
    if (accentCard && appState.route.name === 'home') {
      setAmbientColor(accentCard.dataset.accent);
    }
  });

  // Sidebar navigation
  dom.sidebarBody.addEventListener('click', (e) => {
    const item = e.target.closest('[data-nav]');
    if (!item) return;
    navigate(item.dataset.nav, item.dataset.param || null);
  });

  dom.libraryFilters.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-lib-filter]');
    if (!chip) return;
    appState.libFilter = chip.dataset.libFilter;
    dom.libraryFilters.querySelectorAll('.filter-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.libFilter === appState.libFilter);
    });
    renderSidebar();
  });

  // Right panel quick play
  dom.rightPanelBody.addEventListener('click', (e) => {
    const item = e.target.closest('[data-play-ids]');
    if (item) {
      playTrackById(item.dataset.playIds);
    }
  });

  // Topbar & navigation
  dom.homeNavBtn.addEventListener('click', () => {
    appState.homeChip = 'All';
    navigate('home');
  });
  dom.brandHomeBtn.addEventListener('click', () => {
    appState.homeChip = 'All';
    navigate('home');
  });
  dom.browseBtn.addEventListener('click', () => navigate('browse'));

  dom.navBackBtn.addEventListener('click', () => {
    if (appState.historyIndex > 0) {
      appState.historyIndex--;
      const target = appState.history[appState.historyIndex];
      navigate(target.name, target.param, false);
    }
  });
  dom.navForwardBtn.addEventListener('click', () => {
    if (appState.historyIndex < appState.history.length - 1) {
      appState.historyIndex++;
      const target = appState.history[appState.historyIndex];
      navigate(target.name, target.param, false);
    }
  });

  // Live search
  dom.searchInput.addEventListener('input', () => {
    appState.searchQuery = dom.searchInput.value;
    dom.searchClearBtn.classList.toggle('hidden', !appState.searchQuery);
    if (appState.searchQuery.trim()) {
      if (appState.route.name !== 'search') {
        navigate('search');
      } else {
        renderSearchView();
      }
    } else if (appState.route.name === 'search') {
      navigate('browse');
    }
  });
  dom.searchClearBtn.addEventListener('click', () => {
    dom.searchInput.value = '';
    appState.searchQuery = '';
    dom.searchClearBtn.classList.add('hidden');
    navigate('home');
  });

  // Sidebar create playlist & language
  document.getElementById('sidebarCreateBtn').addEventListener('click', () => createPlaylist());
  document.getElementById('langBtn').addEventListener('click', () => {
    const langs = ['English', 'हिन्दी', 'Español', 'Français'];
    const idx = (langs.indexOf(persisted.language) + 1) % langs.length;
    persisted.language = langs[idx];
    saveState();
    document.getElementById('currentLangLabel').textContent = persisted.language;
    showToast(`Language set to ${persisted.language}`);
  });

  // Topbar info links
  document.querySelectorAll('[data-info]').forEach((btn) => {
    btn.addEventListener('click', () => openInfoModal(btn.dataset.info));
  });

  // Auth triggers
  document.getElementById('openSignupBtn').addEventListener('click', () => openAuthModal('signup'));
  document.getElementById('bannerSignupBtn').addEventListener('click', () => openAuthModal('signup'));
  document.getElementById('openLoginBtn').addEventListener('click', () => openAuthModal('login'));
  document.getElementById('closeAuthModalBtn').addEventListener('click', () => dom.authModalBackdrop.classList.add('hidden'));
  document.getElementById('closeGenericModalBtn').addEventListener('click', () => dom.genericModalBackdrop.classList.add('hidden'));

  dom.authSwitchModeBtn.addEventListener('click', () => {
    appState.authMode = appState.authMode === 'signup' ? 'login' : 'signup';
    appState.authStep = 1;
    dom.authErrorMsg.classList.add('hidden');
    updateAuthModalFields();
  });

  dom.authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = dom.authEmailInput.value.trim();
    if (!email || !email.includes('@')) {
      dom.authErrorMsg.textContent = 'Please enter a valid email address.';
      dom.authErrorMsg.classList.remove('hidden');
      return;
    }
    dom.authErrorMsg.classList.add('hidden');

    if (appState.authMode === 'signup' && appState.authStep === 1) {
      appState.authStep = 2;
      updateAuthModalFields();
      dom.authNameInput.focus();
      return;
    }

    const password = dom.authPasswordInput.value;
    if (password.length < 4) {
      dom.authErrorMsg.textContent = 'Password must be at least 4 characters.';
      dom.authErrorMsg.classList.remove('hidden');
      return;
    }

    const displayName =
      appState.authMode === 'signup'
        ? dom.authNameInput.value.trim() || email.split('@')[0]
        : email.split('@')[0];
    completeAuth(displayName, email);
  });

  document.querySelectorAll('.provider-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.provider;
      completeAuth(`${provider} Listener`, `listener@${provider.toLowerCase().replace(/\s+/g, '')}.com`);
    });
  });

  // User dropdown
  document.getElementById('userAvatarBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    dom.userDropdown.classList.toggle('hidden');
  });
  document.getElementById('profileLikedBtn').addEventListener('click', () => {
    dom.userDropdown.classList.add('hidden');
    navigate('liked');
  });
  document.getElementById('profileCreatePlaylistBtn').addEventListener('click', () => {
    dom.userDropdown.classList.add('hidden');
    createPlaylist();
  });
  document.getElementById('logoutBtn').addEventListener('click', () => {
    dom.userDropdown.classList.add('hidden');
    persisted.user = null;
    saveState();
    syncAuthUI();
    showToast('Logged out');
  });

  // Player Bar Controls
  dom.mainPlayPauseBtn.addEventListener('click', () => {
    if (!appState.currentTrackId) {
      playTrackById(ALBUMS[0].tracks[0].id);
    } else {
      audio.togglePlay();
    }
  });
  document.getElementById('nextBtn').addEventListener('click', () => playNext(false));
  document.getElementById('prevBtn').addEventListener('click', () => playPrev());

  dom.shuffleBtn.addEventListener('click', () => {
    persisted.shuffle = !persisted.shuffle;
    saveState();
    syncPlayUI();
    showToast(persisted.shuffle ? 'Shuffle on' : 'Shuffle off');
  });

  dom.repeatBtn.addEventListener('click', () => {
    const order = ['off', 'all', 'one'];
    persisted.repeat = order[(order.indexOf(persisted.repeat) + 1) % order.length];
    saveState();
    syncPlayUI();
    const label = persisted.repeat === 'off' ? 'Repeat off' : persisted.repeat === 'all' ? 'Repeat all' : 'Repeat one';
    showToast(label);
  });

  dom.playerLikeBtn.addEventListener('click', () => {
    if (appState.currentTrackId) toggleLikeTrack(appState.currentTrackId);
  });
  dom.playerTrackTitle.addEventListener('click', () => {
    const t = resolveAnyTrack(appState.currentTrackId);
    if (t?.albumId) navigate('album', t.albumId);
  });
  dom.playerTrackArtist.addEventListener('click', () => {
    const t = resolveAnyTrack(appState.currentTrackId);
    if (t?.artistIds?.[0]) navigate('artist', t.artistIds[0]);
  });
  document.getElementById('playerCoverWrap').addEventListener('click', () => toggleRightPanel('now-playing'));

  // Progress & Volume Sliders
  attachRangeSlider(dom.progressBar, (ratio) => {
    audio.seek(ratio * audio.duration);
  });
  attachRangeSlider(dom.volumeBar, (ratio) => {
    persisted.volume = ratio;
    audio.setMuted(false);
    audio.setVolume(ratio);
    saveState();
    updateVolumeUI();
  });

  dom.muteBtn.addEventListener('click', () => {
    audio.setMuted(!audio.muted);
    updateVolumeUI();
  });

  // Right Panel toggles
  document.getElementById('nowPlayingPanelBtn').addEventListener('click', () => toggleRightPanel('now-playing'));
  document.getElementById('toggleVisualizerTopBtn').addEventListener('click', () => toggleRightPanel('now-playing'));
  document.getElementById('lyricsPanelBtn').addEventListener('click', () => toggleRightPanel('lyrics'));
  document.getElementById('queuePanelBtn').addEventListener('click', () => toggleRightPanel('queue'));
  document.getElementById('closeRightPanelBtn').addEventListener('click', () => {
    if (appState.rightPanelTab) toggleRightPanel(appState.rightPanelTab);
  });

  document.getElementById('bannerRestoreBtn').addEventListener('click', () => {
    if (!persisted.user) {
      appState.playerBarActive = false;
      updateBottomDock();
    } else {
      toggleRightPanel('now-playing');
    }
  });

  // Close menus on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu-wrap')) {
      dom.userDropdown.classList.add('hidden');
    }
    if (!e.target.closest('#contextMenu') && !e.target.closest('[data-track-menu]')) {
      dom.contextMenu.classList.add('hidden');
    }
    if (e.target === dom.authModalBackdrop) {
      dom.authModalBackdrop.classList.add('hidden');
    }
    if (e.target === dom.genericModalBackdrop) {
      dom.genericModalBackdrop.classList.add('hidden');
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement?.tagName;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dom.searchInput.focus();
      return;
    }
    if (e.key === 'Escape') {
      dom.authModalBackdrop.classList.add('hidden');
      dom.genericModalBackdrop.classList.add('hidden');
      dom.contextMenu.classList.add('hidden');
      return;
    }
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (!appState.currentTrackId) {
        playTrackById(ALBUMS[0].tracks[0].id);
      } else {
        audio.togglePlay();
      }
    }
  });
}

function updateVolumeUI() {
  const effective = audio.muted ? 0 : persisted.volume;
  const pct = Math.round(effective * 100);
  dom.volumeFill.style.width = `${pct}%`;
  dom.volumeThumb.style.left = `${pct}%`;
  dom.volumeIconHigh.classList.toggle('hidden', effective === 0);
  dom.volumeIconMuted.classList.toggle('hidden', effective > 0);
}

function init() {
  audio.setVolume(persisted.volume);
  updateVolumeUI();
  document.getElementById('currentLangLabel').textContent = persisted.language;
  bindEvents();
  syncAuthUI();
  navigate('home', null, true);
}

init();
