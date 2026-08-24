import type { Request, Response } from "express";
import { IP } from "../../../src";

export const GET = (req: Request, res: Response) => {
  res.json({
    status: "ok",
    ip: req.ip,
    helperIp: IP(req),
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    engine: "ejs",
    framework: "Nxpress",
    node: process.version,
  });
};


