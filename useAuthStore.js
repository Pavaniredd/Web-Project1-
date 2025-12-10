import { create } from 'zustand';

// Helper to handle persistent dark mode setting
const getInitialDarkMode = () => {
    if (localStorage.getItem('theme') === 'dark' || 
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
        return true;
    }
    document.documentElement.classList.remove('dark');
    return false;
};

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isDarkMode: getInitialDarkMode(),
    
    // AUTH ACTIONS
    login: (userData) => {
        localStorage.setItem('user', JSON.stringify(userData.user));
        localStorage.setItem('token', userData.token);
        set({ user: userData.user, token: userData.token });
    },
    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        set({ user: null, token: null });
    },

    // THEME ACTION
    toggleDarkMode: () => set(state => {
        const newMode = !state.isDarkMode;
        localStorage.setItem('theme', newMode ? 'dark' : 'light');
        document.documentElement.classList.toggle('dark', newMode);
        return { isDarkMode: newMode };
    }),
}));

export default useAuthStore;