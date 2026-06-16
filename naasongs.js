
const songs = [
{ emoji:'🌺', title:'Naatu Naatu', artist:'Rahul Sipligunj, Kaala Bhairava', movie:'RRR', genre:'mass', bg:'#0a1a3a', dur:'3:45' },
{ emoji:'💖', title:'Noothi Noothi', artist:'Anurag Kulkarni', movie:'Devara', genre:'romantic', bg:'#3a0a0a', dur:'4:10' },
{ emoji:'🔥', title:'Pushpa Pushpa', artist:'Nakash Aziz, Deepika', movie:'Pushpa 2', genre:'mass', bg:'#1a3a0a', dur:'3:58' },
{ emoji:'🌊', title:'Fear Song', artist:'Sid Sriram', movie:'Devara', genre:'mass', bg:'#0a1a3a', dur:'4:22' },
{ emoji:'🪔', title:'Jai Hanuman', artist:'Gowrahari, Revanth', movie:'Hanu-Man', genre:'devotional', bg:'#3a1a0a', dur:'5:12' },
{ emoji:'😢', title:'Ee Raathale', artist:'Harika Narayan', movie:'Guntur Kaaram', genre:'sad', bg:'#1a0a2a', dur:'3:55' },
{ emoji:'💫', title:'Veera Sena', artist:'Vishal Mishra', movie:'Kalki 2898 AD', genre:'mass', bg:'#1a0a3a', dur:'4:30' },
{ emoji:'🌹', title:'Sooseki', artist:'Rahul Nambiar, Harika', movie:'RRR', genre:'romantic', bg:'#3a0a1a', dur:'3:20' },
{ emoji:'🪘', title:'Janapadame', artist:'Folk Artists', movie:'Pushpa 2', genre:'folk', bg:'#0a2a10', dur:'4:50' },
{ emoji:'💔', title:'Tholi Prema', artist:'Anurag Kulkarni', movie:'Devara', genre:'sad', bg:'#1a0a0a', dur:'4:05' },
{ emoji:'⚡', title:'Brahmastra Theme', artist:'Thaman S', movie:'Kalki 2898 AD', genre:'mass', bg:'#0a0a1a', dur:'3:40' },
{ emoji:'🌸', title:'Kadhala Kadhala', artist:'Sid Sriram', movie:'Guntur Kaaram', genre:'romantic', bg:'#2a0a2a', dur:'4:18' },
{ emoji:'🏔', title:'Aadavallu Meeku', artist:'Kalyani Nair', movie:'Hanu-Man', genre:'folk', bg:'#0a2a0a', dur:'3:35' },
{ emoji:'🎭', title:'Komuram Bheemudo', artist:'Kaala Bhairava', movie:'RRR', genre:'mass', bg:'#2a1a0a', dur:'4:00' },
{ emoji:'🌙', title:'Aa Roja Nee', artist:'Harika Narayan', movie:'Guntur Kaaram', genre:'sad', bg:'#0a0a2a', dur:'4:44' },
];

let currentSong = null;
let isPlaying = false;
let shuffle = false;
let repeat = false;
let progress = 0;
let timer = null;
let activeGenre = 'all';
let activeMovie = null;
let likedSongs = new Set();
let filteredSongs = [...songs];

function getFiltered() {
let list = [...songs];
if (activeMovie) list = list.filter(s => s.movie === activeMovie);
if (activeGenre !== 'all') list = list.filter(s => s.genre === activeGenre);
const q = document.getElementById('globalSearch').value.toLowerCase();
if (q) list = list.filter(s => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.movie.toLowerCase().includes(q));
return list;
}

