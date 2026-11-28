---
title: "Worklog Week 3"
weight: 3
chapter: false
pre: "<b>1.3. </b>"
---

## Week 3 goals

- Learn how to manage AMI and EBS Snapshots.
- Install application environment on Amazon Linux 2023 and Windows Server.
- Deploy a Node.js application that connects MariaDB.
- Create and test IAM Policy that limits EC2 usage rights.
- Practice accessing S3 with Access Key and IAM Role, then configure static website on S3.
- Learn about object access rights, Versioning and how to clean up lab resources.

- Deploy a Node.js application on EC2 connecting to Amazon RDS MySQL in a private VPC.
- Practice database backup and restore using RDS Snapshot.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 4 | EC2 Compute Essentials: AMI management, EBS Snapshot and application preparation on Linux, Windows Server. | September 30, 2026 | September 30, 2026 | [Compute Essentials with Amazon EC2](https://000004.awsstudygroup.com/) |
| 4 | IAM Role for EC2: try uploading to S3 with the access key, then use the role and check permissions via STS. | September 30, 2026 | September 30, 2026 | [Instance Profiling with IAM Roles for EC2](https://000048.awsstudygroup.com/) |
| 5 | Amazon S3: create static website, learn access rights, Versioning, Replication and clean up test buckets. | October 1, 2026 | October 1, 2026 | [Static Website Hosting with Amazon S3](https://000057.awsstudygroup.com/) |
| 2 | Amazon RDS: build a network, connect Node.js applications with MySQL, backup and restore the database. | October 5, 2026 | October 5, 2026 | [Get started with Amazon RDS](https://000005.awsstudygroup.com/) |

### Results achieved in week 3

#### Lab 1: Managing AMI and EBS Snapshots

I learned to create, use, and deregister AMIs, and saw how server images make EC2 deployment repeatable.

I also practice creating EBS Snapshots and transferring snapshots to the Archive layer to learn how to save storage costs.

#### Exercise 2: Installing the LAMP environment

On Amazon Linux 2023, I installed Apache, PHP and MariaDB, and also installed phpMyAdmin to support database management.

This exercise introduced me to the components needed to host a web application on a Linux server.

#### Exercise 3: Deploying a Node.js application

I deployed the Node.js application, configured the connection to the MariaDB database and tested the application via port `5000`.

This process helped me understand how the application, runtime, database, and network configuration work together.

#### Exercise 4: Prepare the Windows Server environment

I have installed XAMPP, Git, Visual Studio Code and Node.js on Windows Server to prepare the application deployment environment.

Practicing on both Linux and Windows helps me become familiar with how to set up tools on the two operating systems.

#### Exercise 5: Managing EC2 access with IAM

I have created IAM User, Group and Policy to limit EC2 usage rights by region, machine model, instance type and EBS volume type.

After configuration, I test the allowed and denied cases. Through that, I better understand the Allow and Explicit Deny mechanisms in IAM, as well as the impact of policies on resource usage.

#### Lab 6: Accessing S3 from EC2

I connected EC2 using MobaXterm, used Python and `boto3` to upload files to Amazon S3 using Access Key. After that, I deleted the test key and switched to using IAM Role `EC2RoleS3Upload` attached to EC2.

I recorded a successful upload using the role, checked the identity via AWS Security Token Service (STS) and checked the bucket list with the command `aws s3 ls`. Through these two methods, I better understand the difference between Access Key and temporary permissions granted via IAM Role.

#### Exercise 7: Creating a static website on S3

I created an S3 bucket, uploaded the website source code and configured Static Website Hosting. I continue to practice object access rights, ACLs and Block Public Access; The record shows that 183 objects were successfully granted public permission.

This section showed me why access permissions matter for static website content. I did not record a final test through the website endpoint, so I cannot yet confirm that the site displayed correctly.

#### Exercise 8: Understanding Versioning and Replication

I learned Bucket Versioning, how to move objects between buckets and Cross-Region Replication between Singapore and N. Virginia. The new record now confirms the research; Test results for each function still need to be added before recording completion.

#### Exercise 9: Resource cleanup

I have performed the steps to clean up the data, delete the lab bucket and check IAM Roles. Through this process, I understand that I need to empty the bucket before deleting, note the object versions, and only delete the resources identified in the exercise. The fact that the bucket is no longer in the list needs to be checked again as final proof.

#### Exercise 10: Preparing the network for EC2 and RDS

I created a private VPC including public subnet and private subnet, configured Internet Gateway and Security Group for EC2 and RDS. I also created a DB Subnet Group to place the database in a private network.

This section helped me understand how EC2 communicates with RDS in the same VPC and why network configuration matters to that connection.

![The process of creating VPC, subnet, Internet Gateway and route table completed successfully](/images/1-worklog/week3/rds/vpc-created.png)

*Figure 1. AWS confirms successful creation of VPC and network resources of the lab.*

![Security Group ec2-sg and rds-sg in the same VPC](/images/1-worklog/week3/rds/security-groups.png)

*Figure 2. Two Security Groups `ec2-sg` and `rds-sg` have been created for the application server and database.*

![Select two private subnets at us-east-1a and us-east-1b for DB Subnet Group](/images/1-worklog/week3/rds/private-subnets.png)

*Figure 3. Configuring DB Subnet Group with two private subnets in two Availability Zones.*

#### Exercise 11: Deploying an RDS MySQL connection application

I created RDS MySQL and set up database `fcaj`. The Connectivity & security section displays the endpoint, port `3306`, Security Group `rds-sg` and Publicly accessible status `No`.

![Connection information for RDS MySQL with database fcaj, port 3306 and Publicly accessible is No](/images/1-worklog/week3/rds/rds-connectivity.png)

*Figure 4. Endpoint information and network configuration of RDS used to connect from EC2.*

I connect from EC2 to RDS using MariaDB Client and use command `SHOW DATABASES;` to check database `fcaj`.

![MariaDB Client successfully connects to RDS and displays database fcaj](/images/1-worklog/week3/rds/database-connection.png)

*Figure 5. Successful connection after editing hostname of RDS; Query results have database `fcaj`.*

Then, I created table `user` and added 18 sample records. I check the data with the command `SELECT * FROM user;`.

![Results of adding 18 records and querying the user table in the database fcaj](/images/1-worklog/week3/rds/sample-records.png)

*Figure 6. Terminal records `Records: 18`, with no duplicate records or warnings, and displays the data in table `user`.*

I downloaded the application source code from GitHub, configured file `.env`, installed Node.js and PM2 and deployed the application on EC2 via port `5000`. During practice, I checked errors using PM2 logs and corrected the misconfiguration of the RDS endpoint.

![AWS FCAJ Management application displays a list of users on the browser via port 5000](/images/1-worklog/week3/rds/fcaj-application.png)

*Figure 7. AWS FCAJ Management application displayed a list of records in the browser via port `5000`.*

#### Lab 12: RDS Backup and Restore

I created a snapshot and restored the database to a new RDS instance. The restored instance has its own endpoint, so I would need to update the application's connection settings before using it.

I cleaned up EC2, RDS, snapshots, DB Subnet Group, Internet Gateway and VPC after the lab to avoid additional costs.

#### Difficulty encountered

| Problem | Solution |
|---|---|
| It's easy to confuse AMI with EBS Snapshot because both are related to saving resource state. | Let's compare the usage purposes: AMI serves to create EC2 from the server image, while EBS Snapshot stores a copy of the volume. |
| When deploying Node.js to connect MariaDB, I need to check many components, so it is difficult to determine the cause if the application cannot access it. | I check the MariaDB status, connection information in the application and port configuration `5000` one by one before trying again. |
| Conditions in IAM Policy cause some EC2 operations to be denied even though I think they have been granted permission. | I compare each condition in terms of Region, device model, instance type and EBS; Try the Allow and Explicit Deny cases again to understand which rules apply. |
| CloudFront and CloudShell are blocked due to requiring account verification. | Track AWS support requests; No successful CloudFront deployments have been recorded yet. |
| Incorrectly entered capital letters in the confirmation step to empty the bucket. | Correct the confirmation string to `permanently delete` as required on the interface. |
| It is not clear which roles can be deleted. | Review the list of IAM Roles and keep roles with unknown uses. |
| The application on EC2 encountered an error due to misconfiguration of the RDS endpoint. | Check with PM2 logs and edit the endpoint in the connection configuration. |

## Week 4 plan

- Added demonstration for snapshot restore process.
- Add evidence to test Versioning, Move Objects and Cross-Region Replication before recording completion.
- Confirm the lab bucket has been deleted and check the CloudFront list.
- Continue using CloudFront after account is verified.
