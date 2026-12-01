import { useState } from 'react'
import { AccountSettings } from '@aws-amplify/ui-react'
import { Dialog, DialogContent, Alert } from '@mui/material'
import DialogHeader from './DialogHeader.jsx'

/** AWS's ready-made change-password form (checks the pool's password rules), in an MUI dialog. */
function ChangePasswordDialog({ onClose }) {
    const [done, setDone] = useState(false);

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth="xs">
            <DialogHeader onClose={onClose}>Change password</DialogHeader>
            <DialogContent>
                {done
                    ? <Alert severity="success">Your password has been changed.</Alert>
                    : <AccountSettings.ChangePassword onSuccess={() => setDone(true)} />}
            </DialogContent>
        </Dialog>
    )
}

export default ChangePasswordDialog
