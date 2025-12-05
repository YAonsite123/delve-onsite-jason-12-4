import supabase_client from "../supabase/client"
import { generateAccessCode } from "../utils/code/generator"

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
  fetchRoomMetadata(roomId: string, accessCode?: string): Promise<Response>;
  fetchRoomContent(roomId: string, accessCode?: string): Promise<Response>;
  fetchFolderContent(roomId: string, folderId: string, accessCode?: string): Promise<Response>;
  uploadFile(roomId: string, folderId: string | null, file: File): Promise<Response>;
  updateRoom(roomId: string, updates: { title?: string; description?: string; visibility?: "public" | "private" }): Promise<Response>;
  deleteRoom(roomId: string): Promise<Response>;
  fetchRoomsOwnedByUser(): Promise<Response>;
  getCurrentUser(): Promise<any>;
  generateCode(roomId: string): Promise<Response>;
  grantAccessByEmail(roomId: string, email: string): Promise<Response>;
  getRoomAccess(roomId: string): Promise<Response>;
  verifyCode(roomId: string, code: string): Promise<Response>;
  // Checks if current user has access to a room
  checkUserAccess(roomId: string): Promise<boolean>;
  // Updates file content and metadata
  updateFile(fileId: string, file: File): Promise<Response>;
  // Downloads a file from storage
  downloadFile(storageUrl: string): Promise<{ data: Blob | null; error: string | null }>;

  // Favorites
  fetchFavoriteRoomIds(): Promise<{ success: boolean; data?: string[]; error?: string }>;
  toggleFavorite(roomId: string, isFavorite: boolean): Promise<Response>;
}

class Client implements Methods {
  // --- USER METHODS ---
  async fetchCurrentUser(): Promise<boolean> {
    const user = await supabase_client.auth.getUser()
    return user.data.user ? true : false
  }

  async fetchRoomsOwnedByUser(): Promise<Response> {
    const { data: { user } } = await supabase_client.auth.getUser()
    if (!user) return { success: false, error: "Unauthorized" }

    const { data, error } = await supabase_client
      .from("rooms")
      .select("*, files(extension)")
      .eq("owner_id", user.id)
      .order('updated_at', { ascending: false })

    if (error) return { success: false, error: error.message }
    return { success: true, data }
  }

  async deleteRoom(roomId: string): Promise<Response> {
    const { error } = await supabase_client
      .from("rooms")
      .delete()
      .eq("id", roomId)
      
    if (error) return { success: false, error: error.message }
    return { success: true }
  }

  async fetchRoomsAccessibleByUser(): Promise<Response> {
    return { success: false, error: "Not implemented" }
  }

  // --- ROOM METHODS ---
  async checkIfUserIsAdminOfRoom(roomId: string) {
    // does user id match room owner id
  }

  async checkIfUserHasAccessedRoom(roomId: string) {
    // check in cookies if this user has accessed this room before
  }

  async createNewRoom(): Promise<Response> {
    const { data: { user } } = await supabase_client.auth.getUser()
    
    const insertion = {
      owner_id: user?.id,
      title: "Untitled",
      visibility: "private"
    }

    const { data, error } = await supabase_client
      .from("rooms")
      .insert([insertion])
      .select()
      .single()

    if (error || !data)
      return { success: false, error: error?.message || "Couldn't insert a new room." }

    return { data, success: true }
  }
  async getCurrentUser() {
    const { data: { user } } = await supabase_client.auth.getUser()
    return user
  }

  async fetchRoomMetadata(roomId: string, accessCode?: string): Promise<Response> {
    if (accessCode) {
       const { data, error } = await supabase_client.rpc('get_room_metadata_with_code', { p_room_id: roomId, p_code: accessCode });
       if (error) return { success: false, error: error.message };
       if (!data) return { success: false, error: "Room not found or access denied" };
       return { success: true, data: { ...data, users: { email: data.owner_email } } };
    }

    const { data, error } = await supabase_client
      .from("rooms")
      .select("*, users:owner_id(email)")
      .eq("id", roomId)
      .maybeSingle()

    if (error) return { success: false, error: error.message }
    if (!data) return { success: false, error: "Room not found" }

    return { success: true, data }
  }

