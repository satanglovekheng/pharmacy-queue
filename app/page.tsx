"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL);

interface Medication {
  id: number;
  hn: string;
  patient_name: string;
  drug_list: string;
}

export default function Home() {
  const [pending, setPending] = useState<Medication[]>([]);
  const [completed, setCompleted] = useState<Medication[]>([]);

  const fetchData = async () => {
    const p = await fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/pending`);
    const c = await fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/completed-today`);
    console.log("Fetched pending and completed medications");
    setPending(await p.json());
    setCompleted(await c.json());
  };

  const complete = async (id: number) => {
    await fetch(`${process.env.NEXT_PUBLIC_SOCKET_URL}/api/medications/${id}/complete`, {
      method: "PUT",
    });
  };

  useEffect(() => {
    fetchData();
    socket.on("queueUpdated", fetchData);

    return () => {
      socket.off("queueUpdated", fetchData);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7978b1] to-[#9d9cc9]">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20 px-8 py-6">
        <h1 className="text-4xl font-bold text-white drop-shadow-lg">
          💊 ระบบจัดยา
        </h1>
        <p className="text-white/80 mt-2">Medication Management System</p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 h-[calc(100vh-120px)]">
        
        {/* Pending Section */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#ee749b] to-[#f59bb5] px-6 py-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <span className="bg-white/20 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center">
                  ⏳
                </span>
                ต้องจัดยา
              </h2>
              <span className="bg-white/30 backdrop-blur-sm px-4 py-2 rounded-full text-white font-semibold">
                {pending.length} รายการ
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 space-y-4">
            {pending.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <div className="text-6xl mb-4">✨</div>
                <p className="text-xl">ไม่มีรายการรอจัดยา</p>
              </div>
            ) : (
              pending.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-gradient-to-br from-white to-gray-50 p-5 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border-l-4 border-[#ee749b] hover:scale-[1.02]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-[#7978b1]/10 text-[#7978b1] px-3 py-1 rounded-lg text-sm font-semibold">
                            HN: {item.hn}
                          </span>
                        </div>
                        <p className="text-xl font-bold text-gray-800 mb-1">
                          {item.patient_name}
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <p className="text-sm font-semibold text-amber-800 mb-1">💊 รายการยา:</p>
                      <p className="text-gray-700">{item.drug_list}</p>
                    </div>

                    <button
                      onClick={() => complete(item.id)}
                      className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      <span>✓</span>
                      <span>จัดยาเสร็จแล้ว</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Section */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-[#7978b1] to-[#9d9cc9] px-6 py-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <span className="bg-white/20 backdrop-blur-sm rounded-full w-10 h-10 flex items-center justify-center">
                  ✓
                </span>
                จัดเสร็จแล้ว
              </h2>
              <span className="bg-white/30 backdrop-blur-sm px-4 py-2 rounded-full text-white font-semibold">
                {completed.length} รายการ
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 space-y-4">
            {completed.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <div className="text-6xl mb-4">📋</div>
                <p className="text-xl">ยังไม่มีรายการที่จัดเสร็จวันนี้</p>
              </div>
            ) : (
              completed.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-xl shadow-md border-l-4 border-emerald-500 hover:shadow-lg transition-all duration-300"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg text-sm font-semibold">
                        HN: {item.hn}
                      </span>
                      <span className="bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        ✓ เสร็จแล้ว
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-800">
                      {item.patient_name}
                    </p>
                    
                    <div className="bg-white/80 rounded-lg p-3 border border-emerald-200">
                      <p className="text-sm font-semibold text-emerald-800 mb-1">💊 รายการยา:</p>
                      <p className="text-gray-600 text-sm">{item.drug_list}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}