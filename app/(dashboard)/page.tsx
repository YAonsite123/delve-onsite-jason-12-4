"use client"
import React, { useEffect, useState } from "react";
import { RoomCell } from "@/app/components/dashboard/RoomCell";
import { CreateRoomButton } from "@/app/components/dashboard/CreateRoomButton";
import supabaseService from "@/app/lib/services/supabase.service";
import { Share2Icon } from "@radix-ui/react-icons";
import { uploadEntries } from "@/app/lib/utils/upload-helper";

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
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [user, setUser] = useState<any | null>(null);
  const folderInputRef = React.useRef<HTMLInputElement>(null);

  const fetchRooms = async () => {
    // 0. Fetch Favorites
    const favResp = await supabaseService.fetchFavoriteRoomIds();
    let favs = new Set<string>();
    if (favResp.success && favResp.data) {
      favs = new Set(favResp.data);
      setFavoriteIds(favs);
    }

    // 1. Owned Rooms
    const response = await supabaseService.fetchRoomsOwnedByUser();
    let ownedRooms: Room[] = [];
    if (response.success && response.data) {
      ownedRooms = response.data;
      // Sort favorites first
      ownedRooms.sort((a, b) => {
        const aFav = favs.has(a.id) ? 1 : 0;
        const bFav = favs.has(b.id) ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });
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
    const finalShared = uniqueShared.filter(r => !ownedIds.has(r.id));
    
    // Sort shared: favorites first
    finalShared.sort((a, b) => {
        const aFav = favs.has(a.id) ? 1 : 0;
        const bFav = favs.has(b.id) ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

    setSharedRooms(finalShared);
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

  const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
    // Optimistic update
    const newFavs = new Set(favoriteIds);
    if (isFavorite) {
        newFavs.delete(id); // Removing
    } else {
        newFavs.add(id); // Adding
    }
    setFavoriteIds(newFavs);

    const response = await supabaseService.toggleFavorite(id, !isFavorite); // Pass DESIRED state?
    // Wait, service toggleFavorite takes (roomId, isFavorite). 
    // My implementation: if (isFavorite) delete else insert. 
    // So I should pass the CURRENT state "isFavorite" (true means remove) 
    // OR the DESIRED state? 
    // Looking at my service impl: "if (isFavorite) { remove } else { add }". 
    // So I should pass the CURRENT `isFavorite` boolean.
    // But to be safe/clear, I'll check the service impl again.
    // Service: if (isFavorite) { delete ... }
    // So yes, pass the CURRENT state.

    if (!response.success) {
        // Revert
        setFavoriteIds(prev => {
            const next = new Set(prev);
            if (isFavorite) next.add(id); else next.delete(id);
            return next;
        });
        alert("Failed to update favorite");
    } else {
        // Re-sort lists to reflect new order?
        // It's better to re-fetch or just re-sort locally.
        // Since render logic filters by favorites, triggering a re-render with new favoriteIds 
        // won't automatically re-sort the "rooms" and "sharedRooms" state arrays 
        // unless I re-sort them in the effect or here.
        // I'll just re-fetch to keep it simple and consistent, or extract sort logic.
        // Fetching is safer.
        fetchRooms();
    }
  };

  const handleImportClick = () => folderInputRef.current?.click();

  const handleImportRoom = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      
      const firstPath = files[0].webkitRelativePath;
      const folderName = firstPath.split('/')[0] || "Imported Room";
      
      const createResp = await supabaseService.createNewRoom();
      if (!createResp.success || !createResp.data) {
          alert("Failed to create room");
          return;
      }
      const newRoomId = createResp.data.id;
      
      await supabaseService.updateRoom(newRoomId, { title: folderName });
      
      const entries = Array.from(files).map(f => ({
          path: f.webkitRelativePath || f.name,
          file: f
      }));
      
      await uploadEntries(entries, newRoomId, null);
      fetchRooms();
      if (folderInputRef.current) folderInputRef.current.value = "";
  };

  return (
    <main className="flex flex-col space-y-8 w-[95%] pt-6 mx-auto">
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleImportRoom}
        className="hidden"
        {...{ webkitdirectory: "", directory: "" } as any}
      />

      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col space-y-2 items-left">
          <h1 className="text-2xl font-semibold text-gray-900">Home</h1>
          <span className="text-sm">Authenticated as <span className="font-medium">{user?.email}</span></span>
        </div>

        <div className="flex flex-row items-center space-x-2">
            <button 
                onClick={handleImportClick}
                className="p-2 bg-white border border-gray-200 rounded hover:bg-gray-50 text-gray-700 flex items-center justify-center h-full"
                title="Import Folder as Room"
            >
                <Share2Icon className="w-4 h-4" />
            </button>
            <CreateRoomButton />
        </div>
      </div>

      <div className="flex flex-col space-y-4">
        {/* Favorites Section */}
        {favoriteIds.size > 0 && (
            <div className="flex flex-col space-y-4 pb-4">
                <div className="flex flex-row justify-between border-b border-gray-200 pb-4">
                    <span className="text-xs uppercase opacity-60 font-semibold tracking-wider text-gray-900">Favorites</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[...rooms, ...sharedRooms]
                        .filter(r => favoriteIds.has(r.id))
                        .map(room => (
                        <RoomCell
                            key={`fav-${room.id}`}
                            name={room.title}
                            id={room.id}
                            modified_datetime={room.updated_at}
                            type={rooms.find(r => r.id === room.id) ? "owner" : "viewer"}
                            onDelete={handleDeleteRoom}
                            onRename={handleRenameRoom}
                            fileExtensions={room.files?.map(f => f.extension)}
                            isFavorited={true}
                            onToggleFavorite={handleToggleFavorite}
                        />
                    ))}
                </div>
            </div>
        )}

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
                        isFavorited={favoriteIds.has(room.id)}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ))}
            </div>
        )}
      </div>

      <div className="flex flex-col space-y-4 pb-10">
        <div className="flex flex-row justify-between border-b border-gray-200 pb-2">
          <span className="text-xs uppercase opacity-60 font-semibold tracking-wider text-gray-900">
            Previously accessed rooms
          </span>
        </div>
        
        {sharedRooms.length === 0 ? (
            <div className="text-gray-400 text-sm py-10 text-center rounded-md">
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
                        fileExtensions={room.files?.map(f => f.extension)}
                        isFavorited={favoriteIds.has(room.id)}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ))}
            </div>
        )}
      </div>
    </main>
  );
};

export default Dashboard;
