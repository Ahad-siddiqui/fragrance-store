// brands repository — Mongoose queries for the Brands module.
import { Brand, type IBrand } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const brandsRepository = createCrudRepository<IBrand>(Brand, ['name']);
