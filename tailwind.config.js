/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#D0A700', // Neon Gold (User Requested)
                'primary-light': '#E6C229', // Lighter Neon Gold
                'primary-dark': '#A68500', // Darker Neon Gold
                'gold-light': '#FFD700', // Standard Gold (Reference)
                'gold-dark': '#997A00', // Deep Gold
                secondary: '#FFFFFF', // Pure White
                surface: '#FFFDF5', // Warm Creamy White
                'surface-glass': 'rgba(255, 253, 245, 0.9)', // Warm Glass
                'text-main': '#1D190C', // Deep Warm Charcoal
                'text-muted': '#5C5446', // Warm Grey
                accent: '#F3E5AB', // Vanilla/Gold tint
                'neon-blue': '#2563EB', // Royal Blue for depth
                'neon-cyan': '#06B6D4', // Cyan for high-tech accents
                'deep-purple': '#4C1D95', // Rich Indigo/Purple for shadows
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                display: ['Inter', 'sans-serif'],
            },
            animation: {
                'blob': 'blob 10s infinite',
                'fade-up': 'fadeUp 0.8s ease-out forwards',
                'shimmer': 'shimmer 2s linear infinite',
                'float': 'float 6s ease-in-out infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                blob: {
                    '0%': { transform: 'translate(0px, 0px) scale(1)' },
                    '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                    '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                    '100%': { transform: 'translate(0px, 0px) scale(1)' },
                },
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                shimmer: {
                    '0%': { transform: 'translateX(-100%)' }, // Modified shimmer
                    '100%': { transform: 'translateX(100%)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' }, // Modified float
                },
                scan: {
                    '0%': { backgroundPosition: '0% 0%' },
                    '100%': { backgroundPosition: '0% 100%' },
                },
                shine: {
                    'to': { backgroundPosition: '200% center' }
                },
                'grid-flow': {
                    '0%': { transform: 'translateY(0)' },
                    '100%': { transform: 'translateY(40px)' }
                },
                glow: {
                    'from': { boxShadow: '0 0 10px -10px #D4AF37' },
                    'to': { boxShadow: '0 0 20px 5px #D4AF37' },
                }
            },
            boxShadow: {
                'glass': '0 8px 32px 0 rgba(255, 255, 255, 0.3)',
                'glass-sm': '0 4px 16px 0 rgba(255, 255, 255, 0.3)',
                'gold': '0 10px 30px -10px rgba(212, 175, 55, 0.5)',
                'premium': '0 20px 40px -10px rgba(0, 0, 0, 0.05)',
            },
            backgroundImage: {
                'gradient-gold': 'linear-gradient(135deg, #D4AF37 0%, #F4C430 100%)',
                'gradient-metallic': 'linear-gradient(135deg, #BF953F, #FCF6BA, #B38728, #FBF5B7, #AA771C)',
                'gradient-mesh': 'radial-gradient(at 0% 0%, hsla(48,96%,53%,1) 0, transparent 50%), radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%)', // Placeholder, will override in CSS for cleaner look
            }
        },
    },
    plugins: [],
}
