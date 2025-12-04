import React from "react";
import { IoMdDownload } from "react-icons/io";
import {
  AiOutlineMinus,
  AiOutlineFileAdd,
  AiOutlineFileExclamation,
} from "react-icons/ai";
import { GoPlus } from "react-icons/go";
import { HiMiniMagnifyingGlass } from "react-icons/hi2";
import { FaCheck } from "react-icons/fa6";
import { GrInProgress } from "react-icons/gr";
import { useRoomStore } from "@/app/lib/store/roomStore";

interface AdministrativeControlsProps {
  isOwner: boolean;
  onUpload?: () => void;
}

const AdministrativeControls: React.FC<AdministrativeControlsProps> = ({ isOwner, onUpload }) => {
  if (!isOwner) return null;
  return (
    <>
      <AiOutlineFileAdd
        className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
        onClick={onUpload}
        title="Upload File"
      />
      <AiOutlineFileExclamation
        className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
        onClick={() => {}}
      />
    </>
  );
};

interface RoomToolbarProps {
  onUpload?: () => void;
  onAddFolder?: () => void;
  isOwner?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
}

const RoomToolbar: React.FC<RoomToolbarProps> = ({ 
  onUpload, 
  onAddFolder, 
  isOwner = false,
  onZoomIn,
  onZoomOut,
  onResetZoom
}) => {
  const { saveStatus } = useRoomStore();

  return (
    <main className="w-full h-10 bg-gray-50 border-b border-gray-200 flex flex-row items-center px-4 justify-between">
      <div className="flex flex-row items-center space-x-6 text-gray-900 h-full w-full justify-between">
        <div className="flex flex-row items-center space-x-4">
          <div className="flex flex-row p-2.5 pl-0 items-center space-x-4 border-r border-gray-200 pr-4 h-full">
            <GoPlus
              className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
              onClick={onAddFolder}
              title="New Folder"
            />
            <HiMiniMagnifyingGlass
              className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
              onClick={() => { }}
            />
            <AiOutlineMinus
              className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
              onClick={() => { }}
            />
          </div>
          {(saveStatus === 'saving' || saveStatus === 'idle') && (
            <GrInProgress
              className={`w-4 h-4 ${saveStatus === 'saving' ? 'text-yellow-500' : 'text-gray-400'}`}
              title={saveStatus === 'saving' ? "Saving" : "Idle"}
            />
          )}
          {saveStatus === 'saved' && <FaCheck className="w-4 h-4 text-green-500" title="Saved" />}
        </div>
        
        <div className="flex flex-row items-center space-x-4">
          <IoMdDownload
            className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
            onClick={() => {}}
          />
          <AdministrativeControls isOwner={isOwner} onUpload={onUpload} />
        </div>
      </div>
    </main>
  );
};

export { RoomToolbar };
