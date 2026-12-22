<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <img src="/favicon.svg" alt="Ikon RiskGTag" class="brand-icon" width="34" height="34" />
          <div class="brand-text">
            <h1>RiskGTag</h1>
            <p class="geo-status">
              <span v-if="geoLoading" class="spinner-xs"></span>
              <span>{{ geoStatusText }}</span>
            </p>
          </div>
        </div>

        <div class="topbar-actions">
          <button
            v-if="!isStandalone"
            class="btn btn-sm btn-primary"
            @click="installPwa"
          >
            Install App
          </button>
        </div>
      </div>
    </header>

    <main class="main-wrap">
      <CameraCapture
        v-if="activeTab === 'camera'"
        :metadata="metadata"
        :settings="settings"
        :logo-source="logoSource"
        :geo-loading="geoLoading"
        @captured="onPhotoCaptured"
      />

      <HistoryGallery
        v-else-if="activeTab === 'history'"
        :items="history"
        @remove-item="onRemoveHistory"
        @clear-all="onClearHistory"
        @downloaded="showToast('Foto berhasil didownload')"
      />

      <SettingsView
        v-else
        :logo-source="logoSource"
        :metadata="metadata"
        :settings="settings"
        :geo-loading="geoLoading"
        @update-settings="onUpdateSettings"
        @update-logo="onUpdateLogo"
        @update-address="onUpdateAddress"
        @refresh-geo="refreshLocation"
      />
    </main>

    <div v-if="previewResultUrl" class="sheet-backdrop" @click.self="closePreviewSheet">
      <div class="ios-card sheet-modal">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <strong>Hasil Foto Geotag</strong>
          <button class="btn btn-sm" @click="closePreviewSheet">Tutup</button>
        </div>
        <img :src="previewResultUrl" alt="Hasil foto geotag" class="sheet-img" />
        <div class="sheet-actions">
          <button class="btn" :disabled="savedNotice" @click="saveCurrentToHistory">
            {{ savedNotice ? 'Tersimpan' : 'Simpan ke Riwayat' }}
          </button>
          <button class="btn btn-primary" @click="downloadCurrentResult">
            Download JPG
          </button>
        </div>
      </div>
    </div>

    <Transition name="toast">
      <div v-if="toastMessage" class="ios-toast" role="status" aria-live="polite">
        <svg class="toast-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{{ toastMessage }}</span>
      </div>
    </Transition>

    <footer class="ios-tabbar" aria-label="Navigasi Footer">
      <div class="ios-tabbar-inner">
        <button
          class="ios-tab-item"
          :class="{ active: activeTab === 'camera' }"
          @click="activeTab = 'camera'"
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
            <circle cx="12" cy="13" r="4"/>
          </svg>
          <span>Kamera</span>
        </button>
        <button
          class="ios-tab-item"
          :class="{ active: activeTab === 'history' }"
          @click="activeTab = 'history'"
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <span>Riwayat ({{ history.length }})</span>
        </button>
        <button
          class="ios-tab-item"
          :class="{ active: activeTab === 'settings' }"
          @click="activeTab = 'settings'"
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          <span>Pengaturan</span>
        </button>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import CameraCapture from './components/CameraCapture.vue'
import HistoryGallery from './components/HistoryGallery.vue'
import SettingsView from './components/SettingsView.vue'
import { formatDateTimeID, getCurrentPosition, reverseGeocode } from './services/geo'
import { renderGeotagImage } from './utils/canvasWatermark'
import {
  loadSettings,
  saveSettings,
  loadCustomLogo,
  saveCustomLogo,
  loadPhotoHistory,
  addPhotoToHistory,
  removePhotoFromHistory,
  clearPhotoHistory
} from './services/storage'

const activeTab = ref('camera')
const logoSource = ref(null)
const history = ref([])
const settings = reactive(loadSettings())

const previewResultUrl = ref('')
const savedNotice = ref(false)
const toastMessage = ref('')
let toastTimer = null

function showToast(msg) {
  toastMessage.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2400)
}

const isOnline = ref(navigator.onLine)
const isStandalone = ref(
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
)
const geoLoading = ref(false)
const geoStatusText = ref('Mencari lokasi GPS...')
const installPromptEvent = ref(null)

const initialDt = formatDateTimeID(new Date())
const metadata = reactive({
  time: initialDt.time,
  day: initialDt.day,
  date: initialDt.date,
  fullDate: initialDt.fullDate,
  address: '',
  coordsText: ''
})

let clockTimer = null
let geoWatchId = null
let lastGeocodeAt = 0
let lastLat = null
let lastLon = null
const manualAddressEdited = ref(false)

function updateClock() {
  const dt = formatDateTimeID(new Date())
  metadata.time = dt.time
  metadata.day = dt.day
  metadata.date = dt.date
  metadata.fullDate = dt.fullDate
}

