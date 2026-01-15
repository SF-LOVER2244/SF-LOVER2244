import React, { useEffect, useState } from 'react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import { useAlgorithm } from '../0algos/AlgorithmContext';
import { products } from '../data/products';

const Home = () => {
    const { getRecommendedProducts, trends } = useAlgorithm();
    const [displayedProducts, setDisplayedProducts] = useState([]);

    useEffect(() => {
        // Get top 4 products sorted by algorithm
        const recommended = getRecommendedProducts(products).slice(0, 4);
        setDisplayedProducts(recommended);
    }, [getRecommendedProducts, trends]);

    return (
        <div>
            <Hero />

            {/* Algorithm Info Banner */}
            {trends && (
                <div className="bg-black text-white py-2 text-center text-xs tracking-widest uppercase">
                    Trending Now: {trends.keywords.slice(0, 3).map(k => k.term).join(' • ')}
                </div>
            )}

            {/* Print on Demand Description */}
            <section className="py-24 bg-white text-center px-6">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl font-serif font-bold mb-6">Premium Print on Demand</h2>
                    <p className="text-gray-600 leading-relaxed text-lg font-light mb-8">
                        Experience the future of fashion with our exclusive Print on Demand service. We create every piece especially for you as soon as you place an order.
                    </p>
                    <div className="flex justify-center gap-8 text-sm font-semibold tracking-wider text-primary">
                        <div className="flex flex-col items-center">
                            <span className="text-2xl mb-2">01</span>
                            <span>SELECT DESIGN</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-2xl mb-2">02</span>
                            <span>WE PRINT</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="text-2xl mb-2">03</span>
                            <span>SHIPPED TO YOU</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Collection: Trending */}
            <section className="py-20 bg-secondary">
                <div className="container mx-auto px-6">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-serif font-bold mb-2">Trending For You</h2>
                            <p className="text-gray-500">Curated based on global trends & your style</p>
                        </div>
                        <a href="/collections" className="text-sm border-b border-primary pb-1 hover:text-accent hover:border-accent transition-colors">
                            View All
                        </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {displayedProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>

            {/* Large Image Break */}
            <section className="py-20">
                <div className="relative h-[60vh] overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1516826957135-700dedea698c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
                        alt="Men's Fashion Editorial"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="text-center text-white">
                            <h2 className="text-4xl md:text-6xl font-serif font-bold mb-6">Express Yourself</h2>
                            <a href="/shop" className="inline-block border-2 border-white px-8 py-3 uppercase tracking-wider text-sm font-semibold hover:bg-white hover:text-primary transition-all">
                                Shop T-Shirts
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
