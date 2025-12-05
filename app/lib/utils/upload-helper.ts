import supabaseService from "@/app/lib/services/supabase.service";

export const uploadEntries = async (entries: { path: string, file: File }[], roomId: string, rootParentId: string | null) => {
    const folderCache = new Map<string, string>();
    
    for (const entry of entries) {
        // Handle webkitRelativePath which usually starts with the folder name itself
        // e.g. "MyFolder/sub/file.txt".
        // We want "MyFolder" to be the room name? 
        // If we are importing INTO a room, "MyFolder" should be a folder in the root.
        
        const parts = entry.path.split('/');
        const fileName = parts.pop();
        const folderPath = parts;
        
        let currentParentId = rootParentId;
        let currentPath = "";
        
        for (const folderName of folderPath) {
            currentPath += (currentPath ? "/" : "") + folderName;
            if (folderCache.has(currentPath)) {
                currentParentId = folderCache.get(currentPath)!;
            } else {
                const resp = await supabaseService.createFolder(roomId, folderName, currentParentId);
                if (resp.success && resp.data) {
                    currentParentId = resp.data.id;
                    folderCache.set(currentPath, currentParentId);
                }
            }
        }
        
        if (fileName) {
             await supabaseService.uploadFile(roomId, currentParentId, entry.file);
        }
    }
};

