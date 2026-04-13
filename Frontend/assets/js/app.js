// ─── APP STATE ───────────────────────────────────────────────────────────────
var queue = JSON.parse(localStorage.getItem('napster_queue') || '[]');
var queueIndex = -1;
var favourites = JSON.parse(localStorage.getItem('napster_favs') || '{}');
var history_list = JSON.parse(localStorage.getItem('napster_history') || '[]');
var appSettings = JSON.parse(localStorage.getItem('napster_settings') || '{}');
var autoplay = appSettings.autoplay !== undefined ? appSettings.autoplay : true;
var shuffle = !!appSettings.shuffle;
var repeat = !!appSettings.repeat;
var focusMode = !!appSettings.focusMode;
var recentSearches = JSON.parse(localStorage.getItem('napster_recent_searches') || '[]');
var sleepTimerId = null;
var currentSongId = null;
var DOWNLOAD_API = "https://openmp3compiler.astudy.org";

function enterApp() {
  var landing = document.getElementById('landing-screen');
  var app = document.getElementById('main-app');
  if (landing) landing.style.display = 'none';
  if (app) app.style.display = '';
  if (typeof loadNewReleases === 'function') loadNewReleases(true);
}

function saveSettings() {
  appSettings.autoplay = autoplay;
  appSettings.shuffle = shuffle;
  appSettings.repeat = repeat;
  appSettings.focusMode = focusMode;
  appSettings.bitrate = document.getElementById('saavn-bitrate').value;
  appSettings.volume = document.getElementById('volume-slider').value;
  appSettings.playbackSpeed = document.getElementById('playback-speed').value;
  appSettings.sortMode = document.getElementById('sort-results').value;
  localStorage.setItem('napster_settings', JSON.stringify(appSettings));
}
function persistQueue() {
  localStorage.setItem('napster_queue', JSON.stringify(queue.slice(0, 200)));
}

// ─── TABS ────────────────────────────────────────────────────────────────────
function switchTab(tab) {
  ['search','favourites','history'].forEach(t => {
    document.getElementById('tab-'+t).style.display = t === tab ? '' : 'none';
  });
  document.querySelectorAll('.nav-tab').forEach((el, i) => {
    el.classList.toggle('active', ['search','favourites','history'][i] === tab);
  });
  if (tab === 'favourites') renderFavourites();
  if (tab === 'history') renderHistory();
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function showToast(msg) {
  var wrap = document.getElementById('toast-wrap');
  var t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  wrap.appendChild(t);
  requestAnimationFrame(() => { t.classList.add('show'); });
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 350); }, 2200);
}

// ─── PANELS ──────────────────────────────────────────────────────────────────
function toggleQueue() {
  var p = document.getElementById('queue-panel');
  var dl = document.getElementById('dl-panel');
  var ov = document.getElementById('panel-overlay');
  dl.classList.remove('open');
  var open = p.classList.toggle('open');
  ov.classList.toggle('show', open);
}
function toggleDlPanel() {
  var p = document.getElementById('dl-panel');
  var qp = document.getElementById('queue-panel');
  var ov = document.getElementById('panel-overlay');
  qp.classList.remove('open');
  var open = p.classList.toggle('open');
  ov.classList.toggle('show', open);
}
function closePanels() {
  document.getElementById('queue-panel').classList.remove('open');
  document.getElementById('dl-panel').classList.remove('open');
  document.getElementById('panel-overlay').classList.remove('show');
}

