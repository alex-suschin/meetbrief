// Explicit Vercel Function route for deployments where Vite is detected first.
import app from '../server/index.js';

export default function summarize(req, res) {
  return app(req, res);
}
