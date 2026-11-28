---
title: "Worklog Week 8"
weight: 8
chapter: false
pre: "<b>1.8. </b>"
---

**Time:** November 2, 2026 – November 8, 2026

**Focus:** Deploy Grafana on Amazon EC2 and connect Amazon CloudWatch to view monitoring metrics.


## Week 8 goals

- Prepare the network environment and EC2 machines to run Grafana.
- Install Grafana, start the service and access the web interface.
- Configure AWS permissions and connect Grafana to CloudWatch.
- Create a query for EC2 CPU metrics, observe data on the chart and note points that need further testing.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 3 | Basic Grafana practice: preparing VPC, EC2 and IAM; install Grafana; service inspection; Connect to CloudWatch and build CPU graphs. | November 3, 2026 | November 5, 2026 | [Grafana basic](https://000029.awsfcaj.com/) |

## Grafana lab

The exercise follows the flow from infrastructure to data. First, I created a network and EC2 as the Grafana server. After the service runs, I access the web interface and configure CloudWatch as a data source. Finally, I tried querying EC2's metrics and displaying the data into a chart. I check each step separately to distinguish network errors, service errors and data query errors.

### 1. Prepare VPC, EC2 and access rights

I created VPC `Grafana-ASG-vpc` in Region `us-east-1`, then prepared the public subnet to place the server. The subnet image shows that `Grafana-ASG-subnet-public1-us-east-1a` has range `10.0.0.0/20`, belongs to the newly created VPC and has **Auto-assign public IPv4 address** enabled. This setting helps EC2 in the subnet receive the public IP when launching according to the lab's configuration. I compare the VPC, subnet and route table on the Console before connecting to the machine.

I created security group `SG-PUB-Grafana-ASG` for the public environment. The details page shows four inbound rules and one outbound rule; In the list, see TCP rule port `3000`, the default port of the Grafana interface. I check this rule with EC2's public IP to determine the access route from the browser to the service. The image does not fully show the access source of each rule, so I cannot conclude that the security group is limited to a specific IP range.

Machine `Grafana-Server` is initialized with type `t3.micro` in Availability Zone `us-east-1a`. Initially the instance was in state `Running` but the status check was `Initializing`; In the following screenshot, all **3/3 checks** have passed. Waiting for the status check to complete helps you avoid mistaking a machine that has just booted up for a machine that is ready for a connection and installation session. EC2 has public IPv4 to open Grafana in the browser and private IPv4 in VPC to identify machines on the internal network.

Regarding AWS permissions, I created IAM user `Grafana-user` and access key during preparation. I also created policy `GrafanaAccessPolicy`, role `GrafanaAccessRole` and attached the role to `Grafana-Server`; The console displays a notification that the role was successfully attached. This step creates a permission path for the application on EC2 when querying AWS services. The image set only confirms the creation and attachment of IAM objects, and does not show the full policy content or the final authentication method Grafana chose. Therefore, I do not infer the list of authorized APIs from the policy name.

When choosing proof photos to post, I omitted access key and password creation screens because they contained login information or account names. The necessary parameters for the lesson are summarized in text, while the public image focuses on the installation and query results.

### 2. Install Grafana and test the service

I connect to EC2 running Amazon Linux 2023 using system account `ec2-user`. On the computer, I run package update and create repository file `/etc/yum.repos.d/grafana.repo` pointing to `https://rpm.grafana.com`. The repo configuration enables GPG auditing and Grafana's signing key declaration. After saving the file, I run `sudo yum install grafana`; terminal shows the Grafana package loaded and installed. This is the step of placing the software on EC2, which does not mean the web interface is accessible.

![Process of installing Grafana on EC2](/images/1-worklog/week8/grafana-install.png)

*Figure 1. Terminal records the command to install the Grafana package from the configured repository.*

I continue running `sudo systemctl daemon-reload`, starting `grafana-server` and viewing the status with `systemctl status grafana-server`. The result shows `Active: active (running)`, proving the service was running at the time of the test. On the same screen, the `Loaded` field still reads `disabled`; So I only concluded that the service was started during the practice session, not that it will run automatically after each EC2 reboot. If you want to ensure that, you need to turn on the service with `systemctl enable` and check again.

![grafana-server service is active](/images/1-worklog/week8/grafana-service-running.png)

*Figure 2. `grafana-server` in `active (running)` state after startup.*

After the service is running, open the interface at EC2's public address on port `3000`. The Grafana login page appears, showing that the browser is available over the network and that Grafana is serving the HTTP interface. The screen after logging in requires changing the default password; The image records the step of entering a new password but does not show the results after sending. This image has a directly displayed password value so it cannot be posted to the worklog.

### 3. Connect Grafana to Amazon CloudWatch

To bring AWS data into Grafana, I added data source `cloudwatch` in the **Connections → Data sources** section. I saved the configuration and then used **Save & test** to try connecting. The green notification confirms that Grafana successfully queried both the **CloudWatch metrics API** and the **CloudWatch logs API**. Here's more concrete evidence than just seeing the data source in the list: Grafana was calling two sets of APIs at the time of testing.

![Grafana checks CloudWatch connection successfully](/images/1-worklog/week8/cloudwatch-data-source-test.png)

*Figure 3. Data source `cloudwatch` can query Metrics API and Logs API.*

The **Save & test** result helps you separate the permission or connection issue from the metric selection issue. If the test fails, you need to review the permissions of the role, Region in the data source and how EC2 retrieves authentication information. When the test is successful, I move on to selecting namespace, metric and dimension to check the monitoring data. This message confirms the ability to query the API, but by itself does not prove that all metrics were selected correctly or that a dashboard was saved.

### 4. View CPU utilization in Grafana

In Grafana, open the panel editor and select data source `cloudwatch`. The panel image shows a sequence of `CPUUtilization` plotted over time; the majority of values ​​are low, then there is a sharp increase near the end of the observation window. The query below has dimension `InstanceId` pointing to the EC2 of the lab. The time series chart helps you see fluctuations instead of just reading one CPU value at a time.

![CPUUtilization panel preview in Grafana](/images/1-worklog/week8/cpu-panel-preview.png)

*Figure 4. Panel preview showing `CPUUtilization` string and CloudWatch query configuration.*

When viewing the panel, I compare four components: data source, Region, metric name and `InstanceId`. The photo of the panel is in **Edit panel** mode and there is a **Save dashboard** button, so I acknowledge that this is a preview with data, not confirming that the final dashboard has been saved. The query field in the image also shows inconsistent Region and namespace labels; Before using the dashboard for a long time, you need to reopen the query, confirm that the Region of EC2 is `us-east-1`, the namespace matches EC2 and run the query again. I did not use another Explore photo as evidence for the same device because that photo selected a different `InstanceId` and Region.

A rising point on the CPU line indicates a fluctuation during the selected time period. The image does not have a log of CPU load or associated application activity, so I do not attribute the cause to that fluctuation. For deeper analysis, I will compare the same time with additional metrics such as network, disk and status checks, and check the sampling time and statistics being used in CloudWatch.

### 5. Summary of results

Through the lab, I prepared EC2 and access rights, installed and ran Grafana, opened the web interface, added CloudWatch data source and received notification to test Metrics API and Logs API successfully. The test panel displayed a CPU sequence over time. Four images were chosen to illustrate the most important milestones: package installation, service running, data source connected, and data appearing on the panel.

The available results are sufficient to validate the basic hands-on flow from EC2 to Grafana and CloudWatch. The images do not confirm that the service starts automatically after reboot, that the dashboard has been saved, or that the last query configuration has been completely reviewed. I clearly state these limits so that the next test can continue from the correct state instead of viewing the preview as a finished product.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| The newly created EC2 is in state `Running` but the status check is still `Initializing`. | Wait for the checks to complete before evaluating the machine's readiness to install and test Grafana. |
| Installed the package successfully, but Grafana has not yet served the interface itself. | Start `grafana-server`, test `active (running)` and try opening port `3000` from the browser. |
| Service displays `disabled` even though it is running. | Distinguish current running state from autostart configuration after reboot; Need to turn it on and check again if you want to maintain it after starting the machine. |
| The data source can be connected but the panel is still in the editing screen. | Use **Save & test** for CloudWatch, compare Region/metric/InstanceId, then save the dashboard and reopen to confirm. |
| Original photo with access key, password or personal name. | Only choose photos that do not contain that information to post in the workshop. |

## Week 9 plan

- Review the CloudWatch query on the panel, confirm Region, namespace, metric and target instance; Save the dashboard and reopen it to test.
- Enable autostart mode for `grafana-server` if you continue to use EC2, and review `3000` port access scope and clean up test resources that are no longer needed.
