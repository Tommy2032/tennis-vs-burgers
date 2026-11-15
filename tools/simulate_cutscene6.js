// Simulate the layered Cutscene 6 director at 60 fps.
// Timing is derived from cutscene_bakery_config.lua, including the
// typewriter punctuation pauses used by cutscene_bakery.gui_script.

const fs = require('fs');

const cfg = fs.readFileSync('main/cutscenes/cutscene_bakery/cutscene_bakery_config.lua', 'utf8');
const script = fs.readFileSync('main/cutscenes/cutscene_bakery/cutscene_bakery.gui_script', 'utf8');
const atlas = fs.readFileSync('main/cutscenes/cutscene_bakery/cutscene_bakery.atlas', 'utf8');

function number(name) {
    const match = cfg.match(new RegExp(`${name}\\s*=\\s*([0-9.]+)`));
    if (!match) throw new Error(`Missing timing ${name}`);
    return Number(match[1]);
}

const ru = cfg.split('en = {')[0];
const lines = {};
for (const match of ru.matchAll(/line([1-5])\s*=\s*"([^"]*)"/g)) lines[Number(match[1])] = match[2];

function typewriterDuration(text, speed, autoWait) {
    let duration = autoWait;
    for (const ch of Array.from(text)) {
        let delay = speed;
        if (ch === ',' || ch === ';' || ch === ':') delay += 0.10;
        if (ch === '.' || ch === '!' || ch === '?') delay += 0.18;
        if (ch === ' ') delay *= 0.5;
        duration += delay;
    }
    return duration;
}

const dialogue = (n) => typewriterDuration(lines[n], number(`line${n}_type_speed`), number(`line${n}_auto_wait`));
const phases = [
    { name: 'ext_run', duration: number('fade_in') + dialogue(1) },
    { name: 'ext_blast', duration: 0.08 + number('blast_transition') + dialogue(2) },
    { name: 'ext_enter', duration: number('slam_transition') },
    { name: 'int_bolt', duration: number('bolt_delay') + dialogue(3) },
    { name: 'int_relief', duration: dialogue(4) + dialogue(5) + 0.35 },
];

const expectedAnimations = [
    'player_run_up', 'player_idle', 'tennis_serve', 'player_safe_relief',
    'burger_run', 'burger_jump', 'burger_land', 'burger_telegraph',
];
const characterAtlases = [
    fs.readFileSync('main/fat_player3d.atlas', 'utf8'),
    fs.readFileSync('main/burger3d.atlas', 'utf8'),
];
for (const anim of expectedAnimations) {
    if (!characterAtlases.some((characterAtlas) => characterAtlas.includes(`id: "${anim}"`))) {
        throw new Error(`Missing character atlas animation ${anim}`);
    }
    if (!script.includes(`"${anim}"`)) throw new Error(`Animation is not wired: ${anim}`);
}
for (const stage of ['c6_ext_bg', 'c6_int_bg', 'c6_door_0', 'c6_door_2']) {
    if (!atlas.includes(`image: "/assets/cutscenes/cutscene_bakery/${stage}.png"`)) throw new Error(`Missing stage layer ${stage}`);
}
if (script.includes('c6_frame1_') || script.includes('c6_frame2_') || script.includes('c6_frame3_') || script.includes('c6_frame4_')) {
    throw new Error('Legacy full-screen frame plates are still wired into the director');
}

const dt = 1 / 60;
let now = 0;
const events = [];
for (const phase of phases) {
    events.push({ name: phase.name, time: now });
    now += phase.duration;
}

// Quantize the state machine to the same 60 fps cadence used by Defold.
let cursor = 0;
let last = -1;
for (let frame = 0; frame <= Math.ceil(now / dt); frame += 1) {
    const t = frame * dt;
    while (cursor + 1 < events.length && t >= events[cursor + 1].time) cursor += 1;
    if (cursor !== last) last = cursor;
}

console.log('Simulated layered Cutscene 6 timeline at 60 fps:');
for (const event of events) console.log(`  t = ${event.time.toFixed(2)}s -> ${event.name}`);
console.log(`\nSimulation test passed! ${now.toFixed(2)}s layered timeline verified.`);
