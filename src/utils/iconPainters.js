export function drawInstagram(ctx, s) {
  const r = s * 0.22
  const grad = ctx.createLinearGradient(0, s, s, 0)
  grad.addColorStop(0,    '#f09433')
  grad.addColorStop(0.25, '#e6683c')
  grad.addColorStop(0.5,  '#dc2743')
  grad.addColorStop(0.75, '#cc2366')
  grad.addColorStop(1,    '#bc1888')
  ctx.fillStyle = grad
  roundRect(ctx, 0, 0, s, s, r)
  ctx.fill()

  ctx.strokeStyle = '#fff'
  ctx.lineWidth = s * 0.07
  ctx.lineCap = 'round'

  const cx = s * 0.5, cy = s * 0.5
  const bw = s * 0.55, bh = s * 0.44, br = s * 0.12
  const bx = cx - bw / 2, by = cy - bh / 2
  roundRect(ctx, bx, by, bw, bh, br)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy + s * 0.02, s * 0.155, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(cx + bw * 0.38, cy - bh * 0.28, s * 0.045, 0, Math.PI * 2)
  ctx.fill()
}

export function drawTikTok(ctx, s) {
  const r = s * 0.22
  ctx.fillStyle = '#010101'
  roundRect(ctx, 0, 0, s, s, r)
  ctx.fill()

  const cx = s * 0.5, cy = s * 0.5
  drawNote(ctx, '#69C9D0', cx + s * 0.04, cy - s * 0.02, s)
  drawNote(ctx, '#EE1D52', cx - s * 0.04, cy + s * 0.02, s)
  drawNote(ctx, '#ffffff', cx, cy, s)
}

function drawNote(ctx, color, x, y, sz) {
  ctx.fillStyle = color
  const sw = sz * 0.085, stemH = sz * 0.38
  const stemX = x + sz * 0.06, stemY = y - sz * 0.06
  ctx.fillRect(stemX, stemY - stemH, sw, stemH)

  ctx.beginPath()
  ctx.moveTo(stemX + sw, stemY - stemH)
  ctx.bezierCurveTo(
    stemX + sw + sz * 0.2, stemY - stemH,
    stemX + sw + sz * 0.2, stemY - stemH + sz * 0.14,
    stemX + sw, stemY - stemH + sz * 0.2
  )
  ctx.lineTo(stemX + sw, stemY - stemH + sz * 0.1)
  ctx.bezierCurveTo(
    stemX + sw + sz * 0.12, stemY - stemH + sz * 0.08,
    stemX + sw + sz * 0.12, stemY - stemH,
    stemX + sw, stemY - stemH
  )
  ctx.fill()

  ctx.beginPath()
  ctx.ellipse(stemX - sz * 0.06, stemY + sz * 0.02, sz * 0.12, sz * 0.09, -0.4, 0, Math.PI * 2)
  ctx.fill()
}

export function drawLine(ctx, s) {
  const r = s * 0.22
  ctx.fillStyle = '#06C755'
  roundRect(ctx, 0, 0, s, s, r)
  ctx.fill()

  const bw = s * 0.62, bh = s * 0.52
  const bx = (s - bw) / 2, by = s * 0.2
  const br2 = s * 0.1
  const tailX = bx + bw * 0.62

  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(bx + br2, by)
  ctx.lineTo(bx + bw - br2, by)
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + br2)
  ctx.lineTo(bx + bw, by + bh - br2)
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - br2, by + bh)
  ctx.lineTo(tailX + s * 0.07, by + bh)
  ctx.lineTo(tailX + s * 0.02, by + bh + s * 0.1)
  ctx.lineTo(tailX - s * 0.03, by + bh)
  ctx.lineTo(bx + br2, by + bh)
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - br2)
  ctx.lineTo(bx, by + br2)
  ctx.quadraticCurveTo(bx, by, bx + br2, by)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = '#06C755'
  ctx.lineWidth = s * 0.065
  ctx.lineCap = 'round'
  const midY = by + bh * 0.45
  for (const x of [0.22, 0.5, 0.78]) {
    ctx.beginPath()
    ctx.moveTo(bx + bw * x, midY - s * 0.07)
    ctx.lineTo(bx + bw * x, midY + s * 0.07)
    ctx.stroke()
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function makeIconTexture(drawFn) {
  const THREE = window.__THREE__ // passed from component
  const canvas = document.createElement('canvas')
  canvas.width = 256; canvas.height = 256
  drawFn(canvas.getContext('2d'), 256)
  return canvas
}
