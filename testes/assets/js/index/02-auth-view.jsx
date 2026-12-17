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


// Exposição segura no escopo global para módulos JSX
if (typeof AuthView !== 'undefined') { window.AuthView = AuthView; }

