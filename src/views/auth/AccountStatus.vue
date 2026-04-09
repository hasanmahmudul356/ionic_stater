<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="suspended-container">
        <!-- Header Section -->
        <div class="header-section">
          <ion-icon name="warning-outline" class="warning-icon"></ion-icon>
          <h1 class="main-title">Account Temporarily Suspended</h1>
          <p class="subtitle">Your account access has been restricted</p>
        </div>

        <!-- Status Card -->
        <ion-card class="status-card">
          <ion-card-header>
            <ion-card-title class="card-title">
              <ion-icon name="information-circle-outline" class="card-icon"></ion-icon>
              Account Status Details
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <ion-list lines="none">
              <ion-item class="status-item">
                <ion-icon name="calendar-outline" slot="start" class="item-icon"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Suspension Date</h3>
                  <p class="item-text">December 15, 2024</p>
                </ion-label>
              </ion-item>

              <ion-item class="status-item">
                <ion-icon name="timer-outline" slot="start" class="item-icon warning"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Status</h3>
                  <ion-chip color="danger">
                    <ion-label>Suspended</ion-label>
                  </ion-chip>
                </ion-label>
              </ion-item>

              <ion-item class="status-item">
                <ion-icon name="document-text-outline" slot="start" class="item-icon"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Reason</h3>
                  <p class="item-text">Violation of Terms of Service - Section 4.2</p>
                </ion-label>
              </ion-item>

              <ion-item class="status-item">
                <ion-icon name="checkmark-circle-outline" slot="start" class="item-icon success"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Expected Resolution</h3>
                  <p class="item-text">Within 24-48 hours after review</p>
                </ion-label>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- Support Options -->
        <ion-card class="support-card">
          <ion-card-header>
            <ion-card-title class="card-title">
              <ion-icon name="headset-outline" class="card-icon"></ion-icon>
              Get Support
            </ion-card-title>
          </ion-card-header>

          <ion-card-content>
            <ion-list lines="none">
              <!-- Email Support -->
              <ion-item button class="support-item" href="mailto:support@yourbusiness.com">
                <ion-icon name="mail-outline" slot="start" class="support-icon email"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Email Support</h3>
                  <p class="item-text">support@yourbusiness.com</p>
                </ion-label>
                <ion-icon name="chevron-forward-outline" slot="end"></ion-icon>
              </ion-item>

              <!-- Phone Support -->
              <ion-item button class="support-item" href="tel:+18001234567">
                <ion-icon name="call-outline" slot="start" class="support-icon phone"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Call Support</h3>
                  <p class="item-text">+1 (800) 123-4567</p>
                </ion-label>
                <ion-icon name="chevron-forward-outline" slot="end"></ion-icon>
              </ion-item>

              <!-- Live Chat -->
              <ion-item button class="support-item" href="#">
                <ion-icon name="chatbubble-ellipses-outline" slot="start" class="support-icon chat"></ion-icon>
                <ion-label>
                  <h3 class="item-title">Live Chat</h3>
                  <p class="item-text">Available 24/7</p>
                </ion-label>
                <ion-icon name="chevron-forward-outline" slot="end"></ion-icon>
              </ion-item>

              <!-- FAQ -->
              <ion-item button class="support-item" href="https://yourbusiness.com/faq" target="_blank">
                <ion-icon name="help-circle-outline" slot="start" class="support-icon faq"></ion-icon>
                <ion-label>
                  <h3 class="item-title">FAQ & Help Center</h3>
                  <p class="item-text">Common questions & solutions</p>
                </ion-label>
                <ion-icon name="open-outline" slot="end"></ion-icon>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- Action Buttons -->
        <div class="action-buttons">
          <ion-button expand="block" color="primary" href="mailto:appeals@yourbusiness.com" class="action-btn">
            <ion-icon name="send-outline" slot="start"></ion-icon>
            Appeal Suspension
          </ion-button>

          <ion-button expand="block" fill="outline" color="medium" href="https://yourbusiness.com/guidelines" target="_blank" class="action-btn">
            <ion-icon name="document-outline" slot="start"></ion-icon>
            View Community Guidelines
          </ion-button>

          <ion-button expand="block" fill="clear" color="medium" href="/auth/login" class="action-btn">
            <ion-icon name="log-out-outline" slot="start"></ion-icon>
            Logout
          </ion-button>
        </div>

        <!-- Progress Section -->
        <ion-card class="progress-card">
          <ion-card-header>
            <ion-card-title class="card-title">
              <ion-icon name="time-outline" class="card-icon"></ion-icon>
              Resolution Progress
            </ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="progress-bar">
              <div class="progress-fill" style="width: 30%"></div>
            </div>
            <div class="progress-labels">
              <span>Suspended</span>
              <span>Under Review</span>
              <span>Resolved</span>
            </div>
            <p class="progress-text">
              Your case is currently under review by our support team
            </p>
          </ion-card-content>
        </ion-card>

        <!-- Information Section -->
        <div class="info-section">
          <div class="info-header">
            <h3>Frequently Asked Questions</h3>
            <ion-icon name="chevron-down-outline" class="chevron"></ion-icon>
          </div>
          <div class="info-content">
            <div class="faq-item">
              <p class="faq-question">Why was my account suspended?</p>
              <p class="faq-answer">Accounts are suspended for violations of our terms of service, suspicious activity, or unpaid dues.</p>
            </div>
            <div class="faq-item">
              <p class="faq-question">How long will the suspension last?</p>
              <p class="faq-answer">Suspension duration varies based on the violation. Typically 24-72 hours for minor violations.</p>
            </div>
            <div class="faq-item">
              <p class="faq-question">Can I speed up the review process?</p>
              <p class="faq-answer">Contact support with your account details and any relevant information.</p>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <p class="footer-text">
            <small>
              Need immediate assistance? Call our 24/7 support line at
              <strong>+1 (800) 123-4567</strong>
            </small>
          </p>
          <p class="footer-text">
            <small>
              © 2024 Your Business Name. All rights reserved.
            </small>
          </p>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<style scoped>
