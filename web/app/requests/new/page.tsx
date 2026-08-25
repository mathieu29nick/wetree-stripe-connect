import RequestForm from '@/components/request/RequestForm';

interface RequestPageProps {
  searchParams: Promise<{
    productId?: string;
  }>;
}

export default async function RequestPage({
  searchParams,
}: RequestPageProps) {
  const { productId } = await searchParams;

  return (
    <RequestForm
      productId={productId ?? ''}
    />
  );
}