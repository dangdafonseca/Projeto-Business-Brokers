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

// Exposição segura no escopo global para módulos JSX
if (typeof App !== 'undefined') { window.App = App; }

