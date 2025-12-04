"use client";
import { FileExplorer, FileNode, FolderNode } from "./FileExplorer";
import { FilePreview } from "./FilePreview";

interface Props {
  files: FileNode[];
  folders: FolderNode[];
  selectedFile: FileNode | null;
  onSelectFile: (file: FileNode) => void;
  onFolderExpand: (folderId: string) => Promise<void>;
  controlPanel: React.ReactNode;
  zoomLevel: number;
}

const RoomContent: React.FC<Props> = ({ 
  files, 
  folders, 
  selectedFile, 
  onSelectFile, 
  onFolderExpand,
  controlPanel,
  zoomLevel
}) => {
    return (
      <main className="grid grid-cols-[25%_1fr] min-h-[90vh] bg-white mx-4 border border-gray-200 rounded-xs overflow-hidden shadow-sm">
          <FileExplorer 
            files={files} 
            folders={folders} 
            onFileSelect={onSelectFile} 
            onFolderExpand={onFolderExpand}
          />
          <FilePreview 
            file={selectedFile} 
            toolbar={controlPanel} 
            zoomLevel={zoomLevel}
          />
      </main>
    );
}

export { RoomContent }
