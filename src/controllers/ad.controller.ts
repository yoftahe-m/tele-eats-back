import { Request, Response } from "express";
import { fetchAds, createAd, fetchHomeAds } from "../services/ad.service";

export const postAd = async (req: any, res: Response) => {
  const { id } = req.user;
  const { description, businessId } = req.body;

  try {
    const ad = await createAd(
      businessId,
      description,
      req.file as Express.Multer.File,
      id
    );

    res.status(201).json(ad);
  } catch (error) {
    console.log(error);
    res.status(400).json(error);
  }
};

export const getAds = async (req: Request, res: Response) => {
  const { location } = req.query;

  try {
    const ads = await fetchAds(location as string);
    res.status(201).json(ads);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};

export const getHomeAds = async (req: Request, res: Response) => {
  try {
    const response = await fetchHomeAds();
    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ message: (error as Error).message });
  }
};
