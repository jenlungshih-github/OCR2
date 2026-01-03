document.addEventListener('DOMContentLoaded', async () => {
    const imageUpload = document.getElementById('image-upload');
    const extractTextBtn = document.getElementById('extract-text-btn');
    const resultDiv = document.getElementById('result');

    let apiKey;
    try {
        const response = await fetch('/api/get-gemini-key');
        const data = await response.json();
        apiKey = data.apiKey;
    } catch (error) {
        console.error('Error fetching API key:', error);
        resultDiv.textContent = 'Could not fetch API key. Please check your server.';
        return;
    }

    extractTextBtn.addEventListener('click', async () => {
        const file = imageUpload.files[0];
        if (!file) {
            alert('Please select an image first.');
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        try {
            resultDiv.textContent = 'Extracting text...';
            const response = await fetch('/api/extract-text', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (response.ok) {
                resultDiv.textContent = data.text;
            } else {
                resultDiv.textContent = `Error: ${data.error}`;
            }
        } catch (error) {
            console.error('Error:', error);
            resultDiv.textContent = 'An error occurred. Please check the console for details.';
        }
    });
});