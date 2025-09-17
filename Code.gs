// --- CONFIGURATION MANAGEMENT ---

// Default settings for a new user
const DEFAULTS = {
  MY_NAME: "",
  MY_PHONE_NUMBER: "",
  FOLLOW_UP_DELAY_DAYS: 7,
  REJECTION_KEYWORDS: 'unfortunately, regret, filled the position, other candidates, not moving forward, has been filled',
  FOLLOW_UP_TEMPLATE: `<p>Hi Hiring Team,</p>
<p>I sent an application for the <strong>[Job Title]</strong> position on [Date of Original Email] and wanted to follow up briefly. I understand you receive many applications, so I'll keep this concise.</p>
<p>Since my initial application, <strong>[MENTION YOUR SKILL PROGRESSION HERE. e.g., 'I have now completed my certification in Google Analytics...']</strong>. Given what I mentioned in my original email about [COMPANY'S PROJECT/GOAL FROM YOUR ORIGINAL EMAIL], I believe my experience in [SPECIFIC RELEVANT SKILL FROM YOUR ORIGINAL EMAIL] could add immediate value to your team.</p>
<p>Would you have 10 minutes this week or next for a brief call to discuss how I might contribute?</p>
<p>Best regards,</p>
<p>{{MY_NAME}}<br>
{{MY_PHONE_NUMBER}}</p>`
};

/**
 * Saves the user's settings to their personal script properties.
 * @param {Object} settings The settings object to save.
 */
function saveConfiguration(settings) {
  try {
    const userProperties = PropertiesService.getUserProperties();
    userProperties.setProperties(settings);
  } catch (error) {
    console.error('Error saving configuration:', error);
    throw error;
  }
}

/**
 * Retrieves the user's settings, or defaults if none are found.
 * @return {Object} The user's configuration object.
 */
function getConfiguration() {
  try {
    const userProperties = PropertiesService.getUserProperties();
    const userConfig = userProperties.getProperties();
    
    // If user has no saved settings, return the defaults
    if (Object.keys(userConfig).length === 0) {
      return DEFAULTS;
    }
    return userConfig;
  } catch (error) {
    console.error('Error getting configuration:', error);
    return DEFAULTS;
  }
}

// --- LABEL HELPER FUNCTIONS ---

/**
 * Safely gets or creates a Gmail label
 * @param {string} labelName The name of the label
 * @return {GmailLabel|null} The label object or null if error
 */
function getOrCreateLabel(labelName) {
  try {
    let label = GmailApp.getUserLabelByName(labelName);
    if (!label) {
      label = GmailApp.createLabel(labelName);
      console.log(`Created label: ${labelName}`);
    }
    return label;
  } catch (error) {
    console.error(`Error with label ${labelName}:`, error);
    return null;
  }
}

// --- ADD-ON UI FUNCTIONS ---

/**
 * Renders the homepage card with buttons and descriptions.
 * @return {Card} The homepage card.
 */
function onHomepage() {
  try {
    const config = getConfiguration();
    const isSetup = config.MY_NAME && config.MY_NAME !== "";
    
    // Welcome text
    const welcomeText = CardService.newTextParagraph()
      .setText(`<b>Welcome to Job Follow-up Assistant!</b><br><br>
        Automatically track your job applications and create follow-up emails. 
        Apply the label <b>"jobs-application-sent"</b> to your job application emails.`);
    
    // Setup status
    const statusText = CardService.newTextParagraph()
      .setText(`<br><b>Status:</b> ${isSetup ? '✅ Configured' : '⚠️ Setup Required'}`);
    
    // Run Initial Setup button with description
    const setupAction = CardService.newAction()
      .setFunctionName("runInitialSetupWithProgress");
    
    const setupButton = CardService.newTextButton()
      .setText("🚀 Run Initial Setup")
      .setOnClickAction(setupAction)
      .setTextButtonStyle(CardService.TextButtonStyle.FILLED);
    
    const setupDescription = CardService.newTextParagraph()
      .setText("<small>Creates Gmail labels and sets up daily automation trigger. Run this first!</small>");
    
    // Configure Settings button with description
    const settingsAction = CardService.newAction()
      .setFunctionName("openSettingsForm");
    
    const settingsButton = CardService.newTextButton()
      .setText("⚙️ Configure Settings")
      .setOnClickAction(settingsAction)
      .setTextButtonStyle(isSetup ? CardService.TextButtonStyle.TEXT : CardService.TextButtonStyle.FILLED);
    
    const settingsDescription = CardService.newTextParagraph()
      .setText("<small>Set your name, phone number, follow-up delay, and email template.</small>");
    
    // Test functionality button (if setup is complete)
    let testSection = null;
    if (isSetup) {
      const testAction = CardService.newAction()
        .setFunctionName("testProcessing");
      
      const testButton = CardService.newTextButton()
        .setText("🔍 Test Processing")
        .setOnClickAction(testAction)
        .setTextButtonStyle(CardService.TextButtonStyle.TEXT);
      
      const testDescription = CardService.newTextParagraph()
        .setText("<small>Test the automation on your existing emails with the 'jobs-application-sent' label.</small>");
      
      testSection = CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText("<br><b>Test & Manage:</b>"))
        .addWidget(testButton)
        .addWidget(testDescription);
    }
    
    // Build the card
    const cardBuilder = CardService.newCardBuilder()
      .setHeader(CardService.newCardHeader()
        .setTitle("Job Follow-up Assistant")
        .setSubtitle("Automate your job application follow-ups"))
      .addSection(CardService.newCardSection()
        .addWidget(welcomeText)
        .addWidget(statusText))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText("<br><b>Setup & Configuration:</b>"))
        .addWidget(setupButton)
        .addWidget(setupDescription)
        .addWidget(CardService.newTextParagraph().setText("<br>"))
        .addWidget(settingsButton)
        .addWidget(settingsDescription));
    
    if (testSection) {
      cardBuilder.addSection(testSection);
    }
    
    return cardBuilder.build();
    
  } catch (error) {
    console.error('Error in onHomepage:', error);
    return createSimpleCard('Error', 'There was an error loading the homepage. Please check the logs.');
  }
}

