const MAX_SIDE = 1280 // pixels; big enough for the gallery, much smaller than a phone photo (4000+ px)
const JPEG_QUALITY = 0.8 // 80%: the eye can't see the difference, the file is about 5 times smaller

// Makes a photo smaller in the browser before it is uploaded, so students download ~200 KB instead of ~4 MB.
// It draws the photo on a hidden <canvas> at the new size and saves the canvas as a JPG file.
// Resolves to a new File. If the photo is already small, the original file is kept.
export async function resizePhoto(file) {
  const image = await createImageBitmap(file) // reads the file into pixels
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height)) // never make it bigger
  if (scale === 1 && file.size < 300 * 1024) return file

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff' // a PNG with see-through parts gets a white background (JPG has no transparency)
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  // toBlob uses a callback, so we wrap it in a Promise to be able to "await" it
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg'
  return new File([blob], name, { type: 'image/jpeg' })
}
