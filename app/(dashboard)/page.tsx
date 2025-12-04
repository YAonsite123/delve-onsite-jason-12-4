"use client"
import React, { useEffect, useState } from "react";
import { RoomCell } from "@/app/components/dashboard/RoomCell";
import { CreateRoomButton } from "@/app/components/dashboard/CreateRoomButton";
import supabaseService from "@/app/lib/services/supabase.service";

interface Room {
  id: string;
  title: string;
  updated_at: string;
  owner_id: string;
  files: { extension: string }[];
}

const Dashboard = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sharedRooms, setSharedRooms] = useState<Room[]>([]);
  const [user, setUser] = useState<any | null>(null);

  const fetchRooms = async () => {
    // 1. Owned Rooms
    const response = await supabaseService.fetchRoomsOwnedByUser();
    let ownedRooms: Room[] = [];
    if (response.success && response.data) {
      ownedRooms = response.data;
      setRooms(ownedRooms);
    }

    // 2. Shared Rooms (DB)
    const sharedResponse = await supabaseService.fetchRoomsSharedWithUser();
    let dbSharedRooms: Room[] = [];
    if (sharedResponse.success && sharedResponse.data) {
      dbSharedRooms = sharedResponse.data;
    }

    // 3. Cookie Rooms
    const cookieRoomIds: string[] = [];
    if (typeof document !== 'undefined') {
        const cookies = document.cookie.split('; ');
        cookies.forEach(row => {
            const trimmed = row.trim();
            if (trimmed.startsWith('room_access_')) {
                const parts = trimmed.split('=');
                const key = parts[0];
                // Format: room_access_UUID
                const id = key.replace('room_access_', '');
                if (id.length === 36) cookieRoomIds.push(id);
            }
        });
    }

    let cookieRooms: Room[] = [];
    if (cookieRoomIds.length > 0) {
        const cookieResp = await supabaseService.fetchRoomsByIds(cookieRoomIds);
        if (cookieResp.success && cookieResp.data) {
            cookieRooms = cookieResp.data;
        }
    }

    // 4. Merge and Dedup
    const allShared = [...dbSharedRooms, ...cookieRooms];
    const uniqueShared = Array.from(new Map(allShared.map(r => [r.id, r])).values());
    
    const ownedIds = new Set(ownedRooms.map(r => r.id));
    setSharedRooms(uniqueShared.filter(r => !ownedIds.has(r.id)));
  };

  const fetchUser = async () => {
    const user = await supabaseService.getCurrentUser();
    if (user) {
      setUser(user);
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchUser();
  }, []);

  const handleDeleteRoom = async (id: string) => {
    const response = await supabaseService.deleteRoom(id);
    if (response.success) {
      setRooms(prev => prev.filter(r => r.id !== id));
    } else {
      alert("Failed to delete room");
    }
  };

  const handleRenameRoom = async (id: string, newName: string) => {
    const response = await supabaseService.updateRoom(id, { title: newName });
    if (response.success) {
      setRooms(prev => prev.map(r => r.id === id ? { ...r, title: newName } : r));
    } else {
      alert("Failed to rename room");
    }
  };

  return (
    <main className="flex flex-col space-y-8 w-[95%] pt-6 mx-auto">
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col space-y-2 items-left">
          <h1 className="text-2xl font-semibold text-gray-900">Home</h1>
          <span className="text-sm">Authenticated as <span className="font-medium">{user?.email}</span></span>
        </div>

        <div className="">
          <CreateRoomButton />
        </div>
      </div>

      <div className="flex flex-col space-y-4">
        <div className="flex flex-row justify-between border-b border-gray-200 pb-4">
          <span className="text-xs uppercase opacity-60 font-semibold tracking-wider text-gray-900">Your rooms</span>
        </div>
        
        {rooms.length === 0 ? (
            <div className="text-gray-400 text-sm py-12 text-center bg-opacity-10 rounded-md">
                You haven't created any rooms yet.
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {rooms.map(room => (
                    <RoomCell
                        key={room.id}
                        name={room.title}
                        id={room.id}
                        modified_datetime={room.updated_at}
                        type="owner"
                        onDelete={handleDeleteRoom}
                        onRename={handleRenameRoom}
                        fileExtensions={room.files?.map(f => f.extension)}
                    />
                ))}
            </div>
        )}
      </div>

      {/* Previously Accessed Rooms */}
      <div className="flex flex-col space-y-4 pb-10">
        <div className="flex flex-row justify-between border-b border-gray-200 pb-2">
          <span className="text-xs uppercase opacity-60 font-semibold tracking-wider text-gray-900">
            Previously accessed rooms
          </span>
        </div>
        
        {sharedRooms.length === 0 ? (
            <div className="text-gray-400 text-sm py-10 text-center  rounded-md">
                No shared rooms accessed recently.
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {sharedRooms.map(room => (
                    <RoomCell
                        key={room.id}
                        name={room.title}
                        id={room.id}
                        modified_datetime={room.updated_at}
                        type="viewer"
                        // Viewers typically cannot delete/rename via dashboard list unless allowed.
                        // RoomCell handles menu internally but actions might fail if not owner.
                        // We can disable menu or pass dummy handlers.
                        // For now, let's not pass onDelete/onRename to imply read-only list action
                        // or if they are admins?
                        fileExtensions={room.files?.map(f => f.extension)}
                    />
                ))}
            </div>
        )}
      </div>
    </main>
  );
};

export default Dashboard;
