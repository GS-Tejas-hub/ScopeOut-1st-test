import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import DeleteAnimation from '../../assets/home/delete.gif';

const DeleteModal = (props: any) => {
    const { deleteOpen, setDeleteOpen, handleDelete } = props

    return (
        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} fullWidth maxWidth="xs" PaperProps={{
            sx: { borderRadius: "20px" },
        }}>
            <DialogTitle sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>Delete project</DialogTitle>
            <DialogContent>
                <img src={DeleteAnimation} alt='delete' style={{ width: "100px", height: "100px", margin: "0 auto", display: "block" }} />
                Are you sure you want to delete this project? This action cannot be undone.
            </DialogContent>
            <DialogActions>
                <Button variant="outlined" onClick={() => setDeleteOpen(false)} sx={{ textTransform: "none", width: "130px", fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400, borderRadius: "20px", backgroundColor: "#F7F8F9", color: "#000000", border: "1px solid #C7CACD" }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleDelete}
                    variant="contained"
                    color={"error"}
                    sx={{
                        textTransform: "none",
                        width: "130px",
                        fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400,
                        borderRadius: "20px",
                    }}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default DeleteModal