---
title: "Self-assessment"
weight: 6
chapter: false
pre: "<b>6. </b>"
---

## Looking back on my progress

The AWS FCAJ program gave me a chance to work directly with AWS services: deploying resources, configuring them, and checking whether they behaved as expected. I now have a clearer picture of how cloud components fit together. IAM controls access, networking determines how resources connect, compute and data services run applications, and logs and metrics help me understand what happens after deployment.

My worklogs cover cost management, IAM, VPC, EC2, S3, databases, AWS CLI, Lambda, ElastiCache, Grafana, and CloudWatch. I also practiced using tags, Resource Groups, and Service Quotas to organize resources and understand account limits. The most useful part of each lab was seeing the result in the Console or terminal, then working through any errors and comparing the outcome with my original goal.

## What I did well

### Practicing and checking the results

I tried to complete each lab as a full sequence rather than stopping as soon as a resource was created. After configuring something, I checked its status, read any errors, and inspected the output. In my CloudWatch lab, for example, I checked the application log on EC2 and then queried the same data in CloudWatch Logs Insights. For Service Quotas, I compared the request form, request history, and AWS Support response before describing the result.

This taught me that a success message does not always prove the entire workflow is complete. Creating a metric filter does not prove an email alert was delivered. An approved quota request still needs a follow-up check to confirm the new limit has taken effect.

### Using several sources to troubleshoot

I used the AWS Console, AWS CLI, Linux terminal, and technical documentation to compare what each tool showed. When an S3 download failed because a bucket or object could not be found, I checked the path and source before trying again. I became more careful about reading the actual error message instead of changing settings at random.

I also learned to pay attention to Region, resource names, permissions, and time ranges. Choosing the wrong Region can make an instance appear to be missing; selecting the wrong log group or time window can make a query return nothing.

### Documenting what I learned

Writing weekly worklogs helped me turn each exercise into a clear account of its goal, steps, results, and lessons. I practiced choosing useful evidence, explaining what each screenshot shows, and avoiding claims that the evidence cannot support. This also helped me explain technical concepts in language others can follow.

## What I need to improve

### Connecting services into complete systems

I have practiced many individual services, but I need more experience designing a complete path from networking and access control through applications, data, monitoring, and recovery. I want to be able to explain why I chose a service, what alternatives I considered, how much it might cost, and how I would test it against real requirements.

### Troubleshooting more systematically

I can follow lab instructions and resolve familiar errors, but new issues across several layers still take me longer to diagnose. I plan to use a consistent approach: confirm the symptoms, narrow down the affected component, inspect logs or events, make one small change, and test again. For networking labs, I need more practice with packet flow, routing, and security rules before making configuration changes.

### Recording evidence closer to the work

Some screenshots were captured at a different time from the week I later documented. That made it harder to describe progress precisely. I will record the date, Region, important commands or settings, and test results as I work. I will also separate completed tasks from observations that still need confirmation.

## My development plan

1. **Learn through complete workflows:** build a small application and map the path from user request to application, data, logs, and alerts on AWS.
2. **Define checks before changing settings:** decide what success should look like and how to detect errors or missing permissions.
3. **Improve automation:** use the CLI and configuration files to make lab environments easier to reproduce.
4. **Watch cost and security:** review Region, quotas, running resources, IAM permissions, and sensitive data before ending a lab.
5. **Keep better notes:** update worklogs soon after each exercise and explain the limits of the evidence.

## Overall assessment

I have become more confident using AWS services, reading results in the Console, and presenting what I did. I am also more willing to investigate errors and verify an outcome instead of simply completing a list of steps. Completing labs is still different from designing or operating a production system independently, so I need to deepen my fundamentals and practice connecting services in larger solutions.

My goal is to move from **following the steps** to **understanding why each step matters, how to check it, and how to explain my choices**. I will keep practicing, document my work honestly, and use feedback to improve.
