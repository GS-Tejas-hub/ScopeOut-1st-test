import { Alert, AlertColor, Box, Button, CircularProgress, Slide, SlideProps, Snackbar, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import KnowledgeTable from "../../components/KnowledgeBase/KnowledgeTable";
import { useEffect, useState } from "react";
import KnowledgeBaseForm from "../../components/KnowledgeBase/KnowledgeBaseForm";
import { getKnowledgeBaseList } from "../../api/knowledgeBase";
import TableEmptyState from "../../components/KnowledgeBase/TableEmptyState";

function SlideTransition(props: SlideProps) {
    return <Slide {...props} direction="left" />;
}

export default function KnowledgeBase() {
    const [knowledgeData, setKnowledgeData] = useState([]);
    const [open, setOpen] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [severity, setSeverity] = useState<AlertColor>("success");
    const [message, setMessage] = useState("");
    const [render, setRender] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleClose = () => {
        setOpen(false)
    }

    const _getKnowledgeBaseList = async () => {
        try {
            const response = await getKnowledgeBaseList();
            setKnowledgeData(response);
        } catch (error) {
            console.log(error)
            setSeverity("error");
            setMessage((error as any).response?.data?.message || "Something went wrong!");
            setAlertOpen(true);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        _getKnowledgeBaseList()
    }, [render])


    return (
        <Box>
            {loading ? <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100%" }}><CircularProgress /></Box> : <Box>
                <Snackbar open={alertOpen} autoHideDuration={1000} onClose={handleClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Alert
                        onClose={handleClose}
                        severity={severity}
                        variant="filled"
                        sx={{ width: '100%' }}
                    >
                        {message}
                    </Alert>
                </Snackbar>
                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ background: "#FFFFFF", p: 2, textAlign: "center", ml: "-27px", mr: "-35px", pl: 4 }}>
                    <Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold" }}>
                        Knowledge Base
                    </Typography>
                    <Box display="flex" alignItems="center">
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            sx={{ ml: 2, bgcolor: "#6048FF", textTransform: "none", borderRadius: "20px" }}
                            onClick={() => setOpen(true)}
                        >
                            Create
                        </Button>
                    </Box>
                </Box>
                {knowledgeData.length > 0 ? <KnowledgeTable tableData={knowledgeData} /> : <TableEmptyState setOpen={setOpen} />}
                <KnowledgeBaseForm
                    open={open}
                    onClose={handleClose}
                    setSeverity={setSeverity}
                    setMessage={setMessage}
                    setAlertOpen={setAlertOpen}
                    setLoading={setLoading}
                    setRender={() => setRender(!render)} />
            </Box>
            }
        </Box>
    );
}
