// categories repository — Mongoose queries for the Categories module.
import { Category, type ICategory } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const categoriesRepository = {
  ...createCrudRepository<ICategory>(Category, ['name']),
  findAllActive() {
    return Category.find({ status: 'active' }).lean();
  },
};
