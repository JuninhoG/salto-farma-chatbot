/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */


import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { getChatResponse } from './services/geminiService';
const CATALOG = [
  { id: 'tg15', name: 'TG 15', price: 100 },
  { id: 'tg30', name: 'TG 30', price: 150 },
  { id: 'lipoless15', name: 'Lipoless 15', price: 120 },
  { id: 'lipoless30', name: 'Lipoless 30', price: 180 },
  { id: 'vitc', name: 'Vitamina C 1000mg', price: 50 },
  { id: 'vitd', name: 'Vitamina D 5000UI', price: 60 },
  { id: 'omega3', name: 'Omega 3', price: 70 },
  { id: 'zinc', name: 'Zinc', price: 40 },
  { id: 'magnesio', name: 'Magnesio', price: 45 },
  { id: 'colageno', name: 'Colágeno', price: 90 },
];

const STRINGS = {
  es: {
    langSelected: 'Español seleccionado. ¿Cómo puedo ayudarte hoy?',
    askInfo: 'Ingrese su nombre y ciudad (Ej: Juan, Asunción):',
    footer: 'Recuerde consultar a su médico.',
    askLang: 'Por favor, seleccione su idioma:'
  },
  pt: {
    langSelected: 'Português selecionado. Como posso ajudar hoje?',
    askInfo: 'Digite seu nome e cidade (Ex: Juan, Assunção):',
    footer: 'Lembre-se de consultar seu médico.',
    askLang: 'Por favor, selecione seu idioma:'
  }
};

export default function App() {
  const [lang, setLang] = useState<'es' | 'pt' | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [step, setStep] = useState(0); // 0: Lang, 1: Info, 2: Phone, 3: Chat
  const [inputValue, setInputValue] = useState('');
  const [formData, setFormData] = useState({ name: '', city: '', phone: '' });
  const [cart, setCart] = useState<{name: string, qty: number}[]>([]); // simplified for now
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const t = lang ? STRINGS[lang] : STRINGS['es'];

  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    addMessage("Hola, bienvenido/a a Salto Farma 👋", 'bot');
    addMessage(STRINGS['es'].askLang, 'bot');
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, step]);

  const addMessage = (text: string, sender: 'bot' | 'user') => {
    setMessages(prev => [...prev, { text, sender, id: `${Date.now()}-${Math.random()}` }]);
  };

  const handleLang = (l: 'es' | 'pt') => {
    setLang(l);
    addMessage(l === 'es' ? '🇪🇸 Español' : '🇧🇷 Português', 'user');
    addMessage(l === 'es' ? STRINGS.es.askInfo : STRINGS.pt.askInfo, 'bot');
    setStep(1);
  };

  const handleUserInput = async () => {
    if (!inputValue.trim()) return;
    const userText = inputValue;
    setInputValue('');
    addMessage(userText, 'user');
    setIsLoading(true);

    if (step === 1) {
        setFormData(prev => ({ ...prev, name: userText.split(',')[0], city: userText.split(',')[1] || '' }));
        addMessage(lang === 'es' ? 'Perfecto. Ahora, ¿me podrías indicar tu número de teléfono o WhatsApp?' : 'Perfeito. Agora, você poderia me indicar seu número de telefone ou WhatsApp?', 'bot');
        setStep(2);
    } else if (step === 2) {
        setFormData(prev => ({ ...prev, phone: userText }));
        addMessage(lang === 'es' ? STRINGS.es.langSelected : STRINGS.pt.langSelected, 'bot');
        setStep(3);
    } else if (step === 3) {
        // Product detection for cart
        const DETECT_PRODUCT = CATALOG.find(p => userText.toLowerCase().includes(p.name.toLowerCase()));
        if (DETECT_PRODUCT) {
             const qtyMatch = userText.match(/(\d+)/);
             const qty = qtyMatch ? parseInt(qtyMatch[0]) : 1;
             setCart(prev => [...prev, {name: DETECT_PRODUCT.name, qty: qty}]);
        }
        
        const response = await getChatResponse(messages, userText, lang!);
        addMessage(response, 'bot');
    }
    setIsLoading(false);
  };

  const finalize = () => {
    const orderDetails = cart.length > 0 ? cart.map(c => `${c.qty}x ${c.name}`).join(', ') : "Ninguno";
    const message = `Hola Salto Farma! 👋
*Nuevo pedido/consulta:*
👤 Cliente: ${formData.name}
📍 Ciudad: ${formData.city}
📱 Teléfono: ${formData.phone}
🛒 Pedido: ${orderDetails}
_Enviado desde el chatbot_`;
    window.open(`https://wa.me/595984821760?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="flex h-screen bg-[#f8f8f8] font-sans md:items-center md:justify-center p-0 md:p-6">
      <div className="flex flex-col w-full md:w-[400px] h-full md:h-[720px] bg-white md:rounded-[40px] shadow-2xl md:border-[12px] border-black overflow-hidden relative">
      <header className="bg-[#ff1010] p-6 text-white flex items-center gap-4 shrink-0">
        <div className="bg-white p-3 rounded-2xl">
          <Plus className="w-8 h-8 text-[#ff1010]" />
        </div>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter leading-none">SALTO FARMA</h1>
          <p className="text-xs font-semibold opacity-90">Tu Farmacia de Confianza</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((m) => {
            const hasTag = m.text.includes('[FINALIZAR_WHATSAPP]');
            const cleanText = m.text.replace('[FINALIZAR_WHATSAPP]', '');
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-4 rounded-2xl max-w-[80%] flex flex-col gap-2 ${m.sender === 'user' ? 'bg-gray-200 text-black rounded-tr-none' : 'bg-[#ff1010] text-white rounded-tl-none'}`}>
                  {cleanText}
                  {hasTag && (
                    <button 
                      onClick={finalize}
                      className="w-full bg-[#25D366] text-white py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-2 mt-2"
                    >
                      WhatsApp 💬 Finalizar pedido
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {step === 0 && (
          <div className="flex gap-2">
            <button onClick={() => handleLang('es')} className="bg-black text-white p-4 rounded-2xl flex-1 font-semibold text-sm">🇪🇸 Español</button>
            <button onClick={() => handleLang('pt')} className="bg-black text-white p-4 rounded-2xl flex-1 font-semibold text-sm">🇧🇷 Português</button>
          </div>
        )}
        
        {step === 1 && (
            <form onSubmit={(e) => { e.preventDefault(); handleUserInput(); }} className="flex gap-2">
                <input value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder="Ej: Juan, Asunción" className="p-3 border rounded-2xl flex-1" />
                <button type="submit" className="bg-black text-white p-3 rounded-2xl">OK</button>
            </form>
        )}

        {(step === 2 || step === 3) && (
            <form onSubmit={(e) => { e.preventDefault(); handleUserInput(); }} className="flex gap-2">
                <input value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder={step === 2 ? "Ej: +595984..." : "Escribe aquí..."} className="p-3 border rounded-2xl flex-1" />
                <button type="submit" className="bg-black text-white p-3 rounded-2xl" disabled={isLoading}>{isLoading ? '...' : 'OK'}</button>
            </form>
        )}
      </div>

      <footer className="p-4 bg-gray-50 border-t shrink-0 flex flex-col gap-2">
        <p className="text-center text-xs text-gray-500">
          {t.footer}
        </p>
      </footer>
      </div>
    </div>
  );
}
