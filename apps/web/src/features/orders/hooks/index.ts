'use client';

// Orders feature hooks — customer's own order history/detail.
import { useQuery } from '@tanstack/react-query';
import { ordersService } from '../services';

export function useMyOrders(page: number) {
  return useQuery({ queryKey: ['orders', 'mine', page], queryFn: () => ordersService.listMine(page) });
}

export function useMyOrder(id: string) {
  return useQuery({
    queryKey: ['orders', 'mine', 'detail', id],
    queryFn: () => ordersService.getMineById(id),
    enabled: !!id,
  });
}
