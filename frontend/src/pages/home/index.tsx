import { Alert, AlertColor, Box, CircularProgress, Slide, SlideProps, Snackbar } from '@mui/material'
import DesignChallenge from '../../components/Home/DesignChallenge'
import MyProjects from '../../components/Home/MyProjects';
import { useEffect, useState } from 'react';
import { getProjects } from '../../api/projects';

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="left" />;
}

const Home = () => {
    const [projects, setProjects] = useState<any[]>([]);
    const [alertOpen, setAlertOpen] = useState(false);
    const [severity, setSeverity] = useState<AlertColor>("success");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [render, setRender] = useState(false);

    const handleClose = () => {
        setAlertOpen(false)
    }

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const response = await getProjects();
            setProjects(response);
        } catch (error) {
            console.error('Error fetching projects:', error);
            setSeverity("error");
            setMessage((error as any).response?.data?.message || "Something went wrong!");
            setAlertOpen(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, [render]);
    return (
        <Box>
            {loading ? <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100%" }}><CircularProgress /></Box> : <Box>
                <Snackbar open={alertOpen} autoHideDuration={1000} onClose={handleClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} sx={{ zIndex: 9999 }}>
                    <Alert
                        onClose={handleClose}
                        severity={severity}
                        variant="filled"
                        sx={{ width: '100%', zIndex: 9999 }}
                    >
                        {message}
                    </Alert>
                </Snackbar>
                <DesignChallenge />
                <MyProjects
                    projects={projects}
                    setRender={() => setRender(!render)}
                    setAlertOpen={setAlertOpen}
                    setSeverity={setSeverity}
                    setMessage={setMessage}
                    setLoading={setLoading}
                />
            </Box>}
        </Box>
    )
}

export default Home