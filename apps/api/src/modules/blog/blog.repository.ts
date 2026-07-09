// blog repository — Mongoose queries for the Blog module.
import { BlogPost, type IBlogPost } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

const base = createCrudRepository<IBlogPost>(BlogPost, ['title', 'content']);

export const blogRepository = {
  ...base,
  async list(params: Parameters<typeof base.list>[0], extraFilter = {}) {
    const { items, total } = await base.list(params, extraFilter);
    return { items, total };
  },
  findByIdPopulated(id: string) {
    return BlogPost.findById(id).populate('author', 'name email');
  },
};
