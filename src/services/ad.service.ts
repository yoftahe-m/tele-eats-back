import { v4 as uuidv4 } from "uuid";

import supabase from "../config/supabase";

const uploadImage = async (
  file: Express.Multer.File,
  businessId: string,
  bucket: string
) => {
  const fileId = uuidv4();
  const path = `${businessId}/${fileId}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file.buffer, {
      cacheControl: "0",
      contentType: file.mimetype,
      upsert: true,
    });

  if (error) throw new Error(`File upload failed: ${error.message}`);

  const publicURL = supabase.storage.from(bucket).getPublicUrl(path);

  return publicURL.data.publicUrl;
};

export const createAd = async (
  business_id: string,
  description: string,
  file: Express.Multer.File,
  user_id: string
) => {
  const image = await uploadImage(file, business_id, "ads");

  const { data, error } = await supabase
    .from("ads")
    .insert({ business_id, description, image, user_id });

  if (error) throw error;

  return data;
};

export const fetchAds = async (location: string) => {
  const { data, error } = await supabase
    .from("ads")
    .select("*")
    .eq("location", location);

  if (error) throw error;

  return [];
};

export const fetchHomeAds = async () => {
  const { data, error } = await supabase.from("ads").select(`
    id,
    description,
    image,
    business:business_id (
      *
    )
  `);

  if (error) throw error;

  const grouped = data.reduce((acc: Record<string, any[]>, ad) => {
    // Explicitly cast the business object structure
    const business = ad.business as unknown as { type: string };
    const type = business.type;
    
    acc[type] = acc[type] || [];
    acc[type].push(ad);
    return acc;
  }, {});

  return Object.entries(grouped).map(([type, ads]) => ({
    type,
    ads
  }));
};
