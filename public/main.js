/*
 * This is the main JavaScript file for the web application.
 * It handles the user interface and coordinates with the 3D viewer.
 */

// Import the functions we need from our viewer helper file
import { initViewer, loadModel } from './viewer.js';

// When the page loads, set up the viewer and handle any model from the URL
initViewer(document.getElementById('preview')).then(viewer => {
    const urn = window.location.hash?.substring(1);  // Get model ID from URL if present
    setupModelSelection(viewer, urn);    // Set up the dropdown menu
    setupModelUpload(viewer);            // Set up the upload button
});

// Set up the dropdown menu for selecting different models
async function setupModelSelection(viewer, selectedUrn) {
    const dropdown = document.getElementById('models');
    dropdown.innerHTML = '';
    try {
        // Get the list of available models from the server
        const resp = await fetch('/api/models');
        if (!resp.ok) {
            throw new Error(await resp.text());
        }
        const models = await resp.json();
        // Create dropdown options for each model
        dropdown.innerHTML = models.map(model => `<option value=${model.urn} ${model.urn === selectedUrn ? 'selected' : ''}>${model.name}</option>`).join('\n');
        // When user selects a different model, load it
        dropdown.onchange = () => onModelSelected(viewer, dropdown.value);
        if (dropdown.value) {
            onModelSelected(viewer, dropdown.value);
        }
    } catch (err) {
        alert('Could not list models. See the console for more details.');
        console.error(err);
    }
}

// Set up the upload button and file input for new models
async function setupModelUpload(viewer) {
    const upload = document.getElementById('upload');
    const input = document.getElementById('input');
    const models = document.getElementById('models');
    
    // When upload button is clicked, trigger file input
    upload.onclick = () => input.click();
    
    // When a file is selected for upload
    input.onchange = async () => {
        const file = input.files[0];
        let data = new FormData();
        data.append('model-file', file);
        
        // Special handling for ZIP files - ask which file inside is the main model
        if (file.name.endsWith('.zip')) {
            const entrypoint = window.prompt('Please enter the filename of the main design inside the archive.');
            data.append('model-zip-entrypoint', entrypoint);
        }
        
        // Disable controls during upload
        upload.setAttribute('disabled', 'true');
        models.setAttribute('disabled', 'true');
        showNotification(`Uploading model <em>${file.name}</em>. Do not reload the page.`);
        
        try {
            // Upload the file to the server
            const resp = await fetch('/api/models', { method: 'POST', body: data });
            if (!resp.ok) {
                throw new Error(await resp.text());
            }
            const model = await resp.json();
            // Refresh the model list and select the new model
            setupModelSelection(viewer, model.urn);
        } catch (err) {
            alert(`Could not upload model ${file.name}. See the console for more details.`);
            console.error(err);
        } finally {
            // Re-enable controls and clear the file input
            clearNotification();
            upload.removeAttribute('disabled');
            models.removeAttribute('disabled');
            input.value = '';
        }
    };
}

// Handle when a model is selected from the dropdown
async function onModelSelected(viewer, urn) {
    // Clear any existing status check timer
    if (window.onModelSelectedTimeout) {
        clearTimeout(window.onModelSelectedTimeout);
        delete window.onModelSelectedTimeout;
    }
    
    // Update the URL to include the selected model
    window.location.hash = urn;
    
    try {
        // Check the processing status of the selected model
        const resp = await fetch(`/api/models/${urn}/status`);
        if (!resp.ok) {
            throw new Error(await resp.text());
        }
        const status = await resp.json();
        
        // Handle different status cases
        switch (status.status) {
            case 'n/a':
                showNotification(`Model has not been translated.`);
                break;
            case 'inprogress':
                // If still processing, show progress and check again in 5 seconds
                showNotification(`Model is being translated (${status.progress})...`);
                window.onModelSelectedTimeout = setTimeout(onModelSelected, 5000, viewer, urn);
                break;
            case 'failed':
                showNotification(`Translation failed. <ul>${status.messages.map(msg => `<li>${JSON.stringify(msg)}</li>`).join('')}</ul>`);
                break;
            default:
                // If ready, clear any notifications and load the model
                clearNotification();
                loadModel(viewer, urn);
                break; 
        }
    } catch (err) {
        alert('Could not load model. See the console for more details.');
        console.error(err);
    }
}

// Show a notification message to the user
function showNotification(message) {
    const overlay = document.getElementById('overlay');
    overlay.innerHTML = `<div class="notification">${message}</div>`;
    overlay.style.display = 'flex';
}

// Clear any displayed notification
function clearNotification() {
    const overlay = document.getElementById('overlay');
    overlay.innerHTML = '';
    overlay.style.display = 'none';
}
