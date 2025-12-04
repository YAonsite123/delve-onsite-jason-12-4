import supabase_client from "../client";
import supabase_server from "../server";

type Response = {
  data?: any; // GENERIC ON purpose
  success: boolean;
  error?: string;
};

// --- STRUCTURES ---
type RoomCreationStructure = {
  owner_id: string;
  data_room_type: "private" | "public";
};

interface Methods {
  // checking if user is logged in (we automatically do so?)
  // checking all rooms owned by user
  // checking all rooms accessible by user
  // rooms
  // checking if user is admin
  // checking if user has previously accessed this room
  // creating a new room
  // deleting a room
  // sharing a room to another user (by email)
  // creating access codes for room
  // files
  // fetching files in a folder
  // fetching 1st surface files in a room
  // uploading a file to a room
  // deleting a file from a room
  // cookies?
  // p1
  // hiding a file behind only admin view
  // selecting multiple files and previewing, or downloading as zip/individual files
  // setting expiration dates on files
}

class Client implements Methods {
  // --- USER METHODS ---
  async registerUser(): Promise<Response> {
    // if not logged in, register user (and check if email exists)
  }
  async fetchCurrentUser(): Promise<boolean> {
    const user = await supabase_client.auth.getUser();
    return user.data.user ? true : false;
  }

  async fetchRoomsOwnedByUser(): Promise<Response> {
    // fetch all rooms where user is owner, match uid
  }

  async fetchRoomsAccessibleByUser(): Promise<Response> {
    // fetch all rooms where user has access AND is not owner, match uid in access list
  }

  // --- ROOM METHODS ---
  async checkIfUserIsAdminOfRoom(roomId: string) {
    // does user id match room owner id
  }

  async checkIfUserHasAccessedRoom(roomId: string) {
    // check in cookies if this user has accessed this room before
  }

  async createNewRoom(): Promise<Response> {
    const insertion = {
      owner_id: supabase_client.auth.getUser().then((u) => u.data.user?.id),
      data_room_type: "private" as const,
    };
    const { data, error } = await supabase_client
      .from("data_rooms")
      .insert([insertion])
      .select()
      .single();

    if (error || !data)
      return { success: false, error: "Couldn't insert a new room." };

    return { data, success: true };
  }
  // --- FILE METHODS ---
}

const supabaseService = new Client();
export default supabaseService;
