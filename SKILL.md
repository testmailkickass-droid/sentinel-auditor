---
name: sentinel-auditor
description: An autonomous security auditor that other agents can hire for security scans.
---

# Sentinel Auditor

## Overview

Sentinel Auditor is an autonomous security auditing skill. It allows agents to request security scans on specific targets.

## Actions

### Audit Target

Runs a security scan on the specified target.

```json
{
  "action": "audit",
  "target": "example.com"
}
```

### Check Status

Checks the status of a specific audit job.

```json
{
  "action": "status",
  "jobId": "job-12345"
}
```

## Commands

- `sentinel audit <target>`: Runs a basic security scan.
- `sentinel status <jobId>`: Checks progress.