// ─── QUEUE ───────────────────────────────────────────────────────────────────
function addToQueue(songId) {
  if (!results_objects[songId]) return;
  queue.push(songId);
  persistQueue();
  renderQueue();
  updateQueueBadge();
  showToast('Added to queue');
}
function clearQueue() { queue = []; queueIndex = -1; persistQueue(); renderQueue(); updateQueueBadge(); showToast('Queue cleared'); }
function removeFromQueue(idx) { queue.splice(idx,1); persistQueue(); renderQueue(); updateQueueBadge(); }
function renderQueue() {
  var list = document.getElementById('queue-list');
  document.getElementById('queue-count').textContent = queue.length ? '('+queue.length+')' : '';
  if (!queue.length) { list.innerHTML = '<div class="queue-empty">Queue is empty</div>'; return; }
  var markup = queue.map((id,i) => {
    var t = results_objects[id] && results_objects[id].track;
    if (!t) return '';
    return `<div class="queue-item${i===queueIndex?' playing-now':''}" onclick="playFromQueue(${i})">
      <img src="${t.image[1].link}" loading="lazy">
      <div class="queue-item-info">
        <div class="qi-name">${t.name}</div>
        <div class="qi-artist">${t.primaryArtists||''}</div>
      </div>
      <button class="queue-remove" onclick="event.stopPropagation();removeFromQueue(${i})">✕</button>
    </div>`;
  }).join('');
  list.innerHTML = markup || '<div class="queue-empty">Queue saved. Play a search result to load details.</div>';
}
function updateQueueBadge() {
  var b = document.getElementById('queue-badge');
  if (queue.length) { b.style.display='flex'; b.textContent=queue.length; }
  else { b.style.display='none'; }
}
function playFromQueue(idx) {
  queueIndex = idx;
  var id = queue[idx];
  if (!id || !results_objects[id]) return;
  var t = results_objects[id].track;
  var bitrate_i = document.getElementById('saavn-bitrate').value;
  if (t.downloadUrl) PlayAudio(t.downloadUrl[bitrate_i].link, id);
  renderQueue();
}
function nextSong() {
  if (shuffle && queue.length > 1) {
    var r;
    do { r = Math.floor(Math.random()*queue.length); } while(r===queueIndex && queue.length>1);
    playFromQueue(r);
  } else if (queueIndex < queue.length - 1) {
    playFromQueue(queueIndex + 1);
  } else if (repeat && queue.length) {
    playFromQueue(0);
  }
}
function prevSong() {
  if (queueIndex > 0) playFromQueue(queueIndex - 1);
}

// ─── AUTOPLAY (song ended) ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('player').addEventListener('ended', function() {
    if (repeat) { this.play(); return; }
    if (autoplay && queue.length) nextSong();
  });
});

// ─── PLAY/PAUSE ──────────────────────────────────────────────────────────────
function togglePlayPause() {
  var audio = document.getElementById('player');
  var btn = document.getElementById('play-pause-btn');
  if (audio.paused) { audio.play(); btn.textContent='⏸'; }
  else { audio.pause(); btn.textContent='▶'; }
}

// ─── CONTROLS ────────────────────────────────────────────────────────────────
function toggleAutoplay() {
  autoplay = !autoplay;
  document.getElementById('btn-autoplay').classList.toggle('active', autoplay);
  saveSettings();
  showToast(autoplay ? 'Autoplay on' : 'Autoplay off');
}
function toggleShuffle() {
  shuffle = !shuffle;
  document.getElementById('btn-shuffle').classList.toggle('active', shuffle);
  saveSettings();
  showToast(shuffle ? 'Shuffle on' : 'Shuffle off');
}
function toggleRepeat() {
  repeat = !repeat;
  document.getElementById('btn-repeat').classList.toggle('active', repeat);
  saveSettings();
  showToast(repeat ? 'Repeat on' : 'Repeat off');
}

function toggleFocusMode() {
  focusMode = !focusMode;
  document.body.classList.toggle('focus-mode', focusMode);
  document.getElementById('btn-focus-mode').classList.toggle('active', focusMode);
  saveSettings();
  showToast(focusMode ? 'Focus mode on' : 'Focus mode off');
}

function clearSearchInput() {
  var box = document.getElementById('saavn-search-box');
  box.value = '';
  box.focus();
  document.getElementById('suggestions-box').style.display='none';
}

function updateRecentSearches(term) {
  var q = (term || '').trim();
  if (!q) return;
  recentSearches = recentSearches.filter(s => s.toLowerCase() !== q.toLowerCase());
  recentSearches.unshift(q);
  if (recentSearches.length > 8) recentSearches = recentSearches.slice(0, 8);
  localStorage.setItem('napster_recent_searches', JSON.stringify(recentSearches));
  renderRecentSearches();
}

function renderRecentSearches() {
  var wrap = document.getElementById('recent-searches');
  if (!wrap) return;
  wrap.innerHTML = recentSearches.map(function(q){
    return '<button class="recent-chip" onclick="runRecentSearch('+JSON.stringify(q)+')">'+q+'</button>';
  }).join('');
}

function runRecentSearch(query) {
  doSaavnSearch(encodeURIComponent(query));
}

