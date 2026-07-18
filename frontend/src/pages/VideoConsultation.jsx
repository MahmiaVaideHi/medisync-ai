import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Users,
  Settings,
  Send,
  FileText,
  MessageSquare,
  Maximize,
} from "lucide-react";
import { getUser } from "../utils/auth";

const SOCKET_URL = `http://${window.location.hostname}:5000`;

function fmt(s) {
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${m}:${sec}`;
}

function initial(name = "User") {
  return name?.trim()?.[0]?.toUpperCase() || "U";
}

export default function VideoConsultation() {
  const { roomId } = useParams();
  const nav = useNavigate();
  const u = getUser();

  const [started, setStarted] = useState(false);
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [seconds, setSeconds] = useState(0);

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [mediaError, setMediaError] = useState("");

  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const pc = useRef(null);
  const socket = useRef(null);
  const box = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (localVideo.current && localStream) {
      localVideo.current.srcObject = localStream;
      localVideo.current.play?.().catch(() => {});
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideo.current && remoteStream) {
      remoteVideo.current.srcObject = remoteStream;
      remoteVideo.current.play?.().catch(() => {});
    }
  }, [remoteStream]);

  useEffect(() => {
    box.current?.scrollTo(0, box.current.scrollHeight);
  }, [messages]);

  async function startCall() {
    try {
      setMediaError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setMediaError(
          "Camera permission is blocked because this page is not running on HTTPS or localhost. Use laptop localhost, or deploy with HTTPS for phone camera."
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setStarted(true);
      setLocalStream(stream);
      setMicOn(true);
      setCamOn(true);

      const peer = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });

      pc.current = peer;

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      peer.ontrack = (e) => {
        setRemoteStream(e.streams[0]);
      };

      const s = io(SOCKET_URL, {
        transports: ["websocket", "polling"],
      });

      socket.current = s;

      peer.onicecandidate = (e) => {
        if (e.candidate) {
          s.emit("ice-candidate", {
            roomId,
            candidate: e.candidate,
          });
        }
      };

      s.on("connect", () => {
        s.emit("join-room", {
          roomId,
          user: {
            id: u?.id || u?._id,
            name: u?.name,
            role: u?.role,
          },
        });
      });

      s.on("user-joined", async () => {
        try {
          const offer = await peer.createOffer();
          await peer.setLocalDescription(offer);
          s.emit("offer", { roomId, offer });
        } catch {}
      });

      s.on("offer", async (offer) => {
        try {
          await peer.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          s.emit("answer", { roomId, answer });
        } catch {}
      });

      s.on("answer", async (answer) => {
        try {
          if (!peer.currentRemoteDescription) {
            await peer.setRemoteDescription(new RTCSessionDescription(answer));
          }
        } catch {}
      });

      s.on("ice-candidate", async (candidate) => {
        try {
          await peer.addIceCandidate(new RTCIceCandidate(candidate));
        } catch {}
      });

      s.on("chat-message", (message) => {
        setMessages((old) => [...old, message]);
      });

      s.on("user-left", () => {
        setRemoteStream(null);
      });
    } catch (err) {
      console.log(err);
      setMediaError(
        "Camera/Mic permission denied. Please allow camera and microphone permission from browser settings."
      );
    }
  }

  function toggleMic() {
    if (!localStream) return;

    const tracks = localStream.getAudioTracks();
    tracks.forEach((track) => {
      track.enabled = !track.enabled;
      setMicOn(track.enabled);
    });
  }

  function toggleCamera() {
    if (!localStream) return;

    const tracks = localStream.getVideoTracks();
    tracks.forEach((track) => {
      track.enabled = !track.enabled;
      setCamOn(track.enabled);
    });
  }

  function endMedia() {
    localStream?.getTracks?.().forEach((track) => track.stop());
    socket.current?.emit("leave-room", { roomId });
    socket.current?.disconnect();
    pc.current?.close();
  }

  function endCall() {
    endMedia();
    nav(u?.role === "doctor" ? "/doctor-dashboard" : "/dashboard");
  }

  function send() {
    if (!msg.trim()) return;

    const message = {
      id: Date.now(),
      text: msg,
      sender: u?.name || "User",
      role: u?.role || "patient",
      at: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socket.current?.emit("chat-message", {
      roomId,
      message,
    });

    setMsg("");
  }

  return (
    <main className="dark-call min-h-screen">
      <header className="flex h-[74px] items-center justify-between bg-[#1d2a3c] px-6">
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 font-bold">
            {initial(u?.name)}
          </span>

          <div>
            <h1 className="text-xl font-bold">MediSync Consultation</h1>
            <p className="text-slate-300">Secure real-time video session</p>
          </div>

          <span className="ml-6 rounded-full bg-emerald-900 px-4 py-2 text-green-400">
            ● In Session
          </span>
        </div>

        <div className="flex items-center gap-4">
          <b>Duration: {fmt(seconds)}</b>

          <button
            onClick={endCall}
            className="rounded-xl bg-red-600 px-5 py-3 font-bold"
          >
            End Call
          </button>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-74px)] lg:grid-cols-[1fr_390px]">
        <section className="bg-[#0f1828] p-6">
          {mediaError && (
            <div className="mb-4 rounded-xl bg-red-100 p-4 font-semibold text-red-700">
              {mediaError}
            </div>
          )}

          {!started && (
            <div className="mb-4 rounded-2xl bg-[#1d2a3c] p-6 text-center">
              <h2 className="text-2xl font-bold">Start Consultation</h2>
              <p className="mt-2 text-slate-300">
                Click below to allow camera and microphone permission.
              </p>
              <button onClick={startCall} className="btn-primary mt-5 px-8 py-4">
                Allow Camera & Mic
              </button>
            </div>
          )}

          <div className="relative flex h-[55vh] items-center justify-center overflow-hidden rounded-2xl bg-[#1d2a3c]">
            <video
              ref={remoteVideo}
              autoPlay
              playsInline
              className="h-full w-full object-cover"
            />

            {!remoteStream && (
              <div className="absolute text-center">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-5xl font-extrabold">
                  {u?.role === "doctor" ? "P" : "D"}
                </div>

                <h2 className="mt-5 text-2xl font-bold">
                  Waiting for other user...
                </h2>
              </div>
            )}

            <button className="absolute bottom-5 right-5 rounded-xl bg-black/40 p-3">
              <Maximize />
            </button>
          </div>

          <div className="mt-4 h-36 w-48 overflow-hidden rounded-2xl bg-[#1d2a3c]">
            <video
              ref={localVideo}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover"
            />

            {!localStream && (
              <div className="flex h-full items-center justify-center text-sm text-slate-300">
                Camera not started
              </div>
            )}
          </div>

          <div className="mt-[-70px] flex justify-center gap-4">
            <button
              onClick={toggleMic}
              className={
                micOn
                  ? "rounded-full bg-slate-700 p-5"
                  : "rounded-full bg-red-600 p-5"
              }
            >
              {micOn ? <Mic /> : <MicOff />}
            </button>

            <button
              onClick={toggleCamera}
              className={
                camOn
                  ? "rounded-full bg-slate-700 p-5"
                  : "rounded-full bg-red-600 p-5"
              }
            >
              {camOn ? <Video /> : <VideoOff />}
            </button>

            <button onClick={endCall} className="rounded-full bg-red-600 p-5">
              <PhoneOff />
            </button>

            <button className="rounded-full bg-slate-700 p-5">
              <Users />
            </button>

            <button className="rounded-full bg-slate-700 p-5">
              <Settings />
            </button>
          </div>
        </section>

        <aside className="flex flex-col bg-[#1d2a3c]">
          <div className="grid grid-cols-2 border-b border-slate-700">
            <button className="border-b-2 border-blue-500 py-5 font-bold">
              <MessageSquare className="inline" /> Chat
            </button>

            <button className="py-5 text-slate-400">
              <FileText className="inline" /> Notes
            </button>
          </div>

          <div
            ref={box}
            className="hide-scroll flex-1 space-y-4 overflow-auto p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === u?.role
                    ? "ml-auto max-w-[280px] rounded-2xl bg-blue-600 p-4"
                    : "max-w-[280px] rounded-2xl bg-slate-700 p-4"
                }
              >
                <p>{m.text}</p>
                <p className="mt-2 text-xs text-slate-300">{m.at}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-2 border-t border-slate-700 p-4">
            <input
              className="input bg-slate-700 text-white"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a message..."
            />

            <button onClick={send} className="btn-primary px-4">
              <Send />
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}