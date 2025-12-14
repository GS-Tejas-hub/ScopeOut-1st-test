import { Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, LinearProgress, ListItemText, MenuItem, Select, Slide, SlideProps, Snackbar, Stack, Tab, Tabs, Typography } from "@mui/material"
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle, CloudUpload, Delete, TextSnippet } from "@mui/icons-material";
import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import DocumentEmptyState from "../../components/KnowledgeBase/DocumentEmptyState";
import { deleteKnowledgeBaseData, getKnowledgeBaseById, uploadKnowledgeBaseData } from "../../api/knowledgeBase";
import { formatDate } from "../../utils/functions";
import { knowledgeBaseTags } from "../../utils/constants";

function SlideTransition(props: SlideProps) {
	return <Slide {...props} direction="left" />;
}

const KnowledgeBaseDetails = () => {
	const navigate = useNavigate()
	const { id } = useParams();
	const [open, setOpen] = useState(false);
	const [backOpen, setBackOpen] = useState(false);
	const [files, setFiles] = useState<any>([]);
	const [_files, set_Files] = useState<any>([]);
	const [uploadFiles, setUploadFiles] = useState<any[]>([]);
	const [details, setDetails] = useState<any>([]);
	const [loading, setLoading] = useState(true);
	const [alertOpen, setAlertOpen] = useState(false);
	const [severity, setSeverity] = useState<any>("success");
	const [message, setMessage] = useState("");
	const [render, setRender] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [tab, setTab] = useState(0);

	const handleTags = (event: any, file: any) => {
		setFiles((prev: any) =>
			prev.map((f: any) =>
				f.name === file.name ? { ...f, tags: event.target.value, } : f
			)
		);
	};

	const handleAlertClose = () => {
		setAlertOpen(false);
		setSeverity("");
		setMessage("");
	}

	const handleFileUpload = (event: any) => {
		const newFiles = [...event.target.files].map((file: any) => ({
			filename: file.name,
			size: file.size,
			progress: 0,
			status: "uploading",
			tags: [],
			create: new Date()
		}));
		setFiles([...files, ...newFiles]);
		simulateUpload(newFiles);
		setUploadFiles([...uploadFiles, ...event.target.files])
	};

	const simulateUpload = (newFiles: any) => {
		setUploading(true);
		newFiles.forEach((file: any, index: number) => {
			setTimeout(() => {
				setFiles((prev: any) =>
					prev.map((f: any) =>
						f.name === file.name ? { ...f, progress: 100, status: "completed" } : f
					)
				);
				setUploading(false);
			}, (index + 1) * 1000);
		});
	};

	const _getKnowledgeBaseById = async (id: any) => {
		try {
			const response = await getKnowledgeBaseById(id);
			setDetails(response);
		} catch (error) {
			console.log(error)
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	}

	const handleBack = () => {
		if (details?.category)
			navigate("/knowledge-base")
		else {
			setBackOpen(true)
		}
	}

	const handleUpload = () => {
		setDetails((prev: any) => ({
			...prev, documents: [...prev.documents, ...files]
		}));
		set_Files([..._files, ...files]);
		setFiles([]);
		setOpen(false);
	}

	const handleSubmit = async (category: string) => {
		if (!_files || _files.length === 0) {
			setSeverity("error");
			setMessage("Please select files first!");
			setAlertOpen(true);
			return;
		}

		const formData = new FormData();
		uploadFiles.forEach((file: any) => {
			formData.append("files", file);  // Ensure field name matches backend
		});
		formData.append("category", category); // Example category
		formData.append("metadata", JSON.stringify({ files: _files })); // Append metadata
		try {
			if (!id) {
				throw new Error("Knowledge base ID is required.");
			}
			const response = await uploadKnowledgeBaseData({ id, formData });
			console.log(response);
			setSeverity("success");
			setMessage("Files uploaded successfully!");
			setAlertOpen(true);
			setOpen(false)
			setFiles([]);
			setUploadFiles([]);
			setRender(!render)
		} catch (error) {
			console.log(error)
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async (filename: string) => {
		try {
			if (!id) {
				throw new Error("Knowledge base ID is required.");
			}
			const response = await deleteKnowledgeBaseData({ id, filename });
			console.log("Files deleted successfully:", response.data);
			setSeverity("success");
			setMessage("Files deleted successfully!");
			setAlertOpen(true);
			setRender(!render)
		} catch (error) {
			console.log(error)
			setSeverity("error");
			setMessage((error as any).response?.data?.message || "Something went wrong!");
			setAlertOpen(true);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (id) _getKnowledgeBaseById(id)
	}, [id, render])

	return (
		<Box>
			{loading ? <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", width: "100%" }}><CircularProgress /></Box> : <Box>
				<Snackbar open={alertOpen} autoHideDuration={1000} onClose={handleAlertClose} slots={{ transition: SlideTransition }} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} sx={{ zIndex: 9999 }}>
					<Alert
						onClose={handleAlertClose}
						severity={severity}
						variant="filled"
						sx={{ width: '100%' }}
					>
						{message}
					</Alert>
				</Snackbar>
				<Box sx={{ background: "#FFFFFF", display: "flex", justifyContent: "space-between", alignItems: "center", ml: "-27px", mr: "-35px", p: 2, position: 'fixed', left: 280, right: 40, top: 66, zIndex: 999 }}>
					<Box display="flex" justifyContent="start" alignItems="center" sx={{ background: "#FFFFFF", textAlign: "center", pl: 2 }}>
						<ArrowBackIcon sx={{ cursor: "pointer" }} onClick={handleBack} />
						<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold", ml: 1, display: "flex", alignItems: "center" }}>
							{details?.name} <ExpandMoreIcon sx={{ cursor: "pointer" }} />
						</Typography>
					</Box>
					{details?.documents?.length !== 0 && <Button
						variant="contained"
						startIcon={<AddIcon />}
						sx={{ ml: 2, bgcolor: "#6048FF", textTransform: "none", borderRadius: "20px" }}
						onClick={() => setOpen(true)}
					>
						Add Documents
					</Button>}
				</Box>

				<Box mt={10}>
					{details?.documents?.length > 0 ? <></> : <DocumentEmptyState
						setOpen={setOpen}
						id={id}
						setLoading={setLoading}
						setSeverity={setSeverity}
						setMessage={setMessage}
						setAlertOpen={setAlertOpen}
						setRender={() => setRender(!render)}
					/>}

					<Dialog open={open} onClose={() => setOpen(false)} fullWidth>
						<DialogTitle sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold", }}>Create New Document</DialogTitle>
						<DialogContent>
							<Tabs value={tab} onChange={(_, newValue) => setTab(newValue)} sx={{ borderBottom: "1px solid #575757" }}>
								<Tab
									label="Import from System"
									sx={{
										textTransform: "none",
										fontFamily: "Inter, serif",
										fontWeight: tab === 0 ? 600 : 400,
										color: tab === 0 ? "#6048FF" : "#666",
									}}
								/>
								<Tab
									label="Import from Web URL"
									sx={{
										textTransform: "none",
										fontFamily: "Inter, serif",
										fontWeight: tab === 1 ? 600 : 400,
										color: tab === 1 ? "#6048FF" : "#666",
									}}
								/>
							</Tabs>
							{files.length <= 0 && <Box sx={{ border: "2px dashed #ccc", textAlign: "center", p: 3, borderRadius: "8px", mt: 2 }}>
								<input type="file" multiple onChange={handleFileUpload} style={{ display: "none" }} id="file-upload" />
								<label htmlFor="file-upload">
									<CloudUpload sx={{ fontSize: 40, color: "#51BAAE" }} />
									<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.75rem" }}><span style={{ color: "#51BAAE" }}>Click to Upload</span> or Drag and Drop</Typography>
									<Button component="span" sx={{ color: "#000000", textTransform: "none", fontFamily: "Space Grotesk, sans-serif", fontSize: "0.625rem" }}>
										(Max. File size: 25 MB)
									</Button>
								</label>
							</Box>}

							<br />

							{files.length > 0 &&
								files.map((file: any) => (
									<Box
										key={file.filename}
										sx={{
											mb: 1,
											p: 2,
											border: "1px solid",
											borderRadius: 2,
											borderColor:
												file.status === "error"
													? "error.main"
													: file.status === "success"
														? "success.main"
														: "grey.300",
											bgcolor: file.status === "error" ? "#FFEBEE" : "background.paper",
										}}>
										<Box
											sx={{
												display: "flex",
												alignItems: "center",
												gap: 2,
											}}
										>
											<Typography variant="body2" sx={{ flexGrow: 1 }}>
												{file.filename} ({(file.size / 1024).toFixed(2)} KB)
											</Typography>

											{file.status === "error" && (
												<Typography variant="body2" color="error" sx={{ fontWeight: "bold" }}>
													Try again
												</Typography>
											)}

											{file.status === "completed" && (
												<Select
													multiple
													displayEmpty
													value={file.tags}
													onChange={(e) => handleTags(e, file)}
													renderValue={(selected) => (selected.length === 0 ? "Choose Tag(s)" : selected.join(", "))}
													size="small"
													sx={{ minWidth: 200, borderRadius: "50px" }}
												>
													<MenuItem value="" disabled>
														Choose Tag(s)
													</MenuItem>
													{knowledgeBaseTags.map((kbTag) => (
														<MenuItem key={kbTag} value={kbTag}>
															<Checkbox checked={file.tags.indexOf(kbTag) > -1} />
															<ListItemText primary={kbTag} />
														</MenuItem>
													))}
												</Select>
											)}

											{file.status === "completed" && <CheckCircle color="success" />}

											<IconButton onClick={() => handleDelete(file.name)}>
												<Delete color="error" />
											</IconButton>
										</Box>
										{file.status !== "error" && <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
											<LinearProgress variant="determinate" value={file.progress} sx={{
												flexGrow: 1, mr: 1, bgcolor: "F5F5F5",
												"& .MuiLinearProgress-bar": {
													backgroundColor: file.status === "completed" ? "#50C878" : "#6048FF"
												}
											}} />
											<Typography variant="caption">{file.progress}%</Typography>
										</Box>}
									</Box>
								))}
						</DialogContent>
						<Box sx={{ display: "flex", justifyContent: "end", p: 2 }}>
							<Button
								variant="outlined"
								sx={{
									border: "1px solid #5DCCBF !important", // Explicitly setting the border
									color: "#5DCCBF",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 500,
									width: "100px",
									textTransform: "none",
									borderRadius: "20px",
									boxShadow: "none",
									ml: 1,
									"&:hover": {
										border: "1px solid #5DCCBF !important", // Ensuring it persists on hover
										backgroundColor: "rgba(93, 204, 191, 0.1)", // Optional hover effect
									},
								}}
								onClick={() => setOpen(false)}
							>
								Cancel
							</Button>
							<Button
								variant="contained"
								sx={{
									backgroundColor: "#5DCCBF",
									color: "#000000",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 500,
									width: "100px",
									textTransform: "none",
									borderRadius: "20px",
									boxShadow: "none", ml: 1,
									"&:hover": { backgroundColor: "#6CBAAD" },
								}}
								disabled={uploading}
								onClick={handleUpload}
							>
								{uploading ? "Uploading..." : "Upload"}
							</Button>
						</Box>
					</Dialog>

					{/* Uploaded Documents List */}
					<Box mt={10} sx={{ overflowY: "auto", maxHeight: "80vh", position: "relative", mb: 10 }}>
						{details?.documents?.length > 0 &&
							details?.documents?.map((file: any) => (
								<Box
									key={file.filename}
									sx={{
										p: 2,
										border: "1px solid #CACACA",
										borderRadius: "6px",
										background: "#fff",
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										mb: 2,
									}}
								>
									<Box sx={{ display: "flex", alignItems: "center" }}>
										<TextSnippet sx={{ mr: 2 }} />
										<Box>
											<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem" }}>
												{file.filename}
											</Typography>
											<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
												{file.tags?.map((tag: any, index: number) => (
													<Chip
														key={index}
														label={tag}
														sx={{
															background: "#007aff26",
															color: "#007AFF",
															fontFamily: "Inter, serif",
															fontSize: "0.75rem",
														}}
														size="small"
													/>
												))}
												<Chip
													label={`${(file.size / 1024).toFixed(2)} KB`}
													sx={{
														background: "#F5F5F5",
														color: "#797979",
														fontFamily: "Inter, serif",
														fontSize: "0.75rem",
													}}
													size="small"
												/>
												<Chip
													label={formatDate(file.create)}
													sx={{
														background: "#F5F5F5",
														color: "#797979",
														fontFamily: "Inter, serif",
														fontSize: "0.75rem",
													}}
													size="small"
												/>
											</Stack>
										</Box>
									</Box>
									<IconButton onClick={() => handleDelete(file.filename)}>
										<Delete color="error" />
									</IconButton>
								</Box>
							))}


					</Box>
					{/* Footer */}
					{details?.documents?.length > 0 && <Box sx={{ position: "fixed", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", p: 2 }}>
						<Box sx={{ display: "flex", width: "100%", gap: 2, justifyContent: "end" }}>
							<Button
								variant="outlined"
								sx={{
									borderColor: "#2D8C8C",
									color: "#2D8C8C",
									fontFamily: "Inter, sans-serif",
									textTransform: "none",
									borderRadius: "24px",
									px: 3,
									width: "150px",
									"&:hover": { borderColor: "#1E6D6D", color: "#1E6D6D" },
								}}
								onClick={() => handleSubmit("draft")}
							>
								Save as Draft
							</Button>
							<Button
								variant="contained"
								disabled={details?.documents?.length === 0}
								sx={{
									backgroundColor: "#2D8C8C",
									color: "#FFFFFF",
									fontFamily: "Inter, sans-serif",
									textTransform: "none",
									borderRadius: "24px",
									px: 3,
									width: "150px",
								}}
								onClick={() => handleSubmit("available")}
							>
								Save
							</Button>
						</Box>
					</Box>}

					<Dialog open={backOpen} onClose={() => setBackOpen(false)} fullWidth>
						<DialogTitle sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "1.5rem", fontWeight: "bold", }}>Save your changes</DialogTitle>
						<DialogContent>
							You Need to Save your changes before going back
						</DialogContent>
						<Box sx={{ display: "flex", justifyContent: "end", p: 2 }}>
							<Button
								variant="outlined"
								sx={{
									border: "1px solid #5DCCBF !important", // Explicitly setting the border
									color: "#5DCCBF",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 500,
									width: "100px",
									textTransform: "none",
									borderRadius: "20px",
									boxShadow: "none",
									ml: 1,
									"&:hover": {
										border: "1px solid #5DCCBF !important", // Ensuring it persists on hover
										backgroundColor: "rgba(93, 204, 191, 0.1)", // Optional hover effect
									},
								}}
								onClick={() => setBackOpen(false)}
							>
								Cancel
							</Button>
							<Button
								variant="contained"
								sx={{
									border: "1px solid #5DCCBF !important", // Explicitly setting the border
									color: "#FFFFFF",
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 500,
									width: "150px",
									backgroundColor: "#5DCCBF",
									textTransform: "none",
									borderRadius: "20px",
									boxShadow: "none",
									ml: 1,
									"&:hover": {
										border: "1px solid #5DCCBF !important", // Ensuring it persists on hover
										color: "#FFFFFF",
										backgroundColor: "#5DCCBF",
									},
								}}
								onClick={() => setOpen(false)}
							>
								Save as Draft
							</Button>

						</Box>
					</Dialog>
				</Box>
			</Box>
			}
		</Box>
	)
}

export default KnowledgeBaseDetails