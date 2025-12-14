import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import EmailConfirmation from './pages/auth/EmailConfirmation';
import VerifyEmail from './pages/auth/VerifyEmail';
import CheckEmail from './pages/auth/CheckEmail';
import PasswordRecovery from './pages/auth/PasswordRecovery';
import PasswordChangedSuccess from './pages/auth/PasswordChangedSuccess';
import Home from './pages/home';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Profile from './pages/auth/Profile';
import Templates from './pages/templates';
import KnowledgeBase from './pages/knowledge-base';
import Integrations from './pages/integrations';
import KnowledgeBaseDetails from './pages/knowledge-base/knowledge-base-details';
import StartWithAi from './pages/home/start-with-ai';
import BlankCanvasPage from './pages/blank-canvas';
import InternalCanvasPage from './pages/internal-canvas';
import ThinkingDemoPage from './pages/thinking-demo';
import AgenticDemoPage from './pages/agentic-demo';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { theme } from './theme';
import 'remixicon/fonts/remixicon.css'


export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/signin" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/email-confirmation" element={<EmailConfirmation />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/check-email" element={<CheckEmail />} />
          <Route path="/reset-password" element={<PasswordRecovery />} />
          <Route path="/password-changed-successfully" element={<PasswordChangedSuccess />} />
          {/* Dashboard */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute> <Home /> </ProtectedRoute>} />
          <Route path="/home/start-with-ai/:id" element={<ProtectedRoute> <StartWithAi /> </ProtectedRoute>} />
          <Route path="/templates" element={<ProtectedRoute> <Templates /> </ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute> <Integrations /> </ProtectedRoute>} />
          <Route path="/knowledge-base" element={<ProtectedRoute> <KnowledgeBase /> </ProtectedRoute>} />
          <Route path="/knowledge-base/:id" element={<ProtectedRoute> <KnowledgeBaseDetails /> </ProtectedRoute>} />
          <Route path="/blank-canvas" element={<ProtectedRoute><BlankCanvasPage /></ProtectedRoute>} />
          <Route path="/internal-canvas" element={<ProtectedRoute><InternalCanvasPage /></ProtectedRoute>} />
          <Route path="/thinking-demo" element={<ProtectedRoute><ThinkingDemoPage /></ProtectedRoute>} />
          <Route path="/agentic-demo" element={<ProtectedRoute><AgenticDemoPage /></ProtectedRoute>} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}