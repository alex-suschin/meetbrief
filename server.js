// Vercel detects this root Express entry point and exposes the app as a function.
import express from 'express';
import app from './server/index.js';
void express;
export default app;
