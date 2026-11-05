const fs = require('fs');
const path = require('path');

const srcPath = path.resolve(__dirname, 'render_fat_player.js');
let code = fs.readFileSync(srcPath, 'utf8');

// Replace racket drawing
code = code.replace("arm(1, pose.armR, true);", "arm(1, pose.armR, false); // No racket for shooter Bob");

// Replace paths and job name
code = code.replace("outDir: 'assets/sprites3d/fat_player'", "outDir: 'assets/sprites3d/bob_shooter'");
code = code.replace("atlas: 'main/fat_player3d.atlas'", "atlas: 'main/level5/bob_shooter.atlas'");
code = code.replace("sheet: 'tools/preview_fat_player.png'", "sheet: 'tools/preview_bob_shooter.png'");
code = code.replace("['fat_player', PLAYER,", "['bob_shooter', PLAYER,");
code = code.replace("sprites3d_meta_fat.json", "sprites3d_meta_bob_shooter.json");

const destPath = path.resolve(__dirname, 'render_bob_shooter.js');
fs.writeFileSync(destPath, code, 'utf8');
console.log('Created render_bob_shooter.js');
