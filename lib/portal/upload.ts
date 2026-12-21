export const chunkSize = 3_500_000;
export const maxFileSize = 50_000_000;
export const allowedDocument =
  /\.(pdf|docx?|xlsx?|pptx?|png|jpe?g|odt|ods|csv|zip)$/i;

export function chunkKeys(upload: string, size: number) {
  if (
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(upload) ||
    !Number.isSafeInteger(size) ||
    size <= chunkSize ||
    size > maxFileSize
  )
    return [];
  return Array.from(
    { length: Math.ceil(size / chunkSize) },
    (_, index) => 'part-' + upload + '-' + index,
  );
}
