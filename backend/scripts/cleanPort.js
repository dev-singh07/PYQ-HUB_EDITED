// backend/scripts/cleanPort.js
import { execSync } from 'node:child_process';

const port = process.env.PORT || 5000;

try {
  const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
  const lines = output.trim().split('\n');
  const pids = new Set();

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 5 && parts[1].endsWith(`:${port}`) && parts[3] === 'LISTENING') {
      const pid = parts[4];
      if (pid && pid !== '0') {
        pids.add(pid);
      }
    }
  }

  if (pids.size === 0) {
    console.log(`Port ${port} is already free.`);
  } else {
    for (const pid of pids) {
      try {
        console.log(`Freeing port ${port}: terminating process PID ${pid}...`);
        execSync(`taskkill /F /PID ${pid} /T`);
        console.log(`✅ Terminated process ${pid}.`);
      } catch (err) {
        console.error(`⚠️ Could not terminate PID ${pid}: ${err.message}`);
      }
    }
    console.log(`✅ Port ${port} is now free.`);
  }
} catch {
  console.log(`Port ${port} is already free.`);
}

