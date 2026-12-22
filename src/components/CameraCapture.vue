<template>
  <div class="camera-shell">
    <div class="ios-card camera-unified-card">
      <div class="viewport">
        <video
          v-show="streamActive"
          ref="videoEl"
          autoplay
          playsinline
          muted
          class="video-feed"
        ></video>

        <div v-if="!streamActive" class="camera-placeholder">
          <div class="placeholder-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
              <circle cx="12" cy="13" r="3"/>
            </svg>
          </div>
          <p class="placeholder-title">
            {{ cameraError || 'Kamera Siap' }}
          </p>
          <p class="placeholder-sub">
            Aktifkan kamera langsung atau pilih foto dari perangkat Anda.
          </p>
          <div class="placeholder-actions">
            <button class="btn btn-primary" @click="startCamera">
              Aktifkan Kamera
            </button>
            <button class="btn" @click="triggerFilePicker">
              Pilih / Upload Foto
            </button>
          </div>
        </div>

        <div v-if="geoLoading" class="geo-searching-pill">
          <span class="geo-spinner"></span>
          <span>Mencari lokasi...</span>
        </div>

        <div class="live-overlay" :class="'pos-' + (settings.watermarkPosition || 'bottom-left')">
          <img
            v-if="logoSource && logoSameCorner && !isTopCorner"
            :src="logoSource"
            alt="Logo"
            class="inline-logo"
          />

          <div class="live-header-row" :class="{ 'align-right': isRightCorner }">
            <span class="live-time">{{ metadata.time }}</span>
            <span class="live-divider"></span>
            <div class="live-day-date">
              <div class="live-day">{{ metadata.day }}</div>
              <div class="live-date">{{ metadata.date }}</div>
            </div>
          </div>

          <div v-if="metadata.address || geoLoading" class="live-address">
            {{ metadata.address || 'Mengambil alamat GPS...' }}
          </div>
          <div v-if="settings.showCoords && metadata.coordsText" class="live-coords">
            {{ metadata.coordsText }}
          </div>
          <div v-if="settings.customNote" class="live-note">
            {{ settings.customNote }}
          </div>

          <img
            v-if="logoSource && logoSameCorner && isTopCorner"
            :src="logoSource"
            alt="Logo"
            class="inline-logo inline-logo-bottom"
          />
        </div>

        <img
          v-if="logoSource && !logoSameCorner"
          :src="logoSource"
          alt="Logo"
          class="live-logo"
          :class="'logo-' + (settings.logoPosition || 'top-right')"
        />
      </div>

      <div class="external-controls">
        <button
          class="dock-icon-btn"
          :disabled="!streamActive"
          @click="switchCamera"
          title="Putar Kamera"
          aria-label="Putar Kamera"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
            <path d="M16 16h5v5"/>
          </svg>
        </button>

        <button
          class="ios-shutter"
          :disabled="!streamActive"
          @click="captureFrame"
          title="Ambil Foto"
          aria-label="Ambil Foto"
        >
          <span class="ios-shutter-inner"></span>
        </button>

        <button
          class="dock-icon-btn"
          @click="triggerFilePicker"
          title="Upload Foto"
          aria-label="Upload Foto"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </button>
      </div>
    </div>

    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      capture="environment"
      hidden
      @change="onFileSelected"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  metadata: { type: Object, required: true },
  settings: { type: Object, required: true },
  logoSource: { type: String, default: null },
  geoLoading: { type: Boolean, default: false }
})

const emit = defineEmits(['captured'])

const videoEl = ref(null)
const fileInput = ref(null)
const streamActive = ref(false)
const cameraError = ref('')
const facingMode = ref('environment')

let currentStream = null

const logoSameCorner = computed(
  () => (props.settings.logoPosition || 'top-right') === (props.settings.watermarkPosition || 'bottom-left')
)
const isTopCorner = computed(() => (props.settings.watermarkPosition || 'bottom-left').includes('top'))
const isRightCorner = computed(() => (props.settings.watermarkPosition || 'bottom-left').includes('right'))

function stopCamera() {
  if (currentStream) {
    currentStream.getTracks().forEach((track) => track.stop())
    currentStream = null
  }
  streamActive.value = false
}

async function startCamera() {
  cameraError.value = ''
  stopCamera()

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    cameraError.value = 'Browser belum mengizinkan kamera langsung (butuh HTTPS/localhost).'
    return
  }

  try {
    currentStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: facingMode.value },
        width: { ideal: 1080 },
        height: { ideal: 1920 }
      },
      audio: false
    })
    if (videoEl.value) {
      videoEl.value.srcObject = currentStream
      await videoEl.value.play()
    }
    streamActive.value = true
  } catch (err) {
    cameraError.value =
      err?.name === 'NotAllowedError'
        ? 'Izin kamera ditolak. Aktifkan izin kamera di browser.'
        : 'Kamera tidak terdeteksi. Gunakan tombol Pilih / Upload Foto.'
  }
}

async function switchCamera() {
  facingMode.value = facingMode.value === 'environment' ? 'user' : 'environment'
  await startCamera()
}

