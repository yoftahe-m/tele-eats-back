import { Request, Response } from 'express';
import {
  fetchRestaurant,
  fetchFeaturedRestaurants,
  filterRestaurants,
  addRestaurant,
  fetchMineRestaurants,
  savedRestaurants,
  saveRestaurant,
  RestaurantRatings,
  rateMenu,
  addMenu,
  updateMenu,
  removeMenu,
  filterMenus,
  updateRestaurant,
  savedMenus
} from '../services/restaurant.service';

export const getRestaurant = async (req: any, res: Response) => {
  const { id } = req.params;
  const { id: user_id } = req.user;

  try {
    const response = await fetchRestaurant(id, user_id);
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const getFeaturedRestaurants = async (req: any, res: Response) => {
  const { id } = req.user;
  const { page, size } = req.query;
  try {
    const response = await fetchFeaturedRestaurants(Number(page), Number(size), id);
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const searchRestaurants = async (req: Request, res: Response) => {
  const { value } = req.params;
  const { page, size } = req.query;

  try {
    const response = await filterRestaurants(value, Number(page), Number(size));
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};
export const searchMenus = async (req: Request, res: Response) => {
  const { value } = req.params;
  const { page, size, outOffRestaurant, outOffMenu } = req.query;

  try {
    const response = await filterMenus(value, Number(page), Number(size));
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const registerRestaurant = async (req: any, res: Response) => {
  const { id: user_id } = req.user;
  const { name, location, description, phone, coord } = req.body;

  try {
    const response = await addRestaurant(user_id, name, location, description, phone, JSON.parse(coord), req.files as Express.Multer.File[]);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const editRestaurant = async (req: any, res: Response) => {
  const { id: user_id } = req.user;
  const { name, location, description, phone, coord,restaurantId, oldImages } = req.body;

  try {
    const response = await updateRestaurant(
      user_id,
      name,
      location,
      description,
      phone,
      JSON.parse(coord),
      restaurantId,
      oldImages,
      req.files as Express.Multer.File[]
    );

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const mineRestaurants = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { page, size } = req.query;

  try {
    const response = await fetchMineRestaurants(Number(page), Number(size), userId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const BookmarkedRestaurants = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { page, size } = req.query;

  try {
    const response = await savedRestaurants(Number(page), Number(size), userId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const BookmarkedMenus = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { page, size } = req.query;

  try {
    const response = await savedMenus(Number(page), Number(size), userId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const BookmarkRestaurant = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { restaurantId, menuId } = req.body;

  try {
    const response = await saveRestaurant(userId, restaurantId, menuId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const RestaurantReviews = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { menu_id, page, size } = req.query;

  try {
    const response = await RestaurantRatings(page, size, menu_id, userId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const reviewMenu = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { id } = req.params;
  const { rating, review } = req.body;

  try {
    const response = await rateMenu(id, Number(rating), review, userId);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const registerMenu = async (req: Request, res: Response) => {
  const { name, description, price, category, restaurantId } = req.body;

  try {
    const response = await addMenu(name, description, Number(price), category, restaurantId, req.file as Express.Multer.File);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const editMenu = async (req: Request, res: Response) => {
  const { name, description, price, category, menuId } = req.body;

  try {
    const response = await updateMenu(name, description, Number(price), category, menuId, req.file as Express.Multer.File);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteMenu = async (req: Request, res: Response) => {
  const { id } = req.params;

  console.log(id);
  try {
    const response = await removeMenu(id);

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};
