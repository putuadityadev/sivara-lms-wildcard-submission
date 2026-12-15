/* eslint-disable prettier/prettier */
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import jsconfigPaths from 'vite-jsconfig-paths';

/**
 * SIVARA LMS — Vite Dev Configuration
 *
 * Multi-tenant Architecture in Dev:
 * - Frontend runs on: http://spensixkita.localhost:3000
 * - Backend runs on:  http://localhost:3001
 *
 * Problem: Browser blocks cross-origin requests (CORS preflight).
 * Solution: Vite dev server acts as a REVERSE PROXY.
 *   Browser → spensixkita.localhost:3000/api/* (same-origin, no CORS)
 *       → Vite proxy → localhost:3001/api/* (server-to-server, no CORS issue)
 *       → Proxy injects 'x-tenant-context: spensixkita' from subdomain
 *
 * This is the standard industry approach for multi-tenant dev environments.
 */
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const API_URL = env.VITE_APP_BASE_NAME || '/';
    const PORT = 3000;
    const BACKEND_URL = env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:3001';
    const DEFAULT_TENANT = env.VITE_DEFAULT_TENANT || 'spensixkita';

    return {
        server: {
            open: true,
            port: PORT,
            // host: '0.0.0.0' allows *.localhost subdomains to resolve
            host: '0.0.0.0',
            // Allow all *.localhost subdomains + ngrok
            allowedHosts: [
                'localhost',
                '.localhost',
                'cec5-103-190-47-67.ngrok-free.app',
            ],
            /**
             * Vite Reverse Proxy — Eliminates CORS in Development
             *
             * All /api/* requests are intercepted here (same-origin, no CORS preflight).
             * Proxy forwards to backend and injects the correct tenant context header
             * extracted from the request Host header (e.g., spensixkita.localhost → spensixkita).
             */
            proxy: {
                '/api': {
                    target: BACKEND_URL,
                    changeOrigin: true,
                    secure: false,
                    configure: (proxy) => {
                        proxy.on('proxyReq', (proxyReq, req) => {
                            // Extract tenant slug from subdomain
                            // e.g., spensixkita.localhost:3000 → 'spensixkita'
                            const host = req.headers.host || '';
                            const hostWithoutPort = host.split(':')[0];
                            const parts = hostWithoutPort.split('.');

                            let tenantSlug = DEFAULT_TENANT;
                            // Has subdomain (e.g., spensixkita.localhost)
                            if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
                                tenantSlug = parts[0];
                            }

                            // Inject X-Tenant-Context header recognized by backend middleware
                            proxyReq.setHeader('x-tenant-context', tenantSlug);
                            // Remove x-tenant-id if frontend still sends it (cleanup)
                            proxyReq.removeHeader('x-tenant-id');
                        });

                        proxy.on('error', (err) => {
                            console.error('[Proxy Error] Backend unreachable:', err.message);
                        });
                    }
                }
            }
        },
        build: {
            chunkSizeWarningLimit: 1600
        },
        preview: {
            open: true,
            host: true
        },
        define: {
            global: 'window'
        },
        resolve: {
            alias: {
                '@tabler/icons-react': '@tabler/icons-react/dist/esm/icons/index.mjs'
            }
        },
        base: API_URL,
        plugins: [react(), jsconfigPaths()]
    };
});