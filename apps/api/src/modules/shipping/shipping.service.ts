// shipping service — zone/method CRUD plus rate calculation for the Shipping module.
import { ShippingZone, ShippingMethod, type IShippingZone, type IShippingMethod } from '../../models';
import { zonesRepository, methodsRepository, findZoneForRegion } from './shipping.repository';
import { createCrudService } from '../../utils/crud.service';
import { AppError } from '../../utils/appError';

export const zonesService = createCrudService<IShippingZone>(zonesRepository, {
  resourceName: 'Shipping zone',
});

export const methodsService = createCrudService<IShippingMethod>(methodsRepository, {
  resourceName: 'Shipping method',
  beforeCreate: async (data) => {
    if (!data.zone) throw new AppError('Shipping zone is required', 422, 'VALIDATION_ERROR');
    const zone = await ShippingZone.findById(data.zone as unknown as string);
    if (!zone) throw new AppError('Shipping zone not found', 404, 'ZONE_NOT_FOUND');
    return data;
  },
  beforeUpdate: async (_id, data) => {
    if (data.zone) {
      const zone = await ShippingZone.findById(data.zone as unknown as string);
      if (!zone) throw new AppError('Shipping zone not found', 404, 'ZONE_NOT_FOUND');
    }
    return data;
  },
});

export interface ShippingQuote {
  zoneId: string | null;
  methodName: string | null;
  rate: number;
}

/**
 * Resolves the cheapest active shipping method for a given region/subtotal.
 *
 * Intended to be imported by `checkout.service.ts` in a later integration
 * pass to replace the current flat global shipping rate — this module does
 * not import checkout itself, per the current scope boundary.
 *
 * If no zone covers the region, or the zone has no active methods, falls
 * back to a hardcoded `{ zoneId: null, methodName: 'Standard', rate: 10 }`.
 * That fallback should eventually read a configurable default (e.g. a
 * `Settings.defaultShippingRate` field) instead of the hardcoded value.
 */
// `subtotal` is accepted (and part of the intended public signature) so a
// future integration pass can layer in free-shipping-over-threshold or
// weight/value-based method selection without changing the call site.
export async function quoteShippingCost(region: string, subtotal: number): Promise<ShippingQuote> {
  void subtotal;
  const zone = await findZoneForRegion(region);
  if (!zone) {
    return { zoneId: null, methodName: 'Standard', rate: 10 };
  }

  const cheapestMethod = await ShippingMethod.findOne({ zone: zone._id, status: 'active' }).sort('rate');
  if (!cheapestMethod) {
    return { zoneId: null, methodName: 'Standard', rate: 10 };
  }

  return {
    zoneId: String(zone._id),
    methodName: cheapestMethod.name,
    rate: cheapestMethod.rate,
  };
}
