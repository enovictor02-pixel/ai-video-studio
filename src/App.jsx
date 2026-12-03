import { useEffect, useRef, useState } from "react";
import { Activity, AudioLines, Captions, Clapperboard, CloudUpload, Download, Film, FolderOpen, Menu, MoreHorizontal, Pause, Play, Plus, Scissors, Settings2, Sparkles, Subtitles, Upload, Volume2, WandSparkles, X } from "lucide-react";

const time = (n = 0) => {
  if (!Number.isFinite(n)) return "00:00";
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(Math.floor(n % 60)).padStart(2, "0")}`;
};

export default function App() {
  const video = useRef(null);
  const picker = useRef(null);
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [caption, setCaption] = useState("");
  const [captionOn, setCaptionOn] = useState(true);
  const [tool, setTool] = useState("captions");
  const [menu, setMenu] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function upload(selected) {
    if (!selected) return;
    if (!selected.type.startsWith("video/")) return setMessage("Please select a valid video file.");
    if (url) URL.revokeObjectURL(url);
    setUrl(URL.createObjectURL(selected));
    setFile(selected); setPosition(0); setDuration(0); setStart(0); setEnd(0); setPlaying(false); setMessage("");
  }
  function seek(value) {
    const n = Number(value); setPosition(n);
    if (video.current) video.current.currentTime = n;
  }
  async function toggle() {
    if (!video.current) return;
    if (playing) { video.current.pause(); setPlaying(false); }
    else { try { await video.current.play(); setPlaying(true); } catch { setMessage("Playback could not start. Tap play again."); } }
  }
  const tools = [
    ["captions", "Captions", Captions],
    ["transcript", "AI transcript", AudioLines],
    ["highlights", "AI highlights", Sparkles],
    ["audio", "Audio tools", Volume2]
  ];
  const active = tools.find(x => x[0] === tool);

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><Clapperboard size={19}/></span>AI Video <b>Studio</b><small>BETA</small></a>
      <div className="project">{file ? file.name : "Untitled project"}</div>
      <div className="top-actions">
        <button className="quiet" onClick={() => setMessage("Export/render is planned for the next milestone.")}><Download size={16}/> Export</button>
        <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu"><Menu/></button>
      </div>
    </header>
    <div className="layout">
      <aside className={menu ? "sidebar open" : "sidebar"}>
        <div className="label">WORKSPACE</div>
        <button className="nav selected"><Film size={17}/> Editor</button>
        <button className="nav" onClick={() => setMessage("Project library and cloud sync are planned for a later release.")}><FolderOpen size={17}/> My projects</button>
        <div className="rule"/>
        <div className="label">AI TOOLS</div>
        {tools.map(([id, name, Icon]) => <button key={id} className={`nav ${tool === id ? "selected" : ""}`} onClick={() => {setTool(id);setMenu(false)}}><Icon size={17}/>{name}{id !== "captions" && <i/>}</button>)}
        <div className="side-bottom"><div className="promo"><WandSparkles size={18}/><b>Your creative space</b><p>More AI editing tools are on the way.</p><small>FREE MVP</small></div><div className="user"><span>V</span><div><b>Creator</b><small>Local workspace</small></div></div></div>
      </aside>

      <main>
        <div className="heading">
          <div><small>VIDEO WORKSPACE</small><h1>Editor <span>/ {file ? "Your video" : "New project"}</span></h1><p>Bring your ideas to life, one frame at a time.</p></div>
          <button className="primary" onClick={() => picker.current?.click()}><Upload size={16}/> Upload video</button>
          <input ref={picker} hidden type="file" accept="video/*" onChange={e => upload(e.target.files?.[0])}/>
        </div>
        {message && <div className="message">{message}<button onClick={() => setMessage("")}><X size={15}/></button></div>}
        <div className="editor">
          <section>
            <div className="section-head"><div><small>PREVIEW</small><h2>Canvas</h2></div><MoreHorizontal/></div>
            <div className="stage">
              {url ? <div className="video-wrap"><video ref={video} src={url} playsInline onLoadedMetadata={() => {const d=video.current.duration;setDuration(d);setEnd(d)}} onTimeUpdate={() => setPosition(video.current?.currentTime || 0)} onEnded={() => setPlaying(false)}/>{caption && captionOn && <div className="overlay">{caption}</div>}</div> :
              <button className="empty" onClick={() => picker.current?.click()}><span className="cloud"><CloudUpload size={28}/></span><b>Drop your video here</b><span>or browse files from your device</span><small>MP4, MOV, WEBM supported by your browser</small><em>Choose a video <Upload size={14}/></em></button>}
            </div>
            <div className="controls"><div><button className="play" disabled={!url} onClick={toggle}>{playing ? <Pause size={17}/> : <Play size={17} fill="currentColor"/>}</button><span>{time(position)} <i>/</i> {time(duration)}</span></div><div><Volume2/><Settings2/></div></div>
            <div className="timeline">
              <div className="section-head"><div><small>TIMELINE</small><h2>Sequence</h2></div><span>{time(duration)}</span></div>
              <div className="ruler"><span>00:00</span><span>{time(duration/2)}</span><span>{time(duration)}</span></div>
              <div className="track"><label><Film size={14}/> VIDEO</label><div className="lane" onClick={e => {if(duration){const r=e.currentTarget.getBoundingClientRect();seek(((e.clientX-r.left)/r.width)*duration)}}}>{file && <div className="clip" style={{left:`${duration ? start/duration*100 : 0}%`,width:`${duration ? (end-start)/duration*100 : 100}%`}}>{file.name}</div>}{duration>0 && <div className="playhead" style={{left:`${position/duration*100}%`}}/>}{!file && <span className="placeholder">Upload a video to begin editing</span>}</div></div>
              <div className="track"><label><Subtitles size={14}/> TEXT</label><div className="lane text-lane">{caption ? <div className="caption-clip">{caption}</div> : <span className="placeholder">Caption layer</span>}</div></div>
              <div className="trim"><b><Scissors size={14}/> TRIM RANGE</b><label>Start<input type="range" min="0" max={duration||100} step=".1" value={Math.min(start,duration||100)} disabled={!file} onChange={e=>setStart(Math.min(+e.target.value,end))}/><strong>{time(start)}</strong></label><label>End<input type="range" min="0" max={duration||100} step=".1" value={Math.min(end,duration||100)} disabled={!file} onChange={e=>setEnd(Math.max(+e.target.value,start))}/><strong>{time(end)}</strong></label></div>
              <div className="timeline-foot"><button disabled={!file} onClick={()=>setStart(Math.min(position,end))}><Plus size={13}/> Set start at playhead</button><button disabled={!file} onClick={()=>setEnd(Math.max(position,start))}><Plus size={13}/> Set end at playhead</button></div>
            </div>
          </section>

          <aside className="inspector">
            <div className="panel">
              <div className="section-head"><div><small>TOOLS</small><h2>{active?.[1]}</h2></div><Sparkles/></div>
              {tool === "captions" ? <><p className="description">Create a simple text overlay for your video preview.</p><label className="field">Caption text</label><textarea rows="4" value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Type your caption here..."/><div className="switch-row"><span><b>Show caption</b><small>Display text on video preview</small></span><input type="checkbox" checked={captionOn} onChange={e=>setCaptionOn(e.target.checked)}/></div><div className="info"><Captions size={16}/> Automatic subtitle generation will be added with the AI transcription module.</div></> :
              <div className="soon"><span><WandSparkles size={25}/></span><b>{active?.[1]} is coming soon</b><p>{tool === "transcript" ? "AI transcription and subtitle generation will be connected in a future update." : tool === "highlights" ? "Automatic highlight detection and clip suggestions are on the roadmap." : "Audio cleanup and enhancement tools are planned for a future update."}</p><small><Activity size={13}/> ON THE ROADMAP</small></div>}
            </div>
            <div className="panel">
              <div className="section-head"><div><small>PROJECT</small><h2>Media details</h2></div></div>
              {file ? <div className="media"><Film size={20}/><div><b>{file.name}</b><small>{(file.size/1048576).toFixed(1)} MB · {time(duration)}</small></div></div> : <p className="description">Your uploaded media will appear here.</p>}
              <div className="detail"><span>Format</span><b>{file ? file.name.split(".").pop().toUpperCase() : "—"}</b></div>
              <div className="detail"><span>Project status</span><b className="green">{file ? "Media loaded" : "Waiting for media"}</b></div>
            </div>
            <div className="tip"><Sparkles size={16}/><div><b>Creator tip</b><p>Upload a video to preview it, set a trim range and add a caption.</p></div></div>
          </aside>
        </div>
        <footer>AI VIDEO STUDIO · V1.0 FOUNDATION <span>Built for creators ✦</span></footer>
      </main>
    </div>
  </div>;
}