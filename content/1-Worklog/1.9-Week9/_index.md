---
title: "Worklog Week 9"
weight: 9
chapter: false
pre: "<b>1.9. </b>"
---

**Time:** November 9, 2026 – November 15, 2026

**Focus:** Use AWS tags to classify EC2, filter resources using Console and CLI, then create AWS Resource Groups based on tags.


## Week 9 goals

- Understand how to organize AWS resources using tag pairs `Key=Value`.
- Tagging EC2 via Console interface and AWS CLI commands.
- Try filtering the instance list by the attached tags to check the results.
- Create Resource Group based on tag `Environment=Test` and see which EC2s are selected into the group.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 3 | Practice AWS Tags and Resource Groups: create EC2, attach and filter tags using Console/CLI, create resource groups based on `Environment=Test`. | November 10, 2026 | November 12, 2026 | [Tags and Resource Groups](https://000027.awsfcaj.com/) |

## Working with tags and Resource Groups

In the lab, I created some EC2 to have a test set of resources, attached tags with different purposes and then tested the tags in two ways: on AWS Console and via AWS CLI. Then I create a Resource Group to collect instances of the same environment `Test`. This approach helps you see the connection between the step of setting metadata for each resource and the step of finding and managing resources according to a common criteria.

### 1. Prepare EC2s and define tag sets

Initially the Console displays two instances `ec2-instance-1` and `ec2-instance-2`, both of type `t3.micro` in Availability Zone `us-east-1a`. The first photo shows that both are in `Running` status, but the status check is still `Initializing`. I used them as two comparison cases: one machine tagged the environment according to Resource Group's template, the other machine tried tagging using CLI with a different key. When comparing the results, I distinguish between the running status of EC2 and the fact that the machine has completed all status checks.

I start with `ec2-instance-1`, open the **Tags** tab and then go to **Manage tags**. The list of tags in images includes `Environment=Test`, `Service=YourService`, `Name=ec2-instance-1`, `Owner=YourName` and `OS=Amazon Linux`. These pairs describe different aspects of the same instance: deployment environment, service, identifier, owner, and operating system. Tags are metadata for searching and management; Adding tags does not change the CPU configuration, RAM or running status of the machine.

The **Manage tags** image is the screen before clicking **Save**, so I don't consider all five lines in the form as proof that they were all saved. The **Tags** tab image then confirms that at least `Environment=Test` and `Service=YourService` appeared on `ec2-instance-1`. I used `Environment=Test` as a criterion throughout the article because this tag is reused in the filtering and Resource Group creation section. For the remaining tags, I noted them in the configuration form and need to open the Tags tab after saving to confirm each value if used in actual management.

![Tags imported for 1st EC2](/images/1-worklog/week9/ec2-tags-redacted.png)

*Figure 1. Manage tags form of `ec2-instance-1`, including `Environment=Test`.*

To try searching on Console, I opened the tag filter of the EC2 list. The image shows the suggestion menu of key `Owner`, including options such as no value, untagged and value `YourName`. This screen demonstrates that the Console can build a filter from a tag, but does not yet show a final result after selecting `Owner=YourName`. Therefore, I use the filtered image `Project=AWS` in the next step as a clearer example of the actual results.

### 2. Attach and test tags using AWS CLI

I configured the AWS CLI on a Windows machine and set the default Region to `us-east-1` to operate correctly where the article's EC2s are running. The CLI configuration image has access key information and user directory name, so I only recorded the Region and commands related to the tag, not posting the original image to the worklog page.

With `ec2-instance-2`, I run `aws ec2 create-tags --resources <instance-id> --tags Key=Project,Value=AWS`. The command ends without printing an error message; Then I reopened the EC2 list on Console and applied the filter `Project=AWS`. As a result, only `ec2-instance-2` remains in the list. This cross-checking is important because a tag command with no output does not automatically indicate that the correct tag was used in the search screen.

I continue to use `create-tags` to supplement `Env=Test` and `Project=AWS` for the second instance. Here the key `Env` is a different string from `Environment`, although the value is `Test`. Filters and Resource Groups based on `Environment=Test` will not automatically consider `Env=Test` as the same criteria. The lab therefore shows that unifying key names is no less important than the value of tags: if each group has a different name, the search and clustering results will lack the expected resources.

In the data reading side, I use `aws ec2 describe-instances --filters Name=tag:Environment,Values=Test` to query EC2s with matching tags. Terminal image shows the command returning the `Reservations` structure and instance information. Because the image only records the first part of the JSON, I cannot use it to accurately conclude the total number of devices in the result. You can check more completely by using `--query` to get only `InstanceId` and `Tags`, making it easier to compare with the Console.

In the CLI exercise, an EC2 create response also shows the new instance ID in state `pending`. The next Console image has `ec2-instance-3` in `Running` status and `Initializing` status, next to the two original machines that have reached status check. The photo does not show the entire machine creation command and all accompanying parameters, so I only note the appearance of the third machine, not inferring the AMI, subnet or network options from the cut off JSON part.

### 3. Create Resource Group according to `Environment=Test`

After having many EC2s and many tag sets, I went to **AWS Resource Groups** to create group `EnvTest`. In the criteria section, I select the **Tag based** style, limit the resource type to `AWS::EC2::Instance` and set the tag `Environment: Test`. Thus, the group has clear criteria: only EC2 instances within the Region and carrying this exact pair of tags are listed. Resource Group helps you view and manage a set of related resources; it doesn't create a separate VPC or migrate machines to new infrastructure.

Before creating a group, use **Preview group resources**. The preview shows two EC2 matching conditions: `ec2-instance-1` and `ec2-instance-3`, both at `us-east-1`. This is a useful check step because if the results are empty or there are unexpected devices, you can also edit the tag or filter conditions before saving the group. `ec2-instance-2` appeared when filtering `Project=AWS` but is not in this preview; That is consistent with the CLI image using the key `Env` instead of `Environment` on the second machine.

![Resource Group preview with two EC2](/images/1-worklog/week9/resource-group-preview-redacted.png)

*Figure 2. `Environment: Test` criteria finds two EC2s in the Resource Group preview.*

After checking, I created group `EnvTest`. Console displays a successful creation message in Region `us-east-1`; The details page states that the group type is `Tag based` and the resource type is `AWS::EC2::Instance`. This is proof that the group has been saved, different from the preview screen in the previous step. The detailed photo does not show the member list after creation, so I recorded the two machines as **preview results at the time of testing**, not confirming that the number of members will always be fixed.

![Resource Group EnvTest created successfully](/images/1-worklog/week9/resource-group-created-redacted.png)

*Figure 3. Group `EnvTest` has been created with type Tag based for the EC2 Instance resource.*

When managing real resources, you need to keep a common tag convention for the whole group: same spelling of keys, same way of writing values ​​and same meaning of each field. A new instance should only enter the pool if it meets the correct conditions; Instances that are no longer part of the test environment need to have their tags updated. The photo set has not recorded the action to edit the tag after creating the group to check the group updates itself, so this is a step I will try next time.

### 4. Summary of results

The lab has illustrated all three main steps of the tag management process: **tag**, **filter by tag** and **group by tag**. Console image confirming `Environment=Test` on the first EC2; filter `Project=AWS` returns second EC2; Resource Group preview correctly selects two machines according to `Environment=Test`; Finally, Console confirms that `EnvTest` was created successfully. I used three photos with the account name covered to demonstrate the tag configuration, preview results and group status after saving.

What I learned is that tags are only useful when placed consistently and checked after recording. A small difference between `Env` and `Environment` is enough to cause the two queries to return different resource sets. I also distinguish the temporary results of the preview from the status of the created group, and do not infer information that the image does not display such as all access rights, all saved tags or number of group members at later times.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| `Env=Test` and `Environment=Test` can easily be considered the same. | Unify a key naming convention; Verify `Key=Value` is correct before using filter or Resource Group. |
| The `create-tags` command ends without printing results, making it difficult to verify. | Filter again on Console or use `describe-instances` to compare recorded tags. |
| The newly created EC2 can be `Running` when the status check is `Initializing`. | Wait for the status check to complete if the next step requires the device to be truly ready; Tag operations can be tested separately. |
| The Resource Group preview only reflects results at the time the page is opened. | Check the criteria before creating and reopening the group after tag changes. |
| CLI and IAM images have username, access key or secret key paths. | Do not post original photos; Disable or replace the keys revealed in the image before continuing to use. |

## Week 10 plan

- Recheck group `EnvTest` after adding, editing, or removing tag `Environment` on an EC2 to observe membership changes.
- Standardize the tag set for resources of the next labs and review existing EC2 and test access keys.
