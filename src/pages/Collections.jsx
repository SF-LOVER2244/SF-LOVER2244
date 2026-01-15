import React from 'react';
import ProductCard from '../components/ProductCard';
import { useProducts } from '../context/ProductContext';
import { useAlgorithm } from '../0algos/AlgorithmContext';

const Collections = () => {
    const { products } = useProducts();
    const { getRecommendedProducts } = useAlgorithm();

    // Group products by category
    const categories = [...new Set(products.map(p => p.category))];

    return (
        <div className="pt-32 pb-20 px-6 container mx-auto">
            <div className="text-center mb-16">
                <h1 className="text-4xl font-serif font-bold mb-4">Our Collections</h1>
                <p className="text-gray-500 max-w-2xl mx-auto">
                    Curated selections of our finest T-shirts. Sorted for you based on trending styles.
                </p>
            </div>

            <div className="space-y-20">
                {categories.map(category => {
                    // Filter by category then sort by algorithm
                    const categoryProducts = products.filter(p => p.category === category);
                    const sortedProducts = getRecommendedProducts(categoryProducts);

                    return (
                        <div key={category} className="border-b border-gray-100 pb-12 last:border-0">
                            <h2 className="text-2xl font-serif font-bold mb-8 pl-2 border-l-4 border-black">
                                {category}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
                                {sortedProducts.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Collections;