function captureFrame() {
  const video = videoEl.value
  if (!video || !video.videoWidth || !video.videoHeight) return

  const vidW = video.videoWidth
  const vidH = video.videoHeight
  const dispW = video.clientWidth || vidW
  const dispH = video.clientHeight || vidH

  const vidRatio = vidW / vidH
  const dispRatio = dispW / dispH

  let sx = 0
  let sy = 0
  let sWidth = vidW
  let sHeight = vidH

  if (vidRatio > dispRatio) {
    sWidth = vidH * dispRatio
    sx = (vidW - sWidth) / 2
  } else if (vidRatio < dispRatio) {
    sHeight = vidW / dispRatio
    sy = (vidH - sHeight) / 2
  }

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sWidth)
  canvas.height = Math.round(sHeight)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height)

  emit('captured', canvas.toDataURL('image/jpeg', 0.94))
}

function triggerFilePicker() {
  fileInput.value?.click()
}

function onFileSelected(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      emit('captured', reader.result)
    }
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}

onMounted(() => {
  startCamera()
})

onBeforeUnmount(() => {
  stopCamera()
})
</script>

<style scoped>
.camera-shell {
  width: 100%;
  height: calc(100dvh - 148px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: 0 auto;
}

.camera-unified-card {
  padding: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 100%;
}

.viewport {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  max-height: calc(100dvh - 226px);
  max-width: 100%;
  margin: 0 auto;
  display: grid;
  place-items: center;
  background: #e5e5ea;
  overflow: hidden;
}

.video-feed {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.camera-placeholder {
  padding: 24px 20px;
  text-align: center;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.placeholder-icon {
  width: 54px;
  height: 54px;
  border-radius: 15px;
  background: var(--accent-soft);
  color: var(--accent);
  display: grid;
  place-items: center;
  margin-bottom: 10px;
}

.placeholder-title {
  margin: 0 0 6px;
  font-size: 0.98rem;
  font-weight: 600;
  color: var(--text);
}

.placeholder-sub {
  margin: 0 0 14px;
  font-size: 0.82rem;
  line-height: 1.4;
  color: var(--muted);
}

.placeholder-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.live-overlay {
  position: absolute;
  max-width: calc(100% - 28px);
  pointer-events: none;
  color: #ffffff;
  background: transparent;
  -webkit-text-stroke: 0.3px rgba(0, 0, 0, 0.25);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.pos-bottom-left {
  left: 14px;
  bottom: 14px;
  text-align: left;
}

.pos-bottom-right {
  right: 14px;
  bottom: 14px;
  text-align: right;
}

.pos-top-left {
  left: 14px;
  top: 14px;
  text-align: left;
}

.pos-top-right {
  right: 14px;
  top: 14px;
  text-align: right;
}

.live-header-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.live-header-row.align-right {
  justify-content: flex-end;
}

.live-time {
  font-family: 'Barlow Condensed', 'Arial Narrow', 'Roboto Condensed', sans-serif;
  font-size: 2.65rem;
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: 0.01em;
}

.live-divider {
  width: 1.5px;
  height: 1.9rem;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  flex-shrink: 0;
}

.live-day-date {
  display: flex;
  flex-direction: column;
  text-align: left;
  line-height: 1.2;
}

.live-day {
  font-size: 0.98rem;
  font-weight: 600;
}

.live-date {
  font-size: 0.84rem;
  font-weight: 400;
}

.live-address {
  font-size: 0.88rem;
  font-weight: 500;
  line-height: 1.3;
  margin-top: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.live-coords {
  font-size: 0.88rem;
  font-weight: 500;
  margin-top: 3px;
}

.live-note {
  font-size: 0.78rem;
  font-weight: 400;
  margin-top: 3px;
}

.inline-logo {
  display: block;
  max-width: 72px;
  max-height: 46px;
  object-fit: contain;
  margin-bottom: 8px;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.35));
}

.pos-bottom-right .inline-logo,
.pos-top-right .inline-logo {
  margin-left: auto;
}

.inline-logo-bottom {
  margin-bottom: 0;
  margin-top: 8px;
}

.live-logo {
  position: absolute;
  max-width: 72px;
  max-height: 46px;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.35));
}

.geo-searching-pill {
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 500;
  pointer-events: none;
  white-space: nowrap;
}

.geo-spinner {
  width: 11px;
  height: 11px;
  border: 1.5px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: geoSpin 0.7s linear infinite;
}

@keyframes geoSpin {
  to {
    transform: rotate(360deg);
  }
}

.logo-top-right {
  top: 14px;
  right: 14px;
}

.logo-top-left {
  top: 14px;
  left: 14px;
}

.logo-bottom-right {
  bottom: 14px;
  right: 14px;
}

.logo-bottom-left {
  bottom: 14px;
  left: 14px;
}

.external-controls {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 9px 18px;
  background: var(--surface);
  border-top: 0.5px solid var(--border);
  flex-shrink: 0;
}

.dock-icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 0.5px solid var(--border);
  background: var(--bg);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.15s ease;
}

.dock-icon-btn:hover:not(:disabled) {
  background: #e5e5ea;
}

.dock-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ios-shutter {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: 3px solid var(--text);
  background: transparent;
  padding: 3px;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: transform 0.1s ease;
}

.ios-shutter:active:not(:disabled) {
  transform: scale(0.92);
}

.ios-shutter:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.ios-shutter-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--accent);
  display: block;
}
</style>
