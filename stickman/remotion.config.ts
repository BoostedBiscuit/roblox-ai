import { Config } from "@remotion/cli/config";
import fs from "node:fs";
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(1);
// Cloud container: use the headless Chrome that is already installed (Remotion's own browser download is blocked there).
// On any other computer this path doesn't exist and Remotion uses its own browser as usual.
const CLOUD_CHROME = "/opt/pw-browsers/chromium_headless_shell";
if (fs.existsSync(CLOUD_CHROME)) Config.setBrowserExecutable(CLOUD_CHROME);
