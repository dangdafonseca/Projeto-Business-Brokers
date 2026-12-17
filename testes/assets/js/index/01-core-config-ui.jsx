        const { useState, useEffect, useRef } = React;

        // CONFIGURAÇÃO E CONEXÃO COM O SUPABASE
        const SUPABASE_URL = "https://eabubgdkmrgbwxiaktfo.supabase.co";
        const SUPABASE_ANON_KEY = "sb_publishable_gPLSJ83YV-P6d5DpBX9HOQ_zb0y6OLN";
        const supabase = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
                const TURNSTILE_SITE_KEY = "0x4AAAAAAGbTkTQepLIQc-GN";
        const N8N_WEBHOOK_URL = window.N8N_WEBHOOK_URL || "https://COLE_AQUI_SUA_URL_DO_N8N";

        async function syncUserMetadataToProfiles(authUser, existingProfile = null, fallbackRole = 'sell_side') {
            if (!supabase || !authUser?.id) return existingProfile;
            const meta = authUser.user_metadata || {};
            const needsSync = !existingProfile || (
                !existingProfile.razao_social &&
                !existingProfile.cpf &&
                Boolean(meta.razao_social || meta.cpf || meta.nome)
            );

            if (!needsSync) return existingProfile;

            const syncPayload = {
                id: authUser.id,
                email: authUser.email,
                nome: meta.nome || existingProfile?.nome || '',
                nome_representante: meta.nome_representante || meta.nome || existingProfile?.nome_representante || '',
                cpf: meta.cpf || existingProfile?.cpf || '',
                whatsapp: meta.whatsapp || existingProfile?.whatsapp || '',
                telefone_comercial: meta.telefone_comercial || existingProfile?.telefone_comercial || '',
                razao_social: meta.razao_social || existingProfile?.razao_social || '',
                cnpj: meta.cnpj || existingProfile?.cnpj || '',
                data_fundacao: meta.data_fundacao || existingProfile?.data_fundacao || null,
                ramo_atuacao: meta.ramo_atuacao || existingProfile?.ramo_atuacao || '',
                faixa_faturamento_anual: meta.faixa_faturamento_anual || existingProfile?.faixa_faturamento_anual || '',
                inscricao_estadual: meta.inscricao_estadual || existingProfile?.inscricao_estadual || 'Isento',
                inscricao_municipal: meta.inscricao_municipal || existingProfile?.inscricao_municipal || 'Isento / Não Possui',
                cep: meta.cep || existingProfile?.cep || '',
                rua: meta.rua || existingProfile?.rua || '',
                numero: meta.numero || existingProfile?.numero || '',
                complemento: meta.complemento || existingProfile?.complemento || '',
                bairro: meta.bairro || existingProfile?.bairro || '',
                cidade: meta.cidade || existingProfile?.cidade || '',
                uf: meta.uf || existingProfile?.uf || '',
                endereco: meta.endereco || existingProfile?.endereco || '',
                role: meta.role || existingProfile?.role || fallbackRole,
                ...(meta.tipo_conselho ? { tipo_conselho: meta.tipo_conselho } : {}),
                ...(meta.numero_registro_conselho ? { numero_registro_conselho: meta.numero_registro_conselho } : {}),
                ...(meta.uf_conselho ? { uf_conselho: meta.uf_conselho } : {}),
                ...(meta.status_homologacao_parceiro ? { status_homologacao_parceiro: meta.status_homologacao_parceiro } : {}),
                ...(typeof meta.parceiro_homologado === 'boolean' ? { parceiro_homologado: meta.parceiro_homologado } : {})
            };

            const { data: synced, error } = await supabase
                .from('profiles')
                .upsert(syncPayload, { onConflict: 'id' })
                .select('*')
                .maybeSingle();

            if (error) {
                console.error("Erro ao sincronizar perfil na tabela profiles:", error.message);
                return existingProfile;
            }
            return synced || existingProfile;
        }

        function LucideIcon({ name, className = "" }) {
            const containerRef = useRef(null);

            useEffect(() => {
                const el = containerRef.current;
                if (!el) return;
                el.innerHTML = `<i data-lucide="${name}" class="${className}"></i>`;
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons({ root: el });
                }
            }, [name, className]);

            return <span ref={containerRef} className="inline-flex items-center justify-center leading-none"></span>;
        }

        // ==============================================================================
        // COMPONENTE LOGO
        // ==============================================================================
        function Logo() {
            return (
                <div className="flex items-center gap-3 flex-shrink-0 h-12">
                    <img 
                        src="../assets/logo_bbb.png" 
                        alt="Business Brokers - Avaliação, Participação & Intermediação de Negócios" 
                        className="h-10 md:h-12 w-auto object-contain flex-shrink-0 block"
                        onError={(e) => {
                            if (!e.target.dataset.triedRoot) {
                                e.target.dataset.triedRoot = "true";
                                e.target.src = "assets/logo_bbb.png";
                            } else {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) {
                                    e.target.nextSibling.style.display = 'flex';
                                }
                            }
                        }}
                    />
                    <div className="hidden items-center gap-2 flex-shrink-0">
                        <div className="grid grid-cols-2 gap-1 w-9 h-9 p-1 bg-[#073235] rounded border border-[#3F6A63]">
                            <div className="bg-[#3F6A63] rounded-sm"></div>
                            <div className="bg-white rounded-sm"></div>
                            <div className="bg-[#3F6A63] rounded-sm"></div>
                            <div className="bg-[#3F6A63] rounded-sm"></div>
                        </div>
                        <div className="flex flex-col text-white font-semibold leading-none tracking-tight">
                            <span className="text-base">business</span>
                            <span className="text-base">brokers</span>
                        </div>
                    </div>
                </div>
            );
        }

        // ==============================================================================
        // CABEÇALHO UNIFICADO
        // ==============================================================================
        function Header({ activeTab, setActiveTab, currentUser, onLogout }) {
            const [isMenuOpen, setIsMenuOpen] = useState(false);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [isMenuOpen, currentUser, activeTab]);


            const navLinks = [
                { id: 'como-trabalhamos', label: 'Como Trabalhamos' },
                { id: 'vender-negocio', label: 'Vender Negócio' },
                { id: 'comprar-negocio', label: 'Comprar Negócio' },
                { id: 'investimento-tokenizado', label: 'Investimento Tokenizado' },
                { id: 'blog', label: 'Blog M&A' },
            ];

            const handleNavClick = (id) => {
                const scrollSections = ['como-trabalhamos', 'vender-negocio', 'comprar-negocio', 'investimento-tokenizado'];
                
                if (scrollSections.includes(id)) {
                    if (activeTab !== 'home') {
                        setActiveTab('home');
                        setTimeout(() => {
                            const el = document.getElementById(id);
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }, 120);
                    } else {
                        const el = document.getElementById(id);
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }
                } else {
                    setActiveTab(id);
                }
                setIsMenuOpen(false);
            };

            const handleLoginClick = () => {
                if (currentUser) {
                    setActiveTab(currentUser.role === 'parceiro' ? 'parceiro_dashboard' : 'sellside_dashboard');
                } else {
                    setActiveTab('login');
                }
                setIsMenuOpen(false);
            };

            return (
                <header className="sticky top-0 z-50 bg-[#0B4B4F] border-b border-[#185B5F] shadow-md h-20">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
                        <button 
                            onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                            className="flex items-center gap-2 focus:outline-none flex-shrink-0 h-12 text-left"
                            title="Ir para a página inicial"
                        >
                            <Logo />
                        </button>

                        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-slate-100 h-full">
                            {navLinks.map((link) => {
                                return (
                                    <button 
                                        key={link.id}
                                        onClick={() => handleNavClick(link.id)} 
                                        className="h-full flex items-center border-b-2 border-transparent hover:border-[#E1B770] hover:text-[#E1B770] font-normal transition-all px-1"
                                    >
                                        {link.label}
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
                            {/* BOTÃO CABEÇALHO: LOGIN / PAINEL */}
                            <button 
                                onClick={handleLoginClick} 
                                className="flex items-center gap-2 px-4 py-2 rounded bg-[#3F6A63] text-white hover:bg-[#335751] text-xs font-semibold transition-all border border-[#4E7F77] shadow-sm"
                            >
                                <LucideIcon name="lock" className="w-4 h-4 text-[#E1B770]" />
                                {currentUser ? "Painel" : "Login"}
                            </button>
                        </div>

                        <div className="lg:hidden flex items-center flex-shrink-0">
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white p-2">
                                <i data-lucide={isMenuOpen ? "x" : "menu"} className="w-6 h-6"></i>
                            </button>
                        </div>
                    </div>

                    {isMenuOpen && (
                        <div className="lg:hidden bg-[#073235] border-b border-[#185B5F] px-4 pt-2 pb-6 space-y-3 text-sm shadow-xl animate-fadeIn">
                            {navLinks.map((link) => (
                                <button 
                                    key={link.id}
                                    onClick={() => handleNavClick(link.id)} 
                                    className="block w-full text-left text-slate-100 hover:text-[#E1B770] py-2 font-medium border-b border-[#185B5F]/40"
                                >
                                    {link.label}
                                </button>
                            ))}
                            <button 
                                onClick={handleLoginClick}
                                className="flex items-center justify-center gap-2 w-full py-3 bg-[#3F6A63] text-white font-semibold rounded mt-2"
                            >
                                <LucideIcon name="lock" className="w-4 h-4 text-[#E1B770]" />
                                {currentUser ? "Painel" : "Login"}
                            </button>
                        </div>
                    )}
                </header>
            );
        }


// Exposição segura no escopo global para módulos JSX
if (typeof LucideIcon !== 'undefined') { window.LucideIcon = LucideIcon; }
if (typeof Logo !== 'undefined') { window.Logo = Logo; }
if (typeof Header !== 'undefined') { window.Header = Header; }

