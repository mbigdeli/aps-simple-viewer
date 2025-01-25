/*
 * This file handles all the routes (URLs) related to 3D models.
 * It lets us list, upload, and check the status of 3D models.
 */

// Import the tools we need
const express = require('express');
const formidable = require('express-formidable');  // Helps handle file uploads
const { listObjects, uploadObject, translateObject, getManifest, urnify } = require('../services/aps.js');

// Create a new router for model-related paths
let router = express.Router();

// GET /api/models - Get a list of all available 3D models
router.get('/api/models', async function (req, res, next) {
    try {
        const objects = await listObjects();
        // Convert the list into a simpler format with just name and ID (urn)
        console.log((objects.map(o => ({
            name: o.objectKey,
            urn: urnify(o.objectId)
        }))));
        res.json(objects.map(o => ({
            name: o.objectKey,
            urn: urnify(o.objectId)
        })));
       
    } catch (err) {
        next(err);
    }
});

// GET /api/models/:urn/status - Check the processing status of a specific model
router.get('/api/models/:urn/status', async function (req, res, next) {
    try {
        const manifest = await getManifest(req.params.urn);
        if (manifest) {
            // Collect all processing messages to show progress
            let messages = [];
            if (manifest.derivatives) {
                for (const derivative of manifest.derivatives) {
                    messages = messages.concat(derivative.messages || []);
                    if (derivative.children) {
                        for (const child of derivative.children) {
                            messages.concat(child.messages || []);
                        }
                    }
                }
            }
            console.log({ status: manifest.status, progress: manifest.progress, messages });
            res.json({ status: manifest.status, progress: manifest.progress, messages });
        } else {
            res.json({ status: 'n/a' });
        }
    } catch (err) {
        next(err);
    }
});

// POST /api/models - Upload a new 3D model file
router.post('/api/models', formidable({ maxFileSize: Infinity }), async function (req, res, next) {
    // Check if a file was actually uploaded
    const file = req.files['model-file'];
    if (!file) {
        res.status(400).send('The required field ("model-file") is missing.');
        return;
    }
    try {
        // 1. Upload the file to APS storage
        const obj = await uploadObject(file.name, file.path);
        // 2. Start converting it to a format the viewer can use
        await translateObject(urnify(obj.objectId), req.fields['model-zip-entrypoint']);
        // 3. Send back the details of the uploaded file
        console.log(req.fields);
        console.log(res.json);
        res.json({
            name: obj.objectKey,
            urn: urnify(obj.objectId)
        });

    } catch (err) {
        next(err);
    }
});

module.exports = router;
