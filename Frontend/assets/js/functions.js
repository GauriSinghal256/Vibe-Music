function PlayAudio(audio_url, song_id) {
  var audio = document.getElementById('player');
  var source = document.getElementById('audioSource');
  source.src = audio_url;
  var name = document.getElementById(song_id+"-n") ? document.getElementById(song_id+"-n").textContent : '';
  var album = document.getElementById(song_id+"-a") ? document.getElementById(song_id+"-a").textContent : '';
  var image = document.getElementById(song_id+"-i") ? document.getElementById(song_id+"-i").getAttribute("src") : '';
  document.title = name + " — Vibe Music";
  document.getElementById("player-name").textContent = name;
  document.getElementById("player-album").textContent = album;
  document.getElementById("player-image").setAttribute("src", image);
  var promise = audio.load();
  if (promise) promise.catch(function(e){ console.error(e); });
  audio.play();
}

function TextAbstract(text, length) {
  if (!text) return "";
  if (text.length <= length) return text;
  text = text.substring(0, length);
  var last = text.lastIndexOf(" ");
  text = text.substring(0, last);
  return text + "…";
}

var DOWNLOAD_API = "https://openmp3compiler.astudy.org";

function AddDownload(id) {
  var bitrate_i = document.getElementById('saavn-bitrate').value;
  var MP3DL = DOWNLOAD_API+"/add?id="+id;
  fetch(MP3DL)
    .then(r => r.json())
    .then(data => {
      if (data.status === "success") {
        var list = document.getElementById("download-list");
        // remove empty notice
        list.querySelector('.dl-empty') && list.querySelector('.dl-empty').remove();
        var item = document.createElement("li");
        item.setAttribute("track_tag", id);
        var t = results_objects[id] && results_objects[id].track;
        item.innerHTML = `<div class="dl-item">
          <img src="${t ? t.image[1].link : ''}" loading="lazy">
          <div class="dl-info">
            <div class="dl-name">${t ? t.name : id}</div>
            <div class="dl-status track-status">Processing…</div>
          </div>
        </div>`;
        list.appendChild(item);
        showToast && showToast('⬇️ Download queued');
        var STATUS_URL = DOWNLOAD_API+"/status?id="+id;
        var statusSpan = item.querySelector('.track-status');
        var interval = setInterval(function(){
          fetch(STATUS_URL).then(r=>r.json()).then(d=>{
            if(d.status) statusSpan.textContent = d.status;
            if(d.status==="Done"){
              statusSpan.innerHTML=`<a href="${DOWNLOAD_API}${d.url}" target="_blank" style="color:var(--accent2)">Download MP3 ↗</a>`;
              clearInterval(interval);
            }
          });
        }, 3000);
      }
    }).catch(e => { showToast && showToast('Download API unavailable'); });
}
