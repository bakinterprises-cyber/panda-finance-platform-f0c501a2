import { createContext } from 'react';

// Standalone screen previews keep their navigation; the app assembly owns it once.
export const PandaEmbeddedScreenContext = createContext(false);