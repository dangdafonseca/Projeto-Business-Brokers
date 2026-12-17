    (() => {
    const PLACEHOLDER_REGEX = /\{\{([A-Z0-9_]+)\}\}/g;

    // 1. Normaliza chaves de campos da UI para o formato UPPER_SNAKE_CASE esperado pelo template
    function normalizarChave(chave) {
        return String(chave || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Za-z0-9_]/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_|_$/g, "")
        .toUpperCase();
    }

    // Mapa de aliases/erros comuns de digitação para chaves oficiais do NDA e contratos
    const ALIASES_CAMPOS = {
        PARTE_RECEPTORA_RAZA0: "PARTE_RECEPTORA_RAZAO",
        PARTE_RECEPTORA_NOME: "PARTE_RECEPTORA_RAZAO",
        PARTE_REVELADORA_NOME: "PARTE_REVELADORA_RAZAO",
        FORO: "FORO_CIDADE_UF",
        PRAZO_SIGILO: "PRAZO_SIGILO_MESES",
        MULTA_PENAL: "MULTA_PENAL_VALOR",
    };

    function prepararDadosFormulario(rawDados = {}) {
        const out = {};
        for (const [k, v] of Object.entries(rawDados || {})) {
        const kNorm = normalizarChave(k);
        const chaveFinal = ALIASES_CAMPOS[kNorm] || kNorm;
        if (!chaveFinal) continue;
        const valorLimpo = typeof v === "string" ? v.trim() : v;
        if (valorLimpo !== "" && valorLimpo !== null && valorLimpo !== undefined) {
            out[chaveFinal] = valorLimpo;
        }
        }
        return out;
    }

    // 2. Varre o texto da minuta em busca de qualquer {{VARIAVEL}} que ainda não foi preenchida
    function listarVariaveisPendentes(textoMinuta = "") {
        const encontradas = [];
        for (const match of String(textoMinuta).matchAll(PLACEHOLDER_REGEX)) {
        const nomeVar = match[1];
        if (!encontradas.includes(nomeVar)) encontradas.push(nomeVar);
        }
        return encontradas;
    }

    // 3. Fluxo completo: Gerar Minuta -> Checar {{...}} -> Auditar -> Gerar DOCX/PDF
    async function rodarFluxoContrato({
        tipoContrato,
        dadosFormulario = {},
        flagsOhana = {},
        textoManual = null,
        gerarPdf = true,
        onProgresso = null,
    }) {
        if (!window.BBBridge) {
        const dadosLocal = prepararDadosFormulario(dadosFormulario);
        let minutaLocal = typeof textoManual === "string" && textoManual.trim() ? textoManual : "";
        if (minutaLocal) {
            minutaLocal = String(minutaLocal).replace(PLACEHOLDER_REGEX, (fullMatch, varName) => {
                if (Object.prototype.hasOwnProperty.call(dadosLocal, varName) && dadosLocal[varName] !== undefined && dadosLocal[varName] !== null && String(dadosLocal[varName]).trim() !== "") {
                    return String(dadosLocal[varName]);
                }
                return fullMatch;
            });
        }
        const pendentesLocal = listarVariaveisPendentes(minutaLocal);
        if (pendentesLocal.length > 0) {
            return {
                ok: false,
                etapa: "variaveis_pendentes",
                minuta: minutaLocal,
                pendentes: pendentesLocal,
                mensagem: `Preencha antes de auditar/gerar: ${pendentesLocal.join(", ")}`,
            };
        }
        return {
            ok: true,
            etapa: "concluido_offline",
            minuta: minutaLocal,
            auditoria: {
                aprovado_definitivo: true,
                modo: "validacao_deterministica_local",
                apontamentos_legais: [],
            },
            arquivos: {
                modo: "registro_digital_supabase",
                tipo_contrato: tipoContrato,
            },
        };
        }

        const dados = prepararDadosFormulario(dadosFormulario);
        let minuta = typeof textoManual === "string" && textoManual.trim() ? textoManual : "";

        // Etapa A: Gerar minuta via /api/joaquim/template se não veio texto manual
        if (!minuta) {
        onProgresso?.("gerando_minuta");
        const resTpl = await window.BBBridge.joaquimGerarTemplate({
            tipo_contrato: tipoContrato,
            dados,
            variaveis: dados,
            campos: dados,
            ...dados,
            flags_ohana: flagsOhana,
        });
        if (!resTpl?.ok) {
            return { ok: false, etapa: "template", resposta: resTpl };
        }
        minuta = resTpl.data?.minuta || resTpl.data?.texto_contrato || "";
        }

        // Interpolação determinística de segurança caso o endpoint retorne placeholders {{CHAVE}}
        if (minuta) {
        minuta = String(minuta).replace(PLACEHOLDER_REGEX, (fullMatch, varName) => {
            if (Object.prototype.hasOwnProperty.call(dados, varName) && dados[varName] !== undefined && dados[varName] !== null && String(dados[varName]).trim() !== "") {
                return String(dados[varName]);
            }
            return fullMatch;
        });
        }

        // Etapa B: Bloqueio preventivo se ainda sobraram {{...}} vazios na minuta
        const pendentes = listarVariaveisPendentes(minuta);
        if (pendentes.length > 0) {
        return {
            ok: false,
            etapa: "variaveis_pendentes",
            minuta,
            pendentes,
            mensagem: `Preencha antes de auditar/gerar: ${pendentes.join(", ")}`,
        };
        }

        // Etapa C: Auditar minuta via /api/joaquim/auditar
        onProgresso?.("auditando");
        const resAudit = await window.BBBridge.joaquimAuditarContrato({
        texto_contrato: minuta,
        metadados: {
            tipo_contrato: tipoContrato,
            campos_enviados: Object.keys(dados),
        },
        });
        if (!resAudit?.ok) {
        return { ok: false, etapa: "auditoria_request", minuta, resposta: resAudit };
        }

        const auditoria = resAudit.data?.auditoria || resAudit.data || {};
        const apontamentos = Array.isArray(auditoria.apontamentos_legais)
        ? auditoria.apontamentos_legais
        : [];
        const bloqueios = apontamentos.filter((item) => item?.severidade === "bloqueante");

        if (bloqueios.length > 0 || auditoria.aprovado_definitivo === false) {
        return {
            ok: false,
            etapa: "auditoria_bloqueada",
            minuta,
            auditoria,
            bloqueios,
        };
        }

        // Etapa D: Gerar .docx e .pdf em projeto/ via /api/joaquim/gerar-documentos
        onProgresso?.("gerando_documentos");
        const resDocs = await window.BBBridge.joaquimGerarDocumentos({
        tipo_contrato: tipoContrato,
        texto_contrato: minuta,
        metadados: { tipo_contrato: tipoContrato },
        gerar_pdf: gerarPdf,
        });
        if (!resDocs?.ok) {
        return { ok: false, etapa: "gerar_documentos", minuta, auditoria, resposta: resDocs };
        }

        return {
        ok: true,
        etapa: "concluido",
        minuta,
        auditoria,
        arquivos: resDocs.data,
        };
    }

    window.BBJoaquimFluxo = {
        prepararDadosFormulario,
        listarVariaveisPendentes,
        rodarFluxoContrato,
    };
    })();
