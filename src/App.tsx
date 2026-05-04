/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */


import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';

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
  { id: 'colageno', name: 'Colageno', price: 90 },
];

const STRINGS = {
  es: {
    welcome: '¡Bienvenido a Salto Farma!',
    askLang: 'Por favor, seleccione su idioma:',
    askInfo: 'Ingrese su nombre y ciudad (Ej: Juan, Asunción):',
    askProduct: '¿Qué producto le interesa?',
    askQty: '¿Qué cantidad desea?',
    cart: 'Carrito',
    addMore: '¿Desea agregar más productos?',
    yes: 'Sí',
    no: 'No',
    summary: 'Resumen del pedido:',
    footer: 'Recuerde consultar a su médico.',
    whatsapp: 'Enviar pedido por WhatsApp',
    ordering: 'Pedir'
  },
  pt: {
    welcome: 'Bem-vindo à Salto Farma!',
    askLang: 'Por favor, selecione seu idioma:',
    askInfo: 'Digite seu nome e cidade (Ex: Juan, Assunção):',
    askProduct: 'Qual produto você tem interesse?',
    askQty: 'Qual quantidade você deseja?',
    cart: 'Carrinho',
    addMore: 'Você deseja adicionar mais produtos?',
    yes: 'Sim',
    no: 'Não',
    summary: 'Resumo do pedido:',
    footer: 'Lembre-se de consultar seu médico.',
    whatsapp: 'Enviar pedido pelo WhatsApp',
    ordering: 'Pedir'
  }
};

export default function App() {
  const [lang, setLang] = useState<'es' | 'pt' | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [step, setStep] = useState(0); 
  const [inputValue, setInputValue] = useState('');
  const [formData, setFormData] = useState({ name: '', city: '' });
  const [cart, setCart] = useState<{name: string, qty: number}[]>([]);
  const [currentProduct, setCurrentProduct] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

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
    addMessage(STRINGS[l].askInfo, 'bot');
    setStep(1);
  };

  const finalize = () => {
    const message = `Hola, mi nombre es ${formData.name} de ${formData.city}. Mi pedido: ${cart.map(c => `${c.qty}x ${c.name}`).join(', ')}. Por favor, recuerde consultar a su médico.`;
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
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`p-4 rounded-2xl max-w-[80%] ${m.sender === 'user' ? 'bg-gray-200 text-black rounded-tr-none' : 'bg-[#ff1010] text-white rounded-tl-none'}`}>
                {m.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {step === 0 && (
          <div className="flex gap-2">
            <button onClick={() => handleLang('es')} className="bg-black text-white p-4 rounded-2xl flex-1 font-semibold text-sm">🇪🇸 Español</button>
            <button onClick={() => handleLang('pt')} className="bg-black text-white p-4 rounded-2xl flex-1 font-semibold text-sm">🇧🇷 Português</button>
          </div>
        )}
        
        {step === 1 && (
            <form onSubmit={(e) => { e.preventDefault(); const [n, c] = inputValue.split(','); setFormData({name: n, city: c || ''}); addMessage(inputValue, 'user'); addMessage(t.askProduct, 'bot'); setStep(2); setInputValue(''); }} className="flex gap-2">
                <input value={inputValue} onChange={e => setInputValue(e.target.value)} placeholder="Ej: Juan, Asunción" className="p-3 border rounded-2xl flex-1" />
                <button type="submit" className="bg-black text-white p-3 rounded-2xl">OK</button>
            </form>
        )}

        {step === 2 && CATALOG.map(p => (
            <button key={p.id} onClick={() => { setCurrentProduct(p.name); addMessage(p.name, 'user'); addMessage(t.askQty, 'bot'); setStep(3); }} className="block w-full p-3 bg-white border border-gray-200 rounded-2xl mb-2 hover:bg-gray-50">{p.name}</button>
        ))}

        {step === 3 && (
            <form onSubmit={(e) => { e.preventDefault(); setCart(prev => [...prev, {name: currentProduct, qty: parseInt(inputValue)}]); addMessage(inputValue, 'user'); addMessage(t.addMore, 'bot'); setStep(4); setInputValue(''); }} className="flex gap-2">
                <input type="number" value={inputValue} onChange={e => setInputValue(e.target.value)} className="p-3 border rounded-2xl flex-1" />
                <button type="submit" className="bg-black text-white p-3 rounded-2xl">OK</button>
            </form>
        )}

        {step === 4 && (
            <div className="flex gap-2">
                <button onClick={() => { addMessage(t.yes, 'user'); addMessage(t.askProduct, 'bot'); setStep(2); }} className="bg-gray-200 text-black p-4 rounded-2xl flex-1 font-semibold text-sm">{t.yes}</button>
                <button onClick={() => { addMessage(t.no, 'user'); addMessage(t.summary + ' ' + cart.map(c => `${c.qty}x ${c.name}`).join(', '), 'bot'); finalize(); }} className="bg-[#25D366] text-white p-4 rounded-2xl flex-1 font-bold text-sm flex items-center justify-center gap-2">
                    WhatsApp 💬
                </button>
            </div>
        )}
      </div>

      <footer className="p-4 bg-white border-t text-center text-xs text-gray-500">
        {t.footer}
      </footer>
      </div>
    </div>
  );
}
