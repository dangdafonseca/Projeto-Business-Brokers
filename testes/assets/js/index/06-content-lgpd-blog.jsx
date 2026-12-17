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


// Exposição segura no escopo global para módulos JSX
if (typeof PortaisView !== 'undefined') { window.PortaisView = PortaisView; }
if (typeof TokenizationView !== 'undefined') { window.TokenizationView = TokenizationView; }
if (typeof SecurityLgpdView !== 'undefined') { window.SecurityLgpdView = SecurityLgpdView; }
if (typeof ArticleView !== 'undefined') { window.ArticleView = ArticleView; }
if (typeof BlogView !== 'undefined') { window.BlogView = BlogView; }

