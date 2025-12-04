"use client"
import { AiOutlinePlusSquare } from "react-icons/ai";
import { useRouter } from "next/navigation";
const NewRoom = () => {
    const router = useRouter();
    // this should create a new room in owner view for owner to add files, make access codes...

    const create = async () => {
        // handle creation first,
        // once creation is successful, redirect to newly created room view
        const response = await fetch('/api/supabase/creation/room', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },  
        });
        console.log("response from creating new room", response);
        // if (response.ok) router.replace(`/view/room/{${response.body}}`);

    }

    return <button 
        className="px-3 py-2 bg-green-240000 rounded-none text-sm items-center justify-center flex flex-row space-x-1 uppercase border hover:opacity-80 hover:cursor-pointer"
        onClick={create}
    >
        <AiOutlinePlusSquare className="w-4 h-4" />
        <span className="">New</span>
    </button>
}

export { NewRoom }