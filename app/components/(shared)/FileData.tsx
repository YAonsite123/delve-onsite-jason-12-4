import { OpenInNewWindowIcon, InfoCircledIcon } from "@radix-ui/react-icons";
import { GiDoor } from "react-icons/gi";

const FileData = () => {
  return (
    <main className="min-h-[20%] bg-gray-50 border-t-[0.25px] border-opacity-10 flex flex-row px-4 py-2 justify-between align-baseline">
      <div className="flex flex-row">
        <GiDoor className="w-5 h-5 mr-2 mt-1 text-gray-900" />
        <div className="flex flex-col space-x-4">
          <h1 className="text-xl">Room 2</h1>{" "}
          {/* should be editable and dynamic */}
          {/* variably load icon depending on if you're owner/viewer (pencil, indicating its editable/eye icon) */}
        </div>
      </div>
      <div className="flex flex-row space-x-4">
        <OpenInNewWindowIcon className="w-4 h-4 mt-1 text-gray-900 hover:cursor-pointer hover:opacity-60" />
        <InfoCircledIcon className="w-4 h-4 mt-1 text-gray-900 hover:cursor-pointer hover:opacity-60" />
      </div>
    </main>
  );
};

export { FileData };
