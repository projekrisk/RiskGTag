function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Gagal memuat gambar ke canvas.'))
    img.src = src
  })
}

function wrapText(ctx, text, maxWidth) {
  if (!text) return []
  const words = text.split(/\s+/)
  const lines = []
  let currentLine = ''

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines
}

function drawLegibleWhiteText(ctx, text, x, y, fontSize, align = 'left') {
  ctx.save()
  ctx.textAlign = align
  ctx.textBaseline = 'top'

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
  ctx.shadowBlur = Math.max(2, Math.round(fontSize * 0.14))
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 1

  ctx.lineJoin = 'round'
  ctx.miterLimit = 2
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)'
  ctx.lineWidth = Math.max(1, Math.round(fontSize * 0.045))
  ctx.strokeText(text, x, y)

  ctx.fillStyle = '#ffffff'
  ctx.fillText(text, x, y)
  ctx.restore()
}

export async function renderGeotagImage({ imageSource, logoSource, metadata, settings }) {
  const baseImg = await loadImage(imageSource)

  const maxDimension = 2048
  let width = baseImg.naturalWidth || baseImg.width
  let height = baseImg.naturalHeight || baseImg.height

  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height)
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.drawImage(baseImg, 0, 0, width, height)

  const shortSide = Math.min(width, height)
  const margin = Math.max(18, Math.round(shortSide * 0.04))

  const timeFontSize = Math.max(44, Math.round(shortSide * 0.12))
  const dayFontSize = Math.max(19, Math.round(shortSide * 0.044))
  const dateFontSize = Math.max(16, Math.round(shortSide * 0.036))
  const bodyFontSize = Math.max(17, Math.round(shortSide * 0.035))
  const smallFontSize = Math.max(14, Math.round(shortSide * 0.028))

  const iosFont = `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif`
  const narrowFont = `"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`
  const textMaxWidth = Math.min(width - margin * 2, Math.round(width * 0.84))

  ctx.font = `500 ${bodyFontSize}px ${iosFont}`
  const addressText = (metadata.address || '').trim()
  const addressLines = addressText ? wrapText(ctx, addressText, textMaxWidth) : []

  ctx.font = `500 ${smallFontSize}px ${iosFont}`
  const noteLines = settings.customNote ? wrapText(ctx, settings.customNote, textMaxWidth) : []

  const headerHeight = timeFontSize
  const lineGap = Math.round(bodyFontSize * 0.34)
  let totalHeight = headerHeight + Math.round(bodyFontSize * 0.45)
  totalHeight += addressLines.length * (bodyFontSize + lineGap)

  if (settings.showCoords && metadata.coordsText) {
    totalHeight += Math.round(bodyFontSize * 1.45)
  }
  if (noteLines.length) {
    totalHeight += Math.round(smallFontSize * 0.3) + noteLines.length * (smallFontSize + lineGap)
  }

  const wmPos = settings.watermarkPosition || 'bottom-left'
  const isRight = wmPos.includes('right')
  const isTop = wmPos.includes('top')

  const anchorX = isRight ? width - margin : margin
  const align = isRight ? 'right' : 'left'
  let cursorY = isTop ? margin : height - totalHeight - margin

  const timeText = metadata.time || '00:00'
  const dayText = metadata.day || ''
  const dateText = metadata.date || metadata.fullDate || ''

  ctx.font = `400 ${timeFontSize}px ${narrowFont}`
  const timeWidth = ctx.measureText(timeText).width

  ctx.font = `600 ${dayFontSize}px ${iosFont}`
  const dayWidth = ctx.measureText(dayText).width
  ctx.font = `400 ${dateFontSize}px ${iosFont}`
  const dateWidth = ctx.measureText(dateText).width
  const rightColWidth = Math.max(dayWidth, dateWidth)

  const gapDivider = Math.max(10, Math.round(shortSide * 0.022))
  const dividerThickness = Math.max(2, Math.round(shortSide * 0.004))

  let timeX = anchorX
  let dividerX = anchorX + timeWidth + gapDivider
  let dayDateX = dividerX + dividerThickness + gapDivider

  if (isRight) {
    dayDateX = anchorX - rightColWidth
    dividerX = dayDateX - gapDivider - dividerThickness
    timeX = dividerX - gapDivider - timeWidth
  }

  ctx.font = `400 ${timeFontSize}px ${narrowFont}`
  drawLegibleWhiteText(ctx, timeText, timeX, cursorY, timeFontSize, 'left')

  const divHeight = Math.round(timeFontSize * 0.78)
  const divY = cursorY + Math.round((timeFontSize - divHeight) * 0.5)
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
  ctx.shadowBlur = 3
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.fillRect(dividerX, divY, dividerThickness, divHeight)
  ctx.restore()

  const rightTextHeight = dayFontSize + Math.round(dateFontSize * 1.25)
  const rightStartY = cursorY + Math.round((timeFontSize - rightTextHeight) * 0.45)

  ctx.font = `600 ${dayFontSize}px ${iosFont}`
  drawLegibleWhiteText(ctx, dayText, dayDateX, rightStartY, dayFontSize, 'left')

  ctx.font = `400 ${dateFontSize}px ${iosFont}`
  drawLegibleWhiteText(ctx, dateText, dayDateX, rightStartY + Math.round(dayFontSize * 1.22), dateFontSize, 'left')

  cursorY += headerHeight + Math.round(bodyFontSize * 0.45)

  ctx.font = `500 ${bodyFontSize}px ${iosFont}`
  for (const line of addressLines) {
    drawLegibleWhiteText(ctx, line, anchorX, cursorY, bodyFontSize, align)
    cursorY += bodyFontSize + lineGap
  }

  if (settings.showCoords && metadata.coordsText) {
    ctx.font = `500 ${bodyFontSize}px ${iosFont}`
    drawLegibleWhiteText(ctx, metadata.coordsText, anchorX, cursorY, bodyFontSize, align)
    cursorY += Math.round(bodyFontSize * 1.45)
  }

  if (noteLines.length) {
    cursorY += Math.round(smallFontSize * 0.3)
    ctx.font = `500 ${smallFontSize}px ${iosFont}`
    for (const line of noteLines) {
      drawLegibleWhiteText(ctx, line, anchorX, cursorY, smallFontSize, align)
      cursorY += smallFontSize + lineGap
    }
  }

  if (logoSource) {
    try {
      const logoImg = await loadImage(logoSource)
      const logoRatio = (logoImg.naturalHeight || logoImg.height) / (logoImg.naturalWidth || logoImg.width || 1)
      const targetLogoWidth = Math.round(width * ((settings.logoSize || 14) / 100))
      const targetLogoHeight = Math.round(targetLogoWidth * logoRatio)

      const logoPos = settings.logoPosition || 'top-right'
      const logoRight = logoPos.includes('right')
      const logoTop = logoPos.includes('top')

      const logoX = logoRight ? width - targetLogoWidth - margin : margin
      let logoY = logoTop ? margin : height - targetLogoHeight - margin

      if (logoPos === wmPos) {
        logoY = isTop
          ? margin + totalHeight + Math.round(margin * 0.6)
          : height - totalHeight - targetLogoHeight - Math.round(margin * 1.3)
      }

      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
      ctx.shadowBlur = 6
      ctx.drawImage(logoImg, logoX, logoY, targetLogoWidth, targetLogoHeight)
      ctx.restore()
    } catch (err) {
      console.warn('Gagal menggambar logo:', err)
    }
  }

  return canvas.toDataURL('image/jpeg', 0.92)
}