/**
 * A helper function to create a simple card (fallback).
 * @param {string} title The title for the card header.
 * @param {string} text The text to display in the card's body.
 * @return {Card} The generated card object.
 */
function createSimpleCard(title, text) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle(title))
    .addSection(CardService.newCardSection().addWidget(CardService.newTextParagraph().setText(text)))
    .build();
}

/**
 * Shows a progress indicator and runs the initial setup.
 * @return {ActionResponse} Response with progress indication.
 */
function runInitialSetupWithProgress() {
  try {
    // First, show progress card
    const progressCard = CardService.newCardBuilder()
      .setHeader(CardService.newCardHeader()
        .setTitle("Setting Up...")
        .setSubtitle("Please wait"))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph()
          .setText("🔄 Creating Gmail labels...<br>🔄 Setting up daily trigger...<br><br><i>This may take a few seconds...</i>")))
      .build();
    
    // Run the actual setup
    const labels = [
      'Jobs/Application Sent',
      'Jobs/Follow-up Needed', 
      'Jobs/Replied',
      'Jobs/Rejected',
      'Jobs/Done'
    ];
    
    let createdCount = 0;
    let setupMessages = [];
    
    // Create labels
    labels.forEach(labelName => {
      const label = getOrCreateLabel(labelName);
      if (label) {
        createdCount++;
        setupMessages.push(`✅ ${labelName}`);
      } else {
        setupMessages.push(`❌ Failed: ${labelName}`);
      }
    });
    
    // Setup trigger
    try {
      setupTrigger();
      setupMessages.push('✅ Daily trigger configured');
    } catch (error) {
      setupMessages.push('❌ Failed to setup trigger');
    }
    
    // Show completion
    const completionCard = CardService.newCardBuilder()
      .setHeader(CardService.newCardHeader()
        .setTitle("Setup Complete!")
        .setSubtitle("Ready to use"))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph()
          .setText(`<b>Setup Results:</b><br>${setupMessages.join('<br>')}<br><br>
            <b>Next Steps:</b><br>
            1. Configure your settings<br>
            2. Apply the 'jobs-application-sent' label to your job emails<br>
            3. The system will automatically create follow-ups after your specified delay`)))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextButton()
          .setText("← Back to Home")
          .setOnClickAction(CardService.newAction().setFunctionName("onHomepage"))))
      .build();
    
    return CardService.newActionResponseBuilder()
      .setNavigation(CardService.newNavigation().pushCard(completionCard))
      .build();
      
  } catch (error) {
    console.error('Error in runInitialSetupWithProgress:', error);
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification()
          .setText("Setup failed. Please check the logs and try again."))
      .build();
  }
}

/**
 * Opens the settings form in a new card.
 * @return {Navigation} Navigation to the settings form.
 */
