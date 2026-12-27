import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {AVATAR_PRESETS} from './data/avatarPresets';
import {preloadStarterCompositeAvatars} from './components/avatar/compositeAvatar';

preloadStarterCompositeAvatars(AVATAR_PRESETS);

createRoot(document.getElementById('root')!).render(<App />);
