import fs from "fs";
import path from "path";

export class Logger {
    private static logFile = path.join(process.cwd(), "sutb-desktop.log");

    static info(msg: string) {
        this.write("INFO", msg);
    }

    static error(msg: string) {
        this.write("ERROR", msg);
    }

    private static write(level: string, msg: string) {
        const line = `[${new Date().toISOString()}] ${level}: ${msg}\n`;
        fs.appendFileSync(this.logFile, line);
    }
}
