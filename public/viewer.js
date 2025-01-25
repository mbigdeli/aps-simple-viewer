/*
 * This file handles the setup and control of the Autodesk Platform Services (APS) 3D viewer.
 * It provides functions to initialize the viewer and load 3D models.
 */

/// import * as Autodesk from "@types/forge-viewer";

// Get an access token from our server to use the APS viewer
async function getAccessToken(callback) {
    try {
        // Request a token from our authentication endpoint
        const resp = await fetch('/api/auth/token');
        if (!resp.ok) {
            throw new Error(await resp.text());
        }
        const { access_token, expires_in } = await resp.json();
        callback(access_token, expires_in);
    } catch (err) {
        alert('Could not obtain access token. See the console for more details.');
        console.error(err);
    }
}

// Initialize the 3D viewer in the specified container element
export function initViewer(container) {
    return new Promise(function (resolve, reject) {
        // Initialize the APS viewer with our authentication function
        Autodesk.Viewing.Initializer({ env: 'AutodeskProduction', getAccessToken }, function () {
            // Create a new viewer instance with document browser extension
            const config = {
                extensions: ['Autodesk.DocumentBrowser']
            };
            const viewer = new Autodesk.Viewing.GuiViewer3D(container, config);
            viewer.start();
            viewer.setTheme('dark-theme');  // Use light theme for better visibility
            resolve(viewer);
        });
    });
}

// Load a specific 3D model into the viewer
export function loadModel(viewer, urn) {
    return new Promise(function (resolve, reject) {
        // Called when the model document is successfully loaded
        function onDocumentLoadSuccess(doc) {
            resolve(viewer.loadDocumentNode(doc, doc.getRoot().getDefaultGeometry()));
        }
        
        // Called if there's an error loading the model
        function onDocumentLoadFailure(code, message, errors) {
            reject({ code, message, errors });
        }
        
        // Set neutral lighting and load the model document
        viewer.setLightPreset(2);
        Autodesk.Viewing.Document.load(`urn:${urn}`, onDocumentLoadSuccess, onDocumentLoadFailure);

    });
}
