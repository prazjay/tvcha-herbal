/**
 * Hero poster image upload: validation and constants.
 * Accepts JPG, PNG, WebP. Max 8MB. Recommended 1920×1080.
 */

export const ACCEPT_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ACCEPT_EXT = '.jpg,.jpeg,.png,.webp'
export const MAX_SIZE_BYTES = 8 * 1024 * 1024 // 8MB
export const MAX_SIZE_LABEL = '8MB'
export const RECOMMENDED_DIMENSIONS = '1920×1080'

export function validateHeroPosterFile(file) {
  if (!file || !(file instanceof File)) return { valid: false, error: 'Please select an image file.' }
  if (!ACCEPT_TYPES.includes(file.type)) {
    return { valid: false, error: 'Only JPG, PNG and WebP images are allowed.' }
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { valid: false, error: `Image must be under ${MAX_SIZE_LABEL}.` }
  }
  return { valid: true }
}
