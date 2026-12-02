import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import './auth/amplifyConfig.js'
import { AuthProvider } from './auth/AuthContext.jsx'
import App from './App.jsx'

const theme = createTheme({
  palette: { mode: 'light' },
  components: {
    // Sentence-case buttons instead of MUI's default ALL CAPS
    MuiButton: { styleOverrides: { root: { textTransform: 'none' } } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: 'none' } } },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Hash URLs (/#/roster) so refreshing any page works on Amplify without server rewrite rules */}
      <HashRouter>
        <Authenticator.Provider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </Authenticator.Provider>
      </HashRouter>
    </ThemeProvider>
  </StrictMode>,
)
