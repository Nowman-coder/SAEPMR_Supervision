'use client';

import { createTheme } from '@mui/material/styles';
import { Inter } from 'next/font/google';

const inter = Inter({
    weight: ['300', '400', '500', '600', '700', '800'],
    subsets: ['latin'],
    display: 'swap',
});

const flexitripTheme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#2eb378', // Official Primary
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#5bbcea', // Official Secondary
            contrastText: '#ffffff',
        },
        text: {
            primary: '#393839',
            secondary: '#6b7280',
        },
        background: {
            default: '#f9fafb',
            paper: '#ffffff',
        },
        error: {
            main: '#ef4444',
        },
        warning: {
            main: '#f59e0b',
        },
        success: {
            main: '#10b981',
        },
        info: {
            main: '#3b82f6',
        }
    },
    typography: {
        fontFamily: inter.style.fontFamily,
        button: {
            fontWeight: 600,
            textTransform: 'none',
        },
        h1: { fontWeight: 800 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 700 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
    },
    shape: {
        borderRadius: 12, // Radius 12
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    paddingTop: 10,
                    paddingBottom: 10,
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }
                },
                containedPrimary: {
                    color: 'white',
                }
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: '1px solid #e5e7eb',
                }
            }
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                }
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    borderBottom: '1px solid #f3f4f6',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
                    color: '#393839' // Text primary
                }
            }
        }
    },
});

export default flexitripTheme;
