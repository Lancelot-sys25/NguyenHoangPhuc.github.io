---
title: "Worklog Week 6"
weight: 6
chapter: false
pre: "<b>1.6. </b>"
---

**Time:** October 19, 2026 – October 25, 2026

**Focus:** Practice Amazon ElastiCache for Redis and connect Python applications.

## Week 6 goals

- Prepare subnet group, access rights and network for ElastiCache.
- Create a Redis cluster with cluster mode off and on; check node, shard and endpoint.
- Use Python to connect to Redis, try data manipulation, Pub/Sub and RBAC.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 2 | Practice Amazon ElastiCache: create a subnet group and Redis cluster, test connectivity from EC2, manipulate data with Python, and configure RBAC. | October 20, 2026 | October 21, 2026 | [Amazon ElastiCache - Redis](https://000061.awsfcaj.com/) |

## Practice results on October 19, 2026

The exercise is divided into two consecutive parts: preparing and observing Redis clusters on AWS Console, then using Python as a client to test connectivity and data processing. I record the resource state after each step because ElastiCache needs time to switch from `creating` to `Available`.

### 1. Prepare the network and create a Redis cluster

I created IAM user `ElastiCache` for practice, installed AWS CLI on Windows and tested with `aws --version`. The ElastiCache resources of the article are manipulated in Region `us-east-1`; When checking with CLI, I specify this Region in the command to avoid misreading resources in the machine's default Region.

Before creating the cluster, I created cache subnet group `subnet-group` with description `test ElastiCache` in the VPC used for the lab. The command `aws elasticache describe-cache-subnet-groups --cache-subnet-group-name subnet-group --region us-east-1` returns the group name, VPC and subnet in Availability Zone `us-east-1a`. This is the step that helps determine where cache nodes will be placed in the network.

When comparing Console and CLI, I see that the subnet group was created successfully and the describe command returned the correct group just used for the article. I separate this checking step from the cluster creation step so that if the cluster fails to initialize, we can determine whether the cause is in the network configuration or in the Redis configuration. The AWS CLI installation image and credential configuration are kept in the original document set because of the login information.

![Subnet group has been created](/images/1-worklog/week6/elasticache-subnet-group.png)

*Figure 1. ElastiCache reports successfully creating cache subnet group `subnet-group`.*

On ElastiCache Console, I created a Redis OSS cluster `my-cluster-disable` with cluster mode turned off. The detailed photo shows that the cluster has one shard, three nodes including one primary and two replicas, with Multi-AZ and auto-failover enabled. When the cluster is in state `Available`, you record the primary endpoint for data write connection and the reader endpoint for read access.

In this mode, all cluster data resides in one shard. Having two replicas allows you to observe the difference between the primary and replica roles in the node list. On the details page, all three nodes show `Available` and have their own endpoints. I use the primary endpoint in the normal connection script; The image does not record an actual primary switch attempt, so I just confirmed that the auto-failover feature is enabled in the configuration.

I continue to create `my-cluster-enable` with cluster mode turned on. This cluster has three shards and a total of nine nodes; The interface provides a configuration endpoint for the Redis Cluster client to recognize the shard structure. I view the node list and use the AWS CLI to check replication group information, status, members, and endpoints. So that the EC2 client can connect, I added the TCP port rule `6379` for the security group used in the article and then compared the network configuration.

Results `describe-replication-groups` lists cluster members belonging to three node groups; This information matches the shard and node numbers displayed on the Console. I use the difference between the primary endpoint of a cluster with cluster mode turned off and the configuration endpoint of a cluster with cluster mode on to choose the correct type of Python client in the following section. Port rule `6379` is only part of the connection; EC2 and cache must also be within network range to communicate with each other.

### 2. Create a cluster with Python and try RBAC

I ran Python scripts using boto3 to create a replication group with cluster mode off and on, then looked at the API response. The response returns status `creating`, meaning the request was accepted and the cluster still needs time to initialize; I do not consider this status as proof that the cluster is ready.

SDK scripts help me redo the task of creating resources with code instead of just clicking on the Console. I read the main fields in the response such as replication group ID, engine, cluster mode, number of members and status. A cluster mode off cluster and a cluster mode on cluster are created this way; response images do not yet expose their entire lifecycle, so results are logged correctly at the API level that received the creation request.

In the RBAC section, when running the script to turn off cluster mode, it reports `UserGroupNotFound`: user group `mygroup` is referenced but does not exist. I ran the script to create the ElastiCache user and two user groups `mygroup`, `mygroup2`, then retried the scripts to create the cluster with RBAC. The next run returns the replication group as `creating` and configures to require encryption when transmitting data. Through this error, I understand that the order of preparing users, user groups and cache clusters must match the references in the configuration.

After creating the user group, I look back at the log to confirm that the script has created the necessary users before creating the group. This workaround correctly addresses the cause of the original error: the group name in the cluster creation request must exist before ElastiCache receives the RBAC configuration. I also distinguish the RBAC of the SDK cluster from the two clusters created on the Console, because the Console images show a different encoding configuration; The setting of one cluster cannot be used to describe the other cluster.

![Create ElastiCache user and user group](/images/1-worklog/week6/elasticache-user-groups.png)

*Figure 2. Script to create users and user groups needed for RBAC.*

![Create a Redis cluster with cluster mode enabled using boto3](/images/1-worklog/week6/elasticache-cluster-enabled-sdk.png)

*Figure 3. API accepts request to create replication group with cluster mode enabled.*

### 3. Connect and manipulate data from EC2

I use an EC2 running Amazon Linux 2023 as a client in VPC. The command `pip3` was initially not available, so I installed `python3-pip` using `dnf`, then installed the Python library `redis`. The script uses `Redis` to connect to the primary endpoint of the cluster with RBAC via TLS and authenticate with the user; command `PING` returns a successful connection message. With the cluster enabled in cluster mode, I use `RedisCluster` and the configuration endpoint; The script also records a successful connection.

Two connection tests using two different client configurations. For clusters with RBAC, the script passes user information and enables TLS before calling `PING`. With cluster mode enabled, the script uses the `RedisCluster` class to work with multi-shard structures. The success messages of the two scripts demonstrate that the EC2 client has accessed the corresponding endpoints at the time of testing, but do not replace performance testing or failover.

After connecting, try basic data types and features. For strings, the script writes key `mykey` with a TTL of 60 seconds, waits 5 seconds and then reads it again; log shows the value is still there and the TTL is about 55 seconds left. With the hash, I save two fields `datetime` and `epochtime`, read the content again and monitor the TTL. Finally, the Pub/Sub script subscribes to channel `mychannel`, publishing an initial message and successive time messages; Subscriber log displays received messages.

TTL testing shows that the key's lifetime gradually decreases after writing, consistent with how the cache automatically expires data. Hash allows you to collect multiple fields belonging to the same key, so I check the read value instead of just looking at the message that the script has finished running. With Pub/Sub, log lines show that subscribers are listening to the channel and receiving published messages during the trial session; This article has not examined message storage for late-connecting recipients.

### 4. Summary of results

I have completed creating a subnet group, observing two Redis models and connecting Python from EC2. Results that can be directly compared include the `Available` status of the two Console clusters, the `creating` response of the SDK builds, the `PING` success message, the TTL value decreasing, and the Pub/Sub message appearing to the subscriber. Images that have not yet recorded failover tests, measured latency or confirmed deletion of all resources after the lab; I leave those items in the next test.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| Script to create RBAC cluster reports `UserGroupNotFound`. | Create the ElastiCache user and user group first, then run the cluster creation script again. |
| EC2 does not initially have `pip3`. | Install `python3-pip` using `dnf`, then install `redis` library. |
| The command to create a replication group returns `creating`. | Wait for the resource to switch to `Available` and check the endpoint before connecting from the client. |
| CLI configuration image and connection with login information. | Only include proof photos that do not display personal names, access keys or passwords in the worklog. |

## Week 7 plan

- Check and clean ElastiCache clusters, EC2, subnet groups, security group rules and IAM user/keys of the lab after completion. Existing photos do not confirm these resources have been removed.
