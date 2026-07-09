// settings repository — Settings is a singleton: one document holds
// store-wide configuration. Read creates it with defaults on first access.
import { Settings, type ISettings } from '../../models';

export const settingsRepository = {
  async getSingleton() {
    const existing = await Settings.findOne();
    if (existing) return existing;
    return Settings.create({});
  },

  update(data: Partial<ISettings>) {
    return Settings.findOneAndUpdate({}, data, { new: true, upsert: true, runValidators: true });
  },
};