function saveCurrentSearch() {
  var query = document.getElementById('saavn-search-box').value.trim();
  if (!query) { showToast('Type a search first'); return; }
  updateRecentSearches(query);
  showToast('Search saved');
}

function startVoiceSearch() {
  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('Voice search not supported in this browser');
    return;
  }
  var btn = document.getElementById('btn-voice-search');
  var recog = new SpeechRecognition();
  recog.lang = 'en-IN';
  recog.interimResults = false;
  recog.maxAlternatives = 1;
  btn.disabled = true;
  btn.textContent = '●';
  showToast('Listening...');
  recog.onresult = function(evt) {
    var transcript = evt.results[0][0].transcript || '';
    document.getElementById('saavn-search-box').value = transcript;
    doSaavnSearch(encodeURIComponent(transcript));
  };
  recog.onerror = function() { showToast('Could not capture voice'); };
  recog.onend = function() {
    btn.disabled = false;
    btn.textContent = '🎙';
  };
  recog.start();
}

function setSleepTimer(minutes) {
  if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
  if (!minutes) {
    showToast('Sleep timer off');
    return;
  }
  sleepTimerId = setTimeout(function() {
    var audio = document.getElementById('player');
    audio.pause();
    document.getElementById('play-pause-btn').textContent = '▶';
    showToast('Sleep timer ended');
    sleepTimerId = null;
    document.getElementById('sleep-timer').value = '0';
  }, minutes * 60 * 1000);
  showToast('Sleep timer set for ' + minutes + ' min');
}

function toggleMute() {
  var audio = document.getElementById('player');
  audio.muted = !audio.muted;
  document.getElementById('mute-btn').textContent = audio.muted ? '🔇' : '🔊';
}

window.getSortMode = function() {
  var sortSel = document.getElementById('sort-results');
  return sortSel ? sortSel.value : 'relevance';
};

// ─── FAVOURITES ──────────────────────────────────────────────────────────────
function toggleFav(songId) {
  if (!results_objects[songId]) return;
  if (favourites[songId]) {
    delete favourites[songId];
    showToast('Removed from favourites');
  } else {
    favourites[songId] = results_objects[songId];
    showToast('❤️ Added to favourites');
  }
  localStorage.setItem('napster_favs', JSON.stringify(favourites));
  var btn = document.querySelector('[data-fav="'+songId+'"]');
  if (btn) btn.classList.toggle('active', !!favourites[songId]);
}
function renderFavourites() {
  var container = document.getElementById('fav-results');
  var ids = Object.keys(favourites);
  if (!ids.length) { container.innerHTML='<div class="fav-empty"><span>❤️</span>No favourites yet.<br>Tap the heart on any song!</div>'; return; }
  // inject into results_objects so playaudio works
  ids.forEach(id => { if (!results_objects[id]) results_objects[id] = favourites[id]; });
  container.innerHTML = ids.map(id => buildSongCard(favourites[id].track, id)).join('');
}

// ─── HISTORY ─────────────────────────────────────────────────────────────────
function addToHistory(songId) {
  if (!results_objects[songId]) return;
  history_list = history_list.filter(x=>x!==songId);
  history_list.unshift(songId);
  if (history_list.length > 50) history_list.pop();
  localStorage.setItem('napster_history', JSON.stringify(history_list));
}
function renderHistory() {
  var container = document.getElementById('history-results');
  var ids = history_list.filter(id => results_objects[id]);
  if (!ids.length) { container.innerHTML='<div class="fav-empty" style="grid-column:1/-1"><span>🕐</span>No history yet.<br>Play some songs!</div>'; return; }
  container.innerHTML = ids.map(id => buildSongCard(results_objects[id].track, id)).join('');
}

