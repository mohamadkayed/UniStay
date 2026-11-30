import { t } from './i18n'
// The same rules as the server (server/src/utils/documentUpload.js): a document is a PDF, JPG or PNG up to 5 MB.
// Used before uploading, so the user gets a clear message without waiting for the upload.
export const DOCUMENT_MAX_SIZE_MB = 5
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

// Returns a message for the first problem, or '' when the file is fine
export function checkDocumentFile(file) {
  if (!file) return t('Choose a document first')
  if (!ALLOWED_TYPES.includes(file.type)) return t('Only PDF, JPG or PNG documents are allowed')
  if (file.size > DOCUMENT_MAX_SIZE_MB * 1024 * 1024) return t('The document must be {0} MB or less', [DOCUMENT_MAX_SIZE_MB])
  return ''
}
