// roles repository — Mongoose queries for the Role Management module.
import { Role, type IRole } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const rolesRepository = createCrudRepository<IRole>(Role, ['name']);
