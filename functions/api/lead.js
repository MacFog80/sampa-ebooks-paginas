/**
 * POST /api/lead  ·  Cloudflare Pages Function
 *
 * Recebe o cadastro do Presente de Natal (presente.sampa.group) e envia um aviso
 * por e-mail (Resend) para a caixa da equipe. O lead já foi gravado no Supabase
 * pela própria página; aqui é só a cópia por e-mail.
 *
 * Variáveis no projeto Pages (Settings > Variables and Secrets):
 *   RESEND_API_KEY  (Secret, obrigatória)  chave do Resend
 *   LEADS_TO        (opcional)  destino. Padrão: gifts@sampa.group
 *   MAIL_FROM       (opcional)  remetente de domínio verificado no Resend.
 *                               Padrão: Presente de Natal <presente@sampa.school>
 *
 * A pasta functions/ fica na raiz do repositório, então esta rota existe em todos
 * os projetos Pages do repo. Sem RESEND_API_KEY ela responde 404 e não faz nada,
 * por isso só fica ativa no projeto presente-de-natal.
 */

const PADRAO_PARA = "gifts@sampa.group";
const PADRAO_DE = "Presente de Natal <presente@sampa.school>";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const limpa = (v, max) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

async function lerCorpo(request) {
  const tipo = request.headers.get("content-type") || "";
  if (tipo.includes("application/json")) return await request.json();
  // a página envia URLSearchParams (application/x-www-form-urlencoded)
  const texto = await request.text();
  return Object.fromEntries(new URLSearchParams(texto));
}

async function chaveIdempotencia(email, codigo) {
  const dados = new TextEncoder().encode(`${email.toLowerCase()}|${codigo}`);
  const hash = await crypto.subtle.digest("SHA-256", dados);
  return "lead-" + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

export async function onRequestPost({ request, env }) {
  if (!env.RESEND_API_KEY) return json(404, { ok: false });

  // só aceita envios vindos da própria página
  const origem = request.headers.get("origin");
  if (origem && new URL(origem).host !== new URL(request.url).host) return json(403, { ok: false });

  if (Number(request.headers.get("content-length") || 0) > 8192) return json(413, { ok: false });

  let d;
  try {
    d = await lerCorpo(request);
  } catch {
    return json(400, { ok: false, erro: "corpo inválido" });
  }

  if (d.site) return json(200, { ok: true }); // robô (campo isca)

  const lead = {
    nome: limpa(d.nome, 120),
    nasc: limpa(d.nasc, 10),
    email: limpa(d.email, 160),
    whatsapp: limpa(d.whatsapp, 15).replace(/\D/g, ""),
    codigo: limpa(d.codigo, 60),
    origem: limpa(d.origem, 300),
    campanha: limpa(d.campanha, 150),
  };

  if (lead.nome.length < 5) return json(400, { ok: false, erro: "nome" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) return json(400, { ok: false, erro: "email" });
  if (!/^55[1-9][0-9]9?[0-9]{8}$/.test(lead.whatsapp)) return json(400, { ok: false, erro: "whatsapp" });

  const linhas = [
    ["Nome", lead.nome],
    ["Nascimento", lead.nasc],
    ["E-mail", lead.email],
    ["WhatsApp", `+${lead.whatsapp}`],
    ["Código", lead.codigo],
    ["Origem", lead.origem],
    ["Campanha", lead.campanha || "—"],
    ["Recebido em", new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })],
  ];

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f4ef;font-family:Arial,Helvetica,sans-serif;color:#1f2933">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e1d8;border-radius:8px">
<tr><td style="padding:20px 24px;border-bottom:1px solid #e5e1d8"><h1 style="margin:0;font-size:18px">Novo cadastro · Presente de Natal 2026</h1></td></tr>
<tr><td style="padding:16px 24px"><table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">
${linhas.map(([k, v]) => `<tr><td style="padding:6px 0;color:#6b7280;width:130px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join("")}
</table></td></tr>
<tr><td style="padding:14px 24px;border-top:1px solid #e5e1d8;font-size:12px;color:#6b7280">Lead também gravado no Supabase (presente_natal_leads). Responda este e-mail para falar direto com o lead.</td></tr>
</table></body></html>`;

  const texto = linhas.map(([k, v]) => `${k}: ${v}`).join("\n");

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": await chaveIdempotencia(lead.email, lead.codigo),
    },
    body: JSON.stringify({
      from: env.MAIL_FROM || PADRAO_DE,
      to: [env.LEADS_TO || PADRAO_PARA],
      reply_to: lead.email,
      subject: `Novo lead · Presente de Natal · ${lead.nome}`,
      html,
      text: texto,
      tags: [{ name: "campanha", value: "presente-natal-2026" }],
    }),
  });

  if (!r.ok) {
    console.log("resend falhou", r.status, await r.text());
    return json(502, { ok: false });
  }
  return json(200, { ok: true });
}
