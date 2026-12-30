import fs from 'node:fs';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setOverwriteOutput(true);

// Use the locally installed Chrome on Windows; on Linux (GitHub Actions) leave it
// unset so Remotion uses its own downloaded Chrome Headless Shell.
const winChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (process.platform === 'win32' && fs.existsSync(winChrome)) {
  Config.setBrowserExecutable(winChrome);
}
