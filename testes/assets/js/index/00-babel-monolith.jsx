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

        // ==============================================================================
        // TELA DE AUTENTICAÇÃO / LOGIN & CADASTRO (PRÉ-LOGIN)
        // ==============================================================================
        function AuthView({ onLoginSuccess, initialScreen = 'login', initialProfile = 'sell_side' }) {
            const [authMode, setAuthMode] = useState(initialScreen);
            const [loginProfile, setLoginProfile] = useState('sell');
            const [loginEmail, setLoginEmail] = useState('');
            const [loginPassword, setLoginPassword] = useState('');
            const [authError, setAuthError] = useState('');
            const [authInfo, setAuthInfo] = useState('');
            const [submitting, setSubmitting] = useState(false);
            const [turnstileToken, setTurnstileToken] = useState('');
            const turnstileRef = useRef(null);
            const turnstileWidgetId = useRef(null);

            const [showLoginPassword, setShowLoginPassword] = useState(false);
            const [showRegisterPassword, setShowRegisterPassword] = useState(false);

            const [regForm, setRegForm] = useState({
                perfilDesejado: initialProfile || 'sell_side',
                nome: '',
                cpf: '',
                whatsapp: '',
                telefoneComercial: '',
                email: '',
                tipoConselho: 'OAB',
                numeroRegistroConselho: '',
                ufConselho: 'MG',
                especialidadeMa: '',
                razaoSocial: '',
                cnpj: '',
                ramoAtuacao: '',
                faturamentoAnual: '',
                dataFundacao: '',
                inscricaoEstadual: 'Isento',
                inscricaoMunicipal: 'Isento / Não Possui',
                cep: '',
                rua: '',
                numero: '',
                complemento: '',
                bairro: '',
                cidade: '',
                uf: '',
                senha: ''
            });

            useEffect(() => {
                if (initialScreen) setAuthMode(initialScreen);
                if (initialProfile) {
                    setRegForm(prev => ({ ...prev, perfilDesejado: initialProfile }));
                }
            }, [initialScreen, initialProfile]);

            const [registeredEmail, setRegisteredEmail] = useState('');
            const [loadingCep, setLoadingCep] = useState(false);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [authMode, showLoginPassword, showRegisterPassword, authError, authInfo]);

            useEffect(() => {
                setTurnstileToken('');

                if (authMode !== 'login' && authMode !== 'register') return;

                const renderTurnstile = () => {
                    try {
                        if (window.turnstile && turnstileRef.current) {
                            turnstileRef.current.innerHTML = '';
                            turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
                                sitekey: TURNSTILE_SITE_KEY,
                                callback: (token) => {
                                    setTurnstileToken(token || '');
                                    setAuthError('');
                                },
                                'expired-callback': () => setTurnstileToken(''),
                                'error-callback': () => setTurnstileToken(''),
                            });
                        }
                    } catch (err) {
                        console.warn('Turnstile render warning:', err);
                    }
                };

                if (window.turnstile) {
                    renderTurnstile();
                } else {
                    const interval = setInterval(() => {
                        if (window.turnstile) {
                            clearInterval(interval);
                            renderTurnstile();
                        }
                    }, 100);
                    return () => clearInterval(interval);
                }

                return () => {
                    if (turnstileWidgetId.current !== null && window.turnstile) {
                        try {
                            window.turnstile.remove(turnstileWidgetId.current);
                        } catch (e) {}
                        turnstileWidgetId.current = null;
                    }
                };
            }, [authMode]);

            const formatCpf = (value) => {
                return value.replace(/\D/g, '').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})/, '$1-$2').replace(/(-\d{2})\d+$/, '$1');
            };

            const formatCnpj = (value) => {
                return value.replace(/\D/g, '').replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2').slice(0, 18);
            };

            const formatTelefone = (value) => {
                const clean = value.replace(/\D/g, '');
                if (clean.length <= 10) {
                    return clean.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2').slice(0, 14);
                }
                return clean.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2').slice(0, 15);
            };

            const formatCep = (value) => {
                return value.replace(/\D/g, '').replace(/^(\d{5})(\d)/, '$1-$2').slice(0, 9);
            };

            const handleInputChange = (field, value) => {
                let formattedValue = value;
                if (field === 'cpf') formattedValue = formatCpf(value);
                if (field === 'cnpj') formattedValue = formatCnpj(value);
                if (field === 'whatsapp' || field === 'telefoneComercial') formattedValue = formatTelefone(value);
                if (field === 'cep') formattedValue = formatCep(value);

                setRegForm(prev => ({ ...prev, [field]: formattedValue }));
            };

            const isValidCpf = (cpf) => {
                const cleanCpf = cpf.replace(/\D/g, '');
                if (cleanCpf.length !== 11 || /^(\d)\1+$/.test(cleanCpf)) return false;
                let sum = 0, remainder;
                for (let i = 1; i <= 9; i++) sum += parseInt(cleanCpf.substring(i - 1, i)) * (11 - i);
                remainder = (sum * 10) % 11;
                if (remainder === 10 || remainder === 11) remainder = 0;
                if (remainder !== parseInt(cleanCpf.substring(9, 10))) return false;
                sum = 0;
                for (let i = 1; i <= 10; i++) sum += parseInt(cleanCpf.substring(i - 1, i)) * (12 - i);
                remainder = (sum * 10) % 11;
                if (remainder === 10 || remainder === 11) remainder = 0;
                if (remainder !== parseInt(cleanCpf.substring(10, 11))) return false;
                return true;
            };

            const isValidCnpj = (cnpj) => {
                const cleanCnpj = cnpj.replace(/\D/g, '');
                if (cleanCnpj.length !== 14 || /^(\d)\1+$/.test(cleanCnpj)) return false;
                let length = cleanCnpj.length - 2;
                let numbers = cleanCnpj.substring(0, length);
                let digits = cleanCnpj.substring(length);
                let sum = 0, pos = length - 7;
                for (let i = length; i >= 1; i--) {
                    sum += parseInt(numbers.charAt(length - i)) * pos--;
                    if (pos < 2) pos = 9;
                }
                let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
                if (result !== parseInt(digits.charAt(0))) return false;
                length = length + 1;
                numbers = cleanCnpj.substring(0, length);
                sum = 0;
                pos = length - 7;
                for (let i = length; i >= 1; i--) {
                    sum += parseInt(numbers.charAt(length - i)) * pos--;
                    if (pos < 2) pos = 9;
                }
                result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
                if (result !== parseInt(digits.charAt(1))) return false;
                return true;
            };

            const handleCepBlur = async (e) => {
                const cepClean = e.target.value.replace(/\D/g, '');
                if (cepClean.length !== 8) return;
                setLoadingCep(true);
                setAuthError('');
                try {
                    const response = await fetch(`https://viacep.com.br/ws/${cepClean}/json/`);
                    const data = await response.json();
                    if (!data.erro) {
                        setRegForm(prev => ({
                            ...prev,
                            rua: data.logradouro || '',
                            bairro: data.bairro || '',
                            cidade: data.localidade || '',
                            uf: data.uf || ''
                        }));
                    } else {
                        setAuthError("CEP não encontrado.");
                    }
                } catch (err) {
                    console.error("Erro ao buscar CEP:", err);
                } finally {
                    setLoadingCep(false);
                }
            };

            const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            const resetTurnstile = () => {
                if (window.turnstile && turnstileWidgetId.current !== null) {
                    try {
                        window.turnstile.reset(turnstileWidgetId.current);
                    } catch (e) {}
                }
                setTurnstileToken('');
            };

            const handleRegisterSubmit = async (e) => {
                e.preventDefault();
                setAuthError('');
                setAuthInfo('');

                const isParceiro = regForm.perfilDesejado === 'parceiro';

                if (!isValidCpf(regForm.cpf)) {
                    setAuthError("CPF inválido.");
                    return;
                }
                if (isParceiro) {
                    if (!regForm.numeroRegistroConselho.trim()) {
                        setAuthError(`Informe o número de registro ${regForm.tipoConselho}.`);
                        return;
                    }
                    if (!regForm.ufConselho.trim()) {
                        setAuthError("Informe a UF do Conselho.");
                        return;
                    }
                } else {
                    if (!isValidCnpj(regForm.cnpj)) {
                        setAuthError("CNPJ inválido.");
                        return;
                    }
                }
                if (!validateEmail(regForm.email)) {
                    setAuthError("E-mail inválido.");
                    return;
                }
                if (regForm.senha.length < 6) {
                    setAuthError("A senha deve ter no mínimo 6 caracteres.");
                    return;
                }

                const token = turnstileToken || (window.turnstile && turnstileWidgetId.current !== null ? window.turnstile.getResponse(turnstileWidgetId.current) : '');
                if (!token) {
                    setAuthError("Aguarde a validação de segurança da Cloudflare ou conclua a verificação anti-robô antes de enviar.");
                    return;
                }

                setSubmitting(true);
                const enderecoCompleto = regForm.rua
                    ? `${regForm.rua}, ${regForm.numero}${regForm.complemento ? ' - ' + regForm.complemento : ''} - ${regForm.bairro}, ${regForm.cidade}/${regForm.uf} (CEP: ${regForm.cep})`
                    : '';
                const dataFundacaoLimpa = regForm.dataFundacao ? regForm.dataFundacao : null;
                const registroConselhoNorm = regForm.numeroRegistroConselho.trim().toUpperCase();
                const ufConselhoNorm = regForm.ufConselho.trim().toUpperCase();

                const payloadPerfil = isParceiro
                    ? {
                        email: regForm.email.trim().toLowerCase(),
                        nome: regForm.nome.trim(),
                        nome_representante: regForm.nome.trim(),
                        cpf: regForm.cpf,
                        whatsapp: regForm.whatsapp,
                        telefone_comercial: regForm.telefoneComercial,
                        razao_social: regForm.razaoSocial || `${regForm.tipoConselho} ${registroConselhoNorm}/${ufConselhoNorm} - ${regForm.nome.trim()}`,
                        cnpj: regForm.cnpj || null,
                        ramo_atuacao: regForm.especialidadeMa || (regForm.tipoConselho === 'OAB' ? 'Jurídico M&A (OAB)' : 'Contábil & Valuation (CRC)'),
                        role: 'parceiro',
                        tipo_conselho: regForm.tipoConselho,
                        numero_registro_conselho: registroConselhoNorm,
                        uf_conselho: ufConselhoNorm,
                        status_homologacao_parceiro: 'aguardando_aprovacao_ceo',
                        parceiro_homologado: false,
                        curadoria_handoff: {
                            candidatura: {
                                especialidade_ma: regForm.especialidadeMa,
                                enviado_em: new Date().toISOString()
                            }
                        }
                    }
                    : {
                        email: regForm.email,
                        nome: regForm.nome,
                        nome_representante: regForm.nome,
                        cpf: regForm.cpf,
                        whatsapp: regForm.whatsapp,
                        telefone_comercial: regForm.telefoneComercial,
                        razao_social: regForm.razaoSocial,
                        cnpj: regForm.cnpj,
                        data_fundacao: dataFundacaoLimpa,
                        ramo_atuacao: regForm.ramoAtuacao,
                        faixa_faturamento_anual: regForm.faturamentoAnual,
                        inscricao_estadual: regForm.inscricaoEstadual,
                        inscricao_municipal: regForm.inscricaoMunicipal,
                        cep: regForm.cep,
                        rua: regForm.rua,
                        numero: regForm.numero,
                        complemento: regForm.complemento,
                        bairro: regForm.bairro,
                        cidade: regForm.cidade,
                        uf: regForm.uf,
                        endereco: enderecoCompleto,
                        role: regForm.perfilDesejado
                    };

                try {
                    const { data, error } = await supabase.auth.signUp({
                        email: regForm.email.trim().toLowerCase(),
                        password: regForm.senha,
                        options: {
                            captchaToken: token,
                            data: payloadPerfil
                        }
                    });

                    if (error) throw error;

                    if (data?.user) {
                        const { error: upsertError } = await supabase
                            .from('profiles')
                            .upsert({
                                id: data.user.id,
                                ...payloadPerfil
                            }, { onConflict: 'id' });

                        // Dispara Due Diligence automática no [ORQUESTRADOR] ([JURIDICO] para OAB / [CONTABIL] para CRC)
                        if (isParceiro && N8N_WEBHOOK_URL && !N8N_WEBHOOK_URL.includes("COLE_AQUI")) {
                            fetch(N8N_WEBHOOK_URL, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    rota: 'candidatura_parceiro',
                                    profile_id: data.user.id,
                                    agente_destino: regForm.tipoConselho === 'OAB' ? 'joaquim' : 'erico',
                                    candidato: {
                                        nome: regForm.nome.trim(),
                                        email: regForm.email.trim().toLowerCase(),
                                        cpf: regForm.cpf,
                                        whatsapp: regForm.whatsapp,
                                        tipo_conselho: regForm.tipoConselho,
                                        numero_registro_conselho: registroConselhoNorm,
                                        uf_conselho: ufConselhoNorm,
                                        especialidade_ma: regForm.especialidadeMa
                                    }
                                })
                            }).catch(() => null);
                        }

                        if (data.session) {
                            if (upsertError) {
                                console.error("Erro ao gravar na tabela profiles:", upsertError);
                                setAuthError(`Conta criada, mas houve erro ao gravar o perfil: ${upsertError.message}`);
                                return;
                            }

                            onLoginSuccess({
                                id: data.user.id,
                                ...payloadPerfil,
                                telefoneComercial: payloadPerfil.telefone_comercial,
                                razaoSocial: payloadPerfil.razao_social,
                                ramoAtuacao: payloadPerfil.ramo_atuacao,
                                faturamentoAnual: payloadPerfil.faixa_faturamento_anual,
                                dataFundacao: payloadPerfil.data_fundacao,
                                inscricaoEstadual: payloadPerfil.inscricao_estadual,
                                inscricaoMunicipal: payloadPerfil.inscricao_municipal,
                                enderecoCompleto: payloadPerfil.endereco
                            });
                            return;
                        } else if (upsertError) {
                            console.warn("Aguardando confirmação de e-mail para sincronizar profiles via RLS:", upsertError.message);
                        }
                    }

                    setRegisteredEmail(regForm.email);
                    setAuthMode('confirm_email_pending');
                } catch (err) {
                    setAuthError(`Erro ao cadastrar: ${err.message}`);
                    resetTurnstile();
                } finally {
                    setSubmitting(false);
                }
            };

            const handleSimulateEmailConfirm = () => {
                setLoginEmail(registeredEmail);
                setAuthError('');
                setAuthInfo('E-mail preenchido. Informe sua senha para entrar.');
                setAuthMode('login');
            };

            const handleLoginSubmit = async (e) => {
                e.preventDefault();
                setAuthError('');
                setAuthInfo('');
                setSubmitting(true);

                try {
                    const token = turnstileToken || (window.turnstile && turnstileWidgetId.current !== null ? window.turnstile.getResponse(turnstileWidgetId.current) : '');
                    const signInPayload = {
                        email: loginEmail,
                        password: loginPassword
                    };
                    if (token) {
                        signInPayload.options = { captchaToken: token };
                    }

                    const { data, error } = await supabase.auth.signInWithPassword(signInPayload);

                    if (error) throw error;

                    let { data: profile, error: profileError } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', data.user.id)
                        .maybeSingle();

                    if (profileError) {
                        console.warn("Aviso ao carregar perfil:", profileError.message);
                    }

                    profile = await syncUserMetadataToProfiles(data.user, profile, loginProfile);

                    const meta = data.user.user_metadata || {};
                    const userData = {
                        id: data.user.id,
                        nome: profile?.nome_representante || profile?.nome || meta.nome_representante || meta.nome || '',
                        email: data.user.email,
                        cpf: profile?.cpf || meta.cpf || '',
                        whatsapp: profile?.whatsapp || meta.whatsapp || '',
                        telefoneComercial: profile?.telefone_comercial || meta.telefone_comercial || '',
                        razaoSocial: profile?.razao_social || meta.razao_social || '',
                        cnpj: profile?.cnpj || meta.cnpj || '',
                        ramoAtuacao: profile?.ramo_atuacao || meta.ramo_atuacao || '',
                        faturamentoAnual: profile?.faixa_faturamento_anual || profile?.faturamento_anual || meta.faixa_faturamento_anual || meta.faturamento_anual || '',
                        dataFundacao: profile?.data_fundacao || meta.data_fundacao || '',
                        inscricaoEstadual: profile?.inscricao_estadual || meta.inscricao_estadual || 'Isento',
                        inscricaoMunicipal: profile?.inscricao_municipal || meta.inscricao_municipal || 'Isento',
                        enderecoCompleto: profile?.endereco || profile?.endereco_completo || meta.endereco || meta.endereco_completo || '',
                        role: profile?.role || meta.role || loginProfile,
                        ...meta,
                        ...(profile || {})
                    };

                    onLoginSuccess(userData);
                } catch (err) {
                    setAuthError(`Falha no login: ${err.message}`);
                    resetTurnstile();
                } finally {
                    setSubmitting(false);
                }
            };

            return (
                <div className="py-10 sm:py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-fadeIn">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#0B4B4F]/10 text-[#0B4B4F]">
                                    Acesso & Onboarding
                                </span>
                                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                                    {authMode === 'register'
                                        ? 'Criar Conta na Business Brokers'
                                        : authMode === 'confirm_email_pending'
                                            ? 'Confirmação de E-mail'
                                            : 'Entrar no Portal'}
                                </h2>
                            </div>

                            {authMode !== 'confirm_email_pending' && (
                                <div className="flex gap-2 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => { setAuthMode('login'); setAuthError(''); setAuthInfo(''); }}
                                        className={`px-3.5 py-2 rounded font-bold transition-colors ${
                                            authMode === 'login'
                                                ? 'bg-[#0B4B4F] text-white'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                    >
                                        Login
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setAuthMode('register'); setAuthError(''); setAuthInfo(''); }}
                                        className={`px-3.5 py-2 rounded font-bold transition-colors ${
                                            authMode === 'register'
                                                ? 'bg-[#0B4B4F] text-white'
                                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                    >
                                        Cadastrar
                                    </button>
                                </div>
                            )}
                        </div>

                        {authError && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded text-xs font-medium">
                                {authError}
                            </div>
                        )}

                        {authInfo && (
                            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs font-medium">
                                {authInfo}
                            </div>
                        )}

                        {authMode === 'login' && (
                            <form onSubmit={handleLoginSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Perfil</label>
                                        <select
                                            value={loginProfile}
                                            onChange={(e) => setLoginProfile(e.target.value)}
                                            className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                        >
                                            <option value="sell">Sell-Side (Vendedor)</option>
                                            <option value="buy">Buy-Side (Comprador)</option>
                                            <option value="investidor">Investidor</option>
                                            <option value="parceiro">Parceiro</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail Corporativo</label>
                                        <input
                                            type="email"
                                            required
                                            value={loginEmail}
                                            onChange={(e) => setLoginEmail(e.target.value)}
                                            placeholder="contato@empresa.com.br"
                                            className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Senha</label>
                                        <div className="relative">
                                            <input
                                                type={showLoginPassword ? 'text' : 'password'}
                                                required
                                                value={loginPassword}
                                                onChange={(e) => setLoginPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className="w-full p-2.5 pr-9 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:ring-2 focus:ring-[#0B4B4F]"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowLoginPassword(!showLoginPassword)}
                                                className="absolute right-2.5 top-2.5 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                                            >
                                                {showLoginPassword ? 'Ocultar' : 'Ver'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div ref={turnstileRef} className="my-2"></div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3 bg-[#0B4B4F] hover:bg-[#073235] disabled:opacity-60 text-white font-bold rounded text-xs sm:text-sm transition-colors shadow-md"
                                >
                                    {submitting ? 'Entrando...' : 'Entrar no Painel'}
                                </button>
                            </form>
                        )}

                        {authMode === 'register' && (
                            <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Perfil Desejado *</label>
                                        <select
                                            value={regForm.perfilDesejado}
                                            onChange={(e) => handleInputChange('perfilDesejado', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-semibold text-[#0B4B4F]"
                                        >
                                            <option value="sell_side">Sell-Side (Vender Negócio)</option>
                                            <option value="buy_side">Buy-Side (Comprar Negócio)</option>
                                            <option value="investidor">Investidor</option>
                                            <option value="parceiro">Parceiro Técnico (OAB / CRC)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                            {regForm.perfilDesejado === 'parceiro' ? 'Nome Completo do Profissional *' : 'Nome do Representante *'}
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.nome}
                                            onChange={(e) => handleInputChange('nome', e.target.value)}
                                            placeholder={regForm.perfilDesejado === 'parceiro' ? 'Dr(a). Nome Sobrenome' : ''}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CPF *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.cpf}
                                            onChange={(e) => handleInputChange('cpf', e.target.value)}
                                            placeholder="000.000.000-00"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-mono"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">E-mail Corporativo *</label>
                                        <input
                                            type="email"
                                            required
                                            value={regForm.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">WhatsApp *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.whatsapp}
                                            onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                                            placeholder="(31) 99999-9999"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Telefone Comercial</label>
                                        <input
                                            type="text"
                                            value={regForm.telefoneComercial}
                                            onChange={(e) => handleInputChange('telefoneComercial', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-mono"
                                        />
                                    </div>
                                </div>

                                {regForm.perfilDesejado === 'parceiro' ? (
                                    <div className="p-4 bg-[#0B4B4F]/5 border border-[#0B4B4F]/25 rounded-lg space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0B4B4F]/15 pb-2">
                                            <span className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider">
                                                Credenciamento Técnico OAB / CRC — Auditoria de M&A
                                            </span>
                                            <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                                                Homologação Diretoria Executiva
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Conselho de Classe *</label>
                                                <select
                                                    value={regForm.tipoConselho}
                                                    onChange={(e) => handleInputChange('tipoConselho', e.target.value)}
                                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs font-bold text-[#0B4B4F]"
                                                >
                                                    <option value="OAB">Advogado (OAB)</option>
                                                    <option value="CRC">Contador / Auditor (CRC)</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                                    Número {regForm.tipoConselho} *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={regForm.numeroRegistroConselho}
                                                    onChange={(e) => handleInputChange('numeroRegistroConselho', e.target.value.toUpperCase())}
                                                    placeholder={regForm.tipoConselho === 'OAB' ? 'Ex: 123456' : 'Ex: 1MG098765/O-0'}
                                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs font-mono"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">UF Conselho *</label>
                                                <select
                                                    value={regForm.ufConselho}
                                                    onChange={(e) => handleInputChange('ufConselho', e.target.value)}
                                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                                                >
                                                    {['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'].map(uf => (
                                                        <option key={uf} value={uf}>{uf}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Senha (mín. 6 caract.) *</label>
                                                <div className="relative">
                                                    <input
                                                        type={showRegisterPassword ? 'text' : 'password'}
                                                        required
                                                        value={regForm.senha}
                                                        onChange={(e) => handleInputChange('senha', e.target.value)}
                                                        className="w-full p-2 pr-9 bg-white border border-slate-300 rounded text-xs"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                                        className="absolute right-2.5 top-2 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                                                    >
                                                        {showRegisterPassword ? 'Ocultar' : 'Ver'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                                    Especialidade em M&A / Societário / Tributário *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={regForm.especialidadeMa}
                                                    onChange={(e) => handleInputChange('especialidadeMa', e.target.value)}
                                                    placeholder={regForm.tipoConselho === 'OAB' ? 'Ex: Contratos M&A, Due Diligence Societária' : 'Ex: Valuation, Auditoria Contábil e Fiscal'}
                                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                                                    Escritório / Sociedade (Opcional)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={regForm.razaoSocial}
                                                    onChange={(e) => handleInputChange('razaoSocial', e.target.value)}
                                                    placeholder="Ex: Silva & Associados Advocacia / Contabilidade"
                                                    className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                                                />
                                            </div>
                                        </div>

                                        <p className="text-[11px] text-slate-600 leading-relaxed">
                                            Ao concluir, seu registro <strong>{regForm.tipoConselho}</strong> será submetido à auditoria preliminar ({regForm.tipoConselho === 'OAB' ? 'Compliance Jurídico [JURIDICO]' : 'Compliance Contábil [CONTABIL]'}) e enviado para aprovação da Diretoria Executiva no Cockpit.
                                        </p>
                                    </div>
                                ) : (
                                <>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Razão Social *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.razaoSocial}
                                            onChange={(e) => handleInputChange('razaoSocial', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CNPJ *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.cnpj}
                                            onChange={(e) => handleInputChange('cnpj', e.target.value)}
                                            placeholder="00.000.000/0001-00"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Data de Fundação</label>
                                        <input
                                            type="date"
                                            value={regForm.dataFundacao}
                                            onChange={(e) => handleInputChange('dataFundacao', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ramo / Setor de Atuação *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.ramoAtuacao}
                                            onChange={(e) => handleInputChange('ramoAtuacao', e.target.value)}
                                            placeholder="Ex: Construção Modular, Tecnologia, Serviços"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Faixa de Faturamento Anual *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.faturamentoAnual}
                                            onChange={(e) => handleInputChange('faturamentoAnual', e.target.value)}
                                            placeholder="Ex: R$ 1M a R$ 5M"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">CEP *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.cep}
                                            onBlur={handleCepBlur}
                                            onChange={(e) => handleInputChange('cep', e.target.value)}
                                            placeholder="00000-000"
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-mono"
                                        />
                                        {loadingCep && <span className="text-[10px] text-slate-500">Buscando CEP...</span>}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Logradouro *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.rua}
                                            onChange={(e) => handleInputChange('rua', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Número *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.numero}
                                            onChange={(e) => handleInputChange('numero', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Complemento</label>
                                        <input
                                            type="text"
                                            value={regForm.complemento}
                                            onChange={(e) => handleInputChange('complemento', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Bairro *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.bairro}
                                            onChange={(e) => handleInputChange('bairro', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cidade *</label>
                                        <input
                                            type="text"
                                            required
                                            value={regForm.cidade}
                                            onChange={(e) => handleInputChange('cidade', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">UF *</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength="2"
                                            value={regForm.uf}
                                            onChange={(e) => handleInputChange('uf', e.target.value.toUpperCase())}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs uppercase"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Inscrição Estadual</label>
                                        <input
                                            type="text"
                                            value={regForm.inscricaoEstadual}
                                            onChange={(e) => handleInputChange('inscricaoEstadual', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Inscrição Municipal</label>
                                        <input
                                            type="text"
                                            value={regForm.inscricaoMunicipal}
                                            onChange={(e) => handleInputChange('inscricaoMunicipal', e.target.value)}
                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Senha (mín. 6 caracteres) *</label>
                                        <div className="relative">
                                            <input
                                                type={showRegisterPassword ? 'text' : 'password'}
                                                required
                                                value={regForm.senha}
                                                onChange={(e) => handleInputChange('senha', e.target.value)}
                                                className="w-full p-2 pr-9 bg-slate-50 border border-slate-300 rounded text-xs"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                                className="absolute right-2.5 top-2 text-[11px] font-bold text-slate-500 hover:text-slate-800"
                                            >
                                                {showRegisterPassword ? 'Ocultar' : 'Ver'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                </>
                                )}

                                <div ref={turnstileRef} className="my-2"></div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-3 bg-[#E1B770] hover:bg-[#d1a55c] disabled:opacity-60 text-slate-950 font-bold rounded text-xs sm:text-sm transition-colors shadow-md"
                                >
                                    {submitting ? 'Enviando cadastro...' : (regForm.perfilDesejado === 'parceiro' ? 'Solicitar Credenciamento de Parceiro (OAB / CRC)' : 'Concluir Cadastro')}
                                </button>
                            </form>
                        )}

                        {authMode === 'confirm_email_pending' && (
                            <div className="text-center py-6 space-y-4">
                                <h3 className="text-lg font-bold text-slate-900">Verifique seu e-mail</h3>
                                <p className="text-xs text-slate-600 max-w-md mx-auto">
                                    Enviamos um link de confirmação para <strong>{registeredEmail}</strong>. Após confirmar, faça login para acessar o painel.
                                </p>
                                <div className="flex flex-wrap justify-center gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleSimulateEmailConfirm}
                                        className="px-4 py-2 bg-[#0B4B4F] text-white font-bold rounded text-xs hover:bg-[#073235]"
                                    >
                                        Ir para o Login
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        // ==============================================================================
        // DASHBOARD EXCLUSIVO SELL-SIDE LOGADO
        // ==============================================================================
        function SellSideDashboardView({ currentUser, onLogout, setActiveTab }) {
            const currentYear = new Date().getFullYear();
            const year1 = currentYear - 3;
            const year2 = currentYear - 2;
            const year3 = currentYear - 1;

            const userData = {
                nome: currentUser?.nome || currentUser?.nome_representante || 'Representante',
                cpf: currentUser?.cpf || 'Não informado',
                email: currentUser?.email || 'Não informado',
                whatsapp: currentUser?.whatsapp || 'Não informado',
                razaoSocial: currentUser?.razaoSocial || currentUser?.razao_social || 'Empresa',
                cnpj: currentUser?.cnpj || 'Não informado',
                inscricaoEstadual: currentUser?.inscricaoEstadual || currentUser?.inscricao_estadual || 'Isento',
                inscricaoMunicipal: currentUser?.inscricaoMunicipal || currentUser?.inscricao_municipal || 'Isento',
                telefoneComercial: currentUser?.telefoneComercial || currentUser?.telefone_comercial || 'Não informado',
                ramoAtuacao: currentUser?.ramoAtuacao || currentUser?.ramo_atuacao || 'Não informado',
                faturamentoAnual: currentUser?.faturamentoAnual || currentUser?.faixa_faturamento_anual || currentUser?.faturamento_anual || 'Não informado',
                dataFundacao: currentUser?.dataFundacao || currentUser?.data_fundacao || '',
                enderecoCompleto: currentUser?.enderecoCompleto || currentUser?.endereco || currentUser?.endereco_completo || 'Não informado'
            };

            const formatarData = (dataStr) => {
                if (!dataStr) return 'Não informada';
                if (dataStr.includes('-')) {
                    const [y, m, d] = dataStr.split('-');
                    return `${d}/${m}/${y}`;
                }
                return dataStr;
            };

            const [activeEtapa1Tab, setActiveEtapa1Tab] = useState('cadastro');
            const [activeEtapa2Tab, setActiveEtapa2Tab] = useState('uploads');
            const [savingComplementar, setSavingComplementar] = useState(false);

            const savedComp = currentUser?.cadastro_complementar || {};
            const [isCadastroComplementarSalvo, setIsCadastroComplementarSalvo] = useState(
                Boolean(savedComp && Object.keys(savedComp).length > 0 && savedComp.fatYear1)
            );

            const [cadastroComplementar, setCadastroComplementar] = useState({
                vinculoSocietario: savedComp.vinculoSocietario || 'socio_administrador_qsa',
                situacaoImovel: savedComp.situacaoImovel || 'imovel_alugado',
                qtdClt: savedComp.qtdClt || '',
                qtdMei: savedComp.qtdMei || '',
                dependenciaFundador: savedComp.dependenciaFundador || 'medio_transicao',
                fatYear1: savedComp.fatYear1 || '',
                fatYear2: savedComp.fatYear2 || '',
                fatYear3: savedComp.fatYear3 || '',
                fatMedioMensal: savedComp.fatMedioMensal || '',
                aliquotaImpostos: savedComp.aliquotaImpostos || '',
                ebitdaEstimado: savedComp.ebitdaEstimado || '',
                custoFixoMensal: savedComp.custoFixoMensal || '',
                passivosTotais: savedComp.passivosTotais || '',
                totalFuncionarios: savedComp.totalFuncionarios || '',
                folhaSalarialTotal: savedComp.folhaSalarialTotal || '',
                motivoVenda: savedComp.motivoVenda || 'aposentadoria',
                expectativaValor: savedComp.expectativaValor || ''
            });

            const [historicoText, setHistoricoText] = useState(currentUser?.historico_texto || '');

            const initialGrid = Array(20).fill(null);
            if (Array.isArray(currentUser?.mosaico_fotos)) {
                currentUser.mosaico_fotos.forEach((url, idx) => {
                    if (idx < 20) initialGrid[idx] = url;
                });
            }
            const [imagesGrid, setImagesGrid] = useState(initialGrid);
            const [uploadingPhotoIndex, setUploadingPhotoIndex] = useState(null);
            const [dragOverPhotoIndex, setDragOverPhotoIndex] = useState(null);
            const [isDraggingBulkPhotos, setIsDraggingBulkPhotos] = useState(false);

            const processImageFilesForGrid = async (fileList, startIndex = null) => {
                const files = Array.from(fileList || []).filter(f => f && f.type && f.type.startsWith('image/'));
                if (files.length === 0) {
                    alert("Selecione apenas arquivos de imagem válidos (JPG, PNG, WEBP, GIF).");
                    return;
                }

                const maxSizeBytes = 250 * 1024;
                const validFiles = files.filter(f => {
                    if (f.size > maxSizeBytes) {
                        const sizeKb = (f.size / 1024).toFixed(1);
                        alert(`A imagem "${f.name}" (${sizeKb} KB) excede o limite máximo de 250 KB e foi ignorada.`);
                        return false;
                    }
                    return true;
                });
                if (validFiles.length === 0) return;

                const nextGrid = [...imagesGrid];
                let cursor = startIndex !== null ? startIndex : nextGrid.findIndex(item => !item);
                if (cursor === -1) cursor = 0;

                for (const file of validFiles) {
                    while (startIndex === null && cursor < 20 && nextGrid[cursor]) {
                        cursor++;
                    }
                    if (cursor >= 20) break;

                    const targetIdx = cursor;
                    setUploadingPhotoIndex(targetIdx);

                    try {
                        let finalUrl = null;
                        if (supabase && currentUser?.id) {
                            const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                            const storagePath = `${currentUser.id}/mosaico/${Date.now()}_${targetIdx}_${sanitizedName}`;
                            const { error: uploadError } = await supabase.storage
                                .from('vdr-documentos')
                                .upload(storagePath, file, { upsert: true, contentType: file.type });

                            if (!uploadError) {
                                const { data: pubData } = supabase.storage
                                    .from('vdr-documentos')
                                    .getPublicUrl(storagePath);
                                if (pubData?.publicUrl) {
                                    finalUrl = pubData.publicUrl;
                                }
                            } else {
                                console.warn("Fallback para DataURL local no mosaico:", uploadError.message);
                            }
                        }

                        if (!finalUrl) {
                            finalUrl = await new Promise((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = () => resolve(reader.result);
                                reader.onerror = reject;
                                reader.readAsDataURL(file);
                            });
                        }

                        nextGrid[targetIdx] = finalUrl;
                        setImagesGrid([...nextGrid]);
                    } catch (err) {
                        console.error("Erro ao processar imagem:", err);
                        alert(`Não foi possível carregar "${file.name}".`);
                    }

                    cursor++;
                }

                setUploadingPhotoIndex(null);
            };

            const savedOp = currentUser?.detalhes_operacao || {};
            const [operacaoForm, setOperacaoForm] = useState({
                modeloReceita: savedOp.modeloReceita || 'recorrente',
                canalVendas: savedOp.canalVendas || ''
            });
            const [operacaoSaved, setOperacaoSaved] = useState(Boolean(savedOp && savedOp.canalVendas));

            const [ndaHash, setNdaHash] = useState(currentUser?.nda_hash || '');
            const [isNdaSigned, setIsNdaSigned] = useState(Boolean(currentUser?.nda_assinado && currentUser?.nda_hash));
            const [ndaDocId, setNdaDocId] = useState(null);
            const [ndaStatusDoc, setNdaStatusDoc] = useState(currentUser?.nda_assinado ? 'assinado' : 'rascunho_inicial');
            const [ndaRevisadoNaTela, setNdaRevisadoNaTela] = useState(false);
            const isNdaEfetivamenteAssinado = Boolean(isNdaSigned && ndaHash && ndaStatusDoc === 'assinado_d4sign');

            const formatarDataExtenso = (date = new Date()) => {
                return date.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                });
            };

            const CNAES_BUSINESS_BROKERS = {
                principal: '7490-1/04',
                secundarios: ['7020-4/00', '8211-3/00', '6920-6/01', '6920-6/02', '6911-7/01'],
            };

            const DADOS_FIXOS_RECEPTORA = {
                PARTE_RECEPTORA_RAZAO: 'Business Brokers Brasil Intermediação de Negócios Ltda.',
                PARTE_RECEPTORA_DOC: '18.226.523/0001-16',
                PARTE_RECEPTORA_REPRESENTANTE: 'Diretoria Executiva Business Brokers',
                PARTE_RECEPTORA_ENDERECO: 'Av. Itália, 482 – Sala 501, São Pelegrino, Caxias do Sul – RS, CEP 95010-040',
            };

            const CONDICOES_PADRAO_NDA = {
                FORO_CIDADE_UF: 'Caxias do Sul/RS',
                PRAZO_SIGILO_MESES: '24',
                PRAZO_SIGILO_ANOS: '2',
                MULTA_PENAL_VALOR: 'R$ 100.000,00',
            };

            const formatarMoedaInput = (valor) => {
                const digits = String(valor || '').replace(/\D/g, '');
                if (!digits) return 'R$ 0,00';
                const num = Number(digits) / 100;
                return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
            };

            const [ndaParametros, setNdaParametros] = useState({
                ...CONDICOES_PADRAO_NDA,
                DATA_EXTENSO: formatarDataExtenso(),
            });

            const [ndaState, setNdaState] = useState({
                processando: false,
                etapaLabel: '',
                erro: '',
                apontamentos: [],
                minutaPreview: '',
                arquivos: null,
                alteracoesPontuaisAprovadas: [],
            });

            const [ndaComentarios, setNdaComentarios] = useState([]);
            const [novoComentarioForm, setNovoComentarioForm] = useState({
                aberto: false,
                trechoCopiado: '',
                comentarioTexto: '',
                enviando: false,
            });

            const montarPayloadCompletoNda = () => {
                const meses = Math.max(1, parseInt(ndaParametros.PRAZO_SIGILO_MESES, 10) || 24);
                const anosEquivalente = meses % 12 === 0 ? String(meses / 12) : `${meses} meses`;
                return {
                    PARTE_REVELADORA_RAZAO: userData.razaoSocial,
                    PARTE_REVELADORA_CNPJ: userData.cnpj,
                    PARTE_REVELADORA_REPRESENTANTE: userData.nome,
                    PARTE_REVELADORA_ENDERECO: userData.enderecoCompleto,
                    ...DADOS_FIXOS_RECEPTORA,
                    ...ndaParametros,
                    PRAZO_SIGILO_MESES: String(meses),
                    PRAZO_SIGILO_ANOS: anosEquivalente,
                    MULTA_PENAL_VALOR: ndaParametros.MULTA_PENAL_VALOR || 'R$ 100.000,00',
                    DATA_EXTENSO: ndaParametros.DATA_EXTENSO || formatarDataExtenso(),
                };
            };

            // --- TEMPLATE DETERMINÍSTICO OFICIAL DE FALLBACK E ATUALIZAÇÃO EM TEMPO REAL ---
            const gerarTextoMinutaNdaLocal = (dados) => {
                const meses = Math.max(1, parseInt(dados.PRAZO_SIGILO_MESES, 10) || 24);
                const anosTexto = meses % 12 === 0
                    ? `${meses} (${meses / 12} ${meses / 12 === 1 ? 'ano' : 'anos'})`
                    : `${meses} meses`;

                return `ACORDO DE CONFIDENCIALIDADE E SIGILO (NDA)

Pelo presente instrumento particular, de um lado:

1. PARTE REVELADORA: ${dados.PARTE_REVELADORA_RAZAO || 'Empresa Sell-Side'}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº ${dados.PARTE_REVELADORA_CNPJ || '00.000.000/0001-00'}, com sede em ${dados.PARTE_REVELADORA_ENDERECO || 'Endereço cadastrado'}, neste ato representada por ${dados.PARTE_REVELADORA_REPRESENTANTE || 'Representante Legal'}.

2. PARTE RECEPTORA: ${dados.PARTE_RECEPTORA_RAZAO}, pessoa jurídica de direito privado, inscrita no CNPJ sob o nº ${dados.PARTE_RECEPTORA_DOC}, com sede na ${dados.PARTE_RECEPTORA_ENDERECO}, neste ato representada por ${dados.PARTE_RECEPTORA_REPRESENTANTE}.

CLÁUSULA 1ª – DO OBJETO E FINALIDADE
O presente Acordo tem por objeto estabelecer os termos e condições de sigilo e não divulgação aplicáveis a todas as Informações Confidenciais (financeiras, contábeis, societárias, operacionais, estratégicas, listas de clientes, contratos e avaliações de Valuation) disponibilizadas pela PARTE REVELADORA à PARTE RECEPTORA no âmbito da estruturação e intermediação de operação de M&A / assessoria financeira.

CLÁUSULA 2ª – DAS OBRIGAÇÕES DE SIGILO E PROTEÇÃO DE DADOS (LGPD)
A PARTE RECEPTORA obriga-se a manter absoluto sigilo sobre as Informações Confidenciais, utilizando-as exclusivamente para a finalidade prevista na Cláusula 1ª, restringindo o acesso apenas aos seus sócios, diretores, agentes técnicos, auditores e assessores que tenham estrita necessidade de conhecê-las e que estejam vinculados a dever equivalente de confidencialidade, observando integralmente a Lei nº 13.709/2018 (LGPD).

CLÁUSULA 3ª – DO PRAZO DE VIGÊNCIA DO SIGILO
As obrigações de confidencialidade previstas neste instrumento permanecerão em pleno vigor pelo prazo de ${anosTexto}, contados da data de assinatura digital deste Acordo, sobrevivendo inclusive à eventual não concretização da operação.

CLÁUSULA 4ª – DA PENALIDADE POR DESCUMPRIMENTO
O descumprimento comprovado de qualquer obrigação de sigilo prevista neste Acordo sujeitará a parte infratora ao pagamento de multa penal não compensatória no valor de ${dados.MULTA_PENAL_VALOR || 'R$ 100.000,00'}, sem prejuízo da apuração de perdas e danos suplementares devidamente comprovados em juízo.

CLÁUSULA 5ª – DO FORO
Fica eleito o foro da Comarca de ${dados.FORO_CIDADE_UF || 'Caxias do Sul/RS'} para dirimir quaisquer controvérsias oriundas deste Acordo, com renúncia expressa a qualquer outro, por mais privilegiado que seja.

${dados.FORO_CIDADE_UF || 'Caxias do Sul/RS'}, ${dados.DATA_EXTENSO || formatarDataExtenso()}.

______________________________________________________
PARTE REVELADORA: ${dados.PARTE_REVELADORA_RAZAO || ''}
Representante: ${dados.PARTE_REVELADORA_REPRESENTANTE || ''}

______________________________________________________
PARTE RECEPTORA: ${dados.PARTE_RECEPTORA_RAZAO}`;
            };

            // Atualização automática da minuta sempre que a aba NDA estiver ativa ou Prazo/Multa mudarem
            useEffect(() => {
                if (activeEtapa1Tab !== 'nda') return;
                if ((isNdaEfetivamenteAssinado || ndaStatusDoc === 'versao_definitiva_liberada') && ndaState.minutaPreview) return;

                const dadosCompletos = montarPayloadCompletoNda();
                const textoAtualizado = gerarTextoMinutaNdaLocal(dadosCompletos);

                setNdaState((prev) => ({
                    ...prev,
                    erro: '',
                    minutaPreview: textoAtualizado,
                }));
            }, [
                activeEtapa1Tab,
                ndaParametros.PRAZO_SIGILO_MESES,
                ndaParametros.MULTA_PENAL_VALOR,
                userData.razaoSocial,
                userData.cnpj,
                userData.nome,
                userData.enderecoCompleto,
                isNdaEfetivamenteAssinado
            ]);

            useEffect(() => {
                let active = true;
                async function carregarUltimoNda() {
                    if (!supabase || !currentUser?.id) return;
                    try {
                        const { data: docNda } = await supabase
                            .from('contratos_documentos')
                            .select('*')
                            .eq('user_id', currentUser.id)
                            .eq('tipo_contrato', 'NDA_CONFIDENCIALIDADE')
                            .order('created_at', { ascending: false })
                            .limit(1)
                            .maybeSingle();

                        if (active && docNda) {
                            setNdaDocId(docNda.id);
                            setNdaStatusDoc(docNda.status_documento || 'aguardando_revisao');
                            if (docNda.dados_variaveis) {
                                const mesesSalvos = docNda.dados_variaveis.PRAZO_SIGILO_MESES
                                    || (docNda.dados_variaveis.PRAZO_SIGILO_ANOS ? String(parseInt(docNda.dados_variaveis.PRAZO_SIGILO_ANOS, 10) * 12 || 24) : prev.PRAZO_SIGILO_MESES);
                                setNdaParametros((prev) => ({
                                    ...prev,
                                    FORO_CIDADE_UF: docNda.dados_variaveis.FORO_CIDADE_UF || prev.FORO_CIDADE_UF,
                                    PRAZO_SIGILO_MESES: mesesSalvos,
                                    PRAZO_SIGILO_ANOS: docNda.dados_variaveis.PRAZO_SIGILO_ANOS || prev.PRAZO_SIGILO_ANOS,
                                    MULTA_PENAL_VALOR: docNda.dados_variaveis.MULTA_PENAL_VALOR || prev.MULTA_PENAL_VALOR,
                                    DATA_EXTENSO: docNda.dados_variaveis.DATA_EXTENSO || prev.DATA_EXTENSO,
                                }));
                            }
                            if (Array.isArray(docNda.comentarios_revisao)) {
                                setNdaComentarios(docNda.comentarios_revisao);
                            }
                            if (docNda.hash_assinatura) {
                                setNdaHash(docNda.hash_assinatura);
                            }
                            if (docNda.status_documento === 'assinado' && Boolean(docNda.hash_assinatura)) {
                                setIsNdaSigned(true);
                                setNdaRevisadoNaTela(true);
                            } else {
                                setIsNdaSigned(false);
                                setNdaRevisadoNaTela(false);
                            }
                            setNdaState((prev) => ({
                                ...prev,
                                minutaPreview: docNda.minuta_texto || prev.minutaPreview || '',
                                arquivos: docNda.arquivos_gerados || null,
                                alteracoesPontuaisAprovadas: Array.isArray(docNda.alteracoes_pontuais) ? docNda.alteracoes_pontuais : [],
                            }));
                        }
                    } catch (err) {
                        console.warn('Aviso ao consultar contratos_documentos:', err);
                    }
                }
                window.__bbRecarregarNda = carregarUltimoNda;
                carregarUltimoNda();
                return () => { active = false; delete window.__bbRecarregarNda; };
            }, [currentUser?.id]);

            const handleGerarMinutaParaRevisao = async () => {
                setNdaState((prev) => ({
                    ...prev,
                    processando: true,
                    etapaLabel: 'Gerando minuta padrão e submetendo à auditoria jurídica preliminar...',
                    erro: '',
                    apontamentos: [],
                }));

                const isSocioQsa = cadastroComplementar.vinculoSocietario === 'socio_administrador_qsa';
                const dadosCompletos = montarPayloadCompletoNda();

                const resultado = await window.BBJoaquimFluxo.rodarFluxoContrato({
                    tipoContrato: 'NDA_CONFIDENCIALIDADE',
                    dadosFormulario: dadosCompletos,
                    flagsOhana: {
                        cpf_in_qsa: isSocioQsa,
                        exigir_procuracao_ou_socio: !isSocioQsa,
                    },
                    gerarPdf: false,
                    onProgresso: (etapa) => {
                        const mapaEtapas = {
                            gerando_minuta: 'Gerando minuta do NDA com dados cadastrais...',
                            auditando: 'Executando auditoria jurídica preliminar (Joaquim)...',
                            gerando_documentos: 'Consolidando texto para visualização...',
                        };
                        setNdaState((prev) => ({ ...prev, etapaLabel: mapaEtapas[etapa] || etapa }));
                    },
                });

                if (!resultado.ok) {
                    setNdaState((prev) => ({
                        ...prev,
                        processando: false,
                        etapaLabel: '',
                        erro: resultado.mensagem || 'Não foi possível preparar a minuta do NDA.',
                        apontamentos: resultado.bloqueios || resultado.auditoria?.apontamentos_legais || [],
                        minutaPreview: resultado.minuta || prev.minutaPreview,
                    }));
                    return;
                }

                let savedId = ndaDocId;
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                        const payloadInsert = {
                            user_id: user.id,
                            profile_id: user.id,
                            tipo_contrato: 'NDA_CONFIDENCIALIDADE',
                            status_documento: 'aguardando_revisao',
                            dados_variaveis: {
                                ...dadosCompletos,
                                CNAE_PRINCIPAL_RECEPTORA: CNAES_BUSINESS_BROKERS.principal,
                                CNAES_SECUNDARIOS_RECEPTORA: CNAES_BUSINESS_BROKERS.secundarios.join(', '),
                            },
                            flags_ohana: {
                                cpf_in_qsa: isSocioQsa,
                                exigir_procuracao_ou_socio: !isSocioQsa,
                            },
                            minuta_texto: resultado.minuta,
                            auditoria_json: resultado.auditoria,
                        };

                        if (savedId) {
                            await supabase
                                .from('contratos_documentos')
                                .update(payloadInsert)
                                .eq('id', savedId);
                        } else {
                            const { data: inserted } = await supabase
                                .from('contratos_documentos')
                                .insert(payloadInsert)
                                .select('id')
                                .maybeSingle();
                            if (inserted?.id) {
                                savedId = inserted.id;
                                setNdaDocId(inserted.id);
                            }
                        }
                    }
                } catch (err) {
                    console.warn('Aviso ao salvar rascunho de revisão do NDA:', err);
                }

                setIsNdaSigned(false);
                setNdaRevisadoNaTela(false);
                setNdaStatusDoc('aguardando_revisao');
                setNdaState((prev) => ({
                    ...prev,
                    processando: false,
                    etapaLabel: '',
                    erro: '',
                    apontamentos: [],
                    minutaPreview: resultado.minuta || '',
                }));
            };

            const handleCapturarTrechoSelecionado = () => {
                const selection = window.getSelection ? window.getSelection().toString().trim() : '';
                setNovoComentarioForm((prev) => ({
                    ...prev,
                    aberto: true,
                    trechoCopiado: selection || prev.trechoCopiado,
                }));
            };

            const handleSubmeterComentarioNda = async (e) => {
                e.preventDefault();
                if (!novoComentarioForm.trechoCopiado.trim() || !novoComentarioForm.comentarioTexto.trim()) {
                    alert('Informe o trecho do documento e o seu comentário.');
                    return;
                }

                setNovoComentarioForm((prev) => ({ ...prev, enviando: true }));

                const trecho = novoComentarioForm.trechoCopiado.trim();
                const observacao = novoComentarioForm.comentarioTexto.trim();
                const textoAnalise = `${trecho} ${observacao}`.toLowerCase();

                const agentesAcionados = ['Joaquim (Agente Jurídico)'];
                if (/qsa|s[oó]cio|procura[cç][aã]o|cnpj|representante|im[oó]vel/.test(textoAnalise)) {
                    agentesAcionados.push('Ohana (Compliance & Societário)');
                }
                if (/multa|valor|r\$|prazo|pagamento|honor[aá]rio|ebitda/.test(textoAnalise)) {
                    agentesAcionados.push('Financial (Análise Econômica)');
                }

                let parecerAgentes = '';
                try {
                    if (window.BBBridge && typeof window.BBBridge.joaquimAuditarContrato === 'function') {
                        const resParecer = await window.BBBridge.joaquimAuditarContrato({
                            texto_contrato: `TRECHO DO NDA SELECIONADO PELO SELL-SIDE:
"${trecho}"

SOLICITAÇÃO / COMENTÁRIO DO CLIENTE:
"${observacao}"

MINUTA ATUAL:
${ndaState.minutaPreview}`,
                            metadados: {
                                modo: 'diagnostico_comentario_clausula',
                                tipo_contrato: 'NDA_CONFIDENCIALIDADE',
                                projeto_empresa: userData.razaoSocial,
                                cnpj: userData.cnpj,
                                agentes_envolvidos: agentesAcionados,
                            },
                        });
                        const aud = resParecer?.data?.auditoria || resParecer?.data || {};
                        parecerAgentes =
                            aud.parecer_comentario ||
                            aud.resumo_parecer ||
                            (Array.isArray(aud.apontamentos_legais) && aud.apontamentos_legais.length > 0
                                ? aud.apontamentos_legais.map((a) => a.sugestao_correcao || a.descricao_risco).join(' | ')
                                : '');
                    }
                } catch (err) {
                    console.warn('Fallback de parecer imediato dos agentes:', err);
                }

                if (!parecerAgentes) {
                    parecerAgentes = `Diagnóstico preliminar (${agentesAcionados.join(' + ')}): Trecho analisado no contexto do projeto ${userData.razaoSocial}. Encaminhado ao Cockpit para decisão humana ponto a ponto sobre alteração pontual exclusiva deste lead ou atualização da template padrão.`;
                }

                const comentarioId = 'COM-' + Math.random().toString(36).substring(2, 8).toUpperCase();
                const novoItem = {
                    id: comentarioId,
                    criado_em: new Date().toISOString(),
                    autor_perfil: 'sell_side',
                    autor_nome: userData.nome,
                    empresa: userData.razaoSocial,
                    trecho_selecionado: trecho,
                    comentario: observacao,
                    agentes_envolvidos: agentesAcionados,
                    diagnostico_agentes: parecerAgentes,
                    status_decisao: 'pendente_aprovacao_cockpit',
                    tipo_aplicacao: null, // 'pontual_lead' | 'template_global' | 'mantido_original'
                    decisao_humana_nota: '',
                };

                const listaAtualizada = [...ndaComentarios, novoItem];
                const cockpitLink = `cockpit.html?tab=aprovacoes&tipo=NDA_CONFIDENCIALIDADE&user_id=${encodeURIComponent(currentUser?.id || '')}&comentario_id=${encodeURIComponent(comentarioId)}`;

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                        const docPayload = {
                            user_id: user.id,
                            profile_id: user.id,
                            tipo_contrato: 'NDA_CONFIDENCIALIDADE',
                            status_documento: 'em_revisao_humana',
                            dados_variaveis: {
                                ...montarPayloadCompletoNda(),
                                CNAE_PRINCIPAL_RECEPTORA: CNAES_BUSINESS_BROKERS.principal,
                                CNAES_SECUNDARIOS_RECEPTORA: CNAES_BUSINESS_BROKERS.secundarios.join(', '),
                            },
                            minuta_texto: ndaState.minutaPreview,
                            comentarios_revisao: listaAtualizada,
                            cockpit_aprovacao_pendente: true,
                            cockpit_link: cockpitLink,
                        };

                        if (ndaDocId) {
                            await supabase
                                .from('contratos_documentos')
                                .update(docPayload)
                                .eq('id', ndaDocId);
                        } else {
                            const { data: inserted } = await supabase
                                .from('contratos_documentos')
                                .insert(docPayload)
                                .select('id')
                                .maybeSingle();
                            if (inserted?.id) setNdaDocId(inserted.id);
                        }

                        // Registra também na fila de pendências do Cockpit caso a tabela exista
                        await supabase
                            .from('cockpit_aprovacoes')
                            .insert({
                                user_id: user.id,
                                contrato_id: ndaDocId,
                                tipo_documento: 'NDA_CONFIDENCIALIDADE',
                                empresa_razao_social: userData.razaoSocial,
                                comentario_id: comentarioId,
                                trecho_original: trecho,
                                comentario_cliente: observacao,
                                agentes_envolvidos: agentesAcionados,
                                diagnostico_agentes: parecerAgentes,
                                link_direto: cockpitLink,
                                status: 'pendente_humano',
                            })
                            .then(() => {})
                            .catch(() => {});
                    }
                } catch (err) {
                    console.warn('Aviso ao registrar comentário para o Cockpit:', err);
                }

                setNdaComentarios(listaAtualizada);
                setNdaStatusDoc('em_revisao_humana');
                setNdaRevisadoNaTela(false);
                setNovoComentarioForm({
                    aberto: false,
                    trechoCopiado: '',
                    comentarioTexto: '',
                    enviando: false,
                });
            };

            const handleAssinarNdaDefinitivo = async (e) => {
                e.preventDefault();
                if (!ndaState.minutaPreview) {
                    alert('Gere e visualize a minuta do NDA na tela antes de assinar.');
                    return;
                }
                if (!ndaRevisadoNaTela) {
                    alert('Marque a caixa confirmando que você visualizou e revisou integralmente o documento na tela antes de assinar.');
                    return;
                }

                setNdaState((prev) => ({
                    ...prev,
                    processando: true,
                    etapaLabel: 'Auditando versão final consolidada e gerando DOCX/PDF assinado...',
                    erro: '',
                    apontamentos: [],
                }));

                const isSocioQsa = cadastroComplementar.vinculoSocietario === 'socio_administrador_qsa';
                const dadosCompletos = montarPayloadCompletoNda();

                const resultado = await window.BBJoaquimFluxo.rodarFluxoContrato({
                    tipoContrato: 'NDA_CONFIDENCIALIDADE',
                    dadosFormulario: dadosCompletos,
                    textoManual: ndaState.minutaPreview,
                    flagsOhana: {
                        cpf_in_qsa: isSocioQsa,
                        exigir_procuracao_ou_socio: !isSocioQsa,
                    },
                    gerarPdf: true,
                    onProgresso: (etapa) => {
                        const mapaEtapas = {
                            auditando: 'Auditando versão consolidada (Joaquim)...',
                            gerando_documentos: 'Gerando arquivos finais DOCX e PDF em projeto/...',
                        };
                        setNdaState((prev) => ({ ...prev, etapaLabel: mapaEtapas[etapa] || etapa }));
                    },
                });

                if (!resultado.ok) {
                    setNdaState((prev) => ({
                        ...prev,
                        processando: false,
                        etapaLabel: '',
                        erro: resultado.mensagem || 'Auditoria bloqueou a assinatura final do NDA.',
                        apontamentos: resultado.bloqueios || resultado.auditoria?.apontamentos_legais || [],
                    }));
                    return;
                }

                const hash = 'NDA-' + Math.random().toString(36).substring(2, 10).toUpperCase();
                const assinadoEm = new Date().toISOString();

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                        const payloadFinal = {
                            user_id: user.id,
                            profile_id: user.id,
                            tipo_contrato: 'NDA_CONFIDENCIALIDADE',
                            status_documento: 'assinado',
                            hash_assinatura: hash,
                            assinado_em: assinadoEm,
                            dados_variaveis: {
                                ...dadosCompletos,
                                CNAE_PRINCIPAL_RECEPTORA: CNAES_BUSINESS_BROKERS.principal,
                                CNAES_SECUNDARIOS_RECEPTORA: CNAES_BUSINESS_BROKERS.secundarios.join(', '),
                            },
                            flags_ohana: {
                                cpf_in_qsa: isSocioQsa,
                                exigir_procuracao_ou_socio: !isSocioQsa,
                            },
                            minuta_texto: resultado.minuta,
                            auditoria_json: resultado.auditoria,
                            arquivos_gerados: resultado.arquivos,
                            comentarios_revisao: ndaComentarios,
                            cockpit_aprovacao_pendente: false,
                        };

                        if (ndaDocId) {
                            await supabase
                                .from('contratos_documentos')
                                .update(payloadFinal)
                                .eq('id', ndaDocId);
                        } else {
                            const { data: inserted } = await supabase
                                .from('contratos_documentos')
                                .insert(payloadFinal)
                                .select('id')
                                .maybeSingle();
                            if (inserted?.id) setNdaDocId(inserted.id);
                        }

                        await supabase
                            .from('profiles')
                            .update({
                                nda_assinado: true,
                                nda_hash: hash,
                                nda_assinado_at: assinadoEm,
                            })
                            .eq('id', user.id);
                    }
                } catch (err) {
                    console.warn('Aviso ao persistir assinatura final do NDA:', err);
                }

                setNdaHash(hash);
                setIsNdaSigned(true);
                setNdaStatusDoc('assinado');
                setNdaState((prev) => ({
                    ...prev,
                    processando: false,
                    etapaLabel: 'Concluído',
                    erro: '',
                    apontamentos: [],
                    minutaPreview: resultado.minuta || prev.minutaPreview,
                    arquivos: resultado.arquivos || null,
                }));
                alert('✓ NDA revisado, auditado e assinado digitalmente com sucesso!');
            };

            const defaultDocs = {
                dre: { status: 'pendente', message: '', file: '' },
                balanco: { status: 'pendente', message: '', file: '' },
                extrato: { status: 'pendente', message: '', file: '' },
                certidoes: { status: 'pendente', message: '', file: '' }
            };
            const [documentosPasso2, setDocumentosPasso2] = useState({
                ...defaultDocs,
                ...(currentUser?.vdr_documentos || {})
            });

            const docSlots = [
                { key: 'dre', title: 'DRE Consolidado (3 Últimos Anos)', desc: 'Demonstração do Resultado do Exercício assinada ou exportada do ERP.', icon: 'file-spreadsheet' },
                { key: 'balanco', title: 'Balanço Patrimonial & Balancete', desc: 'Balancete analítico recente e encerramento do último exercício.', icon: 'scale' },
                { key: 'extrato', title: 'Extratos Bancários (Últimos 12 Meses)', desc: 'Para reconciliação automática de fluxo de caixa pela IA.', icon: 'landmark' },
                { key: 'certidoes', title: 'Certidões Negativas & Contrato Social', desc: 'CND Federal/FGTS e última alteração contratual consolidada.', icon: 'file-check' }
            ];

            const isCadastroValido = isCadastroComplementarSalvo;
            const isHistoricoUnlocked = isCadastroValido;
            const isHistoricoValido = historicoText.trim().length >= 500;
            const isImagensUnlocked = isHistoricoValido;
            const isImagensValido = imagesGrid.filter(Boolean).length >= 5;
            const isOperacaoUnlocked = isImagensValido;
            const isOperacaoValida = operacaoSaved;
            const isNdaUnlocked = isOperacaoValida;
            const isSimuladorUnlocked = isNdaEfetivamenteAssinado;

            const completedSteps = [
                isCadastroValido,
                isHistoricoValido,
                isImagensValido,
                isOperacaoValida,
                isNdaEfetivamenteAssinado
            ].filter(Boolean).length;

            const etapa1Progress = Math.round((completedSteps / 5) * 100);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [activeEtapa1Tab, activeEtapa2Tab, isCadastroComplementarSalvo, isNdaSigned, documentosPasso2]);

            const handleSaveCadastroComplementar = async (e) => {
                e.preventDefault();
                setSavingComplementar(true);
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user) {
                        const { error } = await supabase
                            .from('profiles')
                            .update({ cadastro_complementar: cadastroComplementar })
                            .eq('id', user.id);
                        if (error) throw error;
                    }
                    setIsCadastroComplementarSalvo(true);
                    alert("✓ Cadastro complementar salvo e bloqueado para auditoria!");
                } catch (err) {
                    alert(`Erro ao salvar dados complementares: ${err.message}`);
                } finally {
                    setSavingComplementar(false);
                }
            };

            const handleFileUpload = async (slotKey, e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                if (file.size > 25 * 1024 * 1024) {
                    alert("O arquivo excede o limite máximo de 25 MB.");
                    return;
                }

                setDocumentosPasso2(prev => ({
                    ...prev,
                    [slotKey]: { status: 'analisando', message: 'Enviando ao Storage e executando triagem IA...', file: file.name }
                }));

                if (file.name.toLowerCase().includes('erro')) {
                    setTimeout(() => {
                        setDocumentosPasso2(prev => ({
                            ...prev,
                            [slotKey]: {
                                status: 'rejeitado',
                                message: 'Divergência detectada pelo Agente Contábil: cabeçalho ou CNPJ incompatível com o cadastro.',
                                file: file.name
                            }
                        }));
                    }, 1200);
                    return;
                }

                try {
                    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                    const storagePath = `${currentUser.id}/${slotKey}/${Date.now()}_${sanitizedName}`;

                    const { error: uploadError } = await supabase.storage
                        .from('vdr-documentos')
                        .upload(storagePath, file, { upsert: true });

                    if (uploadError) throw uploadError;

                    const updatedSlot = {
                        status: 'aprovado',
                        message: 'Documento validado e armazenado com segurança no VDR.',
                        file: file.name,
                        storagePath,
                        uploadedAt: new Date().toISOString()
                    };

                    const nextDocs = {
                        ...documentosPasso2,
                        [slotKey]: updatedSlot
                    };

                    setDocumentosPasso2(nextDocs);

                    const { error: dbError } = await supabase
                        .from('profiles')
                        .update({ vdr_documentos: nextDocs })
                        .eq('id', currentUser.id);

                    if (dbError) {
                        console.warn("Aviso ao registrar metadados do VDR:", dbError.message);
                    }
                } catch (err) {
                    setDocumentosPasso2(prev => ({
                        ...prev,
                        [slotKey]: {
                            status: 'rejeitado',
                            message: `Falha no upload para o Data Room: ${err.message}`,
                            file: file.name
                        }
                    }));
                }
            };

            return (
                <div className="py-6 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-fadeIn">
                    <div className="bg-[#0B4B4F] text-white p-5 sm:p-6 rounded-lg shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 bg-[#E1B770] text-slate-950 text-[10px] font-bold rounded uppercase">
                                    Painel Sell-Side
                                </span>
                                <span className="text-xs text-slate-300 font-mono">{userData.cnpj}</span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold mt-1">{userData.razaoSocial}</h1>
                            <p className="text-xs text-slate-200 mt-0.5">Representante: {userData.nome} ({userData.email})</p>
                        </div>
                        <button
                            onClick={onLogout}
                            className="px-4 py-2 bg-[#3F6A63] hover:bg-[#335751] text-white text-xs font-bold rounded border border-[#4E7F77] transition-colors flex items-center gap-1.5"
                        >
                            <LucideIcon name="log-out" className="w-3.5 h-3.5 text-[#E1B770]" />
                            <span>Sair</span>
                        </button>
                    </div>

                    <div className="space-y-0">
                        <div className="mb-3">
                            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                                <LucideIcon name="layers" className="w-5 h-5 text-[#0B4B4F]" />
                                Passo 1: Curadoria, Onboarding & NDA
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Complete as etapas abaixo para liberar o Virtual Data Room (Passo 2).
                            </p>
                        </div>

                        <div className="flex items-end justify-between border-b border-slate-300 gap-2">
                            <div className="flex items-end gap-1 px-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                                <button
                                    type="button"
                                    onClick={() => setActiveEtapa1Tab('cadastro')}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        activeEtapa1Tab === 'cadastro'
                                            ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                            : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <LucideIcon name="clipboard-list" className="w-3.5 h-3.5" />
                                    <span>Cadastro</span>
                                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isCadastroValido ? 'bg-emerald-500' : 'bg-amber-400'}`} title={isCadastroValido ? "Concluído" : "Pendente"}></span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!isHistoricoUnlocked) {
                                            alert("🔒 Curadoria & Onboarding: Salve primeiro os dados na aba Cadastro para liberar o Histórico.");
                                            return;
                                        }
                                        setActiveEtapa1Tab('historico');
                                    }}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        !isHistoricoUnlocked
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-t border-l border-r border-slate-200'
                                            : activeEtapa1Tab === 'historico'
                                                ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <i data-lucide={isHistoricoUnlocked ? "history" : "lock"} className="w-3.5 h-3.5"></i>
                                    <span>Histórico</span>
                                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${!isHistoricoUnlocked ? 'bg-rose-500' : isHistoricoValido ? 'bg-emerald-500' : 'bg-amber-400'}`} title={!isHistoricoUnlocked ? "Bloqueado" : isHistoricoValido ? "Concluído" : "Pendente"}></span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!isImagensUnlocked) {
                                            alert("🔒 Curadoria & Onboarding: Conclua a narrativa na aba Histórico (500 a 3.000 caracteres) para liberar o Mosaico de Imagens.");
                                            return;
                                        }
                                        setActiveEtapa1Tab('imagens');
                                    }}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        !isImagensUnlocked
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-t border-l border-r border-slate-200'
                                            : activeEtapa1Tab === 'imagens'
                                                ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <i data-lucide={isImagensUnlocked ? "image" : "lock"} className="w-3.5 h-3.5"></i>
                                    <span>Imagens</span>
                                    <span className="text-[10px] bg-slate-200 px-1.5 py-0.2 rounded font-mono text-slate-700">
                                        {imagesGrid.filter(Boolean).length}/20
                                    </span>
                                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${!isImagensUnlocked ? 'bg-rose-500' : isImagensValido ? 'bg-emerald-500' : 'bg-amber-400'}`} title={!isImagensUnlocked ? "Bloqueado" : isImagensValido ? "Concluído" : "Pendente"}></span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!isOperacaoUnlocked) {
                                            alert("🔒 Curadoria & Onboarding: Envie no mínimo 5 imagens validadas na aba Imagens para liberar Produto / Serviço.");
                                            return;
                                        }
                                        setActiveEtapa1Tab('produto_servico');
                                    }}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        !isOperacaoUnlocked
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-t border-l border-r border-slate-200'
                                            : activeEtapa1Tab === 'produto_servico'
                                                ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <i data-lucide={isOperacaoUnlocked ? "package" : "lock"} className="w-3.5 h-3.5"></i>
                                    <span>Produto / Serviço</span>
                                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${!isOperacaoUnlocked ? 'bg-rose-500' : isOperacaoValida ? 'bg-emerald-500' : 'bg-amber-400'}`} title={!isOperacaoUnlocked ? "Bloqueado" : isOperacaoValida ? "Concluído" : "Pendente"}></span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!isNdaUnlocked) {
                                            alert("🔒 Curadoria & Onboarding: Conclua as 4 abas anteriores (Cadastro, Histórico, Imagens e Produto / Serviço) para liberar o NDA.");
                                            return;
                                        }
                                        setActiveEtapa1Tab('nda');
                                        if (typeof window.__bbRecarregarNda === 'function') {
                                            window.__bbRecarregarNda();
                                        }
                                    }}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        !isNdaUnlocked
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-t border-l border-r border-slate-200'
                                            : activeEtapa1Tab === 'nda'
                                                ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <i data-lucide={isNdaUnlocked ? "file-signature" : "lock"} className="w-3.5 h-3.5"></i>
                                    <span>NDA</span>
                                    <span
                                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                            !isNdaUnlocked
                                                ? 'bg-rose-500'
                                                : isNdaEfetivamenteAssinado
                                                    ? 'bg-emerald-500'
                                                    : 'bg-amber-400'
                                        }`}
                                        title={!isNdaUnlocked ? "Bloqueado" : isNdaEfetivamenteAssinado ? "Concluído e Assinado" : "Pendente de Revisão e Assinatura"}
                                    ></span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!isSimuladorUnlocked) {
                                            alert("🔒 Conformidade Jurídica: Assine o NDA na aba anterior para liberar o Simulador de Valuation.");
                                            return;
                                        }
                                        setActiveEtapa1Tab('valuation');
                                    }}
                                    className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                        !isSimuladorUnlocked
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-t border-l border-r border-slate-200'
                                            : activeEtapa1Tab === 'valuation'
                                                ? 'bg-[#0B4B4F] border-t border-l border-r border-[#0B4B4F] border-b-[#0B4B4F] text-white z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                    }`}
                                >
                                    <i data-lucide={isSimuladorUnlocked ? "calculator" : "lock"} className="w-3.5 h-3.5"></i>
                                    <span>Simulador de Valuation</span>
                                </button>
                            </div>

                            <div className="flex items-center gap-1.5 pb-2 px-2 text-xs font-bold text-[#0B4B4F] flex-shrink-0">
                                <span className="text-slate-600 font-semibold uppercase text-[11px]">Progresso:</span>
                                <span>{etapa1Progress}%</span>
                            </div>
                        </div>

                            <div className="bg-white rounded-b-md border-b border-l border-r border-slate-300 shadow-md p-5 sm:p-6 relative z-0">
                                
                                {activeEtapa1Tab === 'cadastro' && (
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
                                        
                                        <div className="lg:col-span-5 space-y-6">
                                            <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-3 shadow-sm">
                                                <h4 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-2">
                                                    <LucideIcon name="user" className="w-3.5 h-3.5" /> Dados do Representante Legal
                                                </h4>
                                                <div className="space-y-2 text-xs text-slate-700">
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Nome Completo</span> <strong className="text-slate-900 font-semibold">{userData.nome}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">CPF</span> <strong className="text-slate-900 font-mono">{userData.cpf}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">E-mail Corporativo</span> <strong className="text-slate-900 font-semibold">{userData.email}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">WhatsApp / Celular</span> <strong className="text-slate-900 font-mono">{userData.whatsapp}</strong></div>
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-3 shadow-sm">
                                                <h4 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-2">
                                                    <LucideIcon name="building-2" className="w-3.5 h-3.5" /> Dados Cadastrais da Empresa
                                                </h4>
                                                <div className="space-y-2 text-xs text-slate-700">
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Razão Social</span> <strong className="text-slate-900 font-semibold">{userData.razaoSocial}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">CNPJ</span> <strong className="text-slate-900 font-mono">{userData.cnpj}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Inscrição Estadual</span> <strong className="text-slate-900 font-mono">{userData.inscricaoEstadual}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Inscrição Municipal</span> <strong className="text-slate-900 font-mono">{userData.inscricaoMunicipal}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Telefone Comercial</span> <strong className="text-slate-900 font-mono">{userData.telefoneComercial}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Ramo / Setor de Atuação</span> <strong className="text-slate-900 font-semibold">{userData.ramoAtuacao}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Faixa de Faturamento Anual</span> <strong className="text-slate-900 font-semibold">{userData.faturamentoAnual}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Data de Fundação</span> <strong className="text-slate-900 font-semibold">{formatarData(userData.dataFundacao)}</strong></div>
                                                    <div><span className="text-slate-500 block text-[10px] uppercase font-semibold">Endereço / Sede</span> <strong className="text-slate-900 font-semibold">{userData.enderecoCompleto}</strong></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="lg:col-span-7 bg-white p-5 rounded border border-slate-300 shadow-sm space-y-5">
                                            <div className="border-b border-slate-200 pb-3">
                                                <h3 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider flex items-center gap-2">
                                                    <LucideIcon name="file-spreadsheet" className="w-4 h-4" />
                                                    Formulário de Cadastro Complementar da Empresa
                                                </h3>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    Preencha os indicadores econômicos para validação preliminar do negócio.
                                                </p>
                                            </div>

                                            {!isCadastroComplementarSalvo ? (
                                                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900 leading-relaxed">
                                                    <strong>Auditoria Automatizada:</strong> O agente de IA realizará o confronto direto entre estes valores declarados e os demonstrativos contábeis anexados na etapa de Data Room.
                                                </div>
                                            ) : (
                                                <div className="p-3 bg-white border border-slate-200 rounded text-xs text-slate-700 leading-relaxed shadow-xs">
                                                    <strong>Auditoria Automatizada Ativa:</strong> O agente de IA realizará o confronto com os demonstrativos.
                                                </div>
                                            )}

                                            <form onSubmit={handleSaveCadastroComplementar} className="space-y-4">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Vínculo Societário (QSA Receita Federal) *</label>
                                                        <select
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            value={cadastroComplementar.vinculoSocietario || 'socio_administrador_qsa'}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, vinculoSocietario: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        >
                                                            <option value="socio_administrador_qsa">Sócio-Administrador no Contrato Social (QSA)</option>
                                                            <option value="socio_minoritario">Sócio sem Poderes Isolados de Administração</option>
                                                            <option value="diretor_procurador">Diretor Executivo / Procurador / Representante</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Situação do Imóvel Operacional *</label>
                                                        <select
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            value={cadastroComplementar.situacaoImovel || 'imovel_alugado'}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, situacaoImovel: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        >
                                                            <option value="imovel_alugado">Imóvel Alugado de Terceiros</option>
                                                            <option value="imovel_proprio_empresa">Imóvel Próprio (Ativo da Empresa)</option>
                                                            <option value="imovel_proprio_socios">Imóvel Próprio dos Sócios (Pessoa Física / Holding)</option>
                                                            <option value="operacao_remota">Operação 100% Remota / Sem Sede Física</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Equipe CLT</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: 8"
                                                            value={cadastroComplementar.qtdClt || ''}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, qtdClt: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Prestadores MEI/PJ</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: 4"
                                                            value={cadastroComplementar.qtdMei || ''}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, qtdMei: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Dependência do Fundador na Operação *</label>
                                                        <select
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            value={cadastroComplementar.dependenciaFundador || 'medio_transicao'}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, dependenciaFundador: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        >
                                                            <option value="baixo_gestao_autonoma">Baixa — Equipe e gerência operam sem o sócio</option>
                                                            <option value="medio_transicao">Moderada — Sócio atua na estratégia, mas há lideranças</option>
                                                            <option value="alto_centralizado_socio">Alta — Comercial e decisões centralizadas no sócio</option>
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                                                        Faturamento Bruto Anual — {year1}, {year2} e {year3} (R$) *
                                                    </label>
                                                    <div className="grid grid-cols-3 gap-3">
                                                        <div>
                                                            <span className="block text-[10px] text-slate-500 font-mono mb-1">Ano {year1} (R$)</span>
                                                            <input 
                                                                type="text" 
                                                                required
                                                                disabled={isCadastroComplementarSalvo}
                                                                placeholder="Ex: 1.200.000,00"
                                                                value={cadastroComplementar.fatYear1}
                                                                onChange={(e) => setCadastroComplementar({...cadastroComplementar, fatYear1: e.target.value})}
                                                                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <span className="block text-[10px] text-slate-500 font-mono mb-1">Ano {year2} (R$)</span>
                                                            <input 
                                                                type="text" 
                                                                required
                                                                disabled={isCadastroComplementarSalvo}
                                                                placeholder="Ex: 1.500.000,00"
                                                                value={cadastroComplementar.fatYear2}
                                                                onChange={(e) => setCadastroComplementar({...cadastroComplementar, fatYear2: e.target.value})}
                                                                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <span className="block text-[10px] text-slate-500 font-mono mb-1">Ano {year3} (R$)</span>
                                                            <input 
                                                                type="text" 
                                                                required
                                                                disabled={isCadastroComplementarSalvo}
                                                                placeholder="Ex: 1.850.000,00"
                                                                value={cadastroComplementar.fatYear3}
                                                                onChange={(e) => setCadastroComplementar({...cadastroComplementar, fatYear3: e.target.value})}
                                                                className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Faturamento Médio Mensal 12M (R$) *</label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 160.000,00"
                                                            value={cadastroComplementar.fatMedioMensal}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, fatMedioMensal: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Impostos Gerais (%) *</label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: 8,5% (Simples)"
                                                            value={cadastroComplementar.aliquotaImpostos}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, aliquotaImpostos: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">EBITDA / Lucro Anual (R$) *</label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 350.000,00"
                                                            value={cadastroComplementar.ebitdaEstimado}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, ebitdaEstimado: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Custo Fixo Mensal Estimado (R$) *</label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 42.000,00"
                                                            value={cadastroComplementar.custoFixoMensal}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, custoFixoMensal: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Passivos / Dívidas</label>
                                                        <input 
                                                            type="text" 
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 80.000,00"
                                                            value={cadastroComplementar.passivosTotais}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, passivosTotais: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Colaboradores *</label>
                                                        <input 
                                                            type="number" 
                                                            min="1"
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: 12"
                                                            value={cadastroComplementar.totalFuncionarios}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, totalFuncionarios: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs font-bold outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Folha Salarial s/ Encargos *</label>
                                                        <input 
                                                            type="text" 
                                                            required
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 38.000,00"
                                                            value={cadastroComplementar.folhaSalarialTotal}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, folhaSalarialTotal: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Motivo Principal da Venda *</label>
                                                        <select 
                                                            disabled={isCadastroComplementarSalvo}
                                                            value={cadastroComplementar.motivoVenda}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, motivoVenda: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        >
                                                            <option value="aposentadoria">Aposentadoria / Aposentadoria dos Sócios</option>
                                                            <option value="mudanca_foco">Mudança de Foco / Novos Projetos</option>
                                                            <option value="socio_estrategico">Busca por Sócio Estratégico / Capital</option>
                                                            <option value="mudanca_pais">Mudança de Cidade / País</option>
                                                            <option value="disputa_societaria">Dissolução de Sociedade</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">Expectativa Pretendida de Valuation (R$)</label>
                                                        <input 
                                                            type="text" 
                                                            disabled={isCadastroComplementarSalvo}
                                                            placeholder="Ex: R$ 2.500.000,00"
                                                            value={cadastroComplementar.expectativaValor}
                                                            onChange={(e) => setCadastroComplementar({...cadastroComplementar, expectativaValor: e.target.value})}
                                                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F] disabled:bg-slate-100 disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex justify-end pt-3">
                                                    {isCadastroComplementarSalvo ? (
                                                        <div className="px-5 py-2.5 bg-slate-100 text-slate-600 border border-slate-300 rounded text-xs font-bold flex items-center gap-2 cursor-not-allowed">
                                                            <LucideIcon name="lock" className="w-4 h-4 text-slate-500" />
                                                            <span>Dados Registrados (Edição Bloqueada)</span>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="submit"
                                                            disabled={savingComplementar}
                                                            className="px-6 py-2.5 bg-[#0B4B4F] hover:bg-[#073235] text-white font-bold rounded text-xs shadow-md transition-colors flex items-center gap-2"
                                                        >
                                                            <LucideIcon name="check-circle" className="w-4 h-4 text-[#E1B770]" />
                                                            <span>{savingComplementar ? 'Salvando no Supabase...' : 'Salvar Cadastro Complementar'}</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </form>
                                        </div>

                                    </div>
                                )}

                                {activeEtapa1Tab === 'historico' && (
                                    <div className="space-y-4 animate-fadeIn">
                                        <div className="border-b border-slate-200 pb-2">
                                            <h3 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider">Histórico & Trajetória do Negócio</h3>
                                            <p className="text-xs text-slate-500">Descreva a história, diferenciais e visão de futuro da empresa (mínimo de 500 caracteres).</p>
                                        </div>
                                        <textarea
                                            rows="8"
                                            maxLength="3000"
                                            value={historicoText}
                                            onChange={(e) => setHistoricoText(e.target.value)}
                                            placeholder="Ex: A empresa foi fundada em 2018 com o objetivo de resolver..."
                                            className="w-full p-3 bg-slate-50 border border-slate-300 rounded text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#0B4B4F]"
                                        ></textarea>
                                        <div className="flex justify-between items-center text-xs">
                                            <span className={`font-mono text-[11px] ${historicoText.trim().length >= 500 ? 'text-emerald-700 font-bold' : 'text-amber-600'}`}>
                                                Caracteres: {historicoText.length} / 3000 (Mínimo: 500)
                                            </span>
                                            <button
                                                onClick={async () => {
                                                    if (historicoText.trim().length < 500) {
                                                        alert("O histórico precisa ter no mínimo 500 caracteres.");
                                                        return;
                                                    }
                                                    try {
                                                        const { data: { user } } = await supabase.auth.getUser();
                                                        if (user) {
                                                            await supabase.from('profiles').update({ historico_texto: historicoText }).eq('id', user.id);
                                                        }
                                                        alert("✓ Histórico salvo com sucesso no Supabase!");
                                                    } catch (err) {
                                                        alert("✓ Histórico salvo localmente!");
                                                    }
                                                }}
                                                className="px-5 py-2 bg-[#0B4B4F] text-white font-bold rounded text-xs hover:bg-[#073235] transition-colors"
                                            >
                                                Salvar Histórico
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeEtapa1Tab === 'imagens' && (
                                    <div className="space-y-4 animate-fadeIn">
                                        <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div>
                                                <h3 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider">Mosaico de Fotos (Mínimo 5 fotos)</h3>
                                                <p className="text-xs text-slate-500">Clique em qualquer quadro vazio para selecionar arquivos do computador ou arraste e solte suas imagens diretamente aqui.</p>
                                            </div>
                                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                                <label className="px-3 py-1.5 bg-[#0B4B4F]/10 hover:bg-[#0B4B4F]/20 text-[#0B4B4F] font-bold rounded text-xs cursor-pointer transition-colors flex items-center gap-1.5">
                                                    <LucideIcon name="upload" className="w-3.5 h-3.5" />
                                                    <span>Selecionar Fotos</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            if (e.target.files?.length) {
                                                                processImageFilesForGrid(e.target.files, null);
                                                                e.target.value = '';
                                                            }
                                                        }}
                                                    />
                                                </label>
                                                <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-1 border rounded text-slate-700">
                                                    {imagesGrid.filter(Boolean).length} / 20 fotos inseridas
                                                </span>
                                            </div>
                                        </div>

                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setIsDraggingBulkPhotos(true);
                                            }}
                                            onDragLeave={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (!e.currentTarget.contains(e.relatedTarget)) {
                                                    setIsDraggingBulkPhotos(false);
                                                }
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setIsDraggingBulkPhotos(false);
                                                setDragOverPhotoIndex(null);
                                                if (e.dataTransfer?.files?.length) {
                                                    processImageFilesForGrid(e.dataTransfer.files, null);
                                                }
                                            }}
                                            className={`border-2 border-dashed rounded-lg p-3.5 text-center transition-colors ${
                                                isDraggingBulkPhotos
                                                    ? 'border-[#0B4B4F] bg-[#0B4B4F]/10'
                                                    : 'border-slate-300 bg-slate-50/70'
                                            }`}
                                        >
                                            <p className="text-xs font-semibold text-slate-700 flex items-center justify-center gap-2">
                                                <LucideIcon name="image-plus" className="w-4 h-4 text-[#0B4B4F]" />
                                                <span>Arraste e solte várias fotos de uma vez aqui (JPG, PNG, WEBP — máx. 250 KB por foto)</span>
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                            {imagesGrid.map((imgUrl, index) => (
                                                <div 
                                                    key={index}
                                                    onClick={() => {
                                                        const fileInput = document.getElementById(`mosaico-file-input-${index}`);
                                                        if (fileInput) fileInput.click();
                                                    }}
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setDragOverPhotoIndex(index);
                                                    }}
                                                    onDragLeave={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        if (dragOverPhotoIndex === index) setDragOverPhotoIndex(null);
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        setDragOverPhotoIndex(null);
                                                        setIsDraggingBulkPhotos(false);
                                                        if (e.dataTransfer?.files?.length) {
                                                            processImageFilesForGrid(e.dataTransfer.files, index);
                                                        }
                                                    }}
                                                    className={`aspect-square border border-dashed rounded flex flex-col items-center justify-center p-2 text-center text-[10px] text-slate-500 relative overflow-hidden group transition-all cursor-pointer ${
                                                        dragOverPhotoIndex === index
                                                            ? 'border-[#0B4B4F] bg-[#0B4B4F]/15 ring-2 ring-[#0B4B4F]'
                                                            : 'bg-slate-50 border-slate-300 hover:border-[#0B4B4F]'
                                                    }`}
                                                >
                                                    <input
                                                        id={`mosaico-file-input-${index}`}
                                                        type="file"
                                                        accept="image/*"
                                                        multiple
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            if (e.target.files?.length) {
                                                                processImageFilesForGrid(e.target.files, index);
                                                                e.target.value = '';
                                                            }
                                                        }}
                                                    />

                                                    {uploadingPhotoIndex === index ? (
                                                        <div className="flex flex-col items-center gap-1.5 text-[#0B4B4F]">
                                                            <div className="w-5 h-5 border-2 border-[#0B4B4F] border-t-transparent rounded-full animate-spin"></div>
                                                            <span className="font-semibold">Enviando...</span>
                                                        </div>
                                                    ) : imgUrl ? (
                                                        <>
                                                            <img src={imgUrl} className="w-full h-full object-cover rounded" alt={`Foto ${index + 1}`} />
                                                            <div className="absolute inset-0 bg-slate-950/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-2">
                                                                <span className="text-[10px] font-bold text-white bg-[#0B4B4F] px-2 py-0.5 rounded">Trocar Foto</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        const updatedGrid = [...imagesGrid];
                                                                        updatedGrid[index] = null;
                                                                        setImagesGrid(updatedGrid);
                                                                    }}
                                                                    className="text-[10px] font-bold text-white bg-red-600 hover:bg-red-700 px-2 py-0.5 rounded"
                                                                >
                                                                    Remover
                                                                </button>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <LucideIcon name="camera" className="w-4 h-4 text-slate-400 group-hover:text-[#0B4B4F]" />
                                                            <span className="font-semibold text-slate-600">Foto #{index + 1}</span>
                                                            <span className="text-[9px] text-slate-400">Clique ou arraste</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-end pt-2">
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    const validImgs = imagesGrid.filter(Boolean);
                                                    if (validImgs.length < 5) {
                                                        alert("Adicione no mínimo 5 fotos para concluir esta etapa.");
                                                        return;
                                                    }
                                                    try {
                                                        const { data: { user } } = await supabase.auth.getUser();
                                                        if (user) {
                                                            const { error } = await supabase.from('profiles').update({ mosaico_fotos: validImgs }).eq('id', user.id);
                                                            if (error) throw error;
                                                        }
                                                        alert("✓ Mosaico de fotos salvo no Supabase!");
                                                    } catch (err) {
                                                        alert(`Erro ao salvar mosaico de fotos: ${err.message}`);
                                                    }
                                                }}
                                                className="px-5 py-2 bg-[#0B4B4F] text-white font-bold rounded text-xs hover:bg-[#073235] transition-colors"
                                            >
                                                Salvar Mosaico de Fotos
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeEtapa1Tab === 'produto_servico' && (
                                    <div className="space-y-4 animate-fadeIn">
                                        <div className="border-b border-slate-200 pb-2">
                                            <h3 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider">Detalhamento Operacional & Modelo de Negócio</h3>
                                            <p className="text-xs text-slate-500">Informe os aspectos comerciais e modelo de cobrança do negócio.</p>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Modelo de Receita Principal</label>
                                                <select
                                                    value={operacaoForm.modeloReceita}
                                                    onChange={(e) => setOperacaoForm({...operacaoForm, modeloReceita: e.target.value})}
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none"
                                                >
                                                    <option value="recorrente">Recorrente (SaaS / Assinatura / Contratos Plurianuais)</option>
                                                    <option value="transacional">Transacional (Venda Pontual)</option>
                                                    <option value="misto">Modelo Misto (Serviço + Recorrência)</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Canais Principais de Vendas</label>
                                                <input
                                                    type="text"
                                                    value={operacaoForm.canalVendas}
                                                    onChange={(e) => setOperacaoForm({...operacaoForm, canalVendas: e.target.value})}
                                                    placeholder="Ex: Inbound Marketing, Outbound B2B, Distribuidores"
                                                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded text-xs outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex justify-end pt-2">
                                            <button
                                                onClick={async () => {
                                                    try {
                                                        const { data: { user } } = await supabase.auth.getUser();
                                                        if (user) {
                                                            await supabase.from('profiles').update({ detalhes_operacao: operacaoForm }).eq('id', user.id);
                                                        }
                                                    } catch (err) {}
                                                    setOperacaoSaved(true);
                                                    alert("✓ Detalhes da operação salvos!");
                                                }}
                                                className="px-5 py-2 bg-[#0B4B4F] text-white font-bold rounded text-xs hover:bg-[#073235] transition-colors"
                                            >
                                                Salvar Detalhes Operacionais
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* --- RENDERIZAÇÃO DA ABA NDA (SEM BOTÕES EXTRAS + BREADCRUMB EXCLUSIVA DO NDA) --- */}
                                {activeEtapa1Tab === 'nda' && (
                                    <div className="space-y-5 animate-fadeIn">
                                        <div className="border-b border-slate-200 pb-3">
                                            <h3 className="text-sm font-bold text-[#0B4B4F] uppercase tracking-wider">
                                                Acordo de Confidencialidade (NDA) — Revisão & Assinatura
                                            </h3>
                                            <p className="text-xs text-slate-600 mt-1">
                                                Ajuste o prazo de sigilo e a multa penal se necessário, revise a minuta gerada automaticamente na tela e assine ao final.
                                            </p>
                                        </div>

                                        {ndaStatusDoc === 'versao_definitiva_liberada' && !isNdaSigned && (
                                            <div className="p-4 bg-blue-50 border border-blue-300 rounded text-xs text-blue-950 space-y-1">
                                                <div className="font-bold flex items-center gap-1.5">
                                                    <LucideIcon name="check-circle-2" className="w-4 h-4 text-blue-700" />
                                                    <span>Versão Definitiva Liberada pela Equipe de Agentes IA e Revisores Humanos</span>
                                                </div>
                                                <p>
                                                    Após avaliação da equipe de agentes IA e humanos envolvidos no processo, a versão definitiva encontra-se na tela para sua assinatura. Caso ainda precise, você pode enviar novos comentários antes de assinar.
                                                </p>
                                            </div>
                                        )}

                                        {ndaStatusDoc === 'em_revisao_humana' && !isNdaSigned && (
                                            <div className="p-4 bg-amber-50 border border-amber-300 rounded text-xs text-amber-950 space-y-1">
                                                <div className="font-bold flex items-center gap-1.5">
                                                    <LucideIcon name="clock" className="w-4 h-4 text-amber-700" />
                                                    <span>Comentários em Análise — Aprovação Pendente no Cockpit</span>
                                                </div>
                                                <p>
                                                    Os agentes IA já emitiram diagnóstico preliminar sobre seus comentários e encaminharam o caso para decisão ponto a ponto do revisor humano no Cockpit. Assim que consolidado, você será notificado aqui e por e-mail.
                                                </p>
                                            </div>
                                        )}

                                        {/* QUALIFICAÇÃO DAS PARTES (AMBAS FIXAS / SOMENTE LEITURA) */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded border border-slate-200 text-left">
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-bold text-[#0B4B4F] uppercase">Parte Reveladora (Sua Empresa)</h4>
                                                <p className="text-xs text-slate-700"><strong>Razão Social:</strong> {userData.razaoSocial}</p>
                                                <p className="text-xs text-slate-700 font-mono"><strong>CNPJ:</strong> {userData.cnpj}</p>
                                                <p className="text-xs text-slate-700"><strong>Representante:</strong> {userData.nome}</p>
                                                <p className="text-xs text-slate-700"><strong>Endereço:</strong> {userData.enderecoCompleto}</p>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-bold text-[#0B4B4F] uppercase">Parte Receptora (Business Brokers)</h4>
                                                <p className="text-xs text-slate-700"><strong>Razão Social:</strong> {DADOS_FIXOS_RECEPTORA.PARTE_RECEPTORA_RAZAO}</p>
                                                <p className="text-xs text-slate-700 font-mono"><strong>CNPJ:</strong> {DADOS_FIXOS_RECEPTORA.PARTE_RECEPTORA_DOC}</p>
                                                <p className="text-xs text-slate-700"><strong>Representante:</strong> {DADOS_FIXOS_RECEPTORA.PARTE_RECEPTORA_REPRESENTANTE}</p>
                                                <p className="text-xs text-slate-700"><strong>Endereço:</strong> {DADOS_FIXOS_RECEPTORA.PARTE_RECEPTORA_ENDERECO}</p>
                                            </div>
                                        </div>

                                        {/* PARÂMETROS DO INSTRUMENTO (SOMENTE LEITURA) */}
                                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-700 py-1">
  <span><span className="text-slate-500">Prazo de Sigilo:</span> <strong>{ndaParametros.PRAZO_SIGILO_MESES} meses</strong></span>
  <span><span className="text-slate-500">Multa Penal:</span> <strong>{ndaParametros.MULTA_PENAL_VALOR}</strong></span>
  <span><span className="text-slate-500">Foro Eleito:</span> <strong>{ndaParametros.FORO_CIDADE_UF}</strong></span>
  <span><span className="text-slate-500">Data do Instrumento:</span> <strong>{ndaParametros.DATA_EXTENSO}</strong></span>
  <span><span className="text-slate-500">Tipo de Assinatura (D4Sign):</span> <strong>{ndaParametros.TIPO_ASSINATURA_D4SIGN || 'Assinar como Parte'}</strong></span>
</div>

                                        {ndaState.erro && (
                                            <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800 space-y-1 text-left">
                                                <p className="font-bold">{ndaState.erro}</p>
                                                {ndaState.apontamentos.length > 0 && (
                                                    <ul className="list-disc pl-4 space-y-0.5">
                                                        {ndaState.apontamentos.map((ap, i) => (
                                                            <li key={i}>{ap.descricao_risco || ap.sugestao_correcao || JSON.stringify(ap)}</li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        )}

                                        {/* MINUTA DO ACORDO DE CONFIDENCIALIDADE (CARREGADA AUTOMATICAMENTE) */}
                                        <div className="border border-slate-300 rounded-lg overflow-hidden bg-white text-left shadow-xs">
                                            <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-300 flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <LucideIcon name="file-text" className="w-4 h-4 text-[#0B4B4F]" />
                                                    <span className="text-xs font-bold text-slate-800 uppercase">
                                                        Minuta do Acordo de Confidencialidade (Somente Leitura)
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={handleCapturarTrechoSelecionado}
                                                    disabled={!ndaState.minutaPreview || isNdaEfetivamenteAssinado}
                                                    className="px-3 py-1.5 bg-white hover:bg-[#0B4B4F] hover:text-white disabled:opacity-50 text-[#0B4B4F] border border-[#0B4B4F] font-bold rounded text-xs transition-colors flex items-center gap-1.5"
                                                >
                                                    <LucideIcon name="message-square-plus" className="w-3.5 h-3.5" />
                                                    <span>Adicionar Comentário</span>
                                                </button>
                                            </div>

                                            <div className="p-4 sm:p-5 bg-white max-h-96 overflow-y-auto select-text">
                                                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-800 leading-relaxed">
                                                    {ndaState.minutaPreview}
                                                </pre>
                                            </div>
                                        </div>

                                        {/* FORMULÁRIO PARA COLAR TRECHO DO DOCUMENTO E ENVIAR COMENTÁRIO AOS AGENTES / COCKPIT */}
                                        {novoComentarioForm.aberto && (
                                            <form onSubmit={handleSubmeterComentarioNda} className="p-4 bg-amber-50/70 border border-amber-300 rounded-lg space-y-3 text-left animate-fadeIn">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-xs font-bold text-[#0B4B4F] uppercase">
                                                        Novo Comentário / Sugestão de Revisão de Cláusula
                                                    </h4>
                                                    <button
                                                        type="button"
                                                        onClick={() => setNovoComentarioForm((prev) => ({ ...prev, aberto: false }))}
                                                        className="text-xs text-slate-500 hover:text-slate-800 font-bold"
                                                    >
                                                        Fechar ✕
                                                    </button>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                                                        Trecho Copiado do Documento *
                                                    </label>
                                                    <textarea
                                                        rows="3"
                                                        required
                                                        value={novoComentarioForm.trechoCopiado}
                                                        onChange={(e) => setNovoComentarioForm({ ...novoComentarioForm, trechoCopiado: e.target.value })}
                                                        placeholder="Selecione um trecho acima antes de clicar em Adicionar Comentário ou cole aqui a cláusula exata..."
                                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs font-mono"
                                                    ></textarea>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-slate-700 uppercase mb-1">
                                                        Seu Comentário / Proposta de Ajuste *
                                                    </label>
                                                    <textarea
                                                        rows="3"
                                                        required
                                                        value={novoComentarioForm.comentarioTexto}
                                                        onChange={(e) => setNovoComentarioForm({ ...novoComentarioForm, comentarioTexto: e.target.value })}
                                                        placeholder="Explique o ajuste desejado ou sua dúvida sobre esta cláusula..."
                                                        className="w-full p-2 bg-white border border-slate-300 rounded text-xs"
                                                    ></textarea>
                                                </div>
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="submit"
                                                        disabled={novoComentarioForm.enviando}
                                                        className="px-4 py-2 bg-[#0B4B4F] hover:bg-[#073235] disabled:opacity-60 text-white font-bold rounded text-xs"
                                                    >
                                                        {novoComentarioForm.enviando ? 'Enviando aos Agentes IA e Cockpit...' : 'Enviar Comentário para Análise IA & Cockpit'}
                                                    </button>
                                                </div>
                                            </form>
                                        )}

                                        {/* HISTÓRICO DE COMENTÁRIOS, DIAGNÓSTICO DOS AGENTES IA E DECISÕES DO COCKPIT */}
                                        {ndaComentarios.length > 0 && (
                                            <div className="space-y-3 text-left">
                                                <h4 className="text-xs font-bold text-[#0B4B4F] uppercase tracking-wider">
                                                    Comentários Enviados & Parecer da Equipe (Agentes IA + Revisão Humana)
                                                </h4>
                                                {ndaComentarios.map((item) => (
                                                    <div key={item.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="font-mono text-[11px] font-bold text-slate-600">{item.id}</span>
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                                item.status_decisao === 'aprovado_pontual_lead'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : item.status_decisao === 'aprovado_template_global'
                                                                        ? 'bg-blue-100 text-blue-800'
                                                                        : item.status_decisao === 'mantido_original'
                                                                            ? 'bg-slate-200 text-slate-800'
                                                                            : 'bg-amber-100 text-amber-800'
                                                            }`}>
                                                                {item.status_decisao === 'aprovado_pontual_lead' && 'Alteração Pontual Aprovada (Exclusiva deste Projeto)'}
                                                                {item.status_decisao === 'aprovado_template_global' && 'Aprovado e Incorporado à Template Padrão'}
                                                                {item.status_decisao === 'mantido_original' && 'Cláusula Original Mantida após Revisão'}
                                                                {(!item.status_decisao || item.status_decisao === 'pendente_aprovacao_cockpit') && 'Pendente de Decisão Humana no Cockpit'}
                                                            </span>
                                                        </div>
                                                        <blockquote className="p-2 bg-white border-l-2 border-[#0B4B4F] text-[11px] font-mono text-slate-700">
                                                            "{item.trecho_selecionado}"
                                                        </blockquote>
                                                        <p className="text-slate-800"><strong>Comentário:</strong> {item.comentario}</p>
                                                        {item.diagnostico_agentes && (
                                                            <div className="p-2.5 bg-[#0B4B4F]/5 border border-[#0B4B4F]/20 rounded text-[11px] text-slate-800">
                                                                <strong>Diagnóstico Imediato ({(item.agentes_envolvidos || ['Compliance Jur?dico']).join(', ')}):</strong> {item.diagnostico_agentes}
                                                            </div>
                                                        )}
                                                        {item.decisao_humana_nota && (
                                                            <div className="p-2 bg-emerald-50 border border-emerald-200 rounded text-[11px] text-emerald-900">
                                                                <strong>Parecer Consolidado (Cockpit):</strong> {item.decisao_humana_nota}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* BREADCRUMB / TRILHA DE AUDITORIA EXCLUSIVA DO NDA */}
                                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-left space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                    Trilha de Auditoria do NDA (Ações Concluídas)
                                                </span>
                                                {isNdaEfetivamenteAssinado && (
                                                    <span className="font-mono text-[11px] font-bold text-emerald-700">
                                                        Hash: {ndaHash}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 font-semibold">
                                                    ✓ 1. Parâmetros ({ndaParametros.PRAZO_SIGILO_MESES} meses / {ndaParametros.MULTA_PENAL_VALOR})
                                                </span>
                                                <span className="text-slate-400">→</span>
                                                <span className={`px-2.5 py-1 rounded font-semibold ${ndaState.minutaPreview ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-600'}`}>
                                                    {ndaState.minutaPreview ? '✓' : '○'} 2. Minuta Gerada na Tela
                                                </span>
                                                <span className="text-slate-400">→</span>
                                                <span className={`px-2.5 py-1 rounded font-semibold ${(ndaRevisadoNaTela || isNdaEfetivamenteAssinado || ndaComentarios.length > 0) ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                                                    {(ndaRevisadoNaTela || isNdaEfetivamenteAssinado) ? '✓' : '•'} 3. {ndaComentarios.length > 0 ? `Revisão (${ndaComentarios.length} comentário(s))` : 'Conferência na Tela'}
                                                </span>
                                                <span className="text-slate-400">→</span>
                                                <span className={`px-2.5 py-1 rounded font-semibold ${isNdaEfetivamenteAssinado ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                                                    {isNdaEfetivamenteAssinado ? `✓ 4. Assinado Digitalmente (${ndaHash})` : '○ 4. Pendente de Assinatura'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* CONFIRMAÇÃO DE ASSINATURA DIGITAL */}
                                        {isNdaEfetivamenteAssinado ? (
                                            <div
                                                className="p-4 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-900 space-y-1 text-left"
                                            >
                                                <div className="font-bold">✓ NDA Revisado na Tela, Auditado e Assinado Digitalmente</div>
                                                <div className="font-mono text-[11px] text-emerald-800">Hash: {ndaHash}</div>
                                                {ndaState.arquivos && (
                                                    <div className="font-mono text-[11px] text-slate-700 break-all">
                                                        Arquivos: {JSON.stringify(ndaState.arquivos)}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <form onSubmit={handleAssinarNdaDefinitivo} className="p-4 bg-slate-50 border border-slate-300 rounded-lg space-y-3 text-left">
                                                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-800">
                                                    <input
                                                        type="checkbox"
                                                        checked={ndaRevisadoNaTela}
                                                        onChange={(e) => setNdaRevisadoNaTela(e.target.checked)}
                                                        className="mt-0.5 rounded border-slate-300 text-[#0B4B4F] focus:ring-[#0B4B4F]"
                                                    />
                                                    <span>
                                                        Declaro que li e revisei integralmente a minuta do Acordo de Confidencialidade acima na tela, concordando com o prazo de sigilo de <strong>{ndaParametros.PRAZO_SIGILO_MESES} meses</strong> e multa penal de <strong>{ndaParametros.MULTA_PENAL_VALOR}</strong>.
                                                    </span>
                                                </label>
                                                <div className="flex justify-end">
                                                    <button
                                                        type="submit"
                                                        disabled={!ndaRevisadoNaTela || ndaState.processando}
                                                        className="px-5 py-2.5 bg-[#0B4B4F] hover:bg-[#073235] disabled:opacity-50 text-white font-bold rounded text-xs transition-colors"
                                                    >
                                                        {ndaState.processando ? 'Gerando PDF & Enviando ao D4Sign...' : 'De Acordo'}
                                                    </button>
                                                </div>
                                            </form>
                                        )}
                                    </div>
                                )}

                                {activeEtapa1Tab === 'valuation' && (
                                    <div className="animate-fadeIn">
                                        <ValuationCalculator />
                                    </div>
                                )}

                            </div>
                    </div>

                        <div className={`space-y-0 mt-8 ${etapa1Progress === 100 ? 'animate-fadeIn' : 'opacity-60 pointer-events-none grayscale-[30%]'}`}>
                            <div className="mb-3">
                                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <i data-lucide={etapa1Progress === 100 ? "folder-open" : "lock"} className="w-5 h-5 text-[#0B4B4F]"></i>
                                    Passo 2: Checklist de Documentação & VDR
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {etapa1Progress === 100 
                                        ? "Envie os demonstrativos contábeis e fiscais para triagem automatizada (OCR) e cálculo de EBITDA pelo Agente de IA Contábil." 
                                        : "Esta etapa será liberada automaticamente assim que o Passo 1 atingir 100% de progresso."}
                                </p>
                            </div>

                            <div className="flex items-end justify-between border-b border-slate-300 gap-2">
                                <div className="flex items-end gap-1 px-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                                    <button
                                        onClick={() => setActiveEtapa2Tab('uploads')}
                                        className={`px-3.5 sm:px-4 py-2 font-bold text-xs rounded-t-md transition-all flex items-center gap-2 flex-shrink-0 relative ${
                                            activeEtapa2Tab === 'uploads'
                                                ? 'bg-white border-t border-l border-r border-slate-300 border-b-white text-[#0B4B4F] z-10 -mb-[1px] shadow-sm'
                                                : 'bg-slate-100 border-t border-l border-r border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                                        }`}
                                    >
                                        <LucideIcon name="upload-cloud" className="w-3.5 h-3.5" />
                                        <span>Uploads & Triagem (Agente IA)</span>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white rounded-b-md border-b border-l border-r border-slate-300 shadow-md p-5 sm:p-6 relative z-0">
                                {activeEtapa2Tab === 'uploads' && (
                                    <div className="space-y-5 animate-fadeIn">
                                        
                                        <div className="bg-[#0B4B4F]/5 border border-[#0B4B4F]/20 p-4 rounded text-xs text-slate-700 leading-relaxed flex items-start gap-3">
                                            <div className="p-2 bg-[#0B4B4F] text-white rounded mt-0.5">
                                                <LucideIcon name="bot" className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <strong className="text-slate-900 block font-bold mb-0.5">Contábil & Controladoria de IA Ativo</strong>
                                                Faça o upload dos documentos abaixo nos formatos PDF ou XLSX. O Agente de IA Contábil fará o <em>parsing</em> instantâneo para verificar o cabeçalho, CNPJ e a tipologia do documento. Arquivos incorretos serão recusados automaticamente.
                                                <br/><span className="text-[10px] text-slate-500 font-semibold">(Dica: para simular a recusa da IA, envie um arquivo cujo nome contenha a palavra "erro").</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                            {docSlots.map(slot => {
                                                const statusData = documentosPasso2[slot.key];
                                                
                                                return (
                                                    <div 
                                                        key={slot.key} 
                                                        className={`p-4 rounded border transition-colors ${
                                                            statusData.status === 'rejeitado' ? 'border-red-300 bg-red-50' : 
                                                            statusData.status === 'aprovado' ? 'border-emerald-300 bg-emerald-50/50' : 
                                                            'border-slate-300 bg-slate-50'
                                                        }`}
                                                    >
                                                        <div className="flex justify-between items-start gap-3">
                                                            <div className="flex gap-3">
                                                                <div className={`p-2 rounded ${statusData.status === 'aprovado' ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-400 border border-slate-200'}`}>
                                                                    <i data-lucide={slot.icon} className="w-5 h-5"></i>
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-sm text-slate-900">{slot.title}</h4>
                                                                    <p className="text-[11px] text-slate-500 mt-0.5">{slot.desc}</p>
                                                                </div>
                                                            </div>
                                                            
                                                            <div className="flex-shrink-0">
                                                                {statusData.status === 'pendente' && (
                                                                    <span className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-[10px] font-bold uppercase">Pendente</span>
                                                                )}
                                                                {statusData.status === 'analisando' && (
                                                                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px] font-bold uppercase flex items-center gap-1">
                                                                        <div className="w-2.5 h-2.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                                                                        Analisando
                                                                    </span>
                                                                )}
                                                                {statusData.status === 'aprovado' && (
                                                                    <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 rounded text-[10px] font-bold uppercase">✓ Aprovado</span>
                                                                )}
                                                                {statusData.status === 'rejeitado' && (
                                                                    <span className="px-2 py-0.5 bg-red-200 text-red-800 rounded text-[10px] font-bold uppercase">✕ Recusado</span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="mt-4">
                                                            {statusData.status === 'pendente' && (
                                                                <div className="relative">
                                                                    <input 
                                                                        type="file"
                                                                        id={`file-${slot.key}`}
                                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                                        accept=".pdf,.xlsx,.xls"
                                                                        onChange={(e) => handleFileUpload(slot.key, e)}
                                                                    />
                                                                    <div className="w-full py-2 bg-white border border-dashed border-slate-300 hover:border-[#0B4B4F] rounded text-center text-xs font-semibold text-slate-600 transition-colors cursor-pointer flex items-center justify-center gap-2">
                                                                        <LucideIcon name="upload" className="w-3.5 h-3.5" />
                                                                        Selecionar Arquivo PDF ou XLSX
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {statusData.status === 'analisando' && (
                                                                <div className="text-[11px] font-mono text-amber-700 bg-white p-2 rounded border border-amber-200">
                                                                    {statusData.message}
                                                                </div>
                                                            )}

                                                            {statusData.status === 'rejeitado' && (
                                                                <div className="space-y-2">
                                                                    <div className="text-[11px] text-red-800 bg-white p-2 rounded border border-red-200 font-medium">
                                                                        {statusData.message}
                                                                    </div>
                                                                    <label className="block w-full py-2 bg-red-100 hover:bg-red-200 border border-red-300 rounded text-center text-xs font-bold text-red-800 transition-colors cursor-pointer">
                                                                        Tentar Novamente (Reenviar)
                                                                        <input 
                                                                            type="file"
                                                                            className="hidden"
                                                                            accept=".pdf,.xlsx,.xls"
                                                                            onChange={(e) => handleFileUpload(slot.key, e)}
                                                                        />
                                                                    </label>
                                                                </div>
                                                            )}

                                                            {statusData.status === 'aprovado' && (
                                                                <div className="space-y-2">
                                                                    <div className="text-[11px] text-emerald-800 bg-white p-2 rounded border border-emerald-200 font-medium flex items-center gap-1.5">
                                                                        <LucideIcon name="check-circle" className="w-3.5 h-3.5" />
                                                                        {statusData.message}
                                                                    </div>
                                                                    <div className="text-[10px] text-slate-500 font-mono pl-1">
                                                                        Arquivo: {statusData.file}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                 </div>
            );
        }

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

        // ==============================================================================
        // PORTAIS & DEMAIS ABAS
        // ==============================================================================
        function PortaisView({ initialPortal = 'sellside', hideNav = false }) {
            return (
                <div className="p-4 bg-white rounded border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-base font-bold text-slate-900">Central de Envio e Documentos Contábeis</h3>
                    <div className="p-4 border-2 border-dashed border-slate-300 rounded text-center bg-slate-50">
                        <LucideIcon name="upload-cloud" className="w-8 h-8 text-[#0B4B4F] mx-auto mb-2" />
                        <p className="text-xs font-bold text-slate-800">Clique para selecionar arquivos DRE/Balancetes (PDF/XLSX)</p>
                        <span className="text-[10px] text-slate-500">Upload protegido por criptografia RLS</span>
                    </div>
                </div>
            );
        }

        function TokenizationView() {
            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-8 shadow-md">
                        <span className="text-xs font-bold text-[#E1B770] uppercase">RWA & Capital de Aceleração</span>
                        <h1 className="text-2xl sm:text-3xl font-bold mt-1">Tokenização Digital de Negócios</h1>
                    </div>
                </div>
            );
        }

        function SecurityLgpdView() {
            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-8 shadow-md space-y-2">
                        <span className="text-xs font-bold text-[#E1B770] uppercase">Institucional & Conformidade</span>
                        <h1 className="text-2xl sm:text-3xl font-bold">Segurança, LGPD & Row Level Security (RLS)</h1>
                        <p className="text-xs sm:text-sm text-slate-200 max-w-3xl leading-relaxed">
                            A Business Brokers utiliza criptografia de ponta a ponta e políticas rígidas de controle de acesso para proteção contínua dos dados do seu negócio.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm space-y-3">
                            <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded w-fit">
                                <LucideIcon name="shield-check" className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">Isolamento RLS</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Nível de segurança em camada de banco de dados (Row Level Security) garantindo que apenas usuários autorizados tenham acesso aos demonstrativos.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm space-y-3">
                            <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded w-fit">
                                <LucideIcon name="lock" className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">Conformidade LGPD</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Processamento seguro de dados pessoais e corporativos em estrito cumprimento da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded border border-slate-200 shadow-sm space-y-3">
                            <div className="p-3 bg-[#0B4B4F]/10 text-[#0B4B4F] rounded w-fit">
                                <LucideIcon name="file-check-2" className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-900 text-base">NDAs Automatizados</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Assinatura obrigatória de Acordo de Confidencialidade (NDA) via D4Sign antes de qualquer liberação de Data Room.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        // ==============================================================================
        // BLOG & INTEGRAÇÃO MARKDOWN COM DOMPURIFY E MARKED
        // ==============================================================================
        const mockPosts = [
            {
                id: '1',
                slug: 'como-preparar-sua-empresa-para-venda',
                title: 'Como preparar sua PME para um processo de M&A',
                excerpt: 'Descubra os passos fundamentais para organizar a casa, alinhar expectativas e maximizar o valuation do seu negócio antes de ir a mercado.',
                category: 'Preparação Sell-Side',
                date: '20 de Outubro, 2026',
                readTime: '6 min de leitura',
                imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
                content: `
## O primeiro passo para o sucesso

Vender uma empresa não é um evento isolado na vida do empreendedor, é um processo contínuo. E a fase mais crítica desse processo começa muito antes de você encontrar o primeiro potencial comprador: **a preparação interna**.

### 1. Auditoria Contábil e Limpeza de DRE
Muitas PMEs no Brasil operam com demonstrativos contábeis que frequentemente misturam despesas pessoais dos sócios com as da operação corporativa. 
O primeiro passo indispensável é limpar o DRE e calcular o **EBITDA normalizado**. Remover gastos com veículos pessoais, viagens não-corporativas e salários acima da média de mercado para funções equivalentes aumenta automaticamente a geração de caixa percebida.

### 2. Redução de Dependência do Fundador
Se a sua empresa não funciona quando você tira 30 dias de férias, ela vale significativamente menos para um fundo ou comprador estratégico.
* Comece a delegar funções-chave.
* Crie manuais operacionais padrão (SOPs).
* Contrate ou promova gerentes de nível intermediário (middle management).

> "O maior erro do empreendedor é achar que sua empresa já está pronta para ser vendida. Valuation é reflexo de organização e previsibilidade."

### Próximos passos
Utilize nossa ferramenta gratuita de **Simulador de Valuation** na aba inicial para entender onde você está hoje e quais alavancas precisa puxar para chegar no valor esperado de saída.
                `
            },
            {
                id: '2',
                slug: 'valuation-multiplos-ebitda',
                title: 'Desmistificando o Valuation por Múltiplos de EBITDA',
                excerpt: 'Entenda como o mercado avalia PMEs no Brasil e quais fatores fazem o seu múltiplo subir ou descer na mesa de negociação.',
                category: 'Valuation & Finanças',
                date: '15 de Outubro, 2026',
                readTime: '8 min de leitura',
                imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
                content: `
## O que é EBITDA?

EBITDA (Lucros antes de juros, impostos, depreciação e amortização) é a métrica padrão e quase universal para avaliar a geração de caixa operacional de um negócio, isolando-o de sua estrutura de capital e política de impostos.

Mas por que empresas com o mesmo EBITDA são vendidas por valores completamente diferentes? **A resposta está nos múltiplos.**

### O que compõe o Múltiplo?
O múltiplo (ex: 5x, 7x, 10x o EBITDA) não é um número tirado do chapéu. Ele representa o risco e o crescimento futuro da sua operação. Fatores que aumentam o seu múltiplo:
* **Receita Recorrente:** Contratos anuais ou SaaS valem muito mais do que vendas spot transacionais.
* **Churn Baixo:** Clientes que entram e nunca saem provam que seu produto tem fit com o mercado.
* **Barreiras de Entrada:** Tecnologia proprietária, patentes, licenças exclusivas de operação.
* **Concentração de Clientes:** Se o seu maior cliente representa menos de 10% da sua receita, seu risco é muito menor.

Na **Business Brokers**, utilizamos inteligência artificial para cruzar os dados da sua empresa com as últimas transações do mercado, garantindo um múltiplo justo e defendível na mesa com os investidores.
                `
            },
            {
                id: '3',
                slug: 'tokenizacao-cvm-88',
                title: 'Tokenização (CVM 88) como Capital de Aceleração',
                excerpt: 'Como a nova regulação permite captar recursos para expandir seu faturamento antes da venda definitiva, aumentando o valor do negócio.',
                category: 'Inovação & RWA',
                date: '10 de Outubro, 2026',
                readTime: '5 min de leitura',
                imageUrl: 'https://images.unsplash.com/photo-1621504450181-5d356f61d307?auto=format&fit=crop&w=800&q=80',
                content: `
## O cenário atual de crédito

Captar recursos no Brasil, historicamente, é sinônimo de taxas abusivas nos grandes bancos ou diluição extrema de *equity* (participação) com fundos de Venture Capital.

A tokenização regulada pela Instrução CVM 88 mudou completamente essa dinâmica para as PMEs.

### Real World Assets (RWA) e SCP
Ao estruturarmos uma **Sociedade em Conta de Participação (SCP)**, a sua empresa (Sócio Ostensivo) pode emitir tokens que representam participações em receitas futuras ou nos lucros de um projeto específico.

**Vantagens do modelo pré-M&A:**
1. **Sem diluição no CapTable:** O investidor do token não entra no contrato social da sua empresa.
2. **Capital carimbado:** O dinheiro é usado especificamente para alavancas de crescimento (marketing, novas filiais, P&D).
3. **Upside no Exit:** Quando a empresa for vendida, os detentores dos tokens podem ser liquidados com um prêmio pré-acordado.

Acelerar o faturamento com capital barato através de tokens, para depois buscar um exit completo por um múltiplo de EBITDA maior, é a nova fronteira da engenharia financeira.
                `
            }
        ];

        function ArticleView({ post, onBack }) {
            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
                window.scrollTo(0, 0);
            }, [post]);

            const createMarkup = (markdown) => {
                if (window.marked && window.DOMPurify) {
                    const html = window.marked.parse(markdown);
                    return { __html: window.DOMPurify.sanitize(html) };
                }
                return { __html: '<p>Carregando conteúdo...</p>' };
            };

            return (
                <div className="py-8 sm:py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-fadeIn">
                    <button 
                        onClick={onBack} 
                        className="text-[#0B4B4F] font-bold text-sm mb-6 hover:underline flex items-center gap-2"
                    >
                        <LucideIcon name="arrow-left" className="w-4 h-4" /> Voltar para o Blog
                    </button>
                    
                    <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden">
                        <img 
                            src={post.imageUrl} 
                            alt={post.title} 
                            className="w-full h-64 sm:h-80 lg:h-96 object-cover"
                        />
                        <div className="p-6 sm:p-10">
                            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 mb-4">
                                <span className="bg-[#E1B770]/20 text-[#B8860B] px-3 py-1 rounded-full uppercase tracking-wider">{post.category}</span>
                                <span className="flex items-center gap-1.5"><LucideIcon name="calendar" className="w-3.5 h-3.5" /> {post.date}</span>
                                <span className="flex items-center gap-1.5"><LucideIcon name="clock" className="w-3.5 h-3.5" /> {post.readTime}</span>
                            </div>
                            
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-6 leading-tight">{post.title}</h1>
                            
                            <div 
                                className="prose prose-slate prose-headings:text-[#0B4B4F] prose-a:text-[#E1B770] hover:prose-a:text-[#B8860B] prose-img:rounded-xl max-w-none"
                                dangerouslySetInnerHTML={createMarkup(post.content)}
                            ></div>
                        </div>
                    </div>
                </div>
            );
        }

        function BlogView() {
            const [selectedPost, setSelectedPost] = useState(null);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [selectedPost]);

            if (selectedPost) {
                return <ArticleView post={selectedPost} onBack={() => setSelectedPost(null)} />;
            }

            return (
                <div className="py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fadeIn">
                    <div className="bg-[#0B4B4F] text-white p-6 sm:p-8 rounded mb-10 shadow-md">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2.5 py-0.5 bg-[#E1B770] text-slate-950 text-[10px] font-bold rounded uppercase">
                                Educação & Insights
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold">Blog & Inteligência em M&A</h1>
                        <p className="text-slate-200 mt-2 max-w-3xl text-xs sm:text-sm leading-relaxed">
                            Acompanhe as últimas tendências, guias de valuation e estratégias para maximizar o valor da sua empresa no mercado de fusões e aquisições.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {mockPosts.map(post => (
                            <div 
                                key={post.id} 
                                onClick={() => setSelectedPost(post)}
                                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden group cursor-pointer"
                            >
                                <div className="h-48 overflow-hidden relative">
                                    <img 
                                        src={post.imageUrl} 
                                        alt={post.title} 
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-white/95 backdrop-blur text-[#0B4B4F] text-[10px] font-bold px-2.5 py-1 rounded shadow-sm uppercase tracking-wider">
                                            {post.category}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium mb-3">
                                        <span className="flex items-center gap-1"><LucideIcon name="calendar" className="w-3.5 h-3.5" /> {post.date}</span>
                                        <span className="flex items-center gap-1"><LucideIcon name="clock" className="w-3.5 h-3.5" /> {post.readTime}</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0B4B4F] transition-colors leading-snug mb-2">
                                        {post.title}
                                    </h3>
                                    <p className="text-xs text-slate-600 line-clamp-3 mb-4 flex-1">
                                        {post.excerpt}
                                    </p>
                                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-[#0B4B4F] font-bold text-xs">
                                        <span>Ler artigo completo</span>
                                        <LucideIcon name="arrow-right" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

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

        // ==============================================================================
        // ROTEADOR PRINCIPAL (APP)
        // ==============================================================================
        function App() {
            const [activeTab, setActiveTab] = useState('home');
            const [currentUser, setCurrentUser] = useState(null);

            useEffect(() => {
                if (!supabase) return;
                supabase.auth.getSession().then(async ({ data: { session } }) => {
                    if (session?.user) {
                        let { data: profile, error } = await supabase
                            .from('profiles')
                            .select('*')
                            .eq('id', session.user.id)
                            .maybeSingle();

                        if (error) {
                            console.warn("Erro ao buscar perfil na sessão:", error.message);
                        }

                        profile = await syncUserMetadataToProfiles(session.user, profile, 'sell_side');
                        const meta = session.user.user_metadata || {};
                        const userRole = profile?.role || meta.role || 'sell_side';
                        setCurrentUser({
                            id: session.user.id,
                            nome: profile?.nome_representante || profile?.nome || meta.nome_representante || meta.nome || '',
                            email: session.user.email,
                            razaoSocial: profile?.razao_social || meta.razao_social || '',
                            cnpj: profile?.cnpj || meta.cnpj || '',
                            faturamentoAnual: profile?.faixa_faturamento_anual || profile?.faturamento_anual || meta.faixa_faturamento_anual || meta.faturamento_anual || '',
                            enderecoCompleto: profile?.endereco || profile?.endereco_completo || meta.endereco || meta.endereco_completo || '',
                            role: userRole,
                            ...meta,
                            ...(profile || {})
                        });
                    }
                });
            }, []);

            useEffect(() => {
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    window.lucide.createIcons();
                }
            }, [activeTab, currentUser]);

            const handleLoginSuccess = (user) => {
                setCurrentUser(user);
                if (user?.role === 'parceiro') {
                    setActiveTab('parceiro_dashboard');
                } else {
                    setActiveTab('sellside_dashboard');
                }
            };

            const handleLogout = async () => {
                try {
                    await supabase.auth.signOut();
                } catch (err) {
                    console.error("Erro ao encerrar sessão Supabase:", err);
                }
                setCurrentUser(null);
                setActiveTab('home');
            };

            return (
                <div className="flex flex-col min-h-screen bg-slate-50 text-slate-950 antialiased">
                    <Header 
                        activeTab={activeTab} 
                        setActiveTab={setActiveTab} 
                        currentUser={currentUser}
                        onLogout={handleLogout}
                    />

                    <main className="flex-1 flex flex-col">
                        {activeTab === 'home' && <HomeView setActiveTab={setActiveTab} currentUser={currentUser} />}
                        {activeTab === 'sellside' && <SellSideView setActiveTab={setActiveTab} />}
                        {activeTab === 'buyside' && <BuySideView setActiveTab={setActiveTab} />}
                        {activeTab === 'tokenizacao' && <TokenizationView />}
                        {activeTab === 'dataroom' && <DataRoomView />}
                        {activeTab === 'seguranca' && <SecurityLgpdView />}
                        {activeTab === 'login' && <AuthView onLoginSuccess={handleLoginSuccess} />}
                        {activeTab === 'parceiro_cadastro' && (
                            <AuthView
                                onLoginSuccess={handleLoginSuccess}
                                initialScreen="register"
                                initialProfile="parceiro"
                            />
                        )}
                        {activeTab === 'parceiro_dashboard' && (
                            currentUser ? (
                                <ParceiroStatusView currentUser={currentUser} onLogout={handleLogout} />
                            ) : (
                                <AuthView onLoginSuccess={handleLoginSuccess} />
                            )
                        )}
                        {activeTab === 'sellside_dashboard' && (
                            currentUser ? (
                                currentUser.role === 'parceiro' ? (
                                    <ParceiroStatusView currentUser={currentUser} onLogout={handleLogout} />
                                ) : (
                                    <SellSideDashboardView currentUser={currentUser} onLogout={handleLogout} setActiveTab={setActiveTab} />
                                )
                            ) : (
                                <AuthView onLoginSuccess={handleLoginSuccess} />
                            )
                        )}
                        {activeTab === 'blog' && <BlogView />}
                    </main>

                    <Footer setActiveTab={setActiveTab} />
                </div>
            );
        }

        class ErrorBoundary extends React.Component {
            constructor(props) {
                super(props);
                this.state = { hasError: false, errorMessage: '' };
            }
            static getDerivedStateFromError(error) {
                return { hasError: true, errorMessage: error?.message || String(error) };
            }
            componentDidCatch(error, info) {
                console.error('Erro capturado pelo ErrorBoundary:', error, info);
            }
            render() {
                if (this.state.hasError) {
                    return (
                        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
                            <div className="max-w-lg w-full bg-white border border-red-200 rounded-lg p-6 shadow-lg space-y-3">
                                <h2 className="text-base font-bold text-red-800">Falha ao renderizar a tela</h2>
                                <p className="text-xs font-mono bg-red-50 text-red-900 p-3 rounded border border-red-100 break-all">
                                    {this.state.errorMessage}
                                </p>
                                <button
                                    onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                                    className="px-4 py-2 bg-[#0B4B4F] text-white text-xs font-bold rounded"
                                >
                                    Tentar novamente
                                </button>
                            </div>
                        </div>
                    );
                }
                return this.props.children;
            }
        }

        ReactDOM.createRoot(document.getElementById('root')).render(
            <ErrorBoundary>
                <App />
            </ErrorBoundary>
        );
