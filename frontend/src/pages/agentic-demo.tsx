import React from 'react';
import { Box } from '@mui/material';
import AgenticDemo from '../components/BlankCanvas/Assistant/AgenticDemo';

const AgenticDemoPage: React.FC = () => {
    return (
        <Box sx={{
            minHeight: '100vh',
            backgroundColor: '#F5F5F5',
            py: 4
        }}>
            <AgenticDemo />
        </Box>
    );
};

export default AgenticDemoPage;
