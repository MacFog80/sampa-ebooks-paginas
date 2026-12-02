/**
 * Presente de Natal 2026 · Caminho de Fé e Sabedoria
 * Recebe os cadastros de presente.sampa.group, grava na planilha e envia o e-mail com o presente.
 *
 * Como usar: abra a planilha do Google > Extensões > Apps Script, apague o que houver,
 * cole este arquivo inteiro, ajuste as 3 variáveis abaixo e publique como "App da Web"
 * (passo a passo em COMO-CONFIGURAR.md).
 */
var PDF_URL      = 'https://presente.sampa.group/Caminho-de-Fe-e-Sabedoria_Natal-2026.pdf';
var ENVIAR_EMAIL = true;               // false = só grava na planilha
var REMETENTE    = 'Maclean Oliveira Fogaça';
var ABA          = 'Leads';

function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim().toLowerCase();
  var nome  = String(p.nome || '').trim().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || nome.length < 3 || p.site) {
    return ContentService.createTextOutput('ignorado');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(ABA) || ss.insertSheet(ABA);
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Data/hora', 'Nome', 'Nascimento', 'E-mail', 'Consentimento LGPD', 'Origem', 'Campanha', 'Código', 'E-mail enviado']);
      sh.setFrozenRows(1);
    }
    // evita reenviar o presente para o mesmo e-mail
    var jaExiste = sh.getLastRow() > 1 && sh.getRange(2, 4, sh.getLastRow() - 1, 1).getValues()
      .some(function (r) { return String(r[0]).toLowerCase() === email; });

    var enviado = 'não';
    if (ENVIAR_EMAIL && !jaExiste) {
      MailApp.sendEmail({
        to: email,
        name: REMETENTE,
        subject: 'Seu presente de Natal chegou · Caminho de Fé e Sabedoria',
        htmlBody: corpoEmail(nome.split(' ')[0])
      });
      enviado = 'sim';
    } else if (jaExiste) {
      enviado = 'repetido';
    }

    sh.appendRow([new Date(), nome, p.nasc || '', email, p.aceite || '', p.origem || '', p.campanha || '', p.codigo || '', enviado]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

function corpoEmail(primeiroNome) {
  return '' +
    '<div style="max-width:560px;margin:0 auto;padding:32px 24px;background:#1B2236;color:#FAF7EF;font-family:Georgia,serif;text-align:center;border:1px solid #C8960F">' +
      '<p style="letter-spacing:4px;font-size:11px;color:#E2B53A;text-transform:uppercase;margin:0">Trilogia 2027 · Volume 1 · Alma</p>' +
      '<h1 style="font-size:30px;margin:18px 0 6px;color:#E2B53A">Seu presente de Natal chegou, ' + primeiroNome + '!</h1>' +
      '<p style="font-size:18px;margin:0 0 22px">Caminho de Fé e Sabedoria</p>' +
      '<p style="font-size:16px;line-height:1.6;color:#EDE4CC">31 dias do Advento ao Natal, uma página por dia: Palavra, oração e um propósito. Dez minutos por dia bastam.</p>' +
      '<p style="margin:28px 0"><a href="' + PDF_URL + '" style="display:inline-block;background:#E2B53A;color:#1B2236;text-decoration:none;padding:16px 30px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold;letter-spacing:1px">BAIXAR O MEU PRESENTE</a></p>' +
      '<p style="font-size:20px;font-style:italic;color:#E2B53A;margin:0">Feliz e Santo Natal.</p>' +
      '<p style="font-size:14px;color:#CDBF9C;margin:18px 0 0">Com carinho,<br>Maclean Oliveira Fogaça · @macleanoliveirafogaza</p>' +
    '</div>' +
    '<p style="max-width:560px;margin:12px auto;font-family:Arial,sans-serif;font-size:11px;color:#777;text-align:center">Você recebeu este e-mail porque pediu o presente em presente.sampa.group. Para excluir seus dados, responda a este e-mail.</p>';
}

/** Rode esta função 1 vez no editor para autorizar planilha e e-mail. */
function testar() {
  doPost({ parameter: { nome: 'Teste Interno', email: Session.getActiveUser().getEmail(), nasc: '1990-01-01', aceite: 'sim', origem: 'teste', codigo: 'CFS-NAT2026-V1-ED1' } });
}
