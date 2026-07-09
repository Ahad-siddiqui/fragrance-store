// banners service — homepage/campaign banner & slider management. Two
// generic CRUD services sharing one module since they're both simple,
// tightly related "homepage media" resources.
import { bannersRepository, slidersRepository } from './banners.repository';
import { createCrudService } from '../../utils/crud.service';
import type { IBanner, ISlider } from '../../models';

export const bannersService = createCrudService<IBanner>(bannersRepository, { resourceName: 'Banner' });
export const slidersService = createCrudService<ISlider>(slidersRepository, { resourceName: 'Slider' });
