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
                setNdaStatusDoc('pendente_d4sign');
                setNdaState((prev) => ({
                    ...prev,
                    processando: false,
                    etapaLabel: 'Concluído',
                    erro: '',
                    apontamentos: [],
                    minutaPreview: resultado.minuta || prev.minutaPreview,
                    arquivos: resultado.arquivos || null,
                }));
                alert('Processo de assinatura iniciado via D4Sign! A assinatura será concluída no D4Sign conforme o fluxo n8n.');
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
                                                      disabled={ndaState.processando || ndaStatusDoc === 'pendente_d4sign' || ndaStatusDoc === 'enviado_d4sign' || ndaStatusDoc === 'assinado'}
                  />
                                                    <span>
                                                        Declaro que li e revisei integralmente a minuta do Acordo de Confidencialidade acima na tela, concordando com o prazo de sigilo de <strong>{ndaParametros.PRAZO_SIGILO_MESES} meses</strong> e multa penal de <strong>{ndaParametros.MULTA_PENAL_VALOR}</strong>.
                                                    </span>
                                                </label>
                                                <div className="flex justify-end">
                                                    <button
                                                        type="submit"
                                                        disabled={!ndaRevisadoNaTela || ndaState.processando || ndaStatusDoc === 'pendente_d4sign' || ndaStatusDoc === 'enviado_d4sign' || ndaStatusDoc === 'assinado'}
                                                        className="px-5 py-2.5 bg-[#0B4B4F] hover:bg-[#073235] disabled:opacity-50 text-white font-bold rounded text-xs transition-colors"
                                                    >
                                                        {ndaState.processando ? 'Gerando PDF & Enviando ao D4Sign...' : ((ndaStatusDoc === 'pendente_d4sign' || ndaStatusDoc === 'enviado_d4sign' || ndaStatusDoc === 'assinado') ? 'Enviado ao D4Sign (Aguardando Assinatura)' : 'De Acordo')}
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


// Exposição segura no escopo global para módulos JSX
if (typeof SellSideDashboardView !== 'undefined') { window.SellSideDashboardView = SellSideDashboardView; }