async function applyPosition(pos, forceGeocode = false) {
  const lat = pos.lat ?? pos.coords?.latitude
  const lon = pos.lon ?? pos.coords?.longitude
  const accuracy = Math.round(pos.accuracy ?? pos.coords?.accuracy ?? 0)
  if (lat == null || lon == null) return

  metadata.coordsText = `${lat.toFixed(6)}, ${lon.toFixed(6)}`
  geoStatusText.value = `GPS akurat ±${accuracy}m`

  const now = Date.now()
  const movedEnough =
    lastLat == null ||
    lastLon == null ||
    Math.abs(lat - lastLat) > 0.0003 ||
    Math.abs(lon - lastLon) > 0.0003

  const shouldGeocode =
    forceGeocode ||
    (!manualAddressEdited.value && (!metadata.address || (movedEnough && now - lastGeocodeAt > 15000)))

  if (!shouldGeocode) return

  lastLat = lat
  lastLon = lon
  lastGeocodeAt = now

  if (navigator.onLine) {
    geoLoading.value = true
    geoStatusText.value = 'Mencari alamat lokasi...'
    try {
      metadata.address = await reverseGeocode(lat, lon)
      geoStatusText.value = `GPS akurat ±${accuracy}m`
    } catch {
      if (!metadata.address) {
        metadata.address = `Koordinat: ${metadata.coordsText}`
      }
      geoStatusText.value = `GPS akurat ±${accuracy}m`
    } finally {
      geoLoading.value = false
    }
  } else if (!metadata.address) {
    metadata.address = `Offline (${metadata.coordsText})`
  }
}

async function refreshLocation(force = true) {
  if (force) manualAddressEdited.value = false
  geoLoading.value = true
  geoStatusText.value = 'Mengambil koordinat GPS...'
  try {
    const pos = await getCurrentPosition()
    await applyPosition(pos, force)
  } catch (err) {
    geoStatusText.value = err.message
  } finally {
    geoLoading.value = false
  }
}

async function onPhotoCaptured(dataUrl) {
  updateClock()
  savedNotice.value = false
  try {
    previewResultUrl.value = await renderGeotagImage({
      imageSource: dataUrl,
      logoSource: logoSource.value,
      metadata: { ...metadata },
      settings: { ...settings }
    })
  } catch (err) {
    console.error('Gagal merender foto geotag:', err)
  }
}

async function saveCurrentToHistory() {
  if (!previewResultUrl.value || savedNotice.value) return
  history.value = await addPhotoToHistory({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dataUrl: previewResultUrl.value,
    time: metadata.time,
    fullDate: metadata.fullDate,
    address: metadata.address,
    coordsText: metadata.coordsText,
    createdAt: Date.now()
  })
  savedNotice.value = true
  showToast('Foto tersimpan ke Riwayat')
}

function downloadCurrentResult() {
  if (!previewResultUrl.value) return
  const a = document.createElement('a')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  a.href = previewResultUrl.value
  a.download = `geotag-${stamp}.jpg`
  a.click()
  showToast('Foto berhasil didownload')
}

function closePreviewSheet() {
  previewResultUrl.value = ''
}

function onUpdateSettings(next) {
  Object.assign(settings, next)
  saveSettings(settings)
}

async function onUpdateLogo(dataUrl) {
  logoSource.value = dataUrl
  await saveCustomLogo(dataUrl)
}

function onUpdateAddress(val) {
  metadata.address = val
  manualAddressEdited.value = Boolean(val && val.trim())
}

async function onRemoveHistory(id) {
  history.value = await removePhotoFromHistory(id)
}

async function onClearHistory() {
  history.value = await clearPhotoHistory()
}

async function installPwa() {
  if (installPromptEvent.value) {
    installPromptEvent.value.prompt()
    await installPromptEvent.value.userChoice
    installPromptEvent.value = null
    return
  }
  alert('Untuk menginstall RiskGTag: buka di Chrome/Safari via HTTPS, lalu pilih "Add to Home Screen" atau "Install App" di menu browser.')
}

function handleOnline() {
  isOnline.value = true
}

function handleOffline() {
  isOnline.value = false
}

function handleBeforeInstallPrompt(e) {
  e.preventDefault()
  installPromptEvent.value = e
}

onMounted(async () => {
  logoSource.value = await loadCustomLogo()
  history.value = await loadPhotoHistory()
  refreshLocation(true)

  if ('geolocation' in navigator) {
    geoWatchId = navigator.geolocation.watchPosition(
      (pos) => applyPosition(pos, false),
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    )
  }

  clockTimer = setInterval(updateClock, 15000)
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})

onBeforeUnmount(() => {
  clearInterval(clockTimer)
  clearTimeout(toastTimer)
  if (geoWatchId != null && 'geolocation' in navigator) {
    navigator.geolocation.clearWatch(geoWatchId)
  }
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})
</script>

<style scoped>
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.geo-status {
  display: flex;
  align-items: center;
  gap: 5px;
}

.spinner-xs {
  width: 10px;
  height: 10px;
  border: 1.5px solid rgba(0, 122, 255, 0.25);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.sheet-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

.sheet-modal {
  width: 100%;
  max-width: 100%;
  padding: 10px 14px calc(16px + env(safe-area-inset-bottom, 0px));
  border-radius: 22px 22px 0 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 92dvh;
  animation: sheetSlideUp 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.sheet-handle {
  width: 38px;
  height: 5px;
  border-radius: 999px;
  background: rgba(60, 60, 67, 0.25);
  margin: 0 auto 2px;
}

@media (min-width: 768px) {
  .sheet-backdrop {
    align-items: center;
    padding: 20px;
  }

  .sheet-modal {
    width: fit-content;
    min-width: 320px;
    max-width: 460px;
    border-radius: 18px;
    padding: 14px 16px 16px;
  }

  .sheet-handle {
    display: none;
  }
}

@keyframes sheetSlideUp {
  from {
    transform: translateY(32px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sheet-img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 62dvh;
  margin: 0 auto;
  border-radius: 12px;
}

.sheet-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.ios-toast {
  position: fixed;
  top: 66px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: saturate(180%) blur(18px);
  -webkit-backdrop-filter: saturate(180%) blur(18px);
  border: 0.5px solid var(--border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.toast-icon {
  color: var(--success);
  flex-shrink: 0;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, -10px);
}
</style>
