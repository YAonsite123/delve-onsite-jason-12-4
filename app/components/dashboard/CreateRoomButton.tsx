"use client"
import React from "react"
import { PlusIcon } from "@radix-ui/react-icons";
import { useRouter } from "next/navigation";

const CreateRoomButton = () => {
    const router = useRouter();
    const [loading, setLoading] = React.useState(false);

    const create = async () => {
        setLoading(true);
        const response = await fetch('/api/rooms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },  
        });
        const result = await response.json();

        if (!result.success) { 
            setLoading(false); 
            return 
        }
        
        router.push(`/rooms/${result.data.id}`);
    }

    return (
        <button 
            className="px-4 py-1.5 bg-blue-500 gap-x-2 text-white border-gray-100 border-[0.75px] border-opacity-10 rounded-sm items-center justify-center flex flex-row space-x-1 border hover:opacity-80 hover:cursor-pointer"
            onClick={create}
            disabled={loading}
        >
            <PlusIcon className="w-5 h-5" />
            <span className={loading ? "opacity-60" : "text-lg font-medium"}>Create new</span>
        </button>
    );
}

export { CreateRoomButton }

