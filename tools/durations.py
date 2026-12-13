"""Write each story's narration length (seconds) into data/stories.json as `secs`.
The feed shows it as "▶ N min". Run after adding stories: python3 tools/durations.py (needs ffprobe)."""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'data/stories.json'
D = json.loads(p.read_text())
for s in D['stories']:
    f = s['video']['src'] if s['type'] == 'video' else s.get('audio')
    if f:
        out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(root / f)])
        s['secs'] = round(float(out))
p.write_text(json.dumps(D, indent=1))
