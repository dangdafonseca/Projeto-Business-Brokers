    // ==================== CONFIGURAÇÃO SUPABASE (MESMA INSTÂNCIA DO INDEX.HTML) ====================
    const SUPABASE_URL = "https://eabubgdkmrgbwxiaktfo.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_gPLSJ83YV-P6d5DpBX9HOQ_zb0y6OLN";
    const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

    const ADMIN_SESSION_KEY = 'bbb_cockpit_admin_auth_v1';
    const COCKPIT_STATE_KEY = 'bbb_cockpit_state_v3';

    const DEFAULT_STATE = {
      selectedUserId: '',
      projectName: 'Projeto Sell-Side',
      leadRazaoSocial: 'Projeto Sell-Side',
      leadCnpj: '—',
      leadRepresentante: '—',
      leadNdaAssinado: false,
      leadVdrApprovedCount: 0,
      baseVersion: 'v1.0',
      draftVersion: 'v1.0',
      versionReason: '—',
      versionStatus: 'Estado: DRAFT',
      isCritical: false,
      vitrinePublished: false,
      gates: {
        1: true,
        2: true,
        3: true,
        4: true,
        5: true,
        6: false
      },
      stagesDone: {
        1: true,
        2: true,
        3: false,
        4: false,
        5: false,
        6: false,
        7: false
      },
      logs: [
        { html: '<strong>[Sistema]</strong> Cockpit Admin sincronizado com a arquitetura do <strong>index.html</strong> (Base v1.0).', tag: 'v1.0' },
        { html: '<strong>[Joaquim]</strong> Fila de revisão de NDA (<code>cockpit_aprovacoes</code> / <code>contratos_documentos</code>) habilitada.', tag: 'NDA' },
        { html: '<strong>[Érico &rarr; Norman]</strong> Triagem contábil-fiscal do VDR e normalização de EBITDA prontas para revisão.', tag: 'Gate 2' },
        { html: '<strong>[Consigliere]</strong> Co-Plano VDR/SOV/SPA estruturado aguardando validação do Admin.', tag: 'Gate 3' }
      ]
    };

    let state = loadState();
    let profilesCache = [];
    let contratosCache = [];
    let aprovacoesCache = [];
    let currentEditingContrato = null;

    const urlParams = new URLSearchParams(window.location.search);
    const initialTabParam = urlParams.get('tab');
    const targetUserIdParam = urlParams.get('user_id');
    const targetComentarioIdParam = urlParams.get('comentario_id');

    function loadState() {
      try {
        const raw = localStorage.getItem(COCKPIT_STATE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            ...DEFAULT_STATE,
            ...parsed,
            selectedUserId: '',
            projectName: '',
            leadRazaoSocial: '',
            leadCnpj: '—',
            leadRepresentante: '—',
            leadNdaAssinado: false,
            leadVdrApprovedCount: 0,
            gates: { ...DEFAULT_STATE.gates, ...(parsed.gates || {}) },
            stagesDone: { ...DEFAULT_STATE.stagesDone, ...(parsed.stagesDone || {}) },
            logs: Array.isArray(parsed.logs) && parsed.logs.length ? parsed.logs : [...DEFAULT_STATE.logs]
          };
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }

    function saveState() {
      try {
        localStorage.setItem(COCKPIT_STATE_KEY, JSON.stringify(state));
      } catch (e) {}
    }

    const loginView = document.getElementById('adminLoginView');
    const dashView = document.getElementById('cockpitDashboardView');
    const loginForm = document.getElementById('adminLoginForm');
    const loginError = document.getElementById('adminLoginError');
    const toastBanner = document.getElementById('toastBanner');

    function showToast(msg) {
      toastBanner.textContent = msg;
      toastBanner.style.display = 'block';
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(() => {
        toastBanner.style.display = 'none';
      }, 3400);
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function switchTab(tabName) {
      const targetBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
      const targetPane = document.getElementById('tab-' + tabName);
      if (!targetBtn || !targetPane) return;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach((p) => {
        p.classList.remove('active');
        p.style.display = 'none';
      });
      targetBtn.classList.add('active');
      targetPane.classList.add('active');
      targetPane.style.display = 'block';
    }

    function renderLogs() {
      const list = document.getElementById('activityLogList');
      list.innerHTML = '';
      state.logs.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'log-entry';
        row.innerHTML = `<span>${item.html}</span><span class="log-tag">${item.tag}</span>`;
        list.appendChild(row);
      });
      document.getElementById('kpiEventosSub').textContent = `Eventos logados: ${state.logs.length}`;
    }

    function appendActivityLog(html, tag = 'Admin') {
      state.logs.unshift({ html, tag });
      saveState();
      renderLogs();
    }

    function syncWorkspaceVisibilityBySelect() {
      const sel = document.getElementById('supabaseLeadSelect');
      const ws = document.getElementById('projetoWorkspaceContainer');
      const subTabs = document.getElementById('projetoSubTabsBar');
      const hasLead = Boolean(sel && sel.value && String(sel.value).trim() !== '');
      if (ws) ws.style.display = hasLead ? 'block' : 'none';
      if (subTabs) subTabs.style.display = hasLead ? 'flex' : 'none';
    }
    window.syncWorkspaceVisibilityBySelect = syncWorkspaceVisibilityBySelect;
    function syncUI() {
      const leadSel = document.getElementById('supabaseLeadSelect');
      const hasLeadSelected = Boolean(leadSel && leadSel.value && String(leadSel.value).trim() !== '');
      if (!hasLeadSelected) {
        const inpEl = document.getElementById('projectNameInput');
        if (inpEl) {
          inpEl.value = '';
          inpEl.disabled = true;
          inpEl.placeholder = 'Selecione uma empresa antes...';
          inpEl.style.borderColor = '';
        }
        const btnSaveEl = document.getElementById('btnSalvarProjeto');
        if (btnSaveEl) btnSaveEl.disabled = true;
        const alertEl = document.getElementById('projectNameAlert');
        if (alertEl) alertEl.style.display = 'none';
        const ndaEl = document.getElementById('leadNdaBadge');
        if (ndaEl) ndaEl.style.display = 'none';
        const rEl = document.getElementById('metaRazaoSocial');
        const cEl = document.getElementById('metaCnpj');
        const repEl = document.getElementById('metaRepresentante');
        const vdrEl = document.getElementById('metaVdrCount');
        if (rEl) rEl.textContent = '—';
        if (cEl) cEl.textContent = '—';
        if (repEl) repEl.textContent = '—';
        if (vdrEl) vdrEl.textContent = '—';
        if (typeof window.syncWorkspaceVisibilityBySelect === 'function') window.syncWorkspaceVisibilityBySelect();
        return;
      }
      const inpActive = document.getElementById('projectNameInput');
      if (inpActive && document.activeElement !== inpActive) {
        const safeName = (state.projectName && state.projectName !== state.leadRazaoSocial && state.projectName !== 'Projeto Sell-Side') ? state.projectName : '';
        inpActive.value = safeName;
      }
      if (document.getElementById('headerProjectDisplay')) document.getElementById('headerProjectDisplay').textContent = state.projectName;
      document.getElementById('joaquimProjectName').textContent = state.projectName;
      document.getElementById('mesaProjectName').textContent = state.projectName;

      document.getElementById('metaRazaoSocial').textContent = state.leadRazaoSocial || state.projectName;
      document.getElementById('metaCnpj').textContent = state.leadCnpj || '—';
      document.getElementById('metaRepresentante').textContent = state.leadRepresentante || '—';
      document.getElementById('metaVdrCount').textContent = `${state.leadVdrApprovedCount || 0}/4 aprovados`;

      const ndaBadge = document.getElementById('leadNdaBadge');
      if (state.leadNdaAssinado) {
        ndaBadge.textContent = 'NDA: Assinado Digitalmente ✓';
        ndaBadge.style.color = '#050505';
      } else {
        ndaBadge.textContent = 'NDA: Em Revisão / Pendente';
        ndaBadge.style.color = '#050505';
      }

      if (document.getElementById('headerVersionDisplay')) document.getElementById('headerVersionDisplay').textContent = state.baseVersion;
      document.getElementById('metaBaseCongelada').textContent = state.baseVersion;
      document.getElementById('metaRascunhoAtual').textContent = state.draftVersion;
      document.getElementById('metaMotivo').textContent = state.versionReason;
      document.getElementById('kpiVersaoAtual').textContent = state.draftVersion;
      document.getElementById('kpiEstadoVersao').textContent = state.versionStatus;
      document.getElementById('checkAlteracaoEssencial').checked = Boolean(state.isCritical);
      document.getElementById('btnCongelarBase').textContent = `Congelar Base (${state.draftVersion})`;
      document.getElementById('joaquimMandatoVer').textContent = state.baseVersion;

      document.querySelectorAll('.stage-item[data-stage]').forEach((item) => {
        const id = item.dataset.stage;
        const pill = item.querySelector('.stage-pill');
        const isDone = Boolean(state.stagesDone[id]);
        if (isDone) {
          pill.classList.add('done');
          pill.textContent = id === '2' ? `Base ${state.baseVersion} Congelada` : `Gate ${id}: Concluído`;
        } else {
          pill.classList.remove('done');
          pill.textContent = pill.dataset.default;
        }
      });

      document.querySelectorAll('.gate-checkbox').forEach((cb) => {
        const gid = cb.dataset.gateId;
        cb.checked = Boolean(state.gates[gid]);
      });

      updateGateStatus();
      renderLogs();
    }

    function updateGateStatus() {
      const gateCheckboxes = document.querySelectorAll('.gate-checkbox');
      const total = gateCheckboxes.length;
      const checked = Array.from(gateCheckboxes).filter((cb) => cb.checked).length;
      const gateBanner = document.getElementById('gateStatusBanner');
      const btnPublicar = document.getElementById('btnPublicarVitrine');
      const marisBadge = document.getElementById('marisAgentBadge');

      if (state.vitrinePublished && checked === total) {
        gateBanner.textContent = `Status Maris (Buy-Side): Projeto PUBLICADO na Vitrine (${total}/${total}). Varredura Buy-Side ativa.`;
        gateBanner.classList.add('ready');
        btnPublicar.classList.add('ready', 'published');
        btnPublicar.textContent = 'Publicado na Vitrine • Maris Ativa';
        document.getElementById('kpiVitrineStatus').textContent = 'PUBLICADO';
        document.getElementById('kpiVitrineSub').textContent = 'Maris Liberada na Vitrine';
        document.getElementById('kpiVitrineSub').className = 'kpi-sub emerald';
        if (marisBadge) {
          marisBadge.textContent = 'Ativa Buy-Side';
          marisBadge.classList.remove('standby');
        }
        return;
      }

      state.vitrinePublished = false;
      btnPublicar.classList.remove('published');

      if (checked === total) {
        gateBanner.textContent = `Status Maris (Buy-Side): Todos os ${total}/${total} itens do Release Gate concluídos. Pronto para publicar na Vitrine.`;
        gateBanner.classList.add('ready');
        btnPublicar.classList.add('ready');
        btnPublicar.textContent = 'Publicar na Vitrine & Liberar Maris';
        document.getElementById('kpiVitrineStatus').textContent = 'PRONTO P/ VITRINE';
        document.getElementById('kpiVitrineSub').textContent = `Release Gate: Liberado (${checked}/${total})`;
        document.getElementById('kpiVitrineSub').className = 'kpi-sub cyan';
      } else {
        gateBanner.textContent = `Status Maris (Buy-Side): Aguardando Vitrine Release Gate (${checked}/${total} itens prontos).`;
        gateBanner.classList.remove('ready');
        btnPublicar.classList.remove('ready');
        btnPublicar.textContent = 'Publicar na Vitrine & Liberar Maris';
        document.getElementById('kpiVitrineStatus').textContent = 'EM PREPARAÇÃO';
        document.getElementById('kpiVitrineSub').textContent = `Release Gate: Pendente (${checked}/${total})`;
        document.getElementById('kpiVitrineSub').className = 'kpi-sub gold';
      }

      if (marisBadge) {
        marisBadge.textContent = 'Standby Gate';
        marisBadge.classList.add('standby');
      }
    }

    // ==================== SINCRONIZAÇÃO COM SUPABASE (PROFILES, CONTRATOS E APROVAÇÕES NDA) ====================
    async function syncFromSupabase(silent = false) {
      const syncBadge = document.getElementById('supabaseSyncBadge');
      if (!supabaseClient) {
        syncBadge.textContent = 'Supabase: Offline (Modo Local)';
        syncBadge.classList.add('offline');
        return;
      }

      try {
        // 1. Buscar perfis Sell-Side
        const { data: profiles, error: profErr } = await supabaseClient
          .from('profiles')
          .select('*');

        if (!profErr && Array.isArray(profiles)) {
          profilesCache = profiles;
          populateLeadSelector(profiles);
        }

        // 2. Buscar contratos / NDAs
        const { data: contratos, error: contErr } = await supabaseClient
          .from('contratos_documentos')
          .select('*')
          .eq('tipo_contrato', 'NDA_CONFIDENCIALIDADE')
          .order('created_at', { ascending: false });

        if (!contErr && Array.isArray(contratos)) {
          contratosCache = contratos;
        }

        // 3. Buscar fila cockpit_aprovacoes (caso a tabela exista)
        const { data: aprovacoes, error: aprErr } = await supabaseClient
          .from('cockpit_aprovacoes')
          .select('*')
          .order('created_at', { ascending: false });

        if (!aprErr && Array.isArray(aprovacoes)) {
          aprovacoesCache = aprovacoes;
        }

        syncBadge.textContent = `Supabase: Online (${profilesCache.length} leads)`;
        syncBadge.classList.remove('offline');

        if (targetUserIdParam) {
          applySelectedLead(targetUserIdParam);
        } else if (state.selectedUserId) {
          applySelectedLead(state.selectedUserId);
        } else {
          applySelectedLead('');
        }

        renderNdaApprovals();
        if (!silent) showToast('Base sincronizada com o Supabase (index.html).');
      } catch (err) {
        syncBadge.textContent = 'Supabase: Modo Local';
        syncBadge.classList.add('offline');
        renderNdaApprovals();
      }
    }

    function populateLeadSelector(profiles) {
      const sel = document.getElementById('supabaseLeadSelect');
      const currentVal = state.selectedUserId || targetUserIdParam || '';
      sel.innerHTML = '<option value="">Selecione uma empresa cadastrada...</option>';

      const activeAdminEmail = (
      (document.getElementById('activeCredentialDisplay') && document.getElementById('activeCredentialDisplay').textContent) ||
      ''
    ).trim().toLowerCase();

    const clientProfiles = (Array.isArray(profiles) ? profiles : []).filter((p) => {
      const pEmail = String(p && p.email ? p.email : '').trim().toLowerCase();
      if (activeAdminEmail && pEmail && pEmail === activeAdminEmail) return false;
      if (pEmail && pEmail.endsWith('@businessbrokers.com.br')) return false;
      return true;
    });

    clientProfiles.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        const nomeEmpresa = p.razao_social || p.nome || p.email || p.id; const codinomeTag = p.codinome_projeto ? ' [' + p.codinome_projeto + ']' : '';
        const cnpj = p.cnpj ? ` • ${p.cnpj}` : '';
        const ndaFlag = (p.nda_assinado && p.nda_hash) ? ' [NDA ✓]' : ' [NDA Pendente]';
        opt.textContent = `${nomeEmpresa}${cnpj}${ndaFlag}`;
        sel.appendChild(opt);
      });

      if (currentVal) {
        sel.value = currentVal;
      }
    }

    function applySelectedLead(userId) {
      state.selectedUserId = userId || '';
      const sel = document.getElementById('supabaseLeadSelect');
      if (sel && sel.value !== state.selectedUserId) {
        sel.value = state.selectedUserId;
      }

      const profile = profilesCache.find((p) => p.id === userId);
      if (profile) {
        const nomeEmpresa = profile.razao_social || profile.nome || 'Empresa Sell-Side';
        const codinomeSalvo = (profile.codinome_projeto || '').trim();
        state.projectName = codinomeSalvo;
        state.leadRazaoSocial = nomeEmpresa;
        state.leadCnpj = profile.cnpj || '—';
        state.leadRepresentante = profile.nome_representante || profile.nome || profile.email || '—';
        const ndaEfetivo = Boolean(profile.nda_assinado && profile.nda_hash);
        state.leadNdaAssinado = ndaEfetivo;

        const vdrDocs = profile.vdr_documentos || {};
        const approvedDocs = Object.values(vdrDocs).filter((d) => d && d.status === 'aprovado').length;
        state.leadVdrApprovedCount = approvedDocs;

        state.gates[1] = ndaEfetivo;
        state.gates[2] = approvedDocs >= 4;
        state.gates[6] = ndaEfetivo;
        state.stagesDone[1] = Boolean(profile.cadastro_complementar && Object.keys(profile.cadastro_complementar).length > 0);
        state.stagesDone[2] = ndaEfetivo;
        state.stagesDone[3] = approvedDocs >= 4;
      } else {
        state.projectName = 'Projeto Sell-Side';
        state.leadRazaoSocial = 'Projeto Sell-Side';
        state.leadCnpj = '—';
        state.leadRepresentante = '—';
        state.leadNdaAssinado = false;
        state.leadVdrApprovedCount = 0;
      }

      const contrato = contratosCache.find((c) => c.user_id === userId) || contratosCache[0] || null;
      currentEditingContrato = contrato;
      const editor = document.getElementById('cockpitNdaMinutaEditor');
      const statusLabel = document.getElementById('cockpitNdaDocStatus');

      if (contrato) {
        editor.value = contrato.minuta_texto || '';
        statusLabel.textContent = `Documento ID: ${contrato.id} • Status atual: ${contrato.status_documento || 'aguardando_revisao'}`;
      } else {
        editor.value = '';
        statusLabel.textContent = 'Nenhuma minuta de NDA gerada ainda para este lead.';
      }

      saveState();
      syncUI();
      renderNdaApprovals();
    }

    function renderNdaApprovals() {
      const container = document.getElementById('aprovacoesNdaList');
      const badge = document.getElementById('badgePendenciasNda');
      const kpiPend = document.getElementById('kpiPendenciasNda');

      const items = [];

      contratosCache.forEach((doc) => {
        if (state.selectedUserId && doc.user_id !== state.selectedUserId) return;
        const lista = Array.isArray(doc.comentarios_revisao) ? doc.comentarios_revisao : [];
        lista.forEach((c) => {
          items.push({
            source: 'contratos_documentos',
            docId: doc.id,
            userId: doc.user_id,
            comentarioId: c.id,
            empresa: c.empresa || doc.dados_variaveis?.PARTE_REVELADORA_RAZAO || 'Empresa Sell-Side',
            autor: c.autor_nome || 'Representante Sell-Side',
            trecho: c.trecho_selecionado || '',
            comentario: c.comentario || '',
            agentes: c.agentes_envolvidos || ['Joaquim (Agente Jurídico)'],
            diagnostico: c.diagnostico_agentes || '',
            statusDecisao: c.status_decisao || 'pendente_aprovacao_cockpit',
            notaHumana: c.decisao_humana_nota || ''
          });
        });
      });

      aprovacoesCache.forEach((apr) => {
        if (state.selectedUserId && apr.user_id !== state.selectedUserId) return;
        const alreadyExists = items.some((i) => i.comentarioId === apr.comentario_id);
        if (!alreadyExists) {
          items.push({
            source: 'cockpit_aprovacoes',
            aprRowId: apr.id,
            docId: apr.contrato_id,
            userId: apr.user_id,
            comentarioId: apr.comentario_id || apr.id,
            empresa: apr.empresa_razao_social || 'Empresa Sell-Side',
            autor: 'Sell-Side',
            trecho: apr.trecho_original || '',
            comentario: apr.comentario_cliente || '',
            agentes: apr.agentes_envolvidos || ['Joaquim (Agente Jurídico)'],
            diagnostico: apr.diagnostico_agentes || '',
            statusDecisao: apr.status === 'pendente_humano' ? 'pendente_aprovacao_cockpit' : apr.status,
            notaHumana: ''
          });
        }
      });

      const pendentesCount = items.filter((i) => i.statusDecisao === 'pendente_aprovacao_cockpit').length;
      kpiPend.textContent = String(pendentesCount);
      if (pendentesCount > 0) {
        badge.style.display = 'inline-block';
        badge.textContent = String(pendentesCount);
      } else {
        badge.style.display = 'none';
      }

      if (items.length === 0) {
        container.innerHTML = `
          <div class="log-entry">
            <span>Nenhum comentário de cláusula do NDA pendente para o projeto selecionado. Quando um usuário clicar em <strong>"Adicionar Comentário"</strong> na aba NDA do <strong>index.html</strong>, a solicitação aparecerá aqui automaticamente.</span>
            <span class="log-tag">Sincronizado</span>
          </div>
        `;
        return;
      }

      container.innerHTML = '';
      items.forEach((item) => {
        const isHighlighted = targetComentarioIdParam && item.comentarioId === targetComentarioIdParam;
        const card = document.createElement('div');
        card.className = 'approval-card' + (isHighlighted ? ' highlighted' : '');
        card.innerHTML = `
          <div class="approval-header">
            <div style="font-size:0.78rem; font-weight:700; color:#f8fafc;">
              ${escapeHtml(item.empresa)} &bull; <span style="color:#2dd4bf;">${escapeHtml(item.comentarioId)}</span>
              <span style="font-weight:400; color:#94a3b8;">(${escapeHtml(item.autor)})</span>
            </div>
            <span class="log-tag">${escapeHtml(item.statusDecisao)}</span>
          </div>
          <div class="approval-quote">"${escapeHtml(item.trecho)}"</div>
          <div style="font-size:0.76rem; color:#f1f5f9;">
            <strong>Solicitação do Sell-Side:</strong> ${escapeHtml(item.comentario)}
          </div>
          <div class="approval-diag">
            <strong>Diagnóstico IA (${escapeHtml(item.agentes.join(', '))}):</strong> ${escapeHtml(item.diagnostico)}
          </div>
          <div class="field-mini">
            <label>Parecer consolidado do Admin / Revisor Humano (exibido ao cliente no index.html):</label>
            <input type="text" class="nota-decisao-input" value="${escapeHtml(item.notaHumana)}" placeholder="Ex.: Cláusula ajustada pontualmente para este projeto conforme parecer do Joaquim." />
          </div>
          <div class="consigliere-actions">
            <button type="button" class="btn-cons-primary btn-decidir-nda" data-decisao="aprovado_pontual_lead">
              Aprovar Pontual (Exclusivo deste Lead)
            </button>
            <button type="button" class="btn-cons-secondary btn-decidir-nda" data-decisao="aprovado_template_global">
              Aprovar p/ Template Padrão
            </button>
            <button type="button" class="btn-cons-danger btn-decidir-nda" data-decisao="mantido_original">
              Manter Cláusula Original
            </button>
          </div>
        `;

        card.querySelectorAll('.btn-decidir-nda').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const decisao = btn.dataset.decisao;
            const notaInput = card.querySelector('.nota-decisao-input').value.trim();
            await aplicarDecisaoComentarioNda(item, decisao, notaInput);
          });
        });

        container.appendChild(card);
      });
    }

    async function aplicarDecisaoComentarioNda(item, decisao, notaHumana) {
      const notaFinal = notaHumana || (
        decisao === 'aprovado_pontual_lead'
          ? 'Alteração pontual aprovada pela mesa jurídica (Joaquim + Admin) exclusivamente para este projeto.'
          : decisao === 'aprovado_template_global'
            ? 'Sugestão incorporada ao texto deste instrumento e aprovada para a template padrão.'
            : 'Após revisão da equipe jurídica e do Admin, a redação original da cláusula foi mantida.'
      );

      const doc = contratosCache.find((d) => d.id === item.docId);
      let updatedComentarios = [];
      if (doc && Array.isArray(doc.comentarios_revisao)) {
        updatedComentarios = doc.comentarios_revisao.map((c) => {
          if (c.id === item.comentarioId) {
            return {
              ...c,
              status_decisao: decisao,
              tipo_aplicacao: decisao === 'aprovado_pontual_lead' ? 'pontual_lead' : decisao === 'aprovado_template_global' ? 'template_global' : 'mantido_original',
              decisao_humana_nota: notaFinal,
              decidido_em: new Date().toISOString()
            };
          }
          return c;
        });
        doc.comentarios_revisao = updatedComentarios;
      }

      if (supabaseClient && doc) {
        try {
          await supabaseClient
            .from('contratos_documentos')
            .update({ comentarios_revisao: updatedComentarios })
            .eq('id', doc.id);

          await supabaseClient
            .from('cockpit_aprovacoes')
            .update({ status: decisao })
            .eq('comentario_id', item.comentarioId);
        } catch (err) {
          console.warn('Aviso ao persistir decisão no Supabase:', err);
        }
      }

      appendActivityLog(
        `<strong>[Aprovação NDA]</strong> Comentário <strong>${escapeHtml(item.comentarioId)}</strong> (${escapeHtml(item.empresa)}) marcado como <strong>${escapeHtml(decisao)}</strong>.`,
        'NDA'
      );
      renderNdaApprovals();
      showToast(`Decisão "${decisao}" registrada para ${item.comentarioId}.`);
    }

    document.getElementById('btnReabrirNdaCockpit')?.addEventListener('click', async () => {
      if (!state.selectedUserId && !currentEditingContrato) {
        showToast('Selecione um lead Sell-Side primeiro.');
        return;
      }
      if (supabaseClient) {
        if (state.selectedUserId) {
          await supabaseClient
            .from('profiles')
            .update({ nda_assinado: false, nda_hash: null, nda_assinado_at: null })
            .eq('id', state.selectedUserId);
        }
        if (currentEditingContrato) {
          await supabaseClient
            .from('contratos_documentos')
            .update({
              status_documento: 'aguardando_revisao',
              hash_assinatura: null,
              assinado_em: null,
              cockpit_aprovacao_pendente: false
            })
            .eq('id', currentEditingContrato.id);
        }
      }
      state.leadNdaAssinado = false;
      state.gates[1] = false;
      state.gates[6] = false;
      state.stagesDone[2] = false;
      state.vitrinePublished = false;
      saveState();
      syncUI();
      appendActivityLog(`<strong>[NDA Reaberto]</strong> Assinatura anterior de <strong>${escapeHtml(state.projectName)}</strong> invalidada; minuta reaberta para revisão no Cockpit.`, 'NDA');
      await syncFromSupabase(true);
      showToast('NDA reaberto para revisão no Cockpit!');
    });

    document.getElementById('btnLiberarVersaoDefinitiva').addEventListener('click', async () => {
      const editorText = document.getElementById('cockpitNdaMinutaEditor').value.trim();
      if (!editorText) {
        showToast('Nenhuma minuta carregada no editor para liberar.');
        return;
      }

      if (supabaseClient && currentEditingContrato) {
        try {
          const slugProjetoLiberacao = (state.projectName || 'projeto-sem-nome')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'projeto-sem-nome';
          const caminhoPdfLiberacao = `projeto/${slugProjetoLiberacao}/biblioteca-pdf/`;

          await supabaseClient
            .from('contratos_documentos')
            .update({
              minuta_texto: editorText,
              status_documento: 'versao_definitiva_liberada',
              cockpit_aprovacao_pendente: false,
              slug_projeto: slugProjetoLiberacao,
              caminho_pdf_biblioteca: caminhoPdfLiberacao,
              status_assinatura_d4sign: 'pendente'
            })
            .eq('id', currentEditingContrato.id);

          currentEditingContrato.slug_projeto = slugProjetoLiberacao;
          currentEditingContrato.caminho_pdf_biblioteca = caminhoPdfLiberacao;
          currentEditingContrato.status_assinatura_d4sign = 'pendente';
          currentEditingContrato.minuta_texto = editorText;
          currentEditingContrato.status_documento = 'versao_definitiva_liberada';

          let emailCliente = '';
          const targetUserId = currentEditingContrato.user_id || currentEditingContrato.profile_id || state.selectedUserId;
          if (targetUserId) {
            const { data: profData } = await supabaseClient
              .from('profiles')
              .select('email')
              .eq('id', targetUserId)
              .maybeSingle();
            emailCliente = (profData?.email || '').trim();
          }

          const nomeArquivoNda = `NDA_${slugProjetoLiberacao}_${String(currentEditingContrato.id).slice(0, 8)}.txt`;
          const { data: d4Res, error: d4Err } = await supabaseClient.functions.invoke('d4sign-nda', {
            body: {
              contrato_id: currentEditingContrato.id,
              nome_arquivo: nomeArquivoNda,
              texto_minuta: editorText,
              signatario_cliente_email: emailCliente,
              signatario_bbb_email: 'danilo@businessbrokers.com.br'
            }
          });

          if (d4Err || !d4Res?.ok) {
            const errDetail = d4Err?.message || d4Res?.error || 'Falha na comunicacao com D4Sign';
            document.getElementById('cockpitNdaDocStatus').textContent =
              `Documento ID: ${currentEditingContrato.id} • Liberado (D4Sign pendente: ${errDetail})`;
            appendActivityLog(`<strong>[D4Sign Alerta]</strong> NDA liberado no portal, mas o envio D4Sign retornou: <code>${escapeHtml(errDetail)}</code>.`, 'NDA');
            showToast(`NDA liberado, mas houve aviso na D4Sign: ${errDetail}`);
          } else {
            currentEditingContrato.status_assinatura_d4sign = 'enviado_d4sign';
            currentEditingContrato.d4sign_document_uuid = d4Res.d4sign_document_uuid;
            document.getElementById('cockpitNdaDocStatus').textContent =
              `Documento ID: ${currentEditingContrato.id} • Enviado D4Sign (${d4Res.d4sign_document_uuid})`;
            appendActivityLog(`<strong>[D4Sign Enviado]</strong> NDA de <strong>${escapeHtml(state.projectName)}</strong> enviado para assinatura digital (UUID: <code>${escapeHtml(d4Res.d4sign_document_uuid)}</code>).`, 'NDA');
            showToast('NDA definitivo liberado e enviado para assinatura na D4Sign!');
          }
        } catch (err) {
          showToast(`Erro ao atualizar Supabase: ${err.message}`);
          return;
        }
      }

      appendActivityLog(
        `<strong>[NDA Definitivo]</strong> Minuta consolidada de <strong>${escapeHtml(state.projectName)}</strong> liberada para assinatura digital no index.html.`,
        'NDA'
      );
      showToast('Versão definitiva do NDA liberada para o cliente assinar no index.html!');
    });

    document.getElementById('btnAuditarMinutaCockpit').addEventListener('click', async () => {
      const editorText = document.getElementById('cockpitNdaMinutaEditor').value.trim();
      if (!editorText) {
        showToast('Carregue ou cole uma minuta no editor antes de auditar.');
        return;
      }
      if (window.BBBridge && typeof window.BBBridge.joaquimAuditarContrato === 'function') {
        showToast('Enviando minuta para auditoria do Joaquim...');
        const res = await window.BBBridge.joaquimAuditarContrato({
          texto_contrato: editorText,
          metadados: { tipo_contrato: 'NDA_CONFIDENCIALIDADE', origem: 'cockpit_admin' }
        });
        if (res?.ok) {
          appendActivityLog(`<strong>[Joaquim Bridge]</strong> Auditoria jurídica concluída com sucesso para <strong>${escapeHtml(state.projectName)}</strong>.`, 'Joaquim');
          showToast('Auditoria do Joaquim aprovada!');
        } else {
          showToast('Auditoria retornou apontamentos. Verifique o log.');
        }
      } else {
        appendActivityLog(`<strong>[Joaquim]</strong> Revisão de consistência local registrada para <strong>${escapeHtml(state.projectName)}</strong>.`, 'Joaquim');
        showToast('Revisão jurídica registrada (BBBridge offline).');
      }
    });

    // ==================== EVENTOS DE UI E NAVEGAÇÃO ====================
    function enterDashboard(email) {
      document.getElementById('activeCredentialDisplay').textContent = email || 'danilo@businessbrokers.com.br';
      loginView.style.display = 'none';
      dashView.style.display = 'flex';
      const selInit = document.getElementById('supabaseLeadSelect');
      if (selInit && !targetUserIdParam) selInit.value = '';
      syncUI();
      if (typeof window.syncWorkspaceVisibilityBySelect === 'function') window.syncWorkspaceVisibilityBySelect();
      if (initialTabParam) {
        switchTab(initialTabParam);
      }
      syncFromSupabase(true);
    }

    function enterLogin() {
      setTimeout(function () { if (typeof window.renderCockpitTurnstile === 'function') { window.renderCockpitTurnstile(); } }, 150);
      dashView.style.display = 'none';
      loginView.style.display = 'flex';
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adminEmail').value.trim();
      const key = document.getElementById('adminKey').value.trim();
      loginError.style.display = 'none';

      if (!email || !key) {
        loginError.textContent = 'Informe o e-mail e a chave de acesso administrativa.';
        loginError.style.display = 'block';
        return;
      }

      if (typeof supabaseClient !== 'undefined' && supabaseClient && supabaseClient.auth) {
        try {
          const token = cockpitTurnstileToken || (window.turnstile && cockpitTurnstileWidgetId !== null ? window.turnstile.getResponse(cockpitTurnstileWidgetId) : "");
          const { data: authData, error: authErr } = await supabaseClient.auth.signInWithPassword({ email, password: key, options: token ? { captchaToken: token } : undefined });
          resetCockpitTurnstile();
          if (authErr || !authData?.session) {
            loginError.textContent = 'Falha na autenticação Supabase: ' + (authErr ? authErr.message : 'Sessão JWT não emitida.');
            loginError.style.display = 'block';
            return;
          }
          const { data: cockpitUser, error: cockpitUserErr } = await supabaseClient
            .from('cockpit_usuarios')
            .select('id, email, nome, role, ativo')
            .eq('id', authData.session.user.id)
            .eq('ativo', true)
            .maybeSingle();
          if (cockpitUserErr || !cockpitUser) {
            try { localStorage.removeItem(COCKPIT_STATE_KEY); } catch (e) {}
          state.selectedUserId = ''; state.projectName = ''; state.leadRazaoSocial = ''; state.leadCnpj = ''; state.leadRepresentante = '';
          await supabaseClient.auth.signOut();
            loginError.textContent = 'Acesso negado: utilizador não autorizado em cockpit_usuarios.';
            loginError.style.display = 'block';
            return;
          }
        } catch (authEx) {
          resetCockpitTurnstile();
          loginError.textContent = 'Erro de ligação ao Supabase Auth: ' + (authEx?.message || authEx);
          loginError.style.display = 'block';
          return;
        }
      }

      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
        email,
        loggedAt: new Date().toISOString()
      }));
      enterDashboard(email);
      if (typeof syncFromSupabase === 'function') syncFromSupabase(true);
      if (typeof window.initEmpresasSupabaseCockpit === 'function') {
        window.initEmpresasSupabaseCockpit();
        if (typeof supabaseClient !== "undefined" && supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.onAuthStateChange === "function") {
          supabaseClient.auth.onAuthStateChange((ev) => {
            if (ev === "SIGNED_IN" || ev === "INITIAL_SESSION") window.initEmpresasSupabaseCockpit();
          });
        }
      }
      showToast('Acesso ao Cockpit Admin liberado.');
    });

    document.getElementById('btnLogoutCockpit').addEventListener('click', async () => {
      try { localStorage.removeItem(COCKPIT_STATE_KEY); } catch (e) {}
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      state.selectedUserId = '';
      state.projectName = '';
      state.leadRazaoSocial = '';
      const sel = document.getElementById('supabaseLeadSelect');
      if (sel) sel.value = '';
      syncUI();
      if (typeof window.syncProjectNameFieldState === 'function') window.syncProjectNameFieldState();
      if (supabaseClient && supabaseClient.auth) {
        try { await supabaseClient.auth.signOut(); } catch (e) {}
      }
      enterLogin();
    });

    document.getElementById('btnSincronizarSupabase').addEventListener('click', () => {
      syncFromSupabase(false);
      if (typeof window.initEmpresasSupabaseCockpit === 'function') window.initEmpresasSupabaseCockpit();
    });

    document.getElementById('btnRecarregarAprovacoes').addEventListener('click', () => {
      syncFromSupabase(false);
    });

    document.getElementById('supabaseLeadSelect').addEventListener('change', (e) => {
      applySelectedLead(e.target.value);
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });

    document.querySelectorAll('.stage-item[data-stage]').forEach((item) => {
      const id = item.dataset.stage;
      const title = item.querySelector('.stage-title').textContent;
      const pill = item.querySelector('.stage-pill');
      pill.addEventListener('click', () => {
        state.stagesDone[id] = !state.stagesDone[id];
        saveState();
        syncUI();
        appendActivityLog(
          `<strong>[Esteira]</strong> Etapa <strong>${escapeHtml(title)}</strong> marcada como <strong>${state.stagesDone[id] ? 'Concluída' : 'Em Curso'}</strong>.`,
          `Etapa ${id}`
        );
      });
    });

    document.getElementById('btnSalvarProjeto').addEventListener('click', async () => {
      const val = document.getElementById('projectNameInput').value.trim() || 'Projeto Sell-Side';
      const slugProjeto = val
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'projeto-sell-side';
      const caminhoBibliotecaProjeto = `projeto/${slugProjeto}/biblioteca-pdf/`;

      state.projectName = val;
      state.slugProjeto = slugProjeto;
      state.caminhoBibliotecaProjeto = caminhoBibliotecaProjeto;
      if (Array.isArray(profilesCache) && state.selectedUserId) {
        const pLocal = profilesCache.find((p) => String(p.id) === String(state.selectedUserId));
        if (pLocal) pLocal.codinome_projeto = val;
      }
      const alertBoxNow = document.getElementById('projectNameAlert');
      if (alertBoxNow) alertBoxNow.style.display = 'none';
      const inpNow = document.getElementById('projectNameInput');
      if (inpNow) {
        inpNow.value = val;
        inpNow.style.borderColor = '';
      }
      saveState();
      syncUI();
      if (typeof window.syncProjectNameFieldState === 'function') window.syncProjectNameFieldState();

      if (window.BBBridge && typeof window.BBBridge.joaquimGerarDocumentos === 'function') {
        try {
          await window.BBBridge.joaquimGerarDocumentos({
            tipo_contrato: 'INIT_BIBLIOTECA_PROJETO',
            texto_contrato: '',
            metadados: {
              projeto: val,
              slug_projeto: slugProjeto,
              caminho_pdf_biblioteca: caminhoBibliotecaProjeto,
              apenas_criar_pasta: true
            },
            gerar_pdf: false
          });
        } catch (e) {}
      }

      if (supabaseClient && state.selectedUserId) {
        try {
          await supabaseClient
            .from('profiles')
            .update({ codinome_projeto: val })
            .eq('id', state.selectedUserId);
        } catch (e) {}
      }

      appendActivityLog(`<strong>[Projeto]</strong> Nome interno atualizado para <strong>${escapeHtml(val)}</strong>.`, 'Projeto');
      showToast(`Projeto "${val}" salvo para todos os agentes.`);
    });

    function submitAdminCommand() {
      const input = document.getElementById('adminCommandInput');
      const cmd = input.value.trim();
      if (!cmd) {
        showToast('Digite um comando para os agentes.');
        return;
      }
      appendActivityLog(`<strong>[Comando Admin]</strong> "${escapeHtml(cmd)}" enviado à mesa de agentes (${escapeHtml(state.projectName)}).`, 'Comando');
      input.value = '';
      showToast('Comando registrado no log de governança.');
    }

    document.getElementById('btnEnviarComando').addEventListener('click', submitAdminCommand);
    document.getElementById('adminCommandInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitAdminCommand();
      }
    });

    document.querySelectorAll('.gate-checkbox').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.gates[cb.dataset.gateId] = cb.checked;
        if (!cb.checked) state.vitrinePublished = false;
        saveState();
        updateGateStatus();
      });
    });

    document.getElementById('btnPublicarVitrine').addEventListener('click', () => {
      const gateCheckboxes = document.querySelectorAll('.gate-checkbox');
      const checked = Array.from(gateCheckboxes).filter((cb) => cb.checked).length;
      if (checked < gateCheckboxes.length) {
        showToast(`Existem ${gateCheckboxes.length - checked} trava(s) pendente(s) no Release Gate.`);
        return;
      }
      state.vitrinePublished = true;
      state.stagesDone['6'] = true;
      saveState();
      syncUI();
      appendActivityLog(`<strong>[Vitrine Release Gate]</strong> <strong>${escapeHtml(state.projectName)}</strong> publicado na Vitrine e varredura Maris liberada.`, 'Vitrine');
      showToast('Projeto publicado na Vitrine e Maris liberada!');
    });

    document.getElementById('btnCongelarBase').addEventListener('click', () => {
      const ver = document.getElementById('novaVersaoInput').value.trim() || state.draftVersion;
      state.baseVersion = ver;
      state.draftVersion = ver;
      state.versionStatus = 'Estado: CONGELADA';
      saveState();
      syncUI();
      appendActivityLog(`<strong>[Versão]</strong> Base <strong>${escapeHtml(ver)}</strong> congelada com trava anti-retrabalho.`, 'Versão');
      showToast(`Base ${ver} congelada.`);
    });

    document.getElementById('btnAplicarRevisao').addEventListener('click', () => {
      const novaVer = document.getElementById('novaVersaoInput').value.trim();
      const motivo = document.getElementById('motivoVersaoInput').value.trim();
      const essencial = document.getElementById('checkAlteracaoEssencial').checked;

      if (novaVer) state.draftVersion = novaVer;
      if (motivo) state.versionReason = motivo;
      state.isCritical = essencial;
      state.versionStatus = essencial ? 'Estado: REVISÃO CRÍTICA' : 'Estado: ATUALIZADO';
      saveState();
      syncUI();
      appendActivityLog(
        `<strong>[Revisão Sell-Side]</strong> Atualização aplicada${novaVer ? ` (<strong>${escapeHtml(novaVer)}</strong>)` : ''}${motivo ? ` — ${escapeHtml(motivo)}` : ''}${essencial ? ' [Essencial/Crítica]' : ''}.`,
        'Revisão'
      );
      showToast('Atualização Sell-Side aplicada.');
    });

    document.getElementById('btnAprovarRevisao')?.addEventListener('click', () => {
      const inst = (document.getElementById('consigliereInstrucao')?.value || '').trim();
      if (document.getElementById('consigliereStatusBody')) if (document.getElementById('consigliereStatusBody')) document.getElementById('consigliereStatusBody').textContent =
        `Base ${state.baseVersion} aprovada pelo Admin. Cenário alternativo hipotético gerado para maximização de valuation de ${state.projectName}.`;
      appendActivityLog(
        `<strong>[Consigliere]</strong> Revisão aprovada pelo Admin; cenário alternativo gerado e mesa de agentes liberada${inst ? ` (Instrução: ${escapeHtml(inst)})` : ''}.`,
        'Consigliere'
      );
      showToast('Revisão aprovada e cenário alternativo gerado pelo Consigliere.');
    });

    document.getElementById('btnAjustarMesa')?.addEventListener('click', () => {
      const inst = (document.getElementById('consigliereInstrucao')?.value || '').trim();
      appendActivityLog(
        `<strong>[Consigliere]</strong> Ajuste de mesa solicitado pelo Admin${inst ? `: "${escapeHtml(inst)}"` : ''}.`,
        'Mesa'
      );
      showToast('Ajuste de mesa registrado para o Consigliere.');
    });

    document.getElementById('btnRejeitarConsigliere')?.addEventListener('click', () => {
      appendActivityLog('<strong>[Consigliere]</strong> Proposta/cenário alternativo rejeitado pelo Admin.', 'Bloqueio');
      showToast('Parecer do Consigliere rejeitado.');
    });

    document.querySelectorAll('.btn-agent-ping').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const agent = btn.dataset.agent;
        const cleanProfileId = state.selectedUserId || null;

        if (agent === 'Consigliere') {
          appendActivityLog(`<strong>[Orquestração]</strong> Disparando Rota 5 (VDR, Due Diligence &amp; LOI/SPA) para <strong>${escapeHtml(state.projectName)}</strong>...`, 'Consigliere');
          showToast('A acionar Consigliere (Rota 5)...');
          try {
            const resp = await fetch('https://businessbrokersbrasil.app.n8n.cloud/webhook/business-brokers-fluxo', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                rota: 'rota_5',
                origem: 'cockpit_mesa_multiagente',
                profile_id: cleanProfileId,
                nome_projeto: state.projectName || null,
                etapa_atual: 'VDR e Due Diligence / Fechamento'
              })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            appendActivityLog(`<strong>[Consigliere]</strong> Rota 5 executada — aguardando aprovação humana (<code>pending_human_approval</code>).`, 'Consigliere');
            showToast('Rota 5 enviada ao Consigliere com sucesso.');
            if (typeof supabaseClient !== 'undefined' && supabaseClient && cleanProfileId) {
              const { data: prof } = await supabaseClient.from('profiles').select('curadoria_handoff').eq('id', cleanProfileId).maybeSingle();
              const { data: logs } = await supabaseClient.from('agent_logs').select('*').order('created_at', { ascending: false }).limit(10);
              window.__BBB_LATEST_CONSIGLIERE__ = { curadoria_handoff: prof?.curadoria_handoff || null, agent_logs: logs || [] };
            }
          } catch (err) {
            appendActivityLog(`<strong>[Consigliere]</strong> Falha ao acionar Rota 5: ${escapeHtml(err.message || String(err))}.`, 'Consigliere');
            showToast('Erro ao acionar Consigliere.');
          }
          return;
        }

        appendActivityLog(`<strong>[Orquestração]</strong> Parecer/atualização solicitado diretamente ao agente <strong>${escapeHtml(agent)}</strong> (${escapeHtml(state.projectName)}).`, agent);
        showToast(`Solicitação enviada para ${agent}.`);
      });
    });

    document.querySelectorAll('[data-doc-tipo]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tipoContrato = btn.dataset.docTipo;
        const minuta = document.getElementById('cockpitNdaMinutaEditor').value.trim();
        if (window.BBBridge && typeof window.BBBridge.joaquimGerarDocumentos === 'function' && minuta) {
          const slugProjeto = (state.projectName || 'projeto-sem-nome')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'projeto-sem-nome';
          const pastaBibliotecaPdf = `projeto/${slugProjeto}/biblioteca-pdf`;

          showToast(`Gerando DOCX/PDF de ${tipoContrato} em ${pastaBibliotecaPdf}/...`);
          const res = await window.BBBridge.joaquimGerarDocumentos({
            tipo_contrato: tipoContrato,
            texto_contrato: minuta,
            metadados: {
              tipo_contrato: tipoContrato,
              projeto: state.projectName,
              slug_projeto: slugProjeto,
              caminho_pdf_biblioteca: `${pastaBibliotecaPdf}/`
            },
            gerar_pdf: true
          });
          if (res?.ok) {
            appendActivityLog(`<strong>[Joaquim]</strong> Arquivos DOCX/PDF de <strong>${escapeHtml(tipoContrato)}</strong> gerados em <code>${escapeHtml(pastaBibliotecaPdf)}/</code>.`, 'DOCX/PDF');
            showToast(`DOCX e PDF de ${tipoContrato} gerados em ${pastaBibliotecaPdf}!`);
          } else {
            showToast('Falha ao gerar DOCX/PDF via BBBridge.');
          }
        } else {
          showToast('Conecte o BBBridge ou carregue uma minuta na aba Aprovações NDA para gerar DOCX/PDF.');
        }
      });
    });

    document.querySelectorAll('[data-doc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const docName = btn.dataset.doc;
        const content = [
          `BUSINESS BROKERS BRASIL INTERMEDIAÇÃO DE NEGÓCIOS LTDA.`,
          `CNPJ: 18.226.523/0001-16 | Foro: Caxias do Sul/RS`,
          `Documento: ${docName}`,
          `Projeto / Empresa: ${state.projectName} (${state.leadRazaoSocial} — CNPJ ${state.leadCnpj})`,
          `Versão Base: ${state.baseVersion} (Rascunho: ${state.draftVersion})`,
          `Responsável Jurídico: Agente Joaquim`,
          `Data de Emissão: ${new Date().toLocaleString('pt-BR')}`,
          `------------------------------------------------------------`,
          `Este documento integra o pacote controlado da esteira Sell-Side`,
          `e está sujeito às travas do Vitrine Release Gate e sigilo.`
        ].join('\n');

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${docName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${state.baseVersion}.txt`;
        a.click();
        URL.revokeObjectURL(url);

        appendActivityLog(`<strong>[Joaquim]</strong> Resumo <strong>${escapeHtml(docName)}</strong> (${escapeHtml(state.baseVersion)}) exportado.`, 'Documento');
        showToast(`Arquivo "${docName}" baixado.`);
      });
    });

    document.getElementById('btnExportarSnapshot').addEventListener('click', () => {
      const snapshot = {
        exportedAt: new Date().toISOString(),
        ...state,
        contratoAtivo: currentEditingContrato ? { id: currentEditingContrato.id, status: currentEditingContrato.status_documento } : null
      };
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cockpit-snapshot-${state.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${state.draftVersion}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Snapshot JSON do Cockpit exportado.');
    });

    document.getElementById('btnLimparLogs').addEventListener('click', () => {
      localStorage.removeItem(COCKPIT_STATE_KEY);
      state = loadState();
      syncUI();
      syncFromSupabase(true);
      showToast('Estado local e logs restaurados para o padrão.');
    });

    (function boot() {
      try {
        const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.email) {
            enterDashboard(parsed.email);
            return;
          }
        }
      } catch (e) {}

      if (initialTabParam === 'aprovacoes' && (targetUserIdParam || targetComentarioIdParam)) {
        enterDashboard('danilo@businessbrokers.com.br');
        return;
      }

      if (typeof supabaseClient !== 'undefined' && supabaseClient && supabaseClient.auth) {
        supabaseClient.auth.getSession().then(({ data }) => {
          const sbEmail = data?.session?.user?.email;
          if (sbEmail) {
            sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({
              email: sbEmail,
              loggedAt: new Date().toISOString()
            }));
            enterDashboard(sbEmail);
            if (typeof window.initEmpresasSupabaseCockpit === 'function') {
              window.initEmpresasSupabaseCockpit();
            }
          } else {
            enterLogin();
          }
        }).catch(() => enterLogin());
        return;
      }

      enterLogin();
    })();