function openSettingsForm() {
  try {
    const config = getConfiguration();

    // Create form inputs
    const nameInput = CardService.newTextInput()
      .setFieldName("name")
      .setTitle("Your Full Name")
      .setHint("e.g., John Doe")
      .setValue(config.MY_NAME || "");

    const phoneInput = CardService.newTextInput()
      .setFieldName("phone")
      .setTitle("Phone Number")
      .setHint("e.g., +1-234-567-8900")
      .setValue(config.MY_PHONE_NUMBER || "");
      
    const delayInput = CardService.newTextInput()
      .setFieldName("delay")
      .setTitle("Follow-up Delay (days)")
      .setHint("Number of days to wait before follow-up")
      .setValue(String(config.FOLLOW_UP_DELAY_DAYS || 7));
      
    const templateInput = CardService.newTextInput()
      .setFieldName("template")
      .setTitle("Follow-up Email Template")
      .setHint("Use [Job Title] and [Date of Original Email] as placeholders")
      .setMultiline(true)
      .setValue(config.FOLLOW_UP_TEMPLATE || DEFAULTS.FOLLOW_UP_TEMPLATE);

    // Save button
    const saveAction = CardService.newAction()
      .setFunctionName("handleSettingsSave");
      
    const saveButton = CardService.newTextButton()
      .setText("💾 Save Settings")
      .setOnClickAction(saveAction)
      .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

    // Back button
    const backButton = CardService.newTextButton()
      .setText("← Back")
      .setOnClickAction(CardService.newAction().setFunctionName("onHomepage"));

    const card = CardService.newCardBuilder()
      .setHeader(CardService.newCardHeader()
        .setTitle("Configure Settings")
        .setSubtitle("Customize your follow-up automation"))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph()
          .setText("<b>Personal Information:</b>"))
        .addWidget(nameInput)
        .addWidget(phoneInput))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph()
          .setText("<br><b>Follow-up Settings:</b>"))
        .addWidget(delayInput))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph()
          .setText("<br><b>Email Template:</b>"))
        .addWidget(templateInput))
      .addSection(CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText("<br>"))
        .addWidget(saveButton)
        .addWidget(backButton))
      .build();

    return CardService.newNavigation().pushCard(card);
    
  } catch (error) {
    console.error('Error in openSettingsForm:', error);
    return CardService.newNavigation().pushCard(
      createSimpleCard('Error', 'Failed to load settings form. Please try again.')
    );
  }
}

/**
 * Handles saving settings with better feedback.
 * @param {Object} e The event object containing form input values.
 * @return {ActionResponse} Response with confirmation.
 */
function handleSettingsSave(e) {
  try {
    const newSettings = {
      MY_NAME: e.formInput.name || "",
      MY_PHONE_NUMBER: e.formInput.phone || "",
      FOLLOW_UP_DELAY_DAYS: parseInt(e.formInput.delay) || 7,
      FOLLOW_UP_TEMPLATE: e.formInput.template || DEFAULTS.FOLLOW_UP_TEMPLATE,
      REJECTION_KEYWORDS: DEFAULTS.REJECTION_KEYWORDS
    };
    
    saveConfiguration(newSettings);

    // Navigate back to home with success message
    return CardService.newActionResponseBuilder()
      .setNavigation(CardService.newNavigation().popToRoot())
      .setNotification(CardService.newNotification()
          .setText("✅ Settings saved successfully!"))
      .build();
      
  } catch (error) {
    console.error('Error in handleSettingsSave:', error);
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification()
          .setText("❌ Error saving settings. Please try again."))
      .build();
  }
}

/**
 * Tests the processing functionality.
 * @return {ActionResponse} Response with test results.
 */
function testProcessing() {
  try {
    const threadsToProcess = GmailApp.search('label:jobs-application-sent');
    const config = getConfiguration();
    
    if (threadsToProcess.length === 0) {
      return CardService.newActionResponseBuilder()
        .setNotification(CardService.newNotification()
            .setText("No emails found with 'jobs-application-sent' label."))
        .build();
    }
    
    let processed = 0;
    for (const thread of threadsToProcess.slice(0, 5)) { // Test max 5 threads
      try {
        processThread(thread, config);
        processed++;
      } catch (error) {
        console.error('Error processing thread:', error);
      }
    }
    
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification()
          .setText(`✅ Tested ${processed} of ${threadsToProcess.length} emails.`))
      .build();
      
  } catch (error) {
    console.error('Error in testProcessing:', error);
    return CardService.newActionResponseBuilder()
      .setNotification(CardService.newNotification()
          .setText("❌ Test failed. Check the logs."))
      .build();
  }
}

// --- CORE APPLICATION LOGIC ---

/**
 * Main function that finds and processes job application threads.
 * This is the function the daily trigger will run.
 */
function processJobApplications() {
  try {
    const config = getConfiguration();
    const threadsToProcess = GmailApp.search('label:jobs-application-sent');
    
    console.log(`Found ${threadsToProcess.length} threads to process`);

    for (const thread of threadsToProcess) {
      try {
        processThread(thread, config);
      } catch (error) {
        console.error(`Error processing thread ${thread.getId()}:`, error);
      }
    }
  } catch (error) {
    console.error('Error in processJobApplications:', error);
  }
}

/**
 * Processes a single email thread to check for replies or if a follow-up is needed.
 * @param {GmailThread} thread The email thread to process.
 * @param {Object} config The user's configuration object.
 */
