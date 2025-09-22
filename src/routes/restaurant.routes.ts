import multer from 'multer';
import { Router } from 'express';

import {
  getRestaurant,
  getFeaturedRestaurants,
  searchRestaurants,
  registerRestaurant,
  mineRestaurants,
  BookmarkedRestaurants,
  BookmarkedMenus,
  BookmarkRestaurant,
  RestaurantReviews,
  reviewMenu,
  registerMenu,
  editMenu,
  deleteMenu,
  searchMenus,
  editRestaurant,
} from '../controllers/restaurant.controller';
import authorizer from '../middlewares/authorizer';

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router = Router();

router.post('/register', authorizer, upload.array('images', 4), registerRestaurant);
router.post('/edit', authorizer, upload.array('images', 4), editRestaurant);
router.post('/menu/register', authorizer, upload.single('image'), registerMenu);
router.post('/menu/edit', authorizer, upload.single('image'), editMenu);
router.delete('/menu/delete/:id', authorizer, deleteMenu);
router.get('/get/:id', authorizer, getRestaurant);
router.get('/featured', authorizer, getFeaturedRestaurants);
router.get('/search/:value', searchRestaurants);
router.get('/menus/search/:value', searchMenus);
router.get('/mine', authorizer, mineRestaurants);
router.get('/bookmarked', authorizer, BookmarkedRestaurants);
router.get('/menus/bookmarked', authorizer, BookmarkedMenus);
router.post('/bookmark', authorizer, BookmarkRestaurant);
router.get('/reviews', authorizer, RestaurantReviews);
router.post('/review/:id', authorizer, reviewMenu);

export default router;
