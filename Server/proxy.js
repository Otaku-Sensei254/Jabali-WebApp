const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());

// Proxy endpoint for Gutenberg books
app.get('/api/books/:bookId/content', async (req, res) => {
    try {
        const { bookId } = req.params;
        console.log(`Fetching metadata for book ${bookId}`);
        
        const response = await axios.get(`https://gutendex.com/books/${bookId}`);
        const metadata = response.data;
        const formats = metadata.formats || {};
        
        // Log available formats for debugging
        console.log('Available formats:', formats);
        
        // Find plain text format with UTF-8 encoding
        const textKey = Object.keys(formats).find(k => k.includes('text/plain; charset=utf-8')) ||
                       Object.keys(formats).find(k => k.includes('text/plain')) ||
                       Object.keys(formats).find(k => k.includes('text'));
        
        if (!textKey) {
            console.log('No suitable text format found');
            return res.send({ 
                success: false, 
                error: 'No plain text format available',
                metadata: metadata 
            });
        }
        
        console.log(`Attempting to fetch content from: ${formats[textKey]}`);
        
        try {
            const textResponse = await axios.get(formats[textKey], {
                timeout: 10000, // 10 second timeout
                headers: {
                    'Accept': 'text/plain,text/html',
                    'User-Agent': 'Jabali-Educational-App/1.0'
                },
                responseType: 'text'
            });
            
            // Check if we got valid text content
            if (typeof textResponse.data === 'string') {
                res.send({ 
                    success: true, 
                    content: textResponse.data,
                    metadata: metadata 
                });
            } else {
                throw new Error('Invalid content type received');
            }
        } catch (fetchError) {
            console.error('Error fetching text content:', fetchError.message);
            // Try alternate format if available
            const alternateTextKey = Object.keys(formats).find(k => k.includes('text') && k !== textKey);
            
            if (alternateTextKey) {
                console.log(`Trying alternate format: ${formats[alternateTextKey]}`);
                const alternateResponse = await axios.get(formats[alternateTextKey], {
                    timeout: 10000,
                    headers: {
                        'Accept': 'text/plain,text/html',
                        'User-Agent': 'Jabali-Educational-App/1.0'
                    },
                    responseType: 'text'
                });
                
                if (typeof alternateResponse.data === 'string') {
                    res.send({ 
                        success: true, 
                        content: alternateResponse.data,
                        metadata: metadata 
                    });
                    return;
                }
            }
            
            res.send({ 
                success: false, 
                error: 'Failed to fetch text content',
                metadata: metadata 
            });
        }
    } catch (error) {
        console.error('Proxy server error:', error.message);
        res.status(500).send({ 
            success: false, 
            error: 'Failed to fetch book content: ' + error.message
        });
    }
});

// Proxy endpoint for book search
app.get('/api/books', async (req, res) => {
    try {
        const response = await axios.get('https://gutendex.com/books/', {
            params: { ...req.query },
            timeout: 15000
        });
        res.send(response.data);
    } catch (error) {
        console.error('Book search error:', error.message);
        res.status(500).send({ 
            success: false, 
            error: 'Failed to fetch books' 
        });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});