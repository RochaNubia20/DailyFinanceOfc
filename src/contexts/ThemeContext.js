import React, { createContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme } from '../constants/colors';
import storageService from '../services/storageService';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState(systemColorScheme || 'light');
  const [colors, setColors] = useState(systemColorScheme === 'dark' ? darkTheme : lightTheme);

  useEffect(() => {
    
    (async () => {
      const saved = await storageService.getItem('theme');
      if (saved) {
        setTheme(saved);
        setColors(saved === 'dark' ? darkTheme : lightTheme);
      }
    })();
  }, []);

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    setColors(newTheme === 'dark' ? darkTheme : lightTheme);
    await storageService.setItem('theme', newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeContext;
