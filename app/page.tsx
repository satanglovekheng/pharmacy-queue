"use client";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!);

interface Medication {
  id: number;
  hn: string;
  patient_name: string;
  drug_list: string;
}

export default function Home() {
  const [pending, setPending] = useState<Medication[]>([]);
  const [completed, setCompleted] = useState<Medication[]>([]);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [showSetting, setShowSetting] = useState(false);
  const [tempRoomId, setTempRoomId] = useState("");

  const fetchData = async () => {
    if (!roomId) return;
    const [p, c] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/pending?room_id=${roomId}`),
      fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/completed-today?room_id=${roomId}`),
    ]);
    setPending(await p.json());
    setCompleted(await c.json());
  };

  const complete = async (id: number) => {
    await fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/${id}/complete`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room_id: roomId }),
    });
  };

  useEffect(() => {
    const savedRoom = localStorage.getItem("room_id");
    if (savedRoom) setRoomId(savedRoom);
  }, []);

  useEffect(() => {
    if (!roomId) return;
    fetchData();
    const handler = () => fetchData();
    socket.on("queueUpdated", handler);
    return () => { socket.off("queueUpdated", handler); };
  }, [roomId]);

  // Dynamic layout/size based on item count
  const getSize = (count: number): "large" | "medium" | "small" => {
    if (count <= 2) return "large";
    if (count <= 6) return "medium";
    return "small";
  };

  const pendingSize = getSize(pending.length);
  const completedSize = getSize(completed.length);

  type SizeKey = "large" | "medium" | "small";

  const sizeConfig: Record<SizeKey, {
    grid: string;
    padding: string;
    hn: string;
    name: string;
    drugs: string;
    btnPy: string;
    btnText: string;
    clamp: number;
  }> = {
    large: {
      grid: "grid grid-cols-1 gap-3",
      padding: "p-5",
      hn: "text-xs",
      name: "text-xl",
      drugs: "text-sm",
      btnPy: "py-3",
      btnText: "text-sm",
      clamp: 5,
    },
    medium: {
      grid: "grid grid-cols-2 gap-2",
      padding: "p-4",
      hn: "text-[10px]",
      name: "text-base",
      drugs: "text-xs",
      btnPy: "py-2",
      btnText: "text-xs",
      clamp: 3,
    },
    small: {
      grid: "grid grid-cols-3 gap-1.5",
      padding: "p-3",
      hn: "text-[9px]",
      name: "text-xs",
      drugs: "text-[10px]",
      btnPy: "py-1.5",
      btnText: "text-[10px]",
      clamp: 2,
    },
  };

  const pc = sizeConfig[pendingSize];
  const cc = sizeConfig[completedSize];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        html, body { height: 100%; }
        * { font-family: 'Noto Sans Thai', sans-serif; box-sizing: border-box; }
        .mono { font-family: 'DM Mono', monospace !important; }
        .line-clamp { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>

      <div style={{ height: "100dvh" }} className="flex flex-col bg-[#f2f1f8]">

        {/* ── HEADER ── */}
        <header className="flex-shrink-0 bg-[#7978b1] h-14 flex items-center justify-between px-6 shadow-md z-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-base leading-none">💊</div>
            <div>
              <p className="text-white text-sm font-semibold leading-tight">ระบบจัดยา</p>
              <p className="text-white/55 text-[10px] font-light tracking-wide">Medication Management</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {roomId && (
              <span className="mono text-[11px] text-white bg-white/15 border border-white/25 px-3 py-1 rounded-full tracking-widest">
                {roomId}
              </span>
            )}
            <button
              onClick={() => { setTempRoomId(roomId || ""); setShowSetting(true); }}
              className="flex items-center gap-1.5 text-white text-xs bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              ⚙️ ตั้งค่าห้องยา
            </button>
          </div>
        </header>

        {/* ── COLUMNS ── */}
        <div className="flex-1 flex overflow-hidden min-h-0">

          {/* LEFT — Pending */}
          <div className="flex-1 flex flex-col min-w-0 border-r border-[#dddaf0]">

            {/* column header */}
            <div className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 bg-white border-b border-[#e4e2f0]">
              <span className="w-2 h-2 rounded-full bg-[#ee749b]" />
              <span className="text-[11px] font-semibold text-[#2d2b4e] uppercase tracking-widest">รอจัดยา</span>
              <span className="ml-auto mono text-[11px] bg-[#fce8ef] text-[#ee749b] px-2.5 py-0.5 rounded-full font-medium">
                {pending.length} รายการ
              </span>
            </div>

            {/* cards — fills remaining height, no scroll */}
            <div className="flex-1 p-4 bg-[#fdf9fb] min-h-0">
              {pending.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center gap-2">
                  <span className="text-4xl opacity-30">🌸</span>
                  <p className="text-xs text-[#c8b8c8]">ไม่มีรายการรอจัดยา</p>
                </div>
              ) : (
                <div className={`${pc.grid} h-full content-start`}>
                  {pending.map((item) => (
                    <div
                      key={item.id}
                      className={`${pc.padding} bg-white rounded-xl border border-[#f0e6ee] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all relative overflow-hidden`}
                    >
                      <div className="absolute top-0 inset-x-0 h-[3px] bg-[#ee749b] rounded-t-xl" />
                      <p className={`mono ${pc.hn} text-[#cbaabe] tracking-widest mb-0.5`}>HN · {item.hn}</p>
                      <p className={`${pc.name} font-semibold text-[#2d2b4e] leading-snug mb-1.5 truncate`}>{item.patient_name}</p>
                      <p
                        className={`line-clamp ${pc.drugs} text-[#9a8e9e] leading-relaxed`}
                        style={{ WebkitLineClamp: pc.clamp }}
                      >{item.drug_list}</p>
                      <button
                        onClick={() => complete(item.id)}
                        className={`mt-3 w-full ${pc.btnPy} ${pc.btnText} bg-[#fce8ef] hover:bg-[#ee749b] text-[#ee749b] hover:text-white border border-[#f5c0d0] hover:border-transparent rounded-lg font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer`}
                      >
                        ✓ จัดยาเสร็จแล้ว
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — Completed */}
          <div className="flex-1 flex flex-col min-w-0">

            {/* column header */}
            <div className="flex-shrink-0 flex items-center gap-2 px-5 py-2.5 bg-white border-b border-[#e4e2f0]">
              <span className="w-2 h-2 rounded-full bg-[#7978b1]" />
              <span className="text-[11px] font-semibold text-[#2d2b4e] uppercase tracking-widest">จัดเสร็จแล้ว</span>
              <span className="ml-auto mono text-[11px] bg-[#ededf7] text-[#7978b1] px-2.5 py-0.5 rounded-full font-medium">
                {completed.length} รายการ
              </span>
            </div>

            {/* cards — fills remaining height, no scroll */}
            <div className="flex-1 p-4 bg-[#f6f5fc] min-h-0">
              {completed.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center gap-2">
                  <span className="text-4xl opacity-25">✦</span>
                  <p className="text-xs text-[#b8b6d0]">ยังไม่มีรายการวันนี้</p>
                </div>
              ) : (
                <div className={`${cc.grid} h-full content-start`}>
                  {completed.map((item) => (
                    <div
                      key={item.id}
                      className={`${cc.padding} bg-white/65 rounded-xl border border-[#e2e0f0] relative overflow-hidden opacity-75`}
                    >
                      <div className="absolute top-0 inset-x-0 h-[3px] bg-[#a09fd0] rounded-t-xl" />
                      <p className={`mono ${cc.hn} text-[#b8b5cc] tracking-widest mb-0.5`}>HN · {item.hn}</p>
                      <p className={`${cc.name} font-semibold text-[#4a4870] leading-snug mb-1.5 truncate`}>{item.patient_name}</p>
                      <p
                        className={`line-clamp ${cc.drugs} text-[#9896b8] leading-relaxed`}
                        style={{ WebkitLineClamp: cc.clamp }}
                      >{item.drug_list}</p>
                      <div className="mt-3 flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#ededf7] flex items-center justify-center text-[9px] text-[#7978b1]">✓</span>
                        <span className="text-[10px] text-[#7978b1] font-medium">จัดเสร็จแล้ว</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── MODAL ── */}
      {showSetting && (
        <div className="fixed inset-0 bg-[#2d2b4e]/40 backdrop-blur-sm flex items-center justify-center z-[999]">
          <div className="bg-white rounded-2xl p-7 w-80 shadow-2xl shadow-[#7978b1]/25">
            <p className="text-[15px] font-semibold text-[#2d2b4e] mb-1">ตั้งค่าห้องยา</p>
            <p className="text-xs text-[#a8a6c0] mb-5">กรอกรหัสห้องเพื่อเชื่อมต่อกับระบบคิว</p>
            <input
              className="mono w-full border-[1.5px] border-[#e2e0ee] focus:border-[#7978b1] rounded-xl px-4 py-2.5 text-sm text-[#2d2b4e] bg-[#fafafa] outline-none transition-colors mb-4 placeholder:text-[#c8c6dc]"
              value={tempRoomId}
              onChange={(e) => setTempRoomId(e.target.value)}
              placeholder="เช่น ROOM-A"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowSetting(false)}
                className="px-4 py-2 text-xs text-[#7978b1] border border-[#e2e0ee] rounded-lg hover:bg-[#ededf7] transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  localStorage.setItem("room_id", tempRoomId);
                  setRoomId(tempRoomId);
                  setShowSetting(false);
                }}
                className="px-5 py-2 text-xs text-white bg-[#7978b1] hover:bg-[#9290c8] rounded-lg transition-colors cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}