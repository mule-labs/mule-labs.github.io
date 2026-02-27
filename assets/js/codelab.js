class CodeLabViewer {
    constructor(labData) {
        this.labData = labData;
        this.currentStep = 0;
        this.progress = ProgressTracker.getProgress(labData.id);
        this.currentStep = this.progress.currentStep;
        this.init();
    }

    init() {
        this.renderSidebar();
        this.renderContent();
        this.setupEventListeners();
        this.updateProgress();
        this.setupCodeCopyButtons();
        
        // Track lab start if at beginning
        if (this.currentStep === 0 && window.trackLabStart) {
            window.trackLabStart(this.labData.id, this.labData.title);
        }
    }

    renderSidebar() {
        const sidebar = document.querySelector('.codelab-sidebar');
        const completedSteps = this.currentStep;
        const totalSteps = this.labData.steps.length;
        const progressPercent = (completedSteps / totalSteps) * 100;

        sidebar.innerHTML = `
            <div class="sidebar-header">
                <div class="sidebar-title">${this.labData.title}</div>
                <div class="sidebar-meta">
                    <div>⏱ ${this.labData.duration} minutes</div>
                    <div>🎯 ${this.capitalizeFirst(this.labData.difficulty)}</div>
                </div>
                <div class="sidebar-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                    <div class="progress-text">${completedSteps}/${totalSteps} steps completed</div>
                </div>
            </div>
            <nav class="sidebar-nav">
                ${this.labData.steps.map((step, index) => this.renderNavStep(step, index)).join('')}
            </nav>
        `;
    }

    renderNavStep(step, index) {
        let stepClass = 'nav-step';
        if (index === this.currentStep) stepClass += ' active';
        if (index < this.currentStep) stepClass += ' completed';

        return `
            <a href="#step-${index}" class="${stepClass}" data-step="${index}">
                <span class="step-number">${index + 1}</span>
                <div>
                    <div class="step-title">${step.title}</div>
                    <div class="step-duration">${step.duration} min</div>
                </div>
            </a>
        `;
    }

    renderContent() {
        const header = document.querySelector('.codelab-header');
        const content = document.querySelector('.codelab-content');

        header.innerHTML = `
            <button class="mobile-menu-button" onclick="this.toggleSidebar()">☰</button>
            <h1 class="codelab-title">${this.labData.title}</h1>
            <div class="codelab-meta">
                <div class="meta-item">
                    <span>⏱</span>
                    <span>${this.labData.duration} minutes</span>
                </div>
                <div class="meta-item">
                    <span>🎯</span>
                    <span>${this.capitalizeFirst(this.labData.difficulty)}</span>
                </div>
                <div class="meta-item">
                    <span>🏷</span>
                    <span>${this.labData.tags.slice(0, 3).join(', ')}</span>
                </div>
            </div>
        `;

        content.innerHTML = `
            ${this.renderOverviewStep()}
            ${this.labData.steps.map((step, index) => this.renderStep(step, index + 1)).join('')}
            ${this.renderCompletionStep()}
        `;
    }

    renderOverviewStep() {
        const isActive = this.currentStep === 0 ? 'active' : '';
        
        return `
            <div class="step ${isActive}" id="step-0">
                <div class="step-header">
                    <h2 class="step-title-main">Overview</h2>
                    <p class="step-description">Get familiar with what you'll learn in this lab</p>
                </div>
                
                <div class="step-content">
                    <h3>What you'll learn</h3>
                    <ul>
                        ${this.labData.learningObjectives.map(obj => `<li>${obj}</li>`).join('')}
                    </ul>

                    <h3>Prerequisites</h3>
                    <ul>
                        ${this.labData.prerequisites.map(req => `<li>${req}</li>`).join('')}
                    </ul>

                    <div class="info-box note">
                        <div class="info-box-title">💡 Before you begin</div>
                        <p>Make sure you have all prerequisites completed. This lab will take approximately ${this.labData.duration} minutes to complete.</p>
                    </div>
                </div>

                <div class="step-navigation">
                    <div></div>
                    <button class="nav-button" onclick="codelabViewer.nextStep()">
                        Start Lab <span>→</span>
                    </button>
                </div>
            </div>
        `;
    }

    renderStep(step, stepNumber) {
        const isActive = this.currentStep === stepNumber ? 'active' : '';
        
        return `
            <div class="step ${isActive}" id="step-${stepNumber}">
                <div class="step-header">
                    <h2 class="step-title-main">Step ${stepNumber}: ${step.title}</h2>
                    <p class="step-description">${step.content}</p>
                </div>
                
                <div class="step-content">
                    ${this.generateStepContent(step, stepNumber)}
                </div>

                <div class="step-navigation">
                    <button class="nav-button secondary" onclick="codelabViewer.prevStep()" ${stepNumber === 1 ? 'disabled' : ''}>
                        <span>←</span> Previous
                    </button>
                    <button class="nav-button" onclick="codelabViewer.nextStep()">
                        ${stepNumber === this.labData.steps.length ? 'Complete Lab' : 'Next Step'} <span>→</span>
                    </button>
                </div>
            </div>
        `;
    }

    generateStepContent(step, stepNumber) {
        // Generate content based on the lab type and step
        switch (this.labData.id) {
            case 'agentforce-retail':
                return this.generateAgentforceContent(stepNumber);
            case 'zero-trust-api':
                return this.generateSecurityContent(stepNumber);
            case 'dataweave-llms':
                return this.generateDataWeaveContent(stepNumber);
            default:
                return this.generateGenericContent(step, stepNumber);
        }
    }

    generateAgentforceContent(stepNumber) {
        const contents = {
            1: `
                <p>In this step, we'll set up the development environment for integrating Salesforce Agentforce with MuleSoft.</p>
                
                <h3>Environment Setup</h3>
                <ol>
                    <li>Access your Anypoint Platform account</li>
                    <li>Create a new Mule application</li>
                    <li>Configure Salesforce connector</li>
                </ol>

                <div class="code-block">
                    <div class="code-header">
                        <span class="code-language">XML - Mule Configuration</span>
                        <button class="copy-button" onclick="window.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;mule xmlns="http://www.mulesoft.org/schema/mule/core"
      xmlns:salesforce="http://www.mulesoft.org/schema/mule/salesforce"
      xmlns:http="http://www.mulesoft.org/schema/mule/http"&gt;
    
    &lt;salesforce:sfdc-config name="Salesforce_Config"&gt;
        &lt;salesforce:oauth-connection 
            consumerKey="\${salesforce.consumerKey}"
            consumerSecret="\${salesforce.consumerSecret}" /&gt;
    &lt;/salesforce:sfdc-config&gt;

&lt;/mule&gt;</code></pre>
                </div>

                <div class="info-box tip">
                    <div class="info-box-title">🚀 Pro Tip</div>
                    <p>Always use property placeholders for sensitive configuration values like API keys and secrets.</p>
                </div>
            `,
            2: `
                <p>Now we'll configure Agentforce to interact with our MuleSoft flows through HTTP endpoints.</p>
                
                <h3>Creating the HTTP Listener</h3>
                
                <div class="code-block">
                    <div class="code-header">
                        <span class="code-language">XML - HTTP Configuration</span>
                        <button class="copy-button" onclick="window.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>&lt;http:listener-config name="HTTP_Listener_config"&gt;
    &lt;http:listener-connection host="0.0.0.0" port="8081" /&gt;
&lt;/http:listener-config&gt;

&lt;flow name="agentforce-inventory-flow"&gt;
    &lt;http:listener config-ref="HTTP_Listener_config" path="/inventory"/&gt;
    &lt;logger level="INFO" message="Received request from Agentforce: #[payload]"/&gt;
    
    &lt;!-- Transform request for SAP --&gt;
    &lt;ee:transform&gt;
        &lt;ee:message&gt;
            &lt;ee:set-payload&gt;&lt;![CDATA[%dw 2.0
output application/json
---
{
    productId: payload.productId,
    quantity: payload.requestedQuantity
}]]&gt;&lt;/ee:set-payload&gt;
        &lt;/ee:message&gt;
    &lt;/ee:transform&gt;
&lt;/flow&gt;</code></pre>
                </div>

                <h3>Agentforce Configuration</h3>
                <p>In Salesforce Setup, configure your Agentforce agent to call this endpoint:</p>
                <ul>
                    <li>Endpoint URL: <code>https://your-mule-app.cloudhub.io/inventory</code></li>
                    <li>Method: POST</li>
                    <li>Authentication: OAuth 2.0</li>
                </ul>
            `,
            3: `
                <p>Connect to SAP systems for real-time inventory data retrieval.</p>
                
                <h3>SAP Connector Configuration</h3>
                
                <div class="code-block">
                    <div class="code-header">
                        <span class="code-language">XML - SAP Integration</span>
                        <button class="copy-button" onclick="window.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>&lt;sap:outbound-endpoint 
    connector-ref="SapConnector" 
    type="function" 
    functionName="BAPI_MATERIAL_STOCK_REQ_LIST"&gt;
    
    &lt;sap:definition&gt;
        &lt;sap:row id="0"&gt;
            &lt;sap:field name="MATERIAL"&gt;#[payload.productId]&lt;/sap:field&gt;
            &lt;sap:field name="PLANT"&gt;1000&lt;/sap:field&gt;
        &lt;/sap:row&gt;
    &lt;/sap:definition&gt;
&lt;/sap:outbound-endpoint&gt;

&lt;!-- Transform SAP response back to Agentforce format --&gt;
&lt;ee:transform&gt;
    &lt;ee:message&gt;
        &lt;ee:set-payload&gt;&lt;![CDATA[%dw 2.0
output application/json
---
{
    productId: payload.MATERIAL,
    availableQuantity: payload.STOCK_QTY as Number,
    lastUpdated: now(),
    status: if(payload.STOCK_QTY as Number > 0) "Available" else "Out of Stock"
}]]&gt;&lt;/ee:set-payload&gt;
    &lt;/ee:message&gt;
&lt;/ee:transform&gt;</code></pre>
                </div>

                <div class="info-box warning">
                    <div class="info-box-title">⚠️ Important</div>
                    <p>Ensure your SAP system credentials are properly configured in the secure properties file.</p>
                </div>
            `,
            4: `
                <p>Let's test the complete integration and validate AI responses.</p>
                
                <h3>Testing Your Integration</h3>
                <ol>
                    <li>Deploy your Mule application to CloudHub</li>
                    <li>Test the HTTP endpoint with Postman</li>
                    <li>Verify Agentforce can call your endpoint</li>
                    <li>Check SAP integration responds correctly</li>
                </ol>

                <div class="code-block">
                    <div class="code-header">
                        <span class="code-language">JSON - Test Payload</span>
                        <button class="copy-button" onclick="window.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>{
    "productId": "MAT-12345",
    "requestedQuantity": 10,
    "customerId": "CUST-67890",
    "agentContext": {
        "conversationId": "conv-abc123",
        "userIntent": "check_inventory"
    }
}</code></pre>
                </div>

                <h3>Expected Response</h3>
                <div class="code-block">
                    <div class="code-header">
                        <span class="code-language">JSON - Response</span>
                        <button class="copy-button" onclick="window.copyCode(this)">Copy</button>
                    </div>
                    <pre><code>{
    "productId": "MAT-12345",
    "availableQuantity": 150,
    "lastUpdated": "2024-01-15T10:30:00Z",
    "status": "Available",
    "canFulfill": true,
    "recommendedAction": "proceed_with_order"
}</code></pre>
                </div>

                <div class="info-box note">
                    <div class="info-box-title">🎉 Congratulations!</div>
                    <p>You've successfully integrated Salesforce Agentforce with MuleSoft and SAP for real-time inventory management!</p>
                </div>
            `
        };
        return contents[stepNumber] || '<p>Content coming soon...</p>';
    }

    generateSecurityContent(stepNumber) {
        // Similar content generation for other lab types
        return `<p>Security content for step ${stepNumber} - Implementation details would go here...</p>`;
    }

    generateDataWeaveContent(stepNumber) {
        return `<p>DataWeave content for step ${stepNumber} - Implementation details would go here...</p>`;
    }

    generateGenericContent(step, stepNumber) {
        return `
            <p>${step.content}</p>
            <p>This is step ${stepNumber} of the ${this.labData.title} lab.</p>
            
            <div class="info-box note">
                <div class="info-box-title">📝 Step ${stepNumber}</div>
                <p>Complete the tasks in this step before moving to the next one.</p>
            </div>
        `;
    }

    renderCompletionStep() {
        const isActive = this.currentStep === this.labData.steps.length + 1 ? 'active' : '';
        
        return `
            <div class="step ${isActive}" id="step-completion">
                <div class="completion-certificate">
                    <div class="certificate-icon">🏆</div>
                    <h2 class="certificate-title">Lab Completed!</h2>
                    <p class="certificate-text">Congratulations! You've successfully completed the ${this.labData.title} lab.</p>
                    <a href="#" class="download-certificate" onclick="this.downloadCertificate()">Download Certificate</a>
                </div>

                <div class="step-navigation">
                    <button class="nav-button secondary" onclick="codelabViewer.prevStep()">
                        <span>←</span> Previous
                    </button>
                    <a href="../../" class="nav-button">
                        Back to Labs <span>🏠</span>
                    </a>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Navigation clicks
        document.querySelectorAll('.nav-step').forEach(step => {
            step.addEventListener('click', (e) => {
                e.preventDefault();
                const stepIndex = parseInt(e.currentTarget.dataset.step);
                this.goToStep(stepIndex);
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prevStep();
            if (e.key === 'ArrowRight') this.nextStep();
        });
    }

    setupCodeCopyButtons() {
        window.copyCode = (button) => {
            const codeBlock = button.closest('.code-block').querySelector('code');
            const text = codeBlock.textContent;
            
            navigator.clipboard.writeText(text).then(() => {
                button.textContent = 'Copied!';
                button.classList.add('copied');
                
                // Track code copy event
                if (window.trackCodeCopy) {
                    const codeType = button.closest('.code-block').querySelector('.code-language')?.textContent || 'unknown';
                    window.trackCodeCopy(this.labData?.id || 'unknown', codeType);
                }
                
                setTimeout(() => {
                    button.textContent = 'Copy';
                    button.classList.remove('copied');
                }, 2000);
            });
        };
    }

    nextStep() {
        const maxStep = this.labData.steps.length + 1;
        if (this.currentStep < maxStep) {
            this.currentStep++;
            this.updateStep();
            this.saveProgress();
        }
    }

    prevStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.updateStep();
        }
    }

    goToStep(stepIndex) {
        this.currentStep = stepIndex;
        this.updateStep();
        this.saveProgress();
    }

    updateStep() {
        // Hide all steps
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });

        // Show current step
        const currentStepEl = document.querySelector(`#step-${this.currentStep}`);
        if (currentStepEl) {
            currentStepEl.classList.add('active');
        }

        this.updateProgress();
        this.updateSidebarNav();
    }

    updateProgress() {
        const totalSteps = this.labData.steps.length + 1;
        const progressPercent = (this.currentStep / totalSteps) * 100;
        
        const progressFill = document.querySelector('.progress-fill');
        const progressText = document.querySelector('.progress-text');
        
        if (progressFill) {
            progressFill.style.width = `${progressPercent}%`;
        }
        
        if (progressText) {
            progressText.textContent = `${this.currentStep}/${totalSteps} steps completed`;
        }
    }

    updateSidebarNav() {
        document.querySelectorAll('.nav-step').forEach((step, index) => {
            step.classList.remove('active', 'completed');
            
            if (index === this.currentStep) {
                step.classList.add('active');
            } else if (index < this.currentStep) {
                step.classList.add('completed');
            }
        });
    }

    saveProgress() {
        const isCompleted = this.currentStep >= this.labData.steps.length + 1;
        ProgressTracker.saveProgress(this.labData.id, this.currentStep, isCompleted);
        
        // Track progress
        if (window.trackLabProgress) {
            window.trackLabProgress(this.labData.id, this.currentStep, this.labData.steps.length + 1);
        }
        
        // Track completion
        if (isCompleted && window.trackLabComplete) {
            const startTime = this.progress.startTime;
            const timeSpent = startTime ? Date.now() - new Date(startTime).getTime() : 0;
            window.trackLabComplete(this.labData.id, this.labData.title, timeSpent);
        }
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.codelab-sidebar');
        sidebar.classList.toggle('open');
    }
}

// Global functions
window.downloadCertificate = function() {
    // Track certificate download attempt
    if (window.muleAnalytics) {
        window.muleAnalytics.trackEvent('certificate_download_attempt', {
            lab_id: window.codelabViewer?.labData?.id || 'unknown'
        });
    }
    
    // Implementation for certificate download
    alert('Certificate download feature coming soon!');
};