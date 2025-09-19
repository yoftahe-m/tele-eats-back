import supabase from "../config/supabase";

const uploadImagesToSupabase = async (files: Express.Multer.File[]) => {
  const uploadedImages: string[] = [];

  for (const file of files) {
    const filePath = `business_images/${Date.now()}-${file.originalname}`;

    const { data, error } = await supabase.storage
      .from("businessesImages")
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    console.log(error);
    if (error) throw new Error(`File upload failed: ${error.message}`);

    const publicURL = supabase.storage
      .from("businessesImages")
      .getPublicUrl(filePath);
    uploadedImages.push(publicURL.data.publicUrl);
  }

  return uploadedImages;
};

export const addBusiness = async (
  user_id: string,
  name: string,
  type: string,
  location: string,
  description?: string,
  coords?: any,
  socials?: any,
  files?: Express.Multer.File[]
) => {
  let images: string[] = [];
  if (files) images = await uploadImagesToSupabase(files);
  const { data, error } = await supabase
    .from("businesses")
    .insert({
      name,
      location,
      coords,
      description,
      user_id,
      socials,
      type,
      images,
    })
    .select();
  console.log(error);
  if (error) throw error;

  return data;
};

export const startBusiness = async (
  name: string,
  location: string,
  path: { x: number; y: number }
) => {
  const { data, error } = await supabase
    .from("businesses")
    .insert({ name, location, path })
    .select();

  if (error) throw error;

  return data;
};

export const stopBusiness = async (id: string) => {
  const { error, data } = await supabase
    .from("businesses")
    .update({ is_disabled: true })
    .eq("id", id);

  if (error) throw error;

  return data;
};

export const restartBusiness = async (id: string) => {
  const { error, data } = await supabase
    .from("businesses")
    .update({ is_disabled: false })
    .eq("id", id);

  if (error) throw error;

  return data;
};

export const verifyBusiness = async (id: string) => {
  const { error, data } = await supabase
    .from("businesses")
    .update({ is_verified: true })
    .eq("id", id);

  if (error) throw error;

  return data;
};

export const denyBusiness = async (id: string) => {
  const { error, data } = await supabase
    .from("businesses")
    .update({
      is_verified: true,
      status: "Please provide correct business information",
    })
    .eq("id", id);

  if (error) throw error;

  return data;
};

export const fetchMyBusinesses = async (
  page: number,
  size: number,
  userId: string
) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from("businesses")
    .select("id,name,location,images", {
      count: "exact",
    })
    .eq("user_id", userId)
    .order("created_at")
    .range(from, to);

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  return { businesses: data, total: count, totalPages };
};

export const mineBusiness = async (businessId: string) => {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", businessId);

  if (error) throw error;

  return data[0];
};

export const likeDislikeBusiness = async (
  businessId: string,
  userId: string
) => {
  const { data: liked, error: likedError } = await supabase
    .from("favorites")
    .select("*")
    .eq("user_id", userId)
    .eq("business_id", businessId);

  if (likedError) throw likedError;

  if (liked.length > 0) {
    const { data: dislike, error: dislikeError } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", userId)
      .eq("business_id", businessId);

    if (dislikeError) throw dislikeError;

    return dislike;
  } else {
    const { data: like, error: likeError } = await supabase
      .from("favorites")
      .insert({
        user_id: userId,
        business_id: businessId,
      })
      .select();

    if (likeError) throw likeError;

    return like;
  }
};

export const LikedBusinesses = async (page: number, userId: string) => {
  const pageSize = 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from("favorites")
    .select("businesses (*)", {
      count: "exact",
    })
    .eq("user_id", userId)
    .order("created_at")
    .range(from, to);

  if (error) throw error;

  const businesses = data.map((item) => item.businesses);

  const totalPages = Math.ceil(count! / pageSize);

  console.log({ businesses, total: count, totalPages });

  return { businesses, total: count, totalPages };
};

