import React from 'react';
import { Box } from '@mui/material';
import ThinkingProcessDemo from '../components/BlankCanvas/Assistant/ThinkingProcessDemo';

const ThinkingDemoPage: React.FC = () => {
    return (
        <Box sx={{
            minHeight: '100vh',
            backgroundColor: '#F5F5F5',
            py: 4
        }}>
            <ThinkingProcessDemo />
        </Box>
    );
};

export default ThinkingDemoPage;
