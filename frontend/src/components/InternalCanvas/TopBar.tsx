import React, { useState, useEffect } from 'react';
import {
	Box,
	IconButton,
	Typography,
	Button,
	Menu,
	MenuItem,
	Avatar,
	Chip,
	Divider
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import logoUrl from "../../assets/Frame3.svg";
import { getInitials } from '../../utils/functions';
import { useUser } from '../../context/UserContext';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../api/auth';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebaseConfig';

interface InternalCanvasTopBarProps {
	onBack: () => void;
	nodeId: string | null;
	nodeName?: string;
	canvasName?: string;
	onCanvasNameChange?: (newName: string) => void;
}

const InternalCanvasTopBar: React.FC<InternalCanvasTopBarProps> = ({ onBack, nodeId, nodeName = 'Problem Statement', canvasName: propCanvasName = 'Untitled', onCanvasNameChange }) => {

	const { user, setIsFileSharing } = useUser();

	const navigate = useNavigate();

	const [dropdownAnchor, setDropdownAnchor] = useState<null | HTMLElement>(null);
	const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);
	const [canvasName, setCanvasName] = useState(`${propCanvasName} / ${nodeName}`);
	const [imageSrc, setImageSrc] = useState("");
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const open = Boolean(anchorEl);

	const handleClick = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleLogout = async () => {
		try {
			const userid = localStorage.getItem('userid')
			const loginType = localStorage.getItem('loginType')
			if (userid) {
				const response = await logout(userid);
				if (loginType == 'google') {
					localStorage.removeItem('loginType')
					await signOut(auth);
				}
				console.log("Logout successful:", response.message);
				navigate("/signin");
			} else {
				throw new Error("User ID is null");
			}
		} catch (error) {
			console.error("Logout failed:", error);
			navigate("/signin");
		}
	}


	// Update canvas name when props change
	useEffect(() => {
		setCanvasName(`${propCanvasName} / ${nodeName}`);
	}, [propCanvasName, nodeName]);

	const handleDropdownOpen = (event: React.MouseEvent<HTMLElement>) => {
		setDropdownAnchor(event.currentTarget);
	};

	const handleDropdownClose = () => {
		setDropdownAnchor(null);
	};

	const handleProfileOpen = (event: React.MouseEvent<HTMLElement>) => {
		setProfileAnchor(event.currentTarget);
	};

	const handleProfileClose = () => {
		setProfileAnchor(null);
	};

	const handleNameChange = (newName: string) => {
		setCanvasName(newName);
		// Call the callback to save the canvas name
		if (onCanvasNameChange) {
			onCanvasNameChange(newName);
		}
		handleDropdownClose();
	};

	return (
		<Box sx={{ position: 'relative' }}>
			{/* Left Floating Section */}
			<Box
				sx={{
					position: 'fixed',
					top: '10px',
					left: '20px',
					height: '50px !important',
					display: 'flex',
					alignItems: 'center',
					backgroundColor: '#fff',
					borderRadius: '6px',
					padding: '14px',
					boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
					border: '1px solid rgba(0, 0, 0, 0.05)',
					zIndex: 1000,
					gap: 2
				}}
			>
				{/* Left Section - Back Arrow + Scopeout Logo + Beta */}
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
					{/* Back Arrow */}
					<IconButton
						onClick={onBack}
						sx={{
							color: '#000',
							p: 0.5,
							'&:hover': {
								backgroundColor: '#f5f5f5'
							}
						}}
					>
						<ArrowBackIcon sx={{ fontSize: '20px' }} />
					</IconButton>

					{/* Scopeout Logo with Gradient */}
					<img
						src={logoUrl}
						alt="Scopeout Logo"
						style={{
							height: "23px",
							width: "auto",
							display: "block",
							verticalAlign: "middle" /* Helps alignment */,
						}}
					/>

					{/* Beta Tag */}
					<Chip
						label="Beta"
						size="small"
						sx={{
							backgroundColor: "#EDEFF0",
							color: "#575757",
							fontWeight: "medium",
							height: "20px",
						}}
					/>
				</Box>

				{/* Center Section - Canvas Name / Node Name */}
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
					<Typography
						sx={{
							fontSize: '14px',
							fontWeight: 400,
							color: '#000'
						}}
					>
						{canvasName.split(' / ')[0]}
					</Typography>

					<Typography
						sx={{
							fontSize: '14px',
							fontWeight: 500,
							color: '#000'
						}}
					>
						/
					</Typography>

					<Button
						onClick={handleDropdownOpen}
						endIcon={<KeyboardArrowDownIcon sx={{ fontSize: '16px' }} />}
						sx={{
							color: '#000',
							textTransform: 'none',
							fontSize: '14px',
							fontWeight: 500,
							px: 0,
							py: 0,
							minWidth: 'auto',
							textDecoration: 'underline',
							textDecorationColor: '#000',
							'&:hover': {
								backgroundColor: 'transparent',
								textDecoration: 'underline'
							}
						}}
					>
						{canvasName.split(' / ')[1]}
					</Button>
				</Box>

				{/* Upgrade Button */}
				<Button
					color="inherit"
					sx={{ width: "90px", background: "#2B776E", borderRadius: "100px", color: "#FFF", textTransform: "none", fontFamily: "space grotesk" }}
				>
					Upgrade
				</Button>
			</Box>

			{/* Right Floating Section */}
			<Box
				sx={{
					position: 'fixed',
					top: '10px',
					right: '20px',
					display: 'flex',
					alignItems: 'center',
					backgroundColor: '#fff',
					borderRadius: '6px',
					padding: '14px',
					height: '50px !important',
					boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
					zIndex: 1000,
					gap: 1
				}}
			>
				{/* User Profile with Dropdown */}
				<Box sx={{ display: 'flex', alignItems: 'center', }} onClick={handleClick}>
					<Avatar src={imageSrc || ""} sx={{ bgcolor: '#E0E0E0', color: 'black', cursor: "pointer", width: 33, height: 33, border: '2px solid #5DCCBF' }}>
						{!imageSrc && getInitials(user?.fullName || '')}
					</Avatar>
					<IconButton sx={{ marginLeft: "-5px", padding: '8px', color: 'black' }}>
						<ExpandMoreIcon />
					</IconButton>
				</Box>

				<Menu
					anchorEl={anchorEl}
					open={open}
					onClose={handleClose}
					anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
					transformOrigin={{ vertical: 'top', horizontal: 'right' }}
					sx={{ mt: 1, borderRadius: '8px', width: '250px' }}
				>
					<MenuItem sx={{ cursor: 'default', padding: '0px 10px', width: '170px' }}>
						<Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 600, textAlign: "left" }}>{user?.fullName || ''}</Typography>
					</MenuItem>
					<Divider />
					<MenuItem onClick={() => { navigate('/profile'); handleClose() }} sx={{ width: '170px' }}>
						<Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
							<AccountCircleOutlinedIcon sx={{ marginRight: 1 }} />
							Profile
						</Typography>
					</MenuItem>
					<MenuItem onClick={handleClose} sx={{ width: '170px' }}>
						<Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
							<SettingsOutlinedIcon sx={{ marginRight: 1 }} />
							Settings
						</Typography>
					</MenuItem>
					<MenuItem onClick={handleLogout} sx={{ width: '170px' }}>
						<Typography sx={{ fontFamily: "Poppins, sans-serif", fontSize: "0.875rem", fontWeight: 400, display: "flex", justifyContent: "start", alignItems: "center" }}>
							<LogoutIcon sx={{ marginRight: 1 }} />
							Logout
						</Typography>
					</MenuItem>
				</Menu>
				{/* Share Button */}
				<Button
					variant="outlined"
					size="small"
					onClick={() => setIsFileSharing(true)}
					sx={{
						mr: 1,
						fontFamily: "space grotesk",
						textTransform: 'none',
						borderRadius: '20px',
						borderColor: '#bdbdbd',
						color: 'text.primary',
						'&:hover': {
							borderColor: '#9e9e9e',
							backgroundColor: 'rgba(0, 0, 0, 0.04)'
						}
					}}
				>
					Share
				</Button>
			</Box>

			{/* Canvas Name Dropdown Menu */}
			{/* <Menu
				anchorEl={dropdownAnchor}
				open={Boolean(dropdownAnchor)}
				onClose={handleDropdownClose}
				PaperProps={{
					sx: {
						borderRadius: '8px',
						boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
						minWidth: 200,
						mt: 1
					}
				}}
			>
				<MenuItem onClick={() => handleNameChange('Untitled / Problem Statement')}>
					Untitled / Problem Statement
				</MenuItem>
				<MenuItem onClick={() => handleNameChange('Project Planning')}>
					Project Planning
				</MenuItem>
				<MenuItem onClick={() => handleNameChange('Brainstorming')}>
					Brainstorming
				</MenuItem>
				<MenuItem onClick={() => handleNameChange('Meeting Notes')}>
					Meeting Notes
				</MenuItem>
			</Menu> */}
		</Box >
	);
};

export default InternalCanvasTopBar;
