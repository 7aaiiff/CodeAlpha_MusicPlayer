const audio = document.getElementById("audio");
const coverEl = document.getElementById("cover");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const autoplayBtn = document.getElementById("autoplay");
const progressContainer = document.getElementById("progress-container");
const progressEl = document.getElementById("progress");
const volumeSlider = document.getElementById("volume");
const playlistEl = document.getElementById("playlist");

const tracks = [
    {
        title: "Float",
        artist: "Ema Grace",
        src: "https://cdn.pixabay.com/download/audio/2023/08/16/audio_8300cdde20.mp3?filename=float-146917.mp3",
        cover: "https://images.unsplash.com/photo-1485579149621-3123dd979885?auto=format&fit=crop&w=400&q=80"
    },
    {
        title: "Calm Shores",
        artist: "Ocean Bloom",
        src: "https://cdn.pixabay.com/download/audio/2021/09/13/audio_5f289ac1b5.mp3?filename=calm-ambient-110734.mp3",
        cover: "https://images.unsplash.com/photo-1501446529957-6226bd447c46?auto=format&fit=crop&w=400&q=80"
    },
    {
        title: "City Sunset",
        artist: "Neon Skyline",
        src: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_3f214f97aa.mp3?filename=urban-beat-141672.mp3",
        cover: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=400&q=80"
    }
];

let currentTrackIndex = 0;
let isPlaying = false;
let isAutoplay = false;

const durationCache = new Map();

function formatTime(seconds) {
    if (Number.isNaN(seconds)) {
        return "0:00";
    }
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function loadTrack(index) {
    const track = tracks[index];
    if (!track) return;

    currentTrackIndex = index;
    audio.src = track.src;
    titleEl.textContent = track.title;
    artistEl.textContent = track.artist;
    coverEl.src = track.cover;
    coverEl.alt = `${track.title} cover art`;

    progressEl.style.width = "0%";
    currentTimeEl.textContent = "0:00";
    durationEl.textContent = durationCache.has(track.src) ? durationCache.get(track.src) : "0:00";

    [...playlistEl.children].forEach((item, idx) => {
        item.classList.toggle("active", idx === index);
    });
}

function playTrack() {
    audio.play();
    isPlaying = true;
    playBtn.innerHTML = "&#10074;&#10074;";
    playBtn.setAttribute("aria-label", "Pause");
}

function pauseTrack() {
    audio.pause();
    isPlaying = false;
    playBtn.innerHTML = "&#9654;";
    playBtn.setAttribute("aria-label", "Play");
}

function nextTrack(autoTriggered = false) {
    let nextIndex = currentTrackIndex + 1;
    if (nextIndex >= tracks.length) {
        nextIndex = 0;
    }
    loadTrack(nextIndex);
    if (isPlaying || (autoTriggered && isAutoplay)) {
        playTrack();
    }
}

function prevTrack() {
    let prevIndex = currentTrackIndex - 1;
    if (prevIndex < 0) {
        prevIndex = tracks.length - 1;
    }
    loadTrack(prevIndex);
    if (isPlaying) {
        playTrack();
    }
}

function handleProgressUpdate() {
    const { currentTime, duration } = audio;
    if (!Number.isFinite(duration)) return;
    const percentage = (currentTime / duration) * 100;
    progressEl.style.width = `${percentage}%`;
    currentTimeEl.textContent = formatTime(currentTime);
    durationEl.textContent = formatTime(duration);
}

function setProgress(event) {
    const rect = progressContainer.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const width = rect.width;
    const ratio = clickX / width;
    audio.currentTime = ratio * audio.duration;
}

function toggleAutoplay() {
    isAutoplay = !isAutoplay;
    autoplayBtn.setAttribute("aria-pressed", String(isAutoplay));
}

function buildPlaylist() {
    tracks.forEach((track, index) => {
        const item = document.createElement("li");
        item.className = "playlist-item";
        item.tabIndex = 0;
        item.dataset.index = index;

        const info = document.createElement("div");
        info.className = "playlist-item__info";

        const title = document.createElement("span");
        title.className = "playlist-item__title";
        title.textContent = track.title;

        const artist = document.createElement("span");
        artist.className = "playlist-item__artist";
        artist.textContent = track.artist;

        const duration = document.createElement("span");
        duration.className = "playlist-item__duration";
        duration.textContent = "loading...";

        info.appendChild(title);
        info.appendChild(artist);
        item.appendChild(info);
        item.appendChild(duration);

        item.addEventListener("click", () => {
            const indexToPlay = Number(item.dataset.index);
            loadTrack(indexToPlay);
            playTrack();
        });

        item.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                item.click();
            }
        });

        playlistEl.appendChild(item);

        // Preload duration metadata
        const probeAudio = new Audio();
        probeAudio.src = track.src;
        probeAudio.preload = "metadata";
        probeAudio.addEventListener("loadedmetadata", () => {
            const formatted = formatTime(probeAudio.duration);
            durationCache.set(track.src, formatted);
            duration.textContent = formatted;
            if (currentTrackIndex === index) {
                durationEl.textContent = formatted;
            }
        });
        probeAudio.addEventListener("error", () => {
            duration.textContent = "--:--";
        });
    });
}

playBtn.addEventListener("click", () => {
    if (isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
});

prevBtn.addEventListener("click", prevTrack);
nextBtn.addEventListener("click", () => nextTrack(false));
autoplayBtn.addEventListener("click", toggleAutoplay);

audio.addEventListener("loadedmetadata", () => {
    if (audio.duration) {
        const formatted = formatTime(audio.duration);
        durationEl.textContent = formatted;
        durationCache.set(audio.src, formatted);
    }
});

audio.addEventListener("timeupdate", handleProgressUpdate);
audio.addEventListener("ended", () => {
    if (isAutoplay) {
        nextTrack(true);
    } else {
        pauseTrack();
        progressEl.style.width = "0%";
        currentTimeEl.textContent = "0:00";
    }
});

progressContainer.addEventListener("click", setProgress);

let isScrubbing = false;

function handleScrubStart(event) {
    isScrubbing = true;
    setProgress(event);
    document.addEventListener("mousemove", handleScrubMove);
    document.addEventListener("mouseup", handleScrubEnd);
}

function handleScrubMove(event) {
    if (isScrubbing) {
        setProgress(event);
    }
}

function handleScrubEnd(event) {
    if (isScrubbing) {
        setProgress(event);
        isScrubbing = false;
        document.removeEventListener("mousemove", handleScrubMove);
        document.removeEventListener("mouseup", handleScrubEnd);
    }
}

progressContainer.addEventListener("mousedown", handleScrubStart);

volumeSlider.addEventListener("input", (event) => {
    audio.volume = Number(event.target.value);
});

document.addEventListener("keydown", (event) => {
    if (event.code === "Space" && document.activeElement === document.body) {
        event.preventDefault();
        playBtn.click();
    }
});

buildPlaylist();
loadTrack(currentTrackIndex);
audio.volume = Number(volumeSlider.value);

