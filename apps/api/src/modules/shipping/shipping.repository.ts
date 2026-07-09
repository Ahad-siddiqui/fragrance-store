// shipping repository — Mongoose queries for the Shipping module (zones + methods).
import { ShippingZone, ShippingMethod, type IShippingZone, type IShippingMethod } from '../../models';
import { createCrudRepository } from '../../utils/crud.repository';

export const zonesRepository = createCrudRepository<IShippingZone>(ShippingZone, ['name']);
export const methodsRepository = createCrudRepository<IShippingMethod>(ShippingMethod, ['name']);

export function findMethodsByZone(zoneId: string) {
  return ShippingMethod.find({ zone: zoneId }).sort('rate').lean();
}

// Case-sensitive exact match against the zone's `regions` array is fine for
// now — later work may want normalized/fuzzy region matching.
export function findZoneForRegion(region: string) {
  return ShippingZone.findOne({ regions: region, status: 'active' });
}
