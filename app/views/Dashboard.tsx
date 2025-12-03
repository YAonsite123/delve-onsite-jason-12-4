import { Row } from "@/app/components/(owner)/dashboard/Row";
import { NewRoom } from "../components/(owner)/dashboard/New";

import { RxRows } from "react-icons/rx";
import { BiGrid } from "react-icons/bi";

const Dashboard = () => {
  // row grids first - top level categories are filters/new room creation
  return (
    <main className="flex flex-col space-y-8 w-[95%] pt-6 mx-auto">
      {/* top lvl controls here */}
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-row space-x-4">
          <div
            className="inline-flex rounded-base shadow-xs -space-x-px"
            role="group"
          >
            <button
              type="button"
              className="text-body bg-neutral-primary-soft border border-default hover:bg-neutral-secondary-medium hover:text-heading focus:ring-3 focus:ring-neutral-tertiary-soft font-medium leading-5 rounded-s-base text-sm px-3 py-2 focus:outline-none"
            >
              <RxRows className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="text-body bg-neutral-primary-soft border border-default hover:bg-neutral-secondary-medium hover:text-heading focus:ring-3 focus:ring-neutral-tertiary-soft font-medium leading-5 text-sm px-3 py-2 focus:outline-none"
            >
              <BiGrid className="w-5 h-5" />
            </button>
          </div>
          <div className="">
            <input placeholder={"....to-do"} type="text" className="p-2 border text-sm" />
          </div>
        </div>

        <div className="">
          <NewRoom />
        </div>
      </div>

      {/* rows of rooms here; we map all when laoded */}
      <div className="flex flex-col space-y-1 ">
        <div className="flex flex-row justify-between">
          <span className="text-xs uppercase opacity-60">Your rooms</span>
          <span className="text-xs uppercase opacity-60">...</span>
        </div>
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
        />
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
        />{" "}
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
        />{" "}
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
        />
      </div>

      {/* previously accessed rooms*/}
      <div className="flex flex-col space-y-1 ">
        <div className="flex flex-row justify-between">
          <span className="text-xs uppercase opacity-60">
            Previously accessed rooms
          </span>
          <span className="text-xs uppercase opacity-60">...</span>
        </div>
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
          type={"viewer"}
        />{" "}
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
          type={"viewer"}
        />{" "}
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
          type={"viewer"}
        />{" "}
        <Row
          name="chud"
          id={1}
          created_datetime="12-3-25:12:01:00"
          modified_datetime="12-3-25:12:57:02"
          type={"viewer"}
        />
      </div>
    </main>
  );
};

export default Dashboard;
