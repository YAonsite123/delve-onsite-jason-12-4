"use client"
import { ControlPanel } from "../components/(shared)/ControlPanel"
import { ContentView } from "../components/(shared)/ContentView"
import { FileData } from "../components/(shared)/FileData"

import { useParams } from "next/navigation"

const Room = () => {
    const params = useParams();

    console.log("params in room view", params);

    // check on render if owner or viewer and load respective components
    return <main className="">  
        {/* room view page */}
        <FileData />
        {/* controls area */}
        <ControlPanel />
        {/* content area */}
        <ContentView />
    </main>
}   

export { Room }