---
title: "Worklog Week 2"
weight: 2
chapter: false
pre: "<b>1.2. </b>"
---

## Week 2 goals

- Practice building a network system with EC2 Public and EC2 Private.
- Configure NAT Gateway and test connection from private server.
- Get familiar with EC2 Instance Connect Endpoint and Systems Manager.
- Set up monitoring and start Site-to-Site VPN configuration.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 2 | Deploy EC2 Public and Private; test access via SSH, Visual Studio Code and Session Manager. | September 21, 2026 | September 21, 2026 | [Amazon VPC](https://000003.awsstudygroup.com/), [Session Manager](https://000058.awsstudygroup.com/) |
| 3 | Configure NAT Gateway and route table for private server. | September 22, 2026 | September 22, 2026 | [Networking Essentials with Amazon VPC](https://000003.awsstudygroup.com/) |
| 4 | Monitoring with CloudWatch: alerts, SNS, metric filter and Dashboard. | September 23, 2026 | September 23, 2026 | [Monitoring with Amazon CloudWatch](https://000008.awsstudygroup.com/) |
| 5 | Prepare Site-to-Site VPN connections with necessary gateways. | September 24, 2026 | September 24, 2026 | [Networking Essentials with Amazon VPC](https://000003.awsstudygroup.com/) |

### Results achieved in week 2

#### Lab 1: Deploying and accessing EC2

I created EC2 Public and EC2 Private, using SSH and Visual Studio Code to connect to the server. During the practice, I learned how to adjust access permissions to the `.pem` key file and test the SSH service when encountering connection problems.

I also practice using EC2 Instance Connect Endpoint to access EC2 Private without directly using the public IP address. In addition, I became familiar with AWS Systems Manager and learned about server management capabilities through Session Manager.

#### Exercise 2: Configuring NAT Gateway

I have created a NAT Gateway and configured the routing table for EC2 Private to connect to the Internet. After configuration, I tested the connection with the command `ping 8.8.8.8` and noted that there was no packet loss.

Through this article, I better understand the relationship between subnet, route table and NAT Gateway when deploying servers in Private Subnet.

#### Lab 3: Monitoring AWS resources

I have created an alert for NAT Gateway and configured SNS to receive email notifications. I created a metric filter from VPC Flow Logs and built a CloudWatch Dashboard to monitor `PacketsDropCount` and `CPUUtilization`.

The lab introduced me to logs, metrics, and alerts as ways to monitor a running system.

#### Exercise 4: Preparing Site-to-Site VPN

I created EC2 as Customer Gateway, configured Security Group for SSH, ICMP and IPsec, and turned off Source/Destination Check.

Next, I create Virtual Private Gateway, Customer Gateway and VPN Connection on AWS, then enable Route Propagation for the Public and Private routing tables. The new VPN section completes the preparation step; The next job is to install and configure Libreswan to set up VPN tunnels.

#### Difficulty encountered

| Problem | Workaround or next step |
|---|---|
| `.pem` key file access permission error when connecting to SSH. | Check and adjust lock file permissions; check the SSH service. |
| VPN configuration is unfinished. | Continue installing and configuring Libreswan to set up the tunnel. |

## Week 3 plan

- AMI and EBS Snapshot Management Practice.
- Prepare application environment on Linux and Windows Server.
- Node.js implementation connecting MariaDB and testing IAM permissions.
- Continue unfinished VPN configuration.
