import { useState } from "react";
import {
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Checkbox,
	TableSortLabel,
	TextField,
	Chip,
	Typography,
	Switch,
	Box,
	InputAdornment,
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../utils/functions";


const KnowledgeTable = (props: any) => {
	const { tableData } = props

	const navigate = useNavigate();

	const [data, setData] = useState(tableData);
	const [order, setOrder] = useState("asc");
	const [orderBy, setOrderBy] = useState("name");
	const [search, setSearch] = useState("");
	const [showAvailable, setShowAvailable] = useState(false);


	const handleSort = (property: any) => {
		const isAscending = orderBy === property && order === "asc";
		setOrder(isAscending ? "desc" : "asc");
		setOrderBy(property);
		const sortedData = [...data].sort((a, b) => {
			return isAscending
				? b[property].localeCompare(a[property])
				: a[property].localeCompare(b[property]);
		});
		setData(sortedData);
	};

	const handleClick = (row: any) => {
		navigate(`/knowledge-base/${row._id}`)
	}

	const filteredData = data.filter(
		(item: any) =>
			item.name.toLowerCase().includes(search.toLowerCase()) &&
			(!showAvailable || item.category === "Available")
	);

	return (
		<Box sx={{ width: "100%", overflow: "hidden", mt: 1, background: "transparent" }}>
			<Box display="flex" justifyContent="space-between" alignItems={"center"} mb={2} mt={2}>
				<TextField
					variant="outlined"
					placeholder="Search name, email, or etc."
					size="small"
					sx={{
						width: "50%",
						backgroundColor: "#FFF",
						boxShadow: "none",
						borderRadius: "10px"
					}}
					InputProps={{
						startAdornment: (
							<InputAdornment position="start">
								<SearchIcon style={{ color: "#888" }} />
							</InputAdornment>
						),
						style: {
							fontFamily: "Inter, sans-serif",
							fontSize: "0.875rem",
							borderRadius: "10px"
						},
					}}
					onChange={(e) => setSearch(e.target.value)}
				/>

				<Box sx={{ display: "flex", alignItems: "center" }}>
					<Typography sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", fontWeight: 400 }}>
						Show Available
					</Typography>
					<Switch onChange={() => setShowAvailable(!showAvailable)} />
				</Box>
			</Box>
			<Box sx={{ background: "#FFF", mt: 4 }}>
				<TableContainer>
					<Table sx={{ border: "1px solid #E0E7ED", borderRadius: "2px" }}>
						<TableHead sx={{ background: "#F0F0F0" }}>
							<TableRow>
								<TableCell padding="checkbox">
									<Checkbox size="small" />
								</TableCell>
								<TableCell>
									<TableSortLabel
										active={orderBy === "name"}
										onClick={() => handleSort("name")}
										sx={{
											fontFamily: "Inter, sans-serif",
											fontSize: "0.75rem",
											fontWeight: 600
										}}
									>
										Name
									</TableSortLabel>
								</TableCell>
								<TableCell sx={{
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 600
								}}>Description</TableCell>
								<TableCell>
									<TableSortLabel
										active={orderBy === "category"}
										onClick={() => handleSort("category")}
										sx={{
											fontFamily: "Inter, sans-serif",
											fontSize: "0.75rem",
											fontWeight: 600
										}}
									>
										Category
									</TableSortLabel>
								</TableCell>
								<TableCell sx={{
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 600
								}}>Documents Linked</TableCell>
								<TableCell sx={{
									fontFamily: "Inter, sans-serif",
									fontSize: "0.75rem",
									fontWeight: 600
								}}>Created On</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{filteredData.map((row: any) => (
								<TableRow key={row._id} hover onClick={() => handleClick(row)}>
									<TableCell padding="checkbox">
										<Checkbox size="small" />
									</TableCell>
									<TableCell>
										<Typography
											sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#6048FF", fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}
										>
											{row.name}
										</Typography>
									</TableCell>
									<TableCell sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.875rem", color: "#828282", fontWeight: 400, }}>{row.description}</TableCell>
									<TableCell>
										<Chip
											label={<Typography sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", textTransform: "capitalize" }}>{row.category}</Typography>}
											size="small"
											sx={{
												mb: 1,
												textAlign: "left",
												backgroundColor: row.category === "available" ? "rgba(93, 204, 191, 0.18)" : "rgba(255, 149, 0, 0.2)",
												color: row.category === "available" ? "#1F7A45" : "#FF9500",
												borderRadius: "10px",
												padding: "2px 6px",
											}}
										/>
									</TableCell>
									<TableCell >
										<Typography
											sx={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "0.75rem", color: row.category === "Available" ? "#6048FF" : "#9E9E9E", fontWeight: 600, cursor: "pointer" }}
										>
											{row.documents.length > 0 ? `🔗 ${row.documents.length}` : '-'}
										</Typography>
									</TableCell>
									<TableCell sx={{ fontFamily: "Inter, sans-serif", fontSize: "0.75rem", color: "#828282" }}>{formatDate(row.createdAt)}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</TableContainer>
			</Box>
		</Box>
	);
};

export default KnowledgeTable;