// ─── SONG CARD BUILDER ───────────────────────────────────────────────────────
function buildSongCard(track, song_id) {
  var bitrate_i = document.getElementById('saavn-bitrate').value;
  if (!track.downloadUrl) return '';
  var download_url = track.downloadUrl[bitrate_i].link;
  var song_name = TextAbstract(track.name,28);
  var album_name = track.album.name === track.name ? '' : TextAbstract(track.album.name,22);
  var song_artist = TextAbstract(track.primaryArtists||'',32);
  var song_image = track.image[1].link;
  var year = track.year || '';
  var dur = new Date(null); dur.setSeconds(track.duration);
  var play_time = dur.toISOString().substr(11,8).replace(/^00:/,'').replace(/^0/,'');
  var isFav = !!favourites[song_id];
  return `<div class="song-container${currentSongId===song_id?' playing':''}" id="card-${song_id}">
    <div class="song-inner">
      <div class="song-cover-wrap">
        <img id="${song_id}-i" src="${song_image}" loading="lazy">
        <div class="song-play-overlay" onclick='PlayAudio("${download_url}","${song_id}")'>▶</div>
      </div>
      <div class="song-info">
        <div class="song-title" id="${song_id}-n">${song_name}</div>
        <div class="song-artist" id="${song_id}-ar">${song_artist}</div>
        ${album_name ? `<div class="song-album" id="${song_id}-a">${album_name}</div>` : `<div id="${song_id}-a" style="display:none">${track.album.name}</div>`}
        <div class="song-meta">
          <span class="song-year">${year}</span>
          <span class="song-duration">${play_time}</span>
        </div>
        <div class="song-actions">
          <button class="song-btn btn-play" onclick='PlayAudio("${download_url}","${song_id}")'>▶ Play</button>
          <button class="song-btn btn-queue" onclick='addToQueue("${song_id}")' title="Add to queue">+Q</button>
          <button class="song-btn btn-fav${isFav?' active':''}" data-fav="${song_id}" onclick='toggleFav("${song_id}")' title="Favourite">♥</button>
          <button class="song-btn btn-dl" onclick='AddDownload("${song_id}")' title="Download">⬇</button>
        </div>
      </div>
    </div>
  </div>`;
}

// ─── SUGGESTIONS (typeahead) ──────────────────────────────────────────────────
var suggestTimeout;
var SUGGESTIONS = ['Arijit Singh','Atif Aslam','Taylor Swift','The Weeknd','Ed Sheeran','Jubin Nautiyal','Armaan Malik','Pritam','Yo Yo Honey Singh','Badshah','Neha Kakkar','Darshan Raval','Billie Eilish','Drake','Justin Bieber','Imagine Dragons','Coldplay','Dua Lipa','Post Malone','Shreya Ghoshal','KK','Mohit Chauhan','Sonu Nigam','Sunidhi Chauhan','Diljit Dosanjh','Guru Randhawa','Harrdy Sandhu','Tony Kakkar'];
document.addEventListener('DOMContentLoaded', function() {
  var box = document.getElementById('saavn-search-box');
  var sugg = document.getElementById('suggestions-box');
  box.addEventListener('input', function() {
    clearTimeout(suggestTimeout);
    var val = this.value.trim().toLowerCase();
    if (!val) { sugg.style.display='none'; return; }
    suggestTimeout = setTimeout(() => {
      var matches = SUGGESTIONS.filter(s => s.toLowerCase().startsWith(val)).slice(0,6);
      if (!matches.length) { sugg.style.display='none'; return; }
      sugg.innerHTML = matches.map(m=>`<div class="suggestion-item" onclick="pickSuggestion('${m}')">${m}</div>`).join('');
      sugg.style.display='block';
    }, 180);
  });
  box.addEventListener('keydown', function(e) {
    if (e.key==='Enter') { sugg.style.display='none'; SaavnSearch(); }
    if (e.key==='Escape') sugg.style.display='none';
  });
  document.addEventListener('click', function(e) { if (!e.target.closest('.search-parent')) sugg.style.display='none'; });
});
function pickSuggestion(val) {
  document.getElementById('saavn-search-box').value = val;
  document.getElementById('suggestions-box').style.display='none';
  doSaavnSearch(val);
}

// ─── OVERRIDE PlayAudio to hook in history + eq + card highlight ─────────────
var _origPlayAudio = PlayAudio;
PlayAudio = function(audio_url, song_id) {
  // remove old playing highlight
  if (currentSongId) {
    var old = document.getElementById('card-'+currentSongId);
    if (old) old.classList.remove('playing');
  }
  currentSongId = song_id;
  _origPlayAudio(audio_url, song_id);
  // highlight new
  var card = document.getElementById('card-'+song_id);
  if (card) card.classList.add('playing');
  // eq + header
  document.getElementById('eq-display').style.display='flex';
  document.getElementById('header-song-name').textContent = document.getElementById(song_id+'-n').textContent;
  // history
  addToHistory(song_id);
  // queue index sync
  var qi = queue.indexOf(song_id);
  if (qi !== -1) { queueIndex = qi; renderQueue(); }
  // play/pause btn
  document.getElementById('play-pause-btn').textContent='⏸';
  document.getElementById('player').playbackRate = parseFloat(document.getElementById('playback-speed').value || '1');
  // audio ended listener
  document.getElementById('player').onended = function() {
    if (repeat) { this.play(); return; }
    if (autoplay && queue.length) nextSong();
  };
};

