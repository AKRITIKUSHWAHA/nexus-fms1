const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'nexus-fms-backend', 'controllers', 'webhook.controller.js'),
  path.join(__dirname, '..', 'nexusfms_backend-client-github', 'controllers', 'webhook.controller.js')
];

const checkHook = `    // Normalized canonical RFC 5322 Message-ID (max 255 chars)
    const normalizedRefId = rawRefId.slice(0, 255);

    // Strict Safety Gate: Reject accounting/financial documents (Remittance Advices, Statements, Receipts)
    const financialDocPatterns = [
      /\\bremittance(\\s*advice)?\\b/i,
      /\\blandlord\\s*statement\\b/i,
      /\\brent\\s*statement\\b/i,
      /\\bstatement\\s*of\\s*account\\b/i,
      /\\bpayment\\s*(received|confirmation|receipt|advice|processed)\\b/i,
      /\\bproof\\s*of\\s*payment\\b/i,
      /\\bbacs\\s*(payment|transfer)\\b/i,
      /\\bcredit\\s*note\\b/i,
      /\\baccount\\s*statement\\b/i,
      /\\bmonthly\\s*statement\\b/i
    ];
    const isFinancialEmail = financialDocPatterns.some(p => p.test(normalizedTitle) || p.test(normalizedDesc) || p.test(subject || ''));
    if (isFinancialEmail) {
      console.warn(\`[Webhook Quotes] 🛑 Rejected non-work-order financial email: "\${normalizedTitle}" from \${normalizedSenderEmail}\`);
      return res.status(422).json({
        success: false,
        message: 'Rejected: Email is an accounting/remittance/statement document, not a maintenance fault work order.',
      });
    }`;

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let text = fs.readFileSync(file, 'utf8');
  const isCRLF = text.includes('\r\n');
  const target = `    // Normalized canonical RFC 5322 Message-ID (max 255 chars)\n    const normalizedRefId = rawRefId.slice(0, 255);`;
  const targetCRLF = target.replace(/\n/g, '\r\n');
  const replacement = isCRLF ? checkHook.replace(/\n/g, '\r\n') : checkHook;

  if (text.includes(targetCRLF)) {
    text = text.replace(targetCRLF, replacement);
    fs.writeFileSync(file, text, 'utf8');
    console.log('Successfully patched:', file);
  } else if (text.includes(target)) {
    text = text.replace(target, replacement);
    fs.writeFileSync(file, text, 'utf8');
    console.log('Successfully patched:', file);
  } else {
    console.warn('Target not found in:', file);
  }
});

