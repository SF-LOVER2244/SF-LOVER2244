import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Watch for auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch additional user data from Firestore
                const userDoc = await getDoc(doc(db, 'user_profiles', firebaseUser.uid));
                if (userDoc.exists()) {
                    setUser({ ...firebaseUser, ...userDoc.data() });
                } else {
                    setUser(firebaseUser);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Sign up with email/password
    const signup = async (email, password, name, phone) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;

            // Update display name
            await updateProfile(firebaseUser, { displayName: name });

            // Create user profile in Firestore
            const role = email === 'skfareedahamad@gmail.com' ? 'admin' : 'user';
            const userData = {
                uid: firebaseUser.uid,
                name,
                email,
                phone,
                role,
                auth_provider: 'email',
                createdAt: new Date().toISOString()
            };

            await setDoc(doc(db, 'user_profiles', firebaseUser.uid), userData);
            setUser({ ...firebaseUser, ...userData });

            return { success: true };
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    };

    // Login with email/password
    const login = async (email, password) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
            return { success: true };
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    // Logout
    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    // Google Sign In
    const signInWithGoogle = async () => {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const firebaseUser = result.user;

            // Check if profile exists, if not create it
            const userDoc = await getDoc(doc(db, 'user_profiles', firebaseUser.uid));
            if (!userDoc.exists()) {
                const userData = {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName,
                    email: firebaseUser.email,
                    role: firebaseUser.email === 'skfareedahamad@gmail.com' ? 'admin' : 'user',
                    auth_provider: 'google',
                    createdAt: new Date().toISOString()
                };
                await setDoc(doc(db, 'user_profiles', firebaseUser.uid), userData);
            }

            return { success: true };
        } catch (error) {
            console.error('Google Sign-In error:', error);
            return { success: false, error: error.message };
        }
    };

    // Update user profile
    const updateUserProfile = async (profileData) => {
        try {
            if (!user) throw new Error('No user logged in');

            const userRef = doc(db, 'user_profiles', user.uid);

            // Update Firestore document
            await setDoc(userRef, {
                ...profileData,
                updatedAt: new Date().toISOString()
            }, { merge: true });

            // Update display name in Firebase Auth if name changed
            if (profileData.name && profileData.name !== user.displayName) {
                await updateProfile(auth.currentUser, { displayName: profileData.name });
            }

            // Refresh user data
            const updatedDoc = await getDoc(userRef);
            if (updatedDoc.exists()) {
                setUser({ ...auth.currentUser, ...updatedDoc.data() });
            }

            return { success: true };
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            signup,
            login,
            signInWithGoogle,
            logout,
            updateUserProfile
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
