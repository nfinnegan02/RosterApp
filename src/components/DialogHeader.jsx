import { DialogTitle, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'

/**
 * Dialog title with an optional close (X) button, like react-bootstrap's
 * <Modal.Header closeButton>. Leave out onClose to hide the button.
 */
function DialogHeader({ children, onClose }) {
    return (
        <DialogTitle sx={{ pr: onClose ? 7 : 3 }}>
            {children}
            {onClose && (
                <IconButton aria-label="Close" onClick={onClose}
                            sx={{ position: 'absolute', right: 8, top: 8 }}>
                    <CloseIcon />
                </IconButton>
            )}
        </DialogTitle>
    )
}

export default DialogHeader
