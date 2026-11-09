'use client';
import { Loading } from '@/app/[locale]/components/loading';
import useSubStore from '@/shared/store/subscriptions/useSubStore';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import React from 'react';
import { Success } from '../components/success';

export default function PremiumReturnPage() {
  const [loading, setLoading] = React.useState<boolean>(true);
  const [orderId, setOrderId] = React.useState<string>('');

  const createSub = useSubStore((state) => state.createSub);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedOrderId = localStorage.getItem('orderId') || '';
      setOrderId(storedOrderId);
    }
  }, []);

  React.useEffect(() => {
    if (orderId) {
      const data = new FormData();
      data.append('order_id', orderId);
      createSub(data);
      setLoading(false);
    }
  }, [createSub, orderId]);

  return (
    <Container>
      <div className="w-full flex gap-x-5 mb-5 lg:mt-20 pt-5 lg:pt-10">
        <Sidebar />

        <div className="w-full lg:mt-0 lg:w-[45%] lg:max-h-auto md:shadow-m flex flex-col md:bg-white rounded-3xl py-8 px-3 lg:px-7">
          {loading ? <Loading /> : <Success />}
        </div>
      </div>
    </Container>
  );
}
