<template>
  <div class="settings-wrap">
    <div class="ios-card settings-group">
      <div class="collapse-item">
      <button type="button" class="collapse-header" @click="toggle('logo')">
        <div class="collapse-title-wrap">
          <span class="collapse-title">Custom Logo</span>
          <span class="collapse-sub">{{ logoSource ? 'Logo aktif' : 'Belum ada logo' }}</span>
        </div>
        <svg
          class="chevron"
          :class="{ open: activeSection === 'logo' }"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div class="collapse-grid" :class="{ open: activeSection === 'logo' }">
        <div class="collapse-inner">
          <div class="collapse-body">
            <div class="divider"></div>
            <div class="logo-row">
              <div class="logo-preview">
                <img v-if="logoSource" :src="logoSource" alt="Custom Logo" />
                <span v-else>Logo</span>
              </div>
              <div class="logo-actions">
                <button class="btn btn-sm btn-primary" @click="logoInput?.click()">
                  {{ logoSource ? 'Ganti Logo' : 'Upload Logo' }}
                </button>
                <button
                  v-if="logoSource"
                  class="btn btn-sm btn-danger"
                  @click="$emit('update-logo', null)"
                >
                  Hapus
                </button>
              </div>
              <input
                ref="logoInput"
                type="file"
                accept="image/*"
                hidden
                @change="onLogoSelected"
              />
            </div>

            <div class="divider"></div>

            <div class="row-block">
              <span class="row-label">Posisi Logo</span>
              <div class="corner-grid">
                <button
                  v-for="pos in corners"
                  :key="'logo-' + pos.value"
                  type="button"
                  class="corner-btn"
                  :class="{ active: localSettings.logoPosition === pos.value }"
                  @click="localSettings.logoPosition = pos.value"
                >
                  {{ pos.label }}
                </button>
              </div>
            </div>

            <div class="divider"></div>

            <div class="row-inline">
              <span class="row-label">Ukuran Logo ({{ localSettings.logoSize }}%)</span>
              <input
                v-model.number="localSettings.logoSize"
                type="range"
                min="8"
                max="30"
                class="range-input"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="collapse-item">
      <button type="button" class="collapse-header" @click="toggle('watermark')">
        <div class="collapse-title-wrap">
          <span class="collapse-title">Tampilan Watermark</span>
          <span class="collapse-sub">Posisi teks, koordinat &amp; catatan</span>
        </div>
        <svg
          class="chevron"
          :class="{ open: activeSection === 'watermark' }"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div class="collapse-grid" :class="{ open: activeSection === 'watermark' }">
        <div class="collapse-inner">
          <div class="collapse-body">
            <div class="divider"></div>
            <div class="row-block">
              <span class="row-label">Posisi Teks (Jam, Tanggal, Alamat)</span>
              <div class="corner-grid">
                <button
                  v-for="pos in corners"
                  :key="'wm-' + pos.value"
                  type="button"
                  class="corner-btn"
                  :class="{ active: localSettings.watermarkPosition === pos.value }"
                  @click="localSettings.watermarkPosition = pos.value"
                >
                  {{ pos.label }}
                </button>
              </div>
            </div>

            <div class="divider"></div>

            <label class="row-inline toggle-row">
              <span class="row-label">Tampilkan Koordinat GPS</span>
              <input v-model="localSettings.showCoords" type="checkbox" class="ios-switch" />
            </label>

            <div class="divider"></div>

            <div class="row-block">
              <label class="row-label" for="custom-note">Catatan / Nama Proyek (Opsional)</label>
              <input
                id="custom-note"
                v-model="localSettings.customNote"
                type="text"
                class="input"
                placeholder="Contoh: Proyek Lapangan A"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="collapse-item">
      <button type="button" class="collapse-header" @click="toggle('location')">
        <div class="collapse-title-wrap">
          <span class="collapse-title">Lokasi &amp; Alamat GPS</span>
          <span class="collapse-sub">{{ metadata.coordsText || 'Belum terdeteksi' }}</span>
        </div>
        <svg
          class="chevron"
          :class="{ open: activeSection === 'location' }"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div class="collapse-grid" :class="{ open: activeSection === 'location' }">
        <div class="collapse-inner">
          <div class="collapse-body">
            <div class="divider"></div>
            <div class="row-inline">
              <div>
                <div class="row-label">Koordinat Saat Ini</div>
                <div class="row-sub">{{ metadata.coordsText || 'Belum terdeteksi' }}</div>
              </div>
              <button class="btn btn-sm" :disabled="geoLoading" @click="$emit('refresh-geo')">
                {{ geoLoading ? 'Mencari...' : 'Perbarui GPS' }}
              </button>
            </div>

            <div class="divider"></div>

            <div class="row-block">
              <label class="row-label" for="manual-address">Alamat (Otomatis / Edit Manual)</label>
              <textarea
                id="manual-address"
                v-model="localAddress"
                rows="2"
                class="textarea"
                placeholder="Alamat otomatis dari GPS atau ketik manual..."
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="collapse-item">
      <button type="button" class="collapse-header" @click="toggle('about')">
        <div class="collapse-title-wrap">
          <span class="collapse-title">Tentang</span>
          <span class="collapse-sub">Informasi aplikasi &amp; pengembang</span>
        </div>
        <svg
          class="chevron"
          :class="{ open: activeSection === 'about' }"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div class="collapse-grid" :class="{ open: activeSection === 'about' }">
        <div class="collapse-inner">
          <div class="collapse-body">
            <div class="divider"></div>
            <div class="about-block">
              <div class="row-label">RiskGTag</div>
              <p class="about-desc">
                Aplikasi web PWA foto geotag ringan tanpa database untuk menambahkan jam, hari, tanggal, alamat GPS, koordinat, dan custom logo langsung di browser.
              </p>
            </div>

            <div class="divider"></div>

            <div class="row-inline">
              <span class="row-label">Pengembang</span>
              <span class="row-value">Projekrisk</span>
            </div>

            <div class="divider"></div>

            <div class="row-inline">
              <span class="row-label">Website</span>
              <a
                href="https://projekrisk.com"
                target="_blank"
                rel="noopener noreferrer"
                class="about-link"
              >
                https://projekrisk.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'

