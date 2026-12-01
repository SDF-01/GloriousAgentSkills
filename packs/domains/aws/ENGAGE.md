# AWS domain

Domain pack for Agent Dev Ops. Open skills from `skills/` when signals match.

## Engage when

- User mentions AWS, Bedrock, CDK, CloudFormation, IAM, Lambda, ECS, S3, billing
- Infra under aws/, cdk/, cloudformation/

These are extras beyond packs/canonical. Prefer canonical security/deploy skills for generic Git/deploy work.

## Skills (26)

| Skill | Description |
|---|---|
| `amazon-bedrock` | >- |
| `aws-ai-ml` | >- |
| `aws-auth` | >- |
| `aws-billing-and-cost-management` | >- |
| `aws-blocks` | >- |
| `aws-cdk` | >- |
| `aws-cloudformation` | >- |
| `aws-compute` | >- |
| `aws-containers` | >- |
| `aws-database` | >- |
| `aws-deployment` | >- |
| `aws-iam` | >- |
| `aws-messaging-and-streaming` | >- |
| `aws-networking` | >- |
| `aws-observability` | >- |
| `aws-sdk-js-v3-usage` | >- |
| `aws-sdk-python-usage` | >- |
| `aws-sdk-swift-usage` | >- |
| `aws-security` | >- |
| `aws-serverless` | >- |
| `aws-storage` | >- |
| `aws-well-architected-review` | >- |
| `buzz-agent-site-push` | >- |
| `launch-with-aws` | >- |
| `signing-in-to-aws` | >- |
| `studio-hq-weekly-sweep` | >- |

## Layout

```text
packs/domains/aws/
  ENGAGE.md
  skills/     # flat index (junctions into vendor)
  rules/
  agents/
  vendor/     # upstream plugin source trees
```

