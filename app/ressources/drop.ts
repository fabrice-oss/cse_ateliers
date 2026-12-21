export type DroppedFile = { file: File; path: string };

export async function droppedFiles(
  transfer: DataTransfer,
): Promise<DroppedFile[]> {
  const results: DroppedFile[] = [];
  async function visit(entry: FileSystemEntry, prefix = '') {
    const path = prefix + entry.name;
    if (entry.isFile) {
      if (entry.name === '.DS_Store' || entry.name.startsWith('._')) return;
      const file = await new Promise<File>((resolve, reject) =>
        (entry as FileSystemFileEntry).file(resolve, reject),
      );
      results.push({ file, path });
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      for (;;) {
        const entries = await new Promise<FileSystemEntry[]>(
          (resolve, reject) => reader.readEntries(resolve, reject),
        );
        if (!entries.length) break;
        for (const child of entries) await visit(child, path + '/');
      }
    }
  }
  // Capture all handles while the drop event still grants access.
  const items = Array.from(transfer.items).filter(
    (item) => item.kind === 'file',
  );
  const entries = items.map(
    (item) => item.webkitGetAsEntry?.() || item.getAsFile(),
  );
  if (!entries.length) entries.push(...Array.from(transfer.files));
  for (const entry of entries) {
    if (!entry) throw Error('Dépôt illisible. Utilisez le bouton Importer.');
    if (entry instanceof File)
      results.push({
        file: entry,
        path: entry.webkitRelativePath || entry.name,
      });
    else await visit(entry);
  }
  if (!results.length) throw Error('Aucun fichier à importer.');
  return results;
}
