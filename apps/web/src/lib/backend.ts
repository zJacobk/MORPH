import { Service } from '../../bindings/github.com/zJacobk/MORPH/internal/app/index.js';

// Wails generates this client from Go. Desktop and server builds use the same API.
export const getBackendStatus = () => Service.Status();