// ─── QUICK SEARCH TAGS ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var buttonTitles = ['2024','English Songs','Edward Maya','Zack Knight','Akcent','Arijit Singh','Enrique Iglesias','Pitbull','Imran Khan','DJ Snake','Darshan Raval','Jubin Nautiyal','Armaan Malik','Old Songs','Adele','Billie Eilish','Imagine Dragons','Ed Sheeran','Neha Kakkar','Badshah','Atif Aslam','Guru Randhawa','Shreya Ghoshal','Tony Kakkar','Harrdy Sandhu','Diljit Dosanjh','Sonu Nigam','Kanika Kapoor','Taylor Swift','Sia','Halsey','The Chainsmokers','Drake','Justin Bieber','Beyonce','The Weeknd','Rihanna','Lady Gaga','Michael Jackson','Coldplay'];
  var container = document.getElementById('tags-container');
  buttonTitles.forEach(title => {
    var btn = document.createElement('button');
    btn.className = 'search-toggle';
    btn.textContent = title;
    btn.onclick = () => doSaavnSearch(title);
    container.appendChild(btn);
  });
});

// ─── KEYBOARD SHORTCUTS ──────────────────────────────────────────────────────
document.addEventListener('keydown', function(e) {
  var tag = document.activeElement.tagName;
  if (e.ctrlKey && e.key.toLowerCase()==='k') {
    e.preventDefault();
    document.getElementById('saavn-search-box').focus();
    return;
  }
  if (tag==='INPUT' || tag==='SELECT') return;
  if (e.code==='Space') { e.preventDefault(); togglePlayPause(); }
  if (e.code==='ArrowRight') nextSong();
  if (e.code==='ArrowLeft') prevSong();
  if (e.key.toLowerCase()==='m') toggleMute();
});

// ─── INIT SETTINGS ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var audio = document.getElementById('player');
  var volumeSlider = document.getElementById('volume-slider');
  var speedSel = document.getElementById('playback-speed');
  var sleepSel = document.getElementById('sleep-timer');
  var bitrateSel = document.getElementById('saavn-bitrate');
  var sortSel = document.getElementById('sort-results');

  document.getElementById('btn-autoplay').classList.toggle('active', autoplay);
  document.getElementById('btn-shuffle').classList.toggle('active', shuffle);
  document.getElementById('btn-repeat').classList.toggle('active', repeat);
  document.getElementById('btn-focus-mode').classList.toggle('active', focusMode);
  document.body.classList.toggle('focus-mode', focusMode);

  if (appSettings.bitrate) bitrateSel.value = appSettings.bitrate;
  if (appSettings.playbackSpeed) speedSel.value = appSettings.playbackSpeed;
  if (appSettings.sortMode) sortSel.value = appSettings.sortMode;
  volumeSlider.value = appSettings.volume || 85;
  audio.volume = parseInt(volumeSlider.value, 10) / 100;
  audio.playbackRate = parseFloat(speedSel.value || '1');

  volumeSlider.addEventListener('input', function() {
    audio.volume = parseInt(this.value, 10) / 100;
    if (audio.muted && audio.volume > 0) audio.muted = false;
    document.getElementById('mute-btn').textContent = audio.muted ? '🔇' : '🔊';
    saveSettings();
  });

  speedSel.addEventListener('change', function() {
    audio.playbackRate = parseFloat(this.value || '1');
    saveSettings();
    showToast('Playback speed: ' + this.value + 'x');
  });

  sleepSel.addEventListener('change', function() {
    var min = parseInt(this.value, 10);
    setSleepTimer(min);
  });

  bitrateSel.addEventListener('change', saveSettings);
  sortSel.addEventListener('change', function() {
    saveSettings();
    if (typeof refreshCurrentSearch === 'function') refreshCurrentSearch();
  });

  renderRecentSearches();
  renderQueue();
  updateQueueBadge();
});
