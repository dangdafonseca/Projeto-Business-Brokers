        // ==============================================================================
        // CALCULADORA INTERATIVA
        // ==============================================================================
        function ValuationCalculator() {
            const [faturamento, setFaturamento] = useState(2000000);
            const [setor, setSetor] = useState('tech');
            const [showModal, setShowModal] = useState(false);
            const [submitted, setSubmitted] = useState(false);
            
            const [formData, setFormData] = useState({
                nome: '',
                email: '',
                whatsapp: '',
                localizacao: ''
            });

            const multiplos = {
                tech: { nome: 'Tecnologia, Software & SaaS B2B', min: 6.0, max: 9.0, margemMedia: 0.25 },
                servicos: { nome: 'Serviços Corporativos & Consultorias', min: 3.5, max: 5.5, margemMedia: 0.20 },
                varejo: { nome: 'Varejo Físico & Redes de Franquias', min: 3.0, max: 5.0, margemMedia: 0.15 },
                industria: { nome: 'Indústria Leve & Manufatura', min: 4.5, max: 7.0, margemMedia: 0.18 },
            };

            const config = multiplos[setor];
            const ebitdaEstimado = faturamento * config.margemMedia;
            const valuationMin = ebitdaEstimado * config.min;
            const valuationMax = ebitdaEstimado * config.max;

            const calcularSuccessFee = (val) => {
                let fee = 0;
                if (val <= 1000000) {
                    fee = val * 0.08;
                } else if (val <= 2000000) {
                    fee = 1000000 * 0.08 + (val - 1000000) * 0.06;
                } else {
                    fee = 1000000 * 0.08 + 1000000 * 0.06 + (val - 2000000) * 0.04;
                }
                return Math.max(fee, 30000);
            };

            const successFeeEstimado = calcularSuccessFee((valuationMin + valuationMax) / 2);

            const handleSubmitLead = (e) => {
                e.preventDefault();
                setSubmitted(true);
            };

            return (
                <div id="calculadora" className="bg-white rounded shadow-xl border border-slate-200 p-5 sm:p-8 max-w-4xl mx-auto my-2">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0">
                            <LucideIcon name="calculator" className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-xl sm:text-2xl font-semibold text-slate-900">Simulador de Valuation & Success Fee</h3>
                            <p className="text-slate-600 text-xs sm:text-sm">Estime o valor de mercado e conheça nossa tabela progressiva transparente.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 uppercase mb-2">Segmento de Atuação</label>
                                <select 
                                    value={setor} 
                                    onChange={(e) => setSetor(e.target.value)}
                                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded outline-none text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-[#0B4B4F]"
                                >
                                    {Object.entries(multiplos).map(([key, item]) => (
                                        <option key={key} value={key}>{item.nome}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-xs font-semibold text-slate-700 uppercase">Faturamento Anual (R$)</label>
                                    <span className="text-xs sm:text-sm font-bold text-[#0B4B4F]">
                                        {faturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </span>
                                </div>
                                <input 
                                    type="range" 
                                    min="500000" 
                                    max="20000000" 
                                    step="250000"
                                    value={faturamento}
                                    onChange={(e) => setFaturamento(Number(e.target.value))}
                                    className="w-full accent-[#0B4B4F] cursor-pointer h-2 bg-slate-200 rounded"
                                />
                            </div>

                            <div className="p-3.5 bg-slate-50 rounded border border-slate-200 space-y-1.5 text-xs text-slate-800 font-medium">
                                <p className="flex items-center gap-2"><LucideIcon name="check-circle" className="w-4 h-4 text-[#3F6A63]" /> Crédito de 50% dos Honorários mensais abatidos do Success Fee.</p>
                                <p className="flex items-center gap-2"><LucideIcon name="check-circle" className="w-4 h-4 text-[#3F6A63]" /> Consulte nossa tabela básica de Honorários.</p>
                            </div>
                        </div>

                        <div className="bg-[#0B4B4F] text-white p-5 rounded flex flex-col justify-between shadow-inner space-y-4 md:space-y-0">
                            <div>
                                <span className="text-[11px] uppercase tracking-wider text-[#E1B770] font-semibold">Estimativa Preliminar de Valuation</span>
                                <div className="text-lg sm:text-xl lg:text-2xl font-bold text-white mt-1.5 leading-snug tracking-tight">
                                    {valuationMin.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                                    <span className="text-xs sm:text-sm font-normal text-slate-300 mx-1">até</span>
                                    {valuationMax.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}
                                </div>
                                <p className="text-xs text-slate-300 mt-2">Aplica múltiplos EV/EBITDA ({config.min}x - {config.max}x) praticados no mercado brasileiro.</p>
                            </div>

                            <div className="border-t border-[#185B5F] pt-3">
                                <div className="flex justify-between items-center text-xs sm:text-sm">
                                    <span className="text-slate-200">Success Fee Estimado:</span>
                                    <span className="font-bold text-[#E1B770]">{successFeeEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => { setShowModal(true); setSubmitted(false); }} 
                                className="w-full py-3 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded transition-colors flex items-center justify-center gap-2 text-xs sm:text-sm shadow-md"
                            >
                                Quero Avaliar Meu Negócio
                                <LucideIcon name="arrow-right" className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {showModal && (
                        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="bg-white rounded max-w-lg w-full p-5 sm:p-7 relative shadow-2xl border border-slate-200 text-slate-900 max-h-[90vh] overflow-y-auto">
                                <button 
                                    onClick={() => setShowModal(false)}
                                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
                                >
                                    ✕
                                </button>

                                {!submitted ? (
                                    <form onSubmit={handleSubmitLead} className="space-y-3.5">
                                        <div className="text-center mb-3">
                                            <span className="text-[10px] font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-2.5 py-0.5 rounded uppercase">
                                                Solicitar Valuation em 48h
                                            </span>
                                            <h4 className="text-lg font-bold text-slate-900 mt-1.5">Receba o Laudo Completo do Seu Negócio</h4>
                                            <p className="text-xs text-slate-600 mt-0.5">O Agente Financial processará os dados com sigilo garantido por termo prévio.</p>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Seu Nome / Contato Principal</label>
                                            <input 
                                                type="text" 
                                                required 
                                                value={formData.nome} 
                                                onChange={(e) => setFormData({...formData, nome: e.target.value})}
                                                placeholder="Ex: Danilo Fonseca" 
                                                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail Corporativo</label>
                                            <input 
                                                type="email" 
                                                required 
                                                value={formData.email} 
                                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                placeholder="danilo@suaempresa.com.br" 
                                                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">WhatsApp</label>
                                                <input 
                                                    type="tel" 
                                                    required 
                                                    value={formData.whatsapp} 
                                                    onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                                                    placeholder="(31) 99999-9999" 
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cidade / UF</label>
                                                <input 
                                                    type="text" 
                                                    required 
                                                    value={formData.localizacao} 
                                                    onChange={(e) => setFormData({...formData, localizacao: e.target.value})}
                                                    placeholder="Belo Horizonte / MG" 
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                        </div>

                                        <div className="p-3 bg-slate-50 rounded text-xs text-slate-600 border border-slate-200">
                                            <strong>Resumo da Estimativa:</strong> {valuationMin.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })} a {valuationMax.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })} ({config.nome}).
                                        </div>

                                        <button 
                                            type="submit" 
                                            className="w-full py-3 bg-[#0B4B4F] text-white font-bold rounded hover:bg-[#073235] transition-colors text-xs shadow-md"
                                        >
                                            Enviar Dados para o Agente Financial
                                        </button>
                                    </form>
                                ) : (
                                    <div className="text-center py-5 space-y-3">
                                        <div className="w-10 h-10 bg-[#3F6A63]/20 text-[#3F6A63] rounded flex items-center justify-center mx-auto text-xl font-bold">
                                            ✓
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-900">Solicitação Recebida com Sucesso!</h4>
                                        <p className="text-xs text-slate-600">
                                            O <strong>Agente Financial de IA</strong> já iniciou a análise preliminar para o seu negócio no setor de <strong>{config.nome}</strong>.
                                        </p>
                                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-900 font-medium">
                                            Você receberá a confirmação no e-mail <strong>{formData.email}</strong> e via WhatsApp em menos de 48 horas.
                                        </div>
                                        <button 
                                            onClick={() => setShowModal(false)} 
                                            className="px-5 py-2 bg-[#0B4B4F] text-white font-semibold rounded text-xs hover:bg-[#073235]"
                                        >
                                            Fechar e Voltar ao Site
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            );
        }


// Exposição segura no escopo global para módulos JSX
if (typeof ValuationCalculator !== 'undefined') { window.ValuationCalculator = ValuationCalculator; }

