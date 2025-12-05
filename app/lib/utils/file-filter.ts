import { minimatch } from 'minimatch';

export function filterHiddenFiles(files: any[], patterns: string[]) {
  if (patterns.length === 0) return files;
  return files.filter(file => {
    // Ensure we check against the full relative path if available, or filename
    // FileNode usually has 'filename', sometimes 'path' if it was just uploaded but not refreshed
    // In Supabase/FileExplorer, 'filename' is the name.
    // However, glob patterns might match against folders?
    // The current requirement is "hide certain files/folders". 
    // If we hide a folder, we should hide its content.
    // But here we are filtering a flat list of files/folders or just files?
    // The input 'files' array usually contains FileNode objects.
    
    const name = file.filename || file.name || "";
    
    // Simple check: does the filename match any pattern?
    // If patterns include folders (e.g. "secret/*"), we need the full path.
    // But our FileNode structure is flat with 'folder_id'. 
    // Constructing the full path is hard here without the folder tree.
    // For now, let's assume patterns match against the filename/foldername directly.
    
    // Fix: Ensure minimatch is called correctly.
    // If minimatch is imported as a named export, this is correct.
    
    return !patterns.some(pattern => minimatch(name, pattern));
  });
}

