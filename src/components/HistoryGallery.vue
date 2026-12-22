<template>
  <div class="gallery-wrap">
    <div class="ios-card history-group">
      <div class="gallery-head">
        <div>
          <strong>Riwayat Foto</strong>
          <p class="sub">{{ items.length }} foto tersimpan lokal di browser</p>
        </div>
        <button
          v-if="items.length"
          class="btn btn-sm btn-danger"
          @click="askClearAll"
        >
          Hapus Semua
        </button>
      </div>

      <div v-if="!items.length" class="empty-state">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <p>Belum ada foto tersimpan. Ambil foto dari tab <strong>Kamera</strong>.</p>
      </div>

      <template v-else>
        <div v-for="item in items" :key="item.id" class="history-item">
          <button type="button" class="item-header" @click="toggle(item.id)">
            <div class="item-meta">
              <div class="meta-time">{{ item.time }} • {{ item.fullDate }}</div>
              <div class="meta-addr">{{ item.address || 'Tanpa alamat' }}</div>
            </div>
            <svg
              class="chevron"
              :class="{ open: openId === item.id }"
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

          <div class="collapse-grid" :class="{ open: openId === item.id }">
            <div class="collapse-inner">
              <div class="item-body">
                <div class="thumb-wrap">
                  <img :src="item.dataUrl" :alt="item.address" class="thumb" />
                </div>
                <div class="card-actions">
                  <button class="btn btn-sm btn-primary" @click="downloadItem(item)">
                    Download JPG
                  </button>
                  <button class="btn btn-sm btn-danger" @click="askRemoveItem(item)">
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div v-if="confirmState.open" class="confirm-backdrop" @click.self="closeConfirm">
      <div class="ios-card confirm-modal">
        <div class="confirm-body">
          <strong class="confirm-title">{{ confirmState.title }}</strong>
          <p class="confirm-msg">{{ confirmState.message }}</p>
        </div>
        <div class="confirm-actions">
          <button type="button" class="confirm-btn cancel" @click="closeConfirm">
            Batal
          </button>
          <button type="button" class="confirm-btn danger" @click="confirmDelete">
            Hapus
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

defineProps({
  items: { type: Array, default: () => [] }
})

const emit = defineEmits(['remove-item', 'clear-all', 'downloaded'])

const openId = ref(null)
const confirmState = reactive({
  open: false,
  mode: 'single',
  targetId: null,
  title: '',
  message: ''
})

function toggle(id) {
  openId.value = openId.value === id ? null : id
}

function askRemoveItem(item) {
  confirmState.mode = 'single'
  confirmState.targetId = item.id
  confirmState.title = 'Hapus Foto?'
  confirmState.message = 'Foto yang dihapus tidak dapat dikembalikan.'
  confirmState.open = true
}

function askClearAll() {
  confirmState.mode = 'all'
  confirmState.targetId = null
  confirmState.title = 'Hapus Semua Riwayat?'
  confirmState.message = 'Semua foto yang tersimpan di browser akan dihapus permanen.'
  confirmState.open = true
}

function closeConfirm() {
  confirmState.open = false
}

function confirmDelete() {
  if (confirmState.mode === 'all') {
    emit('clear-all')
    openId.value = null
  } else if (confirmState.targetId) {
    emit('remove-item', confirmState.targetId)
    if (openId.value === confirmState.targetId) {
      openId.value = null
    }
  }
  closeConfirm()
}

function downloadItem(item) {
  const a = document.createElement('a')
  a.href = item.dataUrl
  a.download = `geotag-${item.id}.jpg`
  a.click()
  emit('downloaded')
}
</script>

<style scoped>
.gallery-wrap {
  display: flex;
  flex-direction: column;
  padding-bottom: 76px;
}

.history-group {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.gallery-head {
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  border-bottom: 0.5px solid var(--border);
}

.sub {
  margin: 2px 0 0;
  font-size: 0.78rem;
  color: var(--muted);
}

.empty-state {
  text-align: center;
  padding: 44px 20px;
  color: var(--muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.empty-state p {
  margin: 0;
  max-width: 300px;
  font-size: 0.88rem;
}

.history-item {
  overflow: hidden;
}

.history-item:not(:last-child) {
  border-bottom: 0.5px solid var(--border);
}

.item-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.item-meta {
  min-width: 0;
}

.meta-time {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text);
}

.meta-addr {
  font-size: 0.76rem;
  color: var(--muted);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

.item-body {
  padding: 12px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-top: 0.5px solid var(--border);
}

.thumb-wrap {
  overflow: hidden;
  border-radius: 10px;
}

.thumb {
  width: 100%;
  height: auto;
  display: block;
}

.card-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.confirm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: grid;
  place-items: center;
  padding: 20px;
}

.confirm-modal {
  width: 100%;
  max-width: 300px;
  border-radius: 16px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
}

.confirm-body {
  padding: 18px 16px 14px;
  text-align: center;
}

.confirm-title {
  display: block;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text);
}

.confirm-msg {
  margin: 6px 0 0;
  font-size: 0.82rem;
  line-height: 1.35;
  color: var(--muted);
}

.confirm-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 0.5px solid var(--border);
}

.confirm-btn {
  padding: 12px 8px;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  cursor: pointer;
}

.confirm-btn:first-child {
  border-right: 0.5px solid var(--border);
}

.confirm-btn.cancel {
  color: var(--accent);
  font-weight: 500;
}

.confirm-btn.danger {
  color: var(--danger);
  font-weight: 600;
}

.confirm-btn:active {
  background: rgba(0, 0, 0, 0.05);
}
</style>
