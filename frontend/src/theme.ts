import { createTheme } from '@mui/material/styles';

// Create theme with Space Grotesk as default font
export const theme = createTheme({
    typography: {
        fontFamily: [
            'Space Grotesk',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"',
        ].join(','),
        // You can also customize specific variants
        h1: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 700,
        },
        h2: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
        },
        h3: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
        },
        h4: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
        },
        h5: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
        },
        h6: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
        },
        body1: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 400,
        },
        body2: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 400,
        },
        button: {
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 500,
        },
    },
    // You can also customize other theme properties
    palette: {
        primary: {
            main: '#51BAA1', // Your existing primary color
        },
    },
});