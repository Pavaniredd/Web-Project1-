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
export default getInitialDarkMode;