const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'nexus-fms-backend', 'n8n-workflows', 'Nexus_Inbound_Email_Work_Orders.json'),
  path.join(__dirname, '..', 'nexusfms_backend-client-github', 'n8n-workflows', 'Nexus_Inbound_Email_Work_Orders.json')
];

const newJsCode = `// Step 2: Deterministic Pre-Classification Filter (P0-3 Approval Safety)
const item = $input.first().json;
const subject = (item.subject || '').trim();
const body = (item.bodyPreview || item.body?.content || '').trim();
const fromAddress = item.from?.emailAddress?.address || '';

// Explicit approval intent patterns (broad approval phrases, excludes generic 'Re: Quote')
const approvalPatterns = [
  /\\b(approved|approve|proceed|go\\s*ahead|accepted|accept|confirmed|proceeding)\\b/i,
  /quote\\s*(is\\s*)?approved/i,
  /proceed\\s*(with\\s*(the\\s*)?(quote|work|repair|job))?/i,
  /go\\s*ahead\\s*(with\\s*(the\\s*)?(quote|work|repair|job))?/i,
  /approval\\s*confirmed/i,
  /please\\s*(proceed|go\\s*ahead|approve)/i,
  /ok\\s*to\\s*proceed/i,
  /customer\\s*(accepts|approves)\\s*quote/i,
  /partial\\s*approval/i,
  /approved\\s*up\\s*to\\s*([£$€]?\\d+)/i
];

const hasDeterministicApproval = approvalPatterns.some(p => p.test(subject) || p.test(body));

return [{
  json: {
    messageId: item.id,
    internetMessageId: item.internetMessageId || item.id,
    subject: subject,
    bodySnippet: body.substring(0, 4000),
    fromEmail: fromAddress,
    fromName: item.from?.emailAddress?.name || '',
    hasAttachments: Boolean(item.hasAttachments),
    isDeterministicApproval: hasDeterministicApproval
  }
}];`;

files.forEach(file => {
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const filterNode = data.nodes.find(n => n.name === 'Deterministic Filter');
    if (filterNode) {
      filterNode.parameters.jsCode = newJsCode;
      fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
      console.log('Successfully updated:', file);
    }
  } else {
    console.warn('File not found:', file);
  }
});

