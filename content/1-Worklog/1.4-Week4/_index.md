---
title: "Worklog Week 4"
weight: 4
chapter: false
pre: "<b>1.4. </b>"
---

**Quick view:** [EC2 Auto Scaling and Monitoring](#exercise-5-ec2-auto-scaling-and-monitoring) · [CloudWatch Metrics and Logs](#lab-6-amazon-cloudwatch-metrics-and-logs)

## Week 4 goals

- Deploy MySQL, WordPress, and PrestaShop on Amazon Lightsail.
- Configure Static IP, limit SSH access, create snapshots and CPU Burst warnings on Lightsail.
- Deploy Nginx on Lightsail Container Service, build custom images and test websites via public domain.
- Deploy the application on EC2 connecting RDS MySQL, then create AMI and Launch Template to prepare to expand the number of machines.
- Configure Target Group, Application Load Balancer, Auto Scaling Group and track custom metrics on CloudWatch.
- Use CloudFormation to create a monitoring environment; Analyze EC2 and CloudWatch Agent metrics, manage log retention and query logs.
- Clean up resources after labs to avoid additional costs.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 2 | Amazon Lightsail: deploy WordPress, PrestaShop, MySQL; Configure resource access, backups, alerts, and cleanup. | October 5, 2026 | October 5, 2026 | [Amazon Lightsail Workshop](https://000045.awsstudygroup.com/) |
| 3 | Lightsail Container: deploy Nginx and custom images on Container Service. | October 6, 2026 | October 6, 2026 | [Amazon Lightsail Container](https://000046.awsstudygroup.com/) |
| 3 | EC2 Auto Scaling: create AMI, Launch Template, ALB, ASG and monitor activity. | October 6, 2026 | October 6, 2026 | [EC2 Auto Scaling](https://000006.awsstudygroup.com/) |
| 6 | Amazon CloudWatch: track metrics, configure log retention, and query logs. | October 9, 2026 | October 9, 2026 | [Amazon cloudwatch](https://000008.awsstudygroup.com/) |

## Results achieved in week 4

### October 5, 2026

#### Lab 1: Deploying WordPress and PrestaShop on Lightsail

I have deployed MySQL Database on Amazon Lightsail. Database `Workshop-DB-Instance` shows the status of `Available` in Singapore, Zone A.

![MySQL Database Workshop-DB-Instance is in Available status on Lightsail](/images/1-worklog/week4/lightsail/mysql-database.png)

*Figure 1. Lightsail MySQL database ready to use.*

I created Ubuntu server `Workshop-WordPress` in Singapore, Zone A, then deployed WordPress and connected to the remote database.

![Instance Ubuntu Workshop-WordPress is Running in Singapore on Lightsail](/images/1-worklog/week4/lightsail/wordpress-instance.png)

*Figure 2. The server used to deploy WordPress is in state `Running`.*

I opened the WordPress installer in a browser, selected a language, and completed the setup steps.

![Language selection screen in WordPress installer](/images/1-worklog/week4/lightsail/wordpress-installation.png)

*Figure 3. Accessing the WordPress installation page on the Lightsail server.*

After installation, log in to the WordPress admin page to check the application works.

![WordPress admin page after successful installation and login](/images/1-worklog/week4/lightsail/wordpress-dashboard.png)

*Figure 4. Successfully logged in to the WordPress admin page.*

I also deployed and configured PrestaShop and logged in to the admin page.

![PrestaShop admin dashboard deployed on Lightsail](/images/1-worklog/week4/lightsail/prestashop-dashboard.png)

*Figure 5. PrestaShop Dashboard page after logging in; Token information in the address bar has been covered.*

Then, I assigned Static IP to WordPress and PrestaShop to use fixed IP addresses for applications.

With WordPress, I practice connecting a web server to a remote database. I checked each step: the instance works, the settings page is accessible, then the admin page logs in successfully. After adding PrestaShop, Static IP helps me use a stable address to access the two applications again during practice.

#### Lab 2: Lightsail Security, Backup, and Monitoring

I have limited public access to the SSH port, created backup snapshots for the instance and database, and created CPU Burst warnings at 50% and 25% thresholds.

I perform separate backups for the server and database to have restore points for each type of resource. CPU Burst alerts help monitor instance processing power usage; Creating a warning does not mean the system automatically upgrades the device.

Akaunting deployment and instance upgrade skipped due to vCPU limitation; I have not recorded the completion of these two contents.

#### Exercise 3: Resource cleanup

With Lightsail, I deleted the instance, database, Static IP and snapshot after completion to avoid additional costs.

### October 6, 2026

#### Exercise 4: Deploying application on Lightsail Container

October 6, 2026, I installed AWS CLI, Docker Engine and Lightsail Control Plugin to prepare the practice environment. Then, I created Lightsail Container Service in Singapore and deployed the public image `nginx:latest` via HTTP port `80`.

![Welcome to nginx page displayed via public domain of Lightsail Container Service](/images/1-worklog/week4/lightsail-container/nginx-public-domain.png)

*Figure 6. Public image of Nginx operating and displaying the default page via the public domain of Container Service.*

Next, I create server `Build-Instance` to build a custom Nginx image and test the container on port `8080`. When testing, the initial connection was reset because Nginx had not finished booting. I check the status, log the container and try again after the service is ready.

![Curl command localhost port 8080 returns custom greeting on Build-Instance](/images/1-worklog/week4/lightsail-container/custom-image-local-test.png)

*Figure 7. Testing the container at `localhost:8080` returns the content “Welcome to Amazon Lightsail Container workshop”.*

After testing, I pushed the custom image to Lightsail using AWS CLI. The results confirm that the image has been registered with the name `:lightsail-container.nginx-container-hello.1` for use in deployment.

![AWS CLI pushed layers and registered custom Nginx image to Lightsail successfully](/images/1-worklog/week4/lightsail-container/push-custom-image.png)

*Figure 8. Command `aws lightsail push-container-image` completes and returns the registered image name.*

I deployed this image to Container Service and confirmed that the website works via public domain. Through the exercise, I was able to carry out the process of building, testing, pushing images and deploying container applications on Lightsail.

![Lightsail Container Service is in Running state with deployment using image nginx-container-hello.1](/images/1-worklog/week4/lightsail-container/custom-image-deployment.png)

*Figure 9. Container Service in state `Running`; Current deployment uses registered custom images.*

The two-step testing process helps me identify errors more easily: run the image on `Build-Instance` and test on `localhost:8080` first, then push the image to Lightsail and check deployment. Container Service being in state `Running` confirms the image has been deployed; Website images displaying custom content via public domain still need to be added at the next check.

#### Exercise 5: EC2 Auto Scaling and monitoring

##### Prepare network, application, and server templates

I use VPC for lab work in N. Virginia; The subnet list has two subnets named `public` and two subnets named `private`. EC2 runs Node.js applications, while RDS MySQL stores data in a private network.

![Four public and private VPC subnets used for the Auto Scaling exercise](/images/1-worklog/week4/ec2-auto-scaling/network-subnets.png)

*Figure 10. List of four subnets of the lab VPC, named two `public` and two `private`; The image does not show the route table of each subnet.*

I connected from EC2 to database `fcaj`, created table `user`, added 18 sample records, then configured the application and PM2 to run through port `5000`. When the RDS connection fails due to entering the wrong endpoint, I view the PM2 logs and correct the configuration before retesting the application in the browser.

![AWS FCAJ Management application shows logs when accessing EC2 directly via port 5000](/images/1-worklog/week4/ec2-auto-scaling/application-on-ec2.png)

*Figure 11. The application on EC2 returns a list of users through the `5000` port, confirming the basic deployment step before passing it to ALB.*

After configuring the application, I create AMI and Launch Template `fcaj-template`. ASG uses this template to create new EC2 when the desired capacity changes; Machines that have been `Terminated` will not be restarted.

![Launch Template fcaj-template version 1 in Amazon EC2](/images/1-worklog/week4/ec2-auto-scaling/launch-template.png)

*Figure 12. Launch Template `fcaj-template` version 1 was created for ASG to use when launching a new machine.*

##### Load balancing and application testing

I created Target Group `fcaj-tg` for the application on port `5000`, then created ALB `fcaj-alb` with HTTP listener port `80` to pass requests to Target Group. On the ALB resource map, the target displayed the status `Healthy`.

![Resource map of ALB fcaj-alb with listener HTTP 80, target group and a target Healthy](/images/1-worklog/week4/ec2-auto-scaling/alb-target-healthy.png)

*Figure 13. ALB forwards from HTTP port `80` via `fcaj-tg` to an EC2 with health check `Healthy`.*

When opening the ALB DNS domain, the AWS FCAJ Management page displays a list of users. This result confirms the access path via ALB to the active application at the time the image was taken.

![AWS FCAJ Management application visible via Application Load Balancer domain](/images/1-worklog/week4/ec2-auto-scaling/application-via-alb.png)

*Figure 14. The application page opens using `fcaj-alb`'s DNS, instead of accessing the EC2 IP address directly.*

I compared two access routes: the EC2 address on port `5000` tested the application directly, while the ALB DNS name received requests on port `80` and forwarded them to the target group. Both routes displayed the list of records, which supports that the listener, target group, and application were working together at the time of testing.

##### Auto Scaling and CloudWatch

I created Auto Scaling Group `fcaj-asg` from Launch Template, attached IAM role to EC2 to send custom metrics to CloudWatch without saving access key on the machine. Two metrics `WSCustomCPUUTILIZATION` and `WSCustomGroupInstances` have appeared in CloudWatch. However, the metric image shows dimension `AutoScalingGroupName` as `FCAJ-ASG`, and the ASG name in the configuration image is `fcaj-asg`. It is necessary to check and agree on uppercase and lowercase letters before using metrics to track the correct group.

![CloudWatch displays custom metrics CPU utilization and number of instances of Auto Scaling Group](/images/1-worklog/week4/ec2-auto-scaling/cloudwatch-custom-metrics.png)

*Figure 15. CloudWatch received two custom metrics about CPU and number of instances; The dimension in the image is recording `FCAJ-ASG` and needs to be compared with the name ASG.*

Try reducing the desired capacity of ASG to `0`, then create a scheduled action `Rush hour` to set the desired capacity to `1`, minimum to `1` and maximum to `3` according to the Asia/Bangkok time zone. Photo confirming the calendar has been created; This photo alone does not prove that the action was run at the right time.

![Scheduled action Rush hour by Auto Scaling Group with desired capacity 1](/images/1-worklog/week4/ec2-auto-scaling/scheduled-action.png)

*Figure 16. Scheduled action `Rush hour` has been created for `fcaj-asg`; At the time of shooting, ASG had a desired capacity equal to `0`.*

I continue to create a target tracking dynamic expansion policy named `Request Over 500 per target`, setting a goal of 500 requests per target. The policy assertion interface has been created and is in state `Enabled`. There are no photos showing the number of devices increased or decreased due to this policy.

![Dynamic scaling policy Request Over 500 per target in Enabled state](/images/1-worklog/week4/ec2-auto-scaling/dynamic-scaling-policy.png)

*Figure 17. A target tracking policy has been created with a target of 500 requests per target; This is a configuration demonstration, not a scale out test result.*

I also looked at the graph of the predicted expansion policy `PredictCPUUtilizationAt15Percent`. The interface displays observed load, forecast load, actual capacity and forecast capacity. The chart shows that forecast data is available, but more ASG operational history is needed to confirm the forecast allocation.

![Predictive scaling chart compares actual load and capacity with predicted values](/images/1-worklog/week4/ec2-auto-scaling/predictive-scaling-forecast.png)

*Figure 18. Load and capacity forecast chart of predictive scaling policy; This chart cannot be used to conclude that ASG has successfully expanded.*

After the lab, according to my notes, I cleaned up ASG, ALB, EC2, RDS, AMI, snapshots and VPC; At the same time, check EBS volume, Elastic IP and Target Group to limit additional costs.

### October 9, 2026

#### Lab 6: Amazon CloudWatch Metrics and Logs

##### Create a monitoring environment using CloudFormation

I deployed the `FCJ-CloudWatch-Workshop` stack in the N. Virginia region. On the **Resources** tab, the stack is in state `CREATE_COMPLETE` and has 42 resources. The list shows SSM Association, CloudWatch Agent configuration parameters, IAM role, VPC and Internet Gateway. These components create a practice environment to collect metrics and logs from EC2.

![Stack FCJ-CloudWatch-Workshop CREATE_COMPLETE and Resources tab shows 42 resources](/images/1-worklog/week4/cloudwatch/cloudformation-resources.png)

*Figure 19. CloudFormation has created a stack with 42 resources.*

##### Read and present CloudWatch Metrics

I opened CloudWatch Metrics to monitor EC2's `CPUUtilization` and `EBSWriteBytes`. Because one metric is a percentage and the other counts bytes, I checked the units and Y-axis before comparing them on the same chart. I added a horizontal annotation at `5` and a vertical **Job start** annotation at `02:40 UTC`. These annotations help read the chart; they do not create a CloudWatch alarm.

![CloudWatch Metrics shows CPUUtilization EBSWriteBytes with horizontal caption and Job start](/images/1-worklog/week4/cloudwatch/metrics-annotations.png)

*Figure 20. Metrics chart with horizontal legend and timeline `Job start`.*

Next, I use the expression `SEARCH` with statistics `Average` and period `300` seconds to find multiple CloudWatch Agent metrics at the same time. The keyword search expression `used` returns multiple EC2 strings `disk_used_percent`; Stacked charts help observe them on the same time frame. This is the disk utilization rate, which needs to be read in percentage units instead of bytes.

![Search expression used keyword and stacked chart of disk_used_percent across multiple EC2](/images/1-worklog/week4/cloudwatch/disk-search.png)

*Figure 21. `SEARCH` displays `disk_used_percent` strings without having to manually select each instance.*

I also filtered the namespace `CWAgent` by `exe = cloudwatch` and the metric name `procstat_memory_rss`. The interface returns 5 results. This metric tracks the resident memory capacity of the CloudWatch Agent process; it is different from `disk_used_percent` and is displayed in bytes.

![CWAgent exe cloudwatch filter and metric procstat_memory_rss returned 5 results](/images/1-worklog/week4/cloudwatch/procstat-memory.png)

*Figure 22. Find the metric `procstat_memory_rss` of the CloudWatch Agent process.*

##### Manage and query CloudWatch Logs

I checked log group `/ec2/linux/var/log/messages` in CloudWatch Logs and updated **Retention** to `1 week`. The interface confirms the successful change and shows that the log group had 5 log streams at the time of capture. A retention period of one week limits the amount of log data retained during the exercise.

![CloudWatch Logs confirm retention one week for log group ec2 linux var log messages](/images/1-worklog/week4/cloudwatch/log-retention.png)

*Figure 23. Log group `/ec2/linux/var/log/messages` has been set to retain one week.*

In CloudWatch Log Analytics, I ran a query to get `@timestamp` and `@message`, sorted by descending time and limited to `20` and the results were:

```text
fields @timestamp, @message
| sort @timestamp desc
| limit 20
```

The query returned 20 matching records out of 1,798 within a week. The first lines show `WARN` and `INFO` messages with timestamps. The screenshot confirms that the query ran successfully; it does not show a separate filter for `ERROR` lines.

![CloudWatch Log Analytics queries timestamp message and displays 20 of 1798 results](/images/1-worklog/week4/cloudwatch/log-query.png)

*Figure 24. Log query results are sorted from newest to oldest and limited to 20 lines.*

## Difficulty encountered

| Problem | Solution |
|---|---|
| The application on EC2 initially failed to connect to RDS due to incorrect endpoint configuration. | Check PM2 logs, edit the endpoint in the configuration file and try again via port `5000`. |
| The vCPU limit affects Akaunting deployments and instance upgrades on Lightsail. | Ignore these two contents during the practice session and do not record completion. |
| The connection to the Docker container on port `8080` was initially reset because Nginx had not finished booting. | Check the container log and status, then try again when the service is ready. |
| The available CloudWatch images do not confirm the metric filter, Alarm, SNS, and Dashboard working. | Check configuration, test run and add result images before recording completion of these parts. |

## Week 5 plan

Expected contents to continue:

- Added a website image displaying custom content via the public domain of Lightsail Container Service.
- Review and clean up `Build-Instance`, Container Service after container practice.
- Check vCPU limit before continuing with Akaunting and upgrading instances.
- Check the resource and cost list again after cleaning up the lab.
- Compare dimension `FCAJ-ASG` in CloudWatch with ASG name `fcaj-asg` and correct metric sending configuration if the two values ​​should overlap.
- Added Activity history to confirm scheduled actions, dynamic scaling and predictive scaling actually change the number of EC2 according to the configuration.
- Test metric filter for error log, CloudWatch Alarm, SNS and Dashboard; Add actual results if completed.
- Review and clean up the CloudFormation stack and CloudWatch resources after practice.
