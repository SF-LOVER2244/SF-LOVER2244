import { useAlgorithm } from '../0algos/AlgorithmContext';

export const useAnalytics = () => {
    const { recordInteraction } = useAlgorithm();

    const trackView = (product) => {
        if (!product) return;
        recordInteraction('view_product', product);
    };

    const trackAddToCart = (product) => {
        if (!product) return;
        recordInteraction('add_to_cart', product);
    };

    const trackPurchase = (order) => {
        if (!order) return;
        recordInteraction('purchase', order);
    };

    return {
        trackView,
        trackAddToCart,
        trackPurchase
    };
};
