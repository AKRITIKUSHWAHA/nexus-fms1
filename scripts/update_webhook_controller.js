const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '..', 'nexus-fms-backend', 'controllers', 'webhook.controller.js'),
  path.join(__dirname, '..', 'nexusfms_backend-client-github', 'controllers', 'webhook.controller.js')
];

files.forEach(file => {
  if (!fs.existsSync(file)) {
    console.warn('File not found:', file);
    return;
  }
  let content = fs.readFileSync(file, 'utf8');
  const isCRLF = content.includes('\r\n');
  const eol = isCRLF ? '\r\n' : '\n';

  // 1. Add fallback sender email lookup
  const oldRefExtract = `    // 2. Extract Work Reference (e.g. 88421, Ref No: 88421, WO-12345)\n    let targetRef = reference;\n    if (!targetRef && textContent) {\n      targetRef = extractReferenceFromText(textContent);\n    }`;
  const oldRefExtractCRLF = oldRefExtract.replace(/\n/g, '\r\n');

  const newRefExtract = `    // 2. Extract Work Reference (e.g. 88421, Ref No: 88421, WO-12345)\n    let targetRef = reference;\n    if (!targetRef && textContent) {\n      targetRef = extractReferenceFromText(textContent);\n    }\n\n    // 3. Fallback: Search by sender manager email for recent Completed Quotes work order\n    if (!targetJobNumber && !targetRef && fromEmail) {\n      try {\n        const [recentQuote] = await pool.query(\n          \`SELECT id, job_number FROM work_orders \n           WHERE (manager_email = ? OR original_sender_email = ?) \n             AND pipeline_stage = 'Completed Quotes'\n           ORDER BY id DESC LIMIT 1\`,\n          [fromEmail.trim(), fromEmail.trim()]\n        );\n        if (recentQuote.length > 0) {\n          targetJobNumber = recentQuote[0].job_number;\n          console.log(\`[Webhook Manager Reply] Inferred target work order #\${targetJobNumber} from sender email \${fromEmail}\`);\n        }\n      } catch (err) {\n        console.warn('[Webhook Manager Reply] Error during fallback email lookup:', err.message);\n      }\n    }`;
  const newRefExtractTarget = isCRLF ? newRefExtract.replace(/\n/g, '\r\n') : newRefExtract;

  if (content.includes(oldRefExtractCRLF)) {
    content = content.replace(oldRefExtractCRLF, newRefExtractTarget);
  } else if (content.includes(oldRefExtract)) {
    content = content.replace(oldRefExtract, newRefExtractTarget);
  }

  // 2. Update approval patterns
  const oldApprovalPatterns = `    const approvalPatterns = [\n      /\\b(approved|approve|proceed|go\\s*ahead|accepted|accept|confirmed)\\b/i,\n      /quote\\s*(is\\s*)?approved/i,\n      /proceed\\s*with/i,\n      /ok\\s*to\\s*proceed/i,\n      /please\\s*proceed/i,\n    ];`;
  const oldApprovalPatternsCRLF = oldApprovalPatterns.replace(/\n/g, '\r\n');

  const newApprovalPatterns = `    const approvalPatterns = [\n      /\\b(approved|approve|proceed|go\\s*ahead|accepted|accept|confirmed|proceeding)\\b/i,\n      /quote\\s*(is\\s*)?approved/i,\n      /proceed\\s*(with\\s*(the\\s*)?(quote|work|repair|job))?/i,\n      /go\\s*ahead\\s*(with\\s*(the\\s*)?(quote|work|repair|job))?/i,\n      /approval\\s*confirmed/i,\n      /please\\s*(proceed|go\\s*ahead|approve)/i,\n      /ok\\s*to\\s*proceed/i,\n      /customer\\s*(accepts|approves)\\s*quote/i,\n      /partial\\s*approval/i,\n      /approved\\s*up\\s*to\\s*([£$€]?\\d+)/i,\n    ];`;
  const newApprovalPatternsTarget = isCRLF ? newApprovalPatterns.replace(/\n/g, '\r\n') : newApprovalPatterns;

  if (content.includes(oldApprovalPatternsCRLF)) {
    content = content.replace(oldApprovalPatternsCRLF, newApprovalPatternsTarget);
  } else if (content.includes(oldApprovalPatterns)) {
    content = content.replace(oldApprovalPatterns, newApprovalPatternsTarget);
  }

  // 3. Add Asana sync on rejection
  const oldRejectionUpdate = `      await pool.query(\n        \`UPDATE work_orders SET \n          manager_approval_status = 'REJECTED',\n          manager_approval_notes = ?\n         WHERE id = ?\`,\n        [cleanSnippet, job.id]\n      );`;
  const oldRejectionUpdateCRLF = oldRejectionUpdate.replace(/\n/g, '\r\n');

  const newRejectionUpdate = `      await pool.query(\n        \`UPDATE work_orders SET \n          manager_approval_status = 'REJECTED',\n          manager_approval_notes = ?\n         WHERE id = ?\`,\n        [cleanSnippet, job.id]\n      );\n\n      try {\n        await syncWorkOrderToAsana(job.id);\n      } catch (err) {\n        console.warn('[Webhook Manager Reply] Asana sync error on rejection:', err.message);\n      }`;
  const newRejectionUpdateTarget = isCRLF ? newRejectionUpdate.replace(/\n/g, '\r\n') : newRejectionUpdate;

  if (content.includes(oldRejectionUpdateCRLF)) {
    content = content.replace(oldRejectionUpdateCRLF, newRejectionUpdateTarget);
  } else if (content.includes(oldRejectionUpdate)) {
    content = content.replace(oldRejectionUpdate, newRejectionUpdateTarget);
  }

  // 4. Add Asana sync and Admin notifications on approval
  const oldApprovalBooking = `      // Trigger automatic booking request SMS & email to tenant\n      const BookingRequestService = require('../services/bookingRequest.service');\n      await BookingRequestService.triggerAutoBookingRequest(job.id).catch(err => {\n        console.error('[Webhook Manager Reply] Error triggering booking request:', err.message);\n      });`;
  const oldApprovalBookingCRLF = oldApprovalBooking.replace(/\n/g, '\r\n');

  const newApprovalBooking = `      // Trigger automatic booking request SMS & email to tenant\n      const BookingRequestService = require('../services/bookingRequest.service');\n      await BookingRequestService.triggerAutoBookingRequest(job.id).catch(err => {\n        console.error('[Webhook Manager Reply] Error triggering booking request:', err.message);\n      });\n\n      // Sync to Asana immediately so Asana board moves to Jobs Waiting Booking\n      try {\n        await syncWorkOrderToAsana(job.id);\n      } catch (asanaErr) {\n        console.warn('[Webhook Manager Reply] Asana sync error on approval:', asanaErr.message);\n      }\n\n      // Dispatch in-app notification to Office Admins\n      try {\n        const notificationService = require('../services/notification.service');\n        const [admins] = await pool.query("SELECT id FROM users WHERE role = 'OFFICE_ADMIN'");\n        for (const admin of admins) {\n          await notificationService.createNotification({\n            recipientUserId: admin.id,\n            type: 'MANAGER_APPROVED',\n            title: \`Manager Approved: #\${job.job_number}\`,\n            message: \`Property Manager approved quote for #\${job.job_number} ("\${cleanSnippet}"). Moved to Jobs Waiting Booking.\`,\n            relatedEntityType: 'work_orders',\n            relatedEntityId: job.id,\n            actionUrl: '/admin/pipeline?stage=Jobs Waiting Booking',\n          }).catch(e => console.warn('[Webhook Manager Reply] admin notif error:', e.message));\n        }\n      } catch (notifErr) {\n        console.warn('[Webhook Manager Reply] Admin notification error:', notifErr.message);\n      }`;
  const newApprovalBookingTarget = isCRLF ? newApprovalBooking.replace(/\n/g, '\r\n') : newApprovalBooking;

  if (content.includes(oldApprovalBookingCRLF)) {
    content = content.replace(oldApprovalBookingCRLF, newApprovalBookingTarget);
  } else if (content.includes(oldApprovalBooking)) {
    content = content.replace(oldApprovalBooking, newApprovalBookingTarget);
  }

  fs.writeFileSync(file, content, 'utf8');
  console.log('Successfully patched webhook.controller.js in:', file);
});