  async fetchRoomContent(roomId: string, accessCode?: string): Promise<Response> {
    if (accessCode) {
       const { data, error } = await supabase_client.rpc('get_room_content_with_code', { p_room_id: roomId, p_code: accessCode })
       if (error) return { success: false, error: error.message }
       return { success: true, data }
    }

    const { data: files, error } = await supabase_client.from("files").select("*").eq("room_id", roomId).is("folder_id", null)
    if (error) return { success: false, error: error.message }

    const { data: folders, error: f_error } = await supabase_client.from("folders").select("*").eq("room_id", roomId).is("parent_id", null)
    if (f_error) return { success: false, error: f_error.message }

    return { success: true, data: { files, folders } }
  }

  async fetchFolderContent(roomId: string, folderId: string, accessCode?: string): Promise<Response> {
    if (accessCode) {
       const { data, error } = await supabase_client.rpc('get_folder_content_with_code', { p_room_id: roomId, p_folder_id: folderId, p_code: accessCode })
       if (error) return { success: false, error: error.message }
       return { success: true, data }
    }

    const { data: files, error } = await supabase_client.from("files").select("*").eq("room_id", roomId).eq("folder_id", folderId)
    if (error) return { success: false, error: error.message }

    const { data: folders, error: f_error } = await supabase_client.from("folders").select("*").eq("room_id", roomId).eq("parent_id", folderId)
    if (f_error) return { success: false, error: f_error.message }

    return { success: true, data: { files, folders } }
  }

  async uploadFile(roomId: string, folderId: string | null, file: File): Promise<Response> {
    const path = `${roomId}/${crypto.randomUUID()}-${file.name}`
    const { error } = await supabase_client.storage.from("files").upload(path, file)
    if (error) return { success: false, error: error.message }

    const { data: { publicUrl } } = supabase_client.storage.from("files").getPublicUrl(path)

    const { data: dbData, error: dbError } = await supabase_client.from("files").insert({
      room_id: roomId,
      folder_id: folderId,
      filename: file.name,
      extension: file.name.split('.').pop(),
      mime_type: file.type,
      size_bytes: file.size,
      storage_url: publicUrl
    }).select().single()

    if (dbError) return { success: false, error: dbError.message }
    return { success: true, data: dbData }
  }

  async updateRoom(roomId: string, updates: { title?: string; description?: string; visibility?: "public" | "private" }): Promise<Response> {
    const { data, error } = await supabase_client
      .from("rooms")
      .update(updates)
      .eq("id", roomId)
      .select()
      .single()
      
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  }

  async generateCode(roomId: string): Promise<Response> {
    const code = generateAccessCode()
    const { data, error } = await supabase_client
      .from("codes")
      .insert({ room_id: roomId, code: code })
      .select()
      .single()
    
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  }

  async grantAccessByEmail(roomId: string, email: string): Promise<Response> {
    const { data: userData, error: userError } = await supabase_client
      .from("users")
      .select("id")
      .eq("email", email)
      .single()

    if (userError || !userData) return { success: false, error: "User not found" }

    const { error } = await supabase_client
      .from("room_access")
      .insert({ room_id: roomId, user_id: userData.id })

    if (error) return { success: false, error: error.message }
    return { success: true }
  }

  async getRoomAccess(roomId: string): Promise<Response> {
    const { data: users, error: usersError } = await supabase_client
      .from("room_access")
      .select("user:users(email)")
      .eq("room_id", roomId)

    const { data: codes, error: codesError } = await supabase_client
      .from("codes")
      .select("*")
      .eq("room_id", roomId)

    if (usersError || codesError) return { success: false, error: "Failed to fetch access info" }
    
    const flatUsers = users?.map((u: any) => u.user?.email).filter(Boolean) || []
    
    return { success: true, data: { users: flatUsers, codes: codes || [] } }
  }

  async verifyCode(roomId: string, code: string): Promise<Response> {
    const { data, error } = await supabase_client
      .from("codes")
      .select("*")
      .eq("room_id", roomId)
      .eq("code", code)
      .single()

    if (error || !data) return { success: false, error: "Invalid code" }
    return { success: true, data }
  }
  
  async checkUserAccess(roomId: string): Promise<boolean> {
    const { data: { user } } = await supabase_client.auth.getUser()
    if (!user) return false
      
    const { data: room } = await supabase_client.from("rooms").select("owner_id").eq("id", roomId).maybeSingle()
    if (room?.owner_id === user.id) return true
      
    const { data: access } = await supabase_client.from("room_access").select("id").eq("room_id", roomId).eq("user_id", user.id).maybeSingle()
    if (access) return true
      
    return false
  }

