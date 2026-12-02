// 게시글 첨부 파일 규칙. 글쓰기 화면(브라우저)과 서버가 같이 씁니다.

/** 한 글에 붙일 수 있는 파일 수 */
export const MAX_FILES = 5
/** 한 번에 올릴 수 있는 전체 크기. Vercel이 요청 하나를 약 4.5MB까지만 받기 때문에 그보다 작게 잡았습니다. */
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024

/** 화면에 바로 보여 줄 사진 형식. SVG는 스크립트를 담을 수 있어 받지 않습니다. */
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'] as const

/** 내려받기로만 제공하는 파일 형식 */
export const FILE_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'text/plain': 'txt',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/x-hwp': 'hwp',
  'application/haansofthwp': 'hwp',
  'application/vnd.hancom.hwp': 'hwp',
  'application/vnd.hancom.hwpx': 'hwpx',
}

/** 브라우저가 형식을 비워 보내는 경우가 있어 확장자로도 판단합니다. */
const EXTENSION_TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
  pdf: 'application/pdf', txt: 'text/plain', zip: 'application/zip',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  hwp: 'application/x-hwp', hwpx: 'application/vnd.hancom.hwpx',
}

export const ACCEPT = [...IMAGE_TYPES, ...Object.keys(FILE_TYPES), ...Object.keys(EXTENSION_TYPES).map((e) => `.${e}`)].join(',')

/** 허용된 형식이면 저장할 MIME 형식을, 아니면 null을 돌려줍니다. */
export function resolveType(name: string, type: string): string | null {
  if ((IMAGE_TYPES as readonly string[]).includes(type) || type in FILE_TYPES) return type
  const ext = name.split('.').pop()?.toLowerCase() || ''
  return EXTENSION_TYPES[ext] || null
}

export function isImageType(type: string) {
  return (IMAGE_TYPES as readonly string[]).includes(type)
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}
