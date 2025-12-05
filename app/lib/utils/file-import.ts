import JSZip from 'jszip';

export interface FileEntry {
  path: string;
  file: File;
}

export const processFileEntry = async (item: any, path: string = ''): Promise<FileEntry[]> => {
  if (item.isFile) {
    return new Promise((resolve) => {
      item.file((file: File) => {
        resolve([{ path: path + file.name, file }]);
      });
    });
  } else if (item.isDirectory) {
    const dirReader = item.createReader();
    const entries = await new Promise<any[]>((resolve) => {
      dirReader.readEntries((entries: any[]) => resolve(entries));
    });
    const promises = entries.map((entry) => processFileEntry(entry, path + item.name + '/'));
    const results = await Promise.all(promises);
    return results.flat();
  }
  return [];
};

export const processZip = async (file: File): Promise<FileEntry[]> => {
  const zip = await JSZip.loadAsync(file);
  const entries: FileEntry[] = [];
  
  for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
    if (!zipEntry.dir) {
      const blob = await zipEntry.async('blob');
      // Basic mime type detection or default
      const name = zipEntry.name.split('/').pop() || 'file';
      const extractedFile = new File([blob], name); 
      entries.push({ path: relativePath, file: extractedFile });
    }
  }
  return entries;
};

