const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'nexus-fms-backend', 'n8n-workflows', 'Nexus_Inbound_Email_Work_Orders.json'),
  path.join(__dirname, '..', 'nexusfms_backend-client-github', 'n8n-workflows', 'Nexus_Inbound_Email_Work_Orders.json')
];

const newJsCode = `// Step 2: Deterministic Pre-Classification Filter (P0-3 Approval Safety & Financial Exclusions)
const item = $input.first().json;
const subject = (item.subject || '').trim();
const body = (item.bodyPreview || item.body?.content || '').trim();
const fromAddress = item.from?.emailAddress?.address || '';

// Strict financial negative filter: Remittance Advices, Landlord Statements, Rent Statements, and Payment Confirmations
const financialPatterns = [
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

const isFinancialDocument = financialPatterns.some(p => p.test(subject) || p.test(body));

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

const hasDeterministicApproval = !isFinancialDocument && approvalPatterns.some(p => p.test(subject) || p.test(body));

return [{
  json: {
    messageId: item.id,
    internetMessageId: item.internetMessageId || item.id,
    subject: subject,
    bodySnippet: body.substring(0, 4000),
    fromEmail: fromAddress,
    fromName: item.from?.emailAddress?.name || '',
    hasAttachments: Boolean(item.hasAttachments),
    isDeterministicApproval: hasDeterministicApproval,
    isFinancialDocument: isFinancialDocument
  }
}];`;

const newSystemPrompt = `You are the Nexus FMS Maintenance Dispatch Assistant. Analyze this inbound email sent to maintenance@nexusfms.com.

CRITICAL CLASSIFICATION STATES:
1. 'NEW_WORK_ORDER': A new maintenance fault or repair request.
2. 'FULL_APPROVAL': Customer or agent is approving an existing quote.
3. 'PARTIAL_APPROVAL': Customer is approving part of a quote or approving up to a monetary limit.
4. 'APPROVAL_REPLY': Reply to a quote discussing or confirming approval.
5. 'CUSTOMER_APPROVAL_DISCUSSION': Discussion of quote approval terms or costs.
6. 'NON_WORK_ORDER': Invoices, remittance advice, rent statements, landlord statements, payment confirmations, receipts, credit notes, marketing, newsletters, spam, and auto-replies.
7. 'AMBIGUOUS': Unclear intent.

CRITICAL FINANCIAL & ACCOUNTING EXCLUSION:
- Remittance Advices, Landlord Statements, Rent Statements, and Payment Confirmations are STRICTLY 'NON_WORK_ORDER'.
- Even if a tenant/landlord name, property address, and branch office phone number are mentioned in the remittance/statement document, you MUST classify it as 'NON_WORK_ORDER' (NEVER 'NEW_WORK_ORDER').
- ONLY classify as 'NEW_WORK_ORDER' if the email reports a physical maintenance fault, damage, or repair request (e.g. leaking radiator, broken boiler, lock issue, damp, painting, electrical fault).

MANDATORY EXTRACTION RULES:
- If NEW_WORK_ORDER, extract:
  * job_reference (external job reference, works order number, or client reference if present in email subject or body, else null)
  * title (concise 2-4 word summary of what the job entails, without agent or property names)
  * resident_name (full name of resident/tenant)
  * contact_phone (valid phone number for tenant SMS)
  * property_address (full address with street/city/postcode)
  * description (meaningful verbatim description of fault)
  * priority ('URGENT', 'HIGH', 'NORMAL', 'LOW')
- DO NOT invent or guess missing phone numbers or addresses. If missing, leave as null and reduce confidence_score below 0.80.

Output STRICT JSON adhering to the specified schema.`;

files.forEach(file => {
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    
    // 1. Update Deterministic Filter jsCode
    const filterNode = data.nodes.find(n => n.name === 'Deterministic Filter');
    if (filterNode) {
      filterNode.parameters.jsCode = newJsCode;
    }
    
    // 2. Update AI system prompt
    const aiNode = data.nodes.find(n => n.name === 'AI Classification & Extraction');
    if (aiNode && aiNode.parameters?.messages?.values?.[0]) {
      aiNode.parameters.messages.values[0].content = newSystemPrompt;
    }

    // 3. Update Quality Gate to ensure isFinancialDocument is false
    const qualityGateNode = data.nodes.find(n => n.name === 'Quality Gate (Score >= 0.8 & All 6 Fields)');
    if (qualityGateNode && qualityGateNode.parameters?.conditions?.boolean) {
      const conds = qualityGateNode.parameters.conditions.boolean;
      if (!conds.some(c => String(c.value1).includes('isFinancialDocument'))) {
        conds.push({
          value1: "={{ Boolean($('Deterministic Filter').first().json.isFinancialDocument) }}",
          value2: false,
          _comment: "Strict gate: Reject all financial remittance and statement documents."
        });
      }
    }

    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    console.log('Successfully updated n8n workflow:', file);
  }
});

