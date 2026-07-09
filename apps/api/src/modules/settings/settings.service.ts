// settings service — thin wrapper over the singleton settings document.
import { settingsRepository } from './settings.repository';
import type { UpdateSettingsInput } from './settings.validation';

export const settingsService = {
  get() {
    return settingsRepository.getSingleton();
  },
  update(data: UpdateSettingsInput) {
    return settingsRepository.update(data);
  },
};
