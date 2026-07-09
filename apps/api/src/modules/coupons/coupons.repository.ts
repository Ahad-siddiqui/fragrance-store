// coupons repository — Mongoose queries for the Coupons module.
import { Coupon, type ICoupon } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const couponsRepository = createCrudRepository<ICoupon>(Coupon, ['code']);