  async updateFile(fileId: string, file: File): Promise<Response> {
    const { data: existing } = await supabase_client.from("files").select("room_id").eq("id", fileId).single()
    if (!existing) return { success: false, error: "File not found" }
      
    const path = `${existing.room_id}/${crypto.randomUUID()}-${file.name}`
    const { error: uploadError } = await supabase_client.storage.from("files").upload(path, file)
    if (uploadError) return { success: false, error: uploadError.message }
      
    const { data: { publicUrl } } = supabase_client.storage.from("files").getPublicUrl(path)
      
    const { data, error } = await supabase_client
      .from("files")
      .update({ 
        storage_url: publicUrl,
        size_bytes: file.size,
      })
      .eq("id", fileId)
      .select()
      .single()
        
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  }

  async downloadFile(storageUrl: string): Promise<{ data: Blob | null; error: string | null }> {
    try {
      const url = new URL(storageUrl)
      const pathParts = url.pathname.split('/files/')
      if (pathParts.length < 2) return { data: null, error: "Invalid URL format" }
      const path = pathParts[1]
        
      const { data, error } = await supabase_client.storage.from("files").download(decodeURIComponent(path))
      if (error) return { data: null, error: error.message }
      return { data, error: null }
    } catch (e) {
      return { data: null, error: "Failed to parse URL" }
    }
  }

  async fetchRoomsSharedWithUser(): Promise<Response> {
    const { data: { user } } = await supabase_client.auth.getUser()
    if (!user) return { success: false, error: "Unauthorized" }

    const { data: accessData, error: accessError } = await supabase_client
      .from("room_access")
      .select("room_id")
      .eq("user_id", user.id)

    if (accessError) return { success: false, error: accessError.message }
    
    const roomIds = accessData.map((a: any) => a.room_id)
    if (roomIds.length === 0) return { success: true, data: [] }

    return this.fetchRoomsByIds(roomIds)
  }

  async fetchRoomsByIds(roomIds: string[]): Promise<Response> {
    if (roomIds.length === 0) return { success: true, data: [] }
      
    const { data, error } = await supabase_client
      .from("rooms")
      .select("*, files(extension)")
      .in("id", roomIds)
      .order('updated_at', { ascending: false })
        
    if (error) return { success: false, error: error.message }
    return { success: true, data }
  }

  async createFolder(roomId: string, name: string, parentId: string | null): Promise<Response> {
    let query = supabase_client.from("folders").select("id").eq("room_id", roomId).eq("name", name);
    if (parentId) query = query.eq("parent_id", parentId);
    else query = query.is("parent_id", null);
    
    const { data: existingFolder } = await query.single();
    
    if (existingFolder) return { success: true, data: existingFolder };

    const { data, error } = await supabase_client
      .from("folders")
      .insert({ room_id: roomId, name: name, parent_id: parentId })
      .select()
      .single();
      
      if (error) return { success: false, error: error.message };
    return { success: true, data };
  }

  async fetchFavoriteRoomIds(): Promise<{ success: boolean; data?: string[]; error?: string }> {
    const { data: { user } } = await supabase_client.auth.getUser()
    if (!user) return { success: false, error: "Unauthorized" }

    const { data, error } = await supabase_client
      .from("favorites")
      .select("room_id")
      .eq("user_id", user.id)

    if (error) return { success: false, error: error.message }
    return { success: true, data: data.map((f: any) => f.room_id) }
  }

  async toggleFavorite(roomId: string, isFavorite: boolean): Promise<Response> {
    const { data: { user } } = await supabase_client.auth.getUser()
    if (!user) return { success: false, error: "Unauthorized" }

    if (isFavorite) {
      // Remove favorite (current status is true, so toggle means remove)
      const { error } = await supabase_client
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("room_id", roomId)
      
      if (error) return { success: false, error: error.message }
    } else {
      // Add favorite
      const { error } = await supabase_client
        .from("favorites")
        .insert({ user_id: user.id, room_id: roomId })
      
      if (error) return { success: false, error: error.message }
    }
    return { success: true }
  }
}

const supabaseService = new Client()
export default supabaseService

