import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {precargarThreeCasa} from './engine/threeCasa';

void precargarThreeCasa().catch(() => {});

createRoot(document.getElementById('root')!).render(<App />);
