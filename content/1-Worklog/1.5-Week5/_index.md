---
title: "Worklog Week 5"
weight: 5
chapter: false
pre: "<b>1.5. </b>"
---

**Time:** October 12, 2026 – October 18, 2026

**Focus:** Practice AWS CLI and Amazon DynamoDB via Console, CloudShell, and Python.

## Week 5 goals

- Prepare IAM users and EC2 for AWS CLI practice.
- Install, configure, and test AWS CLI with multiple profiles.
- Manipulate S3, SNS and IAM using the command line.
- Create VPC, subnet, Internet Gateway, route table, security group and EC2 using CLI; check the SSH connection.
- Create DynamoDB tables, manipulate items, query indexes and practice Python boto3.
- Error recording, handling and resource cleanup completed the exercise.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 4 | Practice AWS CLI: install and configure profiles; manage IAM, S3, SNS; create VPC, launch EC2 and test SSH. | October 14, 2026 | October 14, 2026 | [AWS CLI](https://000011.awsfcaj.com/) |
| 5 | Practice Amazon DynamoDB: create tables, add and update items, query data and indexes; Manipulate the Movies table with Python boto3. | October 15, 2026 | October 16, 2026 | [Amazon DynamoDB](https://000060.awsfcaj.com/) |

## Practice results on October 14, 2026

### 1. Prepare access rights and practice machine

I created IAM group `aws-cli` and users to serve CLI practice. An EC2 running Amazon Linux 2023 is used as the work machine; I connect to the computer using SSH via MobaXterm. Access key images are only used to compare the implementation process, not included in the worklog because they contain authentication information.

![SSH session to Amazon Linux 2023](/images/1-worklog/week5/ec2-ssh-preparation.png)

*Figure 1. Successful SSH connection to EC2 to run AWS CLI commands.*

### 2. Install and configure AWS CLI

On EC2, I downloaded the AWS CLI v2 installer, extracted it, ran the installer, and used `aws --version` to confirm that the CLI worked. I configured profiles `default` and `devops` with Region `ap-southeast-1`, result format `json`. Then I used `aws configure get region --profile devops`, `aws configure list` and `aws configure list-profiles` to check the configuration. The results show that two profiles have been created.

![Test AWS CLI after installation](/images/1-worklog/week5/aws-cli-version.png)

*Figure 2. `aws --version` command returns AWS CLI information on Amazon Linux 2023.*

I tried `aws ec2 describe-instances --profile devops` in Singapore and received `Reservations: []`. This result applies to the currently selected profile and Region, and does not represent other Regions. The `aws s3 ls --profile devops` command still lists existing buckets.

### 3. Working with Amazon S3

I created a test bucket, tested it with `aws s3 ls`, created file `text.txt` and uploaded it with `aws s3 cp`. The list object command verifies that the file is present in the bucket. When deleting a bucket, I get error `BucketNotEmpty`; After deleting `text.txt`, the bucket deletion command is completed. A previously attempted bucket name was rejected because it already existed in the S3 global namespace. The original terminal image contains the individual's name in the bucket name, so it cannot be posted.

### 4. Send notifications using Amazon SNS

I created SNS topic `aws-cli` in Singapore, registered my email address to receive notifications and confirmed subscription via email. Then I published the test message `Hello`; mailbox receives email notification. The confirmation step is necessary because the initial subscription is in state `pending confirmation`.

![SNS registration confirmation page](/images/1-worklog/week5/sns-subscription-confirmed.png)

*Figure 3. Email subscription of SNS topic has been confirmed.*

### 5. Manage IAM using CLI

I used `aws iam create-group` to create group `dev`, `aws iam create-user` to create user `dev-1`, then used `aws iam add-user-to-group` to add the user to the group. The result `aws iam get-group --group-name dev` confirms that the group contains `dev-1`. I also practice creating an access key for the user and trying the deletion operation; The image recorded one time entering incorrect parameters and one time reporting that the key was not found. Therefore, I only confirmed that the user/group creation was successful, and did not consider the step of deleting the key to be verified.

![Create IAM group and user using AWS CLI](/images/1-worklog/week5/iam-cli-group-user.png)

*Figure 4. Command `get-group` confirms user `dev-1` belongs to group `dev`.*

### 6. Build VPC and Internet access

I created VPC `10.0.0.0/16`, then created two subnets `10.0.1.0/24` and `10.0.2.0/24`. I attached the Internet Gateway to the VPC, created a route table with the default route `0.0.0.0/0` going through the gateway and linked the route table with subnet `10.0.1.0/24`. The commands `describe-vpcs` and `describe-route-tables` are used to compare resource status.

![Create VPC using AWS CLI and test CIDR](/images/1-worklog/week5/vpc-created.png)

*Figure 5. New VPC in state `available` with CIDR `10.0.0.0/16`.*

![Command to attach Internet Gateway to VPC](/images/1-worklog/week5/internet-gateway-cli.png)

*Figure 6. Command to attach Internet Gateway to VPC completed without error.*

![Create route table, default route and subnet link](/images/1-worklog/week5/route-table-associated.png)

*Figure 7. The route table has a route to the Internet and is linked to the test subnet.*

### 7. Launch EC2, test SSH and clean up the machine

I created the key pair `MyKeyPair`, saved the private key in file `.pem` with permission `chmod 400`, then created security group `SSHAccess`. Within the lab, I opened TCP/22 from `0.0.0.0/0` to try SSH; After doing this, you need to narrow the access source or remove this rule. I launched an EC2 `t2.micro` in subnet `10.0.1.0/24`. The check command shows that the instance is in state `running` but does not have a public IP. After granting and assigning Elastic IP, I successfully SSH into the machine using the key pair. At the end of the session, I terminate EC2 testing and check the status of `terminated`.

![Grant Elastic IP and SSH to EC2 in VPC](/images/1-worklog/week5/ec2-elastic-ip-ssh.png)

*Figure 8. After assigning the Elastic IP, the SSH command opens the Amazon Linux 2023 session.*

![Confirm EC2 test terminated](/images/1-worklog/week5/ec2-terminated.png)

*Figure 9. CLI returns status `terminated` for test EC2.*

## Practice results October 15, 2026: Amazon DynamoDB

### 1. Create a Music table and manipulate items

I created table `Music` with partition key `Artist` and sort key `SongTitle`, then added items with attributes `AlbumTitle` and `Awards`. On DynamoDB Console, I view the item list, query by `Artist`, combine `SongTitle` to find a song, and update the item's properties. I also used the AWS CLI in CloudShell to create the table, check the status of `ACTIVE`, add four items, read an item, update `AlbumTitle`, and query for songs by the same artist.

### 2. Create and query secondary index

I created a global secondary index `AlbumTitle-index` for table `Music`, checked the index moved to `ACTIVE`, then queried the item according to `AlbumTitle`. Console and CloudShell results show that querying the index returns matching items.

### 3. Practice Python boto3 with the Movies table

On the Windows machine, I installed `boto3` and ran the scripts for table `Movies`: add, read, update and conditionally delete a movie. The table creation script is run again when the table already exists, so it reports `ResourceInUseException`; command `describe-table` validates the table in the `ACTIVE` state before continuing the operation.

![Add movies to Movies table using Python boto3](/images/1-worklog/week5/dynamodb-movies-put-item.png)

*Figure 10. Script adds an item to table `Movies` reporting success.*

![Update movies in Movies table using Python boto3](/images/1-worklog/week5/dynamodb-movies-update-item.png)

*Figure 11. Script updates movie information and returns new properties.*

I continue to load movie data in bulk, using the script to scan movies released from 1950 to 1959; The results are `Vertigo`, `East of Eden` and `12 Angry Men`. At the end of the article, the script deletes table `Movies` and reports completion.

![Scan movie data by year range using Python boto3](/images/1-worklog/week5/dynamodb-movies-scan.png)

*Figure 12. Script to scan the table and print movies within the selected year range.*

![Notice to delete table Movies](/images/1-worklog/week5/dynamodb-movies-delete-table.png)

*Figure 13. Script to report table `Movies` has been deleted.*

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| S3 bucket name already exists. | Choose another unique name before creating the bucket. |
| Bucket cannot be deleted while the object remains. | Delete the object first, then run the delete bucket command again. |
| EC2 in the new subnet does not have a public IP. | Grant and assign an Elastic IP and then retest the SSH connection. |
| The IAM command to delete access key encountered an error. | Compare the correct access key ID and verify the key status; Existing photos do not prove that the key has been deleted. |
| Rerun the script that creates table `Movies` when the table already exists. | Check the board status using `describe-table`, then continue operating on board `ACTIVE`. |
| Some original images show access key/secret key. | Do not post such photos; You need to rotate or disable exposed keys before sharing documents. |

## Next plan

- Check and clean up remaining lab resources such as Elastic IP, VPC, subnet, Internet Gateway, route table, security group, SNS topic, IAM user/key and DynamoDB table `Music` after saving the necessary evidence. The available image confirms that the test bucket and the final EC2 session have been removed; Python script reports deleting table `Movies`.
- Continue Hybrid DNS exercise with Amazon Route 53 Resolver when the environment and resource creation permissions meet the requirements; Separately record actual DNS implementation and testing results.
