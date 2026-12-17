        // ==============================================================================
        // HOMEPAGE COM CONTAINERS TEASER PARA CADA FRENTE DE NEGÓCIO
        // ==============================================================================
        function HomeView({ setActiveTab, currentUser }) {
            return (
                <div>
                    <section className="relative bg-[#0B4B4F] text-white py-16 sm:py-24 lg:py-28 overflow-hidden border-b border-[#185B5F]">
                        
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                            <img 
                                src="assets/hero_ma_valuation.jpg" 
                                alt="Background M&A e Valuation - Business Brokers" 
                                className="w-full h-full object-cover object-center lg:object-right mix-blend-screen opacity-90 transition-opacity duration-1000"
                                style={{
                                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 25%, rgba(0,0,0,0.65) 55%, black 100%)',
                                    maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 25%, rgba(0,0,0,0.65) 55%, black 100%)'
                                }}
                                onError={(e) => {
                                    if (!e.target.dataset.tried) {
                                        e.target.dataset.tried = "true";
                                        e.target.src = "../assets/hero_ma_valuation.jpg";
                                    }
                                }}
                            />

                            <div className="absolute inset-0 bg-gradient-to-r from-[#0B4B4F] via-[#0B4B4F]/85 via-40% to-transparent z-10"></div>
                            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B4B4F] to-transparent z-10"></div>
                            <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0B4B4F]/60 to-transparent z-10"></div>
                        </div>

                        <div className="absolute inset-0 opacity-10 pointer-events-none z-0">
                            <svg className="w-full h-full" viewBox="0 0 1200 800" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M0 0L1200 800M1200 0L0 800" stroke="#3F6A63" strokeWidth="1" strokeDasharray="8 8" />
                                <circle cx="200" cy="200" r="300" stroke="#3F6A63" strokeWidth="1.5" />
                                <circle cx="1000" cy="600" r="400" stroke="#E1B770" strokeWidth="1" strokeDasharray="4 4" />
                            </svg>
                        </div>

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                            <div className="max-w-3xl space-y-6">
                                <div className="inline-flex items-center gap-2 text-[#E1B770] text-xs font-semibold uppercase tracking-wider">
                                    <LucideIcon name="bot" className="w-4 h-4 text-[#E1B770]" />
                                    M&A 100% AI-Native - Human-In-The-Loop
                                </div>
                                
                                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white drop-shadow-md">
                                    Avaliação, Participação & Intermediação de Negócios no Brasil
                                </h1>
                                
                                <p className="text-base sm:text-lg lg:text-xl text-slate-100/90 leading-relaxed font-normal max-w-2xl drop-shadow-sm">
                                    Preparamos e conectamos donos de negócios com compradores e investidores de todos os perfis, usando o poder da IA para acelerar a sua jornada até a venda.
                                </p>
                                
                                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                                    <button 
                                        onClick={() => setActiveTab(currentUser ? 'sellside_dashboard' : 'login')} 
                                        className="px-6 sm:px-8 py-4 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2.5 text-sm sm:text-base group"
                                    >
                                        <span>Quero Avaliar Meu Negócio</span>
                                        <LucideIcon name="arrow-up-right" className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </button>
                                    
                                    <button 
                                        onClick={() => setActiveTab('buyside')} 
                                        className="px-6 sm:px-8 py-4 bg-[#3F6A63]/80 hover:bg-[#335751] text-white font-bold rounded border border-[#4E7F77] transition-all text-sm sm:text-base backdrop-blur-md shadow-lg flex items-center justify-center gap-2.5 group"
                                    >
                                        <span>Quero Avaliar Oportunidades de Investimento</span>
                                        <LucideIcon name="arrow-up-right" className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="relative py-10 sm:py-12 bg-slate-50 border-b border-slate-200 overflow-hidden">
                        {/* Fundo com Grafismo de Ondas Finas via SVG em Base64 */}
                        <div 
                            className="absolute inset-0 z-0 pointer-events-none opacity-100"
                            style={{
                                backgroundImage: `
                                    radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.2) 0%, rgba(248,250,252,0.85) 100%),
                                    url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxwYXR0ZXJuIGlkPSJ3YXZ5LWhvbWUiIHdpZHRoPSIxMDAiIGhlaWdodD0iMTgiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSgtOCkiPjxwYXRoIGQ9Ik0wIDkgUSAyNSAxOCwgNTAgOSBUIDEwMCA5IiBmaWxsPSJub25lIiBzdHJva2U9IiM2NDc0OGIiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2Utb3BhY2l0eT0iMC4zNSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCN3YXZ5LWhvbWUpIi8+PC9zdmc+")
                                `
                            }}
                        ></div>

                        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0 backdrop-blur-sm shadow-sm border border-white/60">
                                    <LucideIcon name="zap" className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-base">Velocidade com Precisão</h4>
                                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">Diagnóstico e Infomemo (CIM) estruturados por IA com supervisão humana em menos de 48 horas.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0 backdrop-blur-sm shadow-sm border border-white/60">
                                    <LucideIcon name="shield-check" className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-base">Homologação CRC & OAB</h4>
                                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">Documentos contábeis e jurídicos validados por parceiros humanos habilitados.</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0 backdrop-blur-sm shadow-sm border border-white/60">
                                    <LucideIcon name="coins" className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-base">Aceleração com Tokenização</h4>
                                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">Aportes pré-M&A para elevar faturamento e valor final de venda do negócio.</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="como-trabalhamos" className="py-10 sm:py-12 bg-white border-b border-slate-200 scroll-mt-20">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="bg-slate-50 border border-slate-200 rounded p-6 sm:p-8 md:p-10 shadow-sm space-y-6">
                                <div className="border-b border-slate-200 pb-5">
                                    <span className="text-xs font-bold text-[#3F6A63] uppercase tracking-wider block mb-1">
                                        Como Trabalhamos
                                    </span>
                                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                                        Inovação AI-Native na Intermediação e Avaliação de Negócios
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                            <LucideIcon name="target" className="w-4 h-4 text-[#0B4B4F]" /> Nossos Objetivos
                                        </h3>
                                        <p>
                                            A <strong>Business Brokers</strong> nasceu para transformar e democratizar o mercado de Fusões e Aquisições (M&A) para PMEs no Brasil. Nosso objetivo é acelerar a jornada de compra e venda de empresas, oferecendo diagnósticos precisos, originação qualificada e estruturas de investimento modernas com transparência total.
                                        </p>
                                        <p>
                                            Unimos o melhor de dois mundos: a agilidade de agentes autônomos de Inteligência Artificial para processamento de demonstrativos contábeis com a validação rigorosa e humana de contadores (CRC) e advogados (OAB) credenciados.
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                            <LucideIcon name="sparkles" className="w-4 h-4 text-[#0B4B4F]" /> Nossos Diferenciais
                                        </h3>
                                        <ul className="space-y-2">
                                            <li className="flex items-start gap-2">
                                                <LucideIcon name="check" className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                                <span><strong>Operação 100% AI-Native:</strong> Redução drástica do tempo de elaboração de Valuation e Infomemo (CIM) de 30 dias para apenas 48 horas.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <LucideIcon name="check" className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                                <span><strong>Capital de Aceleração Tokenizado (CVM 88):</strong> Possibilidade de aportes via SCP (RWA) para impulsionar o negócio antes da venda definitiva.</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <LucideIcon name="check" className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                                                <span><strong>Isolamento RLS & LGPD Integrado:</strong> Virtual Data Room (VDR) protegido por Row Level Security no Supabase e auditoria contínua de IA.</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="py-10 sm:py-12 bg-slate-100 border-b border-slate-200">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                                
                                <div id="vender-negocio" className="bg-white rounded-xl border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group scroll-mt-24">
                                    <div className="p-6 sm:p-7 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-[#0B4B4F] text-white rounded-lg shadow-sm flex-shrink-0">
                                                <LucideIcon name="building-2" className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-lg sm:text-xl font-normal text-slate-900 group-hover:text-[#0B4B4F] transition-colors leading-tight">
                                                Vender Negócio
                                            </h3>
                                        </div>

                                        <p className="text-xs font-semibold text-emerald-700">
                                            Maximize o Valuation da sua PME com Múltiplos Otimizados
                                        </p>

                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Acompanhamos todo o ciclo de preparação da sua empresa até o Closing. Normalizamos demonstrativos (EBITDA/SDE) por IA em menos de 48 horas, formalizamos NDAs jurídicos com foro de Caxias do Sul/RS e atraímos compradores qualificados de forma sigilosa.
                                        </p>

                                        <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Simulador Preliminar e Laudo de Valuation</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Teaser Cego & Infomemo (CIM) Automatizados</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Crédito de 50% dos Honorários no Closing</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-6 sm:p-7 pt-0 bg-slate-50/50 border-t border-slate-100">
                                        <button 
                                            onClick={() => setActiveTab('sellside')}
                                            className="w-full py-3 bg-white hover:bg-slate-50 text-slate-600 font-medium border border-slate-200 rounded text-xs transition-colors shadow-sm flex items-center justify-center gap-2 group/btn"
                                        >
                                            <span>Conhecer o Módulo Sell-Side</span>
                                            <LucideIcon name="arrow-up-right" className="w-4 h-4 text-slate-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                <div id="comprar-negocio" className="bg-white rounded-xl border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group scroll-mt-24">
                                    <div className="p-6 sm:p-7 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-[#3F6A63] text-white rounded-lg shadow-sm flex-shrink-0">
                                                <LucideIcon name="shopping-bag" className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-lg sm:text-xl font-normal text-slate-900 group-hover:text-[#0B4B4F] transition-colors leading-tight">
                                                Comprar Negócio
                                            </h3>
                                        </div>

                                        <p className="text-xs font-semibold text-emerald-700">
                                            Originação Qualificada com IA Matchmaking
                                        </p>

                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Conecte sua tese de aquisição diretamente a empresas auditadas no Brasil. Nossa Engine de IA calcula o <i>Alignment Score</i> cruzando setor, região e ticket máximo, disponibilizando acesso seguro a Virtual Data Rooms (VDR) e relatórios de risco (Red Flag Reports).
                                        </p>

                                        <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Cruzamento Inteligente de Teses de Investimento</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Vitrine Privada com Teasers Cegos Exclusivos</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Auditoria de Documentos e Red Flag Reports</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-6 sm:p-7 pt-0 bg-slate-50/50 border-t border-slate-100">
                                        <button 
                                            onClick={() => setActiveTab('buyside')}
                                            className="w-full py-3 bg-white hover:bg-slate-50 text-slate-600 font-medium border border-slate-200 rounded text-xs transition-colors shadow-sm flex items-center justify-center gap-2 group/btn"
                                        >
                                            <span>Explorar Oportunidades Buy-Side</span>
                                            <LucideIcon name="arrow-up-right" className="w-4 h-4 text-slate-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                                <div id="investimento-tokenizado" className="bg-white rounded-xl border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group scroll-mt-24">
                                    <div className="p-6 sm:p-7 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-[#E1B770] text-white rounded-lg shadow-sm flex-shrink-0">
                                                <LucideIcon name="coins" className="w-6 h-6" />
                                            </div>
                                            <h3 className="text-lg sm:text-xl font-normal text-slate-900 group-hover:text-[#0B4B4F] transition-colors leading-tight">
                                                Investimento Tokenizado
                                            </h3>
                                        </div>

                                        <p className="text-xs font-semibold text-emerald-700">
                                            Capital de Aceleração Pré-M&A (CVM 88)
                                        </p>

                                        <p className="text-xs text-slate-600 leading-relaxed">
                                            Democratizamos a capitalização de empresas através da tokenização de ativos reais (RWA) via Sociedade em Conta de Participação (SCP). Aportes direcionados para expansão de faturamento, elevando o valor final de venda do negócio antes do M&A.
                                        </p>

                                        <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Aportes Fracionados Regulados (Inst. CVM 88)</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Garantias Reais e Contratos SCP Estruturados</span>
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <LucideIcon name="check-circle-2" className="w-4 h-4 text-[#3F6A63] flex-shrink-0" />
                                                <span>Upside Direto na Liquidação Final da Empresa</span>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="p-6 sm:p-7 pt-0 bg-slate-50/50 border-t border-slate-100">
                                        <button 
                                            onClick={() => setActiveTab('tokenizacao')}
                                            className="w-full py-3 bg-white hover:bg-slate-50 text-slate-600 font-medium border border-slate-200 rounded text-xs transition-colors shadow-sm flex items-center justify-center gap-2 group/btn"
                                        >
                                            <span>Conhecer Estrutura de Tokenização</span>
                                            <LucideIcon name="arrow-up-right" className="w-4 h-4 text-slate-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </section>
                </div>
            );
        }

        // ==============================================================================
        // SELL-SIDE & ASSINATURA DIGITAL
        // ==============================================================================
        function SellSideView({ setActiveTab }) {
            const [showContractModal, setShowContractModal] = useState(false);
            const [retainerFee, setRetainerFee] = useState(4000);
            const [formData, setFormData] = useState({
                razaoSocial: '',
                cnpj: '',
                representante: '',
                cpf: '',
                email: ''
            });
            const [isSigned, setIsSigned] = useState(false);
            const [signatureHash, setSignatureHash] = useState('');

            const handleSignContract = (e) => {
                e.preventDefault();
                const hash = 'CS-2026-' + Math.random().toString(36).substring(2, 10).toUpperCase() + '-ICP';
                setSignatureHash(hash);
                setIsSigned(true);
            };

            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-8 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <span className="text-xs font-bold text-[#E1B770] uppercase tracking-wider">Mandato Sell-Side</span>
                            <h1 className="text-2xl sm:text-3xl font-bold mt-1">Venda Seu Negócio com Múltiplos Otimizados por IA</h1>
                            <p className="text-slate-200 mt-2 max-w-2xl text-xs sm:text-sm font-normal leading-relaxed">
                                Acompanhamos todo o ciclo: Diagnóstico, Valuation Aprofundado, Teaser Cego, Data Room (VDR), negociação e suporte no Closing.
                            </p>
                        </div>
                        <button 
                            onClick={() => { setShowContractModal(true); setIsSigned(false); }}
                            className="px-5 py-3 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded text-xs sm:text-sm transition-all shadow-md flex-shrink-0 flex items-center gap-2"
                        >
                            <LucideIcon name="file-signature" className="w-4 h-4" />
                            Gerar & Assinar Contrato Digital
                        </button>
                    </div>

                    <CimTeaserGenerator />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 my-8">
                        <div className="bg-white p-5 rounded border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                            <div>
                                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1">1. Diagnóstico & Valuation</h3>
                                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">Análise de demonstrativos e aplicação do método SDE/EBITDA normalizado por IA com supervisão humana.</p>
                            </div>
                            <span className="text-xs font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-3 py-1.5 rounded inline-block w-fit">
                                De R$ 1.500 a R$ 8.000
                            </span>
                        </div>

                        <div className="bg-white p-5 rounded border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                            <div>
                                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1">2. Mandato Completo & Retention</h3>
                                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">Elaboração do CIM, gestão de NDA, vitrine cega e atração ativa de compradores qualificados.</p>
                            </div>
                            <span className="text-xs font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-3 py-1.5 rounded inline-block w-fit">
                                R$ 4.000 - R$ 8.000 / mês
                            </span>
                        </div>

                        <div className="bg-white p-5 rounded border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                            <div>
                                <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1">3. Success Fee Progressivo</h3>
                                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">Taxa de sucesso de 8% / 6% / 4% por faixas. <strong>50% dos Honorários mensais pagos são abatidos no Closing.</strong></p>
                            </div>
                            <span className="text-xs font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-3 py-1.5 rounded inline-block w-fit">
                                Piso mínimo R$ 30.000
                            </span>
                        </div>
                    </div>

                    {showContractModal && (
                        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="bg-white rounded max-w-2xl w-full p-5 sm:p-8 relative shadow-2xl border border-slate-200 text-slate-900 max-h-[90vh] overflow-y-auto">
                                <button 
                                    onClick={() => setShowContractModal(false)}
                                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 text-lg font-bold"
                                >
                                    ✕
                                </button>

                                {!isSigned ? (
                                    <form onSubmit={handleSignContract} className="space-y-4">
                                        <div className="text-center mb-4 border-b border-slate-200 pb-3">
                                            <span className="text-[10px] font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-2.5 py-0.5 rounded uppercase">
                                                Assinatura Digital via D4Sign
                                            </span>
                                            <h4 className="text-lg font-bold text-slate-900 mt-1">
                                                Contrato de Intermediação e Mandato M&A
                                            </h4>
                                            <p className="text-xs text-slate-600 mt-0.5">Formalização digital do mandato de avaliação e venda.</p>
                                        </div>

                                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded space-y-2">
                                            <label className="block text-xs font-bold text-slate-700 uppercase">Valor dos Honorários Mensais (Retainer)</label>
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <select 
                                                    value={retainerFee} 
                                                    onChange={(e) => setRetainerFee(Number(e.target.value))}
                                                    className="p-2 bg-white border border-slate-300 rounded text-xs text-slate-800 font-bold outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                >
                                                    <option value={4000}>R$ 4.000,00 / mês (Standard)</option>
                                                    <option value={6000}>R$ 6.000,00 / mês (Premium)</option>
                                                    <option value={8000}>R$ 8.000,00 / mês (Enterprise)</option>
                                                </select>
                                                <div className="text-left sm:text-right">
                                                    <span className="text-[11px] text-emerald-800 font-semibold block">Crédito de 50%:</span>
                                                    <strong className="text-xs text-[#0B4B4F] font-bold">
                                                        R$ {(retainerFee * 0.5).toLocaleString('pt-BR')},00 abatidos do Success Fee
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Razão Social / Empresa</label>
                                                <input 
                                                    type="text" 
                                                    required 
                                                    value={formData.razaoSocial}
                                                    onChange={(e) => setFormData({...formData, razaoSocial: e.target.value})}
                                                    placeholder="Minas Logística & Serviços LTDA" 
                                                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CNPJ do Negócio</label>
                                                <input 
                                                    type="text" 
                                                    required 
                                                    value={formData.cnpj}
                                                    onChange={(e) => setFormData({...formData, cnpj: e.target.value})}
                                                    placeholder="00.000.000/0001-00" 
                                                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Representante Legal</label>
                                                <input 
                                                    type="text" 
                                                    required 
                                                    value={formData.representante}
                                                    onChange={(e) => setFormData({...formData, representante: e.target.value})}
                                                    placeholder="Danilo Fonseca" 
                                                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CPF do Representante</label>
                                                <input 
                                                    type="text" 
                                                    required 
                                                    value={formData.cpf}
                                                    onChange={(e) => setFormData({...formData, cpf: e.target.value})}
                                                    placeholder="000.000.000-00" 
                                                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail Corporativo</label>
                                                <input 
                                                    type="email" 
                                                    required 
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                                    placeholder="danilo@empresa.com.br" 
                                                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                                />
                                            </div>
                                        </div>

                                        <div className="p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 space-y-1 leading-relaxed">
                                            <strong className="text-slate-900 block font-bold">Resumo das Cláusulas:</strong>
                                            <p>1. <strong>Honorários Mensais:</strong> R$ {retainerFee.toLocaleString('pt-BR')},00/mês para estruturação do CIM e qualificação de compradores.</p>
                                            <p>2. <strong>Crédito de 50%:</strong> 50% dos Honorários pagos serão abatidos do valor final do Success Fee no Closing.</p>
                                        </div>

                                        <button 
                                            type="submit" 
                                            className="w-full py-3 bg-[#0B4B4F] text-white font-bold rounded hover:bg-[#073235] transition-colors text-xs shadow-md"
                                        >
                                            Assinar Digitalmente via D4Sign
                                        </button>
                                    </form>
                                ) : (
                                    <div className="text-center py-5 space-y-3">
                                        <div className="w-10 h-10 bg-[#3F6A63]/20 text-[#3F6A63] rounded flex items-center justify-center mx-auto text-xl font-bold">
                                            ✓
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-900">Contrato Assinado Digitalmente!</h4>
                                        <p className="text-xs text-slate-600">
                                            O Contrato de Intermediação M&A da empresa <strong>{formData.razaoSocial}</strong> foi registrado com validade jurídica.
                                        </p>
                                        
                                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-900 space-y-1 text-left font-mono">
                                            <div className="flex justify-between">
                                                <span>Status:</span>
                                                <strong className="text-emerald-800">ASSINADO E VÁLIDO</strong>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Hash da Assinatura:</span>
                                                <strong className="text-[#0B4B4F]">{signatureHash}</strong>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 justify-center pt-2">
                                            <button 
                                                onClick={() => alert("Simulação: Baixando PDF assinado...")}
                                                className="px-4 py-2 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded text-xs"
                                            >
                                                📄 Baixar Contrato PDF
                                            </button>
                                            <button 
                                                onClick={() => setShowContractModal(false)} 
                                                className="px-4 py-2 bg-[#0B4B4F] text-white font-semibold rounded text-xs hover:bg-[#073235]"
                                            >
                                                Concluir
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        // ==============================================================================
        // VIRTUAL DATA ROOM (VDR) & RED FLAG REPORT
        // ==============================================================================
        function DataRoomView() {
            const [activeFolder, setActiveFolder] = useState('all');
            const [isAnalyzing, setIsAnalyzing] = useState(false);
            const [showRedFlagReport, setShowRedFlagReport] = useState(false);

            const vdrFiles = [
                {
                    id: 'VDR-101',
                    folder: 'financeiro',
                    nome: 'DRE_Consolidado_Normalizado_3Anos.xlsx',
                    tamanho: '4.2 MB',
                    categoria: '01. Financeiro & DRE',
                    data: '18/10/2026',
                    riskLevel: 'green',
                    riskStatus: 'Conforme',
                    iaDetail: 'EBITDA reconciliado com extratos bancários. Receita recorrente confirmada.'
                },
                {
                    id: 'VDR-102',
                    folder: 'juridico',
                    nome: 'Passivos_Trabalhistas_e_Acordos_2024_2026.pdf',
                    tamanho: '2.8 MB',
                    categoria: '02. Jurídico & Trabalhista',
                    data: '15/10/2026',
                    riskLevel: 'red',
                    riskStatus: 'Red Flag (Atenção)',
                    iaDetail: '3 ações trabalhistas em andamento com estimativa de risco de R$ 85.000,00.'
                },
                {
                    id: 'VDR-103',
                    folder: 'tributario',
                    nome: 'Certidões_Negativas_Débitos_RFB_e_PGFN.pdf',
                    tamanho: '1.5 MB',
                    categoria: '03. Tributário & Fiscal',
                    data: '19/10/2026',
                    riskLevel: 'green',
                    riskStatus: 'Conforme',
                    iaDetail: 'Certidões Negativas válidas e emitidas sem restrições fiscais.'
                },
                {
                    id: 'VDR-104',
                    folder: 'societario',
                    nome: 'Contrato_Social_Consolidado_e_Alterações.pdf',
                    tamanho: '3.1 MB',
                    categoria: '04. Societário & Governança',
                    data: '10/10/2026',
                    riskLevel: 'yellow',
                    riskStatus: 'Yellow Flag (Aviso)',
                    iaDetail: 'Cláusula de Non-Compete requer aditivo de alinhamento com os sócios fundadores.'
                }
            ];

            const filteredFiles = activeFolder === 'all' 
                ? vdrFiles 
                : vdrFiles.filter(f => f.folder === activeFolder);

            const handleRunRedFlagAnalysis = () => {
                setIsAnalyzing(true);
                setTimeout(() => {
                    setIsAnalyzing(false);
                    setShowRedFlagReport(true);
                }, 2200);
            };

            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-8 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2.5 py-0.5 bg-[#3F6A63] text-white text-[10px] font-bold rounded uppercase">
                                    Virtual Data Room (VDR)
                                </span>
                                <span className="text-xs text-slate-300">Ambiente RLS / Supabase</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-bold mt-1">SaaS B2B de Gestão de Frotas (BB-2026-081)</h1>
                            <p className="text-slate-200 mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed">
                                Navegue pelos documentos confidenciais do negócio com auditoria e diagnóstico de riscos por Inteligência Artificial.
                            </p>
                        </div>
                        <button 
                            onClick={handleRunRedFlagAnalysis}
                            disabled={isAnalyzing}
                            className="px-5 py-3 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded text-xs transition-all shadow-md flex-shrink-0 flex items-center gap-2"
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                                    <span>Analisando Documentos...</span>
                                </>
                            ) : (
                                <>
                                    <LucideIcon name="bot" className="w-4 h-4" />
                                    <span>Gerar Red Flag Report por IA</span>
                                </>
                            )}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        <div className="bg-white p-4 rounded border border-slate-200 shadow-sm space-y-1.5 h-fit">
                            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-2 mb-2">Pastas do Negócio</h3>
                            <button 
                                onClick={() => setActiveFolder('all')}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-semibold transition-colors flex items-center justify-between ${activeFolder === 'all' ? 'bg-[#0B4B4F] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>📁 Todos os Arquivos</span>
                                <span className="text-[10px] bg-slate-200/40 px-1.5 py-0.5 rounded font-bold">{vdrFiles.length}</span>
                            </button>
                            <button 
                                onClick={() => setActiveFolder('financeiro')}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-semibold transition-colors flex items-center justify-between ${activeFolder === 'financeiro' ? 'bg-[#0B4B4F] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>📊 01. Financeiro & DRE</span>
                                <span className="text-[10px] bg-slate-200/40 px-1.5 py-0.5 rounded font-bold">1</span>
                            </button>
                            <button 
                                onClick={() => setActiveFolder('juridico')}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-semibold transition-colors flex items-center justify-between ${activeFolder === 'juridico' ? 'bg-[#0B4B4F] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>⚖️ 02. Jurídico & Trabalhista</span>
                                <span className="text-[10px] bg-slate-200/40 px-1.5 py-0.5 rounded font-bold">1</span>
                            </button>
                            <button 
                                onClick={() => setActiveFolder('tributario')}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-semibold transition-colors flex items-center justify-between ${activeFolder === 'tributario' ? 'bg-[#0B4B4F] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>🧾 03. Tributário & Fiscal</span>
                                <span className="text-[10px] bg-slate-200/40 px-1.5 py-0.5 rounded font-bold">1</span>
                            </button>
                            <button 
                                onClick={() => setActiveFolder('societario')}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-semibold transition-colors flex items-center justify-between ${activeFolder === 'societario' ? 'bg-[#0B4B4F] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span>🏢 04. Societário & Governança</span>
                                <span className="text-[10px] bg-slate-200/40 px-1.5 py-0.5 rounded font-bold">1</span>
                            </button>
                        </div>

                        <div className="lg:col-span-3 space-y-4">
                            <div className="bg-white p-5 rounded border border-slate-200 shadow-sm space-y-4">
                                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                                    <h3 className="text-base font-bold text-slate-900">Documentos Auditados no VDR</h3>
                                    <span className="text-xs text-slate-500 font-medium">Mostrando {filteredFiles.length} de {vdrFiles.length} arquivo(s)</span>
                                </div>

                                <div className="space-y-3">
                                    {filteredFiles.map((file) => (
                                        <div key={file.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-[#0B4B4F] transition-colors">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-800">{file.nome}</span>
                                                    <span className="text-[10px] text-slate-500 font-medium">({file.tamanho})</span>
                                                </div>
                                                <span className="text-[11px] text-slate-500 block">{file.categoria} • Atualizado em {file.data}</span>
                                                <p className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-200 mt-1">
                                                    <strong>🤖 Análise IA:</strong> {file.iaDetail}
                                                </p>
                                            </div>

                                            <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 flex-shrink-0">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                    file.riskLevel === 'red' ? 'bg-red-100 text-red-800 border border-red-300' :
                                                    file.riskLevel === 'yellow' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                                                    'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                                }`}>
                                                    {file.riskStatus}
                                                </span>
                                                <button 
                                                    onClick={() => alert(`Simulação: Baixando arquivo ${file.nome}...`)}
                                                    className="px-3 py-1 bg-[#0B4B4F] text-white font-semibold rounded text-xs hover:bg-[#073235]"
                                                >
                                                    Download
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {showRedFlagReport && (
                        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="bg-white rounded max-w-2xl w-full p-5 sm:p-7 relative shadow-2xl border border-slate-200 text-slate-900 max-h-[90vh] overflow-y-auto">
                                <button 
                                    onClick={() => setShowRedFlagReport(false)}
                                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 text-lg font-bold"
                                >
                                    ✕
                                </button>

                                <div className="border-b border-slate-200 pb-3 mb-4">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded uppercase">
                                            RED FLAG REPORT (IA)
                                        </span>
                                        <span className="text-xs text-slate-500 font-medium">Código: BB-2026-081</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900">Relatório Consolidado de Riscos & Due Diligence</h3>
                                </div>

                                <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 text-center">
                                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded">
                                        <span className="text-[11px] text-emerald-800 font-semibold block">Conformidade</span>
                                        <strong className="text-xl text-emerald-900 font-bold">88%</strong>
                                    </div>
                                    <div className="p-3 bg-amber-50 border border-amber-200 rounded">
                                        <span className="text-[11px] text-amber-800 font-semibold block">Yellow Flags</span>
                                        <strong className="text-xl text-amber-900 font-bold">1 Item</strong>
                                    </div>
                                    <div className="p-3 bg-red-50 border border-red-200 rounded">
                                        <span className="text-[11px] text-red-800 font-semibold block">Red Flags</span>
                                        <strong className="text-xl text-red-900 font-bold">1 Item</strong>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Recomendações para o Closing</h4>
                                    
                                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5 text-slate-800 leading-relaxed">
                                        <p className="font-bold text-slate-900">1. Retenção de Escrow Account:</p>
                                        <p className="text-slate-600">Recomenda-se a retenção de <strong>R$ 85.000,00</strong> por 12 meses para cobrir eventuais passivos das ações trabalhistas em andamento.</p>
                                        
                                        <p className="font-bold text-slate-900 pt-1">2. Aditivo de Não Competição (Non-Compete):</p>
                                        <p className="text-slate-600">Inclusão obrigatória do termo de permanência de 18 meses dos sócios na transição.</p>
                                    </div>
                                </div>

                                <div className="mt-5 pt-3 border-t border-slate-200 flex justify-end gap-2">
                                    <button 
                                        onClick={() => alert("Simulação: Baixando Red Flag Report PDF...")}
                                        className="px-4 py-2 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded text-xs"
                                    >
                                        📄 Baixar Relatório PDF
                                    </button>
                                    <button 
                                        onClick={() => setShowRedFlagReport(false)}
                                        className="px-4 py-2 bg-[#0B4B4F] text-white font-semibold rounded text-xs hover:bg-[#073235]"
                                    >
                                        Fechar Relatório
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        // ==============================================================================
        // SESSÃO COMPRAR NEGÓCIO & MATCHMAKING
        // ==============================================================================
        function BuySideView({ setActiveTab }) {
            const [activeSubMode, setActiveSubMode] = useState('vitrine');

            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-8 shadow-md">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 bg-[#E1B770] text-slate-950 text-[10px] font-bold rounded uppercase">
                                Buy-Side Mandate
                            </span>
                            <span className="text-xs text-slate-300">Originação Qualificada de Dealflow</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold">Comprar Negócio & Tese de Investimento</h1>
                        <p className="text-slate-200 mt-2 max-w-3xl text-xs sm:text-sm leading-relaxed">
                            Combine o poder da Inteligência Artificial para realizar o Matchmaking de teses de aquisição com o acesso confidencial à nossa vitrine de teasers e Data Rooms.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
                        <div 
                            onClick={() => setActiveSubMode('matchmaking')}
                            className={`p-5 rounded border transition-all cursor-pointer flex flex-col justify-between ${
                                activeSubMode === 'matchmaking' 
                                    ? 'bg-[#0B4B4F]/5 border-[#0B4B4F] shadow-md ring-1 ring-[#0B4B4F]' 
                                    : 'bg-white border-slate-200 hover:border-[#0B4B4F]'
                            }`}
                        >
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="p-2.5 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0">
                                        <LucideIcon name="cpu" className="w-5 h-5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-[#E1B770] bg-[#0B4B4F] px-2.5 py-0.5 rounded uppercase">
                                        Engine IA
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">IA Matchmaking de M&A</h3>
                                <p className="text-slate-600 text-xs leading-relaxed">
                                    Informe sua tese de investimento e a IA cruzará os dados com os teasers em tempo real calculando o Alignment Score.
                                </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                                <span className="text-xs font-bold text-[#0B4B4F]">
                                    {activeSubMode === 'matchmaking' ? '✓ Painel Ativo' : 'Abrir Matchmaker'}
                                </span>
                                <span className="px-3 py-1.5 bg-[#0B4B4F] text-white text-xs font-bold rounded shadow-sm">
                                    Acessar IA →
                                </span>
                            </div>
                        </div>

                        <div 
                            onClick={() => setActiveSubMode('vitrine')}
                            className={`p-5 rounded border transition-all cursor-pointer flex flex-col justify-between ${
                                activeSubMode === 'vitrine' 
                                    ? 'bg-[#0B4B4F]/5 border-[#0B4B4F] shadow-md ring-1 ring-[#0B4B4F]' 
                                    : 'bg-white border-slate-200 hover:border-[#0B4B4F]'
                            }`}
                        >
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="p-2.5 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0">
                                        <LucideIcon name="key" className="w-5 h-5" />
                                    </div>
                                    <span className="text-[10px] font-bold text-[#0B4B4F] bg-[#0B4B4F]/10 px-2.5 py-0.5 rounded uppercase">
                                        Vitrine Privada
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">Teasers Cegos & Data Room</h3>
                                <p className="text-slate-600 text-xs leading-relaxed">
                                    Explore as empresas preparadas para M&A. Assine NDAs digitais para acessar os Memorandos de Informações (CIM).
                                </p>
                            </div>
                            <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                                <span className="text-xs font-bold text-[#0B4B4F]">
                                    {activeSubMode === 'vitrine' ? '✓ Painel Ativo' : 'Ver Vitrine'}
                                </span>
                                <span className="px-3 py-1.5 bg-[#3F6A63] text-white text-xs font-bold rounded shadow-sm">
                                    Ver Teasers →
                                </span>
                            </div>
                        </div>
                    </div>

                    {activeSubMode === 'matchmaking' ? (
                        <MatchmakingPanel setActiveTab={setActiveTab} />
                    ) : (
                        <PortaisView initialPortal="buyside" hideNav={true} />
                    )}
                </div>
            );
        }

        // ==============================================================================
        // PAINEL DE IA MATCHMAKING
        // ==============================================================================
        function MatchmakingPanel({ setActiveTab }) {
            const [setorDesejado, setSetorDesejado] = useState('Tecnologia');
            const [ticketMax, setTicketMax] = useState('5000000');
            const [regiaoFoco, setRegiaoFoco] = useState('Sudeste');
            const [isMatching, setIsMatching] = useState(false);
            const [matchedResults, setMatchedResults] = useState(null);

            const allTeasers = [
                {
                    codigo: 'BB-2026-081',
                    titulo: 'SaaS B2B de Gestão de Frotas e Logística',
                    setor: 'Tecnologia',
                    regiao: 'Sudeste',
                    faturamento: 'R$ 4.200.000 / ano',
                    ebitda: 'R$ 1.150.000 / ano',
                    askingPrice: 'R$ 6.900.000',
                    matchScore: 96,
                    synergies: [
                        'EBITDA de R$ 1,15M com ARR recorrente (cancelamento < 0,8%).',
                        'Oportunidade de venda cruzada com carteira corporativa.',
                        'Alinhamento total com a região Sudeste.'
                    ]
                },
                {
                    codigo: 'BB-2026-094',
                    titulo: 'Rede de Serviços de Saúde & Clínicas Especializadas',
                    setor: 'Serviços Corporativos',
                    regiao: 'Sul',
                    faturamento: 'R$ 8.500.000 / ano',
                    ebitda: 'R$ 1.800.000 / ano',
                    askingPrice: 'R$ 9.800.000',
                    matchScore: 84,
                    synergies: [
                        'Alta previsibilidade de caixa em contratos de saúde.',
                        'Escalabilidade regional por 6 unidades operacionais.',
                        'EBITDA consistente de 21% sobre o faturamento.'
                    ]
                }
            ];

            const handleRunMatchmaker = (e) => {
                e.preventDefault();
                setIsMatching(true);
                setMatchedResults(null);

                setTimeout(() => {
                    setIsMatching(false);
                    setMatchedResults(allTeasers);
                }, 1500);
            };

            return (
                <div className="bg-[#0B4B4F]/5 p-5 sm:p-7 rounded border border-[#0B4B4F]/15 space-y-5">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-200 pb-3">
                        <div>
                            <span className="px-2.5 py-0.5 bg-[#E1B770] text-slate-950 text-[10px] font-bold rounded uppercase">
                                Engine de IA Matchmaking
                            </span>
                            <h2 className="text-xl font-bold text-slate-900 mt-1">Cruzamento Inteligente de Tese Buy-Side</h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-5 rounded border border-slate-200 shadow-sm space-y-3 h-fit">
                            <h3 className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
                                🎯 Sua Tese de Aquisição
                            </h3>

                            <form onSubmit={handleRunMatchmaker} className="space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Setor Preferencial</label>
                                    <select 
                                        value={setorDesejado} 
                                        onChange={(e) => setSetorDesejado(e.target.value)}
                                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    >
                                        <option value="Tecnologia">Tecnologia & SaaS B2B</option>
                                        <option value="Serviços Corporativos">Serviços Corporativos & Saúde</option>
                                        <option value="Indústria">Indústria Leve & Manufatura</option>
                                        <option value="Varejo">Varejo & Franquias</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Região de Foco</label>
                                    <select 
                                        value={regiaoFoco} 
                                        onChange={(e) => setRegiaoFoco(e.target.value)}
                                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    >
                                        <option value="Sudeste">Sudeste (SP, MG, RJ, ES)</option>
                                        <option value="Sul">Sul (PR, SC, RS)</option>
                                        <option value="Norte/Nordeste">Norte & Nordeste</option>
                                        <option value="Centro-Oeste">Centro-Oeste</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ticket Máximo de Aporte</label>
                                    <select 
                                        value={ticketMax} 
                                        onChange={(e) => setTicketMax(e.target.value)}
                                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    >
                                        <option value="5000000">Até R$ 5.000.000,00</option>
                                        <option value="10000000">R$ 5.000.000 a R$ 10.000.000,00</option>
                                        <option value="20000000">Acima de R$ 10.000.000,00</option>
                                    </select>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isMatching}
                                    className="w-full py-2.5 bg-[#0B4B4F] text-white font-bold rounded hover:bg-[#073235] transition-colors text-xs shadow-md flex items-center justify-center gap-2"
                                >
                                    {isMatching ? (
                                        <>
                                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <span>Cruzando Dados...</span>
                                        </>
                                    ) : (
                                        <span>Executar Matchmaking</span>
                                    )}
                                </button>
                            </form>
                        </div>

                        <div className="lg:col-span-2 space-y-4">
                            {!matchedResults && !isMatching && (
                                <div className="bg-white p-8 rounded border border-slate-200 text-center space-y-2 shadow-sm">
                                    <div className="p-2.5 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded flex-shrink-0 w-10 h-10 flex items-center justify-center mx-auto">
                                        <LucideIcon name="sliders" className="w-5 h-5" />
                                    </div>
                                    <h4 className="text-base font-bold text-slate-900">Ajuste os parâmetros ao lado</h4>
                                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                                        Defina o setor, região e ticket para calcular o nível de alinhamento com os negócios disponíveis.
                                    </p>
                                </div>
                            )}

                            {isMatching && (
                                <div className="bg-white p-8 rounded border border-slate-200 text-center space-y-3 shadow-sm">
                                    <div className="w-8 h-8 border-4 border-[#0B4B4F] border-t-transparent rounded-full animate-spin mx-auto"></div>
                                    <h4 className="text-sm font-bold text-slate-900">Analisando DREs e Sinergias por IA...</h4>
                                </div>
                            )}

                            {matchedResults && !isMatching && (
                                <div className="space-y-3">
                                    {matchedResults.map((deal) => (
                                        <div key={deal.codigo} className="bg-white p-4 sm:p-5 rounded border border-slate-200 shadow-sm hover:border-[#0B4B4F] transition-all space-y-3">
                                            <div className="flex justify-between items-start gap-2">
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase block mb-0.5">{deal.codigo}</span>
                                                    <h4 className="text-base font-bold text-slate-900">{deal.titulo}</h4>
                                                </div>

                                                <div className="text-right flex-shrink-0">
                                                    <span className="text-[10px] text-slate-500 block font-bold">Match Score</span>
                                                    <span className="text-lg font-extrabold text-emerald-700">
                                                        {deal.matchScore}%
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded border border-slate-200 text-xs">
                                                <div>
                                                    <span className="text-slate-500 block text-[10px]">Faturamento</span>
                                                    <strong className="text-slate-900 font-bold">{deal.faturamento}</strong>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 block text-[10px]">EBITDA</span>
                                                    <strong className="text-[#0B4B4F] font-bold">{deal.ebitda}</strong>
                                                </div>
                                                <div>
                                                    <span className="text-slate-500 block text-[10px]">Expectativa</span>
                                                    <strong className="text-slate-900 font-bold">{deal.askingPrice}</strong>
                                                </div>
                                            </div>

                                            <div className="pt-2 border-t border-slate-100 flex gap-2 justify-end">
                                                <button 
                                                    onClick={() => setActiveTab('login')}
                                                    className="px-3 py-1.5 bg-[#E1B770] hover:bg-[#d1a55c] text-slate-950 font-bold rounded text-xs"
                                                >
                                                    🔑 Assinar NDA & Data Room
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        // ==============================================================================
        // GERADOR INTELIGENTE DE INFOMEMO/CIM & TEASERS CEGOS
        // ==============================================================================
        function CimTeaserGenerator() {
            const [formData, setFormData] = useState({
                razaoSocial: 'Minas Logística & Soluções B2B LTDA',
                setor: 'Tecnologia',
                faturamento: 5000000,
                ebitda: 1250000,
                regiao: 'Sudeste (MG / SP)',
                destaques: 'Contratos plurianuais com grandes indústrias, taxa de churn menor que 0.9%, plataforma SaaS proprietária.'
            });

            const [isGenerating, setIsGenerating] = useState(false);
            const [generatedDoc, setGeneratedDoc] = useState(null);

            const handleGenerate = (e) => {
                e.preventDefault();
                setIsGenerating(true);
                setTimeout(() => {
                    setIsGenerating(false);
                    setGeneratedDoc({
                        code: 'BB-2026-081',
                        teaser: {
                            titulo: `Empresa do Setor de ${formData.setor} com Crescimento Recorrente`,
                            faturamentoStr: `R$ ${(formData.faturamento).toLocaleString('pt-BR')},00 / ano`,
                            ebitdaStr: `R$ ${(formData.ebitda).toLocaleString('pt-BR')},00 / ano`,
                            margemEbitda: ((formData.ebitda / formData.faturamento) * 100).toFixed(1) + '%',
                            resumoCego: `Oportunidade na região ${formData.regiao}. Operação com ${formData.destaques}`
                        }
                    });
                }, 1500);
            };

            return (
                <div className="bg-white rounded border border-slate-200 shadow-xl p-5 sm:p-7 space-y-5 max-w-5xl mx-auto my-2">
                    <div className="border-b border-slate-200 pb-3">
                        <span className="px-2.5 py-0.5 bg-[#0B4B4F] text-[#E1B770] text-[10px] font-bold rounded uppercase">
                            Agente de Automação M&A
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 mt-1">
                            Gerador Inteligente de Infomemo (CIM) & Teaser Cego
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <form onSubmit={handleGenerate} className="lg:col-span-5 space-y-3 bg-slate-50 p-4 rounded border border-slate-200">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Razão Social</label>
                                <input 
                                    type="text" 
                                    required 
                                    value={formData.razaoSocial}
                                    onChange={(e) => setFormData({...formData, razaoSocial: e.target.value})}
                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Setor</label>
                                    <select 
                                        value={formData.setor} 
                                        onChange={(e) => setFormData({...formData, setor: e.target.value})}
                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    >
                                        <option value="Tecnologia">Tecnologia & SaaS</option>
                                        <option value="Serviços Corporativos">Serviços</option>
                                        <option value="Indústria">Indústria</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Região</label>
                                    <input 
                                        type="text" 
                                        required 
                                        value={formData.regiao}
                                        onChange={(e) => setFormData({...formData, regiao: e.target.value})}
                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Faturamento (R$)</label>
                                    <input 
                                        type="number" 
                                        required 
                                        value={formData.faturamento}
                                        onChange={(e) => setFormData({...formData, faturamento: Number(e.target.value)})}
                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">EBITDA (R$)</label>
                                    <input 
                                        type="number" 
                                        required 
                                        value={formData.ebitda}
                                        onChange={(e) => setFormData({...formData, ebitda: Number(e.target.value)})}
                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                    />
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isGenerating}
                                className="w-full py-2.5 bg-[#0B4B4F] hover:bg-[#073235] text-white font-bold rounded text-xs transition-colors shadow-md"
                            >
                                {isGenerating ? 'Gerando Documentos...' : 'Gerar Documentos por IA'}
                            </button>
                        </form>

                        <div className="lg:col-span-7">
                            {generatedDoc && (
                                <div className="bg-white border border-slate-200 rounded p-4 space-y-3 shadow-sm animate-fadeIn">
                                    <h4 className="font-bold text-slate-900 text-sm">{generatedDoc.teaser.titulo}</h4>
                                    <p className="text-xs text-slate-600">{generatedDoc.teaser.resumoCego}</p>
                                    <div className="grid grid-cols-3 gap-2 p-2 bg-slate-50 rounded border border-slate-200 text-center text-xs">
                                        <div>
                                            <span className="text-slate-500 block text-[10px]">Faturamento</span>
                                            <strong className="text-slate-900 font-bold">{generatedDoc.teaser.faturamentoStr}</strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block text-[10px]">EBITDA</span>
                                            <strong className="text-[#0B4B4F] font-bold">{generatedDoc.teaser.ebitdaStr}</strong>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block text-[10px]">Margem</span>
                                            <strong className="text-emerald-800 font-bold">{generatedDoc.teaser.margemEbitda}</strong>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            );
        }


// Exposição segura no escopo global para módulos JSX
if (typeof HomeView !== 'undefined') { window.HomeView = HomeView; }
if (typeof SellSideView !== 'undefined') { window.SellSideView = SellSideView; }
if (typeof DataRoomView !== 'undefined') { window.DataRoomView = DataRoomView; }
if (typeof BuySideView !== 'undefined') { window.BuySideView = BuySideView; }
if (typeof MatchmakingPanel !== 'undefined') { window.MatchmakingPanel = MatchmakingPanel; }
if (typeof CimTeaserGenerator !== 'undefined') { window.CimTeaserGenerator = CimTeaserGenerator; }

