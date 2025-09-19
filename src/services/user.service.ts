import { v4 as uuidv4 } from 'uuid';

import supabase, { supabaseAdmin } from '../config/supabase';

const uploadImage = async (file: Express.Multer.File, userId: string, bucket: string) => {
  await supabase.storage.from(bucket).remove([userId]);

  const fileId = uuidv4();
  const path = `${userId}/${fileId}`;

  const { data, error } = await supabase.storage.from(bucket).upload(path, file.buffer, {
    cacheControl: '0',
    contentType: file.mimetype,
    upsert: true,
  });

  if (error) throw new Error(`File upload failed: ${error.message}`);

  const publicURL = supabase.storage.from(bucket).getPublicUrl(path);

  return publicURL.data.publicUrl;
};

// Register User
export const register = async (email: string, password: string, full_name: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name },
    },
  });

  if (error) throw error;

  return {
    user: {
      id: data.user!.id,
      email: data.user!.email,
      phone: data.user!.phone,
      fullName: data.user!.user_metadata.full_name,
      profilePic: data.user!.user_metadata.profile_pic || null,
      created_at: data.user!.created_at,
    },
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
  };
};

// Login User
export const login = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      phone: data.user.phone,
      fullName: data.user.user_metadata.full_name,
      profilePic: data.user.user_metadata.profile_pic || null,
      created_at: data.user.created_at,
    },
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
  };
};

// Logout User
export const logout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;

  return true;
};

// Fetch New Token
export const fetchToken = async (refreshToken: string) => {
  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error) throw error;

  return {
    accessToken: data.session?.access_token,
    refreshToken: data.session?.refresh_token,
  };
};

// update username
export const updateName = async (userId: string, full_name: string) => {
  const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    user_metadata: { full_name },
  });

  if (error) throw error;

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      phone: data.user.phone,
      fullName: data.user.user_metadata.full_name,
      profilePic: data.user.user_metadata.profile_pic || null,
      created_at: data.user.created_at,
    },
  };
};

// update profile pic
export const updateProfilePic = async (userId: string, file: Express.Multer.File) => {
  const profile_pic = await uploadImage(file, userId, 'profile-pics');

  const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, { user_metadata: { profile_pic } });

  if (error) throw error;

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      phone: data.user.phone,
      fullName: data.user.user_metadata.full_name,
      profilePic: data.user.user_metadata.profile_pic,
      created_at: data.user.created_at,
    },
  };
};
