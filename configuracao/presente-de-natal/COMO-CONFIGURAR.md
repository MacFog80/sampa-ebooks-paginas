# Presente de Natal · presente.sampa.group

Página gratuita de captação (sem checkout). Pasta publicada: `presente-de-natal/`.

## 1. Colocar o PDF (2 min)
Salve o e-book com o nome exato `Caminho-de-Fe-e-Sabedoria_Natal-2026.pdf` dentro de `presente-de-natal/` e suba ao GitHub (limite da Cloudflare Pages: 25 MB por arquivo).
A página detecta o PDF sozinha: com ele, mostra o botão **Baixar o meu presente** logo após o cadastro; sem ele, diz que o presente chegará por e-mail.

## 2. Guardar os cadastros numa planilha + enviar o e-mail (10 min, grátis)
1. Crie uma planilha no Google Sheets (ex.: "Leads · Presente de Natal 2026").
2. Menu **Extensões > Apps Script**. Apague o conteúdo e cole `apps-script-leads.gs` inteiro. Salve.
3. Selecione a função `testar` e clique em **Executar**. Autorize o acesso (planilha e Gmail). Deve aparecer a aba "Leads" com 1 linha de teste e chegar um e-mail para você.
4. **Implantar > Nova implantação > Tipo: App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Implantar e copie a URL que termina em `/exec`.
5. No `presente-de-natal/index.html`, no bloco **CONFIGURE AQUI** (fim do arquivo), cole a URL em `LEADS_URL = "https://script.google.com/macros/s/.../exec";` e suba ao GitHub.

Observações:
- O Gmail gratuito envia até cerca de 100 e-mails por dia via Apps Script (Google Workspace: cerca de 1.500). Se passar disso, os cadastros continuam salvos na planilha; dá para enviar o restante depois.
- E-mails repetidos são gravados como "repetido" e não recebem o presente duas vezes.
- Ao alterar o script, use **Implantar > Gerenciar implantações > Editar > Nova versão** para manter a mesma URL.

## 3. Cloudflare Pages + subdomínio
1. Cloudflare (conta dos e-books) > Workers & Pages > Criar > Pages > Conectar ao Git > `MacFog80/sampa-ebooks-paginas`.
2. Nome do projeto: `presente-de-natal`. Branch: `main`. Preset: Nenhum. Comando de build: vazio. Diretório de saída: `presente-de-natal`.
3. No projeto > Domínios personalizados > `presente.sampa.group`.
4. Na conta Cloudflare onde fica o DNS do sampa.group: DNS > Adicionar registro > **CNAME**, nome `presente`, destino `presente-de-natal.pages.dev`, proxy **ativado** (nuvem laranja).

## Teste final
Abra presente.sampa.group no celular, preencha com seu e-mail e confira: linha na planilha, e-mail recebido e botão de download.
