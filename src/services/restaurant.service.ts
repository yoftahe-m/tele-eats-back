import supabase from '../config/supabase';

const uploadImagesToSupabase = async (files: Express.Multer.File[], id: string, bucket: string) => {
  const uploadedImages: string[] = [];

  for (const file of files) {
    const filePath = `${id}/${file.originalname}`;

    const { data, error } = await supabase.storage.from(bucket).upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

    console.log(error);
    if (error) throw new Error(`File upload failed: ${error.message}`);

    const publicURL = supabase.storage.from(bucket).getPublicUrl(filePath);
    uploadedImages.push(publicURL.data.publicUrl);
  }

  return uploadedImages;
};

export const fetchRestaurant = async (id: string, user_id: string) => {
  const { data: restaurant, error: restaurantError } = await supabase.from('restaurant_summary').select('*').eq('id', id).single();

  if (restaurantError) throw restaurantError;

  const { data: bookmark, error: bookmarkError } = await supabase
    .from('bookmarked_restaurants')
    .select('id')
    .eq('restaurant_id', id)
    .eq('user_id', user_id)
    .is('menu_id', null)
    .maybeSingle();

  if (bookmarkError) throw bookmarkError;

  return {
    ...restaurant,
    bookmarked: !!bookmark,
  };
};

export const fetchFeaturedRestaurants = async (page: number, size: number, user_id: string) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('restaurant_summary')
    .select(
      `
      *,
      bookmarked_restaurants!left (
        user_id,
        menu_id
      )
      `,
      {
        count: 'exact',
      }
    )
    .order('featured', { ascending: false })
    .range(from, to);

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  return {
    restaurants: data?.map((restaurant) => ({
      ...restaurant,
      bookmarked:
        restaurant.bookmarked_restaurants?.some((b: { user_id: string; menu_id: string | null }) => b.user_id === user_id && b.menu_id === null) ||
        false,
    })),
    total: count,
    totalPages,
  };
};

export const filterRestaurants = async (value: string, page: number, size: number) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('restaurant_summary')
    .select('*', {
      count: 'exact',
    })
    .ilike('name', `%${value}%`)
    .range(from, to);
  if (error) throw error;
  const totalPages = Math.ceil(count! / pageSize);
  return {
    restaurants: data,
    total: count,
    totalPages,
  };
};
export const filterMenus = async (value: string, page: number, size: number) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('menus_summary')
    .select('*', {
      count: 'exact',
    })
    .ilike('name', `%${value}%`)
    .range(from, to);
  if (error) throw error;
  const totalPages = Math.ceil(count! / pageSize);
  return {
    menus: data,
    total: count,
    totalPages,
  };
};

export const addRestaurant = async (
  user_id: string,
  name: string,
  location: string,
  description: string,
  phone: string,
  coordinate: { latitude: number; longitude: number },
  files: Express.Multer.File[]
) => {
  const { data, error } = await supabase
    .from('restaurants')
    .insert({
      name,
      location,
      description,
      images: [],
      coordinate,
      phone,
    })
    .select()
    .single();

  console.log(error);
  if (error) throw error;

  let images: string[] = [];
  if (files) images = await uploadImagesToSupabase(files, data.id, 'restaurant-images');

  const { error: imagesError } = await supabase.from('restaurants').update({ images, user_id }).eq('id', data.id);

  console.log(imagesError);
  if (imagesError) throw imagesError;

  return data;
};

export const updateRestaurant = async (
  user_id: string,
  name: string,
  location: string,
  description: string,
  phone: string,
  coordinate: { latitude: number; longitude: number },
  id: string,
  oldImages: string,
  files?: Express.Multer.File[]
) => {
  let images: string[] = [];
  if (files) images = await uploadImagesToSupabase(files, id, 'restaurant-images');

  const { data, error } = await supabase
    .from('restaurants')
    .update({
      name,
      location,
      description,
      coordinate,
      phone,
      images: [...(oldImages?.length > 0 ? oldImages.split(',') : []), ...images],
    })
    .eq('id', id);

  if (error) throw error;

  return data;
};

export const fetchMineRestaurants = async (page: number, size: number, user_id: string) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('restaurant_summary')
    .select('*', {
      count: 'exact',
    })
    .eq('user_id', user_id)
    .order('created_at')
    .range(from, to);

  if (error) throw error;

  console.log(data);

  const totalPages = Math.ceil(count! / pageSize);

  return { restaurants: data, total: count, totalPages };
};

