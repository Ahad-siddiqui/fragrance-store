// banners repository — Mongoose queries for the Banners/Sliders module.
import { Banner, Slider, type IBanner, type ISlider } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const bannersRepository = createCrudRepository<IBanner>(Banner, ['title']);
export const slidersRepository = createCrudRepository<ISlider>(Slider, ['title']);
