import { Authenticator } from '@aws-amplify/ui-react'
import { Box, Typography } from '@mui/material'

// Amplify UI's colours are CSS variables: point its "primary" at the MUI blue so the two match
const amplifyColours = {
    '--amplify-colors-primary-10': '#e3f2fd',
    '--amplify-colors-primary-20': '#bbdefb',
    '--amplify-colors-primary-40': '#64b5f6',
    '--amplify-colors-primary-60': '#1e88e5',
    '--amplify-colors-primary-80': '#1976d2',
    '--amplify-colors-primary-90': '#1565c0',
    '--amplify-colors-primary-100': '#0d47a1',
};

/**
 * AWS's ready-made sign-in screen, connected to our Cognito user pool. It handles
 * signing in, choosing a password the first time, two-factor codes (and setting them
 * up with a QR code) and "forgot password". No sign-up: managers add staff.
 */
function SignInPage() {
    return (
        <Box component="main" sx={{ minHeight: '100vh', py: 6, px: 2, bgcolor: 'grey.50', ...amplifyColours }}>
            <Typography variant="h4" component="h1" align="center" sx={{ mb: 3 }}>
                Staff Rostering
            </Typography>
            <Authenticator hideSignUp />
        </Box>
    )
}

export default SignInPage
