"use client"

import { FaGoogleDrive } from "react-icons/fa"
import { HiHomeModern } from "react-icons/hi2"
import { Share2Icon } from "@radix-ui/react-icons"

import { CreateRoomButton } from "@/app/components/dashboard/CreateRoomButton"
import { RoomCell } from "@/app/components/dashboard/RoomCell"
import { useDashboardHook } from "@/app/lib/hooks/useDashboardHook"

const Dashboard = () => {
  const {
    state,
    folderInputRef,
    handleDeleteRoom,
    handleRenameRoom,
    handleUpdateDescription,
    handleToggleFavorite,
    handleImportClick,
    handleImportRoom,
    handleGoogleDriveImport,
  } = useDashboardHook()

  const { rooms, sharedRooms, favoriteIds, user, googleAuth } = state

  return (
    <main className="flex flex-col space-y-8 w-[95%] pt-6 mx-auto">
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleImportRoom}
        className="hidden"
        {...({ webkitdirectory: "", directory: "" } as any)}
      />

      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-row items-end justify-center">
        <HiHomeModern className="w-16 h-16 text-gray-900 mt-1 mr-4" />  
        <div className="flex flex-col space-y-2 items-left">
          <h1 className="text-2xl text-gray-900">Home</h1>
            <span className="text-sm">
              Authenticated as <span className="font-medium">{user?.email}</span>
            </span>
        </div>
        </div>

        <div className="flex flex-row items-center space-x-2">
            <button 
                onClick={handleGoogleDriveImport}
            className={`p-2 bg-white border border-gray-200 rounded 
            hover:bg-gray-50 text-gray-700 flex items-center justify-center 
            h-full cursor-pointer ${!googleAuth ? "opacity-40" : ""}`}
            title={
              googleAuth
                ? "Import from Google Drive"
                : "Sign in with Google to use Drive"
            }
            >
                <FaGoogleDrive className="w-4 h-4" />
            </button>
            <button 
                onClick={handleImportClick}
            className="p-2 bg-white border border-gray-200 rounded 
            hover:bg-gray-50 text-gray-700 flex items-center justify-center 
            h-full cursor-pointer"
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
            <div
              className="flex flex-row justify-between border-b border-gray-200 
              pb-4"
            >
              <span
                className="text-xs uppercase opacity-60 font-semibold 
                tracking-wider text-gray-900"
              >
                Favorites
              </span>
                </div>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 
              lg:grid-cols-4 xl:grid-cols-5 gap-4"
            >
                    {[...rooms, ...sharedRooms]
                .filter((r) => favoriteIds.has(r.id))
                .map((room) => (
                        <RoomCell
                            key={`fav-${room.id}`}
                            name={room.title}
                            id={room.id}
                            modified_datetime={room.updated_at}
                    type={
                      rooms.find((r) => r.id === room.id) ? "owner" : "viewer"
                    }
                            onDelete={handleDeleteRoom}
                            onRename={handleRenameRoom}
                            onUpdateDescription={handleUpdateDescription}
                            description={room.description}
                            files={room.files}
                            isFavorited={true}
                            onToggleFavorite={handleToggleFavorite}
                        />
                    ))}
                </div>
            </div>
        )}

        <div
          className="flex flex-row justify-between border-b border-gray-200 
          pb-4"
        >
          <span
            className="text-xs uppercase opacity-60 font-semibold 
            tracking-wider text-gray-900"
          >
            Your rooms
          </span>
        </div>
        
        {rooms.length === 0 ? (
          <div
            className="text-gray-400 text-sm py-12 text-center bg-opacity-10 
            rounded-md"
          >
                You haven't created any rooms yet.
            </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 
            lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {rooms.map((room) => (
                    <RoomCell
                        key={room.id}
                        name={room.title}
                        id={room.id}
                        modified_datetime={room.updated_at}
                        type="owner"
                        onDelete={handleDeleteRoom}
                        onRename={handleRenameRoom}
                        onUpdateDescription={handleUpdateDescription}
                        description={room.description}
                        files={room.files}
                        isFavorited={favoriteIds.has(room.id)}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ))}
            </div>
        )}
      </div>

      <div className="flex flex-col space-y-4 pb-10">
        <div
          className="flex flex-row justify-between border-b border-gray-200 
          pb-2"
        >
          <span
            className="text-xs uppercase opacity-60 font-semibold 
            tracking-wider text-gray-900"
          >
            Previously accessed rooms
          </span>
        </div>
        
        {sharedRooms.length === 0 ? (
            <div className="text-gray-400 text-sm py-10 text-center rounded-md">
                No shared rooms accessed recently.
            </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 
            lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {sharedRooms.map((room) => (
                    <RoomCell
                        key={room.id}
                        name={room.title}
                        id={room.id}
                        modified_datetime={room.updated_at}
                        type="viewer"
                        files={room.files}
                        description={room.description}
                        isFavorited={favoriteIds.has(room.id)}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ))}
            </div>
        )}
      </div>
    </main>
  )
}

export default Dashboard
