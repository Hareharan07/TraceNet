// Test Google AI API
const apiKey = 'AIzaSyAb8RN6LuqkY7QLtqR_ybcXR1pZeoBvVk36fNPSwtn5gNmZ1Q5w';
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;

const testData = {
  contents: [
    {
      parts: [
        {
          text: "Say hello"
        }
      ]
    }
  ]
};

fetch(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testData)
})
.then(response => response.json())
.then(data => {
  console.log('Success!');
  console.log(JSON.stringify(data, null, 2));
})
.catch(error => {
  console.error('Error:', error);
});
