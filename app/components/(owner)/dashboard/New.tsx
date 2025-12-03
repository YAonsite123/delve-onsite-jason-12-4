"use client"
import { AiOutlinePlusSquare } from "react-icons/ai";
const NewRoom = () => {
    // this should create a new room in owner view for owner to add files, make access codes...
    return <button 
        className="px-3 py-2 bg-green-240000 rounded-none text-sm items-center justify-center flex flex-row space-x-1 uppercase border"
        onClick={() => {}}
    >
        <AiOutlinePlusSquare className="w-4 h-4" />
        <span className="">New</span>
    </button>
}

export { NewRoom }