export const savedRestaurants = async (page: number, size: number, userId: string) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('bookmarked_restaurants')
    .select('restaurant:restaurant_summary(*)', {
      count: 'exact',
    })
    .eq('user_id', userId)
    .is('menu_id', null)
    .order('created_at')
    .range(from, to);

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  return { restaurants: data.map((item) => item.restaurant), total: count, totalPages };
};

export const savedMenus = async (page: number, size: number, userId: string) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('bookmarked_restaurants')
    .select('menu:menus_summary(*)', {
      count: 'exact',
    })
    .eq('user_id', userId)
    .not('menu_id', 'is', null)
    .order('created_at')
    .range(from, to);

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  return { menus: data.map((item) => item.menu), total: count, totalPages };
};

export const saveRestaurant = async (user_id: string, restaurant_id: string, menu_id?: string) => {
  const { data: bookmarked, error: bookmarkedError } = await supabase
    .from('bookmarked_restaurants')
    .select('*')
    .eq('user_id', user_id)
    .eq('restaurant_id', restaurant_id)
    .is('menu_id', menu_id ?? null);

  if (bookmarkedError) throw bookmarkedError;

  if (bookmarked.length > 0) {
    const { data, error } = await supabase.from('bookmarked_restaurants').delete().eq('id', bookmarked[0].id);

    if (error) throw error;

    return data;
  } else {
    const { data, error } = await supabase
      .from('bookmarked_restaurants')
      .insert({
        user_id,
        restaurant_id,
        menu_id,
      })
      .select();

    if (error) throw error;

    return data;
  }
};

export const RestaurantRatings = async (page: number, size: number, menu_id: string, user_id: string) => {
  const pageSize = size || 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('reviews')
    .select('*,user:users(*)', { count: 'exact' })
    .eq('menu_id', menu_id)
    .order('created_at')
    .range(from, to);

  if (error) throw error;

  const totalPages = Math.ceil(count! / pageSize);

  const { data: myReview, error: myReviewError } = await supabase
    .from('reviews')
    .select('*')
    .eq('menu_id', menu_id)
    .eq('user_id', user_id)
    .maybeSingle();

  if (myReviewError) throw myReviewError;
  return {
    reviews: data.map((i) => ({
      id: i.id,
      created_at: i.created_at,
      review: i.review,
      rating: i.rating,
      full_name: i.user.full_name,
      picture: i.user.picture,
    })),
    total: count,
    totalPages,
    myReview,
  };
};

export const rateMenu = async (menu_id: string, rating: number, review: string, user_id: string) => {
  const { data: reviewed, error: reviewedError } = await supabase.from('reviews').select('*').eq('user_id', user_id).eq('menu_id', menu_id);

  if (reviewedError) throw reviewedError;

  if (reviewed.length > 0) {
    const { data: editReview, error: editReviewError } = await supabase
      .from('reviews')
      .update({
        rating,
        review,
      })
      .eq('user_id', user_id)
      .eq('menu_id', menu_id);

    if (editReviewError) throw editReviewError;

    return editReview;
  } else {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user_id,
        menu_id: menu_id,
        rating,
        review,
      })
      .select();

    if (error) throw error;

    return data;
  }
};

export const addMenu = async (
  name: string,
  description: string,
  price: number,
  category: string,
  restaurant_id: string,
  file: Express.Multer.File
) => {
  const { data, error } = await supabase
    .from('menus')
    .insert({
      name,
      description,
      category,
      price,
    })
    .select()
    .single();

  if (error) throw error;

  let images: string[] = [];
  if (file) images = await uploadImagesToSupabase([file], data.id, 'menu-images');

  const { error: imageError } = await supabase.from('menus').update({ image: images[0], restaurant_id }).eq('id', data.id);

  if (imageError) throw imageError;

  return data;
};

export const updateMenu = async (name: string, description: string, price: number, category: string, id: string, file?: Express.Multer.File) => {
  let images: string[] = [];
  if (file) images = await uploadImagesToSupabase([file], id, 'menu-images');

  const { data, error } = await supabase
    .from('menus')
    .update(
      file
        ? {
            name,
            description,
            category,
            price,
            image: images[0],
          }
        : {
            name,
            description,
            category,
            price,
          }
    )
    .eq('id', id);

  if (error) throw error;

  return data;
};

export const removeMenu = async (id: string) => {
  const { data, error } = await supabase.from('menus').delete().eq('id', id);

  if (error) throw error;

  return data;
};
