import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'

const RenameModal = (props: any) => {
    const { renameOpen, setRenameOpen, setName, handleSave, name } = props

    return (
        <Dialog open={renameOpen} onClose={() => setRenameOpen(false)} fullWidth maxWidth="xs" PaperProps={{
            sx: { borderRadius: "20px" },
        }}>
            <DialogTitle sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, }}>Rename page</DialogTitle>
            <DialogContent>
                <TextField
                    fullWidth
                    size="small"
                    variant="outlined"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    sx={{
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "20px", // Applies to the entire TextField
                        },
                        "& .MuiOutlinedInput-input": {
                            borderRadius: "20px", // Ensures input field inside also follows
                        },
                    }}
                />
            </DialogContent>
            <DialogActions>
                <Button variant="outlined" onClick={() => setRenameOpen(false)} sx={{ textTransform: "none", width: "130px", fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400, borderRadius: "20px", backgroundColor: "#F7F8F9", color: "#000000", border: "1px solid #C7CACD" }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    sx={{
                        textTransform: "none",
                        width: "130px",
                        fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400,
                        backgroundColor: "#2B776E",
                        color: "white",
                        borderRadius: "20px",
                    }}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default RenameModal