function renderSongs() {
filteredSongs = getFiltered();
const list = document.getElementById('songList');
const noSongs = document.getElementById('noSongs');
document.getElementById('songCount').textContent = `(${filteredSongs.length})`;

if (filteredSongs.length === 0) { list.innerHTML = ''; noSongs.style.display = 'block'; return; }
noSongs.style.display = 'none';
list.innerHTML = filteredSongs.map((s, idx) => `
    <div class="song-row ${currentSong && currentSong.title === s.title ? 'playing' : ''}" id="song-${idx}" onclick="playSong(${idx})">
    <div class="song-num"><span>${idx+1}</span><i class="fas fa-${currentSong && currentSong.title === s.title && isPlaying ? 'pause' : 'play'}"></i></div>
    <div class="song-thumb">
        <div class="song-emoji" style="background:${s.bg}">${s.emoji}</div>
        <div class="song-meta">
        <h4>${s.title}</h4>
        <p>${s.artist} · ${s.movie}</p>
        </div>
    </div>
    <i class="fas fa-heart song-like ${likedSongs.has(idx) ? 'liked' : ''}" onclick="toggleLike(event,${idx})"></i>
    <span class="song-dur">${s.dur}</span>
    </div>`).join('');
}

function playSong(idx) {
currentSong = filteredSongs[idx];
currentSong._idx = idx;
isPlaying = true;
progress = 0;
clearInterval(timer);

document.getElementById('playerEmoji').textContent = currentSong.emoji;
document.getElementById('playerEmoji').style.background = currentSong.bg;
document.getElementById('playerTitle').textContent = currentSong.title;
document.getElementById('playerArtist').textContent = currentSong.artist + ' · ' + currentSong.movie;
document.getElementById('playIcon').className = 'fas fa-pause';

const [m,s] = currentSong.dur.split(':').map(Number);
const totalSecs = m*60+s;
let cur = 0;
timer = setInterval(() => {
    cur++;
    const pct = Math.min((cur/totalSecs)*100, 100);
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('curTime').textContent = fmt(cur);
    document.getElementById('durTime').textContent = currentSong.dur;
    if (cur >= totalSecs) { clearInterval(timer); if (repeat) playSong(idx); else nextSong(); }
}, 1000);

renderSongs();
}

function togglePlay() {
if (!currentSong) return;
isPlaying = !isPlaying;
document.getElementById('playIcon').className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
if (!isPlaying) clearInterval(timer);
else playSong(currentSong._idx);
}

function nextSong() {
if (!currentSong || filteredSongs.length === 0) return;
const next = shuffle
    ? Math.floor(Math.random() * filteredSongs.length)
    : (currentSong._idx + 1) % filteredSongs.length;
playSong(next);
}

function prevSong() {
if (!currentSong || filteredSongs.length === 0) return;
const prev = (currentSong._idx - 1 + filteredSongs.length) % filteredSongs.length;
playSong(prev);
}

function toggleShuffle() { shuffle = !shuffle; document.getElementById('shuffleBtn').style.color = shuffle ? 'var(--accent)' : ''; }
function toggleRepeat() { repeat = !repeat; document.getElementById('repeatBtn').style.color = repeat ? 'var(--accent)' : ''; }

function fmt(s) { const m = Math.floor(s/60); return m+':'+(s%60<10?'0':'')+s%60; }

function toggleLike(e, idx) {
e.stopPropagation();
if (likedSongs.has(idx)) likedSongs.delete(idx); else likedSongs.add(idx);
renderSongs();
}

function filterByMovie(movie) {
activeMovie = movie;
document.getElementById('activeMovieTag').style.display = 'inline';
document.getElementById('activeMovieTag').textContent = `✕ ${movie}`;
renderSongs();
}
function clearMovieFilter() { activeMovie = null; document.getElementById('activeMovieTag').style.display = 'none'; renderSongs(); }

document.querySelectorAll('.genre-chip').forEach(c => c.addEventListener('click', () => {
document.querySelectorAll('.genre-chip').forEach(x => x.classList.remove('active'));
c.classList.add('active');
activeGenre = c.dataset.genre;
renderSongs();
}));

document.getElementById('globalSearch').addEventListener('input', renderSongs);

document.getElementById('progressTrack').addEventListener('click', e => {
if (!currentSong) return;
const pct = e.offsetX / e.currentTarget.offsetWidth;
document.getElementById('progressFill').style.width = (pct*100)+'%';
});

renderSongs();
