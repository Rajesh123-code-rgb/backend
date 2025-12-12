import re
import os

file_path = r'c:\Projects\Netzero2.0\netzero-backend\Controllers\esgController.js'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Define the start and end of the function to replace
# We look for the function signature and the next function export or end of file
start_marker = "export const uploadCertificate = async (req, res) => {"
end_marker = "// Create or update ESG data"

# Find start index
start_index = content.find(start_marker)
if start_index == -1:
    print("Could not find start marker")
    exit(1)

# Find end index (start searching after start_index)
end_index = content.find(end_marker, start_index)
if end_index == -1:
    print("Could not find end marker")
    exit(1)

# The new content
new_function = """export const uploadCertificate = async (req, res) => {
    try {
        // Multiple file upload using multer
        upload.array('files', 10)(req, res, async function (err) {
            if (err) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        message: 'File size is too large. Maximum size is 5MB.'
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'No files uploaded'
                });
            }

            // Get category and section from request
            const { category, section } = req.body;

            const filePaths = req.files.map(file => file.path);

            // Return the file paths
            res.status(200).json({
                success: true,
                data: {
                    filePaths,
                    category,
                    section
                },
                message: 'Certificates uploaded successfully'
            });
        });
    } catch (error) {
        console.error('Error in uploadCertificate:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading certificates',
            error: error.message
        });
    }
};

"""

# Replace the content
new_content = content[:start_index] + new_function + content[end_index:]

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Successfully updated esgController.js")
