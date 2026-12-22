import { get, set, del } from 'idb-keyval'

const SETTINGS_KEY = 'riskgeotag_settings_v1'
const LOGO_KEY = 'riskgeotag_custom_logo_v1'
const HISTORY_KEY = 'riskgeotag_photo_history_v1'

export const DEFAULT_SETTINGS = {
  watermarkPosition: 'bottom-left',
  logoPosition: 'top-right',
  logoSize: 14,
  showCoords: true,
  customNote: '',
  overlayOpacity: 70
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (err) {
    console.warn('Gagal menyimpan pengaturan ke localStorage:', err)
  }
}

export async function loadCustomLogo() {
  return (await get(LOGO_KEY)) || null
}

export async function saveCustomLogo(dataUrl) {
  if (!dataUrl) {
    await del(LOGO_KEY)
    return
  }
  await set(LOGO_KEY, dataUrl)
}

export async function loadPhotoHistory() {
  return (await get(HISTORY_KEY)) || []
}

export async function addPhotoToHistory(item) {
  const history = await loadPhotoHistory()
  const updated = [item, ...history].slice(0, 50)
  await set(HISTORY_KEY, updated)
  return updated
}

export async function removePhotoFromHistory(id) {
  const history = await loadPhotoHistory()
  const updated = history.filter((item) => item.id !== id)
  await set(HISTORY_KEY, updated)
  return updated
}

export async function clearPhotoHistory() {
  await set(HISTORY_KEY, [])
  return []
}
