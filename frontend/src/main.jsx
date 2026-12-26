import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { SocialProvider } from './context/SocialContext';
import App from './App';
import './styles/global.css';
import './styles/navbar.css';
import './styles/sidebar.css';
import './styles/feed.css';
import './styles/post.css';
import './styles/auth.css';
import './styles/profile.css';
import './styles/responsive.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SocialProvider>
        <App />
      </SocialProvider>
    </BrowserRouter>
  </React.StrictMode>
);
