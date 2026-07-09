// blog service — generic CRUD plus slug generation and author stamping
// (the logged-in admin who wrote the post).
import { blogRepository } from './blog.repository';
import { createCrudService } from '../../utils/crud.service';
import { slugify } from '../../utils/slugify';
import { AppError } from '../../utils/appError';
import type { IBlogPost } from '../../models';

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await blogRepository.findOne({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    suffix += 1;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export const blogService = {
  ...createCrudService<IBlogPost>(blogRepository, {
    resourceName: 'Blog post',
    beforeCreate: async (data, actorId) => {
      if (!data.title) throw new AppError('Title is required', 422, 'VALIDATION_ERROR');
      return { ...data, slug: await uniqueSlug(data.title), author: actorId as never };
    },
    beforeUpdate: async (id, data) => {
      if (!data.title) return data;
      return { ...data, slug: await uniqueSlug(data.title, id) };
    },
  }),

  async getById(id: string) {
    const post = await blogRepository.findByIdPopulated(id);
    if (!post) throw new AppError('Blog post not found', 404, 'NOT_FOUND');
    return post;
  },
};
