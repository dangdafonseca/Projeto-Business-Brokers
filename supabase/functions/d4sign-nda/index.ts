import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const d4ApiUrl = (Deno.env.get("D4SIGN_API_URL") || "https://secure.d4sign.com.br/api/v1").replace(/\/$/, "");
    const d4Token = Deno.env.get("D4SIGN_TOKEN_API") || "";
    const d4Crypt = Deno.env.get("D4SIGN_CRYPT_KEY") || "";
    const d4Safe = Deno.env.get("D4SIGN_SAFE_UUID") || "";

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const url = new URL(req.url);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

    // 1. Webhook de retorno da D4Sign (documento finalizado/assinado)
    if (url.searchParams.get("webhook") === "1" || body?.uuid) {
      const docUuid = String(body?.uuid || "").trim();
      const typePost = String(body?.type_post || "");
      if (docUuid) {
        const isFinished = typePost === "1" || body?.statusId === "4";
        await supabase
          .from("contratos_documentos")
          .update({
            status_assinatura_d4sign: isFinished ? "assinado" : "em_assinatura",
            d4sign_webhook_payload: body,
            ...(isFinished ? { d4sign_assinado_em: new Date().toISOString(), status_documento: "assinado" } : {}),
          })
          .eq("d4sign_document_uuid", docUuid);
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Disparo do NDA definitivo a partir do Cockpit
    const { contrato_id, nome_arquivo, texto_minuta, signatario_cliente_email, signatario_bbb_email } = body;
    if (!contrato_id || !texto_minuta) {
      return new Response(JSON.stringify({ ok: false, error: "contrato_id e texto_minuta sao obrigatorios." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!d4Token || !d4Crypt || !d4Safe) {
      return new Response(JSON.stringify({ ok: false, error: "Secrets D4SIGN_TOKEN_API, D4SIGN_CRYPT_KEY ou D4SIGN_SAFE_UUID nao configurados." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authQuery = `tokenAPI=${encodeURIComponent(d4Token)}&cryptKey=${encodeURIComponent(d4Crypt)}`;
    const base64Doc = btoa(unescape(encodeURIComponent(texto_minuta)));

    const uploadRes = await fetch(`${d4ApiUrl}/documents/${d4Safe}/uploadbinary?${authQuery}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base64_binary_file: base64Doc,
        mime_type: "text/plain",
        name: nome_arquivo || `NDA_${contrato_id}.txt`,
      }),
    });
    const uploadJson = await uploadRes.json();
    const docUuid = uploadJson?.uuid;
    if (!docUuid) {
      return new Response(JSON.stringify({ ok: false, error: "Falha no upload D4Sign", detail: uploadJson }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const signers = [];
    if (signatario_cliente_email) {
      signers.push({ email: signatario_cliente_email, act: "1", foreign: "0", certificadoicpbr: "0", assinatura_presencial: "0" });
    }
    if (signatario_bbb_email) {
      signers.push({ email: signatario_bbb_email, act: "1", foreign: "0", certificadoicpbr: "0", assinatura_presencial: "0" });
    }

    if (signers.length > 0) {
      await fetch(`${d4ApiUrl}/documents/${docUuid}/createlist?${authQuery}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signers }),
      });

      await fetch(`${d4ApiUrl}/documents/${docUuid}/sendtosigner?${authQuery}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Seu NDA da Business Brokers Brasil esta pronto para assinatura digital.",
          skip_email: "0",
          workflow: "0",
        }),
      });
    }

    await supabase
      .from("contratos_documentos")
      .update({
        status_assinatura_d4sign: "enviado_d4sign",
        d4sign_document_uuid: docUuid,
        d4sign_safe_uuid: d4Safe,
        d4sign_enviado_em: new Date().toISOString(),
      })
      .eq("id", contrato_id);

    return new Response(JSON.stringify({ ok: true, d4sign_document_uuid: docUuid }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});