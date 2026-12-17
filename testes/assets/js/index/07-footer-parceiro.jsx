        // ==============================================================================
        // RODAPÉ AJUSTADO PARA ROLAGEM SUAVE E NOVOS LINKS
        // ==============================================================================
        function Footer({ setActiveTab }) {
            const [showCockpitNotice, setShowCockpitNotice] = useState(false);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [showCockpitNotice]);

            const handleNavClick = (id) => {
                const scrollSections = ['como-trabalhamos', 'vender-negocio', 'comprar-negocio', 'investimento-tokenizado'];
                
                if (scrollSections.includes(id)) {
                    setActiveTab('home');
                    setTimeout(() => {
                        const el = document.getElementById(id);
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                } else {
                    setActiveTab(id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            };

            return (
                <footer className="bg-[#073235] text-white border-t border-[#185B5F] py-12">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10 items-start">
                            {/* COLUNA 1 */}
                            <div className="space-y-3 text-left">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-white leading-tight">
                                    BUSINESS BROKERS BRASIL
                                </h4>
                                <div className="text-xs font-medium">
                                    <a 
                                        href="https://www.instagram.com/businessbrokers.br" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-white hover:text-[#E1B770] transition-colors block"
                                    >
                                        @businessbrokers.br
                                    </a>
                                </div>
                            </div>

                            {/* COLUNA 2 */}
                            <div className="space-y-3">
                                <ul className="space-y-2 text-xs font-medium text-slate-300">
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('como-trabalhamos')}
                                            className="hover:text-[#E1B770] transition-colors text-left leading-tight block"
                                        >
                                            Como Trabalhamos
                                        </button>
                                    </li>
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('vender-negocio')}
                                            className="hover:text-[#E1B770] transition-colors text-left block"
                                        >
                                            Vender Negócio
                                        </button>
                                    </li>
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('comprar-negocio')}
                                            className="hover:text-[#E1B770] transition-colors text-left block"
                                        >
                                            Comprar Negócio
                                        </button>
                                    </li>
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('investimento-tokenizado')}
                                            className="hover:text-[#E1B770] transition-colors text-left block"
                                        >
                                            Investimento Tokenizado
                                        </button>
                                    </li>
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('blog')}
                                            className="hover:text-[#E1B770] transition-colors text-left block"
                                        >
                                            Blog M&A
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            {/* COLUNA 3 */}
                            <div className="space-y-3">
                                <ul className="space-y-2 text-xs font-medium text-slate-300">
                                    <li>
                                        <button 
                                            onClick={() => {
                                                setActiveTab('parceiro_cadastro');
                                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                            }}
                                            className="hover:text-[#E1B770] transition-colors text-left flex items-center gap-1.5 leading-tight"
                                        >
                                            <LucideIcon name="handshake" className="w-3.5 h-3.5 text-[#E1B770] flex-shrink-0" />
                                            <span>Seja Parceiro (OAB / CRC)</span>
                                        </button>
                                    </li>
                                    <li>
                                        <a
                                            href="cockpit.html"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            id="link-cockpit-admin"
                                            className="hover:text-[#E1B770] transition-colors text-left flex items-center gap-1.5 leading-tight"
                                        >
                                            <LucideIcon name="gauge" className="w-3.5 h-3.5 text-[#E1B770] flex-shrink-0" />
                                            <span>Cockpit</span>
                                        </a>
                                    </li>
                                    <li>
                                        <button 
                                            onClick={() => handleNavClick('seguranca')}
                                            className="hover:text-[#E1B770] transition-colors text-left flex items-center gap-1.5 leading-tight"
                                        >
                                            <LucideIcon name="shield-check" className="w-3.5 h-3.5 text-[#E1B770] flex-shrink-0" />
                                            <span>Segurança & LGPD</span>
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            {/* COLUNA 4 */}
                            <div className="space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#E1B770] leading-tight">
                                    ATENDIMENTO & SUPORTE
                                </h4>
                                <div className="space-y-2 text-xs text-slate-300 font-medium">
                                    <p className="flex items-center gap-2">
                                        <LucideIcon name="mail" className="w-4 h-4 text-[#E1B770] flex-shrink-0" />
                                        <a href="mailto:suporte@businessbrokers.com.br" className="hover:text-[#E1B770] transition-colors">
                                            suporte@businessbrokers.com.br
                                        </a>
                                    </p>
                                    <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">
                                        Atendimento confidencial e seguro para proprietários e investidores.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-[#185B5F]/60 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-400">
                            <p>© 2026 - Todos os direitos reservados.</p>
                            <p className="text-[11px] text-slate-400">
                                Powered by <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:underline">Gemini AI</a>
                            </p>
                        </div>
                    </div>

                </footer>
            );
        }


        // ==============================================================================
        // PAINEL DE STATUS DE HOMOLOGAÇÃO DO PARCEIRO TÉCNICO (OAB / CRC)
        // ==============================================================================
        function ParceiroStatusView({ currentUser, onLogout }) {
            const isHomologado = Boolean(currentUser?.parceiro_homologado);
            const statusHomologacao = currentUser?.status_homologacao_parceiro || 'aguardando_aprovacao_ceo';
            const tipoConselho = currentUser?.tipo_conselho || 'OAB';
            const numeroRegistro = currentUser?.numero_registro_conselho || 'Não informado';
            const ufConselho = currentUser?.uf_conselho || '';

            return (
                <div className="py-10 sm:py-14 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 animate-fadeIn">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#0B4B4F] text-[#E1B770]">
                                    Rede Credenciada {tipoConselho}
                                </span>
                                <h2 className="text-xl font-bold text-slate-900 mt-1">
                                    {currentUser?.nome || 'Parceiro Técnico'}
                                </h2>
                                <p className="text-xs text-slate-500 font-mono">
                                    Registro: {tipoConselho} {numeroRegistro}{ufConselho ? `/${ufConselho}` : ''} • {currentUser?.email}
                                </p>
                            </div>
                            <button
                                onClick={onLogout}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded border border-slate-300"
                            >
                                Sair
                            </button>
                        </div>

                        {isHomologado ? (
                            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3">
                                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                                    <LucideIcon name="shield-check" className="w-5 h-5 text-emerald-600" />
                                    <span>Parceiro Homologado pela Diretoria Executiva</span>
                                </div>
                                <p className="text-xs text-emerald-800 leading-relaxed">
                                    Seu credenciamento técnico está ativo. Acesse a mesa de revisão técnica e emissão de pareceres diretamente no Cockpit.
                                </p>
                                <a
                                    href="cockpit.html"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B4B4F] hover:bg-[#073235] text-white text-xs font-bold rounded shadow-sm"
                                >
                                    <span>Abrir Mesa de Revisão Técnica no Cockpit</span>
                                    <LucideIcon name="arrow-up-right" className="w-4 h-4 text-[#E1B770]" />
                                </a>
                            </div>
                        ) : (
                            <div className="p-5 bg-amber-50 border border-amber-200 rounded-lg space-y-2">
                                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                                    <LucideIcon name="clock" className="w-5 h-5 text-amber-600" />
                                    <span>
                                        {statusHomologacao === 'recusado'
                                            ? 'Candidatura Não Homologada'
                                            : 'Candidatura em Análise de Compliance & Homologação'}
                                    </span>
                                </div>
                                <p className="text-xs text-amber-900/90 leading-relaxed">
                                    {statusHomologacao === 'recusado'
                                        ? 'Sua solicitação de credenciamento não foi aprovada neste momento. Em caso de dúvidas, entre em contato com suporte@businessbrokers.com.br.'
                                        : `Seu registro ${tipoConselho} está passando pela verificação técnica (${tipoConselho === 'OAB' ? 'Compliance Jurídico [JURIDICO]' : 'Compliance Contábil [CONTABIL]'}) e aprovação final da Diretoria Executiva. Assim que homologado, o acesso à Mesa de Revisão Técnica no Cockpit será liberado.`}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            );
        }


// Exposição segura no escopo global para módulos JSX
if (typeof Footer !== 'undefined') { window.Footer = Footer; }
if (typeof ParceiroStatusView !== 'undefined') { window.ParceiroStatusView = ParceiroStatusView; }