export const saveUnsaveBusiness = async (
  businessId: string,
  userId: string
) => {
  const { data: bookmarked, error: bookmarkedError } = await supabase
    .from("bookmarks")
    .select("*")
    .eq("user_id", userId)
    .eq("business_id", businessId);

  if (bookmarkedError) throw bookmarkedError;

  if (bookmarked.length > 0) {
    const { data: unBookmark, error: unBookmarkError } = await supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", userId)
      .eq("business_id", businessId);

    if (unBookmarkError) throw unBookmarkError;

    return unBookmark;
  } else {
    const { data: bookmark, error: bookmarkError } = await supabase
      .from("bookmarks")
      .insert({
        user_id: userId,
        business_id: businessId,
      })
      .select();

    if (bookmarkError) throw bookmarkError;

    return bookmark;
  }
};

export const savedBusinesses = async (page: number, userId: string) => {
  const pageSize = 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from("bookmarks")
    .select("businesses (*)", {
      count: "exact",
    })
    .eq("user_id", userId)
    .order("created_at")
    .range(from, to);

  if (error) throw error;

  const businesses = data.map((item) => item.businesses);

  const totalPages = Math.ceil(count! / pageSize);

  return { businesses, total: count, totalPages };
};

export const rateBusiness = async (
  businessId: string,
  userId: string,
  rating: number,
  message?: string
) => {
  console.log(businessId, userId, rating, message);
  const { data: reviewed, error: reviewedError } = await supabase
    .from("reviews")
    .select("*")
    .eq("user_id", userId)
    .eq("business_id", businessId);

  if (reviewedError) throw reviewedError;

  if (reviewed.length > 0) {
    const { data: editReview, error: editReviewError } = await supabase
      .from("reviews")
      .update({
        rating,
        message,
      })
      .eq("user_id", userId)
      .eq("business_id", businessId);

    if (editReviewError) throw editReviewError;

    return editReview;
  } else {
    const { data: review, error: reviewError } = await supabase
      .from("reviews")
      .insert({
        user_id: userId,
        business_id: businessId,
        rating,
        message,
      })
      .select();

    if (reviewError) throw reviewError;

    return review;
  }
};

export const ratedBusinesses = async (page: number, userId: string) => {
  const pageSize = 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from("reviews")
    .select("businesses (*)", {
      count: "exact",
    })
    .eq("user_id", userId)
    .order("created_at")
    .range(from, to);

  if (error) throw error;

  const businesses = data.map((item) => item.businesses);

  const totalPages = Math.ceil(count! / pageSize);

  return { businesses, total: count, totalPages };
};

export const findBusinesses = async (
  text: string,
  coords: { latitude: number; longitude: number },
  page: number
) => {
  const pageSize = 10;
  const offset = (page - 1) * pageSize;

  const { count, error: countError } = await supabase
    .from("businesses")
    .select("*", { count: "exact", head: true })
    .eq("type", text);

  if (countError) throw countError;

  const { data, error } = await supabase.rpc('search_businesses_by_distance', {
    search_type: text,
    user_lat: coords.latitude,
    user_lon: coords.longitude,
    result_limit: pageSize,
    result_offset: offset
  });

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  return {
    businesses: data || [],
    total: count,
    totalPages,
  };
};

export const findBusiness = async (businessId: string, userId: string) => {
  const { data, error } = await supabase
    .from("businesses")
    .select("id,name,location,description,socials,images")
    .eq("id", businessId);

  if (error) throw error;

  const { data: favorite, error: favoriteError } = await supabase
    .from("favorites")
    .select("id")
    .eq("business_id", businessId)
    .eq("user_id", userId);

  if (favoriteError) throw favoriteError;

  const { data: bookmark, error: bookmarkError } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("business_id", businessId)
    .eq("user_id", userId);

  if (bookmarkError) throw bookmarkError;

  const {
    data: reviews,
    error: reviewError,
    count,
  } = await supabase
    .from("reviews")
    .select("message,rating", {
      count: "exact",
    })
    .eq("business_id", businessId)
    .order("created_at")
    .range(0, 4);

  if (reviewError) throw reviewError;

  const { data: myReview, error: myReviewError } = await supabase
    .from("reviews")
    .select("*")
    .eq("business_id", businessId)
    .eq("user_id", userId);

  if (myReviewError) throw myReviewError;

  let business = {
    ...data[0],
    isFavorite: favorite.length === 1,
    isBookmarked: bookmark.length === 1,
    myReview: myReview[0],
    reviews,
    reviewCount: count,
  };

  return business;
};
