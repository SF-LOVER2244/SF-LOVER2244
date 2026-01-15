import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchInternetTrends, sortProductsByAlgo, loadInteractions, saveInteractions } from './trendEngine';
import { products as initialProducts } from '../data/products';

const AlgorithmContext = createContext();

export const useAlgorithm = () => useContext(AlgorithmContext);

export const AlgorithmProvider = ({ children }) => {
    const [trends, setTrends] = useState(null);

    // Initialize state from local storage or default
    const [userInteractions, setUserInteractions] = useState(() => {
        return loadInteractions() || {
            viewedCategories: {},
            viewedProducts: [],
            history: {} // New structure: { productId: { views: 0, adds: 0, purchases: 0 } }
        };
    });

    // Initial load of "Internet Trends"
    useEffect(() => {
        const loadTrends = async () => {
            const data = await fetchInternetTrends();
            setTrends(data);
            console.log("0algos: Loaded Internet Trends", data);
        };
        loadTrends();
    }, []);

    // Persist user interactions whenever they change
    useEffect(() => {
        if (userInteractions) {
            saveInteractions(userInteractions);
        }
    }, [userInteractions]);

    // Track user behavior
    const recordInteraction = React.useCallback((type, data) => {
        console.log(`0algos: Tracking ${type}`, data);

        setUserInteractions(prev => {
            const productId = data.id;
            const currentHistory = prev.history?.[productId] || { views: 0, adds: 0, purchases: 0 };

            let newHistory = { ...currentHistory };

            if (type === 'view_product') {
                newHistory.views += 1;
                return {
                    ...prev,
                    viewedProducts: [...prev.viewedProducts, productId],
                    viewedCategories: {
                        ...prev.viewedCategories,
                        [data.category]: (prev.viewedCategories[data.category] || 0) + 1
                    },
                    history: { ...prev.history, [productId]: newHistory }
                };
            } else if (type === 'add_to_cart') {
                newHistory.adds += 1;
                return {
                    ...prev,
                    history: { ...prev.history, [productId]: newHistory }
                };
            } else if (type === 'purchase') {
                // For purchase, 'data' might be an order with items, handled differently, 
                // but for simplicity let's assume specific product purchase events or handle bulk later
                // If data is a product:
                newHistory.purchases += 1;
                return {
                    ...prev,
                    history: { ...prev.history, [productId]: newHistory }
                };
            }

            return prev;
        });
    }, []);

    // Get products sorted by the algorithm
    // We intentionally do NOT wrap this in useCallback with [userInteractions] because we want the FUNCTION to be stable
    // if we want to avoid triggering effects that depend on the function.
    // However, if the function closes over userInteractions, it needs it in dependency.
    // BUT, sortProductsByAlgo takes userInteractions as ARGUMENT.
    // So getRecommendedProducts can be stable if we pass state differently or just use the current state ref?
    // Actually, the current interface is `getRecommendedProducts(list)`. It uses captured `userInteractions` from closure.
    // If we want it stable, we can't capture state. 
    // BETTER APPROACH: The context value should change, but the functions might be stable if using refs, 
    // OR we accept that it changes and fix ProductDetail to not track on simple prop updates.

    // Alternative: ProductDetail should only track on MOUNT or ID change. Not on 'getRecommendedProducts' change.
    // But let's memoize here anyway for best practice.
    const getRecommendedProducts = React.useCallback((productList = initialProducts) => {
        return sortProductsByAlgo(productList, userInteractions);
    }, [userInteractions]);

    const value = React.useMemo(() => ({
        trends,
        userInteractions,
        recordInteraction,
        getRecommendedProducts
    }), [trends, userInteractions, recordInteraction, getRecommendedProducts]);

    return (
        <AlgorithmContext.Provider value={value}>
            {children}
        </AlgorithmContext.Provider>
    );
};
