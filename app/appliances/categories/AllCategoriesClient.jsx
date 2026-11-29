'use client';

import { useRouter } from 'next/navigation';
import { ViewAllPage } from '@/components/appliances/ViewAllPage';

export function AllCategoriesClient({ initialCategories = [] }) {
    const router = useRouter();

    const handleCategoryClick = (category) => {
        router.push(`/${category.slug}`);
    };

    return (
        <ViewAllPage
            type="categories"
            initialCategories={initialCategories}
            onBack={() => router.back()}
            onCategoryClick={handleCategoryClick}
        />
    );
}
