const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_FILE_SIZE = 2.5 * 1024 * 1024

export function validateUpload(file) {
  if (!file) return { ok: false, message: 'Please choose a file.' }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, message: 'Only PDF, JPG, JPEG, and PNG files are allowed.' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, message: 'File is too large. Use a file smaller than 2.5 MB for LocalStorage.' }
  }
  return { ok: true }
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({
      name: file.name,
      type: file.type,
      size: file.size,
      dataUrl: reader.result,
    })
    reader.onerror = () => reject(new Error('Unable to read the selected file.'))
    reader.readAsDataURL(file)
  })
}

export function openStoredFile(file) {
  if (!file?.dataUrl) return
  const popup = window.open()
  if (popup) popup.location.href = file.dataUrl
}

export function downloadStoredFile(file) {
  if (!file?.dataUrl) return
  const anchor = document.createElement('a')
  anchor.href = file.dataUrl
  anchor.download = file.name || 'download'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}