const props = defineProps({
  logoSource: { type: String, default: null },
  metadata: { type: Object, required: true },
  settings: { type: Object, required: true },
  geoLoading: { type: Boolean, default: false }
})

const emit = defineEmits(['update-settings', 'update-logo', 'update-address', 'refresh-geo'])

const corners = [
  { value: 'top-left', label: 'Kiri Atas' },
  { value: 'top-right', label: 'Kanan Atas' },
  { value: 'bottom-left', label: 'Kiri Bawah' },
  { value: 'bottom-right', label: 'Kanan Bawah' }
]

const activeSection = ref('logo')

function toggle(key) {
  activeSection.value = activeSection.value === key ? null : key
}

const logoInput = ref(null)
const localSettings = reactive({ ...props.settings })
const localAddress = ref(props.metadata.address || '')

watch(
  () => props.metadata.address,
  (val) => {
    localAddress.value = val || ''
  }
)

watch(localAddress, (val) => {
  emit('update-address', val)
})

watch(
  localSettings,
  (val) => {
    emit('update-settings', { ...val })
  },
  { deep: true }
)

function onLogoSelected(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      emit('update-logo', reader.result)
    }
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}
</script>

<style scoped>
.settings-wrap {
  width: 100%;
  margin: 0 auto;
  padding-bottom: 76px;
}

.settings-group {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.collapse-item {
  overflow: hidden;
}

.collapse-item:not(:last-child) {
  border-bottom: 0.5px solid var(--border);
}

.collapse-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.collapse-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.collapse-title {
  font-size: 0.94rem;
  font-weight: 600;
  color: var(--text);
}

.collapse-sub {
  font-size: 0.75rem;
  color: var(--muted);
}

.chevron {
  color: var(--muted);
  transition: transform 0.28s cubic-bezier(0.25, 0.8, 0.25, 1);
  flex-shrink: 0;
}

.chevron.open {
  transform: rotate(180deg);
}

.collapse-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 0.28s cubic-bezier(0.25, 0.8, 0.25, 1),
    opacity 0.22s ease;
}

.collapse-grid.open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.collapse-inner {
  overflow: hidden;
}

.collapse-body {
  padding: 0 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.divider {
  height: 0.5px;
  background: var(--border);
  margin: 0 -16px;
}

.logo-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.logo-preview {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  border: 0.5px solid var(--border);
  background: var(--bg);
  display: grid;
  place-items: center;
  overflow: hidden;
  flex-shrink: 0;
  font-size: 0.72rem;
  color: var(--muted);
  padding: 4px;
}

.logo-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.row-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.row-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.row-label {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--text);
}

.row-sub {
  font-size: 0.76rem;
  color: var(--muted);
  margin-top: 2px;
}

.row-value {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--muted);
}

.about-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.about-desc {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--muted);
}

.about-link {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--accent);
  text-decoration: none;
}

.about-link:hover {
  text-decoration: underline;
}

.range-input {
  width: 140px;
}

.corner-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.corner-btn {
  padding: 8px 6px;
  border-radius: 9px;
  border: 0.5px solid var(--border-strong);
  background: var(--bg);
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.14s ease;
}

.corner-btn.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}

.toggle-row {
  cursor: pointer;
}

.ios-switch {
  appearance: none;
  -webkit-appearance: none;
  width: 48px;
  height: 28px;
  border-radius: 999px;
  background: #e9e9ea;
  position: relative;
  cursor: pointer;
  transition: background 0.2s ease;
  flex-shrink: 0;
}

.ios-switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease;
}

.ios-switch:checked {
  background: var(--success);
}

.ios-switch:checked::after {
  transform: translateX(20px);
}
</style>
