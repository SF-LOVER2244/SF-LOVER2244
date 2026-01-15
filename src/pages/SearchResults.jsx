import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { Search } from 'lucide-react';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const { products } = useProducts();
    const [results, setResults] = useState([]);

    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            return;
        }

        const lowerQuery = query.toLowerCase();
        const filtered = products.filter(p =>
            p.name.toLowerCase().includes(lowerQuery) ||
            p.category.toLowerCase().includes(lowerQuery)
        );
        setResults(filtered);
    }, [query, products]);

    return (
        <div className="pt-32 pb-20 container mx-auto px-6">
            <div className="mb-12">
                <h1 className="text-3xl font-serif font-bold mb-4">
                    Search Results for "{query}"
                </h1>
                <p className="text-gray-500">
                    Found {results.length} product{results.length !== 1 ? 's' : ''}
                </p>
            </div>

            {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {results.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-24 bg-gray-50 rounded-xl">
                    <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No matches found</h2>
                    <p className="text-gray-500 max-w-md mx-auto">
                        We couldn't find any products matching your search. Try checking for typos or using different keywords.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SearchResults;
