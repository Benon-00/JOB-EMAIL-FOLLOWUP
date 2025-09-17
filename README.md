Job Application Follow-up Assistant for Gmail
An automated assistant built with Google Apps Script that helps you track and follow up on job applications directly within Gmail. This tool uses a simple label-based system to manage the status of your applications and creates personalized draft replies when a follow-up is needed.

Table of Contents
✅ Features

🚀 Installation & Setup

⚙️ How to Use the Add-on

🛠️ Troubleshooting

🤝 Contributing

📜 License

✅ Features
Automatic Tracking: Uses Gmail labels to manage the status of your applications (Jobs/Application Sent, Jobs/Follow-up Needed, Jobs/Replied, Jobs/Rejected, Jobs/Done).

Smart Draft Creation: Automatically creates a follow-up draft in the correct email thread after a set number of days with no reply.

Personalized Templates: Use and customize your own email templates for follow-ups.

Email Notifications: Get a summary email whenever new drafts have been created and are ready for your review.

Easy Management: A simple interface in the Gmail sidebar to set up and configure the assistant.

🚀 Installation & Setup
Follow these steps carefully to install and configure the add-on for your own Google account.

Step 1: Create the Google Apps Script Project
First, you need to copy the code from this repository into your own Apps Script project.

Go to script.google.com and click New project.

Give the project a name, like "My Job Follow-up Assistant".

Add Code.gs:

Delete all the default code inside the Code.gs file.

Copy the entire content of the Code.gs file from this repository.

Paste it into your project's Code.gs file.

Add appsscript.json:

In the editor, click on Project Settings (the ⚙️ icon).

Check the box that says "Show 'appsscript.json' manifest file in editor".

Return to the Editor (the < > icon). You will now see the appsscript.json file.

Delete all the default content inside the appsscript.json file.

Copy the entire content of the appsscript.json file from this repository and paste it in.

Click the Save project icon (💾).

Step 2: Set up the Google Cloud Project (GCP)
Your script needs a GCP project to manage permissions.

In your Apps Script project, go to Project Settings (⚙️).

Scroll down to the Google Cloud Platform (GCP) Project section.

Click Change project.

You will be prompted to enter a GCP Project Number. If you don't have one, click the link to create a new Cloud project. Follow the instructions.

Once your project is created, copy its Project Number and paste it into the Apps Script settings box. Click Set project.

Step 3: Configure the OAuth Consent Screen
This is the permission screen users will see. You must configure it correctly for the add-on to work.

Go to the Google Cloud Console OAuth consent screen page.

Make sure your new GCP project is selected at the top.

For User Type, select External and click CREATE.

Fill in the required information:

App name: "Job Application Follow-up Assistant"

User support email: Your email address

Developer contact information: Your email address

Click SAVE AND CONTINUE through the "Scopes" and "Optional info" pages.

You will land on the "Test users" page. This is the most important step:

While the "Publishing status" is Testing, you must add yourself as a test user.

Click + ADD USERS, enter your own Google email address, and click SAVE.

Warning: If you skip this step, you will get a 404 error when you try to authorize the add-on.

Step 4: Deploy the Add-on for Testing
Now you can "install" the add-on to your own Gmail account.

Go back to your Apps Script project.

At the top right, click Deploy > Test deployments.

Click the blue Install button.

A popup will guide you through the authorization process. Choose your account and grant the necessary permissions.

Once installed, you can click Done.

⚙️ How to Use the Add-on
Refresh Gmail: Go to your Gmail inbox and do a full refresh (Ctrl+R or Cmd+R).

Find the Add-on: You should see a new icon for your add-on in the right-hand sidebar. Click on it to open the homepage.

Run Initial Setup: In the add-on sidebar, click the 🚀 Run Initial Setup button. This will automatically create the required Gmail labels (Jobs/Application Sent, etc.) and set up the daily automation.

Configure Your Settings: Click the ⚙️ Configure Settings button. Fill in your name, phone number, and customize the follow-up template if you wish. Click Save Settings.

Start Tracking! Your assistant is now ready. The next time you send a job application, find it in your "Sent" folder and apply the label Jobs/Application Sent. The system will take care of the rest!

🛠️ Troubleshooting
Error: I get a 404 error when I try to authorize the add-on.

Cause: You did not add your email address to the "Test users" list in the GCP OAuth Consent Screen.

Solution: Go back to Step 3 and make sure you are listed as a test user.

Problem: The add-on icon is not showing up in my Gmail sidebar.

Solution: Make sure you have completed the deployment step and have fully refreshed your Gmail tab.

Problem: The automation doesn't seem to be running.

Solution: You can check the script's execution logs. In the Apps Script editor, click on Executions (the 🕔 icon) on the left to see if the processJobApplications function is running on its daily schedule and if there are any errors.

🤝 Contributing
Contributions are welcome! Please feel free to open an issue to report a bug or suggest a new feature. If you would like to contribute code, please open a pull request for review.
