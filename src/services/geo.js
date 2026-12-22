export function formatDateTimeID(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const time = `${hours}:${minutes}`

  const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date)
  const dateText = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date)

  return {
    time,
    day,
    date: dateText,
    fullDate: `${day}, ${dateText}`
  }
}

export function getCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Browser tidak mendukung fitur GPS / Geolocation.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0)
        })
      },
      (err) => {
        const messages = {
          1: 'Izin lokasi ditolak. Aktifkan izin lokasi di browser.',
          2: 'Lokasi tidak tersedia. Pastikan GPS aktif.',
          3: 'Waktu permintaan lokasi habis (timeout).'
        }
        reject(new Error(messages[err.code] || 'Gagal mengambil lokasi.'))
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 15000,
        ...options
      }
    )
  })
}

export async function reverseGeocode(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lon)}&accept-language=id`

    const res = await fetch(url, {
      headers: { Accept: 'application/json' }
    })

    if (res.ok) {
      const data = await res.json()
      const addr = data.address || {}

      const parts = [
        addr.road || addr.pedestrian || addr.footway,
        addr.village || addr.suburb || addr.hamlet || addr.neighbourhood,
        addr.city_district || addr.district || addr.town || addr.city || addr.county,
        addr.state,
        addr.country
      ].filter((p) => p && !/^\d+$/.test(String(p).trim()))

      const uniqueParts = [...new Set(parts)]
      if (uniqueParts.length) {
        return uniqueParts.join(', ')
      }

      if (data.display_name) {
        return data.display_name.replace(/^\d+\s*,\s*/, '')
      }
    }
  } catch {
  }

  const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=id`

  const bdcRes = await fetch(bdcUrl)
  if (!bdcRes.ok) {
    throw new Error(`Gagal mengambil alamat (HTTP ${bdcRes.status})`)
  }

  const bdc = await bdcRes.json()
  const bdcParts = [
    bdc.locality,
    bdc.city,
    bdc.principalSubdivision,
    bdc.countryName
  ].filter((p) => p && !/^\d+$/.test(String(p).trim()))

  const uniqueBdc = [...new Set(bdcParts)]
  return uniqueBdc.length ? uniqueBdc.join(', ') : `${lat.toFixed(6)}, ${lon.toFixed(6)}`
}
