// banners controller — parses req/res, delegates to banners.service.ts (covers banners + sliders).
import { createCrudController } from '../../utils/crud.controller';
import { bannersService, slidersService } from './banners.service';
import type { IBanner, ISlider } from '../../models';
import type { PaginationQuery } from '../../utils/commonValidation';
import type { CreateBannerInput, UpdateBannerInput, CreateSliderInput, UpdateSliderInput } from './banners.validation';

export const bannersController = createCrudController<IBanner, PaginationQuery, CreateBannerInput, UpdateBannerInput>(
  bannersService,
  'Banner',
);

export const slidersController = createCrudController<ISlider, PaginationQuery, CreateSliderInput, UpdateSliderInput>(
  slidersService,
  'Slider',
);
