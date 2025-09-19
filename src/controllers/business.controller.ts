import { Request, Response } from "express";

import {
  addBusiness,
  startBusiness,
  stopBusiness,
  restartBusiness,
  verifyBusiness,
  denyBusiness,
  fetchMyBusinesses,
  findBusinesses,
  findBusiness,
  likeDislikeBusiness,
  saveUnsaveBusiness,
  LikedBusinesses,
  savedBusinesses,
  rateBusiness,
  ratedBusinesses,
  mineBusiness,
} from "../services/business.service";

export const registerBusiness = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { name, location, coords, type, description, socials } = req.body;

  try {
    const response = await addBusiness(
      userId,
      name,
      type,
      location,
      description,
      JSON.parse(coords),
      JSON.parse(socials),
      req.files as Express.Multer.File[]
    );

    res.status(201).json(response);
  } catch (error) {
    console.log(error);
    res.status(400).json(error);
  }
};

export const activateBusiness = async (req: Request, res: Response) => {
  const { name, location, path } = req.body;

  try {
    const business = await startBusiness(name, location, path);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const disableBusiness = async (req: Request, res: Response) => {
  const { id } = req.body;

  try {
    const business = await stopBusiness(id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const enableBusiness = async (req: Request, res: Response) => {
  const { id } = req.body;

  try {
    const business = await restartBusiness(id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const approveBusiness = async (req: Request, res: Response) => {
  const { id } = req.body;

  try {
    const business = await verifyBusiness(id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const rejectBusiness = async (req: Request, res: Response) => {
  const { id } = req.body;

  try {
    const business = await denyBusiness(id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const myBusinesses = async (req: any, res: Response) => {
  const { id: userId } = req.user;
  const { page, size } = req.query;

  try {
    const business = await fetchMyBusinesses(
      Number(page),
      Number(size),
      userId
    );

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const myBusiness = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const business = await mineBusiness(id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const reactBusiness = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const business = await likeDislikeBusiness(
      id,
      "99727dcc-a985-4883-9c40-944c1e8f122c"
    );

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const favoriteBusinesses = async (req: any, res: Response) => {
  const { id } = req.user;
  const { page } = req.query;
  try {
    const business = await LikedBusinesses(Number(page), id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const bookmarkBusiness = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const business = await saveUnsaveBusiness(
      id,
      "99727dcc-a985-4883-9c40-944c1e8f122c"
    );

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const bookmarkedBusinesses = async (req: any, res: Response) => {
  const { id } = req.user;
  const { page } = req.query;
  try {
    const business = await savedBusinesses(Number(page), id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const reviewBusiness = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { rating, message } = req.body;

  try {
    const business = await rateBusiness(
      id,
      "99727dcc-a985-4883-9c40-944c1e8f122c",
      Number(rating),
      message
    );

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const reviewedBusinesses = async (req: any, res: Response) => {
  const { id } = req.user;
  const { page } = req.query;
  try {
    const business = await ratedBusinesses(Number(page), id);

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const searchBusinesses = async (req: Request, res: Response) => {
  const { text, coords, page } = req.query;

  try {
    const response = await findBusinesses(
      text as string,
      JSON.parse(coords as string),
      Number(page),
    );

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const getBusiness = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const business = await findBusiness(
      id,
      "99727dcc-a985-4883-9c40-944c1e8f122c"
    );

    res.status(201).json(business);
  } catch (error) {
    res.status(400).json(error);
  }
};
