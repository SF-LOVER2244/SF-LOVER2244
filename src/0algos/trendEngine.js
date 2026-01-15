// Weights for different user interactions
const WEIGHTS = {
    VIEW: 1,
    ADD_TO_CART: 5,
    PURCHASE: 20
};

export const globalTrends = {
    keywords: [
        { term: 'retro', weight: 0.9, type: 'style' },
        { term: 'neon', weight: 0.8, type: 'color' },
        { term: 'minimalist', weight: 0.7, type: 'style' },
        { term: 'abstract', weight: 0.6, type: 'pattern' },
        { term: 'nature', weight: 0.5, type: 'theme' }
    ],
    lastUpdated: new Date().toISOString()
};

// Simulate fetching "most selling and searching" data from internet
export const fetchInternetTrends = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(globalTrends);
        }, 500);
    });
};

export const saveInteractions = (interactions) => {
    try {
        localStorage.setItem('user_interactions', JSON.stringify(interactions));
    } catch (e) {
        console.error("Failed to save interactions", e);
    }
};

export const loadInteractions = () => {
    try {
        const saved = localStorage.getItem('user_interactions');
        return saved ? JSON.parse(saved) : null;
    } catch (e) {
        return null;
    }
};

export const calculateProductScore = (product, userInteractions = {}) => {
    let score = 0;

    // 1. Global Trend Matching
    const productString = `${product.name} ${product.category} ${product.description || ''}`.toLowerCase();
    globalTrends.keywords.forEach(trend => {
        if (productString.includes(trend.term)) {
            score += (trend.weight * 20);
        }
    });

    // 2. Sales Velocity Simulation
    const estimatedSalesVelocity = product.sales || (product.id % 10) * 10;
    score += (estimatedSalesVelocity * 0.5);

    // 3. User Personalization (Weighted)
    // Category affinity
    if (userInteractions.viewedCategories && userInteractions.viewedCategories[product.category]) {
        score += (userInteractions.viewedCategories[product.category] * 2);
    }

    // Direct product interaction history
    if (userInteractions.history && userInteractions.history[product.id]) {
        const productHistory = userInteractions.history[product.id];
        score += (productHistory.views || 0) * WEIGHTS.VIEW;
        score += (productHistory.adds || 0) * WEIGHTS.ADD_TO_CART;
        score += (productHistory.purchases || 0) * WEIGHTS.PURCHASE;
    }

    return score;
};

export const sortProductsByAlgo = (products, userInteractions) => {
    // Add randomness factor for discovery (5% variation)
    return [...products].sort((a, b) => {
        const scoreA = calculateProductScore(a, userInteractions);
        const scoreB = calculateProductScore(b, userInteractions);
        return (scoreB - scoreA);
    });
};
