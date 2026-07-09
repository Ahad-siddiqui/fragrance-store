// refunds repository — Mongoose queries for the Refunds module.
import { Refund, type IRefund } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const refundsRepository = createCrudRepository<IRefund>(Refund, []);