/* Main Container */
.suspended-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 16px;
  min-height: 100vh;
}

/* Header Section */
.header-section {
  text-align: center;
  margin: 20px 0 30px;
  padding: 20px;
  background: linear-gradient(135deg, var(--header-background));
  border-radius: 16px;
  color: var(--header-text);
}

.warning-icon {
  font-size: 64px;
  color: var(--danger-color);
  margin-bottom: 16px;
  display: block;
  animation: pulse 2s infinite;
}

.main-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: inherit;
}

.subtitle {
  font-size: 1rem;
  opacity: 0.8;
  color: inherit;
  margin: 0;
}

/* Cards */
.status-card,
.support-card,
.progress-card {
  margin-bottom: 20px;
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  box-shadow: var(--shadow-md);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--modal-title);
}

.card-icon {
  font-size: 1.2rem;
  color: var(--icon-color);
}

/* List Items */
.status-item,
.support-item {
  --background: var(--ion-item-background);
  --border-color: transparent;
  margin-bottom: 8px;
}

.item-icon {
  font-size: 1.2rem;
  color: var(--icon-color);
}

.item-icon.warning {
  color: var(--warning-color);
}

.item-icon.success {
  color: var(--success-color);
}

.item-title {
  font-size: 0.9rem;
  font-weight: 600;
  margin: 0 0 4px;
  color: var(--modal-title);
}

.item-text {
  font-size: 0.85rem;
  margin: 0;
  color: var(--modal-text);
}

/* Support Icons */
.support-icon {
  font-size: 1.3rem;
}

.support-icon.email {
  color: var(--tag-color-2);
}

.support-icon.phone {
  color: var(--success-color);
}

.support-icon.chat {
  color: var(--tag-color-6);
}

.support-icon.faq {
  color: var(--warning-color);
}

/* Action Buttons */
.action-buttons {
  margin: 24px 0;
}

.action-btn {
  margin-bottom: 12px;
}

/* Progress Section */
.progress-bar {
  height: 6px;
  background: var(--button-background);
  border-radius: 3px;
  overflow: hidden;
  margin: 16px 0;
}

.progress-fill {
  height: 100%;
  background: var(--action-primary);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  margin: 8px 0;
  font-size: 0.75rem;
  color: var(--modal-text);
}

.progress-text {
  text-align: center;
  margin: 12px 0 0;
  font-size: 0.85rem;
  color: var(--modal-text);
}

/* Information Section */
.info-section {
  background: var(--filter-background);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  margin: 20px 0;
  overflow: hidden;
}

.info-header {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
}

.info-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--modal-title);
}

.chevron {
  color: var(--icon-color);
  transition: transform 0.3s ease;
}

.info-content {
  padding: 0 16px 16px;
  background: var(--ion-item-background);
}

.faq-item {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--divider-color);
}

.faq-item:last-child {
  border-bottom: none;
}

.faq-question {
  font-weight: 600;
  margin: 0 0 6px;
  color: var(--modal-title);
}

.faq-answer {
  font-size: 0.85rem;
  margin: 0;
  color: var(--modal-text);
}

/* Footer */
.footer {
  text-align: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--divider-color);
}

.footer-text {
  margin: 8px 0;
  font-size: 0.8rem;
  color: var(--modal-text);
}

.footer-text strong {
  color: var(--modal-title);
}

/* Status Chip */
ion-chip {
  --background: var(--danger-color);
  --color: white;
  font-size: 0.8rem;
  height: 24px;
}

/* Animations */
@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.9;
  }
}

/* Hover Effects */
.support-item:hover {
  background: var(--customer-item-hover);
}

ion-button:hover {
  transform: translateY(-1px);
  transition: transform 0.2s ease;
}

/* Responsive Design */
@media (max-width: 768px) {
  .suspended-container {
    padding: 12px;
  }

  .warning-icon {
    font-size: 48px;
  }

  .main-title {
    font-size: 1.3rem;
  }

  .header-section {
    padding: 16px;
    margin: 16px 0 24px;
  }

  .card-title {
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .suspended-container {
    padding: 8px;
  }

  .main-title {
    font-size: 1.2rem;
  }

  .subtitle {
    font-size: 0.9rem;
  }

  .action-btn {
    font-size: 0.9rem;
  }
}

/* Print Styles */
@media print {
  .action-buttons,
  .support-card .support-item:last-child {
    display: none;
  }

  .suspended-container {
    max-width: 100%;
    padding: 0;
  }

  .header-section {
    background: white !important;
    color: black !important;
    border: 1px solid #ccc;
  }
}
</style>