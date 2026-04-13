var results_container = document.querySelector("#saavn-results");
var results_objects = {};
var lastSearch = '';
var page_index = 1;
var newReleaseLoaded = false;
var currentReleaseFilter = 'all';
const searchUrl = "https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=";

function getNewReleaseQueries(filter) {
  var year = new Date().getFullYear();
  var queryMap = {
    all: [
      "new release songs " + year,
      "latest hindi songs " + year,
      "latest english songs " + year,
      "latest punjabi songs " + year,
      "trending songs " + year
    ],
    hindi: [
      "latest hindi songs " + year,
      "new hindi songs " + year,
      "bollywood new songs " + year
    ],
    english: [
      "latest english songs " + year,
      "new english pop songs " + year,
      "billboard top songs " + year
    ],
    punjabi: [
      "latest punjabi songs " + year,
      "new punjabi songs " + year,
      "punjabi trending songs " + year
    ],
    tamil: [
      "latest tamil songs " + year,
      "new tamil songs " + year,
      "tamil hit songs " + year
    ]
  };
  return queryMap[filter] || queryMap.all;
}

function setReleaseFilter(filter, btn) {
  currentReleaseFilter = filter;
  document.querySelectorAll('.release-filter-btn').forEach(function(el) {
    el.classList.remove('active');
  });
  if (btn) btn.classList.add('active');
  loadNewReleases(true);
}

function buildReleaseCard(track, song_id) {
  var bitrate_i = document.getElementById('saavn-bitrate').value;
  var dl = track.downloadUrl && track.downloadUrl[bitrate_i] ? track.downloadUrl[bitrate_i].link : '';
  if (!dl) return '';
  return `<article class="new-release-card">
    <img src="${track.image[1].link}" loading="lazy" alt="${track.name}">
    <div class="new-release-info">
      <div class="new-release-name">${TextAbstract(track.name, 22)}</div>
      <div class="new-release-artist">${TextAbstract(track.primaryArtists || '', 24)}</div>
      <div class="new-release-actions">
        <button class="release-btn play" onclick='PlayAudio("${dl}","${song_id}")'>Play</button>
        <button class="release-btn queue" onclick='addToQueue("${song_id}")'>+Queue</button>
      </div>
    </div>
  </article>`;
}

async function loadNewReleases(force) {
  var wrap = document.getElementById('new-release-list');
  if (!wrap) return;
  if (newReleaseLoaded && !force) return;
  wrap.innerHTML = '<span class="loader">LOADING NEW RELEASES…</span>';
  try {
    var queries = getNewReleaseQueries(currentReleaseFilter);
    var requests = queries.map(function(q) {
      var finalQ = encodeURIComponent(q) + '&limit=10&page=1';
      return fetch(searchUrl + finalQ).then(function(r){ return r.json(); });
    });
    var responses = await Promise.allSettled(requests);
    var byId = {};
    responses.forEach(function(res) {
      if (res.status !== 'fulfilled' || !res.value || !res.value.data) return;
      var tracks = res.value.data.results || [];
      tracks.forEach(function(track) {
        if (!track.downloadUrl || !track.id) return;
        if (!byId[track.id]) byId[track.id] = track;
      });
    });
    var finalTracks = Object.values(byId)
      .sort(function(a, b) {
        return parseInt(b.year || '0', 10) - parseInt(a.year || '0', 10);
      })
      .slice(0, 18);
    if (!finalTracks.length) {
      wrap.innerHTML = '<p style="color:var(--text-muted)">No fresh releases available right now.</p>';
      return;
    }
    finalTracks.forEach(function(track) {
      results_objects[track.id] = { track: track };
    });
    wrap.innerHTML = finalTracks.map(function(track) {
      return buildReleaseCard(track, track.id);
    }).join('');
    newReleaseLoaded = true;
  } catch (e) {
    wrap.innerHTML = '<p style="color:#f87171">Could not load new releases.</p>';
  }
}

function SaavnSearch() {
  event && event.preventDefault();
  var query = document.querySelector("#saavn-search-box").value.trim();
  query = encodeURIComponent(query);
  if (query.length > 0) window.location.hash = query;
}

function nextPage() {
  var query = document.querySelector("#saavn-search-box").value.trim();
  if (!query) query = lastSearch;
  query = encodeURIComponent(query);
  doSaavnSearch(query, 0, true);
}

async function doSaavnSearch(query, notScroll, page) {
  window.location.hash = query;
  document.querySelector("#saavn-search-box").value = decodeURIComponent(query);
  if (!query) return 0;
  results_container.innerHTML = '<span class="loader">SEARCHING…</span>';
  var q = query + "&limit=40";
  if (page) { page_index++; q += "&page=" + page_index; }
  else { q += "&page=1"; page_index = 1; }
  try {
    var response = await fetch(searchUrl + q);
    var json = await response.json();
    if (response.status !== 200) { results_container.innerHTML = `<span style="color:#f87171;padding:20px;display:block">Error: ${json.message}</span>`; return 0; }
    var tracks = json.data.results;
    tracks = sortTracks(tracks || []);
    if (!tracks || !tracks.length) { results_container.innerHTML = '<p style="color:var(--text-muted);padding:40px;text-align:center">No results found. Try another query.</p>'; return; }
    lastSearch = decodeURI(window.location.hash.substring(1));
    if (!page && typeof updateRecentSearches === 'function') {
      updateRecentSearches(decodeURIComponent(query));
    }
    var cards = [];
    for (var track of tracks) {
      if (!track.downloadUrl) continue;
      var sid = track.id;
      results_objects[sid] = { track: track };
      cards.push(buildSongCard(track, sid));
    }
    if (page) {
      results_container.innerHTML += cards.join('');
    } else {
      results_container.innerHTML = '<div class="results-label">Results for "' + decodeURIComponent(query) + '"</div>' + cards.join('');
    }
    if (!notScroll) results_container.scrollIntoView({ behavior: 'smooth' });
  } catch(e) {
    results_container.innerHTML = `<span style="color:#f87171;padding:20px;display:block">Error: ${e.message}<br>API may be down.</span>`;
  }
}

function sortTracks(tracks) {
  var mode = (typeof getSortMode === 'function') ? getSortMode() : 'relevance';
  if (mode === 'relevance') return tracks;
  var clone = tracks.slice();
  if (mode === 'name') {
    clone.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }
  if (mode === 'duration-asc') {
    clone.sort((a, b) => (a.duration || 0) - (b.duration || 0));
  }
  if (mode === 'duration-desc') {
    clone.sort((a, b) => (b.duration || 0) - (a.duration || 0));
  }
  if (mode === 'year-desc') {
    clone.sort((a, b) => parseInt(b.year || '0', 10) - parseInt(a.year || '0', 10));
  }
  return clone;
}

function refreshCurrentSearch() {
  var query = document.querySelector("#saavn-search-box").value.trim() || lastSearch;
  if (!query) return;
  doSaavnSearch(encodeURIComponent(query), 1);
}

// init
if (window.location.hash) {
  doSaavnSearch(window.location.hash.substring(1));
} else {
  doSaavnSearch('new release songs', 1);
}

document.addEventListener('DOMContentLoaded', function() {
  loadNewReleases();
});

window.onhashchange = function() { doSaavnSearch(window.location.hash.substring(1)); };
document.getElementById("loadmore").addEventListener('click', nextPage);
document.getElementById('saavn-bitrate').addEventListener('change', function() {
  if (lastSearch) doSaavnSearch(lastSearch);
});