function processThread(thread, config) {
  try {
    const messages = thread.getMessages();
    const firstMessage = messages[0];
    const lastMessage = messages[messages.length - 1];
    
    // Check for replies from someone other than the user
    if (messages.length > 1 && !lastMessage.getFrom().includes(Session.getActiveUser().getEmail())) {
      console.log(`Thread for "${firstMessage.getSubject()}" has a reply. Processing...`);
      handleRepliedThread(thread, config);
      return;
    }

    // Check if it's time for a follow-up based on user's delay setting
    const applicationDate = firstMessage.getDate();
    const today = new Date();
    const daysSinceApplication = (today.getTime() - applicationDate.getTime()) / (1000 * 3600 * 24);

    if (daysSinceApplication >= config.FOLLOW_UP_DELAY_DAYS) {
      console.log(`Time to follow up for "${firstMessage.getSubject()}". Creating draft...`);
      createFollowUpDraft(thread, config);
      
      // Safely handle label operations
      const applicationSentLabel = getOrCreateLabel('Jobs/Application Sent');
      const followUpLabel = getOrCreateLabel('Jobs/Follow-up Needed');
      
      if (applicationSentLabel) {
        thread.removeLabel(applicationSentLabel);
      }
      if (followUpLabel) {
        thread.addLabel(followUpLabel);
      }
    }
  } catch (error) {
    console.error('Error in processThread:', error);
  }
}

/**
 * Handles a thread that has received a reply, checking for rejection keywords.
 * @param {GmailThread} thread The replied email thread.
 * @param {Object} config The user's configuration object.
 */
function handleRepliedThread(thread, config) {
  try {
    const body = thread.getMessages()[thread.getMessageCount() - 1].getPlainBody().toLowerCase();
    const rejectionKeywords = config.REJECTION_KEYWORDS.split(',').map(k => k.trim());
    let isRejection = false;

    for (const keyword of rejectionKeywords) {
      if (body.includes(keyword)) {
        isRejection = true;
        break;
      }
    }
    
    // Safely handle label operations
    const applicationSentLabel = getOrCreateLabel('Jobs/Application Sent');
    const rejectedLabel = getOrCreateLabel('Jobs/Rejected');
    const repliedLabel = getOrCreateLabel('Jobs/Replied');
    
    if (applicationSentLabel) {
      thread.removeLabel(applicationSentLabel);
    }
    
    if (isRejection) {
      console.log('Rejection detected.');
      if (rejectedLabel) {
        thread.addLabel(rejectedLabel);
      }
    } else {
      console.log('Reply is not a clear rejection.');
      if (repliedLabel) {
        thread.addLabel(repliedLabel);
      }
    }
  } catch (error) {
    console.error('Error in handleRepliedThread:', error);
  }
}

/**
 * Creates the follow-up email draft in the specified thread.
 * @param {GmailThread} thread The email thread to create the draft in.
 * @param {Object} config The user's configuration object.
 */
function createFollowUpDraft(thread, config) {
  try {
    const firstMessage = thread.getMessages()[0];
    const subject = "Re: " + firstMessage.getSubject();
    const originalDate = firstMessage.getDate().toLocaleDateString();
    const jobTitle = firstMessage.getSubject().replace(/Application for the |Application for /i, '');
    
    let body = config.FOLLOW_UP_TEMPLATE;
    
    body = body.replace(/\[Job Title\]/g, jobTitle);
    body = body.replace(/\[Date of Original Email\]/g, originalDate);
    body = body.replace(/{{MY_NAME}}/g, config.MY_NAME);
    body = body.replace(/{{MY_PHONE_NUMBER}}/g, config.MY_PHONE_NUMBER);
    
    GmailApp.createDraft(firstMessage.getTo(), subject, "", {
      htmlBody: body,
      replyTo: firstMessage.getFrom()
    });
    
    console.log(`Draft created for job: ${jobTitle}`);
  } catch (error) {
    console.error('Error in createFollowUpDraft:', error);
  }
}

// --- SETUP FUNCTIONS ---

/**
 * Creates or updates the daily trigger for the main processing function.
 */
function setupTrigger() {
  try {
    const functionName = 'processJobApplications';
    // Delete any existing triggers for this function to avoid duplicates
    const triggers = ScriptApp.getProjectTriggers();
    for (const trigger of triggers) {
      if (trigger.getHandlerFunction() === functionName) {
        ScriptApp.deleteTrigger(trigger);
      }
    }

    // Create a new trigger to run every day
    ScriptApp.newTrigger(functionName)
        .timeBased()
        .everyDays(1)
        .atHour(8)
        .create();
        
    console.log('Daily trigger has been set up.');
  } catch (error) {
    console.error('Error in setupTrigger:', error);
  }
}
