import { IoMdDownload } from "react-icons/io";
import {
  AiOutlineMinus,
  AiOutlineFileAdd,
  AiOutlineFileExclamation,
} from "react-icons/ai";
import { GoPlus } from "react-icons/go";
import { HiMiniMagnifyingGlass } from "react-icons/hi2";

const ControlPanel = () => {
  // if owner, load administrative controls
  const AdministrativeControls = () => {
    return (
      <>
        <AiOutlineFileAdd
          className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
          onClick={() => {}}
        />
        <AiOutlineFileExclamation
          className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
          onClick={() => {}}
        />
      </>
    );
  };

  return (
    <main className="h-[20%] bg-gray-50 border-b-[0.25px] border-opacity-10 flex flex-row">
      <div className="flex w-full justify-between p-4">
        <div className="flex flex-row space-x-4 text-gray-900">
          <AiOutlineMinus
            className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
            onClick={() => {}}
          />
          <HiMiniMagnifyingGlass
            className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
            onClick={() => {}}
          />
          <GoPlus
            className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
            onClick={() => {}}
          />
        </div>
        <div className="inline-flex flex-row space-x-4 text-gray-900">
          <IoMdDownload
            className="w-5 h-5 hover:cursor-pointer hover:opacity-60"
            onClick={() => {}}
          />
          <AdministrativeControls />
        </div>
      </div>
    </main>
  );
};

export { ControlPanel };
