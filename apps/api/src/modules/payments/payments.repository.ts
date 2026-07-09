// payments repository — Mongoose queries for the Payments module.
import { Payment, Order, type IPayment } from '../../models';

export const paymentsRepository = {
  create(data: Partial<IPayment>) {
    return Payment.create(data);
  },

  findByReference(provider: IPayment['provider'], reference: string) {
    return Payment.findOne({ provider, reference });
  },

  updateStatus(id: string, status: IPayment['status']) {
    return Payment.findByIdAndUpdate(id, { status }, { new: true });
  },

  findOrderById(orderId: string) {
    return Order.findById(orderId);
  },

  updateOrderStatus(orderId: string, status: string) {
    return Order.findByIdAndUpdate(orderId, { status }, { new: true });
  },
};
