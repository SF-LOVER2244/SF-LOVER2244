import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';

// Mock database of "Internet" trends to draw from
const MOCK_INTERNET_TRENDS = [
    { id: 'i1', title: 'Cyberpunk Glitch', tags: ['neon', 'future', 'tech'], source: 'Pinterest' },
    { id: 'i2', title: 'Vintage 90s Cartoon', tags: ['retro', 'nostalgia', 'colorful'], source: 'Instagram' },
    { id: 'i3', title: 'Minimalist Line Art', tags: ['clean', 'art', 'black&white'], source: 'Behance' },
    { id: 'i4', title: 'Nature Core Ferns', tags: ['green', 'nature', 'organic'], source: 'TikTok' },
    { id: 'i5', title: 'Space Explorer', tags: ['galaxy', 'stars', 'nasa'], source: 'Reddit' },
    { id: 'i6', title: 'Abstract Geometry', tags: ['shapes', 'modern', 'bold'], source: 'DesignBlog' },
    { id: 'i7', title: 'Typography Quotes', tags: ['text', 'motivation', 'simple'], source: 'Pinterest' },
    { id: 'i8', title: 'Japanese Kanji Streetwear', tags: ['urban', 'japan', 'cool'], source: 'Instagram' },
    { id: 'i9', title: 'Pixel Art Characters', tags: ['gaming', 'retro', '8bit'], source: 'Twitter' },
    { id: 'i10', title: 'Watercolor Animals', tags: ['artistic', 'soft', 'animals'], source: 'Etsy' },
    { id: 'i11', title: 'Grunge Rock', tags: ['dark', 'music', 'edgy'], source: 'Pinterest' },
    { id: 'i12', title: 'Pop Art Comics', tags: ['bright', 'fun', 'comic'], source: 'Instagram' },
    { id: 'i13', title: 'Floral Skull', tags: ['edgy', 'nature', 'contrast'], source: 'TikTok' },
    { id: 'i14', title: 'Surf Wave', tags: ['ocean', 'summer', 'vibes'], source: 'Pinterest' },
    { id: 'i15', title: 'Coffee Addict', tags: ['humor', 'lifestyle', 'drink'], source: 'Instagram' },
    { id: 'i16', title: 'Coding Humor', tags: ['dev', 'tech', 'funny'], source: 'Reddit' },
    { id: 'i17', title: 'Cat Astronaut', tags: ['cute', 'space', 'funny'], source: 'Twitter' },
    { id: 'i18', title: 'Mountain Peak', tags: ['adventure', 'outdoors', 'simple'], source: 'Unsplash' },
    { id: 'i19', title: 'Synthwave Sunset', tags: ['80s', 'purple', 'aesthetic'], source: 'Pinterest' },
    { id: 'i20', title: 'Gothic Rose', tags: ['dark', 'flower', 'goth'], source: 'Tumblr' },
    { id: 'i21', title: 'Pastel Dreams', tags: ['soft', 'cute', 'clouds'], source: 'Pinterest' },
    { id: 'i22', title: 'Graffiti Tag', tags: ['urban', 'street', 'spray'], source: 'Instagram' }
];

export const fetchDailyInternetSuggestions = async () => {
    // 1. Simulate "Gathering" logic
    // We want 19 items.
    // In a real app, we'd cache this result for 24 hours to ensure "Daily" consistency.
    // Here, we'll just slice the mock data or random shuffle and take 19.

    // Simple randomization to simulate "different day, different trends"
    // (For demo purposes, just taking the first 19 to match the hard requirement)

    // Logic to "reduce redundancy":
    // We assume the upstream source (MOCK_INTERNET_TRENDS) already filters duplicates.
    // We just take the top 19.

    return MOCK_INTERNET_TRENDS.slice(0, 19);
};

export const fetchDailyUserSuggestions = async () => {
    try {
        // Query Firestore for user submitted designs
        // Limit to 6 most recent
        const designsRef = collection(db, 'custom_designs');
        const q = query(
            designsRef,
            orderBy('createdAt', 'desc'),
            limit(6)
        );

        const querySnapshot = await getDocs(q);
        const designs = [];
        querySnapshot.forEach((doc) => {
            designs.push({ id: doc.id, ...doc.data(), type: 'user' });
        });

        return designs;
    } catch (error) {
        console.error("Error fetching user suggestions:", error);
        return [];
    }
};
