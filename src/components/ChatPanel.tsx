import { useState, useEffect, useRef } from "react";
import { Send, Image, MessageSquare, Code, User, Sparkles, AlertCircle, X, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { ChatMessage } from "../types";

interface ChatPanelProps {
  currentUserId: string;
  currentUserRole: string;
  defaultPartnerId?: string; // Preselected studio owner ID
  onClose?: () => void;
}

const PRESET_SAMPLE_IMAGES = [
  { label: "Wedding Stage Setup Design", url: "https://images.unsplash.com/photo-1519741497674-611481863552?w=500&q=80" },
  { label: "Production Gear Rig Config", url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80" },
  { label: "Palace Pre-Wedding Reference", url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=500&q=80" }
];

export default function ChatPanel({ currentUserId, currentUserRole, defaultPartnerId, onClose }: ChatPanelProps) {
  const [partners, setPartners] = useState<any[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<any | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [loadingPartners, setLoadingPartners] = useState(false);
  const [pollingActive, setPollingActive] = useState(true);

  const listEndRef = useRef<HTMLDivElement>(null);

  // Load chats partners list
  const loadPartners = async () => {
    setLoadingPartners(true);
    try {
      const response = await fetch(`/api/chats/partners/${currentUserId}`);
      if (response.ok) {
        const list = await response.json();
        setPartners(list);

        // Auto select partner if preset or none exists
        if (defaultPartnerId) {
          // Check if default exists in list, otherwise lookup actual user details
          const existing = list.find((p: any) => p.id === defaultPartnerId);
          if (existing) {
            setSelectedPartner(existing);
          } else {
            // Fetch users list to query metadata
            const usersRes = await fetch("/api/admin/users");
            if (usersRes.ok) {
              const uList = await usersRes.json();
              const uMatch = uList.find((u: any) => u.id === defaultPartnerId);
              if (uMatch) {
                const partnerObj = {
                  id: uMatch.id,
                  name: uMatch.name,
                  role: uMatch.role,
                  studio_name: uMatch.role === "studio_owner" ? "Creative Creator" : undefined,
                  last_message: "Let's connect!",
                  last_timestamp: new Date().toISOString()
                };
                setSelectedPartner(partnerObj);
              }
            }
          }
        } else if (list.length > 0 && !selectedPartner) {
          setSelectedPartner(list[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPartners(false);
    }
  };

  // Load message logs between user and select partner
  const loadMessages = async () => {
    if (!selectedPartner) return;
    try {
      const response = await fetch(`/api/chats/messages?sender_id=${currentUserId}&receiver_id=${selectedPartner.id}`);
      if (response.ok) {
        const body = await response.json();
        setMessages(body);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadPartners();
  }, [currentUserId, defaultPartnerId]);

  useEffect(() => {
    loadMessages();
  }, [selectedPartner]);

  // Handle Polling effect for real-time simulation
  useEffect(() => {
    if (!pollingActive || !selectedPartner) return;
    const interval = setInterval(() => {
      loadMessages();
    }, 4000);
    return () => clearInterval(interval);
  }, [selectedPartner, pollingActive]);

  // Scroll downwards when message stack changes
  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (bodyText?: string, imageUrl?: string) => {
    if (!selectedPartner) return;
    const textToSend = bodyText !== undefined ? bodyText : newMessage;
    if (!textToSend.trim() && !imageUrl) return;

    try {
      const response = await fetch("/api/chats/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_id: currentUserId,
          receiver_id: selectedPartner.id,
          message: textToSend,
          image_url: imageUrl
        })
      });
      if (response.ok) {
        setNewMessage("");
        setShowImageSelector(false);
        await loadMessages();
        // Update partners list to bubble top
        loadPartners();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-brand-surface border border-brand-border rounded-3xl overflow-hidden shadow-lg h-[550px] flex text-brand-ink font-sans">
      {/* Side User List Panel */}
      <div className="w-1/3 border-r border-brand-border flex flex-col justify-between bg-brand-cream">
        <div className="p-4 border-b border-brand-border flex items-center justify-between">
          <div>
            <h4 className="text-brand-ink text-xs font-mono uppercase tracking-wider font-semibold">Inbox Channel</h4>
            <p className="text-brand-muted text-[9px] font-mono">ACTIVE CREATIVE NETWORK</p>
          </div>
          <span className="h-2 w-2 rounded-full bg-brand-accent animate-pulse" />
        </div>

        {/* Partners scrollable stack */}
        <div className="flex-1 overflow-y-auto divide-y divide-brand-border bg-brand-surface/40">
          {loadingPartners && (
            <div className="p-4 text-center text-xs text-brand-muted font-mono animate-pulse">
              Syncing threads...
            </div>
          )}
          {!loadingPartners && partners.length === 0 && (
            <div className="p-6 text-center text-xs text-brand-muted font-sans flex flex-col items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-accent/60" />
              <p className="leading-relaxed">Empty Channels. Select a creator's portal on Home page to initiate chat.</p>
            </div>
          )}
          {partners.map((p) => {
            const isSel = selectedPartner?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPartner(p)}
                className={`w-full p-4 text-left block transition-colors focus:outline-none ${
                  isSel ? "bg-brand-gold-soft/50 border-l-2 border-brand-accent" : "hover:bg-brand-cream/40"
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="text-brand-ink text-xs font-bold truncate pr-2 max-w-[80%] font-serif">
                    {p.name}
                  </div>
                  <span className="text-[8px] font-mono text-brand-muted font-semibold uppercase tracking-wide">
                    {p.role === "studio_owner" ? "STUDIO" : "CLIENT"}
                  </span>
                </div>
                {p.studio_name && (
                  <div className="text-[10px] text-brand-accent font-serif mb-1 truncate">
                    🎬 {p.studio_name}
                  </div>
                )}
                <div className="text-[10px] text-brand-muted truncate font-sans">
                  {p.last_message}
                </div>
              </button>
            );
          })}
        </div>
        <div className="p-3 bg-brand-cream border-t border-brand-border text-center">
          <p className="text-brand-muted text-[9px] font-mono uppercase tracking-wider font-semibold">VERIFIED CONVERSATIONS</p>
        </div>
      </div>

      {/* Main Conversation viewport */}
      <div className="flex-1 flex flex-col justify-between bg-brand-surface">
        {selectedPartner ? (
          <>
            {/* Active Header */}
            <div className="p-4 bg-brand-cream border-b border-brand-border flex justify-between items-center">
              <div>
                <h4 className="text-brand-ink text-xs font-bold font-serif text-sm">
                  {selectedPartner.studio_name || `Stream with ${selectedPartner.name}`}
                </h4>
                <p className="text-brand-muted text-[10px]">
                  Representative: {selectedPartner.name} • {selectedPartner.role === "studio_owner" ? "Primary Creator" : "Client Portal"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPollingActive(!pollingActive)}
                  className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full border ${
                    pollingActive
                      ? "border-brand-accent/20 text-brand-gold-text bg-brand-gold-soft"
                      : "border-brand-border text-brand-muted bg-brand-cream"
                  }`}
                >
                  {pollingActive ? "● SECURE LIVE" : "○ STATIC"}
                </button>
                {onClose && (
                  <button onClick={onClose} className="text-brand-muted hover:text-brand-ink">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Bubble logs scroll screen */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-brand-cream/10">
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <MessageSquare className="w-8 h-8 text-brand-accent/40 mx-auto mb-2" />
                  <p className="text-xs text-brand-muted font-sans max-w-xs mx-auto leading-relaxed">
                    Start discuss shoot locations, equipment, terms or customized budget needs.
                  </p>
                </div>
              )}
              {messages.map((m) => {
                const isMe = m.sender_id === currentUserId;
                return (
                  <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl p-3.5 text-xs ${
                        isMe
                          ? "bg-brand-ink text-brand-surface rounded-tr-none"
                          : "bg-brand-cream border border-brand-border text-brand-ink rounded-tl-none"
                      }`}
                    >
                      {/* Shared attachment graphic representation */}
                      {m.image_url && (
                        <div className="mb-2 rounded-lg overflow-hidden border border-brand-border bg-brand-surface">
                          <img src={m.image_url} alt="Attachment" referrerPolicy="no-referrer" className="w-full object-cover max-h-40" />
                          <div className="p-1.5 px-2 text-[8px] font-mono text-brand-muted bg-brand-cream flex justify-between items-center">
                            <span>Image Layout Reference</span>
                            <span className="text-brand-accent font-semibold">DESIGN SPEC</span>
                          </div>
                        </div>
                      )}
                      <div className="leading-relaxed">{m.message}</div>
                      <div className={`text-right text-[8px] font-mono mt-1.5 ${isMe ? "text-brand-muted/70" : "text-brand-muted"}`}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={listEndRef} />
            </div>

            {/* Simulated preset attachment selections */}
            {showImageSelector && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-4 p-3 bg-brand-cream border border-brand-border rounded-xl relative space-y-2 mb-2"
              >
                <div className="flex justify-between items-center border-b border-brand-border pb-2">
                  <span className="text-[10px] font-mono text-brand-accent uppercase font-semibold">Select Space Reference Mock</span>
                  <button onClick={() => setShowImageSelector(false)} className="text-brand-muted hover:text-brand-ink">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_SAMPLE_IMAGES.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(`Here is a reference layout idea: "${img.label}"`, img.url)}
                      className="group relative h-20 rounded-lg overflow-hidden border border-brand-border hover:border-brand-accent hover:scale-[1.01] transition-all text-left"
                    >
                      <img src={img.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-brand-ink/40 p-1.5 flex flex-col justify-end">
                        <span className="text-[8px] text-white font-mono leading-tight truncate">{img.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Input Form Box */}
            <div className="p-4 bg-brand-cream border-t border-brand-border flex items-center gap-2">
              <button
                onClick={() => setShowImageSelector(!showImageSelector)}
                className={`p-2.5 rounded-xl border transition-colors focus:outline-none ${
                  showImageSelector
                    ? "bg-brand-gold-soft border-brand-accent text-brand-gold-text"
                    : "bg-brand-surface border-brand-border text-brand-muted hover:text-brand-ink"
                }`}
                title="Attach Moodboards & References"
              >
                <Image className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Discuss schedules, equipment, rates..."
                className="flex-1 px-4 py-2.5 bg-brand-surface border border-brand-border rounded-xl text-xs text-brand-ink focus:outline-none focus:border-brand-accent"
              />
              <button
                onClick={() => sendMessage()}
                className="bg-brand-accent hover:bg-brand-accent/90 text-brand-surface p-2.5 rounded-xl font-semibold focus:outline-none transition-transform active:scale-95 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <MessageSquare className="w-12 h-12 text-brand-accent/30 mb-3 animate-pulse" />
            <h4 className="text-brand-ink text-sm font-serif font-semibold">Active Studio Thread Inbox</h4>
            <p className="text-brand-muted text-xs max-w-xs mt-1.5 leading-relaxed">
              Select or open any active conversation stream to finalize bookings, align schedules, or plan artistic deliverables.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
