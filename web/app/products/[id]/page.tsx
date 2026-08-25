
import { notFound } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import ProductDetail from '@/components/product/ProductDetail';
import { getProduct } from '@/lib/api';

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { id } = await params;

  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <>
      <Sidebar />
      <ProductDetail
        product={product}
      />
    </>
  );
}