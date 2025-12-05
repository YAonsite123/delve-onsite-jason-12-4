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
  pan: { x: number; y: number };
  onPanChange: (pan: { x: number; y: number }) => void;
  onFilesDrop?: (files: FileList) => void;
  onRefresh?: () => void;
}

const RoomContent: React.FC<Props> = ({ 
  files, 
  folders, 
  selectedFile, 
  onSelectFile, 
  onFolderExpand,
  controlPanel,
  zoomLevel,
  pan,
  onPanChange,
  onFilesDrop,
  onRefresh
}) => {
    return (
      <main className="grid grid-cols-[25%_1fr] min-h-[90vh] bg-white mx-4 border border-gray-200 rounded-xs overflow-hidden shadow-sm">
          <FileExplorer 
            files={files} 
            folders={folders} 
            onFileSelect={onSelectFile} 
            onFolderExpand={onFolderExpand}
            onFilesDrop={onFilesDrop}
            onRefresh={onRefresh}
          />
          <FilePreview 
            file={selectedFile} 
            toolbar={controlPanel} 
            zoomLevel={zoomLevel}
            pan={pan}
            onPanChange={onPanChange}
          />
      </main>
    );
}

export { RoomContent }
