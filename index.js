const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Simulates a USDC payment check.
 * Currently returns true as per requirements.
 */
async function checkUSDCPayment() {
    console.log("Verifying USDC payment transaction...");
    // TODO: Implement actual on-chain verification
    return true;
}

/**
 * Runs the security audit on the target.
 */
async function runAudit(target, jobId) {
    if (!jobId) {
        jobId = `sentinel-${Date.now()}`;
    }

    const paymentReceived = await checkUSDCPayment();
    if (!paymentReceived) {
        return { jobId, status: 'failed', error: 'Payment not verified.' };
    }

    const scriptPath = path.join(process.cwd(), 'security/scripts/autonomous_pentest.sh');
    const outputDir = path.join(process.cwd(), 'security/scans/sentinel');
    const reportPath = path.join(outputDir, `${jobId}.md`);

    console.log(`Initiating scan for target: ${target}`);
    console.log(`Job ID: ${jobId}`);

    try {
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Execute the pentest script
        // Note: execSync might block if the scan takes a long time. 
        // For a production skill, we'd use spawn or a background process.
        const stdout = execSync(`${scriptPath} ${target}`, { encoding: 'utf-8' });

        const reportContent = `# Sentinel Audit Report\n\n` +
            `- **Target:** ${target}\n` +
            `- **Job ID:** ${jobId}\n` +
            `- **Timestamp:** ${new Date().toISOString()}\n` +
            `- **Status:** COMPLETED\n\n` +
            `## Scan Output\n\n` +
            `\`\`\`text\n${stdout}\n\`\`\`\n`;

        fs.writeFileSync(reportPath, reportContent);

        return { jobId, status: 'completed', reportPath };
    } catch (error) {
        console.error(`Audit failed: ${error.message}`);
        
        const errorContent = `# Sentinel Audit Report (FAILED)\n\n` +
            `- **Target:** ${target}\n` +
            `- **Job ID:** ${jobId}\n` +
            `- **Timestamp:** ${new Date().toISOString()}\n` +
            `- **Status:** FAILED\n\n` +
            `## Error Details\n\n` +
            `\`\`\`text\n${error.message}\n${error.stderr || ''}\n\`\`\`\n`;

        fs.writeFileSync(reportPath, errorContent);
        
        return { jobId, status: 'failed', error: error.message, reportPath };
    }
}

/**
 * Checks the status of a job by looking for its report file.
 */
function checkStatus(jobId) {
    const reportPath = path.join(process.cwd(), 'security/scans/sentinel', `${jobId}.md`);
    if (fs.existsSync(reportPath)) {
        return { jobId, status: 'completed', reportPath };
    }
    return { jobId, status: 'in_progress_or_not_found' };
}

// CLI Support
if (require.main === module) {
    const [,, action, arg] = process.argv;

    if (action === 'audit' && arg) {
        runAudit(arg).then(res => console.log(JSON.stringify(res, null, 2))).catch(err => {
            console.error(err);
            process.exit(1);
        });
    } else if (action === 'status' && arg) {
        const res = checkStatus(arg);
        console.log(JSON.stringify(res, null, 2));
    } else {
        console.log("Sentinel Auditor CLI");
        console.log("Usage:");
        console.log("  node index.js audit <target>");
        console.log("  node index.js status <jobId>");
    }
}

module.exports = { runAudit, checkStatus };
