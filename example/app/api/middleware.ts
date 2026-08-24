import type { Request, Response } from '@nxpress/core';

export const ignore = ['/health/*'];

export function logger(req: Request, res: Response) {
  console.log(`[${req.ip}] ${req.path}`);
}