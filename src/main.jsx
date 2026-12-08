import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter as Router } from 'react-router-dom';
import { DataProvider } from './Context/DataContext.jsx';

const root = createRoot(document.getElementById('root'));
root.render(
  <StrictMode>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <DataProvider>
        <App />
      </DataProvider>
    </Router>
  </StrictMode>
);