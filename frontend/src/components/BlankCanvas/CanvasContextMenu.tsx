import React from 'react';
import {
    Menu,
    MenuItem,
    ListItemText,
    Divider,
    Typography,
} from '@mui/material';

interface CanvasContextMenuProps {
    anchorPosition: { top: number; left: number } | null;
    onClose: () => void;
    selectedNodes: any[];
    hasClipboard: boolean;
    onCopy: () => void;
    onCut: () => void;
    onPaste: () => void;
    onDelete: () => void;
    onGroup: () => void;
    onUngroup: () => void;
    onDownload: () => void;
    onAddComment?: () => void;
    onWrapInSection?: () => void;
}

const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
    anchorPosition,
    onClose,
    onCopy,
    onCut,
    onPaste,
    onDelete,
    onGroup,
    onUngroup,
    onDownload,
    onAddComment,
    onWrapInSection,
}) => {
    const handleMenuItemClick = (action: () => void) => {
        action();
        onClose();
    };

    const isMac = navigator.platform.toLowerCase().includes('mac');
    const cmdKey = isMac ? 'cmd' : 'ctrl';

    return (
        <Menu
            open={Boolean(anchorPosition)}
            onClose={onClose}
            anchorReference="anchorPosition"
            anchorPosition={anchorPosition || undefined}
            slotProps={{
                paper: {
                    sx: {
                        minWidth: 240,
                        borderRadius: 2,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        border: '1px solid #e0e0e0',
                        py: 0.5,
                    },
                },
            }}
        >
            {/* Copy */}
            <MenuItem onClick={() => handleMenuItemClick(onCopy)} sx={{ py: 1 }}>
                <ListItemText>Copy</ListItemText>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 'auto', pl: 4, fontSize: '0.875rem', fontStyle: 'italic' }}
                >
                    {cmdKey}+c
                </Typography>
            </MenuItem>

            {/* Cut */}
            <MenuItem onClick={() => handleMenuItemClick(onCut)} sx={{ py: 1 }}>
                <ListItemText>Cut</ListItemText>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 'auto', pl: 4, fontSize: '0.875rem', fontStyle: 'italic' }}
                >
                    {cmdKey}+x
                </Typography>
            </MenuItem>

            {/* Paste */}
            <MenuItem onClick={() => handleMenuItemClick(onPaste)} sx={{ py: 1 }}>
                <ListItemText>Paste</ListItemText>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 'auto', pl: 4, fontSize: '0.875rem', fontStyle: 'italic' }}
                >
                    {cmdKey}+v
                </Typography>
            </MenuItem>

            {/* Delete */}
            <MenuItem onClick={() => handleMenuItemClick(onDelete)} sx={{ py: 1 }}>
                <ListItemText>Delete</ListItemText>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 'auto', pl: 4, fontSize: '0.875rem', fontStyle: 'italic' }}
                >
                    del
                </Typography>
            </MenuItem>

            <Divider sx={{ my: 0.5 }} />

            {/* Group */}
            <MenuItem onClick={() => handleMenuItemClick(onGroup)} sx={{ py: 1 }}>
                <ListItemText>Group</ListItemText>
            </MenuItem>

            {/* Ungroup */}
            <MenuItem onClick={() => handleMenuItemClick(onUngroup)} sx={{ py: 1 }}>
                <ListItemText>Ungroup</ListItemText>
            </MenuItem>

            {/* Wrap in a section */}
            {onWrapInSection && (
                <MenuItem onClick={() => handleMenuItemClick(onWrapInSection)} sx={{ py: 1 }}>
                    <ListItemText>Wrap in a section</ListItemText>
                </MenuItem>
            )}

            <Divider sx={{ my: 0.5 }} />

            {/* Download */}
            <MenuItem onClick={() => handleMenuItemClick(onDownload)} sx={{ py: 1 }}>
                <ListItemText>Download</ListItemText>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 'auto', pl: 4, fontSize: '0.875rem', fontStyle: 'italic' }}
                >
                    {cmdKey}+d
                </Typography>
            </MenuItem>

        </Menu>
    );
};

export default CanvasContextMenu;
