import React from "react";
import { IoMdDownload } from "react-icons/io";
import {
  AiOutlineMinus,
  AiOutlineFileAdd,
  AiOutlineFileExclamation,
} from "react-icons/ai";
import { GoPlus, GoFileZip } from "react-icons/go";
import { HiMiniMagnifyingGlass } from "react-icons/hi2";
import { FaCheck } from "react-icons/fa6";
import { GrInProgress } from "react-icons/gr";
import { useRoomStore } from "@/app/lib/store/roomStore";
import { OpenInNewWindowIcon } from "@radix-ui/react-icons";

interface AdministrativeControlsProps {
  isOwner: boolean;
  onUpload?: () => void;
  onImport?: () => void;
}

const AdministrativeControls: React.FC<AdministrativeControlsProps> = ({ isOwner, onUpload, onImport }) => {
  if (!isOwner) return null;
  return (
    <>
      <button onClick={onUpload} title="Upload" className="hover:opacity-60">
        <AiOutlineFileAdd className="w-5 h-5" />
      </button>
      <button onClick={onImport} title="Import" className="hover:opacity-60">
        <GoFileZip className="w-5 h-5" />
      </button>
      <button onClick={() => {}} title="Alert" className="hover:opacity-60">
        <AiOutlineFileExclamation className="w-5 h-5" />
      </button>
    </>
  );
};

interface RoomToolbarProps {
  onUpload?: () => void;
  onImport?: () => void;
  onAddFolder?: () => void;
  isOwner?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  onDownload?: () => void;
  onOpenNewTab?: () => void;
}

const RoomToolbar: React.FC<RoomToolbarProps> = ({ 
  onUpload, 
  onImport,
  onAddFolder, 
  isOwner = false,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onDownload,
  onOpenNewTab
}) => {
  const { saveStatus } = useRoomStore();

  return (
    <main className="w-full h-10 bg-gray-50 border-b border-gray-200 flex flex-row items-center px-4 justify-between">
      <div className="flex flex-row items-center space-x-6 text-gray-900 h-full w-full justify-between">
        <div className="flex flex-row items-center space-x-4">
          <div className="flex flex-row p-2.5 pl-0 items-center space-x-4 border-r border-gray-200 pr-4 h-full">
            <button onClick={onZoomIn || onAddFolder} title={onZoomIn ? "Zoom In" : "New Folder"} className="hover:opacity-60">
                <GoPlus className="w-5 h-5" />
            </button>
            <button onClick={onResetZoom} title="Reset Zoom" className="hover:opacity-60">
                <HiMiniMagnifyingGlass className="w-5 h-5" />
            </button>
            <button onClick={onZoomOut} title="Zoom Out" className="hover:opacity-60">
                <AiOutlineMinus className="w-5 h-5" />
            </button>
          </div>
          {(saveStatus === 'saving' || saveStatus === 'idle') && (
            <GrInProgress
              className={`w-4 h-4 ${saveStatus === 'saving' ? 'text-yellow-500 animate-spin' : 'text-gray-400'}`}
              title={saveStatus === 'saving' ? "Saving" : "Idle"}
            />
          )}
          {saveStatus === 'saved' && <FaCheck className="w-4 h-4 text-green-500" title="Saved" />}
        </div>
        
        <div className="flex flex-row items-center space-x-4">
          <button onClick={onDownload} title="Download File" className="hover:opacity-60">
            <IoMdDownload className="w-5 h-5" />
          </button>
          <button onClick={onOpenNewTab} title="Open in New Tab" className="hover:opacity-60">
            <OpenInNewWindowIcon className="w-5 h-5" />
          </button>
          <AdministrativeControls isOwner={isOwner} onUpload={onUpload} onImport={onImport} />
        </div>
      </div>
    </main>
  );
};

export { RoomToolbar };
