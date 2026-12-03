'use client';

import { useRouter } from 'next/navigation';
import { ViewAllPage } from '@/components/services/ViewAllPage';
import { buildCleanQueryUrl } from '@/lib/urlHelpers';

export default function AllCategoriesPage() {
    const router = useRouter();

    const handleCategoryClick = (category) => {
        router.push(buildCleanQueryUrl(`/services/category/${category._id}`, { name: category.title }));
    };

    return (
        <ViewAllPage
            type="categories"
            onBack={() => router.back()}
            onCategoryClick={handleCategoryClick}
        />
    );
